/**
 * Plugin screen. Opened by the toolbar button (the one-point fan) or the lasso button (the guides screen).
 * @format
 */

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View, type NativeScrollEvent, type NativeSyntheticEvent} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {BUTTON_GUIDES} from './src/buttons';
import {addCurvedLines, addGuideLines, curvedGuides, fanWithHorizon, guideLines, paintCurves, paintGuides, type CurvedLines, type GuideLines, type TwoPointsChoice} from './src/guides';
import {readMarks, type MarksResult} from './src/marks';
import {fanTowardHorizon, pageRect, type Rect} from './src/perspective';
import {
  CURVED_NEEDS_MESSAGE,
  HORIZON_CHOICES,
  LINE_WIDTH_DEFAULT,
  PEN_SIZES,
  penSizeLabel,
  LINES_CHOICES,
  LINE_COLOURS,
  LINE_COUNT_DEFAULT,
  LINE_COUNT_MAX,
  LINE_COUNT_MIN,
  READING_TEMPLATE_MESSAGE,
  SPOKES_CHOICES,
  BEND_CHOICES,
  BEND_DEFAULT,
  type BendChoice,
  TWO_POINTS_CHOICES,
  cutCurvedLines,
  cutGuideLines,
  describeMarks,
  guidesInput,
  guidesScreenState,
  closesAfterDraw,
  PAGE_FULL_MESSAGE,
  canMakeLayer,
  defaultLayerChoice,
  fanPicksLayer,
  horizonColour,
  horizonWidth,
  layersVerdict,
  layersTopFirst,
  guidesRows,
  ROW_DESCRIPTIONS,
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
  hiddenPanelLayers,
  progressBar,
  drawShare,
  TEMPLATE_SECONDS_NATIVE,
  type DrawStage,
  OLD_GUIDES_CHOICES,
  OLD_GUIDES_DEFAULT,
  afterDrawMessage,
  fanRows,
  type OldGuidesChoice,
  showsMoreBelow,
  fanDrawSeconds,
  holdMs,
} from './src/plan';
import {
  PEN_COLOR,
  drawSegments,
  readCurrentPage,
  readLayers,
  prepareTemplateRegion,
  timed,
  closeScreen,
  setProgressListener,
  readLassoShapes,
  whileAwake,
  type DrawReport,
  type PageInfo,
} from './src/supernote';
import {choiceKey, choiceLabel, isTicked, panelChoices, sourcesAfterRemember, sourcesSummary, startingSources, toggleChoice, type PanelSources} from './src/panels';
import type {MarkShape} from './src/marks';
import type {Point} from './src/perspective';

/** Dark grey is the colour the screen opens with, since the first device run (light grey was too faint). */
const DEFAULT_SHADE = LINE_COLOURS.find(c => c.penColor === PEN_COLOR.darkGray) ?? LINE_COLOURS[0];
/** Where the vanishing point sits, as a fraction of the page: centred, a little above the middle. */
const VP_FRACTION = {x: 0.5, y: 0.4};
/** The last "Panel edges" ticks (layers by name), kept for as long as the plugin runs (the screen is rebuilt on each button press). */
let stopAtMemory: PanelSources | null = null;
/** The last "Vertical lines" choice, kept the same way. */
let verticalsMemory = true;
/** The last "Floor grid" choice, kept the same way; off until the user turns it on. */
let gridMemory = false;
/** The last "Lines" and "Spokes" choices, kept the same way. */
let linesMemory: LinesChoice = 'straight';
let spokesMemory: SpokesChoice = 'straight';
/** The last "Bend" choice for bent spokes, kept the same way; "To vertical" until the user changes it (TASK-0067). */
let bendMemory: BendChoice = BEND_DEFAULT;
/** The last "Type" (2-point or 4-point) choice, kept the same way. */
let twoPointsMemory: TwoPointsChoice = 'directions';
/** The last "Horizon" choice, kept the same way. */
let horizonMemory: HorizonChoice = 'thick';
/** The last "Line width" choice, in pen units, kept the same way; 0.05 until the user chooses another. */
let lineWidthMemory = LINE_WIDTH_DEFAULT;
/** The last "Old guides" choice (Replace or Keep), kept the same way; Replace until the user chooses Keep (TASK-0064). */
let oldGuidesMemory: OldGuidesChoice = OLD_GUIDES_DEFAULT;

