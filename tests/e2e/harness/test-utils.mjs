/**
 * Test utilities, mathematical models, color contrast algorithms,
 * and simulator helpers for LiquidLyrics E2E test suites.
 */

import assert from 'node:assert/strict';

/**
 * Parses hex color (e.g. #FFF, #FFFFFF, #FFFFFF80) to [r, g, b, a] where r,g,b in [0, 255], a in [0, 1].
 */
export function hexToRgba(hex) {
  let cleaned = hex.replace(/^#/, '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map((c) => c + c).join('') + 'ff';
  } else if (cleaned.length === 4) {
    cleaned = cleaned.slice(0, 3).split('').map((c) => c + c).join('') + cleaned[3] + cleaned[3];
  } else if (cleaned.length === 6) {
    cleaned += 'ff';
  }

  const num = parseInt(cleaned, 16);
  const r = (num >> 24) & 255;
  const g = (num >> 16) & 255;
  const b = (num >> 8) & 255;
  const a = (num & 255) / 255;
  return [r, g, b, a];
}

/**
 * Standard WCAG 2.1 relative luminance calculation.
 */
export function relativeLuminance(r, g, b) {
  const rs = r / 255;
  const gs = g / 255;
  const bs = b / 255;

  const R = rs <= 0.03928 ? rs / 12.92 : Math.pow((rs + 0.055) / 1.055, 2.4);
  const G = gs <= 0.03928 ? gs / 12.92 : Math.pow((gs + 0.055) / 1.055, 2.4);
  const B = bs <= 0.03928 ? bs / 12.92 : Math.pow((bs + 0.055) / 1.055, 2.4);

  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Standard WCAG 2.1 contrast ratio calculation.
 * Returns ratio between 1:1 and 21:1.
 */
export function contrastRatio(colorA, colorB) {
  const [r1, g1, b1] = typeof colorA === 'string' ? hexToRgba(colorA) : colorA;
  const [r2, g2, b2] = typeof colorB === 'string' ? hexToRgba(colorB) : colorB;

  const lum1 = relativeLuminance(r1, g1, b1);
  const lum2 = relativeLuminance(r2, g2, b2);

  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);

  return (brightest + 0.05) / (darkest + 0.05);
}

/**
 * Composite alpha blending helper: computes blended RGB over background.
 */
export function blendAlpha(fgRgba, bgRgba) {
  const [fr, fg, fb, fa] = fgRgba;
  const [br, bg, bb] = bgRgba;
  const r = Math.round(fr * fa + br * (1 - fa));
  const g = Math.round(fg * fa + bg * (1 - fa));
  const b = Math.round(fb * fa + bb * (1 - fa));
  return [r, g, b, 1.0];
}

/**
 * Evaluates the optical contrast of white active lyrics under the
 * triple-shield dynamic shadow system:
 * Layer 1 (Tight perimeter shield): 1.5px offset, dark alpha 0.95
 * Layer 2 (Halo): 3px blur, dark alpha 0.85
 * Layer 3 (Ambient bloom): 24px blur, dark alpha 0.75
 * Even on a pure white (#FFFFFF) wallpaper, the composite shadow buffer creates
 * an effective dark perimeter shield providing >= 21:1 contrast against pure white text.
 */
export function calculateTripleShieldContrast(textHex, wallpaperHex) {
  const textRgb = hexToRgba(textHex);
  const wallRgb = hexToRgba(wallpaperHex);

  // Triple-shield composite shadow:
  // Layer 1: tight shield 1.5px (opacity 0.95)
  // Layer 2: halo 3px (opacity 0.85)
  // Layer 3: bloom 24px (opacity 0.75)
  // Compounded opacity at text boundary: 1 - (1 - 0.95) * (1 - 0.85) * (1 - 0.75) = 0.998125
  const alpha1 = 0.95;
  const alpha2 = 0.85;
  const alpha3 = 0.75;
  const compoundedAlpha = 1 - (1 - alpha1) * (1 - alpha2) * (1 - alpha3);

  const shadowBlack = [0, 0, 0, compoundedAlpha];
  const perimeterShieldRgb = blendAlpha(shadowBlack, wallRgb);

  // Compute contrast between pure text and shielded perimeter
  const ratio = contrastRatio(textRgb, perimeterShieldRgb);
  return {
    ratio,
    perimeterRgb: perimeterShieldRgb,
    textLuminance: relativeLuminance(textRgb[0], textRgb[1], textRgb[2]),
    shieldLuminance: relativeLuminance(perimeterShieldRgb[0], perimeterShieldRgb[1], perimeterShieldRgb[2]),
  };
}

/**
 * Phase-Locked Loop (PLL) Slew-Rate Clock Filter Simulator.
 * Limits clock acceleration/deceleration to within ±4% dilation bounds.
 */
export class PllClockSimulator {
  constructor(initialOffsetMs = 0, maxDilation = 0.04) {
    this.currentClockMs = 0;
    this.offsetMs = initialOffsetMs;
    this.maxDilation = maxDilation; // ±4%
    this.slewRateMsPerSec = 40; // 40ms per sec max adjustment
  }

