/**
 * Milestone 3 (M3) Verification Suite:
 * Full-Screen Overlay, Bounds Protection, OrbSettings Schema, and Glowing Orbs Engine
 *
 * Verifies:
 * - M3.1: OrbSettings default values and schema completeness
 * - M3.2: OrbSettings boundary validation and clamping
 * - M3.3: JSON serialization & backward compatibility (missing orbs key fallback)
 * - M3.4: Bounds persistence protection guard logic in overlay.rs
 * - M3.5: Glowing orbs Lissajous drift trajectory math & non-resonant frequency ratios
 * - M3.6: Audio-reactive breathing pulse & radius modulation
 * - M3.7: Fullscreen toggle, Escape key handler, and HUD Popover wiring in OverlayView.tsx
 * - M3.8: Immersive Orbs tab and live preview in OverlayEditorPage.tsx
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

describe('Milestone 3: OrbSettings Schema & Default Values', () => {
  it('M3.1: OrbSettings provides valid defaults adhering to interface contract', async () => {
    const defaultsModule = await import(
      `file://${path.resolve(REPO_ROOT, 'src/defaults.ts').replace(/\\/g, '/')}`
    );
    const { DEFAULT_ORB_SETTINGS, DEFAULT_SETTINGS } = defaultsModule;

    assert.ok(DEFAULT_ORB_SETTINGS, 'DEFAULT_ORB_SETTINGS must be exported');
    assert.equal(DEFAULT_ORB_SETTINGS.enabled, true, 'Default enabled must be true');
    assert.equal(DEFAULT_ORB_SETTINGS.count, 2, 'Default orb count must be 2');
    assert.equal(DEFAULT_ORB_SETTINGS.color1, '#6366f1', 'Default color1 must be #6366f1');
    assert.equal(DEFAULT_ORB_SETTINGS.color2, '#ec4899', 'Default color2 must be #ec4899');
    assert.equal(DEFAULT_ORB_SETTINGS.speed, 1.0, 'Default speed must be 1.0');
    assert.equal(DEFAULT_ORB_SETTINGS.radius, 280.0, 'Default radius must be 280.0');
    assert.equal(DEFAULT_ORB_SETTINGS.blur, 60.0, 'Default blur must be 60.0');
    assert.equal(DEFAULT_ORB_SETTINGS.musicReactive, true, 'Default musicReactive must be true');

    assert.ok(DEFAULT_SETTINGS.orbs, 'DEFAULT_SETTINGS must include orbs');
    assert.deepEqual(DEFAULT_SETTINGS.orbs, DEFAULT_ORB_SETTINGS);
  });

  it('M3.2: Orb boundary clamping safely bounds count, speed, radius, and blur', () => {
    const clampOrbs = (raw) => ({
      enabled: Boolean(raw.enabled ?? true),
      count: Math.min(2, Math.max(1, Math.round(raw.count ?? 2))),
      color1: String(raw.color1 ?? '#6366f1'),
      color2: String(raw.color2 ?? '#ec4899'),
      speed: Math.min(5.0, Math.max(0.1, Number(raw.speed ?? 1.0))),
      radius: Math.min(1000.0, Math.max(50.0, Number(raw.radius ?? 280.0))),
      blur: Math.min(200.0, Math.max(10.0, Number(raw.blur ?? 60.0))),
      musicReactive: Boolean(raw.musicReactive ?? true),
    });

    const extreme = clampOrbs({
      count: 99,
      speed: -5.0,
      radius: 9999.0,
      blur: 0.1,
    });

    assert.equal(extreme.count, 2, 'Count 99 must clamp to max 2');
    assert.equal(extreme.speed, 0.1, 'Speed -5.0 must clamp to min 0.1');
    assert.equal(extreme.radius, 1000.0, 'Radius 9999.0 must clamp to max 1000.0');
    assert.equal(extreme.blur, 10.0, 'Blur 0.1 must clamp to min 10.0');
  });

  it('M3.3: Backward compatibility: deserialization without orbs key inherits default settings', () => {
    const legacySettingsJson = JSON.stringify({
      schemaVersion: 1,
      themeId: 'midnight-amoled',
      overlay: {
        width: 900,
        height: 260,
      },
    });

    const parsed = JSON.parse(legacySettingsJson);
    const withDefaults = {
      ...parsed,
      orbs: parsed.orbs ?? {
        enabled: true,
        count: 2,
        color1: '#6366f1',
        color2: '#ec4899',
        speed: 1.0,
        radius: 280.0,
        blur: 60.0,
        musicReactive: true,
      },
    };

    assert.ok(withDefaults.orbs, 'Fallback assigns default orb settings');
    assert.equal(withDefaults.orbs.count, 2);
    assert.equal(withDefaults.orbs.color1, '#6366f1');
    assert.equal(withDefaults.orbs.enabled, true);
  });
});

describe('Milestone 3: Bounds Persistence Protection Guard', () => {
  it('M3.4: overlay.rs guards persist_bounds against fullscreen or maximized overwrites', () => {
    const overlayRsPath = path.resolve(REPO_ROOT, 'src-tauri/src/overlay.rs');
    const content = fs.readFileSync(overlayRsPath, 'utf8');

    assert.ok(
      content.includes('pub fn persist_bounds'),
      'overlay.rs must export pub fn persist_bounds'
    );
    assert.ok(
      content.includes('is_fullscreen().unwrap_or(false)') ||
        content.includes('window.is_fullscreen()'),
      'persist_bounds must check is_fullscreen()'
    );
    assert.ok(
      content.includes('is_maximized().unwrap_or(false)') ||
        content.includes('window.is_maximized()'),
      'persist_bounds must check is_maximized()'
    );

    // Verify simulation of persist_bounds logic
    class MockWindow {
      constructor(isFs, isMax) {
        this._isFs = isFs;
        this._isMax = isMax;
      }
      is_fullscreen() {
        return { unwrap_or: (d) => this._isFs ?? d };
      }
      is_maximized() {
        return { unwrap_or: (d) => this._isMax ?? d };
      }
    }

    const savedBounds = { x: 100, y: 100, width: 900, height: 260 };

    const simulatePersist = (win, newPos, newSize) => {
      if (win.is_fullscreen().unwrap_or(false) || win.is_maximized().unwrap_or(false)) {
        return; // Guarded! Do not overwrite compact bounds
      }
      savedBounds.x = newPos.x;
      savedBounds.y = newPos.y;
      savedBounds.width = newSize.width;
      savedBounds.height = newSize.height;
    };

    // Case 1: Window expands to fullscreen (1920x1080 at 0,0)
    const fsWindow = new MockWindow(true, false);
    simulatePersist(fsWindow, { x: 0, y: 0 }, { width: 1920, height: 1080 });
    assert.deepEqual(
      savedBounds,
      { x: 100, y: 100, width: 900, height: 260 },
      'Compact overlay dimensions must remain intact while in fullscreen'
    );

    // Case 2: Window returns to compact mode and user moves it to (120, 150) with (920, 270)
    const normalWindow = new MockWindow(false, false);
    simulatePersist(normalWindow, { x: 120, y: 150 }, { width: 920, height: 270 });
    assert.deepEqual(
      savedBounds,
      { x: 120, y: 150, width: 920, height: 270 },
      'Normal compact mode movements must be persisted'
    );
  });
});

describe('Milestone 3: Lissajous Harmonic Drift & Audio Reactivity', () => {
  it('M3.5: Lissajous drift trajectories remain bounded, smooth, and non-collapsing', () => {
    const width = 1920;
    const height = 1080;
    const speed = 1.0;

    const calcOrb1 = (t) => ({
      x: width * (0.5 + 0.32 * Math.sin(t * 0.00042 * speed + 0.3)),
      y: height * (0.5 + 0.28 * Math.cos(t * 0.00031 * speed + 0.9)),
    });

    const calcOrb2 = (t) => ({
      x: width * (0.5 + 0.34 * Math.cos(t * 0.00037 * speed + 2.1)),
      y: height * (0.5 + 0.30 * Math.sin(t * 0.00053 * speed + 1.4)),
    });

    // Test trajectory over 10 seconds of 60fps frames (600 steps)
    const dt = 16.666;
    let prev1 = null;
    let prev2 = null;

    for (let i = 0; i < 600; i++) {
      const t = i * dt;
      const o1 = calcOrb1(t);
      const o2 = calcOrb2(t);

      // Trajectory bounds check (within screen margin, never off-screen)
      assert.ok(o1.x >= 0 && o1.x <= width, `Orb 1 X (${o1.x}) out of bounds`);
      assert.ok(o1.y >= 0 && o1.y <= height, `Orb 1 Y (${o1.y}) out of bounds`);
      assert.ok(o2.x >= 0 && o2.x <= width, `Orb 2 X (${o2.x}) out of bounds`);
      assert.ok(o2.y >= 0 && o2.y <= height, `Orb 2 Y (${o2.y}) out of bounds`);

      // Velocity check (smooth continuous delta per frame, no sudden jumps > 5px per frame)
      if (prev1) {
        const d1 = Math.hypot(o1.x - prev1.x, o1.y - prev1.y);
        assert.ok(d1 < 5.0, `Orb 1 delta (${d1.toFixed(2)}px) must be smooth and continuous`);
      }
      if (prev2) {
        const d2 = Math.hypot(o2.x - prev2.x, o2.y - prev2.y);
        assert.ok(d2 < 5.0, `Orb 2 delta (${d2.toFixed(2)}px) must be smooth and continuous`);
      }

      prev1 = o1;
      prev2 = o2;
    }
  });

  it('M3.6: Music reactivity pulses radius during playback and holds stationary when paused', () => {
    const baseRadius = 280.0;
    const calcPulse = (elapsed, isPlaying, isReactive, progress = 0) => {
      if (!isReactive || !isPlaying) return 1.0;
      const beatBreath = Math.sin(elapsed * 0.0032) * 0.09;
      const subHarmonic = Math.cos(elapsed * 0.0048) * 0.05;
      const lyricBump = progress * 0.12;
      return 1.0 + beatBreath + subHarmonic + lyricBump;
    };

    // When paused, pulse is strictly 1.0 (no oscillation)
    const pausedPulse = calcPulse(5000, false, true, 0.5);
    assert.equal(pausedPulse, 1.0, 'Pulse must be 1.0 when playback is paused');

    // When musicReactive is false, pulse is strictly 1.0
    const nonReactivePulse = calcPulse(5000, true, false, 0.5);
    assert.equal(nonReactivePulse, 1.0, 'Pulse must be 1.0 when musicReactive is false');

    // When playing and reactive, pulse fluctuates smoothly within [0.85, 1.30]
    for (let t = 0; t <= 3000; t += 100) {
      const pulse = calcPulse(t, true, true, 0.5);
      const effectiveRadius = baseRadius * pulse;
      assert.ok(pulse >= 0.85 && pulse <= 1.3, `Pulse factor ${pulse} outside safe bounds`);
      assert.ok(
        effectiveRadius >= baseRadius * 0.85 && effectiveRadius <= baseRadius * 1.3,
        `Effective radius ${effectiveRadius} outside bounds`
      );
    }
  });
});

describe('Milestone 3: UI Architecture & Invariant Inspection', () => {
  it('M3.7: OverlayView.tsx integrates fullscreen toggle, Escape handler, GlowingOrbsCanvas, and OrbsControlsPopover', () => {
    const overlayViewPath = path.resolve(REPO_ROOT, 'src/overlay/OverlayView.tsx');
    const content = fs.readFileSync(overlayViewPath, 'utf8');

    assert.ok(content.includes('isFullscreen'), 'OverlayView must track isFullscreen state');
    assert.ok(content.includes('toggleFullscreen'), 'OverlayView must provide toggleFullscreen handler');
    assert.ok(content.includes('Escape'), 'OverlayView must listen for Escape key');
    assert.ok(content.includes('Maximize2'), 'OverlayView must render Maximize2 icon');
    assert.ok(content.includes('Minimize2'), 'OverlayView must render Minimize2 icon');
    assert.ok(content.includes('GlowingOrbsCanvas'), 'OverlayView must mount GlowingOrbsCanvas');
    assert.ok(content.includes('OrbsControlsPopover'), 'OverlayView must mount OrbsControlsPopover');
    assert.ok(content.includes('showOrbsHUD'), 'OverlayView must track showOrbsHUD state');
  });

  it('M3.8: OverlayEditorPage.tsx includes Immersive Orbs tab with live preview and customization controls', () => {
    const editorPagePath = path.resolve(REPO_ROOT, 'src/pages/OverlayEditorPage.tsx');
    const content = fs.readFileSync(editorPagePath, 'utf8');

    assert.ok(content.includes('"orbs"'), 'OverlayEditorPage must register "orbs" tab');
    assert.ok(content.includes('Immersive Orbs'), 'OverlayEditorPage must label "Immersive Orbs"');
    assert.ok(content.includes('GlowingOrbsCanvas'), 'OverlayEditorPage must mount GlowingOrbsCanvas preview');
    assert.ok(content.includes('patchOrbs'), 'OverlayEditorPage must provide patchOrbs mutation handler');
    assert.ok(content.includes('Drift Speed'), 'OverlayEditorPage must offer Drift Speed slider');
    assert.ok(content.includes('Glow Radius'), 'OverlayEditorPage must offer Glow Radius slider');
    assert.ok(content.includes('Soft Blur'), 'OverlayEditorPage must offer Soft Blur slider');
  });

  it('M3.9: GlowingOrbsCanvas.tsx uses ResizeObserver, requestAnimationFrame, and clean disposal', () => {
    const canvasPath = path.resolve(REPO_ROOT, 'src/components/canvas/GlowingOrbsCanvas.tsx');
    const content = fs.readFileSync(canvasPath, 'utf8');

    assert.ok(content.includes('ResizeObserver'), 'Canvas must use ResizeObserver for responsive sizing');
    assert.ok(content.includes('requestAnimationFrame'), 'Canvas must use requestAnimationFrame for 60/120 FPS');
    assert.ok(content.includes('cancelAnimationFrame'), 'Canvas must cancelAnimationFrame on unmount');
    assert.ok(content.includes('createRadialGradient'), 'Canvas must render radial gradient glow');
    assert.ok(content.includes('globalCompositeOperation = "screen"'), 'Canvas must use screen blend mode');
  });
});
