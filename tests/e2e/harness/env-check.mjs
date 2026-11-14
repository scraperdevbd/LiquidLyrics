/**
 * Environment sanity check harness for LiquidLyrics E2E test suite.
 * Validates Node.js runtime version >= 20, project directory layout,
 * and key package configuration.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import assert from 'node:assert/strict';

export const APP_ROOT = path.resolve(process.cwd());

export function getAppRoot() {
  return APP_ROOT;
}

export function readPackageJson() {
  const pkgPath = path.join(APP_ROOT, 'package.json');
  assert.ok(fs.existsSync(pkgPath), `package.json missing at ${pkgPath}`);
  const content = fs.readFileSync(pkgPath, 'utf8');
  return JSON.parse(content);
}

export function readTauriConfig() {
  const confPath = path.join(APP_ROOT, 'src-tauri', 'tauri.conf.json');
  assert.ok(fs.existsSync(confPath), `tauri.conf.json missing at ${confPath}`);
  const content = fs.readFileSync(confPath, 'utf8');
  return JSON.parse(content);
}

export function readCargoToml() {
  const cargoPath = path.join(APP_ROOT, 'src-tauri', 'Cargo.toml');
  assert.ok(fs.existsSync(cargoPath), `Cargo.toml missing at ${cargoPath}`);
  return fs.readFileSync(cargoPath, 'utf8');
}

export function checkEnvironment() {
  const nodeVersion = process.version;
  const major = parseInt(nodeVersion.replace(/^v/, '').split('.')[0], 10);
  assert.ok(major >= 20, `Node.js >= 20 required, current: ${nodeVersion}`);

  const requiredPaths = [
    'package.json',
    'src',
    'src/types.ts',
    'src-tauri',
    'src-tauri/Cargo.toml',
    'src-tauri/tauri.conf.json',
    'src-tauri/src/main.rs',
    'src-tauri/src/lib.rs',
    'public',
    'src-tauri/icons',
  ];

  for (const relPath of requiredPaths) {
    const full = path.join(APP_ROOT, relPath);
    assert.ok(fs.existsSync(full), `Required path missing: ${relPath}`);
  }

  const pkg = readPackageJson();
  assert.equal(pkg.name, 'liquidlyrics');
  assert.equal(pkg.version, '2.0.0');
  assert.equal(pkg.type, 'module');

  return {
    nodeVersion,
    majorVersion: major,
    appRoot: APP_ROOT,
    packageName: pkg.name,
    packageVersion: pkg.version,
  };
}
