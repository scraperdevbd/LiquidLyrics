import { cn } from "../lib/utils";

export function LogoMark({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vl-ring" x1="8" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DDE2FF" />
          <stop offset="0.5" stopColor="#8E9CFF" />
          <stop offset="1" stopColor="#63E2D0" />
        </linearGradient>
        <linearGradient id="vl-moon" x1="16" y1="12" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4F6FF" />
          <stop offset="1" stopColor="#AAB4FF" />
        </linearGradient>
        <clipPath id="vl-clip">
          <circle cx="24" cy="24" r="20" />
        </clipPath>
      </defs>
      <circle cx="24" cy="24" r="20.5" stroke="url(#vl-ring)" strokeOpacity="0.55" />
      <circle cx="24" cy="24" r="16.5" stroke="url(#vl-ring)" strokeOpacity="0.22" />
      <g clipPath="url(#vl-clip)">
        <circle cx="27" cy="22" r="12" fill="url(#vl-moon)" />
        <circle cx="32.5" cy="17.5" r="11" fill="#08080D" />
        <path
          d="M9 31.5c4.5-3.2 8.4-3.2 12.9 0 4.5 3.2 8.4 3.2 12.9 0 2.1-1.5 4.1-2.3 6.2-2.3"
          stroke="url(#vl-ring)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
      <circle cx="35.5" cy="11.5" r="1.4" fill="#F4F6FF" />
    </svg>
  );
}

export function Wordmark({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={compact ? 24 : 28} />
      <div className="leading-none">
        <div
          className="text-[15px] font-[680] tracking-[0.16em] text-text"
          style={{ fontFeatureSettings: '"ss01"' }}
        >
          LIQUIDLYRICS
        </div>
        {!compact && (
          <div className="mt-1 text-[8.5px] font-[550] uppercase tracking-[0.3em] text-faint">
            Desktop Lyrics
          </div>
        )}
      </div>
    </div>
  );
}
