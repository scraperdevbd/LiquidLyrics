import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Disc3,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Music4,
  Pause,
  Play,
  RefreshCw,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Timer,
  Wand2,
  Zap,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { useNavigate } from "../lib/useNavigate";
import { CoverArt } from "../components/CoverArt";
import { Badge, EmptyHint, Equalizer, SectionHeading, Slider } from "../components/ui";
import { lineIndexAt, plainLines } from "../lib/lyrics";
import { cn, formatSigned, formatTime } from "../lib/utils";
import { ipc } from "../services/ipc";
import { LyricEditorModal } from "../components/lyrics/LyricEditorModal";
import { SyncHealthBadge } from "../components/SyncHealthBadge";
import { NowPlayingCanvas } from "../components/canvas/NowPlayingCanvas";

export function NowPlayingPage() {
  const navigate = useNavigate();
  const settings = useAppStore((state) => state.settings);
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const status = useAppStore((state) => state.lyricsStatus);
  const overlay = useAppStore((state) => state.overlay);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const position = usePlaybackClock();
  const [scrubbing, setScrubbing] = useState<number | null>(null);
  const [showJumpPill, setShowJumpPill] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const userScrolling = useRef(false);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const displayPosition = scrubbing !== null ? scrubbing : position;
  const activeIndex = lineIndexAt(lyrics, displayPosition, settings.lyrics.offsetMs);
  const plain = plainLines(lyrics);

  const handleUserScroll = () => {
    userScrolling.current = true;
    setShowJumpPill(true);
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      userScrolling.current = false;
      setShowJumpPill(false);
    }, 4500);
  };

  const jumpToActive = () => {
    userScrolling.current = false;
    setShowJumpPill(false);
    if (activeIndex < 0) return;
    const container = listRef.current;
    const element = container?.querySelector<HTMLElement>(`[data-line="${activeIndex}"]`);
    if (!container || !element) return;
    const target = element.offsetTop - container.clientHeight / 2 + element.clientHeight / 2;
    container.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
  };

  useEffect(() => {
    if (activeIndex < 0 || userScrolling.current) return;
    const container = listRef.current;
    const element = container?.querySelector<HTMLElement>(`[data-line="${activeIndex}"]`);
    if (!container || !element) return;
    const target = element.offsetTop - container.clientHeight / 2 + element.clientHeight / 2;
    container.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
  }, [activeIndex]);

  const seek = (value: number) => {
    ipc.seek(Math.round(value)).catch(() => undefined);
  };

  const setOffset = (value: number) => {
    updateSettings({ lyrics: { offsetMs: Math.round(value) } });
  };

  const seekLine = (startMs: number) => {
    ipc.seek(Math.max(0, startMs + settings.lyrics.offsetMs)).catch(() => undefined);
  };

  return (
    <div className="relative min-h-full space-y-6">
      {/* Dynamic Chromatic Ambient Glow Engine */}
      <NowPlayingCanvas
        playing={media.playing}
        durationMs={media.durationMs}
        positionMs={displayPosition}
      />

      <div className="relative z-10 space-y-6">
        <SectionHeading
          eyebrow="Live session"
          title="Now Playing"
          subtitle="Synchronized in real time with your media player. Click any line to jump there."
          actions={
            <>
              <SyncHealthBadge />
              <button type="button" className="btn" onClick={() => ipc.refreshMedia().catch(() => undefined)}>
                <RefreshCw size={13} /> Refresh
              </button>
              <button
                type="button"
                className={cn("btn", overlay.visible && "btn-primary")}
                onClick={() => ipc.overlayToggle().catch(() => undefined)}
              >
                {overlay.visible ? <EyeOff size={14} /> : <Eye size={14} />}
                {overlay.visible ? "Hide overlay" : "Show overlay"}
              </button>
            </>
          }
        />

        <div className="grid grid-cols-12 gap-6">
          <section className="col-span-12 lg:col-span-5">
            {/* Apple-grade Translucent Glass Card */}
            <div className="panel relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#0b0d18]/65 p-6 shadow-[0_20px_56px_-18px_rgba(0,0,0,0.72)] backdrop-blur-2xl">

              {/* 3D Rotating Vinyl Record Sleeve Effect */}
              <div
                className="relative mx-auto flex items-center justify-center py-2"
                style={{ perspective: "1000px" }}
              >
                {/* Vinyl Record Disc */}
                <div
                  className={cn(
                    "absolute aspect-square w-[230px] rounded-full transition-all duration-700 ease-out",
                    media.playing
                      ? "translate-x-12 sm:translate-x-16 opacity-100 shadow-[0_15px_45px_rgba(0,0,0,0.85)]"
                      : "translate-x-2 opacity-50 scale-95 shadow-[0_10px_30px_rgba(0,0,0,0.6)]",
                  )}
                  style={{
                    background:
                      "radial-gradient(circle at center, #111 0%, #111 19%, #1f1f1f 20%, #0d0d0d 22%, #191919 25%, #0a0a0a 27%, #171717 31%, #0e0e0e 34%, #181818 39%, #0d0d0d 44%, #1a1a1a 50%, #0c0c0c 56%, #171717 64%, #0f0f0f 72%, #181818 80%, #0b0b0b 90%, #141414 96%, #050505 100%)",
                    animation: media.playing ? "spin 3.2s linear infinite" : "none",
                  }}
                >
                  {/* Vinyl groove sheen conic reflection */}
                  <div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      background:
                        "conic-gradient(from 45deg, transparent 0deg, rgba(255,255,255,0.13) 45deg, transparent 90deg, rgba(255,255,255,0.13) 225deg, transparent 270deg)",
                    }}
                  />
                  {/* Center Spindle & Label */}
                  <div className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/10 bg-gradient-to-tr from-[#6366f1] to-[#ec4899] shadow-inner overflow-hidden">
                    {media.artwork ? (
                      <img src={media.artwork} alt="" className="h-full w-full object-cover opacity-85" />
                    ) : (
                      <Disc3 size={24} className="text-white/80" />
                    )}
                    <div className="absolute h-3.5 w-3.5 rounded-full border border-black/40 bg-[#0a0a0a]" />
                  </div>
                </div>

                {/* Album Sleeve Cover Art */}
                <div className="relative z-10 transition-transform duration-500 ease-out hover:scale-[1.02]">
                  <CoverArt
                    artwork={media.artwork}
                    title={media.title}
                    artist={media.artist}
                    className="aspect-square w-full max-w-[260px] shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
                    rounded="rounded-[20px]"
                    glow
                  />
                </div>
              </div>

              <div className="mt-6 text-center">
                <div className="flex items-center justify-center gap-2">
                  {media.playing ? <Equalizer /> : <span className="status-dot" data-tone={media.title ? "warn" : undefined} />}
                  <span className="section-label">{media.playing ? "Playing" : media.title ? "Paused" : "Idle"}</span>
                </div>
                <h2 className="mt-3 text-[24px] font-[650] leading-tight tracking-[-0.02em] text-text">
                  {media.title || "Nothing playing"}
                </h2>
                <p className="mt-1 text-[13px] text-[#9ba1b5]">{media.artist || "Start a track in any media player"}</p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  {media.album && <span className="chip">{media.album}</span>}
                  {media.sourceLabel && <span className="chip">{media.sourceLabel}</span>}
                  {lyrics && <span className="chip">{lyrics.sourceLabel}</span>}
                  {lyrics?.imported && <span className="chip">Custom</span>}
                </div>
              </div>

              <div className="mt-6">
                <input
                  type="range"
                  className="range"
                  min={0}
                  max={Math.max(1, media.durationMs)}
                  step={500}
                  value={Math.min(displayPosition, Math.max(1, media.durationMs))}
                  style={
                    {
                      "--range-progress": `${Math.min(100, (displayPosition / Math.max(1, media.durationMs)) * 100)}%`,
                    } as CSSProperties
                  }
                  onPointerDown={() => setScrubbing(position)}
                  onChange={(event) => setScrubbing(Number(event.target.value))}
                  onPointerUp={(event) => {
                    const val = Number((event.target as HTMLInputElement).value);
                    seek(val);
                    setScrubbing(null);
                  }}
                />
                <div className="flex justify-between text-[10px] tabular text-[#5f6579]">
                  <span>{formatTime(displayPosition)}</span>
                  <span>{formatTime(media.durationMs)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-5">
                <button type="button" className="icon-btn h-10 w-10" title="Previous track" onClick={() => ipc.previous().catch(() => undefined)}>
                  <SkipBack size={19} />
                </button>
                <button
                  type="button"
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#0a0b12] shadow-[0_10px_30px_-8px_rgba(255,255,255,0.35)] transition hover:scale-[1.03] active:scale-[0.97]"
                  onClick={() => ipc.playPause().catch(() => undefined)}
                  title={media.playing ? "Pause" : "Play"}
                >
                  {media.playing ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" className="translate-x-[2px]" />}
                </button>
                <button type="button" className="icon-btn h-10 w-10" title="Next track" onClick={() => ipc.next().catch(() => undefined)}>
                  <SkipForward size={19} />
                </button>
              </div>
            </div>
          </section>

          <section className="col-span-12 lg:col-span-7">
            <div className="panel flex h-full min-h-[480px] flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0b0d18]/60 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-white/[0.055] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <FileText size={13.5} className="text-[#7c83a0]" />
                  <span className="section-label">Lyrics</span>
                  {lyrics?.synced ? <Badge tone="teal">Synchronized</Badge> : lyrics ? <Badge>Plain</Badge> : null}
                  {lyrics?.synced && <SyncHealthBadge compact showAutoCalibrate={false} />}
                </div>
                <div className="flex items-center gap-2">
                  {status.state === "searching" && (
                    <span className="flex items-center gap-1.5 text-[10px] text-[#ffcc86]">
                      <RefreshCw size={10} className="animate-spin" /> Searching
                    </span>
                  )}
                  <button type="button" className="btn btn-xs" onClick={() => setEditorOpen(true)}>
                    <Edit3 size={11} /> Edit lyrics
                  </button>
                  <button type="button" className="btn btn-xs" onClick={() => navigate("lyrics-studio")}>
                    <Search size={11} /> Find lyrics
                  </button>
                </div>
              </div>

              {/* Dynamic Lyric Spotlight Capsule */}
              {lyrics?.synced && activeIndex >= 0 && lyrics.lines[activeIndex] && (
                <div
                  onClick={jumpToActive}
                  role="button"
                  tabIndex={0}
                  className="mx-5 mb-1 mt-3.5 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#8e9cff]/30 bg-gradient-to-r from-[#8e9cff]/15 via-white/[0.04] to-[#c084fc]/15 px-4 py-2.5 shadow-[0_4px_20px_rgba(142,156,255,0.12)] backdrop-blur-xl transition hover:border-[#8e9cff]/50 hover:bg-white/[0.08]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8e9cff]/20 text-[#a5b4fc]">
                      <Sparkles size={12} className={media.playing ? "animate-pulse" : ""} />
                    </span>
                    <span className="truncate text-[13px] font-[600] tracking-[-0.01em] text-white">
                      {lyrics.lines[activeIndex].text}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5 text-[10px] font-mono text-[#c7cdff]">
                    {formatTime(lyrics.lines[activeIndex].startMs + settings.lyrics.offsetMs)}
                  </span>
                </div>
              )}

              {!lyrics ? (
                <div className="flex flex-1 items-center justify-center px-6">
                  <EmptyHint
                    icon={<Music4 size={20} />}
                    title="No lyrics loaded"
                    message={status.message || "Play something, then search LRCLIB or import your own LRC file."}
                    action={
                      <div className="flex items-center gap-2">
                        <button type="button" className="btn btn-primary" onClick={() => navigate("lyrics-studio")}>
                          <Search size={13} /> Open Lyrics Studio
                        </button>
                        <button type="button" className="btn" onClick={() => setEditorOpen(true)}>
                          <Edit3 size={13} /> Create lyrics
                        </button>
                      </div>
                    }
                  />
                </div>
              ) : lyrics.synced && lyrics.lines.length > 0 ? (
                <div className="relative flex-1 min-h-0 overflow-hidden">
                  <div
                    ref={listRef}
                    onWheel={handleUserScroll}
                  className="no-scrollbar h-full overflow-y-auto px-5 py-8"
                  style={{
                    WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 8%, #000 92%, transparent 100%)",
                    maskImage: "linear-gradient(180deg, transparent 0%, #000 8%, #000 92%, transparent 100%)",
                  }}
                >
                  <div className="space-y-1.5">
                    {lyrics.lines.map((line, index) => {
                      const active = index === activeIndex;
                      return (
                        <button
                          key={`${line.startMs}-${index}`}
                          type="button"
                          data-line={index}
                          onClick={() => seekLine(line.startMs)}
                          className={cn(
                            "group relative flex w-full items-baseline gap-3.5 rounded-xl px-3.5 py-2.5 text-left transition-all duration-300",
                            active
                              ? "bg-[#8e9cff]/[0.12] shadow-[0_4px_24px_rgba(142,156,255,0.08)]"
                              : "hover:bg-white/[0.04]",
                          )}
                        >
                          {active && (
                            <span className="absolute left-1 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-[#9aa6ff] shadow-[0_0_10px_rgba(154,166,255,0.9)]" />
                          )}
                          <span
                            className={cn(
                              "w-9 shrink-0 text-[9.5px] tabular font-medium transition-colors",
                              active ? "text-[#b0baff]" : "text-[#4e5468] group-hover:text-[#7c83a0]",
                            )}
                          >
                            {formatTime(line.startMs + settings.lyrics.offsetMs)}
                          </span>
                          <span
                            className={cn(
                              "leading-snug transition-all duration-200",
                              active
                                ? "text-[16px] font-[600] text-white tracking-[-0.01em]"
                                : "text-[14px] text-[#7d8399] group-hover:text-[#b9bfd2]",
                            )}
                          >
                            {line.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showJumpPill && activeIndex >= 0 && (
                  <button
                    type="button"
                    onClick={jumpToActive}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full border border-[#8e9cff]/35 bg-[#0b0c16]/95 px-3.5 py-1.5 text-[11px] font-[550] text-[#c7cdff] shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
                  >
                    <Disc3 size={13} className="animate-spin text-[#8e9cff]" />
                    Jump to current lyric
                  </button>
                )}
              </div>
            ) : (
              <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-8">
                {lyrics.instrumental ? (
                  <EmptyHint icon={<Music4 size={20} />} title="Instrumental" message="This track has no lyrics." />
                ) : (
                  <div
                    className="mx-auto max-w-[520px] space-y-2.5"
                    style={{ maskImage: "linear-gradient(180deg, #000 0%, #000 85%, transparent 100%)" }}
                  >
                    {plain.map((line, index) => (
                      <div key={index} className="text-[14px] leading-relaxed text-[#a4aabd]">
                        {line}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-white/[0.055] bg-black/10 px-5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[10.5px] text-[#656b80]">
                  <Timer size={12} />
                  <span>Offset</span>
                  <span className="tabular font-[550] text-[#c7cdff]">{formatSigned(settings.lyrics.offsetMs)}</span>
                </div>
                <div className="flex min-w-[140px] flex-1 items-center gap-2.5">
                  <span className="text-[9px] text-[#4e5468]">-2s</span>
                  <Slider
                    value={settings.lyrics.offsetMs}
                    min={-2000}
                    max={2000}
                    step={50}
                    onChange={setOffset}
                  />
                  <span className="text-[9px] text-[#4e5468]">+2s</span>
                </div>
                <div className="flex items-center gap-1">
                  {[-100, -50, 50, 100].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      className="btn btn-xs px-2 text-[10px] tabular"
                      onClick={() => setOffset(Math.max(-2000, Math.min(2000, settings.lyrics.offsetMs + delta)))}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn-xs"
                    disabled={settings.lyrics.offsetMs === 0}
                    onClick={() => setOffset(0)}
                  >
                    Reset
                  </button>
                </div>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[9.5px] text-[#555b70]">
                <Wand2 size={10} />
                Positive values reveal lyrics earlier. Click any line to jump there.
              </div>
            </div>
          </div>
        </section>
      </div>

      <LyricEditorModal open={editorOpen} onClose={() => setEditorOpen(false)} />
    </div>
  </div>
);
}
