import type { LyricsDoc, WordTiming } from "../types";
import { clamp } from "./utils";

export function effectivePosition(positionMs: number, offsetMs: number): number {
  return positionMs - offsetMs;
}

export function lineIndexAt(doc: LyricsDoc | null, positionMs: number, offsetMs: number): number {
  if (!doc || !doc.synced || doc.lines.length === 0) return -1;
  const effective = effectivePosition(positionMs, offsetMs);
  let found = -1;
  for (let index = 0; index < doc.lines.length; index += 1) {
    if (effective >= doc.lines[index].startMs) {
      found = index;
    } else {
      break;
    }
  }
  return found;
}

export function lineProgressAt(doc: LyricsDoc | null, index: number, positionMs: number, offsetMs: number): number {
  if (!doc || index < 0 || index >= doc.lines.length) return 0;
  const line = doc.lines[index];
  const effective = effectivePosition(positionMs, offsetMs);
  const span = Math.max(1, line.endMs - line.startMs);
  return clamp((effective - line.startMs) / span, 0, 1);
}

export type InterludeKind = "intro" | "interlude" | "outro";

export interface InterludeState {
  active: boolean;
  kind: InterludeKind;
  label: string;
  progress: number;
}

const INTERLUDE_MIN_GAP_MS = 4_200;
const INTERLUDE_LEAD_MS = 320;

function estimatedLineMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const characters = text.trim().length;
  return clamp(700 + words * 135 + characters * 34, 1_400, 6_500);
}

export function interludeAt(
  doc: LyricsDoc | null,
  positionMs: number,
  offsetMs: number,
  durationMs: number,
): InterludeState {
  const idle: InterludeState = { active: false, kind: "interlude", label: "", progress: 0 };
  if (!doc || !doc.synced || doc.lines.length === 0) return idle;

  const effective = effectivePosition(positionMs, offsetMs);
  if (effective < 800) return idle;

  const first = doc.lines[0];
  if (effective < first.startMs - 250) {
    const gap = first.startMs - 800;
    if (gap < INTERLUDE_MIN_GAP_MS) return idle;
    return {
      active: true,
      kind: "intro",
      label: "Intro",
      progress: clamp((effective - 800) / Math.max(1, first.startMs - 800), 0, 1),
    };
  }

  const current = lineIndexAt(doc, positionMs, offsetMs);
  const next = current + 1 < doc.lines.length ? doc.lines[current + 1] : null;
  const line = current >= 0 ? doc.lines[current] : null;
  if (!line) return idle;

  const vocalEnd = Math.min(
    line.endMs,
    line.startMs + estimatedLineMs(line.text),
  );
  const boundary = next ? next.startMs : durationMs;
  const idleStart = vocalEnd + INTERLUDE_LEAD_MS;

  if (!next && durationMs <= 0) return idle;
  if (effective < idleStart) return idle;
  if (boundary - vocalEnd < INTERLUDE_MIN_GAP_MS) return idle;
  if (effective > boundary - 220) return idle;

  return {
    active: true,
    kind: next ? "interlude" : "outro",
    label: next ? "Instrumental" : "Outro",
    progress: clamp((effective - idleStart) / Math.max(1, boundary - 220 - idleStart), 0, 1),
  };
}

export function activeWordIndex(words: WordTiming[] | null, positionMs: number): number {
  if (!words || words.length === 0) return -1;
  let found = -1;
  for (let index = 0; index < words.length; index += 1) {
    if (positionMs >= words[index].startMs) {
      found = index;
    } else {
      break;
    }
  }
  return found;
}

export function wordProgress(word: WordTiming, positionMs: number): number {
  const span = Math.max(1, word.endMs - word.startMs);
  return clamp((positionMs - word.startMs) / span, 0, 1);
}

export function plainLines(doc: LyricsDoc | null): string[] {
  if (!doc) return [];
  if (doc.plain) {
    return doc.plain.split("\n").map((line) => line.trim()).filter(Boolean);
  }
  return doc.lines.map((line) => line.text).filter(Boolean);
}

