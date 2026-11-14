import { useEffect, useRef, useState, useCallback, type CSSProperties, type MouseEvent } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  EyeOff,
  GripHorizontal,
  Lock,
  Maximize2,
  Minimize2,
  MousePointer2,
  MousePointerBan,
  Pause,
  Play,
  Settings2,
  SkipBack,
  SkipForward,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useOverlayStore } from "./overlayStore";
import { LyricsCanvas } from "../components/lyrics/LyricsCanvas";
import { GlowingOrbsCanvas } from "../components/canvas/GlowingOrbsCanvas";
import { OrbsControlsPopover } from "./OrbsControlsPopover";
import { ipc } from "../services/ipc";
import { clamp, formatTime, cn } from "../lib/utils";
import { DEFAULT_ORB_SETTINGS } from "../defaults";

export function OverlayView() {
  const settings = useOverlayStore((state) => state.settings);
  const media = useOverlayStore((state) => state.media);
  const lyrics = useOverlayStore((state) => state.lyrics);
  const playing = useOverlayStore((state) => state.playing);
  const init = useOverlayStore((state) => state.init);
  const [position, setPosition] = useState(() => useOverlayStore.getState().basePosition);
  const [isHovered, setIsHovered] = useState(false);
  const [scrubbing, setScrubbing] = useState<number | null>(null);
  const [isSettling, setIsSettling] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showOrbsHUD, setShowOrbsHUD] = useState(false);
  const seekPendingRef = useRef<{ targetMs: number; requestedAt: number } | null>(null);
  const clockRef = useRef(useOverlayStore.getState().basePosition);
  const lastTrackKeyRef = useRef<string>("");
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef(0);
  const lastPaint = useRef(0);

  useEffect(() => {
    void init();
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
    document.body.style.overflow = "hidden";

    // Query initial fullscreen state
    getCurrentWindow()
      .isFullscreen()
      .then(setIsFullscreen)
      .catch(() => undefined);

    // Escape key listener to exit full-screen mode
    const handleKeyDown = async (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        try {
          const win = getCurrentWindow();
          const isFs = await win.isFullscreen().catch(() => false);
          if (isFs) {
            await win.setFullscreen(false);
            setIsFullscreen(false);
            setShowOrbsHUD(false);
          }
        } catch (err) {
          console.error("Failed to exit fullscreen via Escape:", err);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [init]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = settings.behavior.reduceMotion ? "true" : "false";
  }, [settings.behavior.reduceMotion]);

  useEffect(() => {
    lastPaint.current = 0;
    const loop = (now: number) => {
      const dt = lastPaint.current > 0 ? Math.min(100, Math.max(0, now - lastPaint.current)) : 16;
      if (now - lastPaint.current >= 16) {
        lastPaint.current = now;
        const state = useOverlayStore.getState();
        const duration = state.media.durationMs;
        const isPlaying = state.playing;
        const currentTrack = state.trackKey || `${state.media.title}-${state.media.artist}`;

        // 1. Detect track change: reset clock and locks
        if (currentTrack !== lastTrackKeyRef.current) {
          lastTrackKeyRef.current = currentTrack;
          seekPendingRef.current = null;
          setIsSettling(false);
          clockRef.current = state.basePosition;
          setPosition(state.basePosition);
          frameRef.current = requestAnimationFrame(loop);
          return;
        }

        // 2. Scrubbing lock state machine with seek settling
        if (seekPendingRef.current !== null) {
          const pending = seekPendingRef.current;
          const elapsed = now - pending.requestedAt;
          const rawBase = state.rawPosition ?? state.basePosition;
          // Settling exits when proximity match <= 250ms or 600ms timeout
          const proximityMatch = Math.abs(rawBase - pending.targetMs) <= 250;
          const timedOut = elapsed >= 600;

          if (proximityMatch || timedOut) {
            seekPendingRef.current = null;
            setIsSettling(false);
            clockRef.current = rawBase;
            setPosition(duration > 0 ? clamp(rawBase, 0, duration) : rawBase);
          } else {
            // While settling, advance smoothly from the seek target without snap-back
            const settled = pending.targetMs + (isPlaying ? elapsed : 0);
            const clampedSettled = duration > 0 ? clamp(settled, 0, duration) : settled;
            clockRef.current = clampedSettled;
            setPosition(clampedSettled);
            frameRef.current = requestAnimationFrame(loop);
            return;
          }
        }

        // 3. Normal playback target position (with IPC latency already compensated)
        const elapsedSinceTick = isPlaying ? Math.max(0, now - state.tickAt) : 0;
        let target = state.basePosition + elapsedSinceTick;
        if (duration > 0) target = clamp(target, 0, duration);

        if (!isPlaying) {
          clockRef.current = target;
          setPosition((curr) => (Math.abs(curr - target) >= 1 ? target : curr));
        } else {
          // Nominal advance based on elapsed frame time
          const nominal = clockRef.current + dt;
          const error = target - nominal;

          // Hard snap on large error (e.g. song skip, external seek > 400ms)
          if (Math.abs(error) > 400) {
            clockRef.current = target;
            setPosition(target);
          } else {
            // Phase-locked loop filter (smooth rate dilation, max 40ms/s)
            const maxSlewPerFrame = Math.max(0.2, (40 * dt) / 1000);
            const slewAdjustment = clamp(error * 0.08, -maxSlewPerFrame, maxSlewPerFrame);

            // Enforce monotonicity: never step backwards during forward playback
            const next = Math.max(clockRef.current, nominal + slewAdjustment);
            const value = duration > 0 ? clamp(next, 0, duration) : next;
            clockRef.current = value;
            setPosition((current) => (Math.abs(value - current) >= 1 ? value : current));
          }
        }
      }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const locked = settings.overlay.lockPosition;
  const clickThrough = settings.overlay.clickThrough;

  const drag = () => {
    if (locked) return;
    getCurrentWindow().startDragging().catch(() => undefined);
  };

  const resize = () => {
    if (locked) return;
    getCurrentWindow().startResizeDragging("SouthEast").catch(() => undefined);
  };

  const toggleLock = () => {
    ipc.overlayLocked(!locked).catch(() => undefined);
  };

  const toggleClickThrough = () => {
    ipc.overlayClickThrough(!clickThrough).catch(() => undefined);
  };

  const handlePointerEnter = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    if (scrubbing !== null || isSettling) return;
    hoverTimer.current = setTimeout(() => {
      setIsHovered(false);
    }, 280);
  };

  const handlePlayPause = (e: MouseEvent) => {
    e.stopPropagation();
    ipc.playPause().catch(() => undefined);
  };

  const handlePrevious = (e: MouseEvent) => {
    e.stopPropagation();
    ipc.previous().catch(() => undefined);
  };

  const handleNext = (e: MouseEvent) => {
    e.stopPropagation();
    ipc.next().catch(() => undefined);
  };

  const handleSeekCommit = useCallback(
    (targetMs: number) => {
      const dur = Math.max(1, useOverlayStore.getState().media.durationMs);
      const clampedTarget = clamp(targetMs, 0, dur);
      seekPendingRef.current = {
        targetMs: clampedTarget,
        requestedAt: performance.now(),
      };
      setIsSettling(true);
      setScrubbing(null);
      clockRef.current = clampedTarget;
      setPosition(clampedTarget);
      ipc.seek(Math.round(clampedTarget)).catch(() => undefined);
    },
    [],
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      const win = getCurrentWindow();
      const currentlyFs = await win.isFullscreen().catch(() => isFullscreen);
      const next = !currentlyFs;
      await win.setFullscreen(next);
      setIsFullscreen(next);
      if (!next) {
        setShowOrbsHUD(false);
      }
    } catch (err) {
      console.error("Fullscreen toggle failed:", err);
    }
  }, [isFullscreen]);

  const displayPosition =
    scrubbing !== null
      ? scrubbing
      : seekPendingRef.current !== null
        ? clockRef.current
        : position;
  const duration = Math.max(1, media.durationMs);
  const progressPercent = Math.min(100, Math.max(0, (displayPosition / duration) * 100));

  return (
    <div
      className="vl-overlay-root group relative h-screen w-screen overflow-hidden bg-transparent select-none"
      data-tauri-drag-region={(!locked && !isFullscreen) || undefined}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      {/* Background Glowing Orbs in Full-screen mode */}
      {isFullscreen && (settings.orbs?.enabled ?? true) && (
        <GlowingOrbsCanvas
          orbs={settings.orbs ?? DEFAULT_ORB_SETTINGS}
          playing={playing}
          lineProgress={0}
          className="absolute inset-0 z-0"
        />
      )}

      <LyricsCanvas
        settings={settings}
        lyrics={lyrics}
        media={media}
        positionMs={position}
        playing={playing}
        className="relative z-10 h-full w-full"
      />

      {/* Floating HUD button for live Orbs customization in Fullscreen */}
      {isFullscreen && !clickThrough && (
        <div className="no-drag fixed top-3 left-3 z-50">
          <button
            type="button"
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-xl shadow-lg transition-all",
              showOrbsHUD
                ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                : "border-white/15 bg-black/40 text-white/80 hover:bg-white/15 hover:text-white"
            )}
            onClick={() => setShowOrbsHUD((prev) => !prev)}
            title="Customize Glowing Orbs HUD"
          >
            <Sparkles size={13} className="text-indigo-400" />
            <span>Orbs HUD</span>
          </button>
          {showOrbsHUD && (
            <OrbsControlsPopover
              orbs={settings.orbs ?? DEFAULT_ORB_SETTINGS}
              onChange={(patch) => {
                const currentOrbs = settings.orbs ?? DEFAULT_ORB_SETTINGS;
                const updated = { ...currentOrbs, ...patch };
                ipc.updateSettings({ orbs: updated }).catch(() => undefined);
              }}
              onClose={() => setShowOrbsHUD(false)}
            />
          )}
        </div>
      )}

      {!locked && !isFullscreen && (
        <div
          className="vl-drag-grip"
          title="Drag to move"
          onPointerDown={(event) => {
            event.preventDefault();
            drag();
          }}
          onDoubleClick={() => ipc.overlayRecenter().catch(() => undefined)}
        >
          <GripHorizontal size={14} className="mx-auto -translate-y-2 text-white/40" />
        </div>
      )}

      {/* Top right overlay management buttons */}
      {!clickThrough && (
        <div className="vl-controls no-drag" data-tauri-drag-region="false">
          <button
            type="button"
            className="icon-btn h-7 w-7"
            title={isFullscreen ? "Exit full-screen (Esc)" : "Expand to full-screen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={12.5} /> : <Maximize2 size={12.5} />}
          </button>
          <button type="button" className="icon-btn h-7 w-7" title={locked ? "Unlock position" : "Lock position"} onClick={toggleLock}>
            {locked ? <Lock size={12.5} /> : <Unlock size={12.5} />}
          </button>
          <button type="button" className="icon-btn h-7 w-7" title="Enable click-through" onClick={toggleClickThrough}>
            <MousePointerBan size={12.5} />
          </button>
          <button type="button" className="icon-btn h-7 w-7" title="Open LiquidLyrics" onClick={() => ipc.showMain().catch(() => undefined)}>
            <Settings2 size={12.5} />
          </button>
          <button type="button" className="icon-btn h-7 w-7" title="Hide overlay" onClick={() => ipc.overlayHide().catch(() => undefined)}>
            <EyeOff size={12.5} />
          </button>
        </div>
      )}

      {/* Hoverable Media Playback Controls (Spotify & Windows SMTC) */}
      {!clickThrough && (
        <div
          className={cn(
            "no-drag fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#080912]/90 px-3.5 py-1.5 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] transition-all duration-200 select-none",
            isHovered || scrubbing !== null || isSettling
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-2 pointer-events-none"
          )}
          data-tauri-drag-region="false"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {/* Previous */}
          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            title="Previous track"
            onClick={handlePrevious}
          >
            <SkipBack size={13} />
          </button>

          {/* Play / Pause */}
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 hover:scale-105 active:scale-95 transition-all shadow-sm"
            title={playing ? "Pause" : "Play"}
            onClick={handlePlayPause}
          >
            {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="translate-x-[0.5px]" />}
          </button>

          {/* Next */}
          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            title="Next track"
            onClick={handleNext}
          >
            <SkipForward size={13} />
          </button>

          {/* Fullscreen Expand/Collapse */}
          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            title={isFullscreen ? "Exit full-screen (Esc)" : "Expand to full-screen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>

          {/* Scrubbing Bar & Time */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-white/70 tabular-nums">
              {formatTime(displayPosition)}
            </span>
            <input
              type="range"
              className="range h-1.5 w-24 sm:w-36 md:w-44 cursor-pointer appearance-none rounded-full bg-white/15 accent-[#8e9cff]"
              min={0}
              max={duration}
              step="any"
              value={Math.min(displayPosition, duration)}
              style={{ "--range-progress": `${progressPercent}%` } as CSSProperties}
              onPointerDown={() => setScrubbing(displayPosition)}
              onChange={(e) => setScrubbing(Number(e.target.value))}
              onPointerUp={(e) => {
                const val = Number((e.target as HTMLInputElement).value);
                handleSeekCommit(val);
              }}
              onPointerCancel={() => {
                if (scrubbing !== null) {
                  handleSeekCommit(scrubbing);
                }
              }}
              onKeyUp={(e) => {
                const val = Number((e.target as HTMLInputElement).value);
                handleSeekCommit(val);
              }}
            />
            <span className="text-[10px] font-mono text-white/40 tabular-nums">
              {formatTime(media.durationMs)}
            </span>
          </div>
        </div>
      )}

      {clickThrough && (
        <div className="pointer-events-none fixed bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[9px] text-white/45 backdrop-blur-md">
          <MousePointer2 size={10} />
          Click-through is on — use your overlay shortcut or the app to change it
        </div>
      )}

      {!locked && !isFullscreen && <div className="vl-resize" onPointerDown={(event) => { event.preventDefault(); resize(); }} />}
    </div>
  );
}
