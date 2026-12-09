/**
 * Thin wrappers around sn-plugin-lib. Everything that talks to the device lives here.
 */
import {PluginCommAPI, PluginFileAPI, PluginManager} from 'sn-plugin-lib';
import type {Segment, Size} from './perspective';

/** Pen colours the SDK accepts. */
export const PEN_COLOR = {black: 0, darkGray: 157, lightGray: 201, white: 254} as const;
/** 10 is the technical (fineliner) pen. */
export const PEN_TYPE_TECHNICAL = 10;
/** The SDK rejects widths below 100. */
export const PEN_WIDTH_MIN = 100;

type ApiResponse<T> = {success: boolean; result?: T; error?: {code?: number; message?: string}};

export type PageInfo = {filePath: string; page: number; size: Size};

/** Permission names; each must also be listed under "uses-permissions" in PluginConfig.json. */
export const FILE_READ = 'plugin.permission.FILE:READ';
export const FILE_WRITE = 'plugin.permission.FILE:WRITE';

const WHY: Record<string, string> = {
  [FILE_READ]: 'Perspective Guides reads the page size and lassoed shapes of the open note.',
  [FILE_WRITE]: 'Perspective Guides adds guide lines to the open note.',
};

/**
 * Makes sure the plugin holds a permission. The firmware refuses read calls (error 1503) and write calls (1501) until
 * the plugin has it. If it is missing, this shows the device's "Don't allow / Allow this time only / Always allow"
 * dialog; 1 and 2 grant it, 0 and -1 (cancelled) do not. "Allow this time only" ends when the plugin closes, so this
 * runs before every use, as Supernote's permission guide recommends.
 */
export async function ensurePermission(permission: string): Promise<void> {
  const has = (await PluginManager.hasPermission(permission)) as number;
  if (has > 0) {
    return;
  }
  const choice = (await PluginManager.requestPermission(permission, WHY[permission])) as number;
  if (!(choice > 0)) {
    throw new Error(`Permission ${permission} was not granted.`);
  }
}

/** Reads the open file, its current page and that page's size in pixels. */
export async function readCurrentPage(): Promise<PageInfo> {
  await ensurePermission(FILE_READ);
  const pathRes = (await PluginCommAPI.getCurrentFilePath()) as ApiResponse<string>;
  if (!pathRes?.success || !pathRes.result) {
    throw new Error('getCurrentFilePath failed: ' + describeError(pathRes));
  }
  const pageRes = (await PluginCommAPI.getCurrentPageNum()) as ApiResponse<number>;
  if (!pageRes?.success || typeof pageRes.result !== 'number') {
    throw new Error('getCurrentPageNum failed: ' + describeError(pageRes));
  }
  const sizeRes = (await PluginFileAPI.getPageSize(pathRes.result, pageRes.result)) as ApiResponse<Size>;
  if (!sizeRes?.success || !sizeRes.result) {
    throw new Error('getPageSize failed: ' + describeError(sizeRes));
  }
  return {filePath: pathRes.result, page: pageRes.result, size: sizeRes.result};
}

export type DrawReport = {
  requested: number;
  inserted: number;
  failed: number;
  firstError: string | null;
  totalMs: number;
  slowestMs: number;
};

/**
 * Inserts each segment as a straight-line geometry on the current layer of the current page, one call per line
 * (the SDK has no batch insert for geometries), and times the calls.
 */
export async function drawSegments(
  segments: Segment[],
  style: {penColor: number; penWidth: number} = {penColor: PEN_COLOR.lightGray, penWidth: PEN_WIDTH_MIN},
): Promise<DrawReport> {
  await ensurePermission(FILE_WRITE);
  const report: DrawReport = {
    requested: segments.length,
    inserted: 0,
    failed: 0,
    firstError: null,
    totalMs: 0,
    slowestMs: 0,
  };
  const started = Date.now();
  for (const s of segments) {
    const t = Date.now();
    const res = (await PluginCommAPI.insertGeometry({
      showLassoAfterInsert: false,
      penColor: style.penColor,
      penType: PEN_TYPE_TECHNICAL,
      penWidth: style.penWidth,
      type: 'straightLine',
      points: [s.a, s.b],
      ellipseCenterPoint: null,
      ellipseMajorAxisRadius: 0,
      ellipseMinorAxisRadius: 0,
      ellipseAngle: 0,
    })) as ApiResponse<boolean>;
    report.slowestMs = Math.max(report.slowestMs, Date.now() - t);
    if (res?.success && res.result === true) {
      report.inserted++;
    } else {
      report.failed++;
      report.firstError ??= describeError(res);
    }
  }
  report.totalMs = Date.now() - started;
  return report;
}

/** Returns the lasso-selected geometries as raw JSON, to see how the device stores a line drawn with its own tool. */
export async function readLassoGeometries(): Promise<string> {
  await ensurePermission(FILE_READ);
  const res = (await PluginCommAPI.getLassoGeometries()) as ApiResponse<unknown[]>;
  if (!res?.success) {
    throw new Error('getLassoGeometries failed: ' + describeError(res));
  }
  return JSON.stringify(res.result ?? [], null, 2);
}

function describeError(res: ApiResponse<unknown> | null | undefined): string {
  if (!res) {
    return 'no response';
  }
  if (res.error) {
    return `${res.error.message ?? 'unknown error'} (code ${res.error.code ?? '?'})`;
  }
  return `unexpected result ${JSON.stringify(res.result)}`;
}
