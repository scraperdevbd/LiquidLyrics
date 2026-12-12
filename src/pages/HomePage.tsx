import { useMemo, type CSSProperties } from "react";
import { useNavigate } from "../lib/useNavigate";
import {
  ArrowUpRight,
  AudioLines,
  Clock3,
  Eye,
  EyeOff,
  Keyboard,
  Music4,
  Palette,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { CoverArt } from "../components/CoverArt";
import { OverlayPreview } from "../components/overlay/OverlayPreview";
import { Badge, Equalizer, SectionHeading, Select } from "../components/ui";
import { ANIMATION_PRESETS } from "../lib/animationPresets";
import { lineIndexAt, plainLines } from "../lib/lyrics";
import { cn, formatRelative, formatTime, greeting } from "../lib/utils";
import { ipc } from "../services/ipc";

export function HomePage() {
  const navigate = useNavigate();
  const settings = useAppStore((state) => state.settings);
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const status = useAppStore((state) => state.lyricsStatus);
  const overlay = useAppStore((state) => state.overlay);
  const themes = useAppStore((state) => state.themes);
  const history = useAppStore((state) => state.history);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const replaceSettings = useAppStore((state) => state.replaceSettings);
  const showToast = useAppStore((state) => state.showToast);
  const position = usePlaybackClock();

  const activeIndex = lineIndexAt(lyrics, position, settings.lyrics.offsetMs);
  const plain = plainLines(lyrics);
  const now = new Date();

  const lyricWindow = useMemo(() => {
    if (!lyrics || !lyrics.synced || lyrics.lines.length === 0) {
      return plain.slice(0, 3);
    }
    const start = Math.max(0, Math.min(activeIndex, lyrics.lines.length - 1));
    return [lyrics.lines[start - 1]?.text, lyrics.lines[start]?.text, lyrics.lines[start + 1]?.text].filter(
      (line): line is string => Boolean(line),
    );
  }, [lyrics, activeIndex, plain]);

  const seek = (value: number) => {
    ipc.seek(Math.round(value)).catch(() => undefined);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow={now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        title={`${settings.ui.homeGreeting || greeting()}, listener.`}
        subtitle="A quieter way to follow every word. LiquidLyrics listens to what you play and paints the lyrics over your desktop."
        actions={
          <button
            type="button"
            className={cn("btn", overlay.visible ? "btn-primary" : "")}
            onClick={() => ipc.overlayToggle().catch(() => undefined)}
          >
            {overlay.visible ? <Eye size={14} /> : <EyeOff size={14} />}
            {overlay.visible ? "Overlay live" : "Show overlay"}
          </button>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <section className="relative col-span-12 overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#0a0b12] p-0 xl:col-span-7">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -right-20 -top-24 h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,rgba(142,156,255,0.09),transparent_68%)]" />
          </div>

          <div className="relative flex h-full flex-col">
            <div className="flex items-center justify-between px-6 pt-5">
              <div className="flex items-center gap-2">
                <span className="status-dot" data-tone={media.playing ? "live" : media.title ? "warn" : undefined} />
                <span className="section-label">{media.playing ? "Now playing" : media.title ? "Paused" : "Idle"}</span>
              </div>
              <div className="flex items-center gap-2">
                {status.state === "synced" && <Badge tone="teal">Synced</Badge>}
                {status.state === "searching" && <Badge tone="warn">Searching</Badge>}
                {status.state === "not_found" && <Badge>No lyrics</Badge>}
                {media.sourceLabel && <span className="chip">{media.sourceLabel}</span>}
              </div>
            </div>

            <div className="flex flex-1 gap-6 px-6 pb-5 pt-5">
              <div className="relative shrink-0">
                <CoverArt
                  artwork={media.artwork}
                  title={media.title}
                  artist={media.artist}
                  className="h-[168px] w-[168px]"
                  rounded="rounded-[18px]"
                  glow
                />
                <div className="absolute -inset-3 -z-10 rounded-[26px] bg-[#8e9cff]/10 blur-2xl" />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="min-w-0">
                  <h2 className="truncate text-[24px] font-[640] leading-tight tracking-[-0.02em] text-text">
                    {media.title || "Nothing playing yet"}
                  </h2>
                  <div className="mt-1 truncate text-[13px] text-[#9ba1b5]">
                    {media.artist || "Open Spotify or another media player to begin"}
                  </div>
                  {media.album && <div className="mt-0.5 truncate text-[10.5px] text-[#5f6579]">{media.album}</div>}
                </div>

                <div className="mt-auto space-y-3 pt-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="icon-btn h-8 w-8"
                      title="Previous"
                      onClick={() => ipc.previous().catch(() => undefined)}
                    >
                      <SkipBack size={15} />
                    </button>
                    <button
                      type="button"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0a0b12] transition hover:scale-[1.04] active:scale-[0.98]"
                      title={media.playing ? "Pause" : "Play"}
                      onClick={() => ipc.playPause().catch(() => undefined)}
                    >
                      {media.playing ? (
                        <Pause size={16} fill="currentColor" />
                      ) : (
                        <Play size={16} fill="currentColor" className="translate-x-[1px]" />
                      )}
                    </button>
                    <button
                      type="button"
                      className="icon-btn h-8 w-8"
                      title="Next"
                      onClick={() => ipc.next().catch(() => undefined)}
                    >
                      <SkipForward size={15} />
                    </button>
                    <div className="ml-1 flex-1">
                      <input
                        type="range"
                        className="range"
                        min={0}
                        max={Math.max(1, media.durationMs)}
                        step={1000}
                        value={Math.min(position, Math.max(1, media.durationMs))}
                        style={
                          {
                            "--range-progress": `${Math.min(100, (position / Math.max(1, media.durationMs)) * 100)}%`,
                          } as CSSProperties
                        }
                        onChange={(event) => seek(Number(event.target.value))}
                      />
                      <div className="flex justify-between text-[9px] tabular text-[#5f6579]">
                        <span>{formatTime(position)}</span>
                        <span>{formatTime(media.durationMs)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[11px] border border-white/[0.055] bg-black/20 px-3.5 py-3">
                    {lyricWindow.length > 0 ? (
                      <div className="space-y-1">
                        {lyricWindow.map((line, index) => {
                          const isActive = lyrics?.synced && lyricWindow.length === 3 ? index === 1 : index === 0;
                          return (
                            <div
                              key={`${line}-${index}`}
                              className={cn(
                                "truncate text-[12px] transition-colors",
                                isActive ? "font-[520] text-[#e7eaff]" : "text-[#5d6377]",
                              )}
                            >
                              {line}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-[11px] text-[#5f6579]">
                        <Wand2 size={12} />
                        {status.message || "Lyrics will appear here once a track is playing"}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="col-span-12 space-y-5 xl:col-span-5">
          <div className="panel p-0">
            <div className="flex items-center justify-between px-5 pb-1 pt-4">
              <div>
                <div className="section-label">Overlay</div>
                <div className="mt-1 text-[13px] font-[550] text-[#dde1ee]">
                  {overlay.visible ? "Live on your desktop" : "Ready when you are"}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => navigate("overlay-editor")}
              >
                Edit <ArrowUpRight size={12} />
              </button>
            </div>
            <div className="px-3 pb-3 pt-2">
              <OverlayPreview
                settings={settings}
                lyrics={lyrics}
                media={media}
                positionMs={position}
                playing={media.playing}
                className="h-[172px] w-full"
                radius={15}
              />
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.055] px-5 py-3">
              <div className="flex items-center gap-2 text-[10px] text-[#6d738a]">
                <span className="status-dot" data-tone={overlay.visible ? "live" : undefined} />
                {overlay.clickThrough ? "Click-through" : overlay.locked ? "Position locked" : "Interactive"}
              </div>
              <button
                type="button"
                className="btn btn-xs"
                onClick={() => ipc.overlayToggle().catch(() => undefined)}
              >
                {overlay.visible ? <EyeOff size={12} /> : <Eye size={12} />}
                {overlay.visible ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Music4, title: "Lyrics Studio", hint: "Search & refine", page: "lyrics-studio" as const },
              { icon: Palette, title: "Themes", hint: "Change the mood", page: "themes" as const },
              { icon: Sparkles, title: "Animation", hint: "Tune the motion", page: "animation-studio" as const },
              { icon: Keyboard, title: "Shortcuts", hint: "Play without looking", page: "shortcuts" as const },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => navigate(item.page)}
                className="panel hover-lift group flex items-center gap-3 p-3.5 text-left"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-white/[0.07] bg-white/[0.035] text-[#9299b0] transition-colors group-hover:text-[#bcc4ff]">
                  <item.icon size={16} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11.5px] font-[550] text-[#d6daea]">{item.title}</span>
                  <span className="block truncate text-[9.5px] text-[#656b80]">{item.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="panel p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <div className="mb-1.5 text-[10px] font-[550] uppercase tracking-[0.14em] text-[#666c81]">Quick Theme</div>
            <Select
              value={settings.themeId}
              onChange={(id) => {
                ipc
                  .applyTheme(id)
                  .then((next) => {
                    replaceSettings(next);
                    const t = themes.find((item) => item.id === id);
                    if (t) showToast({ tone: "success", title: "Theme applied", message: t.name });
                  })
                  .catch(() => undefined);
              }}
              options={themes.map((t) => ({ value: t.id, label: t.name, group: t.builtin ? "Built-in" : "Custom" }))}
            />
          </div>
          <div>
            <div className="mb-1.5 text-[10px] font-[550] uppercase tracking-[0.14em] text-[#666c81]">Lyric Motion</div>
            <Select
              value={settings.style.animation.preset}
              onChange={(preset) => {
                const match = ANIMATION_PRESETS.find((p) => p.value === preset);
                if (!match) return;
                updateSettings({
                  style: {
                    animation: {
                      preset: match.value,
                      durationMs: match.durationMs,
                      easing: match.easing,
                      scaleIntensity: match.scaleIntensity,
                      blurIntensity: match.blurIntensity,
                      fadeIntensity: match.fadeIntensity,
                    },
                  },
                });
              }}
              options={ANIMATION_PRESETS.filter((p) => p.value !== "custom").map((p) => ({
                value: p.value,
                label: p.label,
                group: p.category.charAt(0).toUpperCase() + p.category.slice(1),
              }))}
            />
          </div>
          <div>
            <div className="mb-1.5 text-[10px] font-[550] uppercase tracking-[0.14em] text-[#666c81]">Ambient Effect</div>
            <Select
              value={settings.style.background.effect ?? "none"}
              onChange={(effect) => updateSettings({ style: { background: { effect } } })}
              options={[
                { value: "none", label: "None — Clean & Pure" },
                { value: "aura", label: "Album Aura — Dual Glow" },
                { value: "aurora-wave", label: "Aurora Ribbon — Silk Wave" },
                { value: "starfield", label: "Starfield Drift — Deep Space" },
                { value: "spectrum", label: "Audio Spectrum — Reactive Bars" },
                { value: "film-grain", label: "Analog Grain — Editorial" },
                { value: "scanlines", label: "CRT Scanlines — Retro" },
                { value: "spotlight", label: "Stage Spotlight — Focus" },
              ]}
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-12 gap-5">
        <section className="panel col-span-12 p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock3 size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Recently played</span>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => ipc.clearHistory().catch(() => undefined)}
              >
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="flex items-center gap-3 py-8 text-[11.5px] text-[#5f6579]">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.06] bg-white/[0.025]">
                <AudioLines size={15} />
              </div>
              Tracks you play will collect here.
            </div>
          ) : (
            <div className="mt-2 divide-y divide-white/[0.045]">
              {history.slice(0, 5).map((entry) => (
                <div key={entry.trackKey} className="flex items-center gap-3 py-2.5">
                  <CoverArt
                    artwork={entry.artwork}
                    title={entry.title}
                    artist={entry.artist}
                    className="h-9 w-9"
                    rounded="rounded-[8px]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11.5px] font-[520] text-[#d6daea]">{entry.title}</div>
                    <div className="truncate text-[10px] text-[#656b80]">{entry.artist || "Unknown artist"}</div>
                  </div>
                  <span className="text-[9.5px] text-[#565c70]">{formatRelative(entry.playedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel col-span-12 p-5 lg:col-span-5">
          <div className="section-label">Engine status</div>
          <div className="mt-4 space-y-3.5">
            <EngineRow
              label="Media session"
              value={media.sourceLabel || (media.title ? "Detected" : "Waiting")}
              live={Boolean(media.title)}
            />
            <EngineRow
              label="Lyrics source"
              value={lyrics?.sourceLabel || status.message || "No track loaded"}
              live={Boolean(lyrics)}
            />
            <EngineRow
              label="Synchronization"
              value={
                lyrics?.synced
                  ? `${settings.lyrics.offsetMs >= 0 ? "+" : ""}${settings.lyrics.offsetMs} ms offset`
                  : lyrics
                    ? "Plain lyrics"
                    : "Standby"
              }
              live={Boolean(lyrics?.synced)}
            />
            <EngineRow label="Overlay" value={overlay.visible ? `${overlay.width} × ${overlay.height}` : "Hidden"} live={overlay.visible} />
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-[10px] border border-white/[0.055] bg-white/[0.02] px-3 py-2.5">
            {media.playing ? <Equalizer /> : <span className="status-dot" />}
            <span className="text-[10px] text-[#7d8399]">
              {media.playing ? "Lyrics are following the beat" : "Play a track to bring the overlay to life"}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

function EngineRow({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-[10.5px] text-[#656b80]">{label}</span>
      <span className="flex min-w-0 items-center gap-1.5 text-right">
        <span className="truncate text-[10.5px] font-[500] text-[#aeb4c9]">{value}</span>
        <span className="status-dot shrink-0" data-tone={live ? "live" : undefined} />
      </span>
    </div>
  );
}
