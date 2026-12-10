/**
 * Plugin screen. Opened by either button; shows the fan controls or the lasso inspector.
 * @format
 */

import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_GUIDES, BUTTON_INSPECT, BUTTON_PROBE} from './src/buttons';
import {curvedGuides, fanWithHorizon, guideLines, paintCurves, paintGuides, type CurvedLines, type GuideLines, type TwoPointsChoice} from './src/guides';
import {PROBE_STEPS, runProbeStep} from './src/probe';
import {readMarks, type MarksResult} from './src/marks';
import {onePointFan, pageRect, type Rect} from './src/perspective';
import {
  CURVED_NEEDS_MESSAGE,
  HORIZON_CHOICES,
  LINES_CHOICES,
  LINE_COLOURS,
  LINE_COUNT_DEFAULT,
  LINE_COUNT_MAX,
  LINE_COUNT_MIN,
  READING_TEMPLATE_MESSAGE,
  SPOKES_CHOICES,
  TWO_POINTS_CHOICES,
  STOP_AT_CHOICES,
  cutCurves,
  cutGuides,
  describeMarks,
  guidesInput,
  guidesScreenState,
  closesAfterDraw,
  defaultLayerChoice,
  horizonColour,
  horizonWidth,
  layersVerdict,
  layersTopFirst,
  guidesRows,
  rowDescription,
  type RowKey,
  markCentre,
  resolveLayerChoice,
  stepLineCount,
  targetRects,
  GUIDES_LAYER_NAME,
  freshLayerName,
  isNoteFile,
  type HorizonChoice,
  type Layer,
  type LayerChoice,
  type LinesChoice,
  type SpokesChoice,
  type StopAt,
} from './src/plan';
import {
  PEN_COLOR,
  PEN_WIDTH_MIN,
  drawSegments,
  readCurrentPage,
  readLayers,
  readLassoGeometries,
  prepareTemplateRegion,
  readLassoShapes,
  type DrawReport,
  type PageInfo,
} from './src/supernote';
import type {MarkShape} from './src/marks';
import type {Point} from './src/perspective';

/** Dark grey is the colour the screen opens with, since the first device run (light grey was too faint). */
const DEFAULT_SHADE = LINE_COLOURS.find(c => c.penColor === PEN_COLOR.darkGray) ?? LINE_COLOURS[0];
/** The two pictures on the "Lines" buttons (black on white PNGs in assets/, drawn from the SVG files beside them). */
const LINES_PICTURES = {
  straight: require('./assets/lines-straight.png'),
  curved: require('./assets/lines-curved.png'),
};
/** Where the vanishing point sits, as a fraction of the page: centred, a little above the middle. */
const VP_FRACTION = {x: 0.5, y: 0.4};
/** The last "Stop at" choice, kept for as long as the plugin runs (the screen is rebuilt on each button press). */
let stopAtMemory: StopAt = 'template';
/** The last "Vertical lines" choice, kept the same way. */
let verticalsMemory = true;
/** The last "Lines" and "Spokes" choices, kept the same way. */
let linesMemory: LinesChoice = 'straight';
let spokesMemory: SpokesChoice = 'straight';
/** The last "Type" (2-point or 4-point) choice, kept the same way. */
let twoPointsMemory: TwoPointsChoice = 'directions';
/** The last "Horizon" choice, kept the same way. */
let horizonMemory: HorizonChoice = 'thick';

/** The black bar across the top of every screen: ✕ closes the plugin, ‹ (on a sub-page) goes back, the title is centred. */
function TitleBar({title, onBack}: {title: string; onBack?: () => void}): React.JSX.Element {
  return (
    <View style={styles.titleBar}>
      <Text style={styles.titleText} pointerEvents="none">
        {title}
      </Text>
      <Pressable accessibilityLabel="Close" style={styles.barButton} onPress={() => PluginManager.closePluginView()}>
        <Text style={styles.barIcon}>✕</Text>
      </Pressable>
      {onBack && (
        <Pressable accessibilityLabel="Back" style={styles.barButton} onPress={onBack}>
          <Text style={styles.barIcon}>‹</Text>
        </Pressable>
      )}
    </View>
  );
}

