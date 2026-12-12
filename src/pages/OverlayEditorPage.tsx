import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Lock,
  Monitor,
  Move,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Type,
  Unlock,
  Wand2,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { useNavigate } from "../lib/useNavigate";
import { OverlayPreview } from "../components/overlay/OverlayPreview";
import {
  Badge,
  ColorField,
  SectionHeading,
  Segmented,
  Select,
  SettingRow,
  Slider,
  SliderRow,
  Switch,
} from "../components/ui";
import defaults from "../defaults";
import type { Align as TextAlign, Settings } from "../types";
import { ANIMATION_CATEGORIES, ANIMATION_PRESETS, type AnimationCategory } from "../lib/animationPresets";
import { TYPOGRAPHY_PRESETS } from "../lib/typographyPresets";
import { ipc } from "../services/ipc";
import { cn } from "../lib/utils";
import { SyncHealthBadge } from "../components/SyncHealthBadge";
import { SVG_BACKGROUNDS, SVG_CATEGORIES, type SvgBackground } from "../lib/svgBackgrounds";
import { GlowingOrbsCanvas } from "../components/canvas/GlowingOrbsCanvas";
import { OverlayGridCanvas } from "../components/canvas/OverlayGridCanvas";

type Tab = "type" | "layout" | "background" | "motion" | "orbs";

