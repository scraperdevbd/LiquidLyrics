import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Music2, Radio } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type {
  AnimationStyle,
  LyricLayout,
  LyricLine,
  LyricsDoc,
  MediaSnapshot,
  Settings,
  Typography,
} from "../../types";
import {
  activeWordIndex,
  interludeAt,
  lineIndexAt,
  lineProgressAt,
  plainLines,
  wordProgress,
} from "../../lib/lyrics";
import {
  presetEasing,
  presetEffectClass,
  presetFade,
  presetFilter,
  presetTransform,
} from "../../lib/animationPresets";
import { cn, formatTime, hexToRgba } from "../../lib/utils";
import { CoverArt } from "../CoverArt";
import { LogoMark } from "../Brand";
import { getSvgBackground } from "../../lib/svgBackgrounds";

function isDarkColor(hex: string): boolean {
  if (!hex || !hex.startsWith("#")) return false;
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16) || 0;
  const g = parseInt(c.substring(2, 4), 16) || 0;
  const b = parseInt(c.substring(4, 6), 16) || 0;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.45;
}

interface LyricsCanvasProps {
  settings: Settings;
  lyrics: LyricsDoc | null;
  media: MediaSnapshot;
  positionMs: number;
  playing: boolean;
  className?: string;
  preview?: boolean;
}

interface LyricRowProps {
  line: LyricLine;
  index: number;
  active: boolean;
  distance: number;
  delta: number;
  effective: number;
  progress: number;
  motionOn: boolean;
  animation: AnimationStyle;
  typography: Typography;
  layout: LyricLayout;
  lineBase: CSSProperties;
  transitionDuration: number;
  transitionEase: string;
}

function cascadeContent(line: LyricLine, preset: AnimationStyle["preset"]) {
  if (preset === "word-cascade") {
    let wordIndex = 0;
    return line.text.split(/(\s+)/).map((token, tokenIndex) => {
      if (!token) return null;
      if (/^\s+$/.test(token)) {
        return (
          <span key={`sp-${tokenIndex}`} className="vl-cascade-space">
            {" "}
          </span>
        );
      }
      const delay = Math.min(wordIndex++, 28) * 38;
      return (
        <span
          key={`w-${tokenIndex}-${token}`}
          className="vl-cascade-word"
          style={{ animationDelay: `${delay}ms` }}
        >
          {token}
        </span>
      );
    });
  }

  let charIndex = 0;
  return Array.from(line.text).map((char, index) => {
    if (char === " ") {
      return (
        <span key={`sp-${index}`} className="vl-cascade-space">
          {" "}
        </span>
      );
    }
    const delay = Math.min(charIndex++, 42) * 16;
    return (
      <span
        key={`c-${index}-${char}`}
        className="vl-cascade-char"
        style={{ animationDelay: `${delay}ms` }}
      >
        {char}
      </span>
    );
  });
}

