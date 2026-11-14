import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Circle,
  CloudDownload,
  Disc3,
  Globe2,
  ListMusic,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Smartphone,
  Volume2,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { useNavigate } from "../lib/useNavigate";
import { CoverArt } from "../components/CoverArt";
import { Badge, SectionHeading, SettingRow, SliderRow, Switch } from "../components/ui";
import { ipc } from "../services/ipc";
import { cn, formatTime } from "../lib/utils";

const SUPPORTED = [
  { name: "Spotify", match: ["spotify"], note: "Desktop app or web player" },
  { name: "Apple Music", match: ["apple", "music"], note: "Apple Music desktop" },
  { name: "YouTube Music", match: ["youtube", "chrome", "edge", "firefox", "brave"], note: "Any modern browser" },
  { name: "TIDAL", match: ["tidal"], note: "Desktop and browser" },
  { name: "Deezer", match: ["deezer"], note: "Desktop and browser" },
  { name: "SoundCloud", match: ["soundcloud"], note: "Browser playback" },
  { name: "MusicBee", match: ["musicbee"], note: "Windows SMTC" },
  { name: "foobar2000", match: ["foobar"], note: "With SMTC component" },
  { name: "VLC", match: ["vlc"], note: "Windows media session" },
  { name: "Media Player", match: ["media player", "wmplayer"], note: "Windows built-in" },
];