/** One full-width row, as on the Supernote's Settings pages: the name left, the control right, the description under the name. */
function SettingRow({
  name,
  description,
  bold,
  onPress,
  children,
}: {
  name: string;
  description?: string;
  bold?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}): React.JSX.Element {
  const inner = (
    <>
      <View style={styles.settingTop}>
        <Text style={[styles.settingName, bold && styles.settingNameBold]}>{name}</Text>
        {children}
      </View>
      {description ? <Text style={styles.settingDescription}>{description}</Text> : null}
    </>
  );
  return onPress ? (
    <Pressable style={styles.setting} onPress={onPress}>
      {inner}
    </Pressable>
  ) : (
    <View style={styles.setting}>{inner}</View>
  );
}

/** The round black ✓ that marks the chosen row of a choice list. */
function Tick(): React.JSX.Element {
  return (
    <View style={styles.tick}>
      <Text style={styles.tickText}>✓</Text>
    </View>
  );
}

/** An ON/OFF switch like the Settings pages'. */
function Toggle({on, onPress}: {on: boolean; onPress: () => void}): React.JSX.Element {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{checked: on}} style={styles.controls} onPress={onPress}>
      <Text style={styles.toggleText}>{on ? 'ON' : 'OFF'}</Text>
      <View style={[styles.track, on && styles.trackOn]}>
        <View style={[styles.knob, on ? styles.knobOn : styles.knobOff]} />
      </View>
    </Pressable>
  );
}