const FONTS = [
  // --- Modern Sans ---
  { value: "Inter Variable", label: "Inter — neutral precision", group: "Modern Sans" },
  { value: "Plus Jakarta Sans Variable", label: "Plus Jakarta Sans — polished geometric", group: "Modern Sans" },
  { value: "Space Grotesk Variable", label: "Space Grotesk — technical display", group: "Modern Sans" },
  { value: "Manrope Variable", label: "Manrope — rounded modern", group: "Modern Sans" },
  { value: "Outfit Variable", label: "Outfit — contemporary geometric", group: "Modern Sans" },
  { value: "Sora Variable", label: "Sora — futuristic tech", group: "Modern Sans" },
  { value: "Montserrat Variable", label: "Montserrat — editorial sans", group: "Modern Sans" },
  { value: "Lexend Variable", label: "Lexend — ultra readable", group: "Modern Sans" },
  { value: "Nunito Variable", label: "Nunito — soft warm rounded", group: "Modern Sans" },
  { value: "Poppins", label: "Poppins — friendly geometric", group: "Modern Sans" },
  { value: "DM Sans Variable", label: "DM Sans — low-contrast modern", group: "Modern Sans" },
  { value: "Figtree Variable", label: "Figtree — friendly and clean", group: "Modern Sans" },
  { value: "Instrument Sans Variable", label: "Instrument Sans — studio minimal", group: "Modern Sans" },
  { value: "Urbanist Variable", label: "Urbanist — geometric elegance", group: "Modern Sans" },
  { value: "Archivo Variable", label: "Archivo — structured grotesque", group: "Modern Sans" },
  { value: "Syne Variable", label: "Syne — bold high-fashion", group: "Modern Sans" },
  { value: "Bricolage Grotesque Variable", label: "Bricolage — high-contrast editorial", group: "Modern Sans" },
  { value: "Onest Variable", label: "Onest — contemporary sans", group: "Modern Sans" },
  { value: "Public Sans Variable", label: "Public Sans — civic neutral", group: "Modern Sans" },
  { value: "Geist Variable", label: "Geist — precise developer sans", group: "Modern Sans" },
  { value: "Albert Sans", label: "Albert Sans — modern Scandinavian", group: "Modern Sans" },
  { value: "Jost", label: "Jost — clean Futura tribute", group: "Modern Sans" },
  { value: "Work Sans", label: "Work Sans — crisp grotesque", group: "Modern Sans" },
  { value: "Spline Sans", label: "Spline Sans — design-focused sans", group: "Modern Sans" },
  { value: "Red Hat Display", label: "Red Hat Display — open-source modern", group: "Modern Sans" },
  { value: "Epilogue", label: "Epilogue — expressive variable sans", group: "Modern Sans" },

  // --- Luxury Serif ---
  { value: "Instrument Serif", label: "Instrument Serif — fine elegance", group: "Luxury Serif" },
  { value: "Playfair Display Variable", label: "Playfair Display — editorial headline", group: "Luxury Serif" },
  { value: "DM Serif Display", label: "DM Serif Display — bold poster serif", group: "Luxury Serif" },
  { value: "Cormorant Garamond Variable", label: "Cormorant Garamond — literary classic", group: "Luxury Serif" },
  { value: "Fraunces Variable", label: "Fraunces — expressive warm serif", group: "Luxury Serif" },
  { value: "Newsreader Variable", label: "Newsreader — editorial book serif", group: "Luxury Serif" },
  { value: "Lora Variable", label: "Lora — contemporary serif", group: "Luxury Serif" },
  { value: "Bitter Variable", label: "Bitter — contemporary slab serif", group: "Luxury Serif" },
  { value: "Cinzel", label: "Cinzel — classical Roman monumental", group: "Luxury Serif" },
  { value: "Bodoni Moda", label: "Bodoni Moda — haute couture high-contrast", group: "Luxury Serif" },
  { value: "Castoro", label: "Castoro — academic elegance", group: "Luxury Serif" },
  { value: "Prata", label: "Prata — teardrop terminals serif", group: "Luxury Serif" },
  { value: "Marcellus", label: "Marcellus — incised classical titling", group: "Luxury Serif" },
  { value: "Italiana", label: "Italiana — Italian calligraphy inspired", group: "Luxury Serif" },
  { value: "EB Garamond", label: "EB Garamond — renaissance master", group: "Luxury Serif" },
  { value: "Libre Baskerville", label: "Libre Baskerville — traditional press", group: "Luxury Serif" },
  { value: "Merriweather", label: "Merriweather — sturdy editorial serif", group: "Luxury Serif" },
  { value: "Spectral", label: "Spectral — versatile text & display", group: "Luxury Serif" },
  { value: "Bellefair", label: "Bellefair — tall luxury serif", group: "Luxury Serif" },
  { value: "Rozha One", label: "Rozha One — dramatic Didone display", group: "Luxury Serif" },
  { value: "Yeseva One", label: "Yeseva One — poetic curves", group: "Luxury Serif" },
  { value: "Forum", label: "Forum — classical Roman proportions", group: "Luxury Serif" },
  { value: "Gilda Display", label: "Gilda Display — sophisticated slender", group: "Luxury Serif" },

  // --- Cyberpunk Display ---
  { value: "Orbitron", label: "Orbitron — cyberpunk futuristic HUD", group: "Cyberpunk Display" },
  { value: "Rajdhani", label: "Rajdhani — angular mecha display", group: "Cyberpunk Display" },
  { value: "Audiowide", label: "Audiowide — sci-fi techno synthwave", group: "Cyberpunk Display" },
  { value: "Michroma", label: "Michroma — wide modern automotive", group: "Cyberpunk Display" },
  { value: "Syncopate", label: "Syncopate — wide futuristic uppercase", group: "Cyberpunk Display" },
  { value: "Russo One", label: "Russo One — bold athletic impact", group: "Cyberpunk Display" },
  { value: "Oxanium", label: "Oxanium — cyberpunk industrial", group: "Cyberpunk Display" },
  { value: "Chakra Petch", label: "Chakra Petch — robotic square sans", group: "Cyberpunk Display" },
  { value: "Anton", label: "Anton — ultra condensed impact", group: "Cyberpunk Display" },
  { value: "Bebas Neue", label: "Bebas Neue — condensed bold headline", group: "Cyberpunk Display" },
  { value: "Bruno Ace", label: "Bruno Ace — mechanical speed aerodynamic", group: "Cyberpunk Display" },
  { value: "Bruno Ace SC", label: "Bruno Ace SC — racing uppercase display", group: "Cyberpunk Display" },
  { value: "Teko", label: "Teko — ultra tall condensed gothic", group: "Cyberpunk Display" },
  { value: "Faster One", label: "Faster One — velocity speedlines", group: "Cyberpunk Display" },
  { value: "Black Ops One", label: "Black Ops One — military stencil display", group: "Cyberpunk Display" },
  { value: "Megrim", label: "Megrim — cyberpunk wireframe glyphs", group: "Cyberpunk Display" },
  { value: "Press Start 2P", label: "Press Start 2P — 8-bit retro arcade", group: "Cyberpunk Display" },
  { value: "Silkscreen", label: "Silkscreen — crisp pixel typography", group: "Cyberpunk Display" },
  { value: "VT323", label: "VT323 — terminal green phosphor CRT", group: "Cyberpunk Display" },
  { value: "Monoton", label: "Monoton — retro multi-line neon", group: "Cyberpunk Display" },
  { value: "Righteous", label: "Righteous — 1980s retro sci-fi", group: "Cyberpunk Display" },
  { value: "Quantico", label: "Quantico — military digital packaging", group: "Cyberpunk Display" },

  // --- Retro Mono ---
  { value: "JetBrains Mono Variable", label: "JetBrains Mono — pristine developer mono", group: "Retro Mono" },
  { value: "Fira Code", label: "Fira Code — ligature coding mono", group: "Retro Mono" },
  { value: "Space Mono", label: "Space Mono — expressive 1960s typewriter", group: "Retro Mono" },
  { value: "IBM Plex Mono", label: "IBM Plex Mono — technical industrial mono", group: "Retro Mono" },
  { value: "Roboto Mono", label: "Roboto Mono — clean legible mono", group: "Retro Mono" },
  { value: "Source Code Pro", label: "Source Code Pro — balanced terminal mono", group: "Retro Mono" },
  { value: "Share Tech Mono", label: "Share Tech Mono — digital readout", group: "Retro Mono" },
  { value: "Ubuntu Mono", label: "Ubuntu Mono — humanistic monospaced", group: "Retro Mono" },
  { value: "Courier Prime", label: "Courier Prime — vintage screenplay typewriter", group: "Retro Mono" },
  { value: "Overpass Mono", label: "Overpass Mono — highway sign mono", group: "Retro Mono" },
  { value: "Anonymous Pro", label: "Anonymous Pro — hardcore hacker coder", group: "Retro Mono" },
  { value: "Nova Mono", label: "Nova Mono — eccentric monospaced", group: "Retro Mono" },
  { value: "Major Mono Display", label: "Major Mono Display — geometric abstract", group: "Retro Mono" },
  { value: "Syne Mono", label: "Syne Mono — artful nonconformist mono", group: "Retro Mono" },
  { value: "Inconsolata", label: "Inconsolata — clear monolinear code", group: "Retro Mono" },
  { value: "Cutive Mono", label: "Cutive Mono — vintage manual typewriter", group: "Retro Mono" },

  // --- Calligraphy / Handwriting ---
  { value: "Caveat Variable", label: "Caveat — lively casual handwriting", group: "Calligraphy & Handwriting" },
  { value: "Dancing Script", label: "Dancing Script — fluid bouncing cursive", group: "Calligraphy & Handwriting" },
  { value: "Pacifico", label: "Pacifico — surf brush script", group: "Calligraphy & Handwriting" },
  { value: "Great Vibes", label: "Great Vibes — flowing luxury calligraphy", group: "Calligraphy & Handwriting" },
  { value: "Sacramento", label: "Sacramento — delicate monoline script", group: "Calligraphy & Handwriting" },
  { value: "Allura", label: "Allura — stylized formal calligraphy", group: "Calligraphy & Handwriting" },
  { value: "Alex Brush", label: "Alex Brush — flowing ribbon script", group: "Calligraphy & Handwriting" },
  { value: "Marck Script", label: "Marck Script — felt-tip casual cursive", group: "Calligraphy & Handwriting" },
  { value: "Satisfy", label: "Satisfy — classic signage brush script", group: "Calligraphy & Handwriting" },
  { value: "Shadows Into Light", label: "Shadows Into Light — neat personal handwriting", group: "Calligraphy & Handwriting" },
  { value: "Yellowtail", label: "Yellowtail — 1930s sign painter script", group: "Calligraphy & Handwriting" },
  { value: "Kalam", label: "Kalam — warm marker pen script", group: "Calligraphy & Handwriting" },
  { value: "Courgette", label: "Courgette — medium contrast brush script", group: "Calligraphy & Handwriting" },
  { value: "Pinyon Script", label: "Pinyon Script — romantic high-society script", group: "Calligraphy & Handwriting" },
  { value: "Kaushan Script", label: "Kaushan Script — textured rustic brush", group: "Calligraphy & Handwriting" },
  { value: "Homemade Apple", label: "Homemade Apple — handwritten chalk cursive", group: "Calligraphy & Handwriting" },
  { value: "Reenie Beanie", label: "Reenie Beanie — loose ballpoint scrawl", group: "Calligraphy & Handwriting" },
  { value: "Nothing You Could Do", label: "Nothing You Could Do — natural ink handwriting", group: "Calligraphy & Handwriting" },
  { value: "Josefin Sans Variable", label: "Josefin Sans — art deco geometric", group: "Calligraphy & Handwriting" },

  // --- System & Universal ---
  { value: "Segoe UI", label: "Segoe UI — Windows default", group: "System & Universal" },
  { value: "Georgia", label: "Georgia — system serif", group: "System & Universal" },
  { value: "Trebuchet MS", label: "Trebuchet MS — system sans", group: "System & Universal" },
  { value: "Verdana", label: "Verdana — system wide", group: "System & Universal" },
  { value: "Consolas", label: "Consolas — system monospace", group: "System & Universal" },
  { value: "Arial", label: "Arial — system clean", group: "System & Universal" },
];

