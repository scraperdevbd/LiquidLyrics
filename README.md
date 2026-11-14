# LiquidLyrics

<p align="center">
  <img src="public/icon.png" alt="LiquidLyrics Logo" width="128" height="128" style="border-radius: 28px;" />
</p>

<p align="center">
  <strong>Your Music. Your Moments.</strong><br>
  <em>A modern, fluid animated desktop lyrics overlay for Windows.</em>
</p>

<p align="center">
  <a href="https://scraperdevbd.fun"><strong>Developer Website</strong></a> ·
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#installation"><strong>Installation</strong></a> ·
  <a href="#development"><strong>Development</strong></a> ·
  <a href="#tech-stack"><strong>Tech Stack</strong></a>
</p>

---

## Overview

**LiquidLyrics** is a high-performance desktop lyrics overlay for Windows built with Tauri v2, React 19, and Rust. It detects the currently playing track from Spotify, Apple Music, browsers, or any Windows media session, fetches synchronized lyrics from LRCLIB, and renders them in a floating, fully customizable overlay.

---

## Features

- **Floating Glass Overlay**: Transparent, frosted glass or acrylic backdrop with adjustable opacity, blur, border, and artwork backgrounds.
- **Click-Through & Pinning**: Toggle click-through mode so lyrics never interrupt your workflow or gaming sessions.
- **Live Media Session Sync**: Real-time track and playback position synchronization with Spotify Desktop, browsers, and Windows Global System Media Transport Controls (GSMTC).
- **Millisecond-Accurate Lyrics**: Synchronized LRC and enhanced word-by-word timestamps with timeline extrapolation, monotonic drift correction, and instant seek recalibration.
- **Lyrics Matching**: Normalization-aware LRCLIB search that handles remasters, live versions, featured artists, and collaboration credits.
- **39 Animation Presets + Custom**: Smooth, dynamic, cinematic, and text-focused presets including Apple Music, Karaoke Fill, Depth Blur, Elastic Pop, Liquid Motion, Neon Pulse, Perspective Tilt, Typewriter, Ribbon Flow, Spotlight, Letter Cascade, Word Cascade, Glow Rise, Shimmer Sweep, Flip Reveal, Clip Wipe, and Stagger Rise.
- **Overlay Studio**: Fine-tune font family, weight, tracking, font size, active/inactive opacity, line gaps, alignment, gradient text, text shadow, and background styling with live preview.
- **20 Type Styles**: One-click typography presets spanning studio clean, cinematic serif, editorial, display, rounded, neon, mono, condensed, luxury, newspaper, architectural, typewriter, bookish, slab, Jakarta, Geist, art deco, handwritten, impact, and Plex Mono looks.
- **Interlude Awareness**: Animated music marks fill instrumental intros, gaps, and outros instead of leaving empty lyrics.
- **Theme Engine**: 32 built-in themes including two dedicated no-background looks, plus custom theme creation, duplication, import, export, and deletion.
- **42 Font Choices**: 36 bundled display, sans, serif, and mono families plus 6 system fonts, all available offline.
- **Global Keybindings**: Hotkeys for toggling the overlay, locking position, adjusting font size, offsetting lyrics, and seeking.
- **Offline Cache**: Fetched lyrics are cached locally for instant retrieval on repeat listening.
- **Data Preservation**: User themes and imported lyrics survive uninstall and upgrade.

---

## Installation

Download `LiquidLyrics_2.0.0_x64-setup.exe` from the `release/` directory and run it.

The installer is branded, supports per-user or per-machine installation, and preserves your themes and lyrics during upgrades or uninstall.

Requirements:

- Windows 10 or Windows 11 (x64)
- WebView2 Runtime (installed automatically when missing)

---

## Development

### Prerequisites

- [Node.js](https://nodejs.org/) v20 or newer
- [Rust](https://www.rust-lang.org/tools/install) stable toolchain
- Windows 10/11 with C++ Build Tools installed

### Setup

```bash
npm install
npm run tauri dev
```

### Production Build

```bash
npm run release
```

The NSIS installer is generated under `src-tauri/target/release/bundle/nsis/`.

### Checks

```bash
npm run build
cargo test --lib
```

Run the Rust tests from `src-tauri/`.

---

## Tech Stack

- **Desktop Framework**: [Tauri v2](https://tauri.app/) (Rust)
- **Frontend Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Motion**: Purpose-built CSS transforms, filters, and easing curves plus Framer Motion spring transitions for the app shell
- **State Management**: [Zustand](https://zustand.docs.pmnd.rs/)
- **Iconography**: [Lucide React](https://lucide.dev/)
- **Media Engine**: Windows GSMTC API via `windows-rs`
- **Lyrics Provider**: [LRCLIB](https://lrclib.net/)

---

## License & Attribution

- **Author**: [ScraperDev BD](https://scraperdevbd.fun)
- **Copyright**: © 2026 ScraperDev BD. All rights reserved.
- **License**: MIT