export function timestamp(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const minutes = Math.floor(clamped / 60000);
  const seconds = Math.floor((clamped % 60000) / 1000);
  const centis = Math.floor((clamped % 1000) / 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
}

export function toLrc(doc: LyricsDoc | null, includeOffset = true): string {
  if (!doc) return "";
  const header = [
    doc.title ? `[ti:${doc.title}]` : "",
    doc.artist ? `[ar:${doc.artist}]` : "",
    doc.album ? `[al:${doc.album}]` : "",
    includeOffset ? `[offset:${doc.offsetMs}]` : "",
    "[by:LiquidLyrics]",
  ].filter(Boolean);
  if (!doc.synced || doc.lines.length === 0) {
    return [...header, "", doc.plain ?? doc.lines.map((line) => line.text).join("\n")].join("\n").trim();
  }
  const body = doc.lines.map((line) => `[${timestamp(line.startMs)}]${line.text}`);
  return [...header, "", ...body].join("\n");
}

export function lyricStatusTone(state: string): "live" | "warn" | "error" | "idle" {
  switch (state) {
    case "synced":
      return "live";
    case "searching":
      return "warn";
    case "not_found":
    case "idle":
      return "idle";
    default:
      return "live";
  }
}

export interface EditableLyricLine {
  id: string;
  startMs: number;
  text: string;
}

export function parseTimestamp(str: string): number | null {
  const match = str.trim().match(/^\[?(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]?$/);
  if (!match) return null;
  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  let ms = 0;
  if (match[3]) {
    const rawFrac = match[3];
    if (rawFrac.length === 1) ms = parseInt(rawFrac, 10) * 100;
    else if (rawFrac.length === 2) ms = parseInt(rawFrac, 10) * 10;
    else ms = parseInt(rawFrac.slice(0, 3), 10);
  }
  return minutes * 60000 + seconds * 1000 + ms;
}

export function parseLrcToLines(lrcText: string): EditableLyricLine[] {
  if (!lrcText) return [];
  const rawLines = lrcText.split("\n");
  const result: EditableLyricLine[] = [];
  const timeTagRegex = /\[(\d{1,3}:\d{2}(?:[.:]\d{1,3})?)\]/g;

  let counter = 0;
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Skip non-timed metadata tags e.g. [ar:Artist], [ti:Title], [al:Album], [by:...], [offset:...]
    if (/^\[(ti|ar|al|by|offset|length|re|ve):/i.test(trimmed)) {
      continue;
    }

    const tags: string[] = [];
    let match: RegExpExecArray | null;
    timeTagRegex.lastIndex = 0;
    while ((match = timeTagRegex.exec(trimmed)) !== null) {
      tags.push(match[1]);
    }

    if (tags.length > 0) {
      const cleanText = trimmed.replace(timeTagRegex, "").trim();
      for (const tag of tags) {
        const ms = parseTimestamp(tag) ?? 0;
        result.push({
          id: `line-${counter++}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          startMs: ms,
          text: cleanText,
        });
      }
    } else {
      // Plain text line without timestamp
      result.push({
        id: `line-${counter++}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        startMs: 0,
        text: trimmed,
      });
    }
  }

  return result.sort((a, b) => a.startMs - b.startMs);
}

export function linesToLrc(
  lines: Array<{ startMs: number; text: string }>,
  meta?: { title?: string; artist?: string; album?: string; offsetMs?: number },
): string {
  const header: string[] = [];
  if (meta?.title) header.push(`[ti:${meta.title}]`);
  if (meta?.artist) header.push(`[ar:${meta.artist}]`);
  if (meta?.album) header.push(`[al:${meta.album}]`);
  if (meta?.offsetMs !== undefined && meta.offsetMs !== 0) header.push(`[offset:${meta.offsetMs}]`);
  header.push("[by:LiquidLyrics]");

  const sorted = [...lines].sort((a, b) => a.startMs - b.startMs);
  const body = sorted.map((line) => `[${timestamp(line.startMs)}]${line.text}`);

  return [...header, "", ...body].join("\n").trim();
}
