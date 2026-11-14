import { useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  RotateCcw,
  Code2,
  ListOrdered,
  ChevronUp,
  ChevronDown,
  Play,
  Copy,
  ArrowUp,
  ArrowDown,
  Search,
  Disc3,
  Check,
  Loader2,
  Minus,
} from "lucide-react";
import { useAppStore } from "../../stores/app";
import { usePlaybackClock } from "../../hooks/usePlaybackClock";
import { ipc } from "../../services/ipc";
import { formatTime, cn, formatSigned } from "../../lib/utils";
import { toLrc, timestamp, parseLrcToLines, linesToLrc } from "../../lib/lyrics";

export interface LyricEditorModalProps {
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  initialLrc?: string;
  onSaved?: () => void;
}

export interface EditableLine {
  id: string;
  startMs: number;
  text: string;
}

export function LyricEditorModal({
  open,
  isOpen,
  onClose,
  initialLrc,
  onSaved,
}: LyricEditorModalProps) {
  const isVisible = open ?? isOpen ?? false;
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const refreshLyrics = useAppStore((state) => state.refreshLyrics);
  const showToast = useAppStore((state) => state.showToast);
  const clockMs = usePlaybackClock();

  const [mode, setMode] = useState<"interactive" | "raw">("interactive");
  const [lines, setLines] = useState<EditableLine[]>([]);
  const [rawLrc, setRawLrc] = useState("");
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dirty, setDirty] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Initialize lines whenever modal opens or lyrics/initialLrc change
  useEffect(() => {
    if (!isVisible) return;
    const baseText = initialLrc !== undefined ? initialLrc : toLrc(lyrics);
    setRawLrc(baseText);

    const parsed = parseLrcToLines(baseText);
    if (parsed.length > 0) {
      setLines(parsed);
    } else if (lyrics?.lines && lyrics.lines.length > 0) {
      setLines(
        lyrics.lines.map((l, i) => ({
          id: `line-${i}-${l.startMs}-${Date.now().toString(36)}`,
          startMs: l.startMs,
          text: l.text,
        })),
      );
    } else {
      setLines([
        { id: `line-0-${Date.now().toString(36)}`, startMs: 0, text: "" },
        { id: `line-1-${Date.now().toString(36)}`, startMs: 4000, text: "" },
      ]);
      setRawLrc("[00:00.00] \n[00:04.00] ");
    }
    setDirty(false);
  }, [isVisible, initialLrc, lyrics]);

  // Synchronize when switching between interactive and raw modes
  const handleModeSwitch = (newMode: "interactive" | "raw") => {
    if (newMode === mode) return;
    if (newMode === "raw") {
      // Compile interactive lines to raw text
      const compiled = linesToLrc(lines, {
        title: lyrics?.title || media.title,
        artist: lyrics?.artist || media.artist,
        album: lyrics?.album || media.album,
      });
      setRawLrc(compiled);
    } else {
      // Parse raw text to interactive lines
      const parsed = parseLrcToLines(rawLrc);
      if (parsed.length > 0) {
        setLines(parsed);
      }
    }
    setMode(newMode);
  };

  // Keyboard shortcut listener: Ctrl+S / Cmd+S to save, Esc to exit
  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void handleSave();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVisible, lines, rawLrc, mode]);

  // Convert current interactive lines to final LRC string
  const compileLrc = (): string => {
    if (mode === "raw") return rawLrc.trim();
    return linesToLrc(lines, {
      title: lyrics?.title || media.title,
      artist: lyrics?.artist || media.artist,
      album: lyrics?.album || media.album,
    });
  };

  // Save & Apply Live via IPC
  const handleSave = async () => {
    const content = compileLrc();
    if (!content.trim()) {
      showToast({
        tone: "error",
        title: "Empty Lyrics",
        message: "Add at least one lyric line before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      await ipc.saveCustomLyrics(content);
      await refreshLyrics(false);
      setDirty(false);
      showToast({
        tone: "success",
        title: "Lyrics Saved & Applied Live",
        message: "Custom lyrics updated live in the desktop overlay & player.",
      });
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      showToast({
        tone: "error",
        title: "Could not save lyrics",
        message: String(err),
      });
    } finally {
      setSaving(false);
    }
  };

  // Line editing helpers
  const handleUpdateLine = (id: string, text: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, text } : l)));
    setDirty(true);
  };

  const handleAdjustTime = (id: string, deltaMs: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, startMs: Math.max(0, l.startMs + deltaMs) } : l,
      ),
    );
    setDirty(true);
  };

  const handleSetTimeToPlayhead = (id: string) => {
    const cur = Math.max(0, Math.round(clockMs));
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, startMs: cur } : l)));
    setDirty(true);
  };

  const handleAddLine = (afterId?: string) => {
    const targetMs = Math.max(0, Math.round(clockMs));
    const newLine: EditableLine = {
      id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      startMs: targetMs,
      text: "",
    };
    if (!afterId) {
      setLines((prev) => [...prev, newLine]);
    } else {
      setLines((prev) => {
        const idx = prev.findIndex((l) => l.id === afterId);
        if (idx === -1) return [...prev, newLine];
        const next = [...prev];
        next.splice(idx + 1, 0, newLine);
        return next;
      });
    }
    setDirty(true);
  };

  const handleDuplicateLine = (idx: number) => {
    const line = lines[idx];
    if (!line) return;
    const duplicated: EditableLine = {
      id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      startMs: line.startMs + 1000,
      text: line.text,
    };
    const next = [...lines];
    next.splice(idx + 1, 0, duplicated);
    setLines(next);
    setDirty(true);
  };

  const handleMoveLine = (idx: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= lines.length) return;
    const next = [...lines];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    setLines(next);
    setDirty(true);
  };

  const handleDeleteLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
    setDirty(true);
  };

  const handleBatchShift = (deltaMs: number) => {
    setLines((prev) =>
      prev.map((l) => ({ ...l, startMs: Math.max(0, l.startMs + deltaMs) })),
    );
    setDirty(true);
    showToast({
      tone: "info",
      title: "Batch Shift Applied",
      message: `Shifted all lines by ${formatSigned(deltaMs)}ms`,
    });
  };

  const handleSortByTime = () => {
    setLines((prev) => [...prev].sort((a, b) => a.startMs - b.startMs));
    setDirty(true);
  };

  const handleRevert = () => {
    const baseText = initialLrc !== undefined ? initialLrc : toLrc(lyrics);
    setRawLrc(baseText);
    const parsed = parseLrcToLines(baseText);
    if (parsed.length > 0) {
      setLines(parsed);
    } else if (lyrics?.lines && lyrics.lines.length > 0) {
      setLines(
        lyrics.lines.map((l, i) => ({
          id: `line-${i}-${l.startMs}`,
          startMs: l.startMs,
          text: l.text,
        })),
      );
    }
    setDirty(false);
    showToast({ tone: "info", title: "Changes Reverted" });
  };

  const seekAudio = (ms: number) => {
    ipc.seek(Math.max(0, ms)).catch(() => undefined);
  };

  // Filter lines by search term
  const displayedLines = useMemo(() => {
    if (!searchQuery.trim()) return lines;
    const q = searchQuery.toLowerCase();
    return lines.filter(
      (l) => l.text.toLowerCase().includes(q) || timestamp(l.startMs).includes(q),
    );
  }, [lines, searchQuery]);

  // Compute active line corresponding to current audio clock position
  const activeLineIndex = useMemo(() => {
    if (lines.length === 0) return -1;
    let found = -1;
    for (let i = 0; i < lines.length; i++) {
      if (clockMs >= lines[i].startMs) {
        found = i;
      } else {
        break;
      }
    }
    return found;
  }, [lines, clockMs]);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8 animate-modal-backdrop">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col w-full max-w-4xl h-[88vh] max-h-[820px] rounded-[24px] glass-modal overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8e9cff]/15 border border-[#8e9cff]/30 text-[#8e9cff]">
                  <Sparkles size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-[650] tracking-[-0.01em] text-white">
                      Live Lyric Studio Editor
                    </h2>
                    {dirty && (
                      <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                        Unsaved edits
                      </span>
                    )}
                    <span className="inline-flex items-center rounded-full bg-teal-500/15 border border-teal-500/30 px-2 py-0.5 text-[10px] font-medium text-teal-300">
                      Live Sync
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#7d8399] truncate max-w-md">
                    {media.title ? `${media.title} — ${media.artist}` : "Interactive Lyric Timing & Text Studio"}
                  </p>
                </div>
              </div>

              {/* Mode Toggle & Close */}
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-white/[0.07] bg-black/40 p-1">
                  <button
                    type="button"
                    onClick={() => handleModeSwitch("interactive")}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-[550] transition-colors",
                      mode === "interactive"
                        ? "bg-[#8e9cff]/20 text-[#c7cdff] shadow-sm"
                        : "text-[#7d8399] hover:text-[#c3c8d9]",
                    )}
                  >
                    <ListOrdered size={12} /> Line-by-Line
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch("raw")}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-[550] transition-colors",
                      mode === "raw"
                        ? "bg-[#8e9cff]/20 text-[#c7cdff] shadow-sm"
                        : "text-[#7d8399] hover:text-[#c3c8d9]",
                    )}
                  >
                    <Code2 size={12} /> Raw LRC
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="icon-btn h-8 w-8 text-[#7d8399] hover:text-white"
                  title="Close (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Live Playback Timing Strip */}
            <div className="flex items-center justify-between border-b border-white/[0.06] bg-black/35 px-6 py-2.5 text-[11.5px]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-[#9aa6ff] font-medium">
                  <Disc3 size={13} className={media.playing ? "animate-spin" : ""} />
                  <span>Audio Playhead:</span>
                  <span className="tabular font-mono text-white bg-white/[0.06] px-2 py-0.5 rounded-md border border-white/[0.08]">
                    {formatTime(clockMs)}
                  </span>
                </div>
                <span className="text-white/20">|</span>
                <span className="text-[#8e95ad]">{lines.length} total lyric lines</span>
              </div>

              {mode === "interactive" && (
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] text-[#787f98]">Quick Shift All:</span>
                  <button
                    type="button"
                    className="btn btn-xs py-0.5 px-2 text-[10px]"
                    onClick={() => handleBatchShift(-500)}
                    title="Shift all lines 500ms earlier"
                  >
                    -500ms
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs py-0.5 px-2 text-[10px]"
                    onClick={() => handleBatchShift(-100)}
                    title="Shift all lines 100ms earlier"
                  >
                    -100ms
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs py-0.5 px-2 text-[10px]"
                    onClick={() => handleBatchShift(100)}
                    title="Shift all lines 100ms later"
                  >
                    +100ms
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs py-0.5 px-2 text-[10px]"
                    onClick={() => handleBatchShift(500)}
                    title="Shift all lines 500ms later"
                  >
                    +500ms
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs py-0.5 px-2 text-[10px]"
                    onClick={handleSortByTime}
                    title="Sort lines chronologically by start timestamp"
                  >
                    Sort by Time
                  </button>
                </div>
              )}
            </div>

            {/* Content Body */}
            <div className="flex-1 min-h-0 overflow-hidden p-6 flex flex-col">
              {mode === "interactive" ? (
                <div className="flex flex-col h-full space-y-3">
                  {/* Search / Filter & Add */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-xs">
                      <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#787f98]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search lines or timestamps..."
                        className="field pl-8 py-1.5 text-[12px] h-8 w-full select-text"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddLine()}
                        className="btn btn-xs btn-primary h-8 gap-1.5"
                      >
                        <Plus size={12} /> Add Line at Playhead
                      </button>
                    </div>
                  </div>

                  {/* Lines Scrollable Area */}
                  <div
                    ref={listRef}
                    className="flex-1 overflow-y-auto space-y-2 pr-1.5 scroll-smooth"
                  >
                    {displayedLines.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-48 rounded-2xl border border-dashed border-white/10 text-center text-[#8e95ad]">
                        <p className="text-[13px] font-medium text-white">No lyric lines match</p>
                        <p className="text-[11px] text-[#787f98] mt-0.5">
                          {searchQuery ? "Clear your search query to see all lines." : "Click below to create your first line."}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleAddLine()}
                          className="btn btn-xs mt-3 gap-1.5"
                        >
                          <Plus size={11} /> Create first line
                        </button>
                      </div>
                    ) : (
                      displayedLines.map((line, idx) => {
                        const isCurrentActive = idx === activeLineIndex;
                        return (
                          <div
                            key={line.id}
                            className={cn(
                              "group relative flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-all duration-200",
                              isCurrentActive
                                ? "bg-[#8e9cff]/[0.12] border-[#8e9cff]/35 shadow-[0_4px_20px_rgba(142,156,255,0.08)]"
                                : "bg-white/[0.02] border-white/[0.055] hover:bg-white/[0.04] hover:border-white/[0.1]",
                            )}
                          >
                            {/* Line Index & Play / Seek */}
                            <div className="flex items-center gap-1.5 w-12 shrink-0">
                              {isCurrentActive && (
                                <span className="h-2 w-2 rounded-full bg-[#9aa6ff] animate-ping" />
                              )}
                              <span className="text-[10px] tabular font-medium text-[#656b82]">
                                #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => seekAudio(line.startMs)}
                                title="Seek audio playback to this line"
                                className="opacity-0 group-hover:opacity-100 text-[#9aa6ff] hover:text-white transition-opacity"
                              >
                                <Play size={10} fill="currentColor" />
                              </button>
                            </div>

                            {/* Timestamp Controls */}
                            <div className="flex items-center gap-1 shrink-0 bg-black/40 border border-white/[0.08] rounded-lg px-2 py-1">
                              <button
                                type="button"
                                onClick={() => handleAdjustTime(line.id, -100)}
                                title="-100ms"
                                className="text-[#787f98] hover:text-white transition-colors"
                              >
                                <Minus size={10} />
                              </button>

                              <span className="font-mono text-[11px] text-[#8e9cff] font-[600] px-1 tabular">
                                {timestamp(line.startMs)}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleAdjustTime(line.id, 100)}
                                title="+100ms"
                                className="text-[#787f98] hover:text-white transition-colors"
                              >
                                <Plus size={10} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetTimeToPlayhead(line.id)}
                                title="Stamp current audio position to this line"
                                className="ml-1.5 flex items-center gap-1 text-[9.5px] text-[#9aa6ff] hover:text-white bg-[#9aa6ff]/10 hover:bg-[#9aa6ff]/25 px-1.5 py-0.5 rounded transition-all"
                              >
                                <Clock size={9} /> Stamp
                              </button>
                            </div>

                            {/* Text Input */}
                            <input
                              type="text"
                              value={line.text}
                              onChange={(e) => handleUpdateLine(line.id, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddLine(line.id);
                                }
                              }}
                              placeholder="Type lyric text here..."
                              className="flex-1 bg-transparent px-2.5 py-1 text-[13px] font-[520] text-white outline-none select-text focus:bg-white/[0.04] rounded-lg transition-colors placeholder:text-[#555a6e]"
                            />

                            {/* Row Action Buttons */}
                            <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => handleMoveLine(idx, "up")}
                                disabled={idx === 0}
                                title="Move line up"
                                className="icon-btn h-7 w-7 rounded-lg hover:bg-white/10 disabled:opacity-25"
                              >
                                <ArrowUp size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveLine(idx, "down")}
                                disabled={idx === lines.length - 1}
                                title="Move line down"
                                className="icon-btn h-7 w-7 rounded-lg hover:bg-white/10 disabled:opacity-25"
                              >
                                <ArrowDown size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicateLine(idx)}
                                title="Duplicate line"
                                className="icon-btn h-7 w-7 rounded-lg hover:bg-white/10"
                              >
                                <Copy size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddLine(line.id)}
                                title="Insert line below"
                                className="icon-btn h-7 w-7 rounded-lg hover:bg-white/10 text-[#8e9cff]"
                              >
                                <Plus size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLine(line.id)}
                                title="Delete line"
                                className="icon-btn h-7 w-7 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                /* Raw LRC Text Mode */
                <div className="flex flex-col h-full space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[#7d8399]">
                    <div className="flex items-center gap-2">
                      <span className="chip">Raw LRC Syntax</span>
                      <span>Format: [mm:ss.xx] Lyrics text</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-xs gap-1"
                      onClick={() => {
                        const tag = `[${timestamp(clockMs)}] `;
                        setRawLrc((prev) => prev + (prev.endsWith("\n") || !prev ? "" : "\n") + tag);
                        setDirty(true);
                      }}
                    >
                      <Clock size={11} /> Insert Current Playhead ({formatTime(clockMs)})
                    </button>
                  </div>

                  <textarea
                    value={rawLrc}
                    onChange={(e) => {
                      setRawLrc(e.target.value);
                      setDirty(true);
                    }}
                    spellCheck={false}
                    placeholder={"[ti:Song Title]\n[ar:Artist Name]\n\n[00:12.34]First lyrical line\n[00:15.80]Second lyrical line"}
                    className="field flex-1 font-mono text-[12px] leading-relaxed p-4 resize-none bg-black/40 border-white/[0.08] rounded-xl focus:border-[#8e9cff]/50 select-text"
                  />

                  <div className="flex items-center justify-between text-[10px] text-[#656b82]">
                    <span>{rawLrc.split("\n").filter((l) => l.trim().length > 0).length} active lines</span>
                    <span>Press Ctrl+S / Cmd+S to save and apply immediately</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4 bg-white/[0.015]">
              <button
                type="button"
                onClick={handleRevert}
                disabled={!dirty}
                className="btn btn-xs hover:bg-white/10 disabled:opacity-30 gap-1.5"
              >
                <RotateCcw size={12} /> Revert Changes
              </button>

              <div className="flex items-center gap-3">
                <button type="button" onClick={onClose} className="btn">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving}
                  className="btn btn-primary gap-2 shadow-[0_4px_20px_rgba(154,166,255,0.25)]"
                >
                  {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  {saving ? "Saving..." : "Save & Apply Live"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}