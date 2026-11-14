import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Command,
  Keyboard,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { SectionHeading } from "../components/ui";
import { ipc } from "../services/ipc";
import { cn, eventToAccelerator } from "../lib/utils";
import type { ShortcutConflict } from "../types";

const ACTIONS: Array<{ id: string; label: string; hint: string; group: string }> = [
  { id: "toggleOverlay", label: "Toggle overlay", hint: "Show or hide the floating lyrics window", group: "Overlay" },
  { id: "showOverlay", label: "Show overlay", hint: "Reveal the overlay without toggling", group: "Overlay" },
  { id: "hideOverlay", label: "Hide overlay", hint: "Tuck the overlay away instantly", group: "Overlay" },
  { id: "fontIncrease", label: "Increase lyric size", hint: "Grow overlay typography by 2px", group: "Lyrics" },
  { id: "fontDecrease", label: "Decrease lyric size", hint: "Shrink overlay typography by 2px", group: "Lyrics" },
  { id: "previousLyric", label: "Previous lyric line", hint: "Seek back to the previous line", group: "Lyrics" },
  { id: "nextLyric", label: "Next lyric line", hint: "Jump forward to the next line", group: "Lyrics" },
  { id: "openApp", label: "Open LiquidLyrics", hint: "Bring the main window to the front", group: "Application" },
];

const GROUPS = ["Overlay", "Lyrics", "Application"];

