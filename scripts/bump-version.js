#!/usr/bin/env node
/**
 * Raises the plugin version before each build. Run by `npm run build:plugin`.
 * - PluginConfig.json versionCode: +1 (the device uses it to recognise an update).
 * - PluginConfig.json versionName: last number +1 (the version a person sees), e.g. 0.0.4 -> 0.0.5.
 * - package.json version: set to the new versionName, so both files agree.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const cfgPath = path.join(root, 'PluginConfig.json');
const pkgPath = path.join(root, 'package.json');

const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

const oldCode = parseInt(cfg.versionCode, 10);
if (!Number.isInteger(oldCode)) {
  throw new Error(`PluginConfig.json versionCode is not a whole number: ${cfg.versionCode}`);
}
const parts = String(cfg.versionName).split('.').map(n => parseInt(n, 10));
if (parts.length === 0 || parts.some(n => !Number.isInteger(n))) {
  throw new Error(`PluginConfig.json versionName is not like 1.2.3: ${cfg.versionName}`);
}
parts[parts.length - 1] += 1;

const oldName = cfg.versionName;
cfg.versionCode = String(oldCode + 1);
cfg.versionName = parts.join('.');
pkg.version = cfg.versionName;

fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log(`Plugin version ${oldName} (code ${oldCode}) -> ${cfg.versionName} (code ${cfg.versionCode})`);
