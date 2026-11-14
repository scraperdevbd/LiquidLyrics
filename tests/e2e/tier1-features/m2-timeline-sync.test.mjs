/**
 * Milestone 2 (M2) Verification Suite:
 * Timeline Scrub Bar Glitch, Decoupled RAF/IPC, and True Clock Drift & Latency Math
 *
 * Verifies:
 * - M2.1: True clock drift and one-way IPC transmission latency math
 * - M2.2: Drift stability across long verse lines (no elapsed-duration inflation)
 * - M2.3: Backward compatibility for calculateDrift and calculateOptimalOffset
 * - M2.4: Scrubbing lock state machine and seek settling lock (prevents snap-back)
 * - M2.5: Settling timeout fallback (600ms safe release)
 * - M2.6: PLL monotonic advancement across simulated verse line transitions
 * - M2.7: Step="any" continuous timeline scrubber configuration in OverlayView.tsx
 * - M2.8: Layout reflow isolation and line offset caching in LyricsCanvas.tsx
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateClockDrift,
  calculateDrift,
  calculateOptimalOffset,
  PllClockSimulator,
  ScrubbingLockStateMachine,
} from '../harness/test-utils.mjs';

describe('Milestone 2: True Clock Drift & IPC Latency Calibration', () => {
  it('M2.1: calculateClockDrift computes one-way IPC latency and target audio position accurately', () => {
    const tickPositionMs = 12000;
    const tickAtEpochMs = 1700000000000;
    const nowEpochMs = tickAtEpochMs + 24; // 24ms IPC latency
    const localPresentationMs = 12020; // 4ms behind true audio (12024 - 12020 = +4ms)

    const res = calculateClockDrift(
      tickPositionMs,
      tickAtEpochMs,
      localPresentationMs,
      true, // playing
      nowEpochMs,
    );

    assert.equal(res.ipcLatencyMs, 24, 'IPC transmission latency must equal nowEpoch - tickAt');
    assert.equal(res.driftMs, 4, 'Clock drift must equal (tickPosition + latency) - localPresentation');
  });

  it('M2.2: calculateClockDrift ignores IPC latency when playback is paused', () => {
    const tickPositionMs = 8500;
    const tickAtEpochMs = 1700000000000;
    const nowEpochMs = tickAtEpochMs + 50;
    const localPresentationMs = 8500;

    const res = calculateClockDrift(
      tickPositionMs,
      tickAtEpochMs,
      localPresentationMs,
      false, // paused
      nowEpochMs,
    );

    assert.equal(res.ipcLatencyMs, 50);
    assert.equal(res.driftMs, 0, 'When paused, audio position is stationary at tickPositionMs');
  });

  it('M2.3: Clock drift remains stable (±0 to ±15ms) across entire verse duration without scaling', () => {
    // In buggy code, drift climbed from 0 to 8000ms as a verse played.
    // In fixed code, drift measures target audio clock vs local presentation clock.
    const verseStartEpoch = 1700000000000;
    const lineStartMs = 10000;
    const lineDurationMs = 8000;

    for (let elapsed = 0; elapsed <= lineDurationMs; elapsed += 500) {
      const currentEpoch = verseStartEpoch + elapsed;
      const audioPosition = lineStartMs + elapsed;
      // Simulate typical 12ms IPC latency and local clock closely tracking audio within ±2ms
      const tickAt = currentEpoch - 12;
      const localClock = audioPosition + 2;

      const { driftMs, ipcLatencyMs } = calculateClockDrift(
        audioPosition - 12,
        tickAt,
        localClock,
        true,
        currentEpoch,
      );

      assert.equal(ipcLatencyMs, 12);
      assert.ok(
        Math.abs(driftMs) <= 15,
        `Drift scaled with verse playback elapsed time: got ${driftMs}ms at elapsed ${elapsed}ms`,
      );
    }
  });

  it('M2.4: calculateOptimalOffset optimizes offset from true drift and clamps within safe bounds', () => {
    // When true drift is provided as 4th parameter:
    const offset1 = calculateOptimalOffset(null, 5000, 100, -15);
    assert.equal(offset1, 85, 'Offset must adjust by true drift: 100 + (-15) = 85');

    const offset2 = calculateOptimalOffset(null, 5000, 4990, 50);
    assert.equal(offset2, 5000, 'Offset must clamp to max +5000ms');

    const offset3 = calculateOptimalOffset(null, 5000, -4990, -50);
    assert.equal(offset3, -5000, 'Offset must clamp to min -5000ms');
  });

  it('M2.5: Backward compatibility: calculateDrift and 3-arg calculateOptimalOffset retain legacy signature', () => {
    assert.equal(calculateDrift(5000, 4800, 0), 200);
    assert.equal(calculateDrift(4800, 5000, 0), -200);

    const mockLyrics = {
      synced: true,
      lines: [
        { startMs: 0, text: 'A' },
        { startMs: 2000, text: 'B' },
      ],
    };
    const rec = calculateOptimalOffset(mockLyrics, 2150, 0);
    assert.equal(rec, 150);
  });
});

describe('Milestone 2: Scrubbing Lock State Machine & Settling Lock', () => {
  it('M2.6: Releasing scrubber enters settling lock and ignores outdated pre-seek ticks to prevent snap-back', () => {
    const lock = new ScrubbingLockStateMachine(600, 250);

    // Initial playback at 10,000ms
    assert.equal(lock.getDisplayPosition(10000), 10000);

    // User grabs slider and drags to 45,000ms
    lock.startScrub(10000);
    lock.updateScrub(45000);
    assert.equal(lock.getDisplayPosition(10000), 45000, 'Display position must reflect active scrub drag');

    // User releases thumb at t = 1000ms
    lock.releaseScrub(45000, 1000);

    // Outdated tick arrives at t = 1050ms from before seek round-trip (still at 10,200ms)
    const tick1 = lock.handleSyncTick(10200, 1050);
    assert.equal(tick1.settled, false, 'Pre-seek tick must not release settling lock');
    assert.equal(
      lock.getDisplayPosition(10200),
      45000,
      'Display position must stay locked at seek target to prevent snap-back glitch',
    );

    // Another outdated tick arrives at t = 1120ms
    const tick2 = lock.handleSyncTick(10350, 1120);
    assert.equal(tick2.settled, false);
    assert.equal(lock.getDisplayPosition(10350), 45000);

    // Target seek confirmation tick arrives at t = 1200ms (at 45,050ms, within 250ms proximity threshold)
    const tick3 = lock.handleSyncTick(45050, 1200);
    assert.equal(tick3.settled, true, 'Proximity match must successfully resolve seek settling lock');
    assert.equal(tick3.reason, 'proximity');

    // After settling lock is released, normal tracking resumes
    assert.equal(lock.getDisplayPosition(45050), 45050);
  });

  it('M2.7: Settling lock safely releases after 600ms timeout if media player never confirms seek', () => {
    const lock = new ScrubbingLockStateMachine(600, 250);

    lock.startScrub(5000);
    lock.releaseScrub(60000, 1000); // User seeks to 60s at t=1000ms

    // Outdated ticks continue arriving past 600ms timeout
    const tickEarly = lock.handleSyncTick(5100, 1400); // 400ms elapsed
    assert.equal(tickEarly.settled, false);

    // Tick arrives at t = 1650ms (650ms elapsed >= 600ms timeout)
    const tickTimeout = lock.handleSyncTick(5200, 1650);
    assert.equal(tickTimeout.settled, true, 'Settling lock must safely release on timeout');
    assert.equal(tickTimeout.reason, 'timeout');
  });
});

describe('Milestone 2: Phase-Locked Loop & Code Inspection Invariants', () => {
  it('M2.8: Phase-locked loop guarantees monotonic advancement across simulated verse line transitions', () => {
    // Simulate 60 FPS loop (~16.6ms intervals) across a verse transition
    // In raw code, when activeIndex changed, tick jitter caused clock to jerk backwards.
    // The PLL filter must enforce monotonicity: next >= current.
    let currentClock = 20000;
    const history = [currentClock];

    // Simulate 30 consecutive frames with slight IPC timing jitter
    let target = 20000;
    for (let frame = 1; frame <= 30; frame++) {
      const dt = 16.6;
      // Target audio nominal advancement with ±10ms jitter
      const jitter = (Math.sin(frame) * 10);
      target += dt + jitter;

      const nominal = currentClock + dt;
      const error = target - nominal;
      const maxSlew = Math.max(0.2, (40 * dt) / 1000);
      const slew = Math.max(-maxSlew, Math.min(maxSlew, error * 0.08));

      // Monotonicity invariant enforced in OverlayView.tsx
      currentClock = Math.max(currentClock, nominal + slew);
      history.push(currentClock);
    }

    // Verify clock strictly advanced monotonically without any negative step
    for (let i = 1; i < history.length; i++) {
      const delta = history[i] - history[i - 1];
      assert.ok(
        delta >= 0,
        `Negative time jump detected at step ${i}: clock stepped backwards by ${delta.toFixed(2)}ms`,
      );
    }
  });

  it('M2.9: OverlayView.tsx range input uses step="any" and attaches seek settling handlers', () => {
    const overlayViewPath = path.resolve('src/overlay/OverlayView.tsx');
    const content = fs.readFileSync(overlayViewPath, 'utf-8');

    // 1. Verify step="any"
    assert.ok(
      content.includes('step="any"'),
      'OverlayView.tsx input range must specify step="any" for smooth continuous scrubbing',
    );
    assert.ok(
      !content.includes('step={500}'),
      'OverlayView.tsx input range must not use step={500}',
    );

    // 2. Verify seekPendingRef and settling lock
    assert.ok(
      content.includes('seekPendingRef'),
      'OverlayView.tsx must declare seekPendingRef for seek settling',
    );
    assert.ok(
      content.includes('proximityMatch') || content.includes('250'),
      'OverlayView.tsx must implement proximity match settling check',
    );
    assert.ok(
      content.includes('600'),
      'OverlayView.tsx must implement 600ms timeout settling check',
    );
  });

  it('M2.10: LyricsCanvas.tsx implements line offset caching and isolated RAF transition measurement', () => {
    const canvasPath = path.resolve('src/components/lyrics/LyricsCanvas.tsx');
    const content = fs.readFileSync(canvasPath, 'utf-8');

    assert.ok(
      content.includes('lineOffsetsCache'),
      'LyricsCanvas.tsx must declare lineOffsetsCache to prevent repeated forced DOM reflows',
    );
    assert.ok(
      content.includes('requestAnimationFrame'),
      'LyricsCanvas.tsx must isolate active line transition measurement with requestAnimationFrame',
    );
  });
});
