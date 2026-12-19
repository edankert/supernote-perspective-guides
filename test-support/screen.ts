/**
 * Mounts the plugin's screen (`App.tsx`) for a test, with `sn-plugin-lib` replaced by the stand-in in `test-support/sdk.ts`
 * (FEAT-0011). A test presses the lasso or toolbar button the way the tablet does, reads the screen as the text a person sees,
 * and presses rows and buttons by their words.
 *
 * Module memory. `App.tsx` remembers the last choice of most rows in module variables, and `src/supernote.ts` caches template
 * pictures, for as long as the plugin runs. A test says which it wants:
 * - `mountScreen({memory: 'fresh'})` (the default) loads new copies of the modules: nothing is remembered.
 * - `mountScreen({memory: 'carry'})` uses the copies of the last mount, so the choices of the test before are still there.
 *
 * The helper is in `test-support/`, not `__tests__/`, because Jest runs every file under `__tests__/` as a test file.
 */
import type {ReactTestInstance, ReactTestRenderer} from 'react-test-renderer';
import {BUTTON_DRAW, BUTTON_GUIDES} from '../src/buttons';
import {sdk} from './sdk';

type Bundle = {
  React: typeof import('react');
  TR: typeof import('react-test-renderer');
  RN: typeof import('react-native');
  App: React.ComponentType;
};

let carried: Bundle | null = null;
const mounted: Screen[] = [];

/** Loads `App.tsx` with its own copy of React and the renderer, so hooks and the renderer agree. */
function load(fresh: boolean): Bundle {
  if (!fresh && carried) {
    return carried;
  }
  let bundle: Bundle | undefined;
  // A new module registry: the plugin's modules, React, react-native and the renderer are all loaded again, together.
  // (`jest.isolateModules` is not used: react-native loads its components the first time they are read, and a read at render
  // time lands in the main registry, giving two copies of React.)
  jest.resetModules();
  bundle = {
    React: require('react'),
    TR: require('react-test-renderer'),
    RN: require('react-native'),
    App: require('../App').default,
  };
  carried = bundle as Bundle;
  return carried;
}

/** Lets pending promises and zero-delay timers run, with the renderer applying the updates they cause. */
async function flush(bundle: Bundle, rounds: number = 12): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await bundle.TR.act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 0));
    });
  }
}

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce((all, s) => ({...all, ...flatten(s)}), {});
  }
  return style && typeof style === 'object' ? (style as Record<string, unknown>) : {};
};

export class Screen {
  constructor(
    private readonly bundle: Bundle,
    private readonly renderer: ReactTestRenderer,
  ) {}

  private get root(): ReactTestInstance {
    return this.renderer.root;
  }

  private textOf(node: ReactTestInstance | string): string {
    return typeof node === 'string' ? node : node.children.map(c => this.textOf(c)).join('');
  }

  private textNodes(under: ReactTestInstance = this.root): ReactTestInstance[] {
    return under.findAll(n => n.type === this.bundle.RN.Text);
  }

  /** Every piece of text on the screen, top to bottom, as a person reads it. */
  texts(): string[] {
    return this.textNodes().map(n => this.textOf(n));
  }

  /** True when a piece of text equals `text` exactly. */
  has(text: string): boolean {
    return this.texts().includes(text);
  }

  /** True when some piece of text contains `part`. */
  hasPart(part: string): boolean {
    return this.texts().some(t => t.includes(part));
  }

  /** The text that contains `part` (the first one); throws when there is none, listing what is on the screen. */
  sentence(part: string): string {
    const found = this.texts().find(t => t.includes(part));
    if (found === undefined) {
      throw new Error('No text on the screen contains "' + part + '". The screen shows: ' + JSON.stringify(this.texts()));
    }
    return found;
  }

  private pressables(): ReactTestInstance[] {
    return this.root.findAll(n => n.type === this.bundle.RN.Pressable);
  }

  /**
   * The pressable named by its accessibility label or by its words; the innermost when rows hold buttons. `inRow` limits the
   * search to one settings row, for words that appear in two rows ("Straight" is a choice of both Lines and Spokes).
   */
  private pressable(label: string, inRow?: string): ReactTestInstance {
    const all = inRow === undefined ? this.pressables() : this.row(inRow).findAll(n => n.type === this.bundle.RN.Pressable);
    const matches = all.filter(p => p.props.accessibilityLabel === label || this.textNodes(p).some(t => this.textOf(t) === label));
    if (matches.length === 0) {
      throw new Error('No button or row called "' + label + '"' + (inRow ? ' in the row "' + inRow + '"' : '') + '. The screen shows: ' + JSON.stringify(this.texts()));
    }
    return matches.reduce((best, p) => (this.textNodes(p).length < this.textNodes(best).length ? p : best));
  }