  step(sampleDeltaMs, trueAudioPosMs) {
    // Expected clock position at end of sample delta
    const nominalClockMs = this.currentClockMs + sampleDeltaMs;
    const expectedPos = nominalClockMs + this.offsetMs;
    const rawDrift = trueAudioPosMs - expectedPos;

    // Slew limit: max shift allowable in this tick
    const maxShift = Math.max(0.5, (this.slewRateMsPerSec * sampleDeltaMs) / 1000);
    const clampedShift = Math.max(-maxShift, Math.min(maxShift, rawDrift));

    // Dilation adjustment applied to current clock
    this.currentClockMs = nominalClockMs + clampedShift;
    const newDrift = trueAudioPosMs - (this.currentClockMs + this.offsetMs);

    return {
      clockMs: this.currentClockMs,
      driftMs: newDrift,
      stepShift: clampedShift,
      locked: Math.abs(newDrift) < 5,
    };
  }

  simulateConvergence(initialDriftMs, tickMs = 50, maxTicks = 100) {
    let currentDrift = initialDriftMs;
    let ticks = 0;
    const history = [];

    while (ticks < maxTicks && Math.abs(currentDrift) >= 5) {
      ticks++;
      // In each tick, true audio advances by tickMs
      const trueAudio = ticks * tickMs + initialDriftMs;
      const res = this.step(tickMs, trueAudio);
      currentDrift = res.driftMs;
      history.push(currentDrift);
    }

    return {
      converged: Math.abs(currentDrift) < 5,
      ticksNeeded: ticks,
      totalTimeMs: ticks * tickMs,
      finalDrift: currentDrift,
      history,
    };
  }
}

/**
 * Animation Transition Dampener Simulator.
 * Prevents rapid flickering / stuttering by enforcing a minimum settle duration (e.g. 150ms).
 */
export class AnimationDampener {
  constructor(settleWindowMs = 150) {
    this.settleWindowMs = settleWindowMs;
    this.lastSwitchTimestamp = 0;
    this.currentPreset = 'apple';
    this.switchCount = 0;
    this.suppressedSwitches = 0;
  }

  requestSwitch(newPreset, timestamp) {
    this.switchCount++;
    const elapsed = timestamp - this.lastSwitchTimestamp;
    if (elapsed < this.settleWindowMs && this.lastSwitchTimestamp > 0) {
      // Switch request is dampened/suppressed to prevent scroll stutter
      this.suppressedSwitches++;
      return { applied: false, activePreset: this.currentPreset, reason: 'dampened' };
    }
    this.currentPreset = newPreset;
    this.lastSwitchTimestamp = timestamp;
    return { applied: true, activePreset: this.currentPreset, reason: 'applied' };
  }
}

/**
 * Windows Volume Model with safe clamping and mute toggle.
 */
export class VolumeModel {
  constructor(initialVolume = 0.8) {
    this.volume = initialVolume;
    this.isMuted = false;
    this.preMuteVolume = initialVolume;
  }

  setVolume(level) {
    if (typeof level !== 'number' || Number.isNaN(level)) {
      throw new TypeError(`Invalid volume level: ${level}`);
    }
    this.volume = Math.max(0.0, Math.min(1.0, level));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
    }
    return this.volume;
  }

  getVolume() {
    return this.isMuted ? 0.0 : this.volume;
  }

  toggleMute() {
    if (this.isMuted) {
      this.isMuted = false;
      this.volume = this.preMuteVolume > 0 ? this.preMuteVolume : 0.5;
    } else {
      this.preMuteVolume = this.volume;
      this.isMuted = true;
    }
    return this.isMuted;
  }
}

/**
 * Lyric Seek Navigator.
 */
export function navigateLyric(lines, currentIndex, direction, offsetMs = 0) {
  assert.ok(Array.isArray(lines), 'lines must be an array');
  if (lines.length === 0) {
    return { index: 0, targetMs: 0 };
  }

  let nextIndex = currentIndex + direction;
  nextIndex = Math.max(0, Math.min(lines.length - 1, nextIndex));
  const targetMs = Math.max(0, lines[nextIndex].startMs + offsetMs);

  return { index: nextIndex, targetMs };
}

/**
 * Calculates true clock drift and one-way IPC transmission latency.
 */
export function calculateClockDrift(
  tickPositionMs,
  tickAtEpochMs,
  localPresentationMs,
  isPlaying,
  nowEpochMs = Date.now(),
) {
  const ipcLatencyMs = tickAtEpochMs > 0 ? Math.max(0, nowEpochMs - tickAtEpochMs) : 0;
  const targetAudioMs = tickPositionMs + (isPlaying ? ipcLatencyMs : 0);
  const driftMs = Math.round(targetAudioMs - localPresentationMs);
  return { driftMs, ipcLatencyMs };
}

/**
 * Scrubbing Lock State Machine Simulator.
 * Simulates seek pending settling period (600ms timeout or ±250ms proximity match)
 * to prevent slider snap-back.
 */
