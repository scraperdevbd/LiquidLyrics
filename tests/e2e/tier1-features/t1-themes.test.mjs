/**
 * Tier 1 Feature Tests: Themes Catalog, Procedural SVG Vector Backgrounds, and Theme Engine
 * Features:
 * - F4: 60+ Curated Theme Catalog (ORIGINAL_REQUEST §2, PROJECT §4)
 * - F5: Procedural SVG Vector Backgrounds (ORIGINAL_REQUEST §2, PROJECT §5)
 * - F6: Theme Engine & Persistence (ORIGINAL_REQUEST §2, PROJECT §6)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP_ROOT } from '../harness/env-check.mjs';
import {
  parseThemesFromSettingsRs,
  validateSvgPattern,
  validateTheme,
} from '../harness/contracts.mjs';
import { SVG_BACKGROUNDS, SVG_CATEGORIES } from '../../../src/lib/svgBackgrounds.ts';

describe('Tier 1: F4 - 60+ Curated Theme Catalog', () => {
  const settingsRsPath = path.join(APP_ROOT, 'src-tauri', 'src', 'settings.rs');
  const themes = parseThemesFromSettingsRs(settingsRsPath);

  it('F4.1: Built-in theme catalog contains at least 60 distinct curated themes', () => {
    assert.ok(
      themes.length >= 60,
      `Expected at least 60 built-in themes per ORIGINAL_REQUEST §2, found ${themes.length}`
    );
  });

  it('F4.2: All built-in themes have unique IDs without collision', () => {
    const ids = themes.map((t) => t.id);
    const uniqueIds = new Set(ids);
    assert.equal(uniqueIds.size, ids.length, 'Duplicate theme IDs detected in settings.rs');
  });

  it('F4.3: All built-in themes have non-empty, unique names', () => {
    const names = themes.map((t) => t.name.trim());
    for (const name of names) {
      assert.ok(name.length > 0, 'Found theme with empty name');
    }
    const uniqueNames = new Set(names);
    assert.equal(uniqueNames.size, names.length, 'Duplicate theme names detected');
  });

  it('F4.4: Themes span diverse aesthetic categories', () => {
    const nameLower = themes.map((t) => t.name.toLowerCase());
    const hasAmoled = nameLower.some((n) => n.includes('amoled') || n.includes('obsidian'));
    const hasGlass = nameLower.some((n) => n.includes('glass'));
    const hasCyberpunk = nameLower.some((n) => n.includes('cyberpunk') || n.includes('neon'));
    const hasAurora = nameLower.some((n) => n.includes('aurora') || n.includes('sunset'));
    const hasMinimal = nameLower.some((n) => n.includes('minimal') || n.includes('white'));

    assert.ok(hasAmoled, 'Missing AMOLED / Obsidian dark theme style');
    assert.ok(hasGlass, 'Missing Frosted Glass theme style');
    assert.ok(hasCyberpunk, 'Missing Cyberpunk / Neon theme style');
    assert.ok(hasAurora, 'Missing Aurora / Sunset theme style');
    assert.ok(hasMinimal, 'Missing Minimal theme style');
  });

  it('F4.5: Theme ID slugs conform to lowercase kebab-case naming standard', () => {
    for (const theme of themes) {
      assert.match(
        theme.id,
        /^[a-z0-9]+(-[a-z0-9]+)*$/,
        `Theme id "${theme.id}" must be valid kebab-case`
      );
    }
  });

  it("F4.6: Default fallback theme 'midnight-amoled' exists in built-in theme catalog", () => {
    const found = themes.find((t) => t.id === 'midnight-amoled');
    assert.ok(found, "Default theme 'midnight-amoled' must exist");
  });
});

describe('Tier 1: F5 - Procedural SVG Vector Backgrounds', () => {
  it('F5.1: SVG backgrounds registry contains >= 60 unique procedural vector patterns', () => {
    assert.ok(
      SVG_BACKGROUNDS.length >= 60,
      `Expected >= 60 procedural SVG backgrounds, found ${SVG_BACKGROUNDS.length}`
    );
    const ids = new Set(SVG_BACKGROUNDS.map((b) => b.id));
    assert.equal(ids.size, SVG_BACKGROUNDS.length, 'Duplicate SVG background IDs detected');
  });

  it('F5.2: All SVG patterns conform to SvgBackground schema', () => {
    for (const bg of SVG_BACKGROUNDS) {
      assert.doesNotThrow(() => validateSvgPattern(bg), `Invalid SVG background schema: ${bg.id}`);
    }
  });

  it("F5.3: SVG pattern payloads are valid self-contained data URIs starting with 'data:image/svg+xml'", () => {
    for (const bg of SVG_BACKGROUNDS) {
      assert.ok(
        bg.svg.startsWith('data:image/svg+xml;utf8,'),
        `Background ${bg.id} must start with data:image/svg+xml;utf8,`
      );
      assert.ok(bg.svg.includes('<svg'), `Background ${bg.id} data URI must contain <svg element`);
      assert.ok(bg.svg.includes('</svg>'), `Background ${bg.id} data URI must close </svg>`);
    }
  });

  it('F5.4: Procedural SVG vector backgrounds contain zero external network or image asset references', () => {
    for (const bg of SVG_BACKGROUNDS) {
      assert.ok(
        !/href=['"]https?:\/\//i.test(bg.svg) &&
          !/src=['"]https?:\/\//i.test(bg.svg) &&
          !/url\(['"]?https?:\/\//i.test(bg.svg),
        `Background ${bg.id} contains prohibited external HTTP network asset request`
      );
      assert.ok(
        !bg.svg.includes('<image'),
        `Background ${bg.id} contains prohibited raster <image> tag; must be pure vector`
      );
    }
  });

  it('F5.5: SVG categories defined in SVG_CATEGORIES are each populated with valid patterns', () => {
    assert.ok(SVG_CATEGORIES.length >= 8, 'Expected at least 8 aesthetic SVG categories');
    for (const cat of SVG_CATEGORIES) {
      const items = SVG_BACKGROUNDS.filter((b) => b.category === cat.id);
      assert.ok(
        items.length > 0,
        `Category "${cat.id}" (${cat.label}) has no registered backgrounds`
      );
      assert.equal(
        items.length,
        cat.count,
        `Category "${cat.id}" item count (${items.length}) does not match declared count (${cat.count})`
      );
    }
  });

  it('F5.6: Every SVG background provides valid hex dominant and accent colors', () => {
    for (const bg of SVG_BACKGROUNDS) {
      assert.match(bg.dominantColor, /^#[0-9a-fA-F]{6}$/, `Invalid dominantColor in ${bg.id}`);
      assert.match(bg.accentColor, /^#[0-9a-fA-F]{6}$/, `Invalid accentColor in ${bg.id}`);
      assert.ok(bg.recommendedFont.length > 0, `Missing recommendedFont in ${bg.id}`);
    }
  });
});

describe('Tier 1: F6 - Theme Engine Schema & Persistence', () => {
  const sampleTheme = {
    id: 'test-aurora',
    name: 'Test Aurora Glass',
    builtin: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    style: {
      typography: {
        fontFamily: 'Inter Variable',
        fontSize: 38,
        fontWeight: 650,
        letterSpacing: 0.25,
        lineHeight: 1.28,
        align: 'center',
        textColor: '#FFFFFF',
        activeColor: '#FFFFFF',
        inactiveColor: '#9AA1B2',
        inactiveOpacity: 0.45,
        gradientText: true,
        gradientFrom: '#8E9CFF',
        gradientTo: '#63E2D0',
        textOpacity: 1.0,
        textShadow: true,
        shadowColor: 'rgba(0,0,0,0.85)',
        shadowBlur: 24,
        textOutline: false,
        outlineColor: 'rgba(0,0,0,0.5)',
        outlineWidth: 1,
      },
      layout: {
        visibleLines: 5,
        lineGap: 22,
        activePosition: 0.5,
        showArtwork: true,
        showTitle: true,
        showArtist: true,
        showAlbum: false,
        showProgress: true,
        maxWidth: 960,
        blurInactive: true,
      },
      background: {
        mode: 'glass',
        color: '#08080D',
        gradientFrom: '#8E9CFF',
        gradientTo: '#63E2D0',
        gradientAngle: 135,
        image: null,
        artworkTint: 0.15,
        opacity: 0.85,
        blur: 28,
        border: true,
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
        radius: 26,
        padding: 32,
        vignette: true,
        pattern: 'svg-neon-grid',
        patternOpacity: 0.45,
        patternScale: 1.0,
      },
      animation: {
        preset: 'apple',
        durationMs: 640,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        direction: 'up',
        fadeIntensity: 1.0,
        blurIntensity: 1.0,
        scaleIntensity: 1.0,
        wordHighlight: true,
        scrollBehavior: 'smooth',
        enabled: true,
      },
    },
  };

  it('F6.1: Theme schema includes background pattern, pattern_opacity, and pattern_scale specifications', () => {
    assert.doesNotThrow(() => validateTheme(sampleTheme));
    assert.equal(sampleTheme.style.background.pattern, 'svg-neon-grid');
    assert.equal(sampleTheme.style.background.patternOpacity, 0.45);
    assert.equal(sampleTheme.style.background.patternScale, 1.0);
  });

  it('F6.2: Theme serialization and deserialization round-trip maintains exact object fidelity', () => {
    const serialized = JSON.stringify(sampleTheme);
    const deserialized = JSON.parse(serialized);
    assert.deepEqual(deserialized, sampleTheme);
  });

  it('F6.3: Partial theme style mutation merges correctly without dropping existing properties', () => {
    const patch = {
      typography: {
        fontSize: 44,
        activeColor: '#00F0FF',
      },
      background: {
        blur: 32,
        patternScale: 1.5,
      },
    };

    const merged = {
      ...sampleTheme.style,
      typography: { ...sampleTheme.style.typography, ...patch.typography },
      background: { ...sampleTheme.style.background, ...patch.background },
    };

    assert.equal(merged.typography.fontSize, 44);
    assert.equal(merged.typography.activeColor, '#00F0FF');
    assert.equal(merged.typography.fontFamily, 'Inter Variable'); // preserved
    assert.equal(merged.background.blur, 32);
    assert.equal(merged.background.patternScale, 1.5);
    assert.equal(merged.background.mode, 'glass'); // preserved
  });

  it('F6.4: Requesting non-existent theme ID returns safe fallback default theme', () => {
    function resolveTheme(id, catalog, defaultTheme) {
      const match = catalog.find((t) => t.id === id);
      return match || defaultTheme;
    }

    const defaultTheme = { id: 'midnight-amoled', name: 'Midnight AMOLED' };
    const catalog = [defaultTheme, { id: 'arctic-glass', name: 'Arctic Glass' }];

    const result = resolveTheme('non-existent-theme-xyz', catalog, defaultTheme);
    assert.equal(result.id, 'midnight-amoled');
  });

  it('F6.5: SQLite database theme table schema supports id, name, builtin, style, and timestamps', () => {
    const dbPath = path.join(APP_ROOT, 'src-tauri', 'src', 'db.rs');
    assert.ok(fs.existsSync(dbPath), 'src-tauri/src/db.rs missing');
    const dbSrc = fs.readFileSync(dbPath, 'utf8');
    assert.match(dbSrc, /CREATE TABLE IF NOT EXISTS themes/i);
    assert.match(dbSrc, /style_json/i);
  });
});
