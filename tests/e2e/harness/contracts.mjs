/**
 * Interface and schema contract validators for LiquidLyrics.
 * Validates Theme, SvgPattern, SyncHealth, Playback IPC signatures, and event payloads.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';

export const VALID_CATEGORIES = [
  'cyberpunk',
  'space',
  'aurora',
  'abstract',
  'liquid',
  'oled',
  'gradients',
  'retro',
  'nature',
  'studio',
  'minimal',
  'pastel',
  'dark',
  'amoled',
];

export function parseThemesFromSettingsRs(settingsRsPath) {
  assert.ok(fs.existsSync(settingsRsPath), `settings.rs missing at ${settingsRsPath}`);
  const content = fs.readFileSync(settingsRsPath, 'utf8');
  const regex = /list\.push\(theme\("([^"]+)",\s*"([^"]+)",/g;
  const themes = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    themes.push({
      id: match[1],
      name: match[2],
      builtin: true,
    });
  }
  return themes;
}

export const VALID_SYNC_STATUSES = [
  'locked',
  'stable',
  'drifting',
  'desynced',
  'calibrating',
  'resyncing',
];

export function validateTheme(theme) {
  assert.ok(theme && typeof theme === 'object', 'Theme must be an object');
  assert.ok(typeof theme.id === 'string' && theme.id.length > 0, 'Theme.id must be non-empty string');
  assert.ok(typeof theme.name === 'string' && theme.name.length > 0, 'Theme.name must be non-empty string');
  assert.equal(typeof theme.builtin, 'boolean', 'Theme.builtin must be boolean');
  assert.ok(theme.style && typeof theme.style === 'object', 'Theme.style must be an object');

  // Typography contract
  const typo = theme.style.typography;
  assert.ok(typo && typeof typo === 'object', 'Theme.style.typography required');
  assert.ok(typeof typo.fontFamily === 'string', 'typography.fontFamily required');
  assert.ok(typeof typo.fontSize === 'number' && typo.fontSize > 0, 'typography.fontSize > 0');
  assert.ok(typeof typo.activeColor === 'string', 'typography.activeColor required');
  assert.ok(typeof typo.inactiveColor === 'string', 'typography.inactiveColor required');

  // Background contract
  const bg = theme.style.background;
  assert.ok(bg && typeof bg === 'object', 'Theme.style.background required');
  assert.ok(typeof bg.mode === 'string', 'background.mode required');
  assert.ok(typeof bg.opacity === 'number' && bg.opacity >= 0 && bg.opacity <= 1, 'background.opacity in [0, 1]');
  assert.ok(typeof bg.blur === 'number' && bg.blur >= 0, 'background.blur >= 0');

  // Animation contract
  const anim = theme.style.animation;
  assert.ok(anim && typeof anim === 'object', 'Theme.style.animation required');
  assert.ok(typeof anim.preset === 'string', 'animation.preset required');
  assert.ok(typeof anim.durationMs === 'number' && anim.durationMs >= 0, 'animation.durationMs >= 0');

  // Optional vector pattern schema extensions
  if (bg.pattern !== undefined && bg.pattern !== null) {
    assert.ok(typeof bg.pattern === 'string', 'background.pattern must be a string');
  }
  if (bg.patternOpacity !== undefined) {
    assert.ok(typeof bg.patternOpacity === 'number', 'background.patternOpacity must be a number');
    assert.ok(bg.patternOpacity >= 0 && bg.patternOpacity <= 1, 'patternOpacity in [0, 1]');
  }
  if (bg.patternScale !== undefined) {
    assert.ok(typeof bg.patternScale === 'number' && bg.patternScale > 0, 'background.patternScale > 0');
  }

  return true;
}

export function validateSvgPattern(pattern) {
  assert.ok(pattern && typeof pattern === 'object', 'SvgPattern must be an object');
  assert.ok(typeof pattern.id === 'string' && pattern.id.length > 0, 'SvgPattern.id required');
  assert.ok(typeof pattern.name === 'string' && pattern.name.length > 0, 'SvgPattern.name required');
  assert.ok(typeof pattern.category === 'string', 'SvgPattern.category required');
  assert.ok(typeof pattern.svg === 'string' && pattern.svg.length > 0, 'SvgPattern.svg required');

  // Must either be a valid data URI or pure <svg root
  const isDataUri = pattern.svg.startsWith('data:image/svg+xml');
  const isRawSvg = pattern.svg.trim().startsWith('<svg') && pattern.svg.includes('</svg>');
  assert.ok(isDataUri || isRawSvg, 'pattern.svg must be a valid SVG data URI or SVG markup');

  if (pattern.dominantColor) {
    assert.match(pattern.dominantColor, /^#([0-9a-fA-F]{3,8})$/, 'dominantColor must be valid hex');
  }
  if (pattern.accentColor) {
    assert.match(pattern.accentColor, /^#([0-9a-fA-F]{3,8})$/, 'accentColor must be valid hex');
  }

  return true;
}

export function validateSyncHealth(health) {
  assert.ok(health && typeof health === 'object', 'SyncHealth must be an object');
  assert.ok(VALID_SYNC_STATUSES.includes(health.status), `Invalid sync status: ${health.status}`);
  assert.equal(typeof health.driftMs, 'number', 'driftMs must be number');
  assert.equal(typeof health.jitterMs, 'number', 'jitterMs must be number');
  assert.ok(health.jitterMs >= 0, 'jitterMs must be non-negative');
  assert.equal(typeof health.healthPercent, 'number', 'healthPercent must be number');
  assert.ok(health.healthPercent >= 0 && health.healthPercent <= 100, 'healthPercent in [0, 100]');
  return true;
}

export function validatePlaybackIpc(commandName, args = {}) {
  const IPC_REGISTRY = {
    playback_play_pause: () => true,
    playback_next: () => true,
    playback_previous: () => true,
    playback_seek: (a) => {
      assert.ok(typeof a.positionMs === 'number' && Number.isFinite(a.positionMs), 'positionMs must be finite number');
      assert.ok(a.positionMs >= 0, 'positionMs must be >= 0');
      return true;
    },
    playback_seek_lyric: (a) => {
      assert.ok(typeof a.direction === 'number' && Number.isInteger(a.direction), 'direction must be integer (-1 or 1)');
      assert.ok(a.direction === -1 || a.direction === 1, 'direction must be -1 (prev) or 1 (next)');
      return true;
    },
    playback_set_volume: (a) => {
      assert.ok(typeof a.level === 'number' && !Number.isNaN(a.level), 'volume level must be valid number');
      assert.ok(a.level >= 0.0 && a.level <= 1.0, `volume level must be in [0.0, 1.0], received ${a.level}`);
      return true;
    },
    playback_get_volume: () => true,
    playback_toggle_mute: () => true,
    calibrate_sync: () => true,
  };

  const validator = IPC_REGISTRY[commandName];
  assert.ok(validator, `Unknown IPC command: ${commandName}`);
  return validator(args);
}

export function validateSyncTick(tick) {
  assert.ok(tick && typeof tick === 'object', 'SyncTick must be an object');
  assert.ok(typeof tick.positionMs === 'number' && tick.positionMs >= 0, 'positionMs >= 0');
  assert.ok(typeof tick.driftMs === 'number', 'driftMs must be number');
  assert.ok(typeof tick.playing === 'boolean', 'playing must be boolean');
  return true;
}

export function validateOverlaySettings(overlay) {
  assert.ok(overlay && typeof overlay === 'object', 'OverlaySettings must be an object');
  assert.equal(typeof overlay.visible, 'boolean', 'overlay.visible boolean');
  assert.equal(typeof overlay.alwaysOnTop, 'boolean', 'overlay.alwaysOnTop boolean');
  assert.equal(typeof overlay.clickThrough, 'boolean', 'overlay.clickThrough boolean');
  assert.equal(typeof overlay.lockPosition, 'boolean', 'overlay.lockPosition boolean');
  assert.ok(typeof overlay.width === 'number' && overlay.width > 0, 'overlay.width > 0');
  assert.ok(typeof overlay.height === 'number' && overlay.height > 0, 'overlay.height > 0');
  return true;
}
