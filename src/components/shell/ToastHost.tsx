import { motion, AnimatePresence, type Variants } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useAppStore } from "../../stores/app";
import { cn } from "../../lib/utils";

const TONES = {
  default: { icon: Info, color: "text-[#b7bdcf]", ring: "ring-white/10" },
  success: { icon: CheckCircle2, color: "text-[#8bf0e2]", ring: "ring-[#63e2d0]/20" },
  error: { icon: AlertTriangle, color: "text-[#ff9f9f]", ring: "ring-[#ff6b6b]/25" },
  info: { icon: Info, color: "text-[#b9c1ff]", ring: "ring-[#8e9cff]/20" },
} as const;

const toastMotion: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.94, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 500, damping: 32, mass: 0.8 },
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.96,
    filter: "blur(2px)",
    transition: { duration: 0.18, ease: [0, 0, 0.2, 1] as [number, number, number, number] },
  },
};

export function ToastHost() {
  const toasts = useAppStore((state) => state.toasts);
  const dismissToast = useAppStore((state) => state.dismissToast);

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[320px] flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const tone = TONES[toast.tone] ?? TONES.default;
          const Icon = tone.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              variants={toastMotion}
              initial="initial"
              animate="animate"
              exit="exit"
              className={cn(
                "pointer-events-auto flex items-start gap-2.5 rounded-[12px] border border-white/[0.08] bg-[#0c0d14]/95 p-3 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)] ring-1 backdrop-blur-xl",
                tone.ring,
              )}
            >
              <Icon size={15} className={cn("mt-0.5 shrink-0", tone.color)} />
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-[550] text-[#e6e9f5]">{toast.title}</div>
                {toast.message && (
                  <div className="mt-0.5 break-words text-[10.5px] leading-relaxed text-[#81879c]">{toast.message}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="icon-btn h-5 w-5 shrink-0 text-[#62687e]"
              >
                <X size={12} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