function lineContent(line: LyricLine, active: boolean, effective: number, progress: number, props: LyricRowProps) {
  const { animation, typography, motionOn } = props;
  const words = line.words;

  if (
    active &&
    motionOn &&
    (animation.preset === "letter-cascade" ||
      animation.preset === "word-cascade" ||
      animation.preset === "stagger-rise")
  ) {
    return <span className="vl-line-text">{cascadeContent(line, animation.preset)}</span>;
  }
  const useWords =
    active &&
    animation.wordHighlight &&
    animation.preset !== "karaoke" &&
    words &&
    words.length > 0;

  if (useWords) {
    const currentWord = activeWordIndex(words, effective);
    const inactiveFill = hexToRgba(typography.inactiveColor, 0.45);
    return (
      <>
        {words.map((word, wordIndex) => {
          const reached = wordIndex <= currentWord;
          const wordP = Math.max(4, wordProgress(word, effective) * 100);
          const isCurrent = wordIndex === currentWord;
          const fill = typography.gradientText
            ? `linear-gradient(90deg, ${typography.gradientFrom} 0%, ${typography.gradientTo} ${wordP}%, ${inactiveFill} ${wordP}%, ${inactiveFill} 100%)`
            : `linear-gradient(90deg, ${typography.activeColor} 0%, ${typography.activeColor} ${wordP}%, ${inactiveFill} ${wordP}%, ${inactiveFill} 100%)`;
          return (
            <span
              key={`${word.startMs}-${wordIndex}`}
              className="vl-word"
              style={
                reached
                  ? {
                      backgroundImage: isCurrent ? fill : undefined,
                      backgroundClip: isCurrent ? "text" : undefined,
                      WebkitBackgroundClip: isCurrent ? "text" : undefined,
                      backgroundSize: isCurrent ? "100% 100%" : undefined,
                      backgroundPosition: isCurrent ? "0 0" : undefined,
                      backgroundRepeat: isCurrent ? "no-repeat" : undefined,
                      color: isCurrent ? "transparent" : typography.activeColor,
                      opacity: 1,
                    }
                  : { color: typography.inactiveColor, opacity: typography.inactiveOpacity }
              }
            >
              {word.text}
              {wordIndex < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </>
    );
  }

  if (active && motionOn && (animation.preset === "karaoke" || animation.preset === "word")) {
    const p = Math.max(0, Math.min(100, progress * 100));
    const inactiveFill = hexToRgba(typography.inactiveColor, 0.55);
    const fill = typography.gradientText
      ? `linear-gradient(90deg, ${typography.gradientFrom} 0%, ${typography.gradientTo} ${p}%, ${inactiveFill} ${p}%, ${inactiveFill} 100%)`
      : `linear-gradient(90deg, ${typography.activeColor} 0%, ${typography.activeColor} ${p}%, ${inactiveFill} ${p}%, ${inactiveFill} 100%)`;
    return (
      <span
        className="vl-line-text vl-karaoke-fill"
        style={{
          backgroundImage: fill,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          backgroundSize: "100% 100%",
          backgroundPosition: "0 0",
          backgroundRepeat: "no-repeat",
          color: "transparent",
          textShadow: "none",
        }}
      >
        {line.text}
      </span>
    );
  }

  if (active && typography.gradientText) {
    return (
      <span
        className="vl-line-text"
        style={{
          backgroundImage: `linear-gradient(90deg, ${typography.gradientFrom}, ${typography.gradientTo})`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {line.text}
      </span>
    );
  }

  return <span className="vl-line-text">{line.text}</span>;
}

const LyricRow = memo(function LyricRow(props: LyricRowProps) {
  const {
    line,
    index,
    active,
    distance,
    delta,
    effective,
    progress,
    motionOn,
    animation,
    typography,
    layout,
    lineBase,
    transitionDuration,
    transitionEase,
  } = props;

  const transform = motionOn ? presetTransform(animation, active, distance, delta) : undefined;
  const depthBlur =
    !motionOn || active
      ? undefined
      : presetFilter(animation, active, distance) ??
        (layout.blurInactive
          ? `blur(${Math.min(animation.blurIntensity, 1 + distance * 1.2)}px)`
          : undefined);
  const opacity = active
    ? 1
    : Math.max(0.025, typography.inactiveOpacity * presetFade(animation, active, distance));
  const effectClass = active && motionOn ? presetEffectClass(animation.preset) : undefined;

  return (
    <div
      data-line-index={index}
      data-active={active}
      className="vl-line flex justify-center"
      style={{
        justifyContent:
          typography.align === "left" ? "flex-start" : typography.align === "right" ? "flex-end" : "center",
        minHeight: Math.max(24, typography.fontSize * typography.lineHeight),
        paddingBottom: layout.lineGap,
        paddingInline: 8,
        transform,
        opacity,
        filter: depthBlur,
        transitionDuration: `${transitionDuration}ms`,
        transitionTimingFunction: transitionEase,
        willChange: motionOn ? "transform, opacity, filter" : undefined,
      }}
    >
      <div
        className={cn(effectClass)}
        style={{
          ...lineBase,
          maxWidth: `${layout.maxWidth}%`,
          width: "fit-content",
          color: active ? typography.activeColor : typography.inactiveColor,
          opacity: typography.textOpacity,
          overflowWrap: "break-word",
          transformOrigin: "center center",
        }}
      >
        {lineContent(line, active, effective, progress, props)}
      </div>
    </div>
  );
});

function MusicMark({
  color,
  textColor,
  mutedColor,
  label,
  detail,
  playing,
  motionOn,
}: {
  color: string;
  textColor: string;
  mutedColor: string;
  label: string;
  detail?: string;
  playing: boolean;
  motionOn: boolean;
}) {
  return (
    <div className="vl-music-mark">
      <div className="vl-music-mark-icon" style={{ color }}>
        <Music2 size={18} strokeWidth={1.8} />
        <span className="vl-eq" aria-hidden>
          {[0, 1, 2, 3, 4].map((bar) => (
            <span
              key={bar}
              className="vl-eq-bar"
              style={{
                animationDelay: `${bar * 0.12}s`,
                animationDuration: `${0.78 + bar * 0.07}s`,
                animationPlayState: playing && motionOn ? "running" : "paused",
              }}
            />
          ))}
        </span>
      </div>
      <div className="vl-music-mark-label" style={{ color: textColor }}>
        {label}
      </div>
      {detail && (
        <div className="vl-music-mark-detail" style={{ color: mutedColor }}>
          {detail}
        </div>
      )}
    </div>
  );
}

export function LyricsCanvas({
  settings,
  lyrics,
  media,
  positionMs,
  playing,
  className,
  preview = false,
}: LyricsCanvasProps) {
  const { typography, layout, background, animation } = settings.style;
  const reduceMotion = settings.behavior.reduceMotion;
  const motionOn = animation.enabled && !reduceMotion;
  const offsetMs = settings.lyrics.offsetMs;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const lineOffsetsCache = useRef<Map<number, number>>(new Map());
  const [sheetOffset, setSheetOffset] = useState(0);

  const synced = Boolean(lyrics?.synced && lyrics.lines.length > 0);
  const activeIndex = synced ? lineIndexAt(lyrics, positionMs, offsetMs) : -1;
  const effective = positionMs - offsetMs;
  const progress = synced ? lineProgressAt(lyrics, activeIndex, positionMs, offsetMs) : 0;
  const interlude = useMemo(
    () => (synced ? interludeAt(lyrics, positionMs, offsetMs, media.durationMs) : null),
    [synced, lyrics, positionMs, offsetMs, media.durationMs],
  );
  const inInterlude = Boolean(interlude?.active);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !sheet) return;
    const anchor = activeIndex >= 0 ? activeIndex : 0;
    const center = viewport.clientHeight * (layout.activePosition ?? 0.5);

    let target = lineOffsetsCache.current.get(anchor);
    if (target === undefined) {
      const element = sheet.querySelector<HTMLElement>(`[data-line-index="${anchor}"]`);
      if (!element) return;
      target = element.offsetTop + element.offsetHeight / 2;
      lineOffsetsCache.current.set(anchor, target);
    }
    setSheetOffset(center - target);
  }, [activeIndex, layout.activePosition]);

  // Initial layout and typography changes: synchronous to prevent initial flash
  useLayoutEffect(() => {
    lineOffsetsCache.current.clear();
    measure();
  }, [
    lyrics,
    typography.fontSize,
    typography.lineHeight,
    typography.fontFamily,
    layout.lineGap,
    layout.visibleLines,
    media.artwork,
  ]);

  // Active line scrolling transitions: isolated via RAF to eliminate synchronous layout reflow stalls
  useEffect(() => {
    let animId = requestAnimationFrame(() => {
      measure();
    });
    return () => cancelAnimationFrame(animId);
  }, [activeIndex, measure]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !sheet) return;
    const observer = new ResizeObserver(() => {
      lineOffsetsCache.current.clear();
      measure();
    });
    observer.observe(viewport);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [measure, lyrics]);

  const backgroundMode = background.mode;
  const isCrystal = backgroundMode === "crystal";
  const isTransparent = backgroundMode === "transparent";
  const hasGlassBackdrop = isTransparent && (background.opacity > 0.05 || background.blur > 2);
  const isPureHud = isTransparent && !hasGlassBackdrop;
  const showFrame = !isTransparent || hasGlassBackdrop || isCrystal;

  const resolvedSvg = background.image ? getSvgBackground(background.image)?.svg : null;
  const effectiveBgImage = resolvedSvg || (background.image?.startsWith("data:") || background.image?.startsWith("http") || background.image?.startsWith("/") ? background.image : null);

  const frameStyle: CSSProperties = {
    borderRadius: isPureHud ? 0 : isCrystal ? (background.radius > 0 ? background.radius : 28) : background.radius,
    border: isCrystal
      ? `${background.borderWidth || 1}px solid ${background.borderColor || "rgba(255, 255, 255, 0.22)"}`
      : background.border && showFrame
        ? `${background.borderWidth}px solid ${background.borderColor}`
        : hasGlassBackdrop
          ? "1px solid rgba(255, 255, 255, 0.16)"
          : "1px solid transparent",
    padding: background.padding,
    color: typography.textColor,
    fontFamily: typography.fontFamily,
    opacity: 1,
    boxShadow: isCrystal
      ? "0 18px 48px -10px rgba(0, 0, 0, 0.55), inset 0 1px 1px 0 rgba(255, 255, 255, 0.35), inset 0 0 24px 0 rgba(255, 255, 255, 0.06)"
      : hasGlassBackdrop
        ? "0 16px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)"
        : undefined,
    backdropFilter: isCrystal
      ? `blur(${Math.max(20, background.blur || 30)}px) saturate(190%) contrast(106%)`
      : undefined,
    background: isCrystal
      ? `linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 50%, rgba(0, 0, 0, 0.22) 100%), rgba(10, 14, 24, ${Math.max(0.20, background.opacity)})`
      : undefined,
  };

  const backgroundStyle: CSSProperties = {
    opacity: background.opacity,
  };

  const textShadowStyle = useMemo(() => {
    if (isPureHud) {
      const isLight = !isDarkColor(typography.activeColor || typography.textColor);
      // Dynamic 3-layer deep contrast text shadow
      return isLight
        ? "0 1px 2px rgba(0, 0, 0, 0.98), 0 0 3px rgba(0, 0, 0, 0.95), 0 3px 10px rgba(0, 0, 0, 0.85), 0 8px 30px rgba(0, 0, 0, 0.75)"
        : "0 1px 2px rgba(255, 255, 255, 0.98), 0 0 3px rgba(255, 255, 255, 0.95), 0 3px 10px rgba(255, 255, 255, 0.85), 0 8px 30px rgba(255, 255, 255, 0.75)";
    }
    if (typography.textShadow) {
      if (typography.shadowBlur > 14) {
        return `0 1px 3px ${typography.shadowColor}, 0 4px ${typography.shadowBlur}px ${typography.shadowColor}`;
      }
      return `0 2px ${typography.shadowBlur}px ${typography.shadowColor}`;
    }
    return undefined;
  }, [typography, isPureHud]);

  const lineBase = useMemo<CSSProperties>(
    () => ({
      fontSize: typography.fontSize,
      fontWeight: typography.fontWeight,
      letterSpacing: `${typography.letterSpacing}px`,
      lineHeight: typography.lineHeight,
      textAlign: typography.align,
      textShadow: textShadowStyle,
      WebkitTextStroke: typography.textOutline
        ? `${typography.outlineWidth}px ${typography.outlineColor}`
        : isPureHud
          ? !isDarkColor(typography.activeColor || typography.textColor)
            ? "0.5px rgba(0, 0, 0, 0.45)"
            : "0.5px rgba(255, 255, 255, 0.45)"
          : undefined,
    }),
    [typography, isPureHud, textShadowStyle],
  );

  const transitionDuration = motionOn ? animation.durationMs : 0;
  const transitionEase = motionOn ? presetEasing(animation) : "linear";
  const scrollDuration =
    !motionOn || animation.scrollBehavior === "instant" || animation.scrollBehavior === "none"
      ? 0
      : transitionDuration;
  const scrollEase =
    animation.scrollBehavior === "spring" ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : transitionEase;

  const syncedLines = lyrics?.lines ?? [];
  const plain = plainLines(lyrics);

  const headerVisible = layout.showTitle || layout.showArtist || layout.showAlbum || layout.showArtwork;
  const title = media.title || lyrics?.title || "";
  const artist = media.artist || lyrics?.artist || "";
  const album = media.album || lyrics?.album || "";

  const effect = background.effect ?? "none";
  const fxStyle = {
    "--vl-fx-a": typography.gradientText ? typography.gradientFrom : typography.activeColor,
    "--vl-fx-b": typography.gradientText ? typography.gradientTo : background.gradientFrom,
  } as CSSProperties;

  return (
    <div
      className={cn("vl-overlay-root", className)}
      style={{ position: preview ? "relative" : "fixed" }}
      data-reduce-motion={settings.behavior.reduceMotion}
    >
      <div className={cn("vl-frame", (showFrame && !isPureHud) && "grain")} style={frameStyle}>
        <div className="vl-bg" style={{ ...backgroundStyle, ...fxStyle }}>
          {isTransparent && hasGlassBackdrop && (
            <div
              className="absolute inset-0"
              style={{
                borderRadius: background.radius,
                background: `rgba(9, 11, 20, ${Math.max(0.18, background.opacity * 0.52)})`,
                backdropFilter: `blur(${Math.max(14, background.blur)}px) saturate(180%) contrast(106%)`,
              }}
            />
          )}
          {((backgroundMode === "svg" || backgroundMode === "image" || Boolean(resolvedSvg)) && Boolean(effectiveBgImage)) && (
            <div
              className="absolute inset-0 bg-cover bg-center pointer-events-none"
              style={{
                borderRadius: background.radius,
                backgroundImage: `url("${effectiveBgImage}")`,
                opacity: background.artworkTint ?? background.opacity ?? 0.85,
              }}
            />
          )}
          {backgroundMode === "solid" && <div className="absolute inset-0" style={{ background: background.color }} />}
          {backgroundMode === "gradient" && (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(${background.gradientAngle}deg, ${background.gradientFrom}, ${background.gradientTo})`,
              }}
            />
          )}
          {(backgroundMode === "glass" || backgroundMode === "blur") && (
            <div
              className="absolute inset-0"
              style={{
                background: "rgba(8, 9, 15, 0.62)",
                backdropFilter: `blur(${background.blur}px) saturate(150%)`,
              }}
            />
          )}
          {backgroundMode === "artwork" && (
            <>
              <div
                className="vl-bg-art"
                style={{
                  backgroundImage: `url(${media.artwork ?? ""})`,
                  opacity: background.artworkTint,
                  display: !media.artwork ? "none" : "block",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(${background.gradientAngle}deg, ${hexToRgba(
                    background.gradientFrom,
                    0.55,
                  )}, ${hexToRgba(background.gradientTo, 0.8)})`,
                }}
              />
            </>
          )}
          {background.vignette && backgroundMode !== "transparent" && (
            <div
              className="absolute inset-0"
              style={{ background: "radial-gradient(ellipse at center, transparent 32%, rgba(0,0,0,0.52) 100%)" }}
            />
          )}
          {effect === "aura" && <div className="vl-fx-aura" />}
          {effect === "aurora-wave" && <div className="vl-fx-aurora" />}
          {effect === "starfield" && <div className="vl-fx-starfield" />}
          {effect === "film-grain" && <div className="vl-fx-grain" />}
          {effect === "scanlines" && <div className="vl-fx-scanlines" />}
          {effect === "spotlight" && <div className="vl-fx-spotlight" />}
          {effect === "spectrum" && (
            <div className="vl-fx-spectrum" aria-hidden>
              {Array.from({ length: 18 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    animationDelay: `${(i % 6) * 0.14}s`,
                    animationDuration: `${0.68 + (i % 5) * 0.13}s`,
                    animationPlayState: playing && motionOn ? "running" : "paused",
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {headerVisible && (
          <AnimatePresence mode="wait">
            <motion.div
              key={media.trackKey || `${title}|${artist}`}
              initial={motionOn ? { opacity: 0, y: 4 } : false}
              animate={{ opacity: 0.92, y: 0, transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] } }}
              exit={motionOn ? { opacity: 0, y: -4, transition: { duration: 0.14 } } : undefined}
              className="relative z-[1] flex items-center gap-3"
              style={{
                marginBottom: 10,
                filter: isPureHud ? "drop-shadow(0 2px 4px rgba(0,0,0,0.85))" : undefined,
              }}
            >
            {layout.showArtwork && (
              <CoverArt
                artwork={media.artwork}
                title={title}
                artist={artist}
                className="h-10 w-10"
                rounded="rounded-[9px]"
              />
            )}
            <div className="min-w-0 flex-1">
              {layout.showTitle && (
                <div
                  className="truncate font-[600]"
                  style={{ fontSize: Math.max(11, typography.fontSize * 0.33), color: typography.textColor }}
                >
                  {title || "Nothing playing"}
                </div>
              )}
              {(layout.showArtist || layout.showAlbum) && (
                <div
                  className="truncate"
                  style={{
                    fontSize: Math.max(9, typography.fontSize * 0.26),
                    color: hexToRgba(typography.textColor, 0.55),
                    marginTop: 2,
                  }}
                >
                  {[layout.showArtist ? artist : "", layout.showAlbum ? album : ""].filter(Boolean).join(" · ") ||
                    "Open Spotify or any media player"}
                </div>
              )}
            </div>
            {lyrics && !lyrics.synced && (
              <span
                className="rounded-full px-2 py-0.5 text-[8.5px] font-[600] uppercase tracking-[0.14em]"
                style={{
                  color: hexToRgba(typography.textColor, 0.6),
                  background: hexToRgba(typography.inactiveColor, 0.12),
                }}
              >
                {lyrics.instrumental ? "Instrumental" : "Plain lyrics"}
              </span>
            )}
            </motion.div>
          </AnimatePresence>
        )}

        <div ref={viewportRef} className="vl-lyrics" style={{ position: "relative", flex: 1, minHeight: 0 }}>
          {!synced ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
              {lyrics?.instrumental ? (
                <MusicMark
                  color={typography.activeColor}
                  textColor={typography.textColor}
                  mutedColor={hexToRgba(typography.textColor, 0.5)}
                  label="Instrumental"
                  detail="No lyrics for this track"
                  playing={playing}
                  motionOn={motionOn}
                />
              ) : plain.length > 0 ? (
                <div className="w-full overflow-hidden" style={{ maxHeight: "100%" }}>
                  <div
                    className="mx-auto space-y-1.5"
                    style={{
                      maxWidth: `${layout.maxWidth}%`,
                      maskImage: "linear-gradient(180deg, transparent, #000 12%, #000 88%, transparent)",
                    }}
                  >
                    {plain.slice(0, Math.max(layout.visibleLines, 6)).map((line, index) => (
                      <div
                        key={index}
                        style={{
                          ...lineBase,
                          fontSize: typography.fontSize * 0.72,
                          opacity: typography.inactiveOpacity + 0.25,
                          lineHeight: 1.35,
                        }}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <LogoMark size={34} className="opacity-70" />
                  <div style={{ fontSize: Math.max(12, typography.fontSize * 0.38), color: typography.textColor }}>
                    {media.title ? "Finding the words..." : "Waiting for music"}
                  </div>
                  <div
                    style={{
                      fontSize: Math.max(9.5, typography.fontSize * 0.25),
                      color: hexToRgba(typography.textColor, 0.5),
                    }}
                  >
                    {media.title
                      ? `${media.title}${media.artist ? ` — ${media.artist}` : ""}`
                      : "Start a track in Spotify, Apple Music or any media player"}
                  </div>
                  {playing && (
                    <div className="mt-1 flex items-center gap-1.5" style={{ color: "#63e2d0" }}>
                      <Radio className="h-3 w-3" />
                      <span className="text-[9px] uppercase tracking-[0.18em]">Listening</span>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              <div
                ref={sheetRef}
                className="vl-sheet"
                style={{
                  position: "relative",
                  transform: `translate3d(0, ${animation.scrollBehavior === "none" ? 0 : sheetOffset}px, 0)`,
                  opacity: inInterlude ? 0 : 1,
                  transitionProperty: "transform, opacity",
                  transitionDuration: `${scrollDuration}ms`,
                  transitionTimingFunction: scrollEase,
                }}
              >
                {syncedLines.map((line, index) => {
                  const active = index === activeIndex && !inInterlude;
                  return (
                    <LyricRow
                      key={`${line.startMs}-${index}`}
                      line={line}
                      index={index}
                      active={active}
                      distance={Math.abs(index - activeIndex)}
                      delta={index - activeIndex}
                      effective={active ? effective : 0}
                      progress={active ? progress : 0}
                      motionOn={motionOn}
                      animation={animation}
                      typography={typography}
                      layout={layout}
                      lineBase={lineBase}
                      transitionDuration={transitionDuration}
                      transitionEase={transitionEase}
                    />
                  );
                })}
              </div>
              {inInterlude && interlude && (
                <MusicMark
                  color={typography.activeColor}
                  textColor={typography.textColor}
                  mutedColor={hexToRgba(typography.textColor, 0.45)}
                  label={interlude.label}
                  detail={interlude.kind === "interlude" ? "Music continues" : undefined}
                  playing={playing}
                  motionOn={motionOn}
                />
              )}
            </>
          )}
        </div>

        {layout.showProgress && media.durationMs > 0 && (
          <div
            className="relative z-[1] mt-3 shrink-0"
            style={{
              filter: isPureHud ? "drop-shadow(0 2px 4px rgba(0,0,0,0.85))" : undefined,
            }}
          >
            <div className="vl-progress" style={{ color: typography.activeColor }}>
              <span
                style={{
                  width: `${Math.min(100, Math.max(0, (positionMs / Math.max(1, media.durationMs)) * 100))}%`,
                  transition: "none",
                }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[9px] tabular" style={{ color: hexToRgba(typography.textColor, 0.42) }}>
              <span>{formatTime(positionMs)}</span>
              <span>{formatTime(media.durationMs)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
