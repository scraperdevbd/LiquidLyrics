import { useEffect, useRef, useState, type CSSProperties } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";
import {
  Check,
  Clock,
  CloudDownload,
  Code2,
  Download,
  Edit3,
  FileText,
  Import,
  ListOrdered,
  Loader2,
  Maximize2,
  Minus,
  Play,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { Badge, EmptyHint, SectionHeading, Segmented, Switch } from "../components/ui";
import {
  EditableLyricLine,
  linesToLrc,
  parseLrcToLines,
  timestamp,
  toLrc,
} from "../lib/lyrics";
import { cn, formatSigned, formatTime } from "../lib/utils";
import { ipc } from "../services/ipc";
import type { LyricSearchResult } from "../types";
import { LyricEditorModal } from "../components/lyrics/LyricEditorModal";
import { LyricsStudioCanvas } from "../components/canvas/LyricsStudioCanvas";

export function LyricsStudioPage() {
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const status = useAppStore((state) => state.lyricsStatus);
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const refreshLyrics = useAppStore((state) => state.refreshLyrics);
  const showToast = useAppStore((state) => state.showToast);
  const position = usePlaybackClock();

  const [query, setQuery] = useState(() =>
    [media.title, media.artist].filter(Boolean).join(" "),
  );
  const [results, setResults] = useState<LyricSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const [saveAsCustom, setSaveAsCustom] = useState(false);
  const [editor, setEditor] = useState("");
  const [inlineMode, setInlineMode] = useState<"lines" | "raw">("lines");
  const [lines, setLines] = useState<EditableLyricLine[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searched, setSearched] = useState(false);
  const loadedKey = useRef<string | null>(null);

  useEffect(() => {
    setQuery([media.title, media.artist].filter(Boolean).join(" "));
  }, [media.title, media.artist]);

  useEffect(() => {
    if (lyrics && lyrics.trackKey !== loadedKey.current) {
      loadedKey.current = lyrics.trackKey;
      const lrcStr = toLrc(lyrics);
      setEditor(lrcStr);
      const parsed = parseLrcToLines(lrcStr);
      setLines(parsed);
    }
  }, [lyrics]);

  const handleInlineModeChange = (newMode: "lines" | "raw") => {
    if (newMode === inlineMode) return;
    if (newMode === "raw") {
      const compiled = linesToLrc(lines, {
        title: lyrics?.title || media.title,
        artist: lyrics?.artist || media.artist,
        album: lyrics?.album || media.album,
      });
      setEditor(compiled);
    } else {
      const parsed = parseLrcToLines(editor);
      if (parsed.length > 0) setLines(parsed);
    }
    setInlineMode(newMode);
  };

  const updateLineText = (id: string, text: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, text } : l)));
  };

  const adjustLineTime = (id: string, deltaMs: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, startMs: Math.max(0, l.startMs + deltaMs) } : l,
      ),
    );
  };

  const stampLineCurrent = (id: string) => {
    const cur = Math.max(0, Math.round(position));
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, startMs: cur } : l)));
  };

  const addLineAtCurrent = (afterId?: string) => {
    const cur = Math.max(0, Math.round(position));
    const newLine: EditableLyricLine = {
      id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      startMs: cur,
      text: "",
    };
    if (!afterId) {
      setLines((prev) => [...prev, newLine].sort((a, b) => a.startMs - b.startMs));
    } else {
      setLines((prev) => {
        const idx = prev.findIndex((l) => l.id === afterId);
        if (idx === -1) return [...prev, newLine];
        const next = [...prev];
        next.splice(idx + 1, 0, newLine);
        return next;
      });
    }
  };

  const removeLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const seekLineAudio = (ms: number) => {
    ipc.seek(Math.max(0, ms)).catch(() => undefined);
  };

  const search = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setSearched(true);
    try {
      const found = await ipc.searchLyrics(query.trim());
      setResults(found);
      if (found.length === 0) {
        showToast({ tone: "info", title: "No matches", message: "Try a shorter title and artist combination." });
      }
    } catch (error) {
      showToast({ tone: "error", title: "Search failed", message: String(error) });
    } finally {
      setSearching(false);
    }
  };

  const apply = async (result: LyricSearchResult) => {
    setApplyingId(result.id);
    try {
      await ipc.applySearchResult(result.id, saveAsCustom);
      await refreshLyrics(false);
      setEditor("");
      showToast({
        tone: "success",
        title: saveAsCustom ? "Custom lyrics saved" : "Lyrics applied",
        message: `${result.title} — ${result.artist}`,
      });
    } catch (error) {
      showToast({ tone: "error", title: "Could not apply lyrics", message: String(error) });
    } finally {
      setApplyingId(null);
    }
  };

  const saveCustom = async () => {
    const finalContent =
      inlineMode === "lines"
        ? linesToLrc(lines, {
            title: lyrics?.title || media.title,
            artist: lyrics?.artist || media.artist,
            album: lyrics?.album || media.album,
          })
        : editor.trim();

    if (!finalContent) {
      showToast({ tone: "info", title: "Empty lyrics", message: "Write or paste lyrics first." });
      return;
    }

    setSaving(true);
    try {
      await ipc.saveCustomLyrics(finalContent);
      await refreshLyrics(false);
      showToast({
        tone: "success",
        title: "Lyrics Saved & Applied Live",
        message: "LiquidLyrics is now displaying these lyrics in the overlay and player.",
      });
    } catch (error) {
      showToast({ tone: "error", title: "Could not save lyrics", message: String(error) });
    } finally {
      setSaving(false);
    }
  };

  const importFile = async () => {
    try {
      const path = await open({
        multiple: false,
        directory: false,
        filters: [{ name: "Lyrics", extensions: ["lrc", "txt"] }],
      });
      if (!path || Array.isArray(path)) return;
      await ipc.importLyricsFile(path);
      await refreshLyrics(false);
      showToast({ tone: "success", title: "Lyrics imported" });
    } catch (error) {
      showToast({ tone: "error", title: "Import failed", message: String(error) });
    }
  };

  const exportFile = async () => {
    const content = editor.trim() || toLrc(lyrics);
    if (!content) {
      showToast({ tone: "info", title: "Nothing to export", message: "Load or paste lyrics first." });
      return;
    }
    try {
      const defaultPath = `${(lyrics?.title || media.title || "liquidlyrics-lyrics").replace(/[<>:"/\\|?*]/g, "")}.lrc`;
      const path = await save({
        defaultPath,
        filters: [{ name: "LRC lyrics", extensions: ["lrc"] }],
      });
      if (!path) return;
      await ipc.exportLrc(path, content);
      showToast({ tone: "success", title: "Lyrics exported", message: path });
    } catch (error) {
      showToast({ tone: "error", title: "Export failed", message: String(error) });
    }
  };

  const deleteCustom = async () => {
    try {
      await ipc.deleteCustomLyrics();
      await refreshLyrics(false);
      setEditor("");
      showToast({ tone: "success", title: "Custom lyrics removed" });
    } catch (error) {
      showToast({ tone: "error", title: "Could not remove custom lyrics", message: String(error) });
    }
  };

  const setOffset = (value: number) => {
    updateSettings({ lyrics: { offsetMs: Math.round(value) } });
  };

  const activeOffset = settings.lyrics.offsetMs;
  const searchingLabel = status.state === "searching" && !searching;

  return (
    <div className="relative min-h-full space-y-6">
      {/* Harmonic Wave & Frequency Stardust Canvas Background */}
      <LyricsStudioCanvas playing={media.playing} />

      <div className="relative z-10 space-y-6">
        <SectionHeading
          eyebrow="Lyrics Toolkit"
          title="Lyrics Studio"
          subtitle="Search LRCLIB by title or paste your own synchronized LRC. Custom lyrics always win over automatic results."
          actions={
            <>
              <button type="button" className="btn" onClick={importFile}>
                <Upload size={13} /> Import
              </button>
              <button type="button" className="btn" onClick={exportFile}>
                <Download size={13} /> Export
              </button>
            </>
          }
        />

        {/* DAW-Style Audio Waveform Console & Scrubber */}
        <div className="panel relative overflow-hidden rounded-[24px] border border-indigo-500/20 bg-[#080915]/75 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                <Sparkles size={16} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[14px] font-[650] tracking-[-0.01em] text-white">DAW Sync Console</h3>
                  <Badge tone={media.playing ? "teal" : undefined}>{media.playing ? "Live Clock" : "Paused"}</Badge>
                </div>
                <p className="text-[11px] text-[#7d8399]">
                  {media.title ? `${media.title} — ${media.artist}` : "Connect media player to synchronize timestamps"}
                </p>
              </div>
            </div>

            {/* Tactile ±100ms Timecode Nudge Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 font-mono text-[10px] text-[#6c7287]">Global Offset:</span>
              <button
                type="button"
                className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#cbd5e1] shadow-sm transition hover:bg-white/[0.08] active:scale-95"
                onClick={() => setOffset(activeOffset - 100)}
                title="Nudge -100ms"
              >
                <Minus size={11} className="text-indigo-400" />
                <span>-100ms</span>
              </button>
              <span className="rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 font-mono text-[11px] tabular text-indigo-200">
                {formatSigned(activeOffset)}
              </span>
              <button
                type="button"
                className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#cbd5e1] shadow-sm transition hover:bg-white/[0.08] active:scale-95"
                onClick={() => setOffset(activeOffset + 100)}
                title="Nudge +100ms"
              >
                <Plus size={11} className="text-indigo-400" />
                <span>+100ms</span>
              </button>
              {activeOffset !== 0 && (
                <button
                  type="button"
                  className="btn btn-xs ml-1"
                  onClick={() => setOffset(0)}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Audio Waveform Scrubber Stage */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] tabular text-[#7d8399]">
              <span className="font-semibold text-indigo-300">{formatTime(position)}</span>
              <span className="text-[10px] text-[#555a6e]">Click waveform bars to seek playhead</span>
              <span>{formatTime(media.durationMs)}</span>
            </div>

            <div
              className="group relative flex h-14 w-full cursor-pointer items-center justify-between gap-[2px] rounded-2xl border border-white/[0.06] bg-[#04050b] px-3 transition-colors hover:border-indigo-500/30"
              onClick={(e) => {
                if (media.durationMs <= 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                seekLineAudio(Math.round(ratio * media.durationMs));
              }}
            >
              {/* 64 Simulated Harmonic Audio Waveform Bars */}
              {Array.from({ length: 64 }).map((_, barIdx) => {
                const barFraction = barIdx / 64;
                const currentFraction = media.durationMs > 0 ? position / media.durationMs : 0;
                const isPast = barFraction <= currentFraction;
                const envelope = Math.sin(barFraction * Math.PI) * 0.7 + 0.3;
                const pseudoRand = ((barIdx * 17 + 23) % 43) / 43;
                const barHeightPct = Math.max(15, Math.min(100, (envelope * 0.6 + pseudoRand * 0.4) * 100));

                return (
                  <div
                    key={barIdx}
                    className={cn(
                      "w-full rounded-full transition-all duration-150",
                      isPast
                        ? "bg-gradient-to-t from-indigo-500 to-cyan-400 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                        : "bg-white/[0.12] group-hover:bg-white/[0.18]",
                    )}
                    style={{ height: `${barHeightPct}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>

      <div className="grid grid-cols-12 gap-5">
        <section className="col-span-12 overflow-hidden rounded-[20px] border border-white/[0.065] bg-white/[0.024] xl:col-span-7">
          <div className="flex flex-col gap-3 border-b border-white/[0.055] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Search LRCLIB</span>
              </div>
              <label className="flex items-center gap-2 text-[10px] text-[#7d8399]">
                Save as custom
                <Switch checked={saveAsCustom} onChange={setSaveAsCustom} />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                className="field"
                value={query}
                placeholder="Song title — artist"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void search();
                }}
              />
              <button type="button" className="btn btn-primary shrink-0" disabled={searching || !query.trim()} onClick={search}>
                {searching ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
                Search
              </button>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-[#5f6579]">
              <CloudDownload size={11} />
              Free community lyrics from lrclib.net. Synced results usually match the exact track duration.
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {searching ? (
              <div className="space-y-2 p-4">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="h-[58px] rounded-xl shimmer opacity-60" />
                ))}
              </div>
            ) : results.length === 0 ? (
              <EmptyHint
                icon={<Search size={19} />}
                title={searched ? "No results" : "Search for a track"}
                message={
                  searched
                    ? "Try removing extra track details or search by the artist alone."
                    : "Use the title above, or paste a custom LRC below."
                }
              />
            ) : (
              <div className="divide-y divide-white/[0.045]">
                {results.map((result) => (
                  <div key={result.id} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.025]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-[#838aa2]">
                      <FileText size={15} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[12px] font-[540] text-[#e0e4f0]">{result.title}</span>
                        {result.hasSynced && <Badge tone="teal">Synced</Badge>}
                        {!result.hasSynced && result.hasPlain && <Badge>Plain</Badge>}
                        {result.instrumental && <Badge>Instrumental</Badge>}
                      </div>
                      <div className="truncate text-[10px] text-[#6c7287]">
                        {result.artist}
                        {result.album ? ` · ${result.album}` : ""} · {formatTime(result.durationMs)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-xs shrink-0"
                      disabled={applyingId !== null || (!result.hasSynced && !result.hasPlain)}
                      onClick={() => void apply(result)}
                    >
                      {applyingId === result.id ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
                      Apply
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="col-span-12 space-y-5 xl:col-span-5">
          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <span className="section-label">Loaded lyrics</span>
              {lyrics?.synced ? <Badge tone="teal">Synced</Badge> : lyrics ? <Badge>Plain</Badge> : <Badge>None</Badge>}
            </div>
            {lyrics ? (
              <>
                <div className="mt-3 text-[14px] font-[560] leading-snug text-[#e7eaf6]">{lyrics.title}</div>
                <div className="text-[11px] text-[#7d8399]">{lyrics.artist || "Unknown artist"}</div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Stat label="Source" value={lyrics.sourceLabel} />
                  <Stat label="Lines" value={String(lyrics.lines.length || 0)} />
                  <Stat label="Format" value={lyrics.synced ? "Timed LRC" : "Plain text"} />
                  <Stat label="Custom" value={lyrics.imported ? "Yes" : "No"} />
                </div>
                <div className="mt-3.5 flex gap-2">
                  <button
                    type="button"
                    className="btn btn-xs flex-1 gap-1.5"
                    onClick={() => setModalOpen(true)}
                  >
                    <Edit3 size={11} /> Open Full Lyric Editor
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs gap-1.5"
                    onClick={() => {
                      const lrcStr = toLrc(lyrics);
                      setEditor(lrcStr);
                      setLines(parseLrcToLines(lrcStr));
                      showToast({ tone: "info", title: "Lyrics Loaded in Studio" });
                    }}
                  >
                    <Import size={11} /> Load Below
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-white/[0.055] bg-white/[0.02] p-3 text-[11px] text-[#6d738a]">
                {searchingLabel ? <Loader2 size={13} className="animate-spin" /> : <Wand2 size={13} />}
                {status.message || "No lyrics loaded for the current track."}
              </div>
            )}

            <div className="mt-4 border-t border-white/[0.055] pt-3">
              <div className="mb-1.5 flex items-center justify-between text-[10px]">
                <span className="text-[#7d8399]">Timing offset</span>
                <span className="tabular text-[#aeb4c9]">{formatSigned(activeOffset)}</span>
              </div>
              <input
                type="range"
                className="range"
                min={-2000}
                max={2000}
                step={50}
                value={activeOffset}
                style={{ "--range-progress": `${((activeOffset + 2000) / 4000) * 100}%` } as CSSProperties}
                onChange={(event) => setOffset(Number(event.target.value))}
              />
              <div className="mt-1 flex justify-between text-[9px] text-[#4e5468]">
                <span>Later</span>
                <span>Earlier</span>
              </div>
            </div>

            {lyrics?.imported && (
              <button type="button" className="btn btn-danger btn-xs mt-4 w-full" onClick={deleteCustom}>
                <Trash2 size={11} /> Remove custom lyrics
              </button>
            )}
          </div>

          <div className="panel p-4">
            <div className="flex items-center justify-between">
              <span className="section-label">Current playback</span>
              <span className="tabular text-[10px] text-[#7d8399]">
                {formatTime(position)} / {formatTime(media.durationMs)}
              </span>
            </div>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-[#9aa6ff]"
                style={{ width: `${Math.min(100, (position / Math.max(1, media.durationMs)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 truncate text-[10px] text-[#5f6579]">
              {media.title ? `${media.title} — ${media.artist}` : "Nothing playing"}
            </div>
          </div>
        </section>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <FileText size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Lyric Text Studio</span>
            </div>
            <Segmented
              value={inlineMode}
              onChange={handleInlineModeChange}
              options={[
                { value: "lines", label: "Line-by-Line", icon: <ListOrdered size={12} /> },
                { value: "raw", label: "Raw LRC", icon: <Code2 size={12} /> },
              ]}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-xs gap-1.5"
              onClick={() => setModalOpen(true)}
              title="Open full interactive editor modal"
            >
              <Maximize2 size={11} /> Full Editor
            </button>
            <button
              type="button"
              className="btn btn-xs"
              onClick={() => {
                const lrcStr = toLrc(lyrics);
                setEditor(lrcStr);
                setLines(parseLrcToLines(lrcStr));
              }}
              disabled={!lyrics}
            >
              <Import size={11} /> Load current
            </button>
            <button
              type="button"
              className="btn btn-xs"
              onClick={() => {
                setEditor("");
                setLines([]);
              }}
              disabled={!editor && lines.length === 0}
            >
              Clear
            </button>
            <button
              type="button"
              className="btn btn-xs"
              onClick={exportFile}
              disabled={!editor.trim() && lines.length === 0 && !lyrics}
            >
              <Download size={11} /> Export
            </button>
            <button
              type="button"
              className="btn btn-primary btn-xs gap-1.5 shadow-[0_2px_12px_rgba(154,166,255,0.25)]"
              onClick={saveCustom}
              disabled={(!editor.trim() && lines.length === 0) || saving}
            >
              {saving ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
              Save & Apply Live
            </button>
          </div>
        </div>

        {inlineMode === "lines" ? (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between text-[11px] text-[#7d8399] pb-2 border-b border-white/[0.05]">
              <div className="flex items-center gap-2">
                <Clock size={12} className="text-[#9aa6ff]" />
                <span>Audio Playhead:</span>
                <span className="tabular font-mono text-white font-medium bg-white/[0.06] px-1.5 py-0.5 rounded">
                  {formatTime(position)}
                </span>
                <span className="text-[#555a6e]">·</span>
                <span>{lines.length} lines</span>
              </div>
              <button
                type="button"
                className="btn btn-xs btn-primary gap-1"
                onClick={() => addLineAtCurrent()}
              >
                <Plus size={11} /> Add Line at Playhead
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1.5 scroll-smooth">
              {lines.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-[#7d8399]">
                  <p className="text-[12px] text-white">No lyrics loaded in editor</p>
                  <p className="text-[11px] text-[#555a6e] mt-0.5">Click "Load current" above or start adding lines directly.</p>
                  <button
                    type="button"
                    className="btn btn-xs mt-3 gap-1"
                    onClick={() => addLineAtCurrent()}
                  >
                    <Plus size={11} /> Add first line
                  </button>
                </div>
              ) : (
                lines.map((line, idx) => {
                  const isActive =
                    position >= line.startMs &&
                    (idx === lines.length - 1 || position < lines[idx + 1].startMs);
                  return (
                    <div
                      key={line.id}
                      className={cn(
                        "group flex items-center gap-2 rounded-xl border px-3 py-1.5 transition-all",
                        isActive
                          ? "bg-[#9aa6ff]/[0.1] border-[#9aa6ff]/30 shadow-[0_2px_12px_rgba(154,166,255,0.06)]"
                          : "bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.035]",
                      )}
                    >
                      <span className="w-6 text-[10px] tabular font-medium text-[#5b6074]">
                        #{idx + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() => seekLineAudio(line.startMs)}
                        title="Seek audio to line"
                        className="text-[#9aa6ff] opacity-0 group-hover:opacity-100 hover:text-white transition-opacity"
                      >
                        <Play size={10} fill="currentColor" />
                      </button>

                      {/* Timing adjustment */}
                      <div className="flex items-center gap-1 rounded-lg bg-black/40 border border-white/[0.06] px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => adjustLineTime(line.id, -100)}
                          title="-100ms"
                          className="text-[#7d8399] hover:text-white"
                        >
                          <Minus size={9} />
                        </button>
                        <span className="font-mono text-[10.5px] text-[#9aa6ff] px-1 tabular">
                          {timestamp(line.startMs)}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustLineTime(line.id, 100)}
                          title="+100ms"
                          className="text-[#7d8399] hover:text-white"
                        >
                          <Plus size={9} />
                        </button>
                        <button
                          type="button"
                          onClick={() => stampLineCurrent(line.id)}
                          title="Stamp current song position"
                          className="ml-1 text-[9px] text-[#9aa6ff] hover:text-white bg-[#9aa6ff]/10 px-1 py-0.5 rounded"
                        >
                          Stamp
                        </button>
                      </div>

                      {/* Text Input */}
                      <input
                        type="text"
                        value={line.text}
                        onChange={(e) => updateLineText(line.id, e.target.value)}
                        placeholder="Type lyric line..."
                        className="flex-1 bg-transparent px-2 py-1 text-[13px] text-white outline-none select-text focus:bg-white/[0.04] rounded transition-colors placeholder:text-[#555a6e]"
                      />

                      <button
                        type="button"
                        onClick={() => addLineAtCurrent(line.id)}
                        title="Insert line below"
                        className="opacity-0 group-hover:opacity-100 icon-btn h-6 w-6 text-[#7d8399] hover:text-[#9aa6ff]"
                      >
                        <Plus size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.id)}
                        title="Delete line"
                        className="opacity-0 group-hover:opacity-100 icon-btn h-6 w-6 text-[#7d8399] hover:text-red-400"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between text-[9.5px] text-[#4e5468] pt-1 border-t border-white/[0.04]">
              <span className="flex items-center gap-1.5">
                <Wand2 size={10} />
                Edit line text and timings directly. Click "Save & Apply Live" to broadcast changes to overlay.
              </span>
              <span>{lines.length} lines</span>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <div className="mb-2 flex items-center justify-between text-[11px] text-[#7d8399]">
              <span>Raw LRC mode with [mm:ss.xx] timestamps</span>
              <button
                type="button"
                className="btn btn-xs gap-1"
                onClick={() => {
                  const tag = `[${timestamp(position)}] `;
                  setEditor((prev) => prev + (prev.endsWith("\n") || !prev ? "" : "\n") + tag);
                }}
              >
                <Clock size={11} /> Insert Timestamp ({formatTime(position)})
              </button>
            </div>
            <textarea
              value={editor}
              onChange={(event) => setEditor(event.target.value)}
              placeholder={"[ti:Track title]\n[ar:Artist]\n\n[00:12.30]First line\n[00:16.80]Second line"}
              className={cn("field min-h-[220px] w-full font-mono text-[11.5px] leading-relaxed select-text")}
              spellCheck={false}
            />
            <div className="mt-2 flex items-center justify-between text-[9.5px] text-[#4e5468]">
              <span className="flex items-center gap-1.5">
                <Wand2 size={10} />
                Click "Save & Apply Live" to update lyrics in real time.
              </span>
              <span className="tabular">{editor.split("\n").length} lines</span>
            </div>
          </div>
        )}
      </section>

      {/* Full Modal Lyric Editor */}
      <LyricEditorModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialLrc={
          inlineMode === "lines"
            ? linesToLrc(lines, {
                title: lyrics?.title || media.title,
                artist: lyrics?.artist || media.artist,
                album: lyrics?.album || media.album,
              })
            : editor
        }
        onSaved={() => {
          setModalOpen(false);
        }}
      />
    </div>
  </div>
);
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2">
      <div className="text-[8.5px] uppercase tracking-[0.14em] text-[#565c70]">{label}</div>
      <div className="mt-0.5 truncate text-[10.5px] font-[520] text-[#b6bccd]">{value}</div>
    </div>
  );
}
