import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDownToLine, Maximize2, Minimize2, Minus, X } from "lucide-react";
import { useAppStore } from "../../stores/app";
import { ipc } from "../../services/ipc";
import { PAGE_META } from "../../lib/navigation";
import { LogoMark } from "../Brand";

export function TitleBar() {
  const page = useAppStore((state) => state.page);
  const meta = PAGE_META[page];
  const [maximized, setMaximized] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const toggleMaximize = () => {
    ipc.toggleMaximizeMain().catch(() => undefined);
    setMaximized((value) => !value);
  };

  return (
    <header className="relative z-20 flex h-10 shrink-0 items-center border-b border-white/[0.055] bg-[#07080d]/80 backdrop-blur-xl">
      <div className="titlebar-drag flex h-full flex-1 items-center gap-3 pl-4" data-tauri-drag-region>
        <div className="flex items-center gap-2">
          <LogoMark size={18} />
          <span className="text-[10px] font-[620] tracking-[0.2em] text-[#c7ccdd]">LIQUIDLYRICS</span>
        </div>
        <div className="h-3.5 w-px bg-white/[0.09]" />
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
            className="flex min-w-0 items-baseline gap-2"
          >
            <meta.icon size={12.5} className="translate-y-[1.5px] text-[#767d95]" />
            <span className="truncate text-[11.5px] font-[500] text-[#aeb3c5]">{meta.label}</span>
            <span className="hidden truncate text-[10px] text-[#5b6074] sm:block">{meta.hint}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="no-drag flex h-full items-center pr-1.5">
        <button
          type="button"
          className="window-btn"
          title="Run in background (Minimize to tray)"
          onClick={() => ipc.hideMain().catch(() => undefined)}
        >
          <ArrowDownToLine size={13.5} strokeWidth={2} />
        </button>
        <button type="button" className="window-btn" title="Minimize" onClick={() => ipc.minimizeMain().catch(() => undefined)}>
          <Minus size={14} strokeWidth={2} />
        </button>
        <button type="button" className="window-btn" title={maximized ? "Restore" : "Maximize"} onClick={toggleMaximize}>
          {maximized ? <Minimize2 size={12} strokeWidth={2} /> : <Maximize2 size={12.5} strokeWidth={2} />}
        </button>
        <button
          type="button"
          className="window-btn close"
          title="Close window (runs in background)"
          onClick={() => ipc.closeMain().catch(() => undefined)}
        >
          <X size={14.5} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
