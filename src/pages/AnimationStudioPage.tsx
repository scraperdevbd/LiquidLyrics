import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gauge,
  Layers3,
  Radio,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { useAppStore } from "../stores/app";
import { useNavigate } from "../lib/useNavigate";
import { usePlaybackClock } from "../hooks/usePlaybackClock";
import { OverlayPreview } from "../components/overlay/OverlayPreview";
import { SectionHeading, Segmented, Select, SettingRow, SliderRow, Switch } from "../components/ui";
import {
  ANIMATION_CATEGORIES,
  ANIMATION_PRESETS,
  type AnimationCategory,
} from "../lib/animationPresets";
import defaults from "../defaults";
import { cn } from "../lib/utils";
import type { AnimationStyle } from "../types";

const PRESETS = ANIMATION_PRESETS.filter((preset) => preset.value !== "custom");

const EASINGS = [
  { value: "cubic-bezier(0.16, 1, 0.3, 1)", label: "Smooth out" },
  { value: "cubic-bezier(0.22, 1, 0.36, 1)", label: "Ease out quint" },
  { value: "cubic-bezier(0.34, 1.56, 0.64, 1)", label: "Overshoot" },
  { value: "ease-in-out", label: "Ease in out" },
  { value: "linear", label: "Linear" },
];

const DIRECTIONS = [
  { value: "up", label: "Up", icon: <ArrowUp size={11} /> },
  { value: "down", label: "Down", icon: <ArrowDown size={11} /> },
  { value: "left", label: "Left", icon: <ArrowLeft size={11} /> },
  { value: "right", label: "Right", icon: <ArrowRight size={11} /> },
] as const;

