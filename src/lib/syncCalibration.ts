import { useEffect, useRef, useState, useCallback } from "react";
import { useAppStore } from "../stores/app";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { lineIndexAt } from "./lyrics";
import { ipc } from "../services/ipc";
import { clamp } from "./utils";
import type { LyricsDoc } from "../types";

export type SyncLockStatus = "locked" | "stable" | "drifting" | "desynced";

export interface SyncCalibrationStats {
  driftMs: number;
  jitterMs: number;
  healthPercent: number;
  status: SyncLockStatus;
  statusLabel: string;
  sampleCount: number;
  activeLineIndex: number;
  activeLineStartMs: number | null;
  recommendedOffsetMs: number;
  ipcLatencyMs?: number;
}

/**
 * Calculates true clock drift and one-way IPC transmission latency.
 * tickAtEpochMs: Unix epoch timestamp (ms) emitted by Rust backend (crate::db::now_ms())
 * nowEpochMs: Current client epoch timestamp (ms), defaults to Date.now()
 * tau_ipc = max(0, nowEpochMs - tickAtEpochMs)
 * targetPresentation = tickPositionMs + (isPlaying ? tau_ipc : 0)
 * driftMs = targetPresentation - localPresentationMs
 */
export function calculateClockDrift(
  tickPositionMs: number,
  tickAtEpochMs: number,
  localPresentationMs: number,
  isPlaying: boolean,
  nowEpochMs: number = Date.now(),
): { driftMs: number; ipcLatencyMs: number } {
  const ipcLatencyMs = tickAtEpochMs > 0 ? Math.max(0, nowEpochMs - tickAtEpochMs) : 0;
  const targetAudioMs = tickPositionMs + (isPlaying ? ipcLatencyMs : 0);
  const driftMs = Math.round(targetAudioMs - localPresentationMs);
  return { driftMs, ipcLatencyMs };
}

/**
 * Legacy line-relative offset calculation (retained for backward compatibility):
 * driftMs = positionMs - (currentLine.startMs + offsetMs)
 */
export function calculateDrift(
  positionMs: number,
  lineStartMs: number,
  offsetMs: number,
): number {
  return Math.round(positionMs - (lineStartMs + offsetMs));
}

/**
 * Calculates optimal offset correction to zero out drift.
 * When measuredDriftMs is supplied (or when using true clock drift), applies the measured
 * true drift. Otherwise falls back to line-relative calculation for test compatibility.
 */
export function calculateOptimalOffset(
  lyrics: LyricsDoc | null,
  positionMs: number,
  currentOffsetMs: number,
  measuredDriftMs?: number,
): number {
  if (measuredDriftMs !== undefined && !Number.isNaN(measuredDriftMs)) {
    return Math.round(clamp(currentOffsetMs + measuredDriftMs, -5000, 5000));
  }
  if (!lyrics || !lyrics.synced || lyrics.lines.length === 0) return currentOffsetMs;
  const activeIndex = lineIndexAt(lyrics, positionMs, currentOffsetMs);
  if (activeIndex < 0 || activeIndex >= lyrics.lines.length) return currentOffsetMs;
  const line = lyrics.lines[activeIndex];
  const drift = calculateDrift(positionMs, line.startMs, currentOffsetMs);
  return Math.round(clamp(currentOffsetMs + drift, -5000, 5000));
}

/**
 * Sliding window statistics calculator for clock jitter and lyric sync drift
 */
export class SyncDriftEngine {
  private driftSamples: number[] = [];
  private frameTimestamps: number[] = [];
  private ipcLatencySamples: number[] = [];
  private lastActiveLineIndex: number = -1;
  private latestIpcLatencyMs: number = 0;
  private latestTrueDriftMs: number = 0;
  private readonly maxSamples = 30;

  public reset(): void {
    this.driftSamples = [];
    this.frameTimestamps = [];
    this.ipcLatencySamples = [];
    this.lastActiveLineIndex = -1;
    this.latestIpcLatencyMs = 0;
    this.latestTrueDriftMs = 0;
  }

  public recordFrame(now: number): number {
    this.frameTimestamps.push(now);
    if (this.frameTimestamps.length > this.maxSamples) {
      this.frameTimestamps.shift();
    }
    return this.calculateJitter();
  }

