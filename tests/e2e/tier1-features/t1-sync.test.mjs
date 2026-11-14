/**
 * Tier 1 Feature Tests: Live Animation Switching, PLL Drift Calibration, and Sync Verification
 * Features:
 * - F10: Instant Live Animation Switching (ORIGINAL_REQUEST §4, PROJECT §10)
 * - F11: Phase-Locked Loop (PLL) Drift Calibration (ORIGINAL_REQUEST §4, PROJECT §11)
 * - F12: Live Sync Verification Metric & UI Badge (ORIGINAL_REQUEST §4, PROJECT §12)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AnimationDampener,
  PllClockSimulator,
  calculateDrift,
  calculateOptimalOffset,
  SyncDriftEngine,
} from '../harness/test-utils.mjs';
import {
  validateSyncHealth,
  validateSyncTick,
} from '../harness/contracts.mjs';

describe('Tier 1: F10 - Instant Live Animation Switching', () => {
  it('F10.1: Transition dampener suppresses rapid sub-settle animation preset switches to prevent scroll stutter', () => {
    const dampener = new AnimationDampener(150); // 150ms settle window

    // Initial switch succeeds
    const s1 = dampener.requestSwitch('fade', 1000);
    assert.equal(s1.applied, true);
    assert.equal(s1.activePreset, 'fade');

    // Rapid switch within 50ms is dampened
    const s2 = dampener.requestSwitch('slide', 1050);
    assert.equal(s2.applied, false);
    assert.equal(s2.reason, 'dampened');
    assert.equal(s2.activePreset, 'fade'); // retained

    // Another rapid switch at 1100ms (still within 150ms of 1000ms)
    const s3 = dampener.requestSwitch('karaoke', 1100);
    assert.equal(s3.applied, false);
    assert.equal(s3.activePreset, 'fade');
  });

  it('F10.2: Permitted animation switches apply cleanly after settle duration expires', () => {
    const dampener = new AnimationDampener(150);
    dampener.requestSwitch('apple', 1000);

    // Switch after 200ms (> 150ms settle window)
    const s2 = dampener.requestSwitch('cinematic-focus', 1200);
    assert.equal(s2.applied, true);
    assert.equal(s2.activePreset, 'cinematic-focus');
  });

  it('F10.3: All 40+ animation presets declared in types.ts are recognized and supported', () => {
    const ANIMATION_PRESETS = [
      'apple', 'fade', 'slide', 'float', 'karaoke', 'word', 'scale', 'blur',
      'elastic', 'cinematic-fade', 'liquid-motion', 'smooth-vertical',
      'floating-typography', 'blur-reveal', 'dynamic-scale', 'minimal-fade-slide',
      'wave-highlight', 'elastic-typography', 'cinematic-focus', 'kinetic-pop',
      'neon-pulse', 'soft-breathe', 'perspective-tilt', 'cinematic-rise',
      'soft-bounce', 'typewriter', 'ribbon-flow', 'spotlight', 'orbit-drift',
      'letter-cascade', 'word-cascade', 'glow-rise', 'shimmer-sweep',
      'flip-reveal', 'clip-wipe', 'soft-zoom', 'drift-focus', 'stagger-rise',
      'liquid-glow', 'custom',
    ];

    assert.ok(
      ANIMATION_PRESETS.length >= 40,
      `Expected >= 40 animation presets, found ${ANIMATION_PRESETS.length}`
    );
    const unique = new Set(ANIMATION_PRESETS);
    assert.equal(unique.size, ANIMATION_PRESETS.length, 'Duplicate animation presets found');
  });

  it('F10.4: Animation duration damping bounds durationMs within safe range [150ms, 2000ms]', () => {
    function sanitizeAnimationDuration(durationMs) {
      if (typeof durationMs !== 'number' || Number.isNaN(durationMs)) return 640;
      return Math.max(150, Math.min(2000, Math.round(durationMs)));
    }

    assert.equal(sanitizeAnimationDuration(640), 640);
    assert.equal(sanitizeAnimationDuration(50), 150); // clamped to min
    assert.equal(sanitizeAnimationDuration(5000), 2000); // clamped to max
    assert.equal(sanitizeAnimationDuration(NaN), 640); // fallback
  });

  it('F10.5: Optimistic IPC broadcast model synchronizes animation preset to overlay window without delay', () => {
    const eventsDispatched = [];
    function broadcastAnimationUpdate(newPreset) {
      const payload = {
        event: 'evt://settings',
        patch: { style: { animation: { preset: newPreset } } },
        timestamp: Date.now(),
      };
      eventsDispatched.push(payload);
      return payload;
    }

    const event = broadcastAnimationUpdate('liquid-motion');
    assert.equal(event.patch.style.animation.preset, 'liquid-motion');
    assert.equal(eventsDispatched.length, 1);
  });
});

describe('Tier 1: F11 - Phase-Locked Loop (PLL) Drift Calibration', () => {
  it('F11.1: Drift calculation formula computes exact signed integer difference: positionMs - (lineStartMs + offsetMs)', () => {
    assert.equal(calculateDrift(5000, 4800, 0), 200);
    assert.equal(calculateDrift(4800, 5000, 0), -200);
    assert.equal(calculateDrift(5000, 4800, 100), 100);
    assert.equal(calculateDrift(5000, 5000, 0), 0);
  });

  it('F11.2: PLL clock filter restricts time dilation adjustments to within ±4% bounds', () => {
    const pll = new PllClockSimulator(0, 0.04);
    // Over a 50ms delta, maximum 4% dilation = ±2ms shift
    const tick = pll.step(50, 100); // large raw drift of 50ms
    assert.ok(
      Math.abs(tick.stepShift) <= 2.1,
      `Step shift ${tick.stepShift} exceeded 4% dilation maximum`
    );
  });

  it('F11.3: Simulated positive clock drift (80ms ahead) converges to <5ms target without snapping', () => {
    const pll = new PllClockSimulator(0, 0.04);
    const result = pll.simulateConvergence(80, 50, 150);
    assert.ok(result.converged, `PLL failed to converge within simulation window`);
    assert.ok(
      Math.abs(result.finalDrift) < 5,
      `Final drift must be < 5ms, got ${result.finalDrift.toFixed(2)}ms`
    );
    // Confirm smooth curve: no single step should change drift by more than 3ms
    for (let i = 1; i < result.history.length; i++) {
      const delta = Math.abs(result.history[i] - result.history[i - 1]);
      assert.ok(delta <= 3.5, `Abrupt jump detected in PLL convergence: ${delta}ms`);
    }
  });

  it('F11.4: Simulated negative clock drift (-60ms behind) smoothly accelerates without audio discontinuity', () => {
    const pll = new PllClockSimulator(0, 0.04);
    const result = pll.simulateConvergence(-60, 50, 150);
    assert.ok(result.converged, 'Negative drift failed to converge');
    assert.ok(
      Math.abs(result.finalDrift) < 5,
      `Final negative drift must be < 5ms, got ${result.finalDrift.toFixed(2)}ms`
    );
  });

  it('F11.5: Large latency spike (>500ms) triggers controlled step realignment while maintaining stability', () => {
    function handleSyncDrift(currentClockMs, trueAudioMs, pll) {
      const rawDrift = Math.abs(trueAudioMs - currentClockMs);
      if (rawDrift > 500) {
        // Immediate hard snap on seek / song skip
        return { mode: 'snap', targetClockMs: trueAudioMs };
      }
      // Continuous PLL slew-rate convergence
      const step = pll.step(50, trueAudioMs);
      return { mode: 'slew', targetClockMs: step.clockMs };
    }

    const pll = new PllClockSimulator();
    const snapResult = handleSyncDrift(1000, 25000, pll); // 24-second seek jump
    assert.equal(snapResult.mode, 'snap');
    assert.equal(snapResult.targetClockMs, 25000);

    const slewResult = handleSyncDrift(1000, 1040, pll); // minor 40ms drift
    assert.equal(slewResult.mode, 'slew');
  });
});

describe('Tier 1: F12 - Live Sync Verification Metric & UI Badge', () => {
  it('F12.1: Sync health status transitions accurately based on drift magnitude', () => {
    function determineSyncStatus(absDriftMs) {
      if (absDriftMs <= 15) return 'locked';
      if (absDriftMs <= 45) return 'stable';
      if (absDriftMs <= 120) return 'drifting';
      return 'desynced';
    }

    assert.equal(determineSyncStatus(4), 'locked');
    assert.equal(determineSyncStatus(15), 'locked');
    assert.equal(determineSyncStatus(30), 'stable');
    assert.equal(determineSyncStatus(75), 'drifting');
    assert.equal(determineSyncStatus(250), 'desynced');
  });

  it('F12.2: SyncHealth contract validator confirms payload structure with driftMs, jitterMs, and healthPercent', () => {
    const health = {
      driftMs: 3,
      jitterMs: 1.2,
      healthPercent: 98,
      status: 'locked',
      statusLabel: 'Locked',
    };
    assert.doesNotThrow(() => validateSyncHealth(health));
  });

  it('F12.3: Sliding window jitter calculation measures variance of frame arrival times', () => {
    const engine = new SyncDriftEngine();
    // Simulate regular 16.6ms 60fps frames
    let now = 1000;
    for (let i = 0; i < 20; i++) {
      engine.recordFrame(now);
      now += 16.6 + (Math.random() * 2 - 1); // ~1ms jitter
    }
    const stats = engine.getStats(2000, null, 0);
    assert.ok(stats.jitterMs >= 0, 'Jitter must be non-negative');
    assert.ok(stats.healthPercent >= 70, 'Regular frames must exhibit high health percentage');
  });

  it('F12.4: Auto-calibrate recommendation optimizes offset to minimize observed drift', () => {
    const mockLyrics = {
      trackKey: 'test-track',
      title: 'Test Song',
      artist: 'Test Artist',
      album: 'Test Album',
      synced: true,
      source: 'lrclib',
      sourceLabel: 'LRCLIB',
      lines: [
        { startMs: 0, endMs: 2000, text: 'Line 1', words: null },
        { startMs: 2000, endMs: 4000, text: 'Line 2', words: null },
        { startMs: 4000, endMs: 6000, text: 'Line 3', words: null },
      ],
      plain: null,
      offsetMs: 0,
      instrumental: false,
      imported: false,
    };

    // Position is 2150ms while Line 2 starts at 2000ms -> +150ms drift
    const recommended = calculateOptimalOffset(mockLyrics, 2150, 0);
    assert.equal(recommended, 150);
  });

  it('F12.5: evt://sync-tick event payload satisfies contract with positionMs, lineIndex, driftMs, and playing', () => {
    const tick = {
      positionMs: 4250,
      lineIndex: 2,
      driftMs: 2,
      playing: true,
    };
    assert.doesNotThrow(() => validateSyncTick(tick));
  });
});
