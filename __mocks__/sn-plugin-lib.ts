/**
 * Jest uses this file in place of `sn-plugin-lib` in every test (it sits beside `node_modules`). The note it keeps and the
 * calls it records are in `test-support/sdk.ts`; a test imports `sdk` from there to set up a note and read the calls.
 */
import {sdk} from '../test-support/sdk';

export const PluginManager = sdk.PluginManager;
export const PluginCommAPI = sdk.PluginCommAPI;
export const PluginFileAPI = sdk.PluginFileAPI;
export const PluginNoteAPI = sdk.PluginNoteAPI;
export const FileUtils = sdk.FileUtils;
