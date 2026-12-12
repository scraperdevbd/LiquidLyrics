import type { AnimationPreset, AnimationStyle } from "../types";

export type AnimationCategory = "smooth" | "dynamic" | "cinematic" | "text";

export interface AnimationPresetOption {
  value: AnimationPreset;
  label: string;
  description: string;
  category: AnimationCategory;
  durationMs: number;
  easing: string;
  scaleIntensity: number;
  blurIntensity: number;
  fadeIntensity: number;
}

export const ANIMATION_CATEGORIES: Array<{ value: AnimationCategory | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "smooth", label: "Smooth" },
  { value: "dynamic", label: "Dynamic" },
  { value: "cinematic", label: "Cinematic" },
  { value: "text", label: "Text" },
];

export const ANIMATION_PRESETS: AnimationPresetOption[] = [
  { value: "apple", label: "Apple Music", description: "Soft focus, gentle lift and a calm depth fade", category: "smooth", durationMs: 620, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.045, blurIntensity: 6, fadeIntensity: 0.55 },
  { value: "fade", label: "Classic Fade", description: "Clean opacity-only transitions", category: "smooth", durationMs: 520, easing: "ease-in-out", scaleIntensity: 0, blurIntensity: 0, fadeIntensity: 0.5 },
  { value: "slide", label: "Directional Slide", description: "Lines glide in from the chosen direction", category: "dynamic", durationMs: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0, blurIntensity: 2, fadeIntensity: 0.55 },
  { value: "float", label: "Floating Lines", description: "Light vertical drift with a quiet fade", category: "smooth", durationMs: 740, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.02, blurIntensity: 8, fadeIntensity: 0.5 },
  { value: "karaoke", label: "Karaoke Fill", description: "The active line fills as the track progresses", category: "text", durationMs: 320, easing: "linear", scaleIntensity: 0, blurIntensity: 0, fadeIntensity: 0.3 },
  { value: "word", label: "Word Flow", description: "Progressive word-by-word highlighting", category: "text", durationMs: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.02, blurIntensity: 0, fadeIntensity: 0.3 },
  { value: "scale", label: "Focus Scale", description: "The active line grows while others recede", category: "dynamic", durationMs: 560, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", scaleIntensity: 0.07, blurIntensity: 3, fadeIntensity: 0.55 },
  { value: "blur", label: "Depth Blur", description: "Out-of-focus lines fade into depth", category: "cinematic", durationMs: 680, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.01, blurIntensity: 12, fadeIntensity: 0.45 },
  { value: "elastic", label: "Elastic Pop", description: "A springy entrance with soft overshoot", category: "dynamic", durationMs: 820, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", scaleIntensity: 0.11, blurIntensity: 1, fadeIntensity: 0.4 },
  { value: "cinematic-fade", label: "Cinematic Fade", description: "Slow, dramatic fade with vertical drift", category: "cinematic", durationMs: 900, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", scaleIntensity: 0.015, blurIntensity: 4, fadeIntensity: 0.8 },
  { value: "liquid-motion", label: "Liquid Motion", description: "Fluid movement with a subtle blur trail", category: "smooth", durationMs: 760, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", scaleIntensity: 0.04, blurIntensity: 5, fadeIntensity: 0.7 },
  { value: "smooth-vertical", label: "Smooth Vertical", description: "A restrained vertical scroll", category: "smooth", durationMs: 600, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.025, blurIntensity: 2, fadeIntensity: 0.6 },
  { value: "floating-typography", label: "Floating Type", description: "Airy offset and layered typography", category: "smooth", durationMs: 780, easing: "cubic-bezier(0.23, 1, 0.32, 1)", scaleIntensity: 0.03, blurIntensity: 3, fadeIntensity: 0.65 },
  { value: "blur-reveal", label: "Blur Reveal", description: "Lines sharpen from a soft blur", category: "cinematic", durationMs: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.02, blurIntensity: 9, fadeIntensity: 0.5 },
  { value: "dynamic-scale", label: "Dynamic Scale", description: "Strong scale contrast on the active line", category: "dynamic", durationMs: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.14, blurIntensity: 2, fadeIntensity: 0.6 },
  { value: "minimal-fade-slide", label: "Minimal Slide", description: "A short horizontal nudge and fade", category: "smooth", durationMs: 420, easing: "cubic-bezier(0.4, 0, 0.2, 1)", scaleIntensity: 0.01, blurIntensity: 0, fadeIntensity: 0.4 },
  { value: "wave-highlight", label: "Wave Highlight", description: "A wave of scale and brightness rolls through", category: "dynamic", durationMs: 680, easing: "cubic-bezier(0.22, 1.25, 0.36, 1)", scaleIntensity: 0.08, blurIntensity: 1, fadeIntensity: 0.6 },
  { value: "elastic-typography", label: "Elastic Type", description: "Typography with a springy scale", category: "dynamic", durationMs: 760, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", scaleIntensity: 0.1, blurIntensity: 0, fadeIntensity: 0.35 },
  { value: "cinematic-focus", label: "Cinematic Focus", description: "Wide depth of field and dramatic scale", category: "cinematic", durationMs: 880, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.09, blurIntensity: 14, fadeIntensity: 0.85 },
  { value: "kinetic-pop", label: "Kinetic Pop", description: "A crisp overshoot that snaps into focus", category: "dynamic", durationMs: 660, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", scaleIntensity: 0.09, blurIntensity: 2, fadeIntensity: 0.5 },
  { value: "neon-pulse", label: "Neon Pulse", description: "Active lyrics glow with a slow neon breath", category: "text", durationMs: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.02, blurIntensity: 3, fadeIntensity: 0.5 },
  { value: "soft-breathe", label: "Soft Breathe", description: "A barely-there living scale on the active line", category: "smooth", durationMs: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.018, blurIntensity: 4, fadeIntensity: 0.5 },
  { value: "perspective-tilt", label: "Perspective Tilt", description: "Lines settle out of a gentle 3D tilt", category: "dynamic", durationMs: 720, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.03, blurIntensity: 5, fadeIntensity: 0.55 },
  { value: "cinematic-rise", label: "Cinematic Rise", description: "A slow rise from below the frame", category: "cinematic", durationMs: 940, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", scaleIntensity: 0.025, blurIntensity: 8, fadeIntensity: 0.8 },
  { value: "soft-bounce", label: "Soft Bounce", description: "A light landing bounce without the noise", category: "dynamic", durationMs: 640, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", scaleIntensity: 0.055, blurIntensity: 1, fadeIntensity: 0.45 },
  { value: "typewriter", label: "Typewriter", description: "The active line is revealed left to right", category: "text", durationMs: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0, blurIntensity: 0, fadeIntensity: 0.2 },
  { value: "ribbon-flow", label: "Ribbon Flow", description: "Lines drift in with a ribbon-like skew", category: "dynamic", durationMs: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.025, blurIntensity: 3, fadeIntensity: 0.55 },
  { value: "spotlight", label: "Spotlight", description: "The active line is lit while the rest fall away", category: "cinematic", durationMs: 820, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.06, blurIntensity: 15, fadeIntensity: 0.9 },
  { value: "orbit-drift", label: "Orbit Drift", description: "A slow orbital float around the focus line", category: "smooth", durationMs: 800, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.02, blurIntensity: 5, fadeIntensity: 0.6 },
  { value: "letter-cascade", label: "Letter Cascade", description: "Characters cascade into the active line", category: "text", durationMs: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.015, blurIntensity: 2, fadeIntensity: 0.35 },
  { value: "word-cascade", label: "Word Cascade", description: "Words land one after another with rhythm", category: "text", durationMs: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.025, blurIntensity: 2, fadeIntensity: 0.4 },
  { value: "glow-rise", label: "Glow Rise", description: "Lines rise out of a soft luminous blur", category: "cinematic", durationMs: 840, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.035, blurIntensity: 10, fadeIntensity: 0.78 },
  { value: "shimmer-sweep", label: "Shimmer Sweep", description: "A bright sheen sweeps across the active line", category: "text", durationMs: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.01, blurIntensity: 1, fadeIntensity: 0.3 },
  { value: "flip-reveal", label: "Flip Reveal", description: "Lines rotate up into place with perspective", category: "dynamic", durationMs: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.03, blurIntensity: 4, fadeIntensity: 0.55 },
  { value: "clip-wipe", label: "Clip Wipe", description: "A clean left-to-right reveal with no blur", category: "text", durationMs: 680, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0, blurIntensity: 0, fadeIntensity: 0.2 },
  { value: "soft-zoom", label: "Soft Zoom", description: "A gentle zoom that settles without overshoot", category: "smooth", durationMs: 680, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.045, blurIntensity: 3, fadeIntensity: 0.5 },
  { value: "drift-focus", label: "Drift Focus", description: "Lines drift into focus from a wide depth field", category: "cinematic", durationMs: 900, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", scaleIntensity: 0.02, blurIntensity: 13, fadeIntensity: 0.82 },
  { value: "stagger-rise", label: "Stagger Rise", description: "Characters rise in sequence for a live feel", category: "text", durationMs: 660, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.02, blurIntensity: 3, fadeIntensity: 0.4 },
  { value: "liquid-glow", label: "Liquid Glow", description: "A slow liquid shimmer with living glow", category: "smooth", durationMs: 780, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", scaleIntensity: 0.03, blurIntensity: 5, fadeIntensity: 0.62 },
  { value: "prism-split", label: "Prism Split", description: "Chromatic RGB separation that snaps into crisp focus", category: "dynamic", durationMs: 480, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.035, blurIntensity: 2, fadeIntensity: 0.55 },
  { value: "ink-brush", label: "Ink Reveal", description: "Organic horizontal ink wipe with tracking settle", category: "text", durationMs: 680, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.015, blurIntensity: 1, fadeIntensity: 0.5 },
  { value: "gravity-drop", label: "Gravity Drop", description: "Weighted drop from above with a crisp physical settle", category: "dynamic", durationMs: 620, easing: "cubic-bezier(0.34, 1.38, 0.64, 1)", scaleIntensity: 0.04, blurIntensity: 3, fadeIntensity: 0.6 },
  { value: "vinyl-groove", label: "Vinyl Groove", description: "Gentle rotational arc like a needle settling on wax", category: "smooth", durationMs: 740, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.03, blurIntensity: 4, fadeIntensity: 0.65 },
  { value: "horizon-slide", label: "Horizon Glide", description: "Past lines exit left while upcoming lines enter from right", category: "cinematic", durationMs: 640, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.025, blurIntensity: 6, fadeIntensity: 0.7 },
  { value: "pulse-beat", label: "Beat Sync", description: "Rhythmic active-line emphasis with tight surrounding dim", category: "dynamic", durationMs: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)", scaleIntensity: 0.06, blurIntensity: 2, fadeIntensity: 0.75 },
  { value: "custom", label: "Custom", description: "Use your own duration, easing and intensity", category: "smooth", durationMs: 600, easing: "cubic-bezier(0.16, 1, 0.3, 1)", scaleIntensity: 0.04, blurIntensity: 4, fadeIntensity: 0.5 },
];

export function presetLabel(value: AnimationPreset): string {
  return ANIMATION_PRESETS.find((preset) => preset.value === value)?.label ?? "Custom";
}

function travel(animation: AnimationStyle): number {
  return 12 + animation.fadeIntensity * 12 + animation.scaleIntensity * 4;
}

function directionSign(animation: AnimationStyle): number {
  return animation.direction === "left" || animation.direction === "up" ? -1 : 1;
}

export function presetTransform(
  animation: AnimationStyle,
  active: boolean,
  distance: number,
  delta: number = 0,
): string | undefined {
  const scale = animation.scaleIntensity;
  const amount = travel(animation);
  const sign = directionSign(animation);
  const horizontal = animation.direction === "left" || animation.direction === "right";
  const away = Math.min(distance, 6);
  // vSign is negative for lines above activeIndex, positive for lines below activeIndex
  const vSign = delta < 0 ? -1 : 1;

  switch (animation.preset) {
    case "fade":
    case "karaoke":
    case "word":
    case "blur":
    case "neon-pulse":
    case "soft-breathe":
    case "typewriter":
    case "custom":
      return undefined;
    case "slide":
      return active
        ? "translate3d(0, 0, 0)"
        : horizontal
          ? `translate3d(${sign * amount}px, 0, 0)`
          : `translate3d(0, ${-sign * amount}px, 0)`;
    case "float":
      return active ? "translate3d(0, -2px, 0)" : `translate3d(0, ${vSign * away * 2.2}px, 0)`;
    case "scale":
      return `translate3d(0, 0, 0) scale(${active ? 1 + scale : Math.max(0.9, 1 - scale * 0.45 - away * 0.004)})`;
    case "elastic":
      return `translate3d(0, 0, 0) scale(${active ? 1 + scale * 0.9 : Math.max(0.95, 1 - away * 0.005)})`;
    case "apple":
      return `translate3d(0, ${active ? 0 : vSign * away * 1.5}px, 0) scale(${
        active ? 1 + scale * 0.4 : Math.max(0.92, 1 - away * 0.008)
      })`;
    case "cinematic-fade":
      return active ? "translate3d(0, 0, 0)" : `translate3d(0, ${vSign * away * 2.6}px, 0)`;
    case "liquid-motion":
      return active
        ? `translate3d(0, -1px, 0) scale(${1 + scale * 0.3})`
        : `translate3d(0, ${vSign * away * 2.2}px, 0) scale(${Math.max(0.92, 1 - away * 0.01)})`;
    case "smooth-vertical":
      return active ? "translate3d(0, 0, 0)" : `translate3d(0, ${vSign * away * 1.8}px, 0)`;
    case "floating-typography":
      return active ? "translate3d(0, -3px, 0)" : `translate3d(0, ${vSign * away * 2.4}px, 0)`;
    case "blur-reveal":
      return active ? "translate3d(0, 0, 0) scale(1)" : `translate3d(0, 0, 0) scale(${Math.max(0.97, 1 - away * 0.004)})`;
    case "dynamic-scale":
      return `translate3d(0, 0, 0) scale(${active ? 1 + scale : Math.max(0.87, 1 - scale * 0.6 - away * 0.008)})`;
    case "minimal-fade-slide":
      return active ? "translate3d(0, 0, 0)" : `translate3d(${sign * 10}px, 0, 0)`;
    case "wave-highlight": {
      if (active) return `translate3d(0, 0, 0) scale(${1 + scale * 0.35})`;
      const wave = Math.max(0, 1 - away * 0.16);
      return `translate3d(0, 0, 0) scale(${1 + scale * 0.18 * wave})`;
    }
    case "elastic-typography":
      return `translate3d(0, 0, 0) scale(${active ? 1 + scale * 0.65 : Math.max(0.96, 1 - away * 0.004)})`;
    case "cinematic-focus":
      return `translate3d(0, 0, 0) scale(${active ? 1 + scale * 0.5 : Math.max(0.9, 1 - away * 0.012)})`;
    case "kinetic-pop":
      return active
        ? `translate3d(0, 0, 0) scale(${1 + scale * 0.55})`
        : `translate3d(0, ${vSign * away * 1.8}px, 0) scale(${Math.max(0.92, 1 - away * 0.011)})`;
    case "perspective-tilt":
      return active
        ? "perspective(760px) rotateX(0deg) translateZ(0) scale(1)"
        : `perspective(760px) rotateX(${Math.min(11, 2 + away * 1.5) * -vSign}deg) translateY(${vSign * away * 1.4}px) scale(0.975)`;
    case "cinematic-rise":
      return active ? "translate3d(0, 0, 0) scale(1)" : `translate3d(0, ${vSign * away * 3.4}px, 0) scale(0.97)`;
    case "soft-bounce":
      return active ? "translate3d(0, 0, 0)" : `translate3d(0, ${vSign * away * 2}px, 0)`;
    case "ribbon-flow":
      return active
        ? "translate3d(0, 0, 0) skewX(0deg)"
        : `translate3d(${sign * away * 1.6}px, ${vSign * away * 1.5}px, 0) skewX(${sign * 0.9}deg)`;
    case "spotlight":
      return active
        ? "scale(1) translate3d(0, 0, 0)"
        : `scale(${Math.max(0.88, 1 - away * 0.012)}) translate3d(0, ${vSign * away * 2}px, 0)`;
    case "orbit-drift":
      return active
        ? "translate3d(0, 0, 0)"
        : `translate3d(${sign * away * 1.6}px, ${vSign * away * 1.2}px, 0) rotate(${sign * away * 0.08}deg)`;
    case "letter-cascade":
    case "word-cascade":
    case "stagger-rise":
      return active ? "translate3d(0, 0, 0)" : `translate3d(0, ${vSign * away * 1.8}px, 0)`;
    case "glow-rise":
      return active
        ? "translate3d(0, 0, 0) scale(1)"
        : `translate3d(0, ${vSign * away * 2.8}px, 0) scale(${Math.max(0.95, 1 - away * 0.007)})`;
    case "shimmer-sweep":
    case "clip-wipe":
      return undefined;
    case "flip-reveal":
      return active
        ? "perspective(800px) rotateX(0deg) translate3d(0, 0, 0)"
        : `perspective(800px) rotateX(${Math.min(14, 3 + away * 1.6) * -vSign}deg) translate3d(0, ${vSign * away * 1.4}px, 0)`;
    case "soft-zoom":
      return `translate3d(0, 0, 0) scale(${active ? 1 + scale * 0.4 : Math.max(0.97, 1 - away * 0.004)})`;
    case "drift-focus":
      return active
        ? "translate3d(0, 0, 0) scale(1)"
        : `translate3d(0, ${vSign * away * 2.2}px, 0) scale(${Math.max(0.93, 1 - away * 0.009)})`;
    case "liquid-glow":
      return active
        ? `translate3d(0, -1px, 0) scale(${1 + scale * 0.28})`
        : `translate3d(0, ${vSign * away * 1.8}px, 0) scale(${Math.max(0.95, 1 - away * 0.006)})`;
    case "prism-split":
      return active
        ? `translate3d(0, 0, 0) scale(${1 + scale * 0.4})`
        : `translate3d(${vSign * away * 2}px, ${vSign * away * 1.2}px, 0) scale(${Math.max(0.94, 1 - away * 0.009)})`;
    case "ink-brush":
      return active
        ? "translate3d(0, 0, 0) scale(1)"
        : `translate3d(0, ${vSign * away * 1.5}px, 0) scale(0.98)`;
    case "gravity-drop":
      return active
        ? `translate3d(0, 0, 0) scale(${1 + scale * 0.35})`
        : `translate3d(0, ${vSign < 0 ? -away * 3.5 : away * 2.2}px, 0) scale(${Math.max(0.92, 1 - away * 0.01)})`;
    case "vinyl-groove":
      return active
        ? `translate3d(0, 0, 0) rotate(0deg) scale(${1 + scale * 0.3})`
        : `translate3d(${vSign * away * 3}px, ${vSign * away * 1.6}px, 0) rotate(${vSign * Math.min(2.2, away * 0.55)}deg) scale(0.96)`;
    case "horizon-slide":
      return active
        ? `translate3d(0, 0, 0) scale(${1 + scale * 0.25})`
        : `translate3d(${vSign * Math.min(48, away * 16)}px, 0, 0) scale(${Math.max(0.93, 1 - away * 0.012)})`;
    case "pulse-beat":
      return active
        ? `translate3d(0, 0, 0) scale(${1 + scale * 0.55})`
        : `translate3d(0, ${vSign * away * 1.4}px, 0) scale(${Math.max(0.9, 1 - away * 0.014)})`;
    default:
      return undefined;
  }
}

export function presetFilter(
  animation: AnimationStyle,
  active: boolean,
  distance: number,
): string | undefined {
  if (active) return "blur(0px)";
  const depth = Math.min(animation.blurIntensity, 0.8 + distance * 1.1);
  switch (animation.preset) {
    case "blur":
    case "blur-reveal":
      return `blur(${depth}px)`;
    case "liquid-motion":
      return `blur(${Math.min(depth * 0.55, distance * 0.65)}px)`;
    case "cinematic-focus":
      return `blur(${Math.min(animation.blurIntensity * 1.2, 1.5 + distance * 1.6)}px)`;
    case "apple":
      return `blur(${Math.min(4, distance * 0.45)}px)`;
    case "spotlight":
      return `blur(${Math.min(animation.blurIntensity, 1.4 + distance * 1.5)}px)`;
    case "perspective-tilt":
      return `blur(${Math.min(animation.blurIntensity, 0.6 + distance * 0.9)}px)`;
    case "cinematic-rise":
    case "orbit-drift":
      return `blur(${Math.min(animation.blurIntensity, 0.8 + distance * 1.2)}px)`;
    case "glow-rise":
    case "drift-focus":
      return `blur(${Math.min(animation.blurIntensity, 1 + distance * 1.35)}px)`;
    case "flip-reveal":
      return `blur(${Math.min(animation.blurIntensity, 0.5 + distance * 0.8)}px)`;
    case "liquid-glow":
      return `blur(${Math.min(animation.blurIntensity, 0.5 + distance * 0.7)}px)`;
    case "horizon-slide":
      return `blur(${Math.min(animation.blurIntensity, 0.8 + distance * 1.1)}px)`;
    case "vinyl-groove":
      return `blur(${Math.min(animation.blurIntensity, 0.4 + distance * 0.65)}px)`;
    default:
      return undefined;
  }
}

export function presetFade(animation: AnimationStyle, active: boolean, distance: number): number {
  if (active) return 1;
  const away = Math.min(distance, 6);
  switch (animation.preset) {
    case "cinematic-fade":
      return Math.max(0.02, 0.82 - away * 0.14);
    case "cinematic-focus":
      return Math.max(0.015, 0.7 - away * 0.13);
    case "cinematic-rise":
      return Math.max(0.01, 0.72 - away * 0.15);
    case "spotlight":
      return Math.max(0.006, 0.6 - away * 0.12);
    case "wave-highlight":
      return Math.max(0.06, 0.9 - away * 0.16);
    case "orbit-drift":
      return Math.max(0.03, 0.78 - away * 0.12);
    case "fade":
      return Math.max(0.05, 0.75 - away * 0.12);
    case "soft-breathe":
      return Math.max(0.08, 0.84 - away * 0.1);
    case "glow-rise":
    case "drift-focus":
      return Math.max(0.02, 0.74 - away * 0.14);
    case "liquid-glow":
      return Math.max(0.04, 0.82 - away * 0.11);
    case "stagger-rise":
      return Math.max(0.06, 0.86 - away * 0.1);
    case "pulse-beat":
      return Math.max(0.03, 0.65 - away * 0.14);
    case "horizon-slide":
      return Math.max(0.02, 0.78 - away * 0.14);
    default:
      return Math.max(0.04, 0.88 - away * 0.11 * Math.max(0.5, animation.fadeIntensity));
  }
}

export function presetEasing(animation: AnimationStyle): string {
  if (
    animation.preset === "elastic" ||
    animation.preset === "elastic-typography" ||
    animation.preset === "kinetic-pop" ||
    animation.preset === "soft-bounce"
  ) {
    return "cubic-bezier(0.34, 1.56, 0.64, 1)";
  }
  if (animation.preset === "wave-highlight") {
    return "cubic-bezier(0.22, 1.25, 0.36, 1)";
  }
  if (animation.preset === "liquid-motion") {
    return "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
  }
  if (animation.preset === "cinematic-fade" || animation.preset === "cinematic-focus") {
    return "cubic-bezier(0.22, 0.61, 0.36, 1)";
  }
  if (
    animation.preset === "cinematic-rise" ||
    animation.preset === "ribbon-flow" ||
    animation.preset === "glow-rise" ||
    animation.preset === "flip-reveal" ||
    animation.preset === "stagger-rise"
  ) {
    return "cubic-bezier(0.22, 1, 0.36, 1)";
  }
  if (animation.preset === "drift-focus") {
    return "cubic-bezier(0.22, 0.61, 0.36, 1)";
  }
  if (animation.preset === "liquid-glow") {
    return "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
  }
  return animation.easing;
}

export function presetEffectClass(preset: AnimationPreset): string | undefined {
  switch (preset) {
    case "kinetic-pop":
      return "vl-effect-pop";
    case "neon-pulse":
      return "vl-effect-neon";
    case "soft-breathe":
      return "vl-effect-breathe";
    case "perspective-tilt":
      return "vl-effect-settle";
    case "cinematic-rise":
      return "vl-effect-rise";
    case "soft-bounce":
      return "vl-effect-bounce";
    case "typewriter":
      return "vl-effect-typewriter";
    case "ribbon-flow":
      return "vl-effect-ribbon";
    case "spotlight":
      return "vl-effect-spotlight";
    case "orbit-drift":
      return "vl-effect-drift";
    case "letter-cascade":
    case "word-cascade":
      return "vl-effect-cascade";
    case "glow-rise":
      return "vl-effect-glow-rise";
    case "shimmer-sweep":
      return "vl-effect-shimmer";
    case "flip-reveal":
      return "vl-effect-flip";
    case "clip-wipe":
      return "vl-effect-clip";
    case "soft-zoom":
      return "vl-effect-zoom";
    case "drift-focus":
      return "vl-effect-drift-focus";
    case "stagger-rise":
      return "vl-effect-stagger";
    case "liquid-glow":
      return "vl-effect-liquid-glow";
    case "prism-split":
      return "vl-effect-prism";
    case "ink-brush":
      return "vl-effect-ink";
    case "gravity-drop":
      return "vl-effect-gravity";
    case "vinyl-groove":
      return "vl-effect-vinyl";
    case "horizon-slide":
      return "vl-effect-horizon";
    case "pulse-beat":
      return "vl-effect-pulse-beat";
    default:
      return undefined;
  }
}