/**
 * The black bar across the top of every screen, the title centred. A main screen shows ✕, which closes the plugin. A sub-page (with `onBack`) shows only ‹, which goes back, in the place the ✕ has. The ‹ is drawn as a shape
 * as big as the ✕, because the text character is much smaller. The bar is shared by the plugins: see ../supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md.
 */
function TitleBar({title, onBack}: {title: string; onBack?: () => void}): React.JSX.Element {
  return (
    <View style={styles.titleBar}>
      <Text style={styles.titleText} pointerEvents="none">
        {title}
      </Text>
      {onBack ? (
        <Pressable accessibilityLabel="Back" style={styles.barButton} onPress={onBack}>
          <View style={styles.backChevron} />
        </Pressable>
      ) : (
        <Pressable accessibilityLabel="Close" style={styles.barButton} onPress={() => closeScreen()}>
          <Text style={styles.barIcon}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

/**
 * One full-width row, as on the Supernote's Settings pages: on the left the name with its description under it, on the
 * right the control, centred on the row. The name always sits the same distance below the line above, however tall the
 * control is (TASK-0048).
 */
function SettingRow({
  name,
  description,
  bold,
  disabled,
  onPress,
  children,
}: {
  name: string;
  description?: string;
  bold?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}): React.JSX.Element {
  const inner = (
    <>
      <View style={styles.settingText}>
        <Text style={[styles.settingName, bold && styles.settingNameBold]}>{name}</Text>
        {description ? <Text style={styles.settingDescription}>{description}</Text> : null}
      </View>
      {children ? <View style={styles.settingControl}>{children}</View> : null}
    </>
  );
  return disabled ? (
    <Pressable style={[styles.setting, styles.disabled]} disabled onPress={onPress}>
      {inner}
    </Pressable>
  ) : onPress ? (
    <Pressable style={styles.setting} onPress={onPress}>
      {inner}
    </Pressable>
  ) : (
    <View style={styles.setting}>{inner}</View>
  );
}

/**
 * A scrolling list that fills the space above the footer. While the list is longer than its window and not scrolled to the
 * end, "▼ More below" shows over its bottom edge (`showsMoreBelow`, TASK-0065), so a row below the Draw button is not missed.
 */
function ListWindow({children}: {children: React.ReactNode}): React.JSX.Element {
  const sizes = useRef({content: 0, window: 0, y: 0});
  const [more, setMore] = useState(false);
  const update = () => setMore(showsMoreBelow(sizes.current.content, sizes.current.window, sizes.current.y));
  return (
    <View style={styles.scroll}>
      <ScrollView
        style={styles.scroll}
        scrollEventThrottle={100}
        onLayout={e => {
          sizes.current.window = e.nativeEvent.layout.height;
          update();
        }}
        onContentSizeChange={(_w, h) => {
          sizes.current.content = h;
          update();
        }}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          sizes.current.y = e.nativeEvent.contentOffset.y;
          update();
        }}>
        {children}
      </ScrollView>
      {more && (
        <View style={styles.moreBelow} pointerEvents="none">
          <Text style={styles.moreBelowText}>▼ More below</Text>
        </View>
      )}
    </View>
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
  const [subPage, setSubPage] = useState<'main' | 'layer' | 'edges' | 'width'>('main');
  const [mode, setMode] = useState<'draw' | 'guides'>('draw');
  const [page, setPage] = useState<PageInfo | null>(null);
  const [count, setCount] = useState(LINE_COUNT_DEFAULT);
  const [shade, setShade] = useState(DEFAULT_SHADE);
  const [layers, setLayers] = useState<Layer[] | null>(null);
  /** True for a real-time recognition note (getLayers answered 804): no layers, drawn on like a PDF (TASK-0104). */
  const [recognition, setRecognition] = useState(false);
  /** The layer row: the id of a layer the page has, or 'new' with the name typed in `newName`. */
  const [layerPick, setLayerPick] = useState<number | 'new'>('new');
  const [newName, setNewName] = useState(GUIDES_LAYER_NAME);
  const [horizon, setHorizonState] = useState<HorizonChoice>(horizonMemory);
  const setHorizon = (v: HorizonChoice) => {
    horizonMemory = v;
    setHorizonState(v);
  };
  const [lineWidth, setLineWidthState] = useState(lineWidthMemory);
  const setLineWidth = (v: number) => {
    lineWidthMemory = v;
    setLineWidthState(v);
  };
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>('');
  /** The draw step running now, from the device code, and when it started; it sets how full the one bar of the draw is. */
  const [step, setStep] = useState<{stage: DrawStage; label: string; fraction?: number; expected?: number; since: number} | null>(null);
  /** Whether this draw reads the template, so the bar counts its share; and the fullest the bar has been, so it never goes back. */
  const drawRun = useRef({withTemplate: false, templateSeconds: TEMPLATE_SECONDS_NATIVE, peak: 0, full: false});
  const [, setTick] = useState(0);
  useEffect(() => {
    setProgressListener((stage, label, fraction, expected) =>
      setStep(prev => ({stage, label, fraction, expected, since: prev && prev.label === label ? prev.since : Date.now()})),
    );
    return () => setProgressListener(null);
  }, []);
  useEffect(() => {
    drawRun.current = {withTemplate: false, templateSeconds: TEMPLATE_SECONDS_NATIVE, peak: 0, full: false};
    if (!busy) {
      setStep(null);
      return;
    }
    // Redraw each second, so the bar of a slow device call keeps filling and never looks stuck.
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, [busy]);
  const [marks, setMarks] = useState<MarksResult | null>(null);
  const [lasso, setLasso] = useState<MarkShape[]>([]);
  /** What was picked on the "Panel edges" sub-page (or remembered from last time); the row shows it only if this page offers it. */
  const [stopAtPick, setStopAtPick] = useState<PanelSources | null>(stopAtMemory);
  const setStopAt = (v: PanelSources) => {
    stopAtMemory = v;
    setStopAtPick(v);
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
  const [bend, setBendState] = useState<BendChoice>(bendMemory);
  const setBend = (v: BendChoice) => {
    bendMemory = v;
    setBendState(v);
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
  const [grid, setGridState] = useState(gridMemory);
  const setGrid = (v: boolean) => {
    gridMemory = v;
    setGridState(v);
  };
  const [oldGuides, setOldGuidesState] = useState<OldGuidesChoice>(oldGuidesMemory);
  const setOldGuides = (v: OldGuidesChoice) => {
    oldGuidesMemory = v;
    setOldGuidesState(v);
  };

  useEffect(() => {
    const sub = PluginManager.registerButtonListener({
      onButtonPress: (event: {id: number}) => {
        setSubPage('main');
        setMessage('');
        setMarks(null);
        if (event.id === BUTTON_GUIDES) {
          setMode('guides');
          setPage(null);
          setLayers(null);
          setRecognition(false);
          setLayerPick('new');
          setNewName(GUIDES_LAYER_NAME);
          Promise.all([readCurrentPage(), readLassoShapes()]).then(
            ([p, shapes]) => {
              setPage(p);
              setLasso(shapes);
              setMarks(readMarks(shapes));
              // The layer row starts on "Guides" every time the screen opens.
              readLayers(p).then(
                ({layers: found, recognition: isRecognition}) => {
                  setLayers(found);
                  setRecognition(isRecognition);
                  const first = defaultLayerChoice(found ?? []);
                  setLayerPick(first.kind === 'existing' ? first.layerId : 'new');
                  setNewName(freshLayerName(found ?? []));
                },
                (e: Error) => setMessage(e.message),
              );
            },
            (e: Error) => setMessage(e.message),
          );
        } else {
          setMode('draw');
          setLayers(null);
          setRecognition(false);
          // Read the layers at once, so a real-time recognition note is known before Draw fan is tapped.
          readCurrentPage().then(
            p => {
              setPage(p);
              readLayers(p).then(
                ({layers: found, recognition: isRecognition}) => {
                  setLayers(found);
                  setRecognition(isRecognition);
                  // On a full page with no "Guides" layer the fan's Layer row starts on the layer being drawn on.
                  const first = defaultLayerChoice(found ?? []);
                  setLayerPick(fanPicksLayer(found) && first.kind === 'existing' ? first.layerId : 'new');
                },
                (e: Error) => setMessage(e.message),
              );
            },
            (e: Error) => setMessage(e.message),
          );
        }
      },
    });
    return () => sub.remove();
  }, []);

  /** A clean draw closes the screen; a failure or a note to read keeps it open with one plain sentence. */
  const finishDraw = useCallback(async (drawn: DrawReport) => {
    if (closesAfterDraw(drawn)) {
      // Show the bar full for a moment, so the draw visibly ends before the screen closes (Edwin: "the last block never filled").
      drawRun.current.full = true;
      setTick(t => t + 1);
      await new Promise<void>(resolve => setTimeout(resolve, 700));
      closeScreen();
      return;
    }
    setMessage(afterDrawMessage(drawn));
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
        fanTowardHorizon(pageRect(page.size), vp, count),
      );
      const painted = paintGuides(lines, shade.penColor, horizonColour(shade.penColor), horizonWidth(horizon, lineWidth), lineWidth);
      // The tablet is held awake from before the first device call (TASK-0070); the fan's length is known, so is its time.
      // On a full page with no "Guides" layer the fan goes on the layer picked, and Replace removes only the plugin's own
      // guides on it over the whole page, never the whole layer (TASK-0095, RISK-0005).
      const onPicked = fanPicksLayer(layers) && typeof layerPick === 'number';
      const drawn = await whileAwake(holdMs(fanDrawSeconds(painted.length)), () =>
        drawSegments(
          painted.map(p => p.segment),
          page,
          onPicked ? [pageRect(page.size)] : null,
          {penColor: shade.penColor, penWidth: lineWidth},
          painted.map(p => p.penColor),
          {widths: painted.map(p => p.penWidth), parts: painted.map(p => p.part), oldGuides, ...(onPicked ? {layer: {kind: 'existing' as const, layerId: layerPick as number}} : {})},
        ),
      );
      await finishDraw(drawn);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, count, shade, horizon, lineWidth, oldGuides, layers, layerPick, finishDraw]);

  /** The layer the guides screen draws on, as chosen in the layer row. */
  const layerChoice: LayerChoice = useMemo(
    () => (layerPick === 'new' ? {kind: 'new', name: newName} : {kind: 'existing', layerId: layerPick}),
    [layerPick, newName],
  );
  // A recognition note has no layers and draws like a PDF, so it counts as "not a note" for rows and for the draw.
  const isNote = page ? isNoteFile(page.filePath) && !recognition : true;
  const layerTarget = layers ? resolveLayerChoice(layers, layerChoice) : null;
  const layerVerdict = layersVerdict(layers, isNote, recognition);
  /** "Panel edges": each layer except the one the guides go on (top first), "Template only" and "None". */
  const stopChoices = useMemo(
    () => panelChoices(layers ?? [], hiddenPanelLayers(layerTarget?.exists ? layerTarget.layerId : null)),
    [layers, layerTarget?.exists, layerTarget?.layerId],
  );
  // A recognition note has no template to read: the guides cover the page, as in a PDF.
  const stopAt = useMemo<PanelSources>(
    () => (recognition ? {template: false, layers: []} : sourcesAfterRemember(stopChoices, stopAtPick, startingSources(stopChoices))),
    [recognition, stopChoices, stopAtPick],
  );

  /**
   * "Lines: Curved": fish-eye for one point, four-point for two level points; each curve is one element. `tilt` is the
   * lean of a lone cross (radians); the fish-eye guides turn with it, the others ignore it (TASK-0066).
   */
  const drawCurved = useCallback(async (p: PageInfo, points: Point[], panels: Rect[], circle: {centre: Point; radius: number} | null, box: boolean, tilt: number | undefined) => {
    const opts = {spokes, bend, circle, box, twoPoints, floorGrid: grid, tilt};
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
        addCurvedLines(curves, one);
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
        const {region} = found.target;
        addCurvedLines(curves, cutCurvedLines(whole, region, null));
        removeIn = [found.target.bounds];
      } else {
        addCurvedLines(curves, whole);
      }
    }
    if (curves.horizons.length + curves.others.length === 0) {
      setMessage('No guide line fits inside the box. ' + (found ? found.notes.join(' ') : ''));
      return;
    }
    setMessage('Drawing…');
    const painted = paintCurves(curves, shade.penColor, horizonColour(shade.penColor), horizonWidth(horizon, lineWidth), lineWidth);
    const drawn = await drawSegments(
      painted.map(c => c.points),
      p,
      removeIn,
      {penColor: shade.penColor, penWidth: lineWidth},
      painted.map(c => c.penColor),
      {widths: painted.map(c => c.penWidth), parts: painted.map(c => c.part), layer: layerChoice, region: found?.target?.region ?? null, listed: found?.listed, oldGuides},
    );
    await finishDraw(drawn);
  }, [count, spokes, bend, twoPoints, grid, shade, horizon, lineWidth, lasso, stopAt, layerChoice, oldGuides, finishDraw]);

  const drawGuides = useCallback(async () => {
    const input = marks ? guidesInput(marks, linesChoice) : null;
    if (!page || !marks || !input) {
      return;
    }
    const points = input.points;
    const panels = input.panels;
    const curved = linesChoice === 'curved';
    // A lone cross whose flatter bar leans tilts the one-point horizon, straight or fish-eye (TASK-0066).
    const tilt = input.tilt;
    setBusy(true);
    setMessage('Drawing…');
    try {
      // The tablet is held awake from before the first device call, the template read (TASK-0070). The number of guides
      // is known only after it, so the draw's time cannot be estimated here.
      await whileAwake(holdMs(null), async () => {
        if (curved) {
          await drawCurved(page, points, panels, input.circle, input.fromBox, tilt);
          return;
        }
        let lines: GuideLines = {horizons: [], others: []};
        let removeIn: Rect[] = panels.length > 0 ? panels : [pageRect(page.size)];
        let found: Awaited<ReturnType<typeof prepareTemplateRegion>> | null = null;
        if (panels.length > 0) {
          // Frames drawn by hand win over template boxes.
          for (const rect of targetRects(panels, page.size)) {
            const one = guideLines(points, rect, count, {verticals, tilt, floorGrid: grid});
            addGuideLines(lines, one);
          }
        } else {
          found = await prepareTemplateRegion(page, markCentre(lasso), lasso, stopAt, () => setMessage(READING_TEMPLATE_MESSAGE));
          if (found.target) {
            const whole = guideLines(points, found.target.bounds, count, {verticals, tilt, floorGrid: grid});
            const region = found.target.region;
            lines = await timed('panel: cut guides', async () => cutGuideLines(whole, points, region, null));
            removeIn = [found.target.bounds];
          } else {
            lines = guideLines(points, targetRects([], page.size)[0], count, {verticals, tilt, floorGrid: grid});
          }
          if (lines.horizons.length + lines.others.length === 0) {
            setMessage('No guide line fits inside the box. ' + found.notes.join(' '));
            return;
          }
          setMessage('Drawing…');
        }
        const painted = paintGuides(lines, shade.penColor, horizonColour(shade.penColor), horizonWidth(horizon, lineWidth), lineWidth);
        const drawn = await drawSegments(
          painted.map(p => p.segment),
          page,
          removeIn,
          {penColor: shade.penColor, penWidth: lineWidth},
          painted.map(p => p.penColor),
          {widths: painted.map(p => p.penWidth), parts: painted.map(p => p.part), layer: layerChoice, region: found?.target?.region ?? null, listed: found?.listed, oldGuides},
        );
        await finishDraw(drawn);
      });
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [page, marks, count, shade, horizon, lineWidth, lasso, stopAt, verticals, grid, linesChoice, drawCurved, layerChoice, oldGuides, finishDraw]);

  const input = marks ? guidesInput(marks, linesChoice) : null;
  const screen = input
    ? guidesScreenState(input.points, input.panels[0] ?? pageRect(page?.size ?? {width: 1920, height: 2560}), linesChoice, input.fromBox, twoPoints, spokes)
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
    <SettingRow key={key} name={name} description={ROW_DESCRIPTIONS[key]} onPress={onPress}>
      {control}
    </SettingRow>
  );

  // The line count, colour and horizon rows, shared by the fan and the guides screens.
  const countRow = described(
    'count',
    'Number of lines',
    <View style={styles.spread}>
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
    <View style={styles.spread}>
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
  const widthRow = described(
    'width',
    'Line width',
    <View style={styles.controls}>
      <Text style={styles.value}>{penSizeLabel(lineWidth)}</Text>
      <Text style={styles.chevron}>›</Text>
    </View>,
    () => setSubPage('width'),
  );
  const horizonRow = described(
    'horizon',
    'Horizon',
    <View style={styles.choiceGroup}>
      {HORIZON_CHOICES.map(c => choiceButton(c.value, c.label, c.value === horizon, () => setHorizon(c.value)))}
    </View>,
  );
  // "Old guides", shared by the fan and the guides screens; only in a note with layers.
  const oldGuidesRow = described(
    'oldGuides',
    'Old guides',
    <View style={styles.choiceGroup}>
      {OLD_GUIDES_CHOICES.map(c => choiceButton(c.value, c.label, c.value === oldGuides, () => setOldGuides(c.value)))}
    </View>,
  );

  const noLayers = isNote && layers !== null && !layerVerdict.canDraw;
  const rows = screen ? guidesRows(screen, {hasPanels: (input?.panels.length ?? 0) > 0, isNote, noLayers}) : [];
  const showRow = (key: RowKey) => rows.includes(key);
  /** The settings show once the marks are read, unless the note has no layers to draw on. */
  const settingsShown = !!input && !noLayers;
  /** The fan screen's rows once the page is read: "Old guides" only in a note with layers. */
  const fanLayerRow = isNote && !noLayers && fanPicksLayer(layers);
  const fanShown = page ? fanRows({isNote, noLayers, layerRow: fanLayerRow}) : [];
  const layerValue = layerPick === 'new' ? (newName.trim() === '' ? 'New layer' : newName.trim()) : (layerTarget?.name ?? '');
  const onLayerPage = subPage === 'layer' && (mode === 'guides' || fanLayerRow);
  const onEdgesPage = mode === 'guides' && subPage === 'edges';
  const onWidthPage = subPage === 'width';
  const edgesValue = sourcesSummary(stopAt);

  /** How full the draw's one bar is: never less than it has been during this draw. */
  const drawBar = () => {
    if (drawRun.current.full) {
      return progressBar(1);
    }
    if (step?.stage === 'template') {
      drawRun.current.withTemplate = true;
      // The step says how long it expects: 1 s in the native module, 26 s once the JavaScript decode has taken over.
      drawRun.current.templateSeconds = step.expected ?? drawRun.current.templateSeconds;
    }
    const share = step
      ? drawShare(step.stage, step.fraction, (Date.now() - step.since) / 1000, step.expected ?? 1, drawRun.current.withTemplate, oldGuides !== 'keep', drawRun.current.templateSeconds)
      : 0;
    drawRun.current.peak = Math.max(drawRun.current.peak, share);
    return progressBar(drawRun.current.peak);
  };

  /** The pinned bottom of the screen: while drawing, the step's name at the left and one bar for the whole draw at the right; otherwise a message from the last draw. Then the full-width black button. */
  const footer = (label: string, enabled: boolean, onPress: () => void) => (
    <View style={styles.footer}>
      {busy ? (
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel} numberOfLines={1}>
            {step ? step.label : message}
          </Text>
          <Text style={styles.progressBar}>{drawBar()}</Text>
        </View>
      ) : (
        message !== '' && <Text style={styles.footerMessage}>{message}</Text>
      )}
      <Pressable style={[styles.drawButton, !enabled && styles.disabled]} disabled={!enabled} onPress={onPress}>
        <Text style={styles.drawButtonText}>{label}</Text>
      </Pressable>
    </View>
  );

  const title =
    onWidthPage ? 'Line width' : onLayerPage ? 'Layer' : mode === 'guides' ? (onEdgesPage ? 'Panel edges' : 'Perspective guides') : 'One-point perspective';

  return (
    <View style={styles.container}>
      <TitleBar title={title} onBack={onWidthPage || onLayerPage || onEdgesPage ? () => setSubPage('main') : undefined} />

      {onWidthPage ? (
        <ListWindow>
          {PEN_SIZES.map(s => (
            <SettingRow
              key={s.label}
              name={s.label}
              bold
              onPress={() => {
                setLineWidth(s.units);
                setSubPage('main');
              }}>
              {lineWidth === s.units && <Tick />}
            </SettingRow>
          ))}
        </ListWindow>
      ) : mode === 'guides' && onEdgesPage ? (
        <ListWindow>
          {stopChoices.map(c => (
            <SettingRow key={choiceKey(c)} name={choiceLabel(c)} bold onPress={() => setStopAt(toggleChoice(stopAt, c, stopChoices))}>
              {isTicked(stopAt, c) && <Tick />}
            </SettingRow>
          ))}
        </ListWindow>
      ) : onLayerPage ? (
        <ListWindow>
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
          <SettingRow name="+ New layer" bold disabled={!canMakeLayer(layers ?? [])} onPress={() => setLayerPick('new')}>
            {layerPick === 'new' && <Tick />}
          </SettingRow>
          {!canMakeLayer(layers ?? []) && <Text style={styles.found}>{PAGE_FULL_MESSAGE}</Text>}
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
        </ListWindow>
      ) : mode === 'guides' ? (
        <>
          <ListWindow>
            <Text style={styles.found}>
              {marks ? describeMarks(marks, page?.size) : message !== '' ? '' : 'Reading the selection…'}
            </Text>

            {marks && marks.kind === 'error' && input && (
              <Text style={styles.found}>
                {`A large circle: radius ${Math.round(input.circle?.radius ?? 0)} px. Curved guides use it as the fish-eye circle.`}
              </Text>
            )}

            {settingsShown && showRow('oldGuides') && oldGuidesRow}
            {settingsShown && countRow}
            {settingsShown && colourRow}
            {settingsShown && widthRow}
            {settingsShown && horizonRow}

            {settingsShown &&
              described(
                'lines',
                'Lines',
                <View style={styles.choiceGroup}>
                  {LINES_CHOICES.map(c => choiceButton(c.value, c.label, c.value === linesChoice, () => setLinesChoice(c.value)))}
                </View>,
              )}

            {input &&
              showRow('spokes') &&
              described(
                'spokes',
                'Spokes',
                <View style={styles.choiceGroup}>
                  {SPOKES_CHOICES.map(c => choiceButton(c.value, c.label, c.value === spokes, () => setSpokes(c.value)))}
                </View>,
              )}

            {input &&
              showRow('bend') &&
              described(
                'bend',
                'Bend',
                <View style={styles.choiceGroup}>
                  {BEND_CHOICES.map(c => choiceButton(c.value, c.label, c.value === bend, () => setBend(c.value)))}
                </View>,
              )}

            {input &&
              showRow('type') &&
              described(
                'type',
                'Type',
                <View style={styles.choiceGroup}>
                  {TWO_POINTS_CHOICES.map(c => choiceButton(c.value, c.label, c.value === twoPoints, () => setTwoPoints(c.value)))}
                </View>,
              )}

            {screen?.message && <Text style={styles.found}>{screen.message}</Text>}

            {input &&
              showRow('verticals') &&
              described('verticals', 'Vertical lines', <Toggle on={verticals} onPress={() => setVerticals(!verticals)} />, () => setVerticals(!verticals))}

            {input &&
              showRow('grid') &&
              described('grid', 'Floor grid', <Toggle on={grid} onPress={() => setGrid(!grid)} />, () => setGrid(!grid))}

            {input &&
              showRow('stopAt') &&
              described(
                'stopAt',
                'Panel edges',
                <View style={styles.controls}>
                  <Text style={[styles.value, styles.valueOneLine]} numberOfLines={1}>
                    {edgesValue}
                  </Text>
                  <Text style={styles.chevron}>›</Text>
                </View>,
                () => setSubPage('edges'),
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
            {layerVerdict.message && (input || (page && (isNote || recognition))) && <Text style={styles.found}>{layerVerdict.message}</Text>}

          </ListWindow>
          {footer('Draw', canDraw, drawGuides)}
        </>
      ) : (
        <>
          <ListWindow>
            <Text style={styles.found}>
              {page ? `Page ${page.page + 1}: ${page.size.width} × ${page.size.height} px` : 'Reading the current page…'}
            </Text>
            {fanShown.includes('oldGuides') && oldGuidesRow}
            {!noLayers && countRow}
            {!noLayers && colourRow}
            {!noLayers && widthRow}
            {!noLayers && horizonRow}
            {fanLayerRow &&
              described(
                'layer',
                'Layer',
                <View style={styles.controls}>
                  <Text style={styles.value}>{layerValue}</Text>
                  <Text style={styles.chevron}>›</Text>
                </View>,
                () => setSubPage('layer'),
              )}
            {(noLayers || recognition) && <Text style={styles.found}>{layerVerdict.message}</Text>}
          </ListWindow>
          {footer('Draw fan', !!page && !busy && !noLayers, draw)}
        </>
      )}
    </View>
  );
}

/** The width of the button column at the right of every row, so every description wraps at the same place (TASK-0049). */
const CONTROL_WIDTH = 260;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#ffffff'},
  titleBar: {height: 72, backgroundColor: '#000000', flexDirection: 'row', alignItems: 'center'},
  titleText: {position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 26, color: '#ffffff'},
  barButton: {paddingHorizontal: 20, height: 72, justifyContent: 'center'},
  barIcon: {fontSize: 34, color: '#ffffff'},
  /** The ‹ of a sub-page: a square's left and bottom borders turned 45 degrees, about as big as the ✕. */
  backChevron: {width: 22, height: 22, marginLeft: 8, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: '#ffffff', transform: [{rotate: '45deg'}]},
  scroll: {flex: 1},
  moreBelow: {position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 28, paddingVertical: 6, backgroundColor: '#ffffff'},
  moreBelowText: {fontSize: 20, color: '#000000'},
  found: {fontSize: 20, color: '#000000', marginHorizontal: 28, marginTop: 16},
  setting: {marginHorizontal: 28, paddingVertical: 16, borderBottomWidth: 2, borderBottomColor: '#000000', flexDirection: 'row', alignItems: 'flex-start'},
  settingText: {flex: 1, marginRight: 24, minHeight: 44, justifyContent: 'center'},
  settingControl: {alignSelf: 'center', width: CONTROL_WIDTH, alignItems: 'flex-end'},
  choiceGroup: {flexDirection: 'row', alignSelf: 'stretch', gap: 10},
  spread: {flexDirection: 'row', alignSelf: 'stretch', alignItems: 'center', justifyContent: 'space-between'},
  settingName: {fontSize: 24, color: '#000000'},
  settingNameBold: {fontWeight: '600'},
  settingDescription: {fontSize: 19, lineHeight: 26, color: '#000000', marginTop: 6},
  controls: {flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 1, flexWrap: 'wrap', gap: 10},
  value: {fontSize: 22, color: '#000000'},
  /** The "Panel edges" summary stays on one line in the control column; a long one ends in "…" (TASK-0076). */
  valueOneLine: {flexShrink: 1},
  chevron: {fontSize: 40, color: '#000000', marginTop: -6},
  stepButton: {width: 60, height: 52, borderWidth: 2, borderColor: '#000000', alignItems: 'center', justifyContent: 'center'},
  stepText: {fontSize: 30, fontWeight: '700', color: '#000000'},
  countText: {minWidth: 56, textAlign: 'center', fontSize: 26, fontWeight: '700', color: '#000000'},
  swatchFrame: {padding: 4, borderWidth: 4, borderColor: '#ffffff'},
  swatchFrameOn: {borderColor: '#000000'},
  swatch: {width: 44, height: 44, borderWidth: 1, borderColor: '#000000'},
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
  choice: {flex: 1, minHeight: 52, borderWidth: 2, borderColor: '#000000', paddingVertical: 8, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center'},
  choiceOn: {backgroundColor: '#000000'},
  choiceText: {fontSize: 22, color: '#000000'},
  choiceOnText: {color: '#ffffff'},
  footer: {paddingHorizontal: 28, paddingTop: 12, paddingBottom: 28, backgroundColor: '#ffffff'},
  footerMessage: {fontSize: 20, color: '#000000', marginBottom: 12},
  progressRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 12},
  progressBar: {fontSize: 22, color: '#000000', marginLeft: 16},
  progressLabel: {flex: 1, fontSize: 20, color: '#000000'},
  drawButton: {backgroundColor: '#000000', paddingVertical: 24, alignItems: 'center'},
  drawButtonText: {fontSize: 26, color: '#ffffff'},
  disabled: {opacity: 0.4},
});

export default App;