function App(): React.JSX.Element {
  const [subPage, setSubPage] = useState<'main' | 'layer'>('main');
  const [mode, setMode] = useState<'draw' | 'guides' | 'inspect' | 'probe'>('draw');
  const [probeText, setProbeText] = useState('Press a step. Open a note named Probe first.');
  const [probeBusy, setProbeBusy] = useState(false);
  const [page, setPage] = useState<PageInfo | null>(null);
  const [count, setCount] = useState(LINE_COUNT_DEFAULT);
  const [shade, setShade] = useState(DEFAULT_SHADE);
  const [layers, setLayers] = useState<Layer[] | null>(null);
  /** The layer row: the id of a layer the page has, or 'new' with the name typed in `newName`. */
  const [layerPick, setLayerPick] = useState<number | 'new'>('new');
  const [newName, setNewName] = useState(GUIDES_LAYER_NAME);
  const [horizon, setHorizonState] = useState<HorizonChoice>(horizonMemory);
  const setHorizon = (v: HorizonChoice) => {
    horizonMemory = v;
    setHorizonState(v);
  };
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
        setSubPage('main');
        setMessage('');
        setMarks(null);
        if (event.id === BUTTON_GUIDES) {
          setMode('guides');
          setPage(null);
          setLayers(null);
          setLayerPick('new');
          setNewName(GUIDES_LAYER_NAME);
          Promise.all([readCurrentPage(), readLassoShapes()]).then(
            ([p, shapes]) => {
              setPage(p);
              setLasso(shapes);
              setMarks(readMarks(shapes));
              // The layer row starts on "Guides" every time the screen opens.
              readLayers(p).then(
                found => {
                  setLayers(found);
                  const first = defaultLayerChoice(found ?? []);
                  setLayerPick(first.kind === 'existing' ? first.layerId : 'new');
                  setNewName(freshLayerName(found ?? []));
                },
                (e: Error) => setMessage(e.message),
              );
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
      const painted = paintGuides(lines, shade.penColor, horizonColour(shade.penColor), horizonWidth(horizon));
      setReport(
        await drawSegments(
          painted.map(p => p.segment),
          page,
          null,
          {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN},
          painted.map(p => p.penColor),
          {widths: painted.map(p => p.penWidth)},
        ),
      );
      setMessage('Done. Close this screen to see the lines.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, count, shade, horizon]);

  /** The layer the guides screen draws on, as chosen in the layer row. */
  const layerChoice: LayerChoice = useMemo(
    () => (layerPick === 'new' ? {kind: 'new', name: newName} : {kind: 'existing', layerId: layerPick}),
    [layerPick, newName],
  );
  const isNote = page ? isNoteFile(page.filePath) : true;
  const layerTarget = layers ? resolveLayerChoice(layers, layerChoice) : null;
  const layerVerdict = layersVerdict(layers, isNote);

  /** Shows the draw report. A clean draw closes the screen; a failure or a note to read keeps it open. */
  const finishDraw = (drawn: DrawReport) => {
    if (closesAfterDraw(drawn)) {
      PluginManager.closePluginView();
      return;
    }
    setMessage(drawn.failed > 0 ? `${drawn.failed} of ${drawn.requested} lines were not drawn.` : drawn.note);
  };

  /** "Lines: Curved": fish-eye for one point, four-point for two level points; each curve is one element. */
  const drawCurved = useCallback(async (p: PageInfo, points: Point[], panels: Rect[], circle: {centre: Point; radius: number} | null, box: boolean) => {
    const opts = {spokes, circle, box, twoPoints};
    const curves: CurvedLines = {horizons: [], others: []};
    let removeIn: Rect[] = panels.length > 0 ? panels : [pageRect(p.size)];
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
      found = await prepareTemplateRegion(p, markCentre(lasso), lasso, stopAt, () => setMessage(READING_TEMPLATE_MESSAGE));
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
    const painted = paintCurves(curves, shade.penColor, horizonColour(shade.penColor), horizonWidth(horizon));
    const drawn = await drawSegments(
      painted.map(c => c.points),
      p,
      removeIn,
      {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN},
      painted.map(c => c.penColor),
      {widths: painted.map(c => c.penWidth), layer: layerChoice},
    );
    setReport(found ? {...drawn, template: found.timings ?? undefined, stopNotes: found.notes} : drawn);
    finishDraw(drawn);
  }, [count, spokes, twoPoints, shade, horizon, lasso, stopAt, layerChoice]);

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
      let removeIn: Rect[] = panels.length > 0 ? panels : [pageRect(page.size)];
      let found: Awaited<ReturnType<typeof prepareTemplateRegion>> | null = null;
      if (panels.length > 0) {
        // Frames drawn by hand win over template boxes.
        for (const rect of targetRects(panels, page.size)) {
          const one = guideLines(points, rect, count, {verticals});
          lines.horizons.push(...one.horizons);
          lines.others.push(...one.others);
        }
      } else {
        found = await prepareTemplateRegion(page, markCentre(lasso), lasso, stopAt, () => setMessage(READING_TEMPLATE_MESSAGE));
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
      const painted = paintGuides(lines, shade.penColor, horizonColour(shade.penColor), horizonWidth(horizon));
      const drawn = await drawSegments(
        painted.map(p => p.segment),
        page,
        removeIn,
        {penColor: shade.penColor, penWidth: PEN_WIDTH_MIN},
        painted.map(p => p.penColor),
        {widths: painted.map(p => p.penWidth), layer: layerChoice},
      );
      setReport(found ? {...drawn, template: found.timings ?? undefined, stopNotes: found.notes} : drawn);
      finishDraw(drawn);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, marks, count, shade, horizon, lasso, stopAt, verticals, linesChoice, drawCurved, layerChoice]);

  const input = marks ? guidesInput(marks, linesChoice) : null;
  const screen = input
    ? guidesScreenState(input.points, input.panels[0] ?? pageRect(page?.size ?? {width: 1920, height: 2560}), linesChoice, input.fromBox)
    : null;
  const canDraw =
    !!page && !busy && !!input && !!screen && screen.canDraw && layerVerdict.canDraw && (!isNote || layerTarget !== null);

  const choiceButton = (key: string, label: string, on: boolean, onPress: () => void) => (
    <Pressable key={key} style={[styles.choice, on && styles.choiceOn]} onPress={onPress}>
      <Text style={[styles.choiceText, on && styles.choiceOnText]}>{label}</Text>
    </Pressable>
  );

  /** A choice row of the form: the name left, the control right-aligned, the description under the name. */
  const described = (key: RowKey, name: string, control: React.ReactNode, onPress?: () => void) => (
    <SettingRow key={key} name={name} description={rowDescription(key, shade.penColor)} onPress={onPress}>
      {control}
    </SettingRow>
  );

  // The line count, colour and horizon rows, shared by the fan and the guides screens.
  const countRow = described(
    'count',
    'Number of lines',
    <View style={styles.controls}>
      <Pressable
        accessibilityLabel="Fewer lines"
        style={[styles.stepButton, count <= LINE_COUNT_MIN && styles.disabled]}
        disabled={count <= LINE_COUNT_MIN}
        onPress={() => setCount(stepLineCount(count, -1))}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text style={styles.countText}>{count}</Text>
      <Pressable
        accessibilityLabel="More lines"
        style={[styles.stepButton, count >= LINE_COUNT_MAX && styles.disabled]}
        disabled={count >= LINE_COUNT_MAX}
        onPress={() => setCount(stepLineCount(count, 1))}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>,
  );
  const colourRow = described(
    'colour',
    'Line colour',
    <View style={styles.controls}>
      {LINE_COLOURS.map(c => (
        <Pressable
          key={c.label}
          accessibilityLabel={c.label}
          style={[styles.swatchFrame, c.penColor === shade.penColor && styles.swatchFrameOn]}
          onPress={() => setShade(c)}>
          <View style={[styles.swatch, {backgroundColor: c.swatch}]} />
        </Pressable>
      ))}
    </View>,
  );
  const horizonRow = described(
    'horizon',
    'Horizon',
    <View style={styles.controls}>
      {HORIZON_CHOICES.map(c => choiceButton(c.value, c.label, c.value === horizon, () => setHorizon(c.value)))}
    </View>,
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

  const rows = screen ? guidesRows(screen, {hasPanels: (input?.panels.length ?? 0) > 0, isNote}) : [];
  const showRow = (key: RowKey) => rows.includes(key);
  const layerValue = layerPick === 'new' ? (newName.trim() === '' ? 'New layer' : newName.trim()) : (layerTarget?.name ?? '');
  const onLayerPage = mode === 'guides' && subPage === 'layer';

  /** The pinned bottom of the screen: a message from the last draw, then the full-width black button. */
  const footer = (label: string, enabled: boolean, onPress: () => void) => (
    <View style={styles.footer}>
      {message !== '' && <Text style={styles.footerMessage}>{message}</Text>}
      <Pressable style={[styles.drawButton, !enabled && styles.disabled]} disabled={!enabled} onPress={onPress}>
        <Text style={styles.drawButtonText}>{label}</Text>
      </Pressable>
    </View>
  );

  const title =
    mode === 'probe'
      ? 'Curve probe (temporary)'
      : mode === 'inspect'
        ? 'Selected shapes (raw JSON)'
        : mode === 'guides'
          ? onLayerPage
            ? 'Layer'
            : 'Perspective guides'
          : 'One-point perspective';

  return (
    <View style={styles.container}>
      <TitleBar title={title} onBack={onLayerPage ? () => setSubPage('main') : undefined} />

      {mode === 'probe' ? (
        <ScrollView style={styles.body}>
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
          <Text style={styles.mono}>{message}</Text>
        </ScrollView>
      ) : mode === 'guides' && onLayerPage ? (
        <ScrollView style={styles.scroll}>
          {layersTopFirst(layers ?? []).map(l => (
            <SettingRow
              key={l.layerId}
              name={l.name}
              bold
              onPress={() => {
                setLayerPick(l.layerId);
                setSubPage('main');
              }}>
              {layerPick === l.layerId && <Tick />}
            </SettingRow>
          ))}
          <SettingRow name="+ New layer" bold onPress={() => setLayerPick('new')}>
            {layerPick === 'new' && <Tick />}
          </SettingRow>
          {layerPick === 'new' && (
            <View style={styles.nameBox}>
              <TextInput
                style={styles.nameInput}
                value={newName}
                onChangeText={setNewName}
                placeholder="Layer name"
                placeholderTextColor="#777777"
                autoCorrect={false}
              />
            </View>
          )}
        </ScrollView>
      ) : mode === 'guides' ? (
        <>
          <ScrollView style={styles.scroll}>
            <Text style={styles.found}>
              {marks ? describeMarks(marks, page?.size) : message !== '' ? '' : 'Reading the selection…'}
            </Text>

            {marks && marks.kind === 'error' && input && (
              <Text style={styles.found}>
                {`A large circle: radius ${Math.round(input.circle?.radius ?? 0)} px. Curved guides use it as the fish-eye circle.`}
              </Text>
            )}

            {input && countRow}
            {input && colourRow}
            {input && horizonRow}

            {input &&
              described(
                'lines',
                'Lines',
                <View style={styles.controls}>
                  {LINES_CHOICES.map(c => (
                    <Pressable
                      key={c.value}
                      accessibilityLabel={c.label}
                      style={[styles.picture, c.value === linesChoice && styles.pictureOn]}
                      onPress={() => setLinesChoice(c.value)}>
                      <Image source={LINES_PICTURES[c.value]} style={styles.pictureImage} resizeMode="contain" />
                      <Text style={[styles.caption, c.value === linesChoice && styles.captionOn]}>{c.label}</Text>
                    </Pressable>
                  ))}
                </View>,
              )}

            {input &&
              showRow('spokes') &&
              described(
                'spokes',
                'Spokes',
                <View style={styles.controls}>
                  {SPOKES_CHOICES.map(c => choiceButton(c.value, c.label, c.value === spokes, () => setSpokes(c.value)))}
                </View>,
              )}

            {input &&
              showRow('type') &&
              described(
                'type',
                'Type',
                <View style={styles.controls}>
                  {TWO_POINTS_CHOICES.map(c => choiceButton(c.value, c.label, c.value === twoPoints, () => setTwoPoints(c.value)))}
                </View>,
              )}

            {screen?.message && <Text style={styles.found}>{screen.message}</Text>}

            {input &&
              showRow('verticals') &&
              described('verticals', 'Vertical lines', <Toggle on={verticals} onPress={() => setVerticals(!verticals)} />, () => setVerticals(!verticals))}

            {input &&
              showRow('stopAt') &&
              described(
                'stopAt',
                'Stop at',
                <View style={styles.controls}>
                  {STOP_AT_CHOICES.map(c => choiceButton(c.value, c.label, c.value === stopAt, () => setStopAt(c.value)))}
                </View>,
              )}

            {input &&
              layers &&
              showRow('layer') &&
              described(
                'layer',
                'Layer',
                <View style={styles.controls}>
                  <Text style={styles.value}>{layerValue}</Text>
                  <Text style={styles.chevron}>›</Text>
                </View>,
                () => setSubPage('layer'),
              )}
            {layerVerdict.message && (input || (page && isNote)) && <Text style={styles.found}>{layerVerdict.message}</Text>}

            {reportView}
          </ScrollView>
          {footer('Draw', canDraw, drawGuides)}
        </>
      ) : (
        <>
          <ScrollView style={styles.scroll}>
            <Text style={styles.found}>
              {page ? `Page ${page.page + 1}: ${page.size.width} × ${page.size.height} px` : 'Reading the current page…'}
            </Text>
            {countRow}
            {colourRow}
            {horizonRow}
            {reportView}
          </ScrollView>
          {footer('Draw fan', !!page && !busy, draw)}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#ffffff'},
  titleBar: {height: 72, backgroundColor: '#000000', flexDirection: 'row', alignItems: 'center'},
  titleText: {position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 26, color: '#ffffff'},
  barButton: {paddingHorizontal: 20, height: 72, justifyContent: 'center'},
  barIcon: {fontSize: 34, color: '#ffffff'},
  scroll: {flex: 1},
  body: {padding: 28},
  found: {fontSize: 20, color: '#000000', marginHorizontal: 28, marginTop: 16},
  mono: {fontSize: 20, fontFamily: 'monospace', color: '#000000', margin: 28},
  setting: {marginHorizontal: 28, paddingVertical: 22, borderBottomWidth: 2, borderBottomColor: '#000000'},
  settingTop: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44},
  settingName: {fontSize: 24, color: '#000000', marginRight: 16},
  settingNameBold: {fontWeight: '600'},
  settingDescription: {fontSize: 19, lineHeight: 26, color: '#000000', marginTop: 8, paddingRight: 24},
  controls: {flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 1, flexWrap: 'wrap', gap: 10},
  value: {fontSize: 22, color: '#000000'},
  chevron: {fontSize: 40, color: '#000000', marginTop: -6},
  stepButton: {width: 60, height: 52, borderWidth: 2, borderColor: '#000000', alignItems: 'center', justifyContent: 'center'},
  stepText: {fontSize: 30, fontWeight: '700', color: '#000000'},
  countText: {minWidth: 56, textAlign: 'center', fontSize: 26, fontWeight: '700', color: '#000000'},
  swatchFrame: {padding: 4, borderWidth: 4, borderColor: '#ffffff'},
  swatchFrameOn: {borderColor: '#000000'},
  swatch: {width: 44, height: 44, borderWidth: 1, borderColor: '#000000'},
  picture: {borderWidth: 2, borderColor: '#000000', padding: 6, alignItems: 'center'},
  pictureOn: {borderWidth: 6, padding: 2},
  pictureImage: {width: 96, height: 72},
  caption: {fontSize: 20, color: '#000000', marginTop: 4},
  captionOn: {fontWeight: '700'},
  track: {width: 76, height: 40, borderRadius: 20, borderWidth: 3, borderColor: '#000000', justifyContent: 'center'},
  trackOn: {backgroundColor: '#000000'},
  knob: {width: 26, height: 26, borderRadius: 13},
  knobOn: {backgroundColor: '#ffffff', alignSelf: 'flex-end', marginRight: 6},
  knobOff: {backgroundColor: '#000000', alignSelf: 'flex-start', marginLeft: 6},
  toggleText: {fontSize: 20, color: '#000000'},
  tick: {width: 36, height: 36, borderRadius: 18, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center'},
  tickText: {fontSize: 22, fontWeight: '700', color: '#ffffff'},
  nameBox: {marginHorizontal: 28, marginTop: 16},
  nameInput: {borderWidth: 2, borderColor: '#000000', paddingVertical: 10, paddingHorizontal: 14, fontSize: 24, color: '#000000'},
  choice: {borderWidth: 2, borderColor: '#000000', paddingVertical: 8, paddingHorizontal: 20},
  choiceOn: {backgroundColor: '#000000'},
  choiceText: {fontSize: 22, color: '#000000'},
  choiceOnText: {color: '#ffffff'},
  button: {borderWidth: 3, borderColor: '#000000', paddingVertical: 14, paddingHorizontal: 48, alignItems: 'center', marginBottom: 12},
  buttonText: {fontSize: 24, fontWeight: '700', color: '#000000'},
  footer: {paddingHorizontal: 28, paddingTop: 12, paddingBottom: 28, backgroundColor: '#ffffff'},
  footerMessage: {fontSize: 20, color: '#000000', marginBottom: 12},
  drawButton: {backgroundColor: '#000000', paddingVertical: 24, alignItems: 'center'},
  drawButtonText: {fontSize: 26, color: '#ffffff'},
  disabled: {opacity: 0.4},
});

export default App;