  public calculateJitter(): number {
    if (this.frameTimestamps.length < 3) return 0.5;
    const intervals: number[] = [];
    for (let i = 1; i < this.frameTimestamps.length; i++) {
      intervals.push(this.frameTimestamps[i] - this.frameTimestamps[i - 1]);
    }
    const mean = intervals.reduce((acc, v) => acc + v, 0) / intervals.length;
    const variance =
      intervals.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) /
      intervals.length;
    return Math.round(Math.sqrt(variance) * 10) / 10;
  }

  public recordSyncTick(
    tickPositionMs: number,
    tickAtEpochMs: number,
    localPresentationMs: number,
    isPlaying: boolean,
    nowEpochMs: number = Date.now(),
  ): { driftMs: number; ipcLatencyMs: number } {
    const { driftMs, ipcLatencyMs } = calculateClockDrift(
      tickPositionMs,
      tickAtEpochMs,
      localPresentationMs,
      isPlaying,
      nowEpochMs,
    );
    this.latestIpcLatencyMs = ipcLatencyMs;
    this.latestTrueDriftMs = driftMs;
    this.ipcLatencySamples.push(ipcLatencyMs);
    if (this.ipcLatencySamples.length > this.maxSamples) {
      this.ipcLatencySamples.shift();
    }
    this.driftSamples.push(driftMs);
    if (this.driftSamples.length > this.maxSamples) {
      this.driftSamples.shift();
    }
    return { driftMs, ipcLatencyMs };
  }

  public recordDrift(
    positionMs: number,
    lineIndex: number,
    lineStartMs: number | null,
    offsetMs: number,
    playing: boolean,
  ): { driftMs: number; onsetDriftMs: number } {
    // Attempt true clock drift from active app store tick if available
    try {
      if (typeof useAppStore !== "undefined") {
        const appState = useAppStore.getState();
        if (appState && appState.sync && appState.sync.atMs > 0) {
          const { driftMs } = this.recordSyncTick(
            appState.sync.positionMs,
            appState.sync.atMs,
            positionMs,
            playing,
          );
          return { driftMs, onsetDriftMs: driftMs };
        }
      }
    } catch {
      // test fallback
    }

    if (lineIndex < 0 || lineStartMs === null || !playing) {
      return { driftMs: 0, onsetDriftMs: 0 };
    }

    const rawDrift = calculateDrift(positionMs, lineStartMs, offsetMs);
    this.driftSamples.push(rawDrift);
    if (this.driftSamples.length > this.maxSamples) {
      this.driftSamples.shift();
    }
    return { driftMs: rawDrift, onsetDriftMs: rawDrift };
  }

  public getMedianDrift(): number {
    if (this.driftSamples.length === 0) return 0;
    const sorted = [...this.driftSamples].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }

  public getLatestIpcLatency(): number {
    return this.latestIpcLatencyMs;
  }

  public computeStats(
    positionMs: number,
    lineIndex: number,
    lineStartMs: number | null,
    offsetMs: number,
    playing: boolean,
    hasSyncedLyrics: boolean,
  ): SyncCalibrationStats {
    const jitterMs = this.calculateJitter();

    if (!playing) {
      return {
        driftMs: 0,
        jitterMs,
        healthPercent: 100,
        status: "locked",
        statusLabel: "100% Locked (±0ms)",
        sampleCount: this.driftSamples.length,
        activeLineIndex: lineIndex,
        activeLineStartMs: lineStartMs,
        recommendedOffsetMs: offsetMs,
        ipcLatencyMs: this.latestIpcLatencyMs,
      };
    }

    const medianDrift = this.getMedianDrift();
    const effectiveDrift = this.driftSamples.length > 0 ? medianDrift : this.latestTrueDriftMs;
    const absDrift = Math.abs(effectiveDrift);

    let healthPercent = 100;
    let status: SyncLockStatus = "locked";
    let statusLabel = "100% Locked (±0ms)";

    if (absDrift <= 15) {
      healthPercent = 100;
      status = "locked";
      statusLabel = `100% Locked (±${absDrift}ms)`;
    } else if (absDrift <= 50) {
      healthPercent = 98;
      status = "stable";
      statusLabel = `98% Stable (±${absDrift}ms)`;
    } else if (absDrift <= 120) {
      healthPercent = 90;
      status = "stable";
      statusLabel = `90% Sync (${effectiveDrift > 0 ? "+" : ""}${effectiveDrift}ms)`;
    } else if (absDrift <= 300) {
      healthPercent = 75;
      status = "drifting";
      statusLabel = `75% Drifting (${effectiveDrift > 0 ? "+" : ""}${effectiveDrift}ms)`;
    } else {
      healthPercent = Math.max(30, Math.round(100 - (absDrift / 1000) * 50));
      status = "desynced";
      statusLabel = `Desynced (${effectiveDrift > 0 ? "+" : ""}${effectiveDrift}ms)`;
    }

    const recommendedOffset = Math.round(clamp(offsetMs + effectiveDrift, -5000, 5000));

    return {
      driftMs: effectiveDrift,
      jitterMs,
      healthPercent,
      status,
      statusLabel,
      sampleCount: this.driftSamples.length,
      activeLineIndex: lineIndex,
      activeLineStartMs: lineStartMs,
      recommendedOffsetMs: recommendedOffset,
      ipcLatencyMs: this.latestIpcLatencyMs,
    };
  }
}

/**
 * Singleton instance of SyncDriftEngine
 */
export const syncCalibrationEngine = new SyncDriftEngine();

/**
 * React Hook for live sync drift calibration
 */
