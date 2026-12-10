/**
 * Plugin screen. Opened by either button; shows the fan controls or the lasso inspector.
 * @format
 */

import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_GUIDES, BUTTON_INSPECT, BUTTON_PROBE} from './src/buttons';
import {curvedGuides, fanWithHorizon, guideLines, paintCurves, paintGuides, type CurvedLines, type GuideLines, type TwoPointsChoice} from './src/guides';
import {PROBE_STEPS, runProbeStep} from './src/probe';
import {readMarks, type MarksResult} from './src/marks';
import {onePointFan, pageRect, type Rect} from './src/perspective';
import {
  CURVED_NEEDS_MESSAGE,
  LINES_CHOICES,
  SPOKES_CHOICES,
  TWO_POINTS_CHOICES,
  STOP_AT_CHOICES,
  cutCurves,
  cutGuides,
  describeMarks,
  guidesInput,
  guidesScreenState,
  markCentre,
  targetRects,
  type LinesChoice,
  type SpokesChoice,
  type StopAt,
} from './src/plan';
import {
  PEN_COLOR,
  PEN_WIDTH_MIN,
  drawSegments,
  readCurrentPage,
  readLassoGeometries,
  prepareTemplateRegion,
  readLassoShapes,
  type DrawReport,
  type PageInfo,
} from './src/supernote';
import type {MarkShape} from './src/marks';
import type {Point} from './src/perspective';

const LINE_COUNTS = [12, 24, 48];
/** The two greys the SDK offers; dark grey is the default since the first device run (light grey was too faint). */
const SHADES = [
  {label: 'Dark grey', penColor: PEN_COLOR.darkGray},
  {label: 'Light grey', penColor: PEN_COLOR.lightGray},
];
/** Where the vanishing point sits, as a fraction of the page: centred, a little above the middle. */
const VP_FRACTION = {x: 0.5, y: 0.4};
/** The last "Stop at" choice, kept for as long as the plugin runs (the screen is rebuilt on each button press). */
let stopAtMemory: StopAt = 'template';
/** The last "Vertical lines" choice, kept the same way. */
let verticalsMemory = true;
/** The last "Lines" and "Spokes" choices, kept the same way. */
let linesMemory: LinesChoice = 'straight';
let spokesMemory: SpokesChoice = 'straight';
/** The last "Two points" choice, kept the same way. */
let twoPointsMemory: TwoPointsChoice = 'directions';

