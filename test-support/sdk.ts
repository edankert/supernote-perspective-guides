/**
 * A stand-in for the Supernote plugin SDK (`sn-plugin-lib`), for tests that run on a computer (FEAT-0011).
 *
 * It does three things:
 * 1. It keeps one note in memory (file path, page size, layers top first, elements) that the file calls read and change.
 * 2. It records every call with its arguments, in order, so a test can say "no `deleteElements` call was made".
 * 3. It lets a test make any call fail, with an error code and message, or throw.
 *
 * `__mocks__/sn-plugin-lib.ts` hands these objects to the code under test. The state lives on `globalThis`, so a module copy
 * made by `jest.isolateModules` (to start the plugin's own memory fresh) still talks to the same note and the same call list.
 *
 * What the mock assumes about the tablet (see FEAT-0011, "Assumptions"):
 * - `deleteElements` leaves the other elements' `numInPage` as they were. Whether the tablet renumbers is not known.
 * - A new element gets the next `numInPage`, one above the highest ever used on the page, so a deleted number never returns.
 * - `insertLayer` puts the new layer at the top of the list, above every other layer. The background layer stays last.
 * - `getLayers` and `getElements` answer copies, so code that changes an answer does not change the note.
 * - The page template (TASK-0088): `getNotePageTemplate` answers the note's `template` (name and md5), or "blank" when it has none.
 *   `generateNoteTemplatePng` records the path and, when a test gave a picture with `setTemplatePicture`, keeps those bytes as the
 *   file at that path. The plugin reads the file with `fetch('file://' + path)`, which `installFileFetch` answers; `deleteFile` removes it.
 *   With no picture set, no file is written and the read fails, as TASK-0087 found.
 */

export type Pt = {x: number; y: number};
export type NoteLayer = {name: string; layerId: number; isVisible?: boolean; isCurrentLayer?: boolean};
export type NoteElement = {
  layerNum?: number;
  numInPage?: number;
  pageNum?: number;
  type?: number;
  thickness?: number;
  geometry?: {type?: string; points?: Pt[]; penColor?: number; penWidth?: number; penType?: number; [k: string]: unknown} | null;
  stroke?: {penColor?: number; points?: unknown} | null;
  [k: string]: unknown;
};
export type NoteTemplate = {name?: string; md5?: string};
export type NoteSetup = {
  filePath?: string;
  page?: number;
  size?: {width: number; height: number};
  /** The layers, top first, the background layer (id -1) last. */
  layers?: NoteLayer[];
  elements?: NoteElement[];
  template?: NoteTemplate | null;
};
export type Note = {
  filePath: string;
  page: number;
  size: {width: number; height: number};
  layers: NoteLayer[];
  elements: NoteElement[];
  template: NoteTemplate | null;
  /** The highest `numInPage` ever given on this page. */
  lastNum: number;
};
export type Call = {api: string; name: string; args: unknown[]};
export type ButtonListener = {onButtonPress: (event: {id: number}) => void};
type Failure = {code?: number; message?: string; throws?: string; times: number};

export const BACKGROUND: NoteLayer = {name: 'Background Layer', layerId: -1, isVisible: true};
export const MAIN: NoteLayer = {name: 'Main Layer', layerId: 0, isVisible: true};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const ok = <T,>(result: T) => ({success: true, result});

function makeNote(setup: NoteSetup = {}): Note {
  const note: Note = {
    filePath: setup.filePath ?? '/sdcard/NOTE/Note/test.note',
    page: setup.page ?? 0,
    size: setup.size ?? {width: 1920, height: 2560},
    layers: clone(setup.layers ?? [MAIN, BACKGROUND]),
    elements: [],
    template: setup.template ?? null,
    lastNum: -1,
  };
  for (const el of setup.elements ?? []) {
    const copy = clone(el);
    if (typeof copy.numInPage !== 'number') {
      copy.numInPage = note.lastNum + 1;
    }
    note.lastNum = Math.max(note.lastNum, copy.numInPage);
    note.elements.push(copy);
  }
  return note;
}