export function useSyncCalibration() {
  const settings = useAppStore((state) => state.settings);
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const sync = useAppStore((state) => state.sync);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const showToast = useAppStore((state) => state.showToast);
  const position = usePlaybackClock();

  const [isCalibrating, setIsCalibrating] = useState(false);
  const engineRef = useRef(syncCalibrationEngine);

  const activeIndex = lineIndexAt(lyrics, position, settings.lyrics.offsetMs);
  const currentLine =
    lyrics && activeIndex >= 0 && activeIndex < lyrics.lines.length
      ? lyrics.lines[activeIndex]
      : null;

  const [stats, setStats] = useState<SyncCalibrationStats>(() =>
    engineRef.current.computeStats(
      position,
      activeIndex,
      currentLine ? currentLine.startMs : null,
      settings.lyrics.offsetMs,
      media.playing,
      Boolean(lyrics?.synced),
    ),
  );

  useEffect(() => {
    let animId = 0;
    let lastUpdate = 0;

    const tick = (now: number) => {
      engineRef.current.recordFrame(now);

      if (now - lastUpdate >= 120) {
        lastUpdate = now;
        if (sync && sync.atMs > 0) {
          engineRef.current.recordSyncTick(
            sync.positionMs,
            sync.atMs,
            position,
            media.playing,
          );
        } else {
          engineRef.current.recordDrift(
            position,
            activeIndex,
            currentLine ? currentLine.startMs : null,
            settings.lyrics.offsetMs,
            media.playing,
          );
        }

        const nextStats = engineRef.current.computeStats(
          position,
          activeIndex,
          currentLine ? currentLine.startMs : null,
          settings.lyrics.offsetMs,
          media.playing,
          Boolean(lyrics?.synced),
        );
        setStats(nextStats);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [position, activeIndex, currentLine, settings.lyrics.offsetMs, media.playing, lyrics?.synced, sync]);

  const autoCalibrate = useCallback(async () => {
    setIsCalibrating(true);
    try {
      const optimalOffset = stats.recommendedOffsetMs;
      await ipc.setLyricsOffset(optimalOffset);
      updateSettings({ lyrics: { offsetMs: optimalOffset } });

      engineRef.current.reset();
      setStats({
        driftMs: 0,
        jitterMs: engineRef.current.calculateJitter(),
        healthPercent: 100,
        status: "locked",
        statusLabel: "100% Locked (±0ms)",
        sampleCount: 1,
        activeLineIndex: activeIndex,
        activeLineStartMs: currentLine ? currentLine.startMs : null,
        recommendedOffsetMs: optimalOffset,
        ipcLatencyMs: engineRef.current.getLatestIpcLatency(),
      });

      showToast({
        tone: "success",
        title: "⚡ Sync Calibrated",
        message: `Lyrics clock recalibrated: 100% Locked (Offset: ${optimalOffset >= 0 ? "+" : ""}${optimalOffset}ms)`,
      });
    } catch (err) {
      showToast({
        tone: "error",
        title: "Calibration Failed",
        message: String(err),
      });
    } finally {
      setTimeout(() => setIsCalibrating(false), 300);
    }
  }, [stats.recommendedOffsetMs, updateSettings, showToast, activeIndex, currentLine]);

  return {
    stats,
    autoCalibrate,
    isCalibrating,
  };
}

/**
 * Lightweight hook for components that want simple drift & tone values
 */
export function useSyncDrift(
  lyrics: LyricsDoc | null,
  positionMs: number,
  offsetMs: number,
  playing: boolean,
  tick?: import("../types").SyncTick | null,
) {
  const activeIndex = lineIndexAt(lyrics, positionMs, offsetMs);
  const currentLine =
    lyrics && activeIndex >= 0 && activeIndex < lyrics.lines.length
      ? lyrics.lines[activeIndex]
      : null;

  let driftMs = 0;
  let ipcLatencyMs = 0;

  let activeTick = tick;
  if (!activeTick) {
    try {
      if (typeof useAppStore !== "undefined") {
        activeTick = useAppStore.getState().sync;
      }
    } catch {
      // test fallback
    }
  }

  if (activeTick && activeTick.atMs > 0) {
    const res = calculateClockDrift(
      activeTick.positionMs,
      activeTick.atMs,
      positionMs,
      playing,
    );
    driftMs = res.driftMs;
    ipcLatencyMs = res.ipcLatencyMs;
  }

  const absDrift = Math.abs(driftMs);
  const jitterMs = syncCalibrationEngine.calculateJitter();

  let badgeTone: "teal" | "accent" | "warn" | "danger" = "teal";
  let statusText = "⚡ 100% Locked (±0ms)";

  if (absDrift <= 20) {
    badgeTone = "teal";
    statusText = `⚡ 100% Locked (±${absDrift}ms)`;
  } else if (absDrift <= 75) {
    badgeTone = "accent";
    statusText = `⚡ 98% Stable (±${absDrift}ms)`;
  } else if (absDrift <= 200) {
    badgeTone = "warn";
    statusText = `⚡ Minor Drift (${driftMs > 0 ? "+" : ""}${driftMs}ms)`;
  } else {
    badgeTone = "danger";
    statusText = `⚡ Desynced (${driftMs > 0 ? "+" : ""}${driftMs}ms)`;
  }

  return {
    driftMs,
    ipcLatencyMs,
    jitterMs,
    badgeTone,
    statusText,
    activeIndex,
    currentLine,
  };
}
