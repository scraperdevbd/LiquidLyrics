import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { open, save } from "@tauri-apps/plugin-dialog";
import { useAppStore } from "../stores/app";
import { useNavigate } from "../lib/useNavigate";
import { OverlayPreview } from "../components/overlay/OverlayPreview";
import { ThemesCanvas } from "../components/canvas/ThemesCanvas";
import { Badge, SectionHeading, Segmented } from "../components/ui";
import { ipc } from "../services/ipc";
import { cn, formatDate } from "../lib/utils";
import type { Settings, Theme } from "../types";

type Filter = "all" | "builtin" | "custom";

function ThemeTiltCard({
  theme,
  active,
  working,
  previewSettings,
  previewLyrics,
  previewMedia,
  onApply,
  onDuplicate,
  onExport,
  onRename,
  onDelete,
}: {
  theme: Theme;
  active: boolean;
  working: boolean;
  previewSettings: Settings;
  previewLyrics: any;
  previewMedia: any;
  onApply: () => void;
  onDuplicate: () => void;
  onExport: () => void;
  onRename?: () => void;
  onDelete?: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = -((y - rect.height / 2) / (rect.height / 2)) * 6;
    const ry = ((x - rect.width / 2) / (rect.width / 2)) * 6;
    const gx = (x / rect.width) * 100;
    const gy = (y / rect.height) * 100;
    setTilt({ rx, ry, gx, gy, hovering: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "panel group relative overflow-hidden rounded-[22px] border transition-all duration-200",
        active
          ? "border-[#8e9cff]/45 shadow-[0_15px_35px_rgba(142,156,255,0.15)]"
          : "border-white/[0.08] hover:border-white/[0.18] shadow-[0_10px_30px_rgba(0,0,0,0.5)]",
      )}
      style={{
        transform: tilt.hovering
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* 3D Moving Specular Glare Sheen */}
      {tilt.hovering && (
        <div
          className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-150"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 40%, transparent 65%)`,
          }}
        />
      )}

      {/* Preview Section */}
      <div className="relative">
        <OverlayPreview
          settings={previewSettings}
          lyrics={previewLyrics}
          media={previewMedia}
          positionMs={0}
          playing
          className="h-[150px] w-full"
          radius={0}
        />
        {active && (
          <span className="absolute right-3 top-3 z-20 flex items-center gap-1 rounded-full border border-[#63e2d0]/35 bg-[#0c1b1a]/95 px-2.5 py-1 text-[9px] font-[650] uppercase tracking-[0.14em] text-[#8af0e1] shadow-lg backdrop-blur-md">
            <Check size={9} /> Active
          </span>
        )}
      </div>

      <div className="flex items-start justify-between gap-3 border-t border-white/[0.055] px-4 pb-3 pt-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[12.5px] font-[560] text-text">{theme.name}</h3>
            {theme.builtin && <Badge>Built-in</Badge>}
          </div>
          <div className="mt-1 text-[9.5px] text-[#565c70]">
            {theme.style.typography.fontFamily} · {theme.style.typography.fontSize}px ·{" "}
            {theme.style.animation.preset}
            {!theme.builtin && <> · saved {formatDate(theme.updatedAt)}</>}
          </div>
        </div>
        <button
          type="button"
          onClick={onApply}
          disabled={active || working}
          className={cn("btn btn-xs shrink-0", !active && "btn-primary")}
        >
          {working ? "Applying…" : active ? "Applied" : "Apply"}
        </button>
      </div>

      <div className="flex items-center gap-1 border-t border-white/[0.045] px-2.5 py-1.5">
        <button type="button" className="btn btn-ghost btn-xs" onClick={onDuplicate} disabled={working}>
          <Copy size={10.5} /> Duplicate
        </button>
        <button type="button" className="btn btn-ghost btn-xs" onClick={onExport} disabled={working}>
          <Download size={10.5} /> Export
        </button>
        {!theme.builtin && onRename && onDelete && (
          <>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={onRename}
              disabled={working}
            >
              <Pencil size={10.5} /> Rename
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-xs ml-auto text-[#ff9ba7]"
              onClick={onDelete}
              disabled={working}
            >
              <Trash2 size={10.5} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export function ThemesPage() {
  const navigate = useNavigate();
  const settings = useAppStore((state) => state.settings);
  const themes = useAppStore((state) => state.themes);
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const setThemes = useAppStore((state) => state.setThemes);
  const replaceSettings = useAppStore((state) => state.replaceSettings);
  const showToast = useAppStore((state) => state.showToast);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [themeName, setThemeName] = useState("");
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameName, setRenameName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Theme | null>(null);
  const [previewSampleId, setPreviewSampleId] = useState<"current" | "synthwave" | "ballad" | "japanese">("current");

  const activePreviewLyrics = useMemo(() => {
    if (previewSampleId === "synthwave") {
      return {
        trackKey: "synthwave",
        title: "Midnight City Lights",
        artist: "Electric Mirage",
        source: "lrclib",
        sourceLabel: "Sample",
        synced: true,
        lines: [
          { startMs: 0, text: "Electric memories running through the wire" },
          { startMs: 3000, text: "Neon reflections shining in the rain" },
          { startMs: 6000, text: "We are the rhythm drifting in the night" },
        ],
      };
    }
    if (previewSampleId === "ballad") {
      return {
        trackKey: "ballad",
        title: "Autumn Whispers",
        artist: "Acoustic Forest",
        source: "lrclib",
        sourceLabel: "Sample",
        synced: true,
        lines: [
          { startMs: 0, text: "Leaves gently falling across the frozen stream" },
          { startMs: 3000, text: "Every quiet breath brings back a forgotten dream" },
          { startMs: 6000, text: "Hold on to the dawn before the shadows rise" },
        ],
      };
    }
    if (previewSampleId === "japanese") {
      return {
        trackKey: "japanese",
        title: "星降る夜のシンフォニー",
        artist: "夜空の彼方",
        source: "lrclib",
        sourceLabel: "Sample",
        synced: true,
        lines: [
          { startMs: 0, text: "静寂を切り裂いて光が舞い踊る" },
          { startMs: 3000, text: "時を超えたメロディが心を満たしてゆく" },
          { startMs: 6000, text: "永遠に続く夜明けを待つ星たち" },
        ],
      };
    }
    return lyrics;
  }, [previewSampleId, lyrics]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return themes.filter((theme) => {
      if (filter === "builtin" && !theme.builtin) return false;
      if (filter === "custom" && theme.builtin) return false;
      if (term && !theme.name.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [themes, filter, query]);

  const previewSettings = (theme: Theme): Settings => ({ ...settings, style: theme.style });

  const apply = async (theme: Theme) => {
    setBusy(theme.id);
    try {
      const next = await ipc.applyTheme(theme.id);
      replaceSettings(next);
      showToast({ tone: "success", title: "Theme applied", message: `${theme.name} is now live on the overlay.` });
    } catch (error) {
      showToast({ tone: "error", title: "Could not apply theme", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const saveCurrent = async () => {
    const name = themeName.trim();
    if (!name) return;
    setBusy("save");
    try {
      const draft: Theme = {
        id: "",
        name,
        builtin: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        style: settings.style,
      };
      const list = await ipc.saveTheme(draft);
      setThemes(list);
      const saved = list.find((theme) => !theme.builtin && theme.name === name);
      if (saved) {
        const next = await ipc.applyTheme(saved.id);
        replaceSettings(next);
      }
      setSaveOpen(false);
      setThemeName("");
      showToast({ tone: "success", title: "Theme saved", message: `${name} was added to your library.` });
    } catch (error) {
      showToast({ tone: "error", title: "Could not save theme", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const duplicate = async (theme: Theme) => {
    setBusy(theme.id);
    try {
      const list = await ipc.duplicateTheme(theme.id);
      setThemes(list);
      showToast({ tone: "success", title: "Theme duplicated", message: `${theme.name} copy created.` });
    } catch (error) {
      showToast({ tone: "error", title: "Could not duplicate theme", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const rename = async () => {
    if (!renameId) return;
    const theme = themes.find((item) => item.id === renameId);
    if (!theme) return;
    const name = renameName.trim();
    if (!name) return;
    setBusy(theme.id);
    try {
      const list = await ipc.saveTheme({ ...theme, name, updatedAt: Date.now() });
      setThemes(list);
      setRenameId(null);
      showToast({ tone: "success", title: "Theme renamed", message: `Saved as ${name}.` });
    } catch (error) {
      showToast({ tone: "error", title: "Could not rename theme", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(deleteTarget.id);
    try {
      const list = await ipc.deleteTheme(deleteTarget.id);
      setThemes(list);
      if (settings.themeId === deleteTarget.id) {
        replaceSettings(await ipc.getSettings());
      }
      setDeleteTarget(null);
      showToast({ tone: "info", title: "Theme deleted", message: `${deleteTarget.name} was removed.` });
    } catch (error) {
      showToast({ tone: "error", title: "Could not delete theme", message: String(error) });
    } finally {
      setBusy(null);
    }
  };

  const exportTheme = async (theme: Theme) => {
    const path = await save({
      defaultPath: `${theme.name.replace(/[^\w -]+/g, "").trim() || "liquidlyrics-theme"}.vltheme.json`,
      filters: [{ name: "LiquidLyrics theme", extensions: ["json"] }],
    });
    if (typeof path !== "string") return;
    try {
      await ipc.exportTheme(theme.id, path);
      showToast({ tone: "success", title: "Theme exported", message: path });
    } catch (error) {
      showToast({ tone: "error", title: "Could not export theme", message: String(error) });
    }
  };

  const importTheme = async () => {
    const path = await open({
      multiple: false,
      directory: false,
      filters: [{ name: "LiquidLyrics theme", extensions: ["json"] }],
    });
    if (typeof path !== "string") return;
    try {
      const list = await ipc.importTheme(path);
      setThemes(list);
      showToast({ tone: "success", title: "Theme imported", message: "A new custom theme is ready to apply." });
    } catch (error) {
      showToast({ tone: "error", title: "Could not import theme", message: String(error) });
    }
  };

  return (
    <div className="relative min-h-full space-y-6">
      {/* Refracting Prismatic Aurora Ribbons Canvas Background */}
      <ThemesCanvas />

      <div className="relative z-10 space-y-6">
        <SectionHeading
          eyebrow="Appearance library"
          title="Themes"
          subtitle="Start from a curated preset or save your own overlay look. Themes capture typography, layout, background and motion."
          actions={
            <>
              <button type="button" className="btn" onClick={importTheme}>
                <Upload size={13} /> Import
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setSaveOpen(true)}>
                <Plus size={14} /> Save current
              </button>
            </>
          }
        />

        {/* Filter Bar & Live Mini-Preview Switcher */}
        <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: `All ${themes.length}` },
                { value: "builtin", label: "Built-in" },
                { value: "custom", label: "Custom" },
              ]}
            />

            {/* Live Mini-Preview Switcher */}
            <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2 py-1">
              <span className="mr-1 text-[10px] font-medium text-[#7d8399]">Preview:</span>
              {[
                { id: "current", label: "Current" },
                { id: "synthwave", label: "Neon" },
                { id: "ballad", label: "Ballad" },
                { id: "japanese", label: "Display" },
              ].map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setPreviewSampleId(sample.id as any)}
                  className={cn(
                    "rounded-lg px-2 py-0.5 text-[10px] font-medium transition",
                    previewSampleId === sample.id
                      ? "border border-[#8e9cff]/30 bg-[#8e9cff]/20 text-[#c7cdff] shadow-sm"
                      : "text-[#7d8399] hover:text-white",
                  )}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#565c70]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search themes"
              className="field h-8 w-full pl-8 text-[11px]"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="panel flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Sparkles size={20} className="text-[#565c70]" />
            <div className="text-[13px] font-[550] text-text">No themes match this filter</div>
            <div className="text-[11px] text-faint">Try another search or save your current look as a new theme.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((theme) => {
              const active = settings.themeId === theme.id;
              const working = busy === theme.id;
              return (
                <ThemeTiltCard
                  key={theme.id}
                  theme={theme}
                  active={active}
                  working={working}
                  previewSettings={previewSettings(theme)}
                  previewLyrics={activePreviewLyrics}
                  previewMedia={media}
                  onApply={() => apply(theme)}
                  onDuplicate={() => duplicate(theme)}
                  onExport={() => exportTheme(theme)}
                  onRename={() => {
                    setRenameId(theme.id);
                    setRenameName(theme.name);
                  }}
                  onDelete={() => setDeleteTarget(theme)}
                />
              );
            })}
          </div>
        )}

        <div className="panel flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <div className="text-[12.5px] font-[550] text-text">Fine-tune this theme</div>
            <div className="mt-0.5 text-[10.5px] text-faint">Edit typography, layout, surfaces and motion in the Overlay Editor.</div>
          </div>
          <button type="button" className="btn" onClick={() => navigate("overlay-editor")}>
            <Sparkles size={13} /> Open Overlay Editor
          </button>
        </div>

      {saveOpen && (
        <Modal title="Save current theme" onClose={() => setSaveOpen(false)}>
          <p className="text-[11px] text-faint">Capture the exact overlay style currently applied and make it reusable.</p>
          <input
            autoFocus
            value={themeName}
            onChange={(event) => setThemeName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") saveCurrent();
            }}
            placeholder="Theme name"
            className="field mt-4 h-9 w-full"
            maxLength={48}
          />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => setSaveOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={saveCurrent} disabled={!themeName.trim() || busy === "save"}>
              {busy === "save" ? "Saving…" : "Save theme"}
            </button>
          </div>
        </Modal>
      )}

      {renameId && (
        <Modal title="Rename theme" onClose={() => setRenameId(null)}>
          <input
            autoFocus
            value={renameName}
            onChange={(event) => setRenameName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") rename();
            }}
            className="field h-9 w-full"
            maxLength={48}
          />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => setRenameId(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={rename} disabled={!renameName.trim()}>
              Rename
            </button>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Delete theme" onClose={() => setDeleteTarget(null)}>
          <p className="text-[11.5px] leading-relaxed text-faint">
            <span className="text-text">{deleteTarget.name}</span> will be removed from your custom themes. This cannot be undone.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={remove} disabled={busy === deleteTarget.id}>
              Delete theme
            </button>
          </div>
        </Modal>
      )}
    </div>
  </div>
);
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div
        className="panel w-full max-w-md p-5 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[18px] text-text">{title}</h3>
          <button type="button" className="btn btn-ghost btn-xs" onClick={onClose}>
            <X size={13} />
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}
