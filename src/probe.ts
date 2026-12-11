/**
 * TEMPORARY probe for TASK-0040 (remove afterwards): logs every element on the current page (numInPage, layer, type,
 * pen colour and width, points) to logcat under the tag ReactNativeJS with the prefix PGPROBE, and writes the template
 * picture and a page picture into the plugin's folder for pulling over USB.
 */
import {PluginCommAPI, PluginFileAPI, PluginManager, PluginNoteAPI} from 'sn-plugin-lib';

const out = (s: string) => {
  for (let i = 0; i < s.length; i += 3000) {
    console.log('PGPROBE ' + s.slice(i, i + 3000));
  }
};

const scalars = (o: any): Record<string, unknown> => {
  const r: Record<string, unknown> = {};
  if (!o || typeof o !== 'object') {
    return r;
  }
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (v === null || ['number', 'string', 'boolean'].includes(typeof v)) {
      r[k] = v;
    }
  }
  return r;
};

export async function probePageStrokes(): Promise<string> {
  const path = ((await PluginCommAPI.getCurrentFilePath()) as any)?.result as string;
  const page = ((await PluginCommAPI.getCurrentPageNum()) as any)?.result as number;
  out('BEGIN ' + JSON.stringify({path, page}));
  await PluginNoteAPI.saveCurrentNote();
  const listed = (await PluginFileAPI.getElements(page, path)) as any;
  out('COUNT ' + (Array.isArray(listed?.result) ? listed.result.length : JSON.stringify(listed)));
  for (const [index, el] of (listed?.result ?? []).entries()) {
    const rec: Record<string, unknown> = {index, el: scalars(el), geometry: scalars(el?.geometry), stroke: scalars(el?.stroke)};
    if (Array.isArray(el?.geometry?.points)) {
      rec.geoPoints = el.geometry.points;
    }
    const acc = el?.stroke?.points;
    if (acc && typeof acc.size === 'function') {
      const n = await acc.size();
      rec.strokeCount = n;
      rec.strokePoints = n > 0 ? await acc.getRange(0, n) : [];
    }
    out('EL ' + JSON.stringify(rec));
    out('ELEND ' + index);
  }
  const dir = ((await PluginManager.getPluginDirPath()) as string).replace(/\/?$/, '/');
  const t = (await PluginFileAPI.generateNoteTemplatePng(path, page, dir + 'probe-template.png')) as any;
  const p = (await PluginFileAPI.generateNotePng({notePath: path, page, times: 1, pngPath: dir + 'probe-page.png', type: 1})) as any;
  out('PNG ' + JSON.stringify({dir, template: t?.success, page: p?.success}));
  out('END');
  return 'Probe done: ' + (listed?.result?.length ?? 0) + ' elements logged.';
}