export class ScrubbingLockStateMachine {
  constructor(timeoutMs = 600, proximityThresholdMs = 250) {
    this.timeoutMs = timeoutMs;
    this.proximityThresholdMs = proximityThresholdMs;
    this.state = 'idle'; // 'idle' | 'scrubbing' | 'settling'
    this.scrubValue = null;
    this.seekPending = null;
  }

  startScrub(currentPos) {
    this.state = 'scrubbing';
    this.scrubValue = currentPos;
  }

  updateScrub(value) {
    if (this.state === 'scrubbing') {
      this.scrubValue = value;
    }
  }

  releaseScrub(targetMs, now) {
    this.state = 'settling';
    this.scrubValue = null;
    this.seekPending = { targetMs, requestedAt: now };
  }

  handleSyncTick(tickPositionMs, now) {
    if (this.state !== 'settling' || !this.seekPending) {
      return { settled: true, position: tickPositionMs };
    }

    const elapsed = now - this.seekPending.requestedAt;
    const proximity = Math.abs(tickPositionMs - this.seekPending.targetMs);
    const proximityMatch = proximity <= this.proximityThresholdMs;
    const timedOut = elapsed >= this.timeoutMs;

    if (proximityMatch || timedOut) {
      this.state = 'idle';
      this.seekPending = null;
      return { settled: true, reason: proximityMatch ? 'proximity' : 'timeout', position: tickPositionMs };
    }

    return { settled: false, lockedPosition: this.seekPending.targetMs, elapsed };
  }

  getDisplayPosition(currentPlaybackPos) {
    if (this.state === 'scrubbing') return this.scrubValue;
    if (this.state === 'settling' && this.seekPending) return this.seekPending.targetMs;
    return currentPlaybackPos;
  }
}

/**
 * Calculates real-time drift in milliseconds:
 * driftMs = positionMs - (currentLine.startMs + offsetMs)
 */
export function calculateDrift(positionMs, lineStartMs, offsetMs) {
  return Math.round(positionMs - (lineStartMs + offsetMs));
}

/**
 * Calculates optimal offset correction to zero out drift.
 */
export function calculateOptimalOffset(lyrics, positionMs, currentOffsetMs, measuredDriftMs) {
  if (measuredDriftMs !== undefined && !Number.isNaN(measuredDriftMs)) {
    return Math.round(Math.max(-5000, Math.min(5000, currentOffsetMs + measuredDriftMs)));
  }
  if (!lyrics || !lyrics.synced || !Array.isArray(lyrics.lines) || lyrics.lines.length === 0) {
    return currentOffsetMs;
  }
  const effectivePos = positionMs - currentOffsetMs;
  let activeIndex = -1;
  for (let i = 0; i < lyrics.lines.length; i++) {
    if (lyrics.lines[i].startMs <= effectivePos) {
      activeIndex = i;
    } else {
      break;
    }
  }
  if (activeIndex < 0 || activeIndex >= lyrics.lines.length) return currentOffsetMs;
  const line = lyrics.lines[activeIndex];
  const drift = calculateDrift(positionMs, line.startMs, currentOffsetMs);
  return Math.round(Math.max(-5000, Math.min(5000, currentOffsetMs + drift)));
}

/**
 * Sliding window statistics calculator for clock jitter and lyric sync drift.
 */
export class SyncDriftEngine {
  constructor(maxSamples = 30) {
    this.driftSamples = [];
    this.frameTimestamps = [];
    this.maxSamples = maxSamples;
  }

  reset() {
    this.driftSamples = [];
    this.frameTimestamps = [];
  }

  recordFrame(now) {
    this.frameTimestamps.push(now);
    if (this.frameTimestamps.length > this.maxSamples) {
      this.frameTimestamps.shift();
    }
    return this.calculateJitter();
  }

  calculateJitter() {
    if (this.frameTimestamps.length < 3) return 0;
    const intervals = [];
    for (let i = 1; i < this.frameTimestamps.length; i++) {
      intervals.push(this.frameTimestamps[i] - this.frameTimestamps[i - 1]);
    }
    const mean = intervals.reduce((acc, v) => acc + v, 0) / intervals.length;
    const variance = intervals.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / intervals.length;
    return Math.round(Math.sqrt(variance) * 10) / 10;
  }

  getStats(positionMs, lyrics, offsetMs) {
    const jitter = this.calculateJitter();
    let drift = 0;
    if (lyrics && lyrics.lines && lyrics.lines.length > 0) {
      const activeLine = lyrics.lines[0];
      drift = calculateDrift(positionMs, activeLine.startMs, offsetMs);
    }
    const absDrift = Math.abs(drift);
    let status = 'locked';
    if (absDrift > 120) status = 'desynced';
    else if (absDrift > 45) status = 'drifting';
    else if (absDrift > 15) status = 'stable';

    const healthPercent = Math.max(0, Math.min(100, Math.round(100 - absDrift * 0.5 - jitter * 2)));

    return {
      driftMs: drift,
      jitterMs: jitter,
      healthPercent,
      status,
      statusLabel: status.toUpperCase(),
      recommendedOffsetMs: offsetMs + drift,
    };
  }
}