export function AudioSourcesPage() {
  const navigate = useNavigate();
  const media = useAppStore((state) => state.media);
  const lyricsStatus = useAppStore((state) => state.lyricsStatus);
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const refreshLyrics = useAppStore((state) => state.refreshLyrics);
  const showToast = useAppStore((state) => state.showToast);
  const [busy, setBusy] = useState(false);
  const position = usePlaybackClock();

  const connected = media.title.trim().length > 0;
  const sourceText = `${media.sourceApp} ${media.sourceLabel}`.toLowerCase();
  const detected = SUPPORTED.filter((source) =>
    source.match.some((keyword) => sourceText.includes(keyword)),
  );

  const refresh = async () => {
    setBusy(true);
    try {
      await ipc.refreshMedia();
      showToast({ tone: "success", title: "Media session refreshed", message: "LiquidLyrics re-read the active Windows session." });
    } catch (error) {
      showToast({ tone: "error", title: "Refresh failed", message: String(error) });
    } finally {
      setBusy(false);
    }
  };

  const control = async (action: "play" | "next" | "previous") => {
    try {
      const handled =
        action === "play" ? await ipc.playPause() : action === "next" ? await ipc.next() : await ipc.previous();
      if (!handled) {
        showToast({
          tone: "info",
          title: "Player did not respond",
          message: "This media session does not expose playback controls.",
        });
      }
    } catch (error) {
      showToast({ tone: "error", title: "Playback control failed", message: String(error) });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Connections"
        title="Audio Sources"
        subtitle="LiquidLyrics listens to the Windows media session, so anything you play through system media controls is detected automatically."
        actions={
          <button type="button" className="btn btn-primary" onClick={refresh} disabled={busy}>
            <RefreshCw size={13} className={cn(busy && "animate-spin")} />
            {busy ? "Refreshing…" : "Refresh connection"}
          </button>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <section className="col-span-12 space-y-5 xl:col-span-7">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.055] px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="section-label">Active session</span>
                <Badge tone={connected ? "teal" : "warn"}>
                  {connected ? "Connected" : "Waiting for playback"}
                </Badge>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] text-[#656b80]">
                <Activity size={10.5} />
                {media.status || "idle"}
              </span>
            </div>

            <div className="p-5">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <CoverArt
                  artwork={media.artwork}
                  title={media.title}
                  artist={media.artist}
                  className="h-[104px] w-[104px] shrink-0"
                  rounded="rounded-[16px]"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-[23px] leading-tight text-text">
                    {media.title || "No media session"}
                  </div>
                  <div className="mt-1 truncate text-[12.5px] text-faint">
                    {media.artist || "Start playing in any supported player"}
                    {media.album ? ` · ${media.album}` : ""}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="badge">{media.sourceLabel || "Windows SMTC"}</span>
                    {media.sourceApp && <span className="badge">{media.sourceApp}</span>}
                    {detected[0] && <span className="badge">{detected[0].name}</span>}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="h-1 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-[#9aa6ff]"
                    style={{ width: `${Math.min(100, (position / Math.max(1, media.durationMs)) * 100)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] tabular text-[#656b80]">
                  <span>{formatTime(position)}</span>
                  <span>{formatTime(media.durationMs)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button type="button" className="icon-btn" onClick={() => control("previous")} disabled={!connected}>
                  <SkipBack size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-primary h-9 w-9 p-0"
                  onClick={() => control("play")}
                  disabled={!connected}
                >
                  {media.playing ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button type="button" className="icon-btn" onClick={() => control("next")} disabled={!connected}>
                  <SkipForward size={14} />
                </button>
                <div className="ml-2 flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-xs"
                    onClick={() => refreshLyrics(true).catch(() => undefined)}
                    disabled={!connected}
                  >
                    <CloudDownload size={11} /> Re-fetch lyrics
                  </button>
                  <button type="button" className="btn btn-xs" onClick={() => navigate("lyrics-studio")}>
                    <ListMusic size={11} /> Lyrics Studio
                  </button>
                </div>
              </div>

              {media.trackKey && (
                <div className="mt-4 truncate rounded-[8px] border border-white/[0.05] bg-white/[0.02] px-3 py-2 font-mono text-[9.5px] text-[#565c70]">
                  track key · {media.trackKey}
                </div>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Smartphone size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Supported players</span>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-faint">
              Detection uses Windows System Media Transport Controls. Your player must publish to the system media
              flyout — most modern apps do this by default.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SUPPORTED.map((source) => {
                const current = detected.some((item) => item.name === source.name);
                return (
                  <div
                    key={source.name}
                    className={cn(
                      "rounded-[10px] border px-3 py-2.5",
                      current
                        ? "border-[#63e2d0]/30 bg-[#63e2d0]/[0.06]"
                        : "border-white/[0.06] bg-white/[0.02]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-[540] text-[#c3c8d9]">{source.name}</span>
                      {current ? (
                        <CheckCircle2 size={11} className="shrink-0 text-[#8af0e1]" />
                      ) : (
                        <Circle size={8} className="shrink-0 text-[#3e4456]" />
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-[9px] text-[#565c70]">
                      {current ? "Detected now" : source.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="col-span-12 space-y-5 xl:col-span-5">
          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Globe2 size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Lyrics provider</span>
            </div>
            <div className="mt-3 flex items-start gap-3 rounded-[10px] border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] border border-white/[0.07] bg-white/[0.03]">
                <Disc3 size={15} className="text-[#9aa6ff]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-[550] text-text">LRCLIB</span>
                  <Badge tone="accent">Built-in</Badge>
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-[#656b80]">
                  Community-maintained synced and plain lyrics. Requests use exact and fuzzy title matching with your
                  track duration.
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-[10px] border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
              <span className="text-[11px] text-[#9aa1b2]">Last status</span>
              <span className="flex items-center gap-1.5 text-[10px] text-[#c3c8d9]">
                <span className="status-dot" data-tone={lyricsStatus.state === "synced" ? "live" : "warn"} />
                {lyricsStatus.state.replace("_", " ")}
              </span>
            </div>
            {lyricsStatus.message && (
              <p className="mt-2 text-[10px] leading-relaxed text-[#565c70]">{lyricsStatus.message}</p>
            )}
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Volume2 size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Automation</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Auto-fetch lyrics" hint="Look up new tracks as they start">
                <Switch
                  checked={settings.lyrics.autoFetch}
                  onChange={(value) => updateSettings({ lyrics: { autoFetch: value } })}
                />
              </SettingRow>
              <SettingRow title="Save listening history" hint="Remember recently detected tracks">
                <Switch
                  checked={settings.lyrics.saveHistory}
                  onChange={(value) => updateSettings({ lyrics: { saveHistory: value } })}
                />
              </SettingRow>
              <SettingRow title="Song change notifications">
                <Switch
                  checked={settings.notifications.songChanged && settings.notifications.enabled}
                  onChange={(value) =>
                    updateSettings({ notifications: { enabled: value, songChanged: value } })
                  }
                />
              </SettingRow>
              <SliderRow
                label="Lyrics cache lifetime"
                value={settings.lyrics.cacheDays}
                min={0}
                max={365}
                step={5}
                format={(value) => (value === 0 ? "Never expires" : `${value} days`)}
                onChange={(value) => updateSettings({ lyrics: { cacheDays: value } })}
              />
            </div>
          </div>

          <div className="panel p-5">
            <div className="text-[12.5px] font-[550] text-text">Not detecting your player?</div>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-[10.5px] leading-relaxed text-faint">
              <li>Start playback before opening LiquidLyrics, then use Refresh connection.</li>
              <li>Check the player appears in the Windows volume flyout media controls.</li>
              <li>For browsers, keep the tab audible and avoid muted background tabs.</li>
              <li>Some portable players need an SMTC plugin (for example foobar2000).</li>
            </ol>
            <button type="button" className="btn mt-3 w-full" onClick={() => navigate("settings")}>
              Open diagnostics
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