export function AnimationStudioPage() {
  const navigate = useNavigate();
  const settings = useAppStore((state) => state.settings);
  const media = useAppStore((state) => state.media);
  const lyrics = useAppStore((state) => state.lyrics);
  const playing = useAppStore((state) => state.sync.playing);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const showToast = useAppStore((state) => state.showToast);
  const position = usePlaybackClock();

  const animation = settings.style.animation;
  const [category, setCategory] = useState<AnimationCategory | "all">("all");

  const activePreset = useMemo(
    () => ANIMATION_PRESETS.find((preset) => preset.value === animation.preset),
    [animation.preset],
  );
  const visiblePresets = useMemo(
    () => (category === "all" ? PRESETS : PRESETS.filter((preset) => preset.category === category)),
    [category],
  );

  const patch = (next: Partial<AnimationStyle>) =>
    updateSettings({ style: { animation: next } });

  const choosePreset = (preset: (typeof PRESETS)[number]) => {
    patch({
      preset: preset.value,
      durationMs: preset.durationMs,
      easing: preset.easing,
      scaleIntensity: preset.scaleIntensity,
      blurIntensity: preset.blurIntensity,
      fadeIntensity: preset.fadeIntensity,
    });
  };

  const reset = () => {
    patch(defaults.style.animation);
    showToast({ tone: "info", title: "Motion reset", message: "Animation restored to the default Apple preset." });
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Motion"
        title="Animation Studio"
        subtitle="Choose how lyric lines enter, settle and leave. Presets are production-tested; every parameter is live on the overlay."
        actions={
          <>
            <button type="button" className="btn" onClick={reset}>
              <RotateCcw size={13} /> Reset
            </button>
            <button type="button" className="btn" onClick={() => navigate("overlay-editor")}>
              <Layers3 size={13} /> Overlay Editor
            </button>
            <button type="button" className="btn btn-primary" onClick={() => navigate("lyrics-studio")}>
              <Sparkles size={13} /> Lyrics Studio
            </button>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 space-y-5 xl:col-span-7">
          <div className="panel overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="section-label">Live preview</span>
                <span className="badge">{activePreset?.label ?? "Custom"}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn("badge", playing ? "text-[#7ce0cc]" : "text-[#7c83a0]")}>
                  <Radio size={10.5} />
                  {playing ? "Playing" : "Paused"}
                </span>
              </div>
            </div>
            <div className="bg-[#05060a] p-4">
              <OverlayPreview
                settings={settings}
                lyrics={lyrics}
                media={{ ...media, positionMs: position, playing }}
                positionMs={position}
                playing={playing}
                className="h-[300px] w-full sm:h-[340px]"
                radius={14}
              />
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Presets</span>
                <span className="badge">{visiblePresets.length}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {ANIMATION_CATEGORIES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setCategory(item.value)}
                    className={cn(
                      "h-6 rounded-[7px] px-2 text-[9.5px] font-[540] uppercase tracking-[0.08em] transition-colors",
                      category === item.value
                        ? "bg-[#8e9cff]/15 text-[#c3caff]"
                        : "text-[#656b80] hover:bg-white/[0.04] hover:text-[#aeb4c9]",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePresets.map((preset) => {
                const active = animation.preset === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => choosePreset(preset)}
                    className={cn(
                      "rounded-[12px] border p-3 text-left transition-colors",
                      active
                        ? "border-[#8e9cff]/40 bg-[#8e9cff]/10"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.13] hover:bg-white/[0.04]",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className={cn("text-[12px] font-[560]", active ? "text-[#d3d8ff]" : "text-[#c3c8d9]")}>
                        {preset.label}
                      </span>
                      <span className="tabular text-[9px] text-[#565c70]">{preset.durationMs}ms</span>
                    </div>
                    <p className="mt-1 text-[10px] leading-snug text-[#656b80]">{preset.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-span-12 space-y-5 xl:col-span-5">
          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge size={13.5} className="text-[#7c83a0]" />
                <span className="section-label">Timing & feel</span>
              </div>
              <Switch checked={animation.enabled} onChange={(value) => patch({ enabled: value })} />
            </div>

            <div className={cn("mt-2", !animation.enabled && "pointer-events-none opacity-40")}>
              <SliderRow
                label="Duration"
                value={animation.durationMs}
                min={120}
                max={1600}
                step={20}
                unit="ms"
                onChange={(value) => patch({ durationMs: value })}
              />
              <div className="py-2.5">
                <div className="mb-1.5 text-[12px] font-[520] text-[#c3c8d9]">Easing curve</div>
                <Select value={animation.easing} onChange={(value) => patch({ easing: value })} options={EASINGS} />
              </div>
              <div className="py-2.5">
                <div className="mb-1.5 text-[12px] font-[520] text-[#c3c8d9]">Slide direction</div>
                <Segmented
                  value={animation.direction}
                  onChange={(value) => patch({ direction: value })}
                  options={DIRECTIONS.map((direction) => ({ ...direction }))}
                  className="w-full [&>button]:flex-1"
                />
              </div>
              <SliderRow
                label="Scale intensity"
                value={animation.scaleIntensity}
                min={0}
                max={0.25}
                step={0.005}
                format={(value) => `${(value * 100).toFixed(1)}%`}
                onChange={(value) => patch({ scaleIntensity: value })}
              />
              <SliderRow
                label="Blur intensity"
                value={animation.blurIntensity}
                min={0}
                max={20}
                step={0.5}
                unit="px"
                onChange={(value) => patch({ blurIntensity: value })}
              />
              <SliderRow
                label="Fade intensity"
                value={animation.fadeIntensity}
                min={0}
                max={1}
                step={0.01}
                format={(value) => `${Math.round(value * 100)}%`}
                onChange={(value) => patch({ fadeIntensity: value })}
              />
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Sparkles size={13.5} className="text-[#7c83a0]" />
              <span className="section-label">Details</span>
            </div>
            <div className="mt-2 divide-y divide-white/[0.045]">
              <SettingRow title="Word highlighting" hint="Use enhanced LRC word timings">
                <Switch checked={animation.wordHighlight} onChange={(value) => patch({ wordHighlight: value })} />
              </SettingRow>
              <SettingRow title="Animate inactive lines" hint="Subtle depth on surrounding lyrics">
                <Switch
                  checked={settings.style.layout.blurInactive}
                  onChange={(value) => updateSettings({ style: { layout: { blurInactive: value } } })}
                />
              </SettingRow>
              <div className="py-3">
                <div className="mb-1.5 text-[12px] font-[520] text-[#c3c8d9]">Scroll behavior</div>
                <Select
                  value={animation.scrollBehavior}
                  onChange={(value) => patch({ scrollBehavior: value })}
                  options={[
                    { value: "smooth", label: "Smooth" },
                    { value: "spring", label: "Spring" },
                    { value: "instant", label: "Instant snap" },
                    { value: "none", label: "No scrolling" },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <div className="text-[12.5px] font-[550] text-text">Accessibility</div>
            <p className="mt-1 text-[10.5px] leading-relaxed text-faint">
              Reduced motion is respected system-wide. When enabled in App Style, lyric transitions collapse to a simple
              fade so the overlay stays calm and readable.
            </p>
            <button type="button" className="btn mt-3 w-full" onClick={() => navigate("appearance")}>
              Adjust reduced motion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
