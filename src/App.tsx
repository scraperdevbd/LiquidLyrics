import { useEffect, useRef, type ReactElement } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { useAppStore } from "./stores/app";
import { TitleBar } from "./components/shell/TitleBar";
import { Sidebar } from "./components/shell/Sidebar";
import { ToastHost } from "./components/shell/ToastHost";
import { LogoMark } from "./components/Brand";
import { PAGE_META } from "./lib/navigation";
import type { PageId } from "./types";
import { HomePage } from "./pages/HomePage";
import { NowPlayingPage } from "./pages/NowPlayingPage";
import { LyricsStudioPage } from "./pages/LyricsStudioPage";
import { OverlayEditorPage } from "./pages/OverlayEditorPage";
import { ThemesPage } from "./pages/ThemesPage";
import { AnimationStudioPage } from "./pages/AnimationStudioPage";
import { AudioSourcesPage } from "./pages/AudioSourcesPage";
import { AppearancePage } from "./pages/AppearancePage";
import { ShortcutsPage } from "./pages/ShortcutsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AboutPage } from "./pages/AboutPage";

const PAGES: Record<PageId, () => ReactElement> = {
  home: HomePage,
  "now-playing": NowPlayingPage,
  "lyrics-studio": LyricsStudioPage,
  "overlay-editor": OverlayEditorPage,
  themes: ThemesPage,
  "animation-studio": AnimationStudioPage,
  "audio-sources": AudioSourcesPage,
  appearance: AppearancePage,
  shortcuts: ShortcutsPage,
  settings: SettingsPage,
  about: AboutPage,
};

const pageTransition: Variants = {
  initial: { opacity: 0, y: 14, filter: "blur(6px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(3px)",
    transition: { duration: 0.15, ease: [0, 0, 0.2, 1] as [number, number, number, number] },
  },
};

export function App() {
  const ready = useAppStore((state) => state.ready);
  const page = useAppStore((state) => state.page);
  const settings = useAppStore((state) => state.settings);
  const init = useAppStore((state) => state.init);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent-rgb", hexToRgbString(settings.ui.accent));
  }, [settings.ui.accent]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = settings.behavior.reduceMotion ? "true" : "false";
  }, [settings.behavior.reduceMotion]);

  useEffect(() => {
    document.title = `LiquidLyrics — ${PAGE_META[page].label}`;
    mainRef.current?.scrollTo({ top: 0 });
  }, [page]);

  const Current = PAGES[page] ?? HomePage;

  return (
    <div className="app-bg flex h-full flex-col overflow-hidden">
      <TitleBar />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main ref={mainRef} className="relative min-w-0 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!ready ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.4 } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className="flex h-full flex-col items-center justify-center gap-5"
              >
                <LogoMark size={54} className="opacity-90" />
                <div className="text-center">
                  <div className="text-[11px] font-[620] tracking-[0.28em] text-[#a9b1c9]">LiquidLyrics</div>
                  <div className="mt-2 text-[11px] text-[#5f6579]">Waking the engine…</div>
                </div>
                <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="shimmer h-full w-full" />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={page}
                variants={pageTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                className="mx-auto w-full max-w-[1220px] px-7 pb-16 pt-7"
              >
                <Current />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
      <ToastHost />
    </div>
  );
}

function hexToRgbString(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "154, 166, 255";
  const value = parseInt(clean, 16);
  return `${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}`;
}
