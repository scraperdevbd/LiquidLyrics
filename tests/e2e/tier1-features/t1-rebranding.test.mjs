/**
 * Tier 1 Feature Tests: Rebranding, Rust Compilation Linkage, and Asset Pipeline
 * Features:
 * - F1: Complete Rebranding to LiquidLyrics (ORIGINAL_REQUEST §1, PROJECT §1)
 * - F2: Rust Compilation Fix (PROJECT §2)
 * - F3: Asset Pipeline & Icons (ORIGINAL_REQUEST §1, PROJECT §3)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  APP_ROOT,
  readPackageJson,
  readTauriConfig,
  readCargoToml,
} from '../harness/env-check.mjs';

describe('Tier 1: F1 - Complete Rebranding to LiquidLyrics', () => {
  it('F1.1: package.json metadata reflects LiquidLyrics product name, version 2.0.0, and ScraperDev BD author', () => {
    const pkg = readPackageJson();
    assert.equal(pkg.name, 'liquidlyrics');
    assert.equal(pkg.version, '2.0.0');
    assert.match(pkg.description, /LiquidLyrics/i);
    assert.equal(pkg.author, 'ScraperDev BD');
  });

  it('F1.2: tauri.conf.json defines productName as LiquidLyrics and identifier as fun.scraperdevbd.liquidlyrics', () => {
    const conf = readTauriConfig();
    assert.equal(conf.productName, 'LiquidLyrics');
    assert.equal(conf.identifier, 'fun.scraperdevbd.liquidlyrics');
    assert.equal(conf.version, '2.0.0');
    assert.equal(conf.bundle?.publisher, 'ScraperDev BD');
  });

  it('F1.3: tauri.conf.json sets window titles to LiquidLyrics for both main and splash windows', () => {
    const conf = readTauriConfig();
    const windows = conf.app?.windows ?? [];
    assert.ok(windows.length >= 2, 'Must have at least main and splash windows');

    const mainWin = windows.find((w) => w.label === 'main');
    assert.ok(mainWin, 'Main window configuration missing');
    assert.equal(mainWin.title, 'LiquidLyrics');

    const splashWin = windows.find((w) => w.label === 'splash');
    assert.ok(splashWin, 'Splash window configuration missing');
    assert.equal(splashWin.title, 'LiquidLyrics');
  });

  it('F1.4: Cargo.toml defines package name liquidlyrics and default-run liquidlyrics', () => {
    const cargo = readCargoToml();
    assert.match(cargo, /name\s*=\s*"liquidlyrics"/);
    assert.match(cargo, /default-run\s*=\s*"liquidlyrics"/);
    assert.match(cargo, /version\s*=\s*"2\.0\.0"/);
  });

  it('F1.5: index.html has title tag set to LiquidLyrics', () => {
    const htmlPath = path.join(APP_ROOT, 'index.html');
    assert.ok(fs.existsSync(htmlPath), 'index.html missing');
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.match(html, /<title>LiquidLyrics<\/title>/);
  });

  it('F1.6: NSIS installer configuration and hooks.nsh reference LiquidLyrics identifiers', () => {
    const conf = readTauriConfig();
    assert.equal(conf.bundle?.windows?.nsis?.startMenuFolder, 'LiquidLyrics');

    const hooksPath = path.join(APP_ROOT, 'src-tauri', 'windows', 'hooks.nsh');
    assert.ok(fs.existsSync(hooksPath), 'hooks.nsh missing');
    const hooks = fs.readFileSync(hooksPath, 'utf8');
    assert.match(hooks, /LiquidLyrics/i);
    assert.match(hooks, /fun\.scraperdevbd\.liquidlyrics/);
  });

  it('F1.7: Database persistence identifies liquidlyrics.db with legacy migration fallback', () => {
    const libPath = path.join(APP_ROOT, 'src-tauri', 'src', 'lib.rs');
    assert.ok(fs.existsSync(libPath), 'src-tauri/src/lib.rs missing');
    const libCode = fs.readFileSync(libPath, 'utf8');
    assert.match(libCode, /liquidlyrics\.db/);
    assert.match(libCode, /vlunar\.db/); // migration fallback check
  });
});

describe('Tier 1: F2 - Rust Compilation Fix (Linkage)', () => {
  it('F2.1: src-tauri/src/main.rs entry point calls liquidlyrics_lib::run()', () => {
    const mainPath = path.join(APP_ROOT, 'src-tauri', 'src', 'main.rs');
    assert.ok(fs.existsSync(mainPath), 'main.rs missing');
    const mainSrc = fs.readFileSync(mainPath, 'utf8');
    assert.match(mainSrc, /liquidlyrics_lib::run\(\)/);
  });

  it('F2.2: src-tauri/src/lib.rs exports pub fn run() function', () => {
    const libPath = path.join(APP_ROOT, 'src-tauri', 'src', 'lib.rs');
    const libSrc = fs.readFileSync(libPath, 'utf8');
    assert.match(libSrc, /pub\s+fn\s+run\s*\(\s*\)/);
  });

  it('F2.3: src-tauri/Cargo.toml specifies [lib] name = "liquidlyrics_lib"', () => {
    const cargo = readCargoToml();
    assert.match(cargo, /\[lib\][\s\S]*?name\s*=\s*"liquidlyrics_lib"/);
  });

  it('F2.4: main.rs has windows_subsystem attribute configured for release builds', () => {
    const mainPath = path.join(APP_ROOT, 'src-tauri', 'src', 'main.rs');
    const mainSrc = fs.readFileSync(mainPath, 'utf8');
    assert.match(mainSrc, /windows_subsystem\s*=\s*"windows"/);
  });

  it('F2.5: tauri.conf.json build beforeBuildCommand links to npm run build and frontendDist points to ../dist', () => {
    const conf = readTauriConfig();
    assert.equal(conf.build?.beforeBuildCommand, 'npm run build');
    assert.equal(conf.build?.frontendDist, '../dist');
  });
});

describe('Tier 1: F3 - Asset Pipeline & Icons', () => {
  it('F3.1: src-tauri/icons contains Windows multi-resolution icon.ico with valid header bytes', () => {
    const icoPath = path.join(APP_ROOT, 'src-tauri', 'icons', 'icon.ico');
    assert.ok(fs.existsSync(icoPath), 'icon.ico missing');
    const buffer = fs.readFileSync(icoPath);
    assert.ok(buffer.length > 1000, 'icon.ico too small');
    // Windows ICO magic header: 0x00, 0x00, 0x01, 0x00
    assert.equal(buffer[0], 0);
    assert.equal(buffer[1], 0);
    assert.equal(buffer[2], 1);
    assert.equal(buffer[3], 0);
  });

  it('F3.2: src-tauri/icons contains 32x32.png, 128x128.png, and 128x128@2x.png PNG assets', () => {
    const iconFiles = ['32x32.png', '128x128.png', '128x128@2x.png'];
    for (const file of iconFiles) {
      const p = path.join(APP_ROOT, 'src-tauri', 'icons', file);
      assert.ok(fs.existsSync(p), `Missing icon: ${file}`);
      const buf = fs.readFileSync(p);
      // PNG header: 0x89 0x50 0x4E 0x47
      assert.equal(buf[0], 0x89);
      assert.equal(buf[1], 0x50);
      assert.equal(buf[2], 0x4e);
      assert.equal(buf[3], 0x47);
    }
  });

  it('F3.3: public/branding directory contains mark.svg, wordmark.svg, and logo.png', () => {
    const brandingDir = path.join(APP_ROOT, 'public', 'branding');
    assert.ok(fs.existsSync(brandingDir), 'public/branding directory missing');

    const markPath = path.join(brandingDir, 'mark.svg');
    const wordmarkPath = path.join(brandingDir, 'wordmark.svg');
    const logoPath = path.join(brandingDir, 'logo.png');

    assert.ok(fs.existsSync(markPath), 'mark.svg missing');
    assert.ok(fs.existsSync(wordmarkPath), 'wordmark.svg missing');
    assert.ok(fs.existsSync(logoPath), 'logo.png missing');
  });

  it('F3.4: NSIS installer header.bmp and sidebar.bmp exist with valid BMP header bytes', () => {
    const headerBmp = path.join(APP_ROOT, 'src-tauri', 'windows', 'installer', 'header.bmp');
    const sidebarBmp = path.join(APP_ROOT, 'src-tauri', 'windows', 'installer', 'sidebar.bmp');

    assert.ok(fs.existsSync(headerBmp), 'header.bmp missing');
    assert.ok(fs.existsSync(sidebarBmp), 'sidebar.bmp missing');

    // BMP magic signature: 'BM' (0x42, 0x4D)
    const headerBuf = fs.readFileSync(headerBmp);
    assert.equal(headerBuf[0], 0x42);
    assert.equal(headerBuf[1], 0x4d);

    const sidebarBuf = fs.readFileSync(sidebarBmp);
    assert.equal(sidebarBuf[0], 0x42);
    assert.equal(sidebarBuf[1], 0x4d);
  });

  it('F3.5: SVG brand assets contain valid scalable vector path declarations', () => {
    const markSvg = fs.readFileSync(path.join(APP_ROOT, 'public', 'branding', 'mark.svg'), 'utf8');
    const wordmarkSvg = fs.readFileSync(path.join(APP_ROOT, 'public', 'branding', 'wordmark.svg'), 'utf8');

    assert.match(markSvg, /<svg[^>]*>/);
    assert.match(markSvg, /<\/svg>/);
    assert.match(wordmarkSvg, /<svg[^>]*>/);
    assert.match(wordmarkSvg, /<\/svg>/);
  });
});