const BACKGROUND_MODES = [
  { value: "glass", label: "Frosted Glass" },
  { value: "crystal", label: "Crystal Acrylic Pill" },
  { value: "svg", label: "SVG Vector Artwork (69 Artworks)" },
  { value: "gradient", label: "Gradient" },
  { value: "solid", label: "Solid color" },
  { value: "artwork", label: "Album artwork" },
  { value: "image", label: "Custom image" },
  { value: "blur", label: "Heavy blur" },
  { value: "transparent", label: "Pure Floating HUD" },
];

const PRESETS = ANIMATION_PRESETS.filter((preset) => preset.value !== "custom");

export function OverlayEditorPage() {
  const navigate = useNavigate();
  const settings = useAppStore((state) => state.settings);
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const overlay = useAppStore((state) => state.overlay);
  const monitors = useAppStore((state) => state.monitors);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const showToast = useAppStore((state) => state.showToast);
  const position = usePlaybackClock();
  const [tab, setTab] = useState<Tab>("type");
  const [animationCategory, setAnimationCategory] = useState<AnimationCategory | "all">("all");
  const [svgCategory, setSvgCategory] = useState<SvgBackground["category"] | "all">("all");
  const [svgSearch, setSvgSearch] = useState("");
  const [width, setWidth] = useState(settings.overlay.width);
  const [height, setHeight] = useState(settings.overlay.height);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const { typography, layout, background, animation } = settings.style;

  const filteredSvgBackgrounds = useMemo(() => {
    let list = SVG_BACKGROUNDS;
    if (svgCategory !== "all") {
      list = list.filter((bg) => bg.category === svgCategory);
    }
    if (svgSearch.trim()) {
      const q = svgSearch.trim().toLowerCase();
      list = list.filter(
        (bg) => bg.name.toLowerCase().includes(q) || bg.category.toLowerCase().includes(q),
      );
    }
    return list;
  }, [svgCategory, svgSearch]);

  const filteredPresets = useMemo(
    () => (animationCategory === "all" ? PRESETS : PRESETS.filter((p) => p.category === animationCategory)),
    [animationCategory],
  );

  useEffect(() => {
    setWidth(settings.overlay.width);
    setHeight(settings.overlay.height);
  }, [settings.overlay.width, settings.overlay.height]);

  useEffect(() => {
    if (width === settings.overlay.width && height === settings.overlay.height) return;
    const timer = setTimeout(() => {
      updateSettings({ overlay: { width, height } });
      ipc.overlayBounds(overlay.x, overlay.y, width, height).catch(() => undefined);
    }, 320);
    return () => clearTimeout(timer);
  }, [width, height, settings.overlay.width, settings.overlay.height, overlay.x, overlay.y, updateSettings]);

  const patchType = (patch: Partial<typeof typography>) =>
    updateSettings({ style: { typography: patch } });
  const patchLayout = (patch: Partial<typeof layout>) => updateSettings({ style: { layout: patch } });
  const patchBackground = (patch: Partial<typeof background>) =>
    updateSettings({ style: { background: patch } });
  const patchMotion = (patch: Partial<typeof animation>) =>
    updateSettings({ style: { animation: patch } });
  const patchOverlay = (patch: Partial<Settings["overlay"]>) => updateSettings({ overlay: patch });
  const orbs = settings.orbs ?? defaults.orbs;
  const patchOrbs = (patch: Partial<typeof orbs>) => updateSettings({ orbs: patch });

  const resetStyle = () => {
    updateSettings({ style: defaults.style, themeId: "custom" });
    showToast({ tone: "info", title: "Style reset", message: "Overlay settings restored to defaults." });
  };

  const setMonitor = (value: string) => {
    ipc.overlayMonitor(value).catch((error) =>
      showToast({ tone: "error", title: "Could not switch monitor", message: String(error) }),
    );
  };

  const pickImage = () => fileRef.current?.click();

  const loadImage = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      showToast({ tone: "error", title: "Image too large", message: "Choose an image smaller than 6 MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      patchBackground({ image: String(reader.result), mode: "image" });
    };
    reader.readAsDataURL(file);
  };

  const toggleVisible = () => {
    ipc.overlayToggle().catch((error) =>
      showToast({ tone: "error", title: "Overlay", message: String(error) }),
    );
  };

  return (
    <div className="relative min-h-full space-y-6">
      {/* Blueprint Dot-Matrix Isometric Grid Background */}
      <OverlayGridCanvas />

      <div className="relative z-10 space-y-6">
        <SectionHeading
          eyebrow="Design surface"
          title="Overlay Editor"
          subtitle="Shape every detail of the floating lyric window. Changes preview instantly and save automatically."
          actions={
            <>
              <SyncHealthBadge />
              <button type="button" className="btn" onClick={resetStyle}>
                <RotateCcw size={13} /> Reset
              </button>
              <button type="button" className="btn" onClick={() => navigate("themes")}>
                <Sparkles size={13} /> Themes
              </button>
              <button type="button" className={cn("btn", overlay.visible && "btn-primary")} onClick={toggleVisible}>
                {overlay.visible ? <EyeOff size={14} /> : <Eye size={14} />}
                {overlay.visible ? "Hide overlay" : "Show overlay"}
              </button>
            </>
          }
        />

        {/* Interactive Desktop Simulation Stage with Dimension Calipers Badge & Precision Controls */}
        <div className="panel relative overflow-hidden rounded-[24px] border border-cyan-500/20 bg-[#070913]/70 p-0 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.02] px-5 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="section-label text-cyan-300">Desktop Simulation</span>
              <Badge tone={overlay.visible ? "teal" : undefined}>{overlay.visible ? "Live on Desktop" : "Simulated Stage"}</Badge>

              {/* Dimension Calipers Badge */}
              <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-0.5 text-[10.5px] font-mono text-cyan-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>CALIPERS: {width} × {height} px</span>
                <span className="text-cyan-500/50">|</span>
                <span>{(width / Math.max(1, height)).toFixed(2)}:1</span>
              </div>
            </div>

            {/* Quick Precision Presets */}
            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-[10px] font-medium text-[#7c83a0]">Presets:</span>
              {[
                { label: "Compact", w: 680, h: 180 },
                { label: "Standard", w: 880, h: 220 },
                { label: "Wide", w: 1080, h: 250 },
                { label: "Cinema", w: 1280, h: 320 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[10px] font-medium transition",
                    width === preset.w && height === preset.h
                      ? "border border-cyan-500/40 bg-cyan-500/25 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                      : "border border-white/[0.05] bg-white/[0.04] text-[#8e95aa] hover:bg-white/[0.08] hover:text-white",
                  )}
                  onClick={() => updateSettings({ overlay: { width: preset.w, height: preset.h } })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Precision Simulation Stage with Caliper Ruler Ticks */}
          <div className="relative bg-[#04050a] p-4 sm:p-6">
            <div className="mb-2 flex select-none items-center justify-between px-2 text-[9px] font-mono text-cyan-400/40">
              <span>0px</span>
              <span>25%</span>
              <span>50% (CENTER)</span>
              <span>75%</span>
              <span>{width}px</span>
            </div>

            <OverlayPreview
              settings={settings}
              lyrics={lyrics}
              media={media}
              positionMs={position}
              playing={media.playing}
              className="h-[250px] w-full sm:h-[300px]"
              radius={14}
            />
          </div>
        </div>

      <div className="grid grid-cols-12 gap-5">
        <section className="col-span-12 space-y-5 xl:col-span-4">
          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Window</span>
              </div>
              <button type="button" className="btn btn-xs" onClick={() => ipc.overlayRecenter().catch(() => undefined)}>
                <Move size={11} /> Recenter
              </button>
            </div>

            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Visible" hint="Show the overlay on your desktop">
                <Switch
                  checked={overlay.visible}
                  onChange={() => {
                    if (overlay.visible) ipc.overlayHide().catch(() => undefined);
                    else ipc.overlayShow().catch(() => undefined);
                  }}
                />
              </SettingRow>
              <SettingRow title="Click-through" hint="Let mouse clicks pass to apps below">
                <Switch
                  checked={settings.overlay.clickThrough}
                  onChange={(value) => ipc.overlayClickThrough(value).catch(() => undefined)}
                />
              </SettingRow>
              <SettingRow title="Lock position" hint="Prevent accidental dragging">
                <Switch
                  checked={settings.overlay.lockPosition}
                  onChange={(value) => ipc.overlayLocked(value).catch(() => undefined)}
                />
              </SettingRow>
              <SettingRow title="Always on top">
                <Switch
                  checked={settings.overlay.alwaysOnTop}
                  onChange={(value) => ipc.overlayAlwaysOnTop(value).catch(() => undefined)}
                />
              </SettingRow>
              <SettingRow title="Hide from taskbar">
                <Switch checked={settings.overlay.hideFromTaskbar} onChange={(value) => patchOverlay({ hideFromTaskbar: value })} />
              </SettingRow>
              <SettingRow title="Auto show on play">
                <Switch checked={settings.overlay.autoShow} onChange={(value) => patchOverlay({ autoShow: value })} />
              </SettingRow>
              <SettingRow title="Hide when paused">
                <Switch checked={settings.overlay.hideWhenPaused} onChange={(value) => patchOverlay({ hideWhenPaused: value })} />
              </SettingRow>
              <SettingRow title="Hide when stopped">
                <Switch checked={settings.overlay.hideWhenStopped} onChange={(value) => patchOverlay({ hideWhenStopped: value })} />
              </SettingRow>
            </div>

            <div className="mt-4 space-y-3 border-t border-white/[0.055] pt-4">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-[#7d8399]">
                  <Monitor size={11} /> Monitor
                </div>
                <Select
                  value={settings.overlay.monitor}
                  onChange={setMonitor}
                  options={[
                    { value: "primary", label: "Primary monitor" },
                    ...monitors.map((monitor) => ({
                      value: monitor.name,
                      label: `${monitor.label}${monitor.isPrimary ? " (primary)" : ""} · ${monitor.width}×${monitor.height}`,
                    })),
                  ]}
                />
              </div>
              <SliderRow label="Width" value={width} min={320} max={1920} step={10} unit="px" onChange={setWidth} />
              <SliderRow label="Height" value={height} min={120} max={720} step={5} unit="px" onChange={setHeight} />
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 text-[10px] text-[#656b80]">
                  {settings.overlay.lockPosition ? <Lock size={10} /> : <Unlock size={10} />}
                  {settings.overlay.lockPosition ? "Position locked" : "Drag the grip to move"}
                </span>
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Wand2 size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Quick actions</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" className="btn btn-xs" onClick={() => navigate("animation-studio")}>
                <Sparkles size={11} /> Animation
              </button>
              <button type="button" className="btn btn-xs" onClick={() => navigate("appearance")}>
                <SlidersHorizontal size={11} /> App style
              </button>
              <button type="button" className="btn btn-xs" onClick={() => navigate("shortcuts")}>
                <Move size={11} /> Shortcuts
              </button>
              <button type="button" className="btn btn-xs" onClick={() => navigate("lyrics-studio")}>
                <Type size={11} /> Lyrics
              </button>
            </div>
          </div>
        </section>

        <section className="col-span-12 xl:col-span-8">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.055] px-5 py-3">
              <Segmented
                value={tab}
                onChange={setTab}
                options={[
                  { value: "type", label: "Typography" },
                  { value: "layout", label: "Layout" },
                  { value: "background", label: "Background" },
                  { value: "motion", label: "Motion" },
                  { value: "orbs", label: "Immersive Orbs" },
                ]}
              />
              <span className="hidden text-[9.5px] text-[#4e5468] sm:block">Auto-saved</span>
            </div>

            <div className="p-5">
              {tab === "type" && (
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-[10px] text-[#7d8399]">Type styles</div>
                      <div className="text-[9.5px] text-[#4e5468]">One click sets the whole type voice</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
                      {TYPOGRAPHY_PRESETS.map((preset) => {
                        const active =
                          typography.fontFamily === preset.style.fontFamily &&
                          typography.fontWeight === preset.style.fontWeight &&
                          typography.gradientText === (preset.style.gradientText ?? false);
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => patchType(preset.style)}
                            className={cn(
                              "relative rounded-[11px] border px-3 py-2.5 text-left transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.985]",
                              active
                                ? "border-[#8e9cff]/40 bg-[#8e9cff]/10 shadow-[0_2px_12px_rgba(142,156,255,0.08)]"
                                : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.13] hover:bg-white/[0.04]",
                            )}
                          >
                            {active && (
                              <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#8e9cff]/20 text-[#c7ccff]">
                                <Check size={10} strokeWidth={2.5} />
                              </span>
                            )}
                            <span
                              className={cn(
                                "block truncate text-[13px] leading-tight pr-4",
                                active ? "text-[#dde2ff]" : "text-[#c3c8d9]",
                              )}
                              style={{
                                fontFamily: preset.style.fontFamily,
                                fontWeight: preset.style.fontWeight,
                                letterSpacing: preset.style.letterSpacing,
                              }}
                            >
                              {preset.label}
                            </span>
                            <span className="mt-1 block truncate text-[9.5px] text-[#656b80]">
                              {preset.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-white/[0.055] pt-4 lg:grid-cols-2">
                    <div>
                      <div className="mb-1.5 text-[10px] text-[#7d8399]">Font family</div>
                      <Select value={typography.fontFamily} onChange={(value) => patchType({ fontFamily: value })} options={FONTS} />
                    </div>
                    <div>
                      <div className="mb-1.5 text-[10px] text-[#7d8399]">Alignment</div>
                      <Segmented<TextAlign>
                        value={typography.align}
                        onChange={(value) => patchType({ align: value })}
                        options={[
                          { value: "left", label: "Left", icon: <AlignLeft size={11} /> },
                          { value: "center", label: "Center", icon: <AlignCenter size={11} /> },
                          { value: "right", label: "Right", icon: <AlignRight size={11} /> },
                        ]}
                        className="w-full [&>button]:flex-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
                    <SliderRow label="Font size" value={typography.fontSize} min={16} max={84} unit="px" onChange={(value) => patchType({ fontSize: value })} />
                    <SliderRow label="Font weight" value={typography.fontWeight} min={300} max={800} step={50} onChange={(value) => patchType({ fontWeight: value })} />
                    <SliderRow label="Letter spacing" value={typography.letterSpacing} min={-2} max={6} step={0.1} unit="px" onChange={(value) => patchType({ letterSpacing: value })} />
                    <SliderRow label="Line height" value={typography.lineHeight} min={1} max={2} step={0.02} unit="×" onChange={(value) => patchType({ lineHeight: value })} />
                    <SliderRow label="Inactive visibility" value={typography.inactiveOpacity} min={0.05} max={0.9} step={0.01} format={(value) => `${Math.round(value * 100)}%`} onChange={(value) => patchType({ inactiveOpacity: value })} />
                    <SliderRow label="Text opacity" value={typography.textOpacity} min={0.3} max={1} step={0.01} format={(value) => `${Math.round(value * 100)}%`} onChange={(value) => patchType({ textOpacity: value })} />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <ColorField label="Active" value={typography.activeColor} onChange={(value) => patchType({ activeColor: value })} />
                    <ColorField label="Inactive" value={typography.inactiveColor} onChange={(value) => patchType({ inactiveColor: value })} />
                    <ColorField label="Text" value={typography.textColor} onChange={(value) => patchType({ textColor: value })} />
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-white/[0.055] pt-4 lg:grid-cols-2">
                    <div className="space-y-3">
                      <SettingRow title="Gradient active text" hint="Blend two colors across highlighted lines" className="py-0">
                        <Switch checked={typography.gradientText} onChange={(value) => patchType({ gradientText: value })} />
                      </SettingRow>
                      {typography.gradientText && (
                        <div className="space-y-2 pl-1">
                          <div className="flex items-center gap-3">
                            <ColorField label="From" value={typography.gradientFrom} onChange={(value) => patchType({ gradientFrom: value })} />
                            <div
                              className="h-6 flex-1 rounded-md border border-white/10"
                              style={{
                                background: `linear-gradient(90deg, ${typography.gradientFrom}, ${typography.gradientTo})`,
                              }}
                            />
                            <ColorField label="To" value={typography.gradientTo} onChange={(value) => patchType({ gradientTo: value })} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      <SettingRow title="Text shadow" hint="Keeps lyrics readable over any background" className="py-0">
                        <Switch checked={typography.textShadow} onChange={(value) => patchType({ textShadow: value })} />
                      </SettingRow>
                      {typography.textShadow && (
                        <SliderRow label="Shadow softness" value={typography.shadowBlur} min={0} max={60} unit="px" onChange={(value) => patchType({ shadowBlur: value })} />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-white/[0.055] pt-4 lg:grid-cols-2">
                    <SettingRow title="Text outline" hint="A thin stroke around each lyric" className="py-0">
                      <Switch checked={typography.textOutline} onChange={(value) => patchType({ textOutline: value })} />
                    </SettingRow>
                    {typography.textOutline && (
                      <div className="flex items-center gap-3">
                        <SliderRow label="Outline width" value={typography.outlineWidth} min={0.5} max={4} step={0.5} unit="px" onChange={(value) => patchType({ outlineWidth: value })} />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === "layout" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
                    <SliderRow label="Visible lines" value={layout.visibleLines} min={1} max={9} onChange={(value) => patchLayout({ visibleLines: value })} />
                    <SliderRow label="Line spacing" value={layout.lineGap} min={0} max={60} unit="px" onChange={(value) => patchLayout({ lineGap: value })} />
                    <SliderRow label="Active line position" value={layout.activePosition} min={0.2} max={0.8} step={0.01} format={(value) => `${Math.round(value * 100)}% from top`} onChange={(value) => patchLayout({ activePosition: value })} />
                    <SliderRow label="Text width" value={layout.maxWidth} min={50} max={100} unit="%" onChange={(value) => patchLayout({ maxWidth: value })} />
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 border-t border-white/[0.055] pt-3 lg:grid-cols-2">
                    {[
                      { key: "showArtwork" as const, title: "Album artwork", hint: "Small cover in the header" },
                      { key: "showTitle" as const, title: "Track title", hint: "Show the song name" },
                      { key: "showArtist" as const, title: "Artist name", hint: "Show who is playing" },
                      { key: "showAlbum" as const, title: "Album name", hint: "Include album metadata" },
                      { key: "showProgress" as const, title: "Progress bar", hint: "Thin playback indicator" },
                      { key: "blurInactive" as const, title: "Blur inactive lines", hint: "Adds depth to upcoming lyrics" },
                    ].map((row) => (
                      <SettingRow key={row.key} title={row.title} hint={row.hint}>
                        <Switch checked={layout[row.key]} onChange={(value) => patchLayout({ [row.key]: value })} />
                      </SettingRow>
                    ))}
                  </div>
                </div>
              )}

              {tab === "background" && (
                <div className="space-y-4">
                  {/* Curated Surface Presets */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7d8399]">
                        Curated Surface Presets
                      </div>
                      <div className="text-[9.5px] text-[#4e5468]">Instant aesthetic backdrops</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        {
                          id: "crystal",
                          label: "💎 Crystal Pill",
                          description: "Acrylic glass pill with specular hairline & inner glow",
                          active: background.mode === "crystal",
                          apply: () => {
                            patchBackground({
                              mode: "crystal",
                              opacity: 0.38,
                              blur: 34,
                              radius: 28,
                              border: true,
                              borderColor: "rgba(255, 255, 255, 0.22)",
                              borderWidth: 1,
                              padding: 24,
                              vignette: false,
                            });
                            patchType({
                              textShadow: true,
                              shadowBlur: 20,
                            });
                          },
                        },
                        {
                          id: "hud",
                          label: "🌌 Pure HUD",
                          description: "Zero backdrop with 3-layer deep contrast shadow",
                          active: background.mode === "transparent" && background.opacity === 0,
                          apply: () => {
                            patchBackground({
                              mode: "transparent",
                              opacity: 0,
                              blur: 0,
                              radius: 20,
                              border: false,
                              vignette: false,
                            });
                            patchType({
                              textShadow: true,
                              shadowBlur: 30,
                            });
                          },
                        },
                        {
                          id: "svg",
                          label: "🎨 Vector Art",
                          description: "69 generative lightweight SVG backgrounds",
                          active: background.mode === "svg" || (background.mode === "image" && Boolean(background.image?.startsWith("svg-"))),
                          apply: () => {
                            patchBackground({
                              mode: "svg",
                              image: background.image?.startsWith("svg-") ? background.image : "svg-shibuya-rain",
                              opacity: 0.95,
                              artworkTint: 0.88,
                              radius: 24,
                              border: true,
                              borderColor: "rgba(255, 255, 255, 0.15)",
                              borderWidth: 1,
                            });
                          },
                        },
                        {
                          id: "glass",
                          label: "✨ Frosted Glass",
                          description: "Classic high-diffusion backdrop blur & subtle border",
                          active: background.mode === "glass",
                          apply: () => {
                            patchBackground({
                              mode: "glass",
                              opacity: 0.65,
                              blur: 24,
                              radius: 20,
                              border: true,
                              borderColor: "rgba(255, 255, 255, 0.12)",
                              borderWidth: 1,
                            });
                          },
                        },
                      ].map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={preset.active}
                          onClick={preset.apply}
                          className={cn(
                            "relative rounded-[11px] border px-3 py-2.5 text-left transition duration-200 active:scale-[0.985]",
                            preset.active
                              ? "border-[#8e9cff]/40 bg-[#8e9cff]/10 shadow-[0_2px_12px_rgba(142,156,255,0.08)]"
                              : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.13] hover:bg-white/[0.04]",
                          )}
                        >
                          {preset.active && (
                            <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#8e9cff]/20 text-[#c7ccff]">
                              <Check size={10} strokeWidth={2.5} />
                            </span>
                          )}
                          <span
                            className={cn(
                              "block truncate text-[12.5px] font-medium leading-tight pr-4",
                              preset.active ? "text-[#dde2ff]" : "text-[#c3c8d9]",
                            )}
                          >
                            {preset.label}
                          </span>
                          <span className="mt-1 block text-[9.5px] text-[#656b80] line-clamp-2 leading-relaxed">
                            {preset.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-white/[0.055] pt-4 lg:grid-cols-2">
                    <div>
                      <div className="mb-1.5 text-[10px] text-[#7d8399]">Background style</div>
                      <Select value={background.mode} onChange={(value) => patchBackground({ mode: value })} options={BACKGROUND_MODES} />
                    </div>
                    <div>
                      <div className="mb-1.5 text-[10px] text-[#7d8399]">Surface opacity</div>
                      <Slider
                        value={background.opacity}
                        min={0}
                        max={1}
                        step={0.01}
                        onChange={(value) => patchBackground({ opacity: value })}
                        className="mt-2.5"
                      />
                    </div>
                  </div>

                  {background.mode === "solid" && (
                    <ColorField label="Surface color" value={background.color} onChange={(value) => patchBackground({ color: value })} />
                  )}

                  {(background.mode === "gradient" || background.mode === "glass" || background.mode === "blur") && (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <div className="flex items-center gap-3">
                        <ColorField label="From" value={background.gradientFrom} onChange={(value) => patchBackground({ gradientFrom: value })} />
                        <ColorField label="To" value={background.gradientTo} onChange={(value) => patchBackground({ gradientTo: value })} />
                      </div>
                      <SliderRow label="Gradient angle" value={background.gradientAngle} min={0} max={360} unit="°" onChange={(value) => patchBackground({ gradientAngle: value })} />
                    </div>
                  )}

                  {(background.mode === "glass" || background.mode === "blur" || background.mode === "crystal") && (
                    <SliderRow label="Backdrop blur" value={background.blur} min={0} max={60} unit="px" onChange={(value) => patchBackground({ blur: value })} />
                  )}

                  {background.mode === "transparent" && (
                    <div className="rounded-xl border border-[#8e9cff]/20 bg-[#8e9cff]/5 p-3 text-[11px] text-[#c0c6e0] leading-relaxed">
                      <div className="font-medium text-white mb-0.5">Pure Minimal Floating HUD Active</div>
                      Lyrics float with zero surface opacity. Built-in dynamic 3-layer deep contrast shadow and micro-hairline stroke keep text razor-sharp over any bright, dark, or busy wallpaper.
                    </div>
                  )}

                  {(background.mode === "artwork" || background.mode === "image" || background.mode === "svg") && (
                    <div className="space-y-3">
                      <SliderRow label="Artwork / image strength" value={background.artworkTint} min={0} max={1} step={0.01} format={(value) => `${Math.round(value * 100)}%`} onChange={(value) => patchBackground({ artworkTint: value })} />
                      {background.mode === "image" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(event) => loadImage(event.target.files?.[0])}
                          />
                          <button type="button" className="btn btn-xs" onClick={pickImage}>
                            <ImageIcon size={11} /> Choose image
                          </button>
                          {background.image && (
                            <button type="button" className="btn btn-danger btn-xs" onClick={() => patchBackground({ image: null })}>
                              Remove
                            </button>
                          )}
                          <span className="text-[9.5px] text-[#4e5468]">Stored locally · up to 6 MB</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SVG Vector Artwork Gallery */}
                  {(background.mode === "svg" || background.mode === "image" || Boolean(background.image?.startsWith("svg-"))) && (
                    <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
                            <Sparkles size={13} className="text-[#8e9cff]" />
                            Generative Vector Gallery ({SVG_BACKGROUNDS.length} Artworks)
                          </div>
                          <div className="text-[10px] text-[#7d8399]">
                            100% lightweight inline SVGs — zero external asset network requests
                          </div>
                        </div>
                        <div className="relative w-full sm:w-56">
                          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#616880]" />
                          <input
                            type="text"
                            value={svgSearch}
                            onChange={(e) => setSvgSearch(e.target.value)}
                            placeholder="Filter 69 artworks..."
                            className="w-full rounded-lg border border-white/[0.08] bg-black/40 py-1.5 pl-8 pr-3 text-[11px] text-white placeholder-[#52586e] outline-none transition focus:border-[#8e9cff]/50"
                          />
                        </div>
                      </div>

                      {/* Category filter tabs */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setSvgCategory("all")}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10.5px] font-medium transition",
                            svgCategory === "all"
                              ? "border border-[#8e9cff]/40 bg-[#8e9cff]/20 text-[#c7ccff] shadow-[0_0_12px_rgba(142,156,255,0.15)]"
                              : "border border-white/[0.06] bg-white/[0.02] text-[#868d9f] hover:bg-white/[0.05] hover:text-white",
                          )}
                        >
                          All <span className="text-[9px] opacity-60">({SVG_BACKGROUNDS.length})</span>
                        </button>
                        {SVG_CATEGORIES.map((cat) => {
                          const isSelected = svgCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setSvgCategory(cat.id)}
                              className={cn(
                                "rounded-full px-2.5 py-1 text-[10.5px] font-medium transition",
                                isSelected
                                  ? "border border-[#8e9cff]/40 bg-[#8e9cff]/20 text-[#c7ccff] shadow-[0_0_12px_rgba(142,156,255,0.15)]"
                                  : "border border-white/[0.06] bg-white/[0.02] text-[#868d9f] hover:bg-white/[0.05] hover:text-white",
                              )}
                            >
                              {cat.label} <span className="text-[9px] opacity-60">({cat.count})</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Gallery Grid */}
                      <div className="grid max-h-[340px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
                        {filteredSvgBackgrounds.map((bg) => {
                          const isSelected = background.image === bg.id || background.image === bg.svg;
                          return (
                            <button
                              key={bg.id}
                              type="button"
                              onClick={() => {
                                patchBackground({
                                  mode: "svg",
                                  image: bg.id,
                                  artworkTint: background.artworkTint ?? 0.88,
                                });
                              }}
                              className={cn(
                                "group relative flex flex-col overflow-hidden rounded-lg border text-left transition duration-200",
                                isSelected
                                  ? "border-[#8e9cff] ring-2 ring-[#8e9cff]/40 shadow-[0_4px_16px_rgba(142,156,255,0.2)]"
                                  : "border-white/[0.08] hover:border-white/[0.22] hover:bg-white/[0.03]",
                              )}
                            >
                              <div
                                className="relative aspect-[16/10] w-full overflow-hidden bg-[#080a10] bg-cover bg-center transition-transform duration-300 group-hover:scale-[1.03]"
                                style={{
                                  backgroundImage: `url("${bg.svg}")`,
                                }}
                              >
                                {isSelected && (
                                  <div className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#8e9cff] text-black shadow-md">
                                    <Check size={10} strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                              <div className="w-full bg-[#0b0e17]/90 px-2 py-1.5 backdrop-blur-sm">
                                <div className="truncate text-[11px] font-medium text-white">{bg.name}</div>
                                <div className="flex items-center justify-between text-[9px] text-[#71788e]">
                                  <span className="truncate">{bg.category}</span>
                                  {bg.recommendedFont && (
                                    <span
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        patchType({ fontFamily: bg.recommendedFont });
                                        showToast({ tone: "info", title: "Font Applied", message: `Typography set to ${bg.recommendedFont}` });
                                      }}
                                      className="ml-1 shrink-0 text-[8.5px] text-[#8e9cff] hover:underline cursor-pointer"
                                      title={`Click to set font to ${bg.recommendedFont}`}
                                    >
                                      Font
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-white/[0.055] pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[12px] font-[540] text-[#c3c8d9]">Ambient effect</span>
                      <span className="text-[10px] text-[#6d738a]">Layered visual atmosphere</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {(
                        [
                          { value: "none", label: "None", hint: "Clean" },
                          { value: "aura", label: "Album Aura", hint: "Dual glow" },
                          { value: "aurora-wave", label: "Aurora", hint: "Silk wave" },
                          { value: "starfield", label: "Starfield", hint: "Drift" },
                          { value: "spectrum", label: "Spectrum", hint: "Audio bars" },
                          { value: "film-grain", label: "Film Grain", hint: "Analog" },
                          { value: "scanlines", label: "Scanlines", hint: "CRT" },
                          { value: "spotlight", label: "Spotlight", hint: "Stage" },
                        ] as const
                      ).map((fx) => {
                        const active = (background.effect ?? "none") === fx.value;
                        return (
                          <button
                            key={fx.value}
                            type="button"
                            onClick={() => patchBackground({ effect: fx.value })}
                            className={cn(
                              "flex items-center justify-between rounded-[9px] border px-2.5 py-2 text-left transition-colors",
                              active
                                ? "border-[#8e9cff]/45 bg-[#8e9cff]/12 text-[#dde2ff]"
                                : "border-white/[0.06] bg-white/[0.02] text-[#a4aac0] hover:border-white/[0.14] hover:bg-white/[0.04]",
                            )}
                          >
                            <span className="truncate text-[11px] font-[540]">{fx.label}</span>
                            <span className="ml-1 shrink-0 text-[9px] text-[#6d738a]">{fx.hint}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 border-t border-white/[0.055] pt-3 lg:grid-cols-2">
                    <SettingRow title="Border" hint="Subtle frame around the overlay">
                      <Switch checked={background.border} onChange={(value) => patchBackground({ border: value })} />
                    </SettingRow>
                    <SettingRow title="Vignette" hint="Soften the edges of the surface">
                      <Switch checked={background.vignette} onChange={(value) => patchBackground({ vignette: value })} />
                    </SettingRow>
                    {background.border && (
                      <div className="flex items-center gap-3 py-2">
                        <ColorField label="Border" value={background.borderColor} onChange={(value) => patchBackground({ borderColor: value })} />
                        <div className="w-24">
                          <Slider value={background.borderWidth} min={0} max={4} step={0.5} onChange={(value) => patchBackground({ borderWidth: value })} />
                        </div>
                      </div>
                    )}
                    <SliderRow label="Corner radius" value={background.radius} min={0} max={48} unit="px" onChange={(value) => patchBackground({ radius: value })} />
                    <SliderRow label="Inner padding" value={background.padding} min={0} max={60} unit="px" onChange={(value) => patchBackground({ padding: value })} />
                  </div>
                </div>
              )}

              {tab === "motion" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[12px] font-[520] text-[#c3c8d9]">Animation enabled</div>
                      <div className="text-[10px] text-[#5f6579]">Turn off for a completely still overlay</div>
                    </div>
                    <Switch checked={animation.enabled} onChange={(value) => patchMotion({ enabled: value })} />
                  </div>

                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[10px] text-[#7d8399]">Preset</div>
                      <div className="flex flex-wrap gap-1">
                        {ANIMATION_CATEGORIES.map((cat) => (
                          <button
                            key={cat.value}
                            type="button"
                            onClick={() => setAnimationCategory(cat.value)}
                            className={cn(
                              "h-5 rounded-[6px] px-2 text-[9px] font-[550] uppercase tracking-[0.06em] transition-colors",
                              animationCategory === cat.value
                                ? "bg-[#8e9cff]/15 text-[#c7ccff]"
                                : "text-[#62687e] hover:bg-white/[0.04] hover:text-[#9ea4b9]",
                            )}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto no-scrollbar py-0.5">
                      {filteredPresets.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() =>
                            patchMotion({
                              preset: preset.value,
                              durationMs: preset.durationMs,
                              easing: preset.easing,
                              scaleIntensity: preset.scaleIntensity,
                              blurIntensity: preset.blurIntensity,
                              fadeIntensity: preset.fadeIntensity,
                            })
                          }
                          className={cn(
                            "h-8 rounded-[8px] border px-3 text-[10.5px] font-[520] transition-colors",
                            animation.preset === preset.value
                              ? "border-[#8e9cff]/40 bg-[#8e9cff]/15 text-[#d3d8ff]"
                              : "border-white/[0.07] bg-white/[0.025] text-[#7d8399] hover:bg-white/[0.05]",
                          )}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
                    <SliderRow label="Duration" value={animation.durationMs} min={120} max={1600} step={20} unit="ms" onChange={(value) => patchMotion({ durationMs: value })} />
                    <div className="py-2.5">
                      <div className="mb-1.5 text-[12px] font-[520] text-[#c3c8d9]">Easing</div>
                      <Select
                        value={animation.easing}
                        onChange={(value) => patchMotion({ easing: value })}
                        options={[
                          { value: "cubic-bezier(0.16, 1, 0.3, 1)", label: "Smooth out" },
                          { value: "cubic-bezier(0.22, 1, 0.36, 1)", label: "Ease out quint" },
                          { value: "cubic-bezier(0.34, 1.56, 0.64, 1)", label: "Overshoot" },
                          { value: "ease-in-out", label: "Ease in out" },
                          { value: "linear", label: "Linear" },
                        ]}
                      />
                    </div>
                    <SliderRow label="Scale intensity" value={animation.scaleIntensity} min={0} max={0.25} step={0.005} format={(value) => `${(value * 100).toFixed(1)}%`} onChange={(value) => patchMotion({ scaleIntensity: value })} />
                    <SliderRow label="Inactive blur" value={animation.blurIntensity} min={0} max={20} step={0.5} unit="px" onChange={(value) => patchMotion({ blurIntensity: value })} />
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 border-t border-white/[0.055] pt-3 lg:grid-cols-2">
                    <SettingRow title="Word highlighting" hint="Follow individual word timings when available">
                      <Switch checked={animation.wordHighlight} onChange={(value) => patchMotion({ wordHighlight: value })} />
                    </SettingRow>
                    <div className="py-2.5">
                      <div className="mb-1.5 text-[12px] font-[520] text-[#c3c8d9]">Slide direction</div>
                      <Select
                        value={animation.direction}
                        onChange={(value) => patchMotion({ direction: value as typeof animation.direction })}
                        options={[
                          { value: "up", label: "Up" },
                          { value: "down", label: "Down" },
                          { value: "left", label: "Left" },
                          { value: "right", label: "Right" },
                        ]}
                      />
                    </div>
                  </div>

                  <button type="button" className="btn w-full" onClick={() => navigate("animation-studio")}>
                    <Sparkles size={13} /> Open Animation Studio
                  </button>
                </div>
              )}

              {tab === "orbs" && (
                <div className="space-y-5">
                  {/* Live Interactive Orbs Canvas Preview */}
                  <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.6)]">
                    <GlowingOrbsCanvas
                      orbs={orbs}
                      playing={media.playing}
                      lineProgress={0.4}
                      className="absolute inset-0"
                    />
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] text-white/80 backdrop-blur-md">
                      <Sparkles size={11} className="text-[#8e9cff]" />
                      <span>Live Ambient Preview</span>
                    </div>
                  </div>

                  {/* Preset Palettes */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-[10px] text-[#7d8399]">Ambient Palettes</div>
                      <div className="text-[9.5px] text-[#4e5468]">Instant chromatic combinations</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {[
                        { label: "Cosmic", c1: "#6366f1", c2: "#ec4899" },
                        { label: "Cyberpunk", c1: "#06b6d4", c2: "#8b5cf6" },
                        { label: "Sunset", c1: "#f97316", c2: "#f43f5e" },
                        { label: "Aurora", c1: "#10b981", c2: "#06b6d4" },
                        { label: "Moonlight", c1: "#93c5fd", c2: "#c084fc" },
                      ].map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2 text-left hover:border-white/20 hover:bg-white/10 transition-all"
                          onClick={() => patchOrbs({ color1: p.c1, color2: p.c2 })}
                        >
                          <div className="flex -space-x-1">
                            <span
                              className="h-3.5 w-3.5 rounded-full shadow-xs"
                              style={{ backgroundColor: p.c1 }}
                            />
                            <span
                              className="h-3.5 w-3.5 rounded-full shadow-xs"
                              style={{ backgroundColor: p.c2 }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-white/80">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Configuration Controls */}
                  <div className="divide-y divide-white/[0.055] rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <SettingRow
                      title="Enable Glowing Orbs"
                      hint="Render ambient softly glowing orbs when overlay expands to full-screen"
                    >
                      <Switch checked={orbs.enabled} onChange={(val) => patchOrbs({ enabled: val })} />
                    </SettingRow>

                    <SettingRow
                      title="Orb Count"
                      hint="Single focus orb or dual harmonic Lissajous orbs"
                    >
                      <Segmented
                        value={String(orbs.count)}
                        onChange={(val) => patchOrbs({ count: (Number(val) === 1 ? 1 : 2) as 1 | 2 })}
                        options={[
                          { value: "1", label: "1 Orb" },
                          { value: "2", label: "2 Orbs" },
                        ]}
                      />
                    </SettingRow>

                    <SettingRow title="Primary Orb Color" hint="Inner chromatic core for primary orb">
                      <ColorField
                        value={orbs.color1}
                        onChange={(val) => patchOrbs({ color1: val })}
                      />
                    </SettingRow>

                    {orbs.count >= 2 && (
                      <SettingRow title="Secondary Orb Color" hint="Complementary harmonic drift orb">
                        <ColorField
                          value={orbs.color2}
                          onChange={(val) => patchOrbs({ color2: val })}
                        />
                      </SettingRow>
                    )}

                    <SliderRow
                      label="Drift Speed"
                      value={orbs.speed}
                      min={0.2}
                      max={3.0}
                      step={0.1}
                      format={(val) => `${Number(val).toFixed(1)}x`}
                      onChange={(val) => patchOrbs({ speed: val })}
                    />

                    <SliderRow
                      label="Glow Radius"
                      value={orbs.radius}
                      min={100}
                      max={600}
                      step={10}
                      unit="px"
                      onChange={(val) => patchOrbs({ radius: val })}
                    />

                    <SliderRow
                      label="Soft Blur"
                      value={orbs.blur}
                      min={20}
                      max={120}
                      step={5}
                      unit="px"
                      onChange={(val) => patchOrbs({ blur: val })}
                    />

                    <SettingRow
                      title="Audio Reactive Breathing"
                      hint="Subtly pulse radius and luminous intensity in sync with music playback"
                    >
                      <Switch
                        checked={orbs.musicReactive}
                        onChange={(val) => patchOrbs({ musicReactive: val })}
                      />
                    </SettingRow>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
);
}