  /** True when a button or row of that name exists. */
  hasButton(label: string, inRow?: string): boolean {
    try {
      this.pressable(label, inRow);
      return true;
    } catch {
      return false;
    }
  }

  /** True when the button is greyed out (it ignores presses). */
  isDisabled(label: string, inRow?: string): boolean {
    return this.pressable(label, inRow).props.disabled === true;
  }

  /** True when a choice button (Straight, Curved, Thick, ...) is the chosen one: the black one. */
  isChosen(label: string, inRow?: string): boolean {
    return flatten(this.pressable(label, inRow).props.style).backgroundColor === '#000000';
  }

  /** True when a colour square is the chosen one: it has the black frame. */
  isColourChosen(label: string): boolean {
    return flatten(this.pressable(label).props.style).borderColor === '#000000';
  }

  /** Presses a button or row by its words. A greyed-out button throws, as it would not react on the tablet. */
  async press(label: string, inRow?: string): Promise<void> {
    const p = this.pressable(label, inRow);
    if (p.props.disabled === true) {
      throw new Error('"' + label + '" is greyed out; pressing it does nothing.');
    }
    await this.bundle.TR.act(async () => {
      p.props.onPress();
    });
    await this.settle();
  }

  /** The names of the settings rows, top to bottom, among a list of names the test expects (the rest of the text is ignored). */
  rows(names: string[] = ROW_NAMES): string[] {
    return this.texts().filter(t => names.includes(t));
  }

  /** The row that holds the text `name` as its name. */
  private row(name: string): ReactTestInstance {
    let node: ReactTestInstance | null = this.textNodes().find(t => this.textOf(t) === name) ?? null;
    if (!node) {
      throw new Error('No row called "' + name + '". The screen shows: ' + JSON.stringify(this.texts()));
    }
    while (node && flatten(node.props.style).borderBottomWidth === undefined) {
      node = node.parent;
    }
    if (!node) {
      throw new Error('"' + name + '" is not in a row.');
    }
    return node;
  }

  /** True when the words at the right of a row are one piece of text that is set to stay on one line. */
  rowValueIsOneLine(name: string): boolean {
    const value = this.textNodes(this.row(name)).filter(t => this.textOf(t) === this.rowValue(name));
    return value.length === 1 && value[0].props.numberOfLines === 1;
  }

  /** The words at the right of a row, such as the count or the layer chosen; for a row with a tick, "✓". */
  rowValue(name: string): string {
    const row = this.row(name);
    const own = new Set<string>([name]);
    const description = this.texts().find(t => t.length > name.length && row.findAll(n => n.type === this.bundle.RN.Text && this.textOf(n) === t).length > 0);
    if (description) {
      own.add(description);
    }
    return this.textNodes(row)
      .map(t => this.textOf(t))
      .filter(t => !own.has(t) && t !== '›')
      .join(' ');
  }

  /** The line count the "Number of lines" row shows. */
  lineCount(): number {
    const shown = this.textNodes(this.row('Number of lines'))
      .map(t => this.textOf(t))
      .find(t => /^\d+$/.test(t));
    return Number(shown);
  }

  /** True when the row carries the round tick that marks the chosen item of a list. */
  isTicked(name: string): boolean {
    return this.textNodes(this.row(name)).some(t => this.textOf(t) === '✓');
  }

  /** The text in the layer-name field of the "Layer" page. */
  nameField(): string {
    return this.root.findByType(this.bundle.RN.TextInput).props.value;
  }

  /** Types into the layer-name field. */
  async typeName(text: string): Promise<void> {
    const field = this.root.findByType(this.bundle.RN.TextInput);
    await this.bundle.TR.act(async () => {
      field.props.onChangeText(text);
    });
    await this.settle();
  }

  /** Reports the size of the list window and its content, then scrolls it to `y`: what the tablet's own layout does. */
  async layoutList(window: number, content: number, y: number = 0): Promise<void> {
    const list = this.root.findByType(this.bundle.RN.ScrollView);
    await this.bundle.TR.act(async () => {
      list.props.onLayout({nativeEvent: {layout: {height: window}}});
      list.props.onContentSizeChange(0, content);
      list.props.onScroll({nativeEvent: {contentOffset: {y}}});
    });
  }

  async scrollList(y: number): Promise<void> {
    const list = this.root.findByType(this.bundle.RN.ScrollView);
    await this.bundle.TR.act(async () => {
      list.props.onScroll({nativeEvent: {contentOffset: {y}}});
    });
  }

  /** The tablet's toolbar button for the guides (the lasso menu). */
  async pressLasso(): Promise<void> {
    await this.pressToolbar(BUTTON_GUIDES);
  }

