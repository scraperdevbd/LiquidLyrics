import type { LucideIcon } from "lucide-react";
import {
  AudioLines,
  AppWindow,
  Gauge,
  House,
  Info,
  Keyboard,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Settings2,
  PanelsTopLeft,
  Disc3,
  Music4,
} from "lucide-react";
import type { PageId } from "../types";

export interface NavItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Listen",
    items: [
      { id: "home", label: "Home", icon: House },
      { id: "now-playing", label: "Now Playing", icon: Disc3 },
    ],
  },
  {
    label: "Create",
    items: [
      { id: "lyrics-studio", label: "Lyrics Studio", icon: Music4 },
      { id: "overlay-editor", label: "Overlay Editor", icon: PanelsTopLeft },
      { id: "themes", label: "Themes", icon: Palette },
      { id: "animation-studio", label: "Animation Studio", icon: Sparkles },
    ],
  },
  {
    label: "System",
    items: [
      { id: "audio-sources", label: "Audio Sources", icon: AudioLines },
      { id: "appearance", label: "Appearance", icon: AppWindow },
      { id: "shortcuts", label: "Shortcuts", icon: Keyboard },
      { id: "settings", label: "Settings", icon: Settings2 },
      { id: "about", label: "About", icon: Info },
    ],
  },
];

export const PAGE_META: Record<PageId, { label: string; icon: LucideIcon; hint: string }> = {
  home: { label: "Home", icon: House, hint: "Your listening space" },
  "now-playing": { label: "Now Playing", icon: Disc3, hint: "Live synchronized lyrics" },
  "lyrics-studio": { label: "Lyrics Studio", icon: Music4, hint: "Find, edit and import lyrics" },
  "overlay-editor": { label: "Overlay Editor", icon: PanelsTopLeft, hint: "Design your lyrics overlay" },
  themes: { label: "Themes", icon: Palette, hint: "Save and apply complete looks" },
  "animation-studio": { label: "Animation Studio", icon: Sparkles, hint: "Tune lyric motion" },
  "audio-sources": { label: "Audio Sources", icon: AudioLines, hint: "Media session detection" },
  appearance: { label: "Appearance", icon: AppWindow, hint: "Make LiquidLyrics yours" },
  shortcuts: { label: "Shortcuts", icon: Keyboard, hint: "Control playback globally" },
  settings: { label: "Settings", icon: Settings2, hint: "Behavior, cache and privacy" },
  about: { label: "About", icon: Info, hint: "The story behind LiquidLyrics" },
};

export const EXTRA_ICONS = { Gauge, SlidersHorizontal };