export function ShortcutsPage() {
  const settings = useAppStore((state) => state.settings);
  const conflicts = useAppStore((state) => state.conflicts);
  const showToast = useAppStore((state) => state.showToast);
  const [recording, setRecording] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [localConflicts, setLocalConflicts] = useState<ShortcutConflict[] | null>(null);

  const bindings = settings.shortcuts;
  const activeConflicts = localConflicts ?? conflicts;

  useEffect(() => {
    setLocalConflicts(null);
  }, [conflicts]);

  useEffect(() => {
    if (!recording) return;
    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (event.key === "Escape" && !event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey) {
        setRecording(null);
        return;
      }

      if (["Backspace", "Delete"].includes(event.key) && !event.ctrlKey && !event.altKey && !event.shiftKey) {
        void update(recording, "");
        return;
      }

      const accelerator = eventToAccelerator(event);
      if (!accelerator) {
        showToast({
          tone: "info",
          title: "Add a modifier",
          message: "Use Ctrl, Alt or Shift with a letter, arrow or function key.",
        });
        return;
      }
      void update(recording, accelerator);
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording, showToast]);

  const update = async (action: string, accelerator: string) => {
    setRecording(null);
    setBusy(action);
    try {
      const nextConflicts = await ipc.updateShortcut(action, accelerator);
      setLocalConflicts(nextConflicts);
      const conflictsForAction = nextConflicts.filter((conflict) => conflict.action === action);
      if (conflictsForAction.length > 0) {
        showToast({
          tone: "info",
          title: "Shortcut conflict",
          message: conflictsForAction.map((conflict) => conflict.reason).join(" "),
        });
      } else {
        showToast({
          tone: "success",
          title: accelerator ? "Shortcut updated" : "Shortcut cleared",
          message: accelerator ? `${accelerator} is now active globally.` : "This action is unbound.",
        });
      }
    } catch (error) {
      showToast({ tone: "error", title: "Could not update shortcut", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const reset = async () => {
    setBusy("reset");
    try {
      const nextConflicts = await ipc.resetShortcuts();
      setLocalConflicts(nextConflicts);
      showToast({ tone: "success", title: "Shortcuts restored", message: "All global shortcuts use their default bindings." });
    } catch (error) {
      showToast({ tone: "error", title: "Could not reset shortcuts", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Controls"
        title="Shortcuts"
        subtitle="Global hotkeys work even when LiquidLyrics is in the background. Click a binding, then press a new key combination."
        actions={
          <button type="button" className="btn" onClick={reset} disabled={busy === "reset"}>
            <RotateCcw size={13} /> Restore defaults
          </button>
        }
      />

      {activeConflicts.length > 0 && (
        <div className="flex items-start gap-3 rounded-[12px] border border-[#ffb454]/25 bg-[#ffb454]/[0.06] px-4 py-3">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[#ffb454]" />
          <div>
            <div className="text-[11.5px] font-[550] text-[#ffd9a0]">
              {activeConflicts.length} shortcut {activeConflicts.length === 1 ? "conflict" : "conflicts"} detected
            </div>
            <div className="mt-1 space-y-0.5">
              {activeConflicts.map((conflict, index) => (
                <div key={`${conflict.action}-${index}`} className="text-[10px] text-[#c0a377]">
                  {conflict.action} · {conflict.accelerator} — {conflict.reason}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="panel flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-[10px] border border-white/[0.07] bg-white/[0.03]">
            <Keyboard size={15} className="text-[#9aa6ff]" />
          </div>
          <div>
            <div className="text-[12px] font-[550] text-text">Global hotkeys</div>
            <div className="mt-0.5 text-[10px] text-faint">Registered with Windows while LiquidLyrics is running.</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[9.5px] text-[#565c70]">
          <span className="badge">Esc to cancel</span>
          <span className="badge">Backspace to clear</span>
        </div>
      </div>

      <div className="space-y-5">
        {GROUPS.map((group) => (
          <section key={group} className="panel overflow-hidden">
            <div className="border-b border-white/[0.055] px-5 py-3">
              <span className="section-label">{group}</span>
            </div>
            <div className="divide-y divide-white/[0.045]">
              {ACTIONS.filter((action) => action.group === group).map((action) => {
                const binding = bindings[action.id] ?? "";
                const isRecording = recording === action.id;
                const conflict = activeConflicts.find((item) => item.action === action.id);
                const working = busy === action.id;
                return (
                  <div key={action.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-[520] text-[#c3c8d9]">{action.label}</span>
                        {conflict && <AlertTriangle size={11} className="text-[#ffb454]" />}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#5f6579]">{action.hint}</div>
                      {conflict && <div className="mt-1 text-[9.5px] text-[#c0a377]">{conflict.reason}</div>}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRecording(isRecording ? null : action.id)}
                        disabled={working}
                        className={cn(
                          "flex h-8 min-w-[132px] items-center justify-center gap-1.5 rounded-[8px] border px-3 text-[11px] transition-colors",
                          isRecording
                            ? "border-[#8e9cff]/50 bg-[#8e9cff]/10 text-[#d3d8ff]"
                            : conflict
                              ? "border-[#ffb454]/25 bg-[#ffb454]/[0.05] text-[#ffd9a0] hover:border-[#ffb454]/40"
                              : "border-white/[0.08] bg-white/[0.03] text-[#aab0c4] hover:border-white/[0.16] hover:text-text",
                        )}
                      >
                        {isRecording ? (
                          <span className="pulse-soft">Press keys…</span>
                        ) : binding ? (
                          binding.split("+").map((part, index) => (
                            <span key={`${part}-${index}`} className="flex items-center gap-1">
                              {index > 0 && <span className="text-[#4e5468]">+</span>}
                              <kbd className="rounded-[4px] border border-white/[0.09] bg-black/25 px-1.5 py-0.5 font-sans text-[9.5px] text-[#d4d8e6]">
                                {part}
                              </kbd>
                            </span>
                          ))
                        ) : (
                          <span className="text-[#565c70]">Unbound</span>
                        )}
                      </button>
                      <button
                        type="button"
                        className="icon-btn h-8 w-8"
                        title="Clear shortcut"
                        onClick={() => update(action.id, "")}
                        disabled={!binding || working}
                      >
                        <Trash2 size={12} />
                      </button>
                      {binding && !conflict && <Check size={12} className="text-[#63e2d0]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="panel flex items-start gap-3 p-5">
        <Command size={15} className="mt-0.5 shrink-0 text-[#7c83a0]" />
        <div>
          <div className="text-[12px] font-[550] text-text">How global shortcuts behave</div>
          <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
            Shortcuts are captured system-wide by Windows. Another application may already own a combination; if that
            happens LiquidLyrics reports a conflict and keeps the binding inactive until you choose a free combination.
            Media keys are handled by your player, not by LiquidLyrics.
          </p>
        </div>
      </div>
    </div>
  );
}