function App(): React.JSX.Element {
  const [mode, setMode] = useState<'draw' | 'guides' | 'inspect' | 'probe'>('draw');
  const [probeText, setProbeText] = useState('Press a step. Open a note named Probe first.');
  const [probeBusy, setProbeBusy] = useState(false);
  const [page, setPage] = useState<PageInfo | null>(null);
  const [count, setCount] = useState(24);
  const [shade, setShade] = useState(SHADES[0]);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<DrawReport | null>(null);
  const [message, setMessage] = useState<string>('');
  const [marks, setMarks] = useState<MarksResult | null>(null);
  const [lasso, setLasso] = useState<MarkShape[]>([]);
  const [stopAt, setStopAtState] = useState<StopAt>(stopAtMemory);
  const setStopAt = (v: StopAt) => {
    stopAtMemory = v;
    setStopAtState(v);
  };
  const [linesChoice, setLinesState] = useState<LinesChoice>(linesMemory);
  const setLinesChoice = (v: LinesChoice) => {
    linesMemory = v;
    setLinesState(v);
  };
  const [spokes, setSpokesState] = useState<SpokesChoice>(spokesMemory);
  const setSpokes = (v: SpokesChoice) => {
    spokesMemory = v;
    setSpokesState(v);
  };
  const [twoPoints, setTwoPointsState] = useState<TwoPointsChoice>(twoPointsMemory);
  const setTwoPoints = (v: TwoPointsChoice) => {
    twoPointsMemory = v;
    setTwoPointsState(v);
  };
  const [verticals, setVerticalsState] = useState(verticalsMemory);
  const setVerticals = (v: boolean) => {
    verticalsMemory = v;
    setVerticalsState(v);
  };

  useEffect(() => {
    const sub = PluginManager.registerButtonListener({
      onButtonPress: (event: {id: number}) => {
        setReport(null);
        setMessage('');
        setMarks(null);
        if (event.id === BUTTON_GUIDES) {
          setMode('guides');
          setPage(null);
          Promise.all([readCurrentPage(), readLassoShapes()]).then(
            ([p, shapes]) => {
              setPage(p);
              setLasso(shapes);
              setMarks(readMarks(shapes));
            },
            (e: Error) => setMessage(e.message),
          );
        } else if (event.id === BUTTON_PROBE) {
          setMode('probe');
        } else if (event.id === BUTTON_INSPECT) {
          setMode('inspect');
          readLassoGeometries().then(setMessage, (e: Error) => setMessage(e.message));
        } else {
          setMode('draw');
          readCurrentPage().then(setPage, (e: Error) => setMessage(e.message));
        }
      },
    });
    return () => sub.remove();
  }, []);

  const draw = useCallback(async () => {
    if (!page) {
      return;
    }
    setBusy(true);
    setMessage('Drawing…');
    try {
      const vp = {x: page.size.width * VP_FRACTION.x, y: page.size.height * VP_FRACTION.y};
      const lines = fanWithHorizon(
        {left: 0, top: 0, right: page.size.width, bottom: page.size.height},
        vp,
        onePointFan(page.size, vp, count),
      );
      const painted = paintGuides(lines, shade.penColor, PEN_COLOR.darkGray);
      setReport(
        await drawSegments(painted.map(p => p.segment), page, null, {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN}, painted.map(p => p.penColor)),
      );
      setMessage('Done. Close this screen to see the lines.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, count, shade]);

  /** "Lines: Curved": fish-eye for one point, four-point for two level points; each curve is one element. */
  const drawCurved = useCallback(async (p: PageInfo, points: Point[], panels: Rect[], circle: {centre: Point; radius: number} | null, box: boolean) => {
    const opts = {spokes, circle, box, twoPoints};
    const curves: CurvedLines = {horizons: [], others: []};
    let removeIn: Rect[] | null = panels.length > 0 ? panels : null;
    let found: Awaited<ReturnType<typeof prepareTemplateRegion>> | null = null;
    if (panels.length > 0) {
      for (const rect of targetRects(panels, p.size)) {
        const one = curvedGuides(points, rect, count, opts);
        if (!one) {
          setMessage(CURVED_NEEDS_MESSAGE);
          return;
        }
        curves.horizons.push(...one.horizons);
        curves.others.push(...one.others);
      }
    } else {
      found = await prepareTemplateRegion(p, markCentre(lasso), lasso, stopAt, () =>
        setMessage('Reading your template (only the first time)…'),
      );
      const rect = found.target ? found.target.bounds : pageRect(p.size);
      const whole = curvedGuides(points, rect, count, opts);
      if (!whole) {
        setMessage(CURVED_NEEDS_MESSAGE);
        return;
      }
      if (found.target) {
        const {region, blocked} = found.target;
        curves.horizons.push(...cutCurves(whole.horizons, region, blocked));
        curves.others.push(...cutCurves(whole.others, region, blocked));
        removeIn = [found.target.bounds];
      } else {
        curves.horizons.push(...whole.horizons);
        curves.others.push(...whole.others);
      }
    }
    if (curves.horizons.length + curves.others.length === 0) {
      setMessage('No guide line fits inside the box. ' + (found ? found.notes.join(' ') : ''));
      return;
    }
    setMessage('Drawing…');
    const painted = paintCurves(curves, shade.penColor, PEN_COLOR.darkGray);
    const drawn = await drawSegments(
      painted.map(c => c.points),
      p,
      removeIn,
      {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN},
      painted.map(c => c.penColor),
    );
    setReport(found ? {...drawn, template: found.timings ?? undefined, stopNotes: found.notes} : drawn);
    setMessage('Done. Close this screen to see the lines.');
  }, [count, spokes, twoPoints, shade, lasso, stopAt]);

  const drawGuides = useCallback(async () => {
    const input = marks ? guidesInput(marks, linesChoice) : null;
    if (!page || !marks || !input) {
      return;
    }
    const points = input.points;
    const panels = input.panels;
    const curved = linesChoice === 'curved';
    setBusy(true);
    setMessage('Drawing…');
    try {
      if (curved) {
        await drawCurved(page, points, panels, input.circle, input.fromBox);
        return;
      }
      let lines: GuideLines = {horizons: [], others: []};
      let removeIn: Rect[] | null = panels.length > 0 ? panels : null;
      let found: Awaited<ReturnType<typeof prepareTemplateRegion>> | null = null;
      if (panels.length > 0) {
        // Frames drawn by hand win over template boxes.
        for (const rect of targetRects(panels, page.size)) {
          const one = guideLines(points, rect, count, {verticals});
          lines.horizons.push(...one.horizons);
          lines.others.push(...one.others);
        }
      } else {
        found = await prepareTemplateRegion(page, markCentre(lasso), lasso, stopAt, () =>
          setMessage('Reading your template (only the first time)…'),
        );
        if (found.target) {
          const whole = guideLines(points, found.target.bounds, count, {verticals});
          lines = {
            horizons: cutGuides(whole.horizons, points, found.target.region, found.target.blocked),
            others: cutGuides(whole.others, points, found.target.region, found.target.blocked),
          };
          removeIn = [found.target.bounds];
        } else {
          lines = guideLines(points, targetRects([], page.size)[0], count, {verticals});
        }
        if (lines.horizons.length + lines.others.length === 0) {
          setMessage('No guide line fits inside the box. ' + found.notes.join(' '));
          return;
        }
        setMessage('Drawing…');
      }
      const painted = paintGuides(lines, shade.penColor, PEN_COLOR.darkGray);
      const drawn = await drawSegments(
        painted.map(p => p.segment),
        page,
        removeIn,
        {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN},
        painted.map(p => p.penColor),
      );
      setReport(found ? {...drawn, template: found.timings ?? undefined, stopNotes: found.notes} : drawn);
      setMessage('Done. Close this screen to see the lines.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, marks, count, shade, lasso, stopAt, verticals, linesChoice, drawCurved]);

  const input = marks ? guidesInput(marks, linesChoice) : null;
  const screen = input
    ? guidesScreenState(input.points, input.panels[0] ?? pageRect(page?.size ?? {width: 1920, height: 2560}), linesChoice, input.fromBox)
    : null;
  const canDraw = !!page && !busy && !!input && !!screen && screen.canDraw;

  // The line count and grey choices, shared by the fan and the guides screens.
  const options = (
    <>
      <Text style={styles.label}>Number of lines</Text>
      <View style={styles.row}>
        {LINE_COUNTS.map(n => (
          <Pressable key={n} style={[styles.choice, n === count && styles.choiceOn]} onPress={() => setCount(n)}>
            <Text style={[styles.text, n === count && styles.choiceOnText]}>{n}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Line colour</Text>
      <View style={styles.row}>
        {SHADES.map(s => (
          <Pressable key={s.label} style={[styles.choice, s === shade && styles.choiceOn]} onPress={() => setShade(s)}>
            <Text style={[styles.text, s === shade && styles.choiceOnText]}>{s.label}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );

  const reportView = report && (
    <Text style={styles.mono}>
      {`lines drawn:  ${report.inserted} of ${report.requested}
failed:       ${report.failed}
total time:   ${report.totalMs} ms
removed:      ${report.removed} old guides
layer:        ${report.layerName} (id ${report.layerId})
              ${report.note}${report.template ? '\ntemplate:     ' + (report.template.cached ? 'from memory' : `made ${report.template.generateMs} ms, read ${report.template.readMs} ms, decoded ${report.template.decodeMs} ms`) : ''}${report.template?.strokesMs != null ? `\nstrokes:      ${report.template.strokeCount} read in ${report.template.strokesMs} ms` : ''}${(report.stopNotes ?? []).map(n => '\n' + n).join('')}${report.firstError ? '\nfirst error:  ' + report.firstError : ''}`}
    </Text>
  );

  return (
    <View style={styles.container}>
      <Pressable style={styles.close} onPress={() => PluginManager.closePluginView()}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>

      {mode === 'probe' ? (
        <ScrollView style={styles.body}>
          <Text style={styles.title}>Curve probe (temporary)</Text>
          {PROBE_STEPS.map((label, i) => (
            <Pressable
              key={label}
              style={[styles.button, probeBusy && styles.disabled]}
              disabled={probeBusy}
              onPress={() => {
                setProbeBusy(true);
                setProbeText('Running ' + label + '…');
                runProbeStep(i)
                  .then(setProbeText)
                  .finally(() => setProbeBusy(false));
              }}>
              <Text style={styles.buttonText}>{label}</Text>
            </Pressable>
          ))}
          <Text style={styles.mono}>{probeText}</Text>
        </ScrollView>
      ) : mode === 'inspect' ? (
        <ScrollView style={styles.body}>
          <Text style={styles.title}>Selected shapes (raw JSON)</Text>
          <Text style={styles.mono}>{message}</Text>
        </ScrollView>
      ) : mode === 'guides' ? (
        <ScrollView style={styles.body}>
          <Text style={styles.title}>Perspective guides</Text>
          <Text style={styles.text}>
            {marks ? describeMarks(marks, page?.size) : message !== '' ? '' : 'Reading the selection…'}
          </Text>

          {marks && marks.kind === 'error' && input && (
            <Text style={styles.text}>
              {`A large circle: radius ${Math.round(input.circle?.radius ?? 0)} px. Curved guides use it as the fish-eye circle.`}
            </Text>
          )}

          {input && options}

          {input && (
            <>
              <Text style={styles.label}>Lines</Text>
              <View style={styles.row}>
                {LINES_CHOICES.map(c => (
                  <Pressable
                    key={c.value}
                    style={[styles.choice, c.value === linesChoice && styles.choiceOn]}
                    onPress={() => setLinesChoice(c.value)}>
                    <Text style={[styles.text, c.value === linesChoice && styles.choiceOnText]}>{c.label}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {input && screen?.showSpokes && (
            <>
              <Text style={styles.label}>Spokes</Text>
              <View style={styles.row}>
                {SPOKES_CHOICES.map(c => (
                  <Pressable
                    key={c.value}
                    style={[styles.choice, c.value === spokes && styles.choiceOn]}
                    onPress={() => setSpokes(c.value)}>
                    <Text style={[styles.text, c.value === spokes && styles.choiceOnText]}>{c.label}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {input && screen?.showTwoPoints && (
            <>
              <Text style={styles.label}>Two points</Text>
              <View style={styles.row}>
                {TWO_POINTS_CHOICES.map(c => (
                  <Pressable
                    key={c.value}
                    style={[styles.choice, c.value === twoPoints && styles.choiceOn]}
                    onPress={() => setTwoPoints(c.value)}>
                    <Text style={[styles.text, c.value === twoPoints && styles.choiceOnText]}>{c.label}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {screen?.message && <Text style={styles.label}>{screen.message}</Text>}

          {input && screen?.showVerticals && (
            <>
              <Text style={styles.label}>Vertical lines</Text>
              <View style={styles.row}>
                {[
                  {label: 'On', value: true},
                  {label: 'Off', value: false},
                ].map(c => (
                  <Pressable
                    key={c.label}
                    style={[styles.choice, c.value === verticals && styles.choiceOn]}
                    onPress={() => setVerticals(c.value)}>
                    <Text style={[styles.text, c.value === verticals && styles.choiceOnText]}>{c.label}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {input && input.panels.length === 0 && (
            <>
              <Text style={styles.label}>Stop at</Text>
              <View style={styles.row}>
                {STOP_AT_CHOICES.map(c => (
                  <Pressable
                    key={c.value}
                    style={[styles.choice, c.value === stopAt && styles.choiceOn]}
                    onPress={() => setStopAt(c.value)}>
                    <Text style={[styles.text, c.value === stopAt && styles.choiceOnText]}>{c.label}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Pressable style={[styles.button, !canDraw && styles.disabled]} disabled={!canDraw} onPress={drawGuides}>
            <Text style={styles.buttonText}>Draw</Text>
          </Pressable>

          {reportView}
          {message !== '' && <Text style={styles.text}>{message}</Text>}
        </ScrollView>
      ) : (
        <View style={styles.body}>
          <Text style={styles.title}>One-point perspective</Text>
          <Text style={styles.text}>
            {page
              ? `Page ${page.page + 1}: ${page.size.width} × ${page.size.height} px`
              : 'Reading the current page…'}
          </Text>

          {options}

          <Pressable style={[styles.button, (!page || busy) && styles.disabled]} disabled={!page || busy} onPress={draw}>
            <Text style={styles.buttonText}>Draw fan</Text>
          </Pressable>

          {reportView}
          {message !== '' && <Text style={styles.text}>{message}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#ffffff'},
  close: {position: 'absolute', top: 12, right: 12, padding: 12, zIndex: 1},
  closeText: {fontSize: 28, color: '#000000'},
  body: {padding: 32, marginTop: 24},
  title: {fontSize: 32, fontWeight: '700', color: '#000000', marginBottom: 16},
  label: {fontSize: 22, color: '#000000', marginTop: 24, marginBottom: 8},
  text: {fontSize: 22, color: '#000000'},
  mono: {fontSize: 20, fontFamily: 'monospace', color: '#000000', marginTop: 24},
  row: {flexDirection: 'row', gap: 12},
  choice: {borderWidth: 2, borderColor: '#000000', paddingVertical: 10, paddingHorizontal: 24},
  choiceOn: {backgroundColor: '#000000'},
  choiceOnText: {color: '#ffffff'},
  button: {marginTop: 32, borderWidth: 3, borderColor: '#000000', padding: 18, alignItems: 'center'},
  buttonText: {fontSize: 24, fontWeight: '700', color: '#000000'},
  disabled: {opacity: 0.4},
});

export default App;