  /** The tablet's toolbar button for the fan screen. */
  async pressFan(): Promise<void> {
    await this.pressToolbar(BUTTON_DRAW);
  }

  async pressToolbar(id: number): Promise<void> {
    await this.bundle.TR.act(async () => {
      sdk.press(id);
    });
    await this.settle();
  }

  /**
   * Presses a button, then lets the plugin work one timer round at a time, noting the screen's words after each round, until the
   * screen has closed (the SDK's `closePluginView` was called again) or `maxRounds` rounds have passed. Gives the distinct screens seen in
   * order, so a test can say "Reading the template showed, with a bar". A single `press` shows only the screen at its end.
   */
  async pressWatching(label: string, maxRounds: number = 600): Promise<string[][]> {
    const seen: string[][] = [];
    const note = () => {
      const now = this.texts();
      if (!seen.length || seen[seen.length - 1].join('|') !== now.join('|')) {
        seen.push(now);
      }
    };
    const p = this.pressable(label);
    // Inside `act` React draws only when the callback ends, so every step of the draw would go by unseen. Outside it, React
    // draws as the plugin works, and each round of the loop sees what the tablet would show.
    const closed = sdk.callsTo('closePluginView').length;
    const env = globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT?: boolean};
    const before = env.IS_REACT_ACT_ENVIRONMENT;
    env.IS_REACT_ACT_ENVIRONMENT = false;
    try {
      p.props.onPress();
      note();
      for (let i = 0; i < maxRounds && sdk.callsTo('closePluginView').length === closed; i++) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        note();
      }
    } finally {
      env.IS_REACT_ACT_ENVIRONMENT = before;
    }
    await this.settle();
    return seen;
  }

  /** Waits until the screen has stopped changing: every pending device call has answered and its update is drawn. */
  async settle(): Promise<void> {
    await flush(this.bundle);
  }

  /** Waits `ms` of real time, for a draw that closes the screen after its pause. */
  async wait(ms: number): Promise<void> {
    await this.bundle.TR.act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, ms));
    });
    await this.settle();
  }

  /**
   * Waits until the draw that was just pressed has ended: the screen has closed itself, or the draw button works again. It polls
   * instead of waiting a fixed time, because the screen closes 700 ms after the draw's last device call and a slow machine
   * finishes the draw late (CI failed on 2026-12-19 with a fixed 760 ms).
   */
  async waitForDrawEnd(maxMs: number = 20000): Promise<void> {
    const closed = sdk.callsTo('closePluginView').length;
    const label = this.hasButton('Draw fan') ? 'Draw fan' : 'Draw';
    const until = Date.now() + maxMs;    for (;;) {
      await this.bundle.TR.act(async () => {
        await new Promise<void>(resolve => setTimeout(resolve, 5));
      });
      if (sdk.callsTo('closePluginView').length > closed || (this.hasButton(label) && !this.isDisabled(label))) {
        break;
      }
      if (Date.now() > until) {
        throw new Error('The draw did not end within ' + maxMs + ' ms. The screen shows: ' + JSON.stringify(this.texts()));
      }
    }
    await this.settle();
  }

  unmount(): void {
    this.bundle.TR.act(() => {
      this.renderer.unmount();
    });
  }
}

/** The rows' names, in the order the guides and fan screens show them. */
export const ROW_NAMES = ['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon', 'Lines', 'Spokes', 'Bend', 'Type', 'Vertical lines', 'Floor grid', 'Panel edges', 'Layer'];

type MountOptions = {memory?: 'fresh' | 'carry'};

/**
 * Mounts the screen the way the tablet does when the plugin opens: nothing is read yet. A test then presses the toolbar
 * or lasso button. The sdk stand-in must already hold the note and the lasso.
 */
export async function mountScreen(options: MountOptions = {}): Promise<Screen> {
  (globalThis as unknown as {IS_REACT_ACT_ENVIRONMENT: boolean}).IS_REACT_ACT_ENVIRONMENT = true;
  const bundle = load((options.memory ?? 'fresh') === 'fresh');
  let renderer!: ReactTestRenderer;
  await bundle.TR.act(async () => {
    renderer = bundle.TR.create(bundle.React.createElement(bundle.App));
  });
  const screen = new Screen(bundle, renderer);
  mounted.push(screen);
  await screen.settle();
  return screen;
}

/** Unmounts every screen of the test; call it in `afterEach`, so no listener or timer outlives the test. */
export function unmountAll(): void {
  while (mounted.length > 0) {
    (mounted.pop() as Screen).unmount();
  }
}

/** Forgets the copies the next `memory: 'carry'` mount would reuse. */
export function forgetModules(): void {
  carried = null;
}
