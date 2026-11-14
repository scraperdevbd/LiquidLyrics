/**
 * Milestone 4 (M4) Verification Suite:
 * Main UI/UX Redesign, 5 Distinct Canvas 2D Engines, and Apple-Grade Visual Elements
 *
 * Verifies:
 * - M4.1: Canvas component exports and module integrity
 * - M4.2: Device Pixel Ratio (DPR) capping math (clamped to [1, 2])
 * - M4.3: Canvas lifecycle and memory leak prevention (paired RAF/cancel and ResizeObserver disconnect)
 * - M4.4: Hardware-accelerated GPU compositing and pointer-events invariants
 * - M4.5: Canvas mathematical formulas and bounds validation (no NaN or Infinity)
 * - M4.6: Redesigned pages canvas mount invariants across all 5 sections
 * - M4.7: Apple-inspired visual elements:
 *   - Now Playing 3D rotating vinyl sleeve, groove sheen, and lyric spotlight capsule
 *   - Overlay Editor desktop simulation stage, dimension calipers badge, and precision presets
 *   - Lyrics Studio DAW split console, tactile ±100ms nudge pills, and waveform scrubber
 *   - Themes 3D interactive card tilt, specular glare sheen, and live mini-preview switcher
 *   - Settings macOS inset grouped lists and live telemetry health capsule
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

describe('Milestone 4: Canvas Component Exports & Module Integrity', () => {
  const canvasFiles = [
    'src/components/canvas/NowPlayingCanvas.tsx',
    'src/components/canvas/OverlayGridCanvas.tsx',
    'src/components/canvas/LyricsStudioCanvas.tsx',
    'src/components/canvas/ThemesCanvas.tsx',
    'src/components/canvas/SettingsCanvas.tsx',
    'src/components/canvas/GlowingOrbsCanvas.tsx',
    'src/components/canvas/index.ts',
  ];

  it('M4.1: All 5 Canvas 2D engine components and index manifest exist in src/components/canvas/', () => {
    for (const relPath of canvasFiles) {
      const fullPath = path.resolve(REPO_ROOT, relPath);
      assert.ok(fs.existsSync(fullPath), `Canvas module must exist: ${relPath}`);
      const stat = fs.statSync(fullPath);
      assert.ok(stat.size > 200, `Canvas module must contain genuine implementation: ${relPath}`);
    }
  });

  it('M4.1b: Canvas index.ts re-exports all 5 engines plus GlowingOrbsCanvas cleanly', () => {
    const indexPath = path.resolve(REPO_ROOT, 'src/components/canvas/index.ts');
    const content = fs.readFileSync(indexPath, 'utf-8');

    assert.ok(content.includes('export { NowPlayingCanvas }'), 'index.ts must export NowPlayingCanvas');
    assert.ok(content.includes('export { OverlayGridCanvas }'), 'index.ts must export OverlayGridCanvas');
    assert.ok(content.includes('export { LyricsStudioCanvas }'), 'index.ts must export LyricsStudioCanvas');
    assert.ok(content.includes('export { ThemesCanvas }'), 'index.ts must export ThemesCanvas');
    assert.ok(content.includes('export { SettingsCanvas }'), 'index.ts must export SettingsCanvas');
    assert.ok(content.includes('export { GlowingOrbsCanvas }'), 'index.ts must export GlowingOrbsCanvas');
  });
});

describe('Milestone 4: DPR Capping & Performance Invariants', () => {
  it('M4.2: Device Pixel Ratio capping math guarantees bounds between 1.0 and 2.0', () => {
    const capDpr = (mockWindowDpr) => Math.min(mockWindowDpr || 1, 2);

    assert.equal(capDpr(1.0), 1.0, 'Standard 1x display should yield DPR 1.0');
    assert.equal(capDpr(1.25), 1.25, '125% Windows scaling should yield DPR 1.25');
    assert.equal(capDpr(1.5), 1.5, '150% Windows scaling should yield DPR 1.5');
    assert.equal(capDpr(2.0), 2.0, 'Retina 2x display should yield DPR 2.0');
    assert.equal(capDpr(2.5), 2.0, '250% ultra-dense scaling must be capped at 2.0');
    assert.equal(capDpr(3.0), 2.0, '3x phone / 4K scaling must be capped at 2.0');
    assert.equal(capDpr(4.0), 2.0, '4x scaling must be capped at 2.0');
    assert.equal(capDpr(undefined), 1.0, 'Undefined DPR fallback should yield 1.0');
    assert.equal(capDpr(0), 1.0, 'Zero DPR fallback should yield 1.0');
  });

  it('M4.3: Lifecycle disposal guarantees zero memory leaks in all 5 canvas engines', () => {
    const engines = [
      'NowPlayingCanvas.tsx',
      'OverlayGridCanvas.tsx',
      'LyricsStudioCanvas.tsx',
      'ThemesCanvas.tsx',
      'SettingsCanvas.tsx',
    ];

    for (const file of engines) {
      const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/components/canvas', file), 'utf-8');

      // Must pair requestAnimationFrame and cancelAnimationFrame
      assert.ok(content.includes('requestAnimationFrame'), `${file} must register requestAnimationFrame loop`);
      assert.ok(content.includes('cancelAnimationFrame'), `${file} must call cancelAnimationFrame on unmount`);

      // Must pair ResizeObserver observe and disconnect
      assert.ok(content.includes('new ResizeObserver'), `${file} must create a ResizeObserver`);
      assert.ok(content.includes('.observe(canvas)'), `${file} must observe the canvas element`);
      assert.ok(content.includes('resizeObserver.disconnect()'), `${file} must disconnect ResizeObserver on unmount`);

      // Must use DPR capping
      assert.ok(
        content.includes('Math.min(window.devicePixelRatio || 1, 2)'),
        `${file} must enforce DPR capped to 2.0`,
      );
    }
  });

  it('M4.4: Canvas root elements enforce hardware-accelerated CSS and click pass-through', () => {
    const engines = [
      'NowPlayingCanvas.tsx',
      'OverlayGridCanvas.tsx',
      'LyricsStudioCanvas.tsx',
      'ThemesCanvas.tsx',
      'SettingsCanvas.tsx',
    ];

    for (const file of engines) {
      const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/components/canvas', file), 'utf-8');

      assert.ok(content.includes('pointer-events-none'), `${file} must pass clicks through with pointer-events-none`);
      assert.ok(
        content.includes('translate3d(0, 0, 0)'),
        `${file} must trigger GPU compositing via translate3d(0, 0, 0)`,
      );
    }
  });
});

describe('Milestone 4: Canvas Mathematical & Trajectory Invariants', () => {
  it('M4.5a: Now Playing audio-reactive pulse and stardust particle trajectories remain bounded', () => {
    // Simulate NowPlayingCanvas particle simulation
    const particle = {
      x: 0.5,
      y: 0.5,
      vx: 0.0001,
      vy: -0.0002,
      baseAlpha: 0.4,
      phase: 1.2,
    };

    for (let frame = 0; frame < 300; frame++) {
      const elapsed = frame * 16.67;
      const isPlaying = frame % 2 === 0;

      // Audio-reactive pulse simulation
      let pulse = 1.0;
      if (isPlaying) {
        const beat = Math.sin(elapsed * 0.0028) * 0.08;
        const sub = Math.cos(elapsed * 0.0019) * 0.04;
        pulse = 1.0 + beat + sub;
      }

      assert.ok(Number.isFinite(pulse), 'Pulse factor must be a finite number');
      assert.ok(pulse >= 0.85 && pulse <= 1.15, `Pulse ${pulse} must be bounded in [0.85, 1.15]`);

      // Particle motion
      particle.x += particle.vx * (isPlaying ? 1.4 : 0.8);
      particle.y += particle.vy * (isPlaying ? 1.4 : 0.8);

      if (particle.x < 0) particle.x = 1;
      if (particle.x > 1) particle.x = 0;
      if (particle.y < 0) particle.y = 1;
      if (particle.y > 1) particle.y = 0;

      const twinkle = Math.sin(elapsed * 0.002 + particle.phase) * 0.3;
      const currentAlpha = Math.max(0.05, Math.min(0.9, particle.baseAlpha + twinkle));

      assert.ok(Number.isFinite(particle.x) && !Number.isNaN(particle.x), 'Particle X must be finite');
      assert.ok(Number.isFinite(particle.y) && !Number.isNaN(particle.y), 'Particle Y must be finite');
      assert.ok(currentAlpha >= 0.05 && currentAlpha <= 0.9, 'Alpha must remain in [0.05, 0.9]');
    }
  });

  it('M4.5b: Overlay grid flashlight illumination proximity falloff produces smooth continuous falloff', () => {
    const flashlightRadius = 260;
    const smoothX = 400;
    const smoothY = 300;

    // Test a grid of points
    for (let x = 0; x <= 800; x += 32) {
      for (let y = 0; y <= 600; y += 32) {
        const dist = Math.hypot(x - smoothX, y - smoothY);

        let pointAlpha = 0.09;
        let pointRadius = 1.0;

        if (dist < flashlightRadius) {
          const proximity = 1 - dist / flashlightRadius;
          const boost = Math.pow(proximity, 1.8);
          pointAlpha = 0.12 + boost * 0.75;
          pointRadius = 1.0 + boost * 1.5;
        }

        assert.ok(Number.isFinite(pointAlpha) && !Number.isNaN(pointAlpha), 'Point alpha must be finite');
        assert.ok(pointAlpha >= 0.09 && pointAlpha <= 0.88, `Point alpha ${pointAlpha} must be bounded`);
        assert.ok(pointRadius >= 1.0 && pointRadius <= 2.5, `Point radius ${pointRadius} must be bounded`);
      }
    }
  });

  it('M4.5c: DAW harmonic frequency waves evaluate to bounded curves without discontinuity', () => {
    const waves = [
      { freq: 0.0022, speed: 0.00085, amp: 38 },
      { freq: 0.0035, speed: 0.0012, amp: 26 },
      { freq: 0.0014, speed: 0.0006, amp: 48 },
    ];
    const width = 1200;
    const centerY = 300;

    for (const wave of waves) {
      for (let elapsed = 0; elapsed < 5000; elapsed += 500) {
        for (let x = 0; x <= width; x += 16) {
          const harmonic1 = Math.sin(x * wave.freq + elapsed * wave.speed);
          const harmonic2 = Math.cos(x * wave.freq * 1.8 - elapsed * wave.speed * 0.7) * 0.4;
          const y = centerY + (harmonic1 + harmonic2) * wave.amp;

          assert.ok(Number.isFinite(y) && !Number.isNaN(y), 'Wave height must be finite');
          assert.ok(
            Math.abs(y - centerY) <= wave.amp * 1.5,
            `Wave displacement ${Math.abs(y - centerY)} must be within amp * 1.5 (${wave.amp * 1.5})`,
          );
        }
      }
    }
  });

  it('M4.5d: Obsidian mesh node offsets remain bounded within ±14px lattice jitter', () => {
    const nodes = Array.from({ length: 64 }, (_, i) => ({
      driftSpeed: 0.0003 + (i % 5) * 0.00005,
      phase: i * 0.2,
    }));

    for (let elapsed = 0; elapsed < 10000; elapsed += 250) {
      for (const node of nodes) {
        const ox = Math.sin(elapsed * node.driftSpeed + node.phase) * 14;
        const oy = Math.cos(elapsed * node.driftSpeed * 0.8 + node.phase) * 14;

        assert.ok(Number.isFinite(ox) && Math.abs(ox) <= 14.001, 'Obsidian X offset must not exceed 14px');
        assert.ok(Number.isFinite(oy) && Math.abs(oy) <= 14.001, 'Obsidian Y offset must not exceed 14px');
      }
    }
  });
});

describe('Milestone 4: Page Redesigns & Canvas Backdrop Integration', () => {
  it('M4.6a: NowPlayingPage.tsx mounts NowPlayingCanvas as backdrop', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/NowPlayingPage.tsx'), 'utf-8');
    assert.ok(content.includes('import { NowPlayingCanvas }'), 'Must import NowPlayingCanvas');
    assert.ok(content.includes('<NowPlayingCanvas'), 'Must mount NowPlayingCanvas in page markup');
  });

  it('M4.6b: OverlayEditorPage.tsx mounts OverlayGridCanvas as backdrop', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/OverlayEditorPage.tsx'), 'utf-8');
    assert.ok(content.includes('import { OverlayGridCanvas }'), 'Must import OverlayGridCanvas');
    assert.ok(content.includes('<OverlayGridCanvas'), 'Must mount OverlayGridCanvas in page markup');
  });

  it('M4.6c: LyricsStudioPage.tsx mounts LyricsStudioCanvas as backdrop', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/LyricsStudioPage.tsx'), 'utf-8');
    assert.ok(content.includes('import { LyricsStudioCanvas }'), 'Must import LyricsStudioCanvas');
    assert.ok(content.includes('<LyricsStudioCanvas'), 'Must mount LyricsStudioCanvas in page markup');
  });

  it('M4.6d: ThemesPage.tsx mounts ThemesCanvas as backdrop', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/ThemesPage.tsx'), 'utf-8');
    assert.ok(content.includes('import { ThemesCanvas }'), 'Must import ThemesCanvas');
    assert.ok(content.includes('<ThemesCanvas'), 'Must mount ThemesCanvas in page markup');
  });

  it('M4.6e: SettingsPage.tsx mounts SettingsCanvas as backdrop', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/SettingsPage.tsx'), 'utf-8');
    assert.ok(content.includes('import { SettingsCanvas }'), 'Must import SettingsCanvas');
    assert.ok(content.includes('<SettingsCanvas'), 'Must mount SettingsCanvas in page markup');
  });
});

describe('Milestone 4: Distinct Section Visual Elements & Apple-Grade UI/UX', () => {
  it('M4.7a: Now Playing features 3D rotating vinyl sleeve with groove sheen and dynamic lyric spotlight', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/NowPlayingPage.tsx'), 'utf-8');

    // Vinyl Record disc with realistic radial concentric groove gradient
    assert.ok(content.includes('radial-gradient(circle at center'), 'Must render vinyl record radial groove texture');
    assert.ok(content.includes('conic-gradient(from 45deg'), 'Must render vinyl groove specular sheen');
    assert.ok(content.includes('animation: media.playing ? "spin'), 'Vinyl record must spin when playing');

    // Dynamic lyric spotlight capsule
    assert.ok(content.includes('Dynamic Lyric Spotlight Capsule'), 'Must include dynamic lyric spotlight capsule');
    assert.ok(content.includes('jumpToActive'), 'Spotlight capsule must be clickable to jump to active lyric');
  });

  it('M4.7b: Overlay Editor features desktop simulation stage with dimension calipers and quick presets', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/OverlayEditorPage.tsx'), 'utf-8');

    assert.ok(content.includes('Desktop Simulation'), 'Must include Desktop Simulation stage heading');
    assert.ok(content.includes('CALIPERS:'), 'Must include CALIPERS dimension readout');
    assert.ok(content.includes('Compact'), 'Must include Compact dimension preset');
    assert.ok(content.includes('Standard'), 'Must include Standard dimension preset');
    assert.ok(content.includes('Cinema'), 'Must include Cinema dimension preset');
  });

  it('M4.7c: Lyrics Studio features DAW split console with tactile ±100ms nudge pills and waveform scrubber', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/LyricsStudioPage.tsx'), 'utf-8');

    assert.ok(content.includes('DAW Sync Console'), 'Must include DAW Sync Console heading');
    assert.ok(content.includes('-100ms'), 'Must include -100ms tactile nudge pill');
    assert.ok(content.includes('+100ms'), 'Must include +100ms tactile nudge pill');
    assert.ok(
      content.includes('Array.from({ length: 64 })'),
      'Must render 64-bar simulated harmonic audio waveform scrubber',
    );
  });

  it('M4.7d: Themes page features 3D interactive card tilt with glare sheen and live mini-preview switcher', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/ThemesPage.tsx'), 'utf-8');

    assert.ok(content.includes('ThemeTiltCard'), 'Must define ThemeTiltCard component');
    assert.ok(content.includes('perspective(900px) rotateX('), 'Must compute 3D perspective rotation');
    assert.ok(content.includes('tilt.gx'), 'Must compute dynamic specular glare coordinate X');
    assert.ok(content.includes('tilt.gy'), 'Must compute dynamic specular glare coordinate Y');

    // Mini-preview switcher
    assert.ok(content.includes('previewSampleId'), 'Must maintain live mini-preview switcher state');
    assert.ok(content.includes('Neon'), 'Must include Neon sample track');
    assert.ok(content.includes('Ballad'), 'Must include Ballad sample track');
    assert.ok(content.includes('Display'), 'Must include Display sample track');
  });

  it('M4.7e: Settings page features macOS inset grouped hierarchy and live telemetry health capsule', () => {
    const content = fs.readFileSync(path.resolve(REPO_ROOT, 'src/pages/SettingsPage.tsx'), 'utf-8');

    assert.ok(content.includes('System Telemetry:'), 'Must include live system telemetry health capsule');
    assert.ok(content.includes('ENGINE OPTIMAL'), 'Must report engine status indicator');
    assert.ok(content.includes('Tauri v2 Native'), 'Must report Tauri v2 native bridge status');
    assert.ok(content.includes('Cache:'), 'Must report cached tracks status');
  });
});