export function createSdk() {
  let note: Note = makeNote();
  let lasso: unknown[] = [];
  /** What getLassoElements returns; null makes it fail, as it does on a device that cannot read the lasso's elements. */
  let lassoElements: unknown[] | null = null;
  let calls: Call[] = [];
  let failures = new Map<string, Failure>();
  let listeners: ButtonListener[] = [];
  let permission = 1;
  let pluginDir: string | null = '/data/plugin';
  let picture: Uint8Array | null = null;
  let files = new Map<string, Uint8Array>();

  /** Records the call, then fails it when a test asked for that, else runs it. */
  function call<T>(api: string, name: string, args: unknown[], run: () => T): Promise<unknown> {
    calls.push({api, name, args});
    const key = api + '.' + name;
    const f = failures.get(key);
    if (f) {
      f.times -= 1;
      if (f.times <= 0) {
        failures.delete(key);
      }
      if (f.throws !== undefined) {
        return Promise.reject(new Error(f.throws));
      }
      return Promise.resolve({success: false, error: {code: f.code, message: f.message}});
    }
    try {
      return Promise.resolve(run());
    } catch (e) {
      return Promise.reject(e);
    }
  }

  const sdk = {
    // ---- what a test does ------------------------------------------------------------------------------------------
    /** Starts a new note. */
    setNote(setup: NoteSetup = {}): Note {
      note = makeNote(setup);
      return note;
    },
    /** The note as it is now (live, not a copy). */
    get note(): Note {
      return note;
    },
    /** Sets what the lasso returns. */
    setLasso(shapes: unknown[]): void {
      lasso = shapes;
    },
    /** Sets what getLassoElements returns (the lasso's elements, with their tags); null, the default, makes the call fail. */
    setLassoElements(elements: unknown[] | null): void {
      lassoElements = elements;
    },
    /** 1 or 2 grants the permission, 0 or -1 refuses it. */
    setPermission(value: number): void {
      permission = value;
    },
    setPluginDir(dir: string | null): void {
      pluginDir = dir;
    },
    /** The PNG bytes `generateNoteTemplatePng` writes for every template, or null to write nothing. */
    setTemplatePicture(png: Uint8Array | null): void {
      picture = png;
    },
    /** The bytes of a file the stand-in holds (written by `generateNoteTemplatePng`), or undefined. */
    fileAt(path: string): Uint8Array | undefined {
      return files.get(path);
    },
    get fileCount(): number {
      return files.size;
    },
    /** Makes the call fail with {success: false, error: {code, message}}. `times` calls fail; the default is every call. */
    fail(api: string, name: string, code: number, message: string, times: number = Infinity): void {
      failures.set(api + '.' + name, {code, message, times});
    },
    /** Makes the call throw, the way a native error does. */
    failByThrowing(api: string, name: string, message: string, times: number = Infinity): void {
      failures.set(api + '.' + name, {throws: message, times});
    },
    clearFailures(): void {
      failures = new Map();
    },
    /** Every call so far, in order. */
    get calls(): Call[] {
      return calls;
    },
    /** The calls to one function, in order. */
    callsTo(name: string): Call[] {
      return calls.filter(c => c.name === name);
    },
    /** What the plugin does when Edwin presses a toolbar button: every listener registered now hears it. */
    press(id: number): void {
      for (const l of [...listeners]) {
        l.onButtonPress({id});
      }
    },
    get listenerCount(): number {
      return listeners.length;
    },
    /** Back to an empty default note, no calls, no failures, no listeners. */
    reset(): void {
      note = makeNote();
      lasso = [];
      lassoElements = null;
      calls = [];
      failures = new Map();
      listeners = [];
      permission = 1;
      pluginDir = '/data/plugin';
      picture = null;
      files = new Map();
    },

    // ---- what the plugin calls -------------------------------------------------------------------------------------
    PluginManager: {
      init(): void {
        calls.push({api: 'PluginManager', name: 'init', args: []});
      },
      registerButton(...args: unknown[]): void {
        calls.push({api: 'PluginManager', name: 'registerButton', args});
      },
      registerButtonListener(listener: ButtonListener): {remove: () => void} {
        calls.push({api: 'PluginManager', name: 'registerButtonListener', args: [listener]});
        listeners.push(listener);
        return {
          remove: () => {
            calls.push({api: 'PluginManager', name: 'removeButtonListener', args: []});
            listeners = listeners.filter(l => l !== listener);
          },
        };
      },
      hasPermission: (...args: unknown[]) => call('PluginManager', 'hasPermission', args, () => permission),
      requestPermission: (...args: unknown[]) => call('PluginManager', 'requestPermission', args, () => permission),
      closePluginView: (...args: unknown[]) => call('PluginManager', 'closePluginView', args, () => true),
      getPluginDirPath: (...args: unknown[]) => call('PluginManager', 'getPluginDirPath', args, () => pluginDir),
    },
    PluginCommAPI: {
      getCurrentFilePath: (...args: unknown[]) => call('PluginCommAPI', 'getCurrentFilePath', args, () => ok(note.filePath)),
      getCurrentPageNum: (...args: unknown[]) => call('PluginCommAPI', 'getCurrentPageNum', args, () => ok(note.page)),
      getLassoGeometries: (...args: unknown[]) => call('PluginCommAPI', 'getLassoGeometries', args, () => ok(clone(lasso))),
      getLassoElements: (...args: unknown[]) =>
        call('PluginCommAPI', 'getLassoElements', args, () =>
          lassoElements === null ? {success: false, error: {code: 500, message: 'no lasso elements'}} : ok(clone(lassoElements)),
        ),
      recycleElement: (...args: unknown[]) => call('PluginCommAPI', 'recycleElement', args, () => true),
      /** A blank element, as the device makes one; the plugin fills in the layer, page and geometry. */
      createElement: (...args: unknown[]) => call('PluginCommAPI', 'createElement', args, () => ok({type: args[0] as number})),
      reloadFile: (...args: unknown[]) => call('PluginCommAPI', 'reloadFile', args, () => ok(true)),
      /** A PDF has no layers: the lines are kept beside the others, with no layer number. */
      insertPageElements: (...args: unknown[]) =>
        call('PluginCommAPI', 'insertPageElements', args, () => {
          for (const el of args[0] as NoteElement[]) {
            sdk.addElement(el);
          }
          return ok(true);
        }),
    },
    PluginFileAPI: {
      getPageSize: (...args: unknown[]) => call('PluginFileAPI', 'getPageSize', args, () => ok({...note.size})),
      getLayers: (...args: unknown[]) => call('PluginFileAPI', 'getLayers', args, () => ok(clone(note.layers))),
      getElements: (...args: unknown[]) =>
        call('PluginFileAPI', 'getElements', args, () => ok(clone([...note.elements].sort((a, b) => (a.numInPage ?? 0) - (b.numInPage ?? 0))))),
      insertLayer: (...args: unknown[]) =>
        call('PluginFileAPI', 'insertLayer', args, () => {
          const layer = args[2] as NoteLayer;
          note.layers.unshift({name: layer.name, layerId: layer.layerId, isVisible: layer.isVisible ?? true, isCurrentLayer: layer.isCurrentLayer ?? false});
          return ok(true);
        }),
      insertElements: (...args: unknown[]) =>
        call('PluginFileAPI', 'insertElements', args, () => {
          for (const el of args[2] as NoteElement[]) {
            sdk.addElement(el);
          }
          return ok(true);
        }),
      deleteElements: (...args: unknown[]) =>
        call('PluginFileAPI', 'deleteElements', args, () => {
          const nums = new Set(args[2] as number[]);
          note.elements = note.elements.filter(e => !nums.has(e.numInPage as number));
          return ok(true);
        }),
      clearLayerElements: (...args: unknown[]) =>
        call('PluginFileAPI', 'clearLayerElements', args, () => {
          note.elements = note.elements.filter(e => e.layerNum !== args[2]);
          return ok(true);
        }),
      getNotePageTemplate: (...args: unknown[]) => call('PluginFileAPI', 'getNotePageTemplate', args, () => ok({...(note.template ?? {name: 'blank', md5: 'blank'})})),
      generateNoteTemplatePng: (...args: unknown[]) =>
        call('PluginFileAPI', 'generateNoteTemplatePng', args, () => {
          if (picture) {
            files.set(args[2] as string, picture);
          }
          return ok(true);
        }),
    },
    PluginNoteAPI: {
      saveCurrentNote: (...args: unknown[]) => call('PluginNoteAPI', 'saveCurrentNote', args, () => ok(true)),
    },
    FileUtils: {
      deleteFile: (...args: unknown[]) =>
        call('FileUtils', 'deleteFile', args, () => {
          files.delete(args[0] as string);
          return true;
        }),
    },

    /** The answer of `fetch('file://' + path)` for a file the stand-in holds; a missing file is a network error, as on the tablet. */
    async fetchFile(url: string): Promise<{ok: boolean; status: number; arrayBuffer: () => Promise<ArrayBuffer>}> {
      const bytes = files.get(url.replace(/^file:\/\//, ''));
      if (!bytes) {
        throw new TypeError('Network request failed');
      }
      return {ok: true, status: 200, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer};
    },

    /** Puts an element into the note with the next `numInPage` (used by the insert calls; a test may use it to set up). */
    addElement(el: NoteElement): NoteElement {
      const copy = clone(el);
      if (typeof copy.numInPage !== 'number') {
        copy.numInPage = note.lastNum + 1;
      }
      note.lastNum = Math.max(note.lastNum, copy.numInPage);
      note.elements.push(copy);
      return copy;
    },
  };
  return sdk;
}

export type Sdk = ReturnType<typeof createSdk>;

const KEY = '__perspectiveGuidesTestSdk';
const holder = globalThis as unknown as Record<string, Sdk | undefined>;

/** The one SDK stand-in of this test file, shared by every module copy. */
export const sdk: Sdk = holder[KEY] ?? (holder[KEY] = createSdk());

/** Makes `fetch` answer file:// paths from the stand-in's files. Returns the function that puts the old `fetch` back; call it in afterAll. */
export function installFileFetch(): () => void {
  const g = globalThis as unknown as {fetch?: unknown};
  const before = g.fetch;
  g.fetch = (url: string) => sdk.fetchFile(String(url));
  return () => {
    g.fetch = before;
  };
}

/** A straight line element as the device lists it: on a layer, with a pen colour and width. */
export function lineElement(layerNum: number, points: Pt[], pen: {penColor?: number; penWidth?: number} = {}): NoteElement {
  return {
    layerNum,
    type: 700,
    thickness: pen.penWidth ?? 100,
    geometry: {type: 'straightLine', points, penColor: pen.penColor ?? 0, penWidth: pen.penWidth ?? 100, penType: 10},
  };
}
