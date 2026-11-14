import { motion, AnimatePresence } from "framer-motion";
import { Music2 } from "lucide-react";
import { accentGradient, cn, hexToRgba, initials } from "../lib/utils";

export function CoverArt({
  artwork,
  title,
  artist,
  className,
  rounded = "rounded-[14px]",
  glow = false,
}: {
  artwork?: string | null;
  title: string;
  artist?: string;
  className?: string;
  rounded?: string;
  glow?: boolean;
}) {
  const seed = `${title}|${artist ?? ""}`;
  const [from, to] = accentGradient(seed);

  return (
    <div className={cn("relative shrink-0", rounded, className)}>
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-2.5 rounded-[inherit] opacity-50 blur-2xl transition-all duration-700"
          style={{
            background: artwork
              ? undefined
              : `radial-gradient(circle at 50% 50%, ${hexToRgba(from, 0.7)}, ${hexToRgba(to, 0.4)}, transparent 70%)`,
          }}
        >
          {artwork && (
            <img
              src={artwork}
              alt=""
              className="h-full w-full rounded-[inherit] object-cover saturate-150"
            />
          )}
        </div>
      )}
      <div className={cn("relative h-full w-full overflow-hidden", rounded)}>
        <AnimatePresence mode="wait">
          {artwork ? (
            <motion.img
              key={artwork}
              src={artwork}
              alt={title ? `${title} cover art` : "Album artwork"}
              className="h-full w-full object-cover"
              draggable={false}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
            />
          ) : (
            <motion.div
              key="placeholder"
              className="relative flex h-full w-full items-center justify-center"
              style={{ background: `linear-gradient(140deg, ${from}, ${to})` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_20%,rgba(255,255,255,0.32),transparent_55%)]" />
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "repeating-radial-gradient(circle at 50% 50%, transparent 0 9px, rgba(255,255,255,0.14) 10px 11px)",
                }}
              />
              {title ? (
                <span className="relative font-serif text-[28px] italic text-white/85">{initials(title)}</span>
              ) : (
                <Music2 className="relative h-1/4 w-1/4 text-white/70" strokeWidth={1.4} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
        {glow && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: `inset 0 0 40px ${hexToRgba(from, 0.35)}` }}
          />
        )}
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" />
      </div>
    </div>
  );
}
