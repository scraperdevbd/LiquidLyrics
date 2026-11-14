// 69 Curated Lightweight Generative SVG Vector Backgrounds for LiquidLyrics
// Optimized, pure vector, zero asset bloat, pure SVG data URIs

export interface SvgBackground {
  id: string;
  name: string;
  category: "cyberpunk" | "space" | "aurora" | "abstract" | "liquid" | "oled" | "gradients" | "retro";
  svg: string;
  dominantColor: string;
  accentColor: string;
  recommendedFont: string;
}

export const SVG_CATEGORIES: { id: SvgBackground["category"]; label: string; count: number }[] = [
  { id: "cyberpunk", label: "Cyberpunk", count: 9 },
  { id: "space", label: "Cosmic Space", count: 9 },
  { id: "aurora", label: "Aurora Borealis", count: 9 },
  { id: "abstract", label: "Abstract Modern", count: 9 },
  { id: "liquid", label: "Liquid Waves", count: 9 },
  { id: "oled", label: "OLED Obsidian", count: 8 },
  { id: "gradients", label: "Gradient Meshes", count: 8 },
  { id: "retro", label: "Retro CRT & Vinyl", count: 8 },
];

function encodeSvg(svgContent: string): string {
  const clean = svgContent
    .replace(/\n/g, "")
    .replace(/\s+/g, " ")
    .replace(/"/g, "'")
    .replace(/#/g, "%23");
  return `data:image/svg+xml;utf8,${clean}`;
}

export const SVG_BACKGROUNDS: SvgBackground[] = [
  // =========================================================================
  // --- 1. Cyberpunk & Tokyo Neon (9 backgrounds) ---
  // =========================================================================
  {
    id: "svg-neon-grid",
    name: "Neon Horizon Grid",
    category: "cyberpunk",
    dominantColor: "#090A14",
    accentColor: "#00F0FF",
    recommendedFont: "Space Grotesk Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400' width='100%' height='100%'>
        <defs>
          <linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stop-color='#080614'/>
            <stop offset='60%' stop-color='#190c2e'/>
            <stop offset='100%' stop-color='#3b1054'/>
          </linearGradient>
          <linearGradient id='gridFade' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stop-color='#ff007f' stop-opacity='0'/>
            <stop offset='100%' stop-color='#00f0ff' stop-opacity='0.45'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='url(#sky)'/>
        <circle cx='400' cy='220' r='110' fill='#ff0055' opacity='0.28' filter='blur(20px)'/>
        <g stroke='url(#gridFade)' stroke-width='1.2'>
          <line x1='0' y1='220' x2='800' y2='220'/>
          <line x1='0' y1='235' x2='800' y2='235'/>
          <line x1='0' y1='255' x2='800' y2='255'/>
          <line x1='0' y1='285' x2='800' y2='285'/>
          <line x1='0' y1='330' x2='800' y2='330'/>
          <line x1='0' y1='390' x2='800' y2='390'/>
          <line x1='400' y1='220' x2='-200' y2='400'/>
          <line x1='400' y1='220' x2='0' y2='400'/>
          <line x1='400' y1='220' x2='150' y2='400'/>
          <line x1='400' y1='220' x2='300' y2='400'/>
          <line x1='400' y1='220' x2='400' y2='400'/>
          <line x1='400' y1='220' x2='500' y2='400'/>
          <line x1='400' y1='220' x2='650' y2='400'/>
          <line x1='400' y1='220' x2='800' y2='400'/>
          <line x1='400' y1='220' x2='1000' y2='400'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-shibuya-rain",
    name: "Shibuya Rain",
    category: "cyberpunk",
    dominantColor: "#05070f",
    accentColor: "#ff007f",
    recommendedFont: "JetBrains Mono Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#05070f'/>
        <g opacity='0.35'>
          <line x1='50' y1='0' x2='30' y2='400' stroke='#00f0ff' stroke-width='1' stroke-dasharray='12,24'/>
          <line x1='140' y1='0' x2='110' y2='400' stroke='#ff007f' stroke-width='1.5' stroke-dasharray='20,30'/>
          <line x1='280' y1='0' x2='250' y2='400' stroke='#ffe600' stroke-width='0.8' stroke-dasharray='15,35'/>
          <line x1='390' y1='0' x2='360' y2='400' stroke='#00f0ff' stroke-width='1.2' stroke-dasharray='25,20'/>
          <line x1='520' y1='0' x2='490' y2='400' stroke='#ff007f' stroke-width='1' stroke-dasharray='10,40'/>
          <line x1='670' y1='0' x2='640' y2='400' stroke='#00f0ff' stroke-width='1.4' stroke-dasharray='18,28'/>
          <line x1='760' y1='0' x2='730' y2='400' stroke='#ffe600' stroke-width='1' stroke-dasharray='14,24'/>
        </g>
        <circle cx='200' cy='140' r='120' fill='#00f0ff' opacity='0.08' filter='blur(30px)'/>
        <circle cx='600' cy='250' r='140' fill='#ff007f' opacity='0.09' filter='blur(35px)'/>
      </svg>
    `),
  },
  {
    id: "svg-circuit-matrix",
    name: "Cyber Circuit",
    category: "cyberpunk",
    dominantColor: "#04090c",
    accentColor: "#00ff66",
    recommendedFont: "Fira Code",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#04090c'/>
        <g stroke='#00ff66' stroke-width='1' fill='none' opacity='0.25'>
          <path d='M0,80 H180 L220,120 H360 L390,90 H540 L580,130 H800'/>
          <path d='M0,240 H120 L160,200 H280 L310,230 H480 L520,190 H680 L720,230 H800'/>
          <path d='M0,320 H220 L250,290 H440 L470,320 H800'/>
          <circle cx='180' cy='80' r='3' fill='#00ff66'/>
          <circle cx='360' cy='120' r='3' fill='#00ff66'/>
          <circle cx='540' cy='90' r='3' fill='#00ff66'/>
          <circle cx='160' cy='200' r='3' fill='#00ff66'/>
          <circle cx='480' cy='230' r='3' fill='#00ff66'/>
          <circle cx='250' cy='290' r='3' fill='#00ff66'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-tokyo-night",
    name: "Tokyo Nightfall",
    category: "cyberpunk",
    dominantColor: "#0b0817",
    accentColor: "#a374ff",
    recommendedFont: "Syne Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <radialGradient id='tnGlow' cx='50%' cy='50%' r='50%'>
            <stop offset='0%' stop-color='#7000ff' stop-opacity='0.35'/>
            <stop offset='100%' stop-color='#000000' stop-opacity='0'/>
          </radialGradient>
        </defs>
        <rect width='100%' height='100%' fill='#080611'/>
        <circle cx='400' cy='180' r='260' fill='url(#tnGlow)'/>
        <path d='M100,320 Q250,220 400,300 T700,240' fill='none' stroke='#ff00aa' stroke-width='2' opacity='0.3'/>
        <path d='M150,340 Q300,250 450,320 T750,270' fill='none' stroke='#00e5ff' stroke-width='1.5' opacity='0.25'/>
      </svg>
    `),
  },
  {
    id: "svg-synth-sunset",
    name: "80s Synth Sunset",
    category: "cyberpunk",
    dominantColor: "#150824",
    accentColor: "#ff7700",
    recommendedFont: "Outfit Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <linearGradient id='sunset' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stop-color='#ff0077'/>
            <stop offset='50%' stop-color='#ff7700'/>
            <stop offset='100%' stop-color='#ffdd00'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='#0d0517'/>
        <circle cx='400' cy='210' r='90' fill='url(#sunset)' opacity='0.85'/>
        <g fill='#0d0517'>
          <rect x='300' y='180' width='200' height='3'/>
          <rect x='300' y='190' width='200' height='4.5'/>
          <rect x='300' y='202' width='200' height='6'/>
          <rect x='300' y='216' width='200' height='8'/>
          <rect x='300' y='232' width='200' height='10'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-laser-pulse",
    name: "Laser Pulse",
    category: "cyberpunk",
    dominantColor: "#05060b",
    accentColor: "#ff0055",
    recommendedFont: "Space Grotesk Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#05060b'/>
        <line x1='0' y1='200' x2='800' y2='200' stroke='#ff0055' stroke-width='2' opacity='0.7' filter='blur(2px)'/>
        <line x1='0' y1='200' x2='800' y2='200' stroke='#ffffff' stroke-width='1' opacity='0.9'/>
        <circle cx='400' cy='200' r='50' fill='none' stroke='#ff0055' stroke-width='1.5' opacity='0.4'/>
        <circle cx='400' cy='200' r='100' fill='none' stroke='#ff0055' stroke-width='1' stroke-dasharray='4,8' opacity='0.3'/>
        <circle cx='400' cy='200' r='160' fill='none' stroke='#ff0055' stroke-width='0.8' stroke-dasharray='6,12' opacity='0.2'/>
      </svg>
    `),
  },
  {
    id: "svg-hex-cyber",
    name: "Hexagonal Lattice",
    category: "cyberpunk",
    dominantColor: "#070c14",
    accentColor: "#00d4ff",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='hex' width='40' height='69.282' patternUnits='userSpaceOnUse'>
            <path d='M 40 0 L 20 11.547 L 0 0 L 0 23.094 L 20 34.641 L 40 23.094 Z M 0 34.641 L 20 46.188 L 0 57.735 L 0 80.829 L 20 92.376 L 40 80.829 Z' fill='none' stroke='#00d4ff' stroke-width='0.75' opacity='0.16'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='#05080f'/>
        <rect width='100%' height='100%' fill='url(#hex)'/>
        <circle cx='300' cy='150' r='160' fill='#00d4ff' opacity='0.08' filter='blur(40px)'/>
      </svg>
    `),
  },
  {
    id: "svg-arcade-glitch",
    name: "Arcade Glitch",
    category: "cyberpunk",
    dominantColor: "#0a0714",
    accentColor: "#f706cf",
    recommendedFont: "Bebas Neue",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0a0714'/>
        <rect x='100' y='80' width='220' height='6' fill='#00f0ff' opacity='0.35'/>
        <rect x='280' y='140' width='340' height='4' fill='#f706cf' opacity='0.4'/>
        <rect x='80' y='230' width='180' height='8' fill='#ffea00' opacity='0.25'/>
        <rect x='420' y='270' width='260' height='5' fill='#00f0ff' opacity='0.3'/>
        <rect x='200' y='320' width='400' height='3' fill='#f706cf' opacity='0.3'/>
      </svg>
    `),
  },
  {
    id: "svg-cyber-prism",
    name: "Cyber Prism Core",
    category: "cyberpunk",
    dominantColor: "#070814",
    accentColor: "#00ffff",
    recommendedFont: "Syne Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#060712'/>
        <polygon points='400,60 520,200 400,340 280,200' fill='none' stroke='#00ffff' stroke-width='2' opacity='0.35'/>
        <polygon points='400,100 480,200 400,300 320,200' fill='none' stroke='#ff00aa' stroke-width='1.5' opacity='0.4'/>
        <polygon points='400,140 440,200 400,260 360,200' fill='#00ffff' opacity='0.12' filter='blur(10px)'/>
        <line x1='0' y1='200' x2='800' y2='200' stroke='#ff00aa' stroke-width='1' opacity='0.25' stroke-dasharray='10,14'/>
      </svg>
    `),
  },

  // =========================================================================
  // --- 2. Cosmic & Deep Space (9 backgrounds) ---
  // =========================================================================
  {
    id: "svg-deep-nebula",
    name: "Orion Deep Nebula",
    category: "space",
    dominantColor: "#05040a",
    accentColor: "#9c56ff",
    recommendedFont: "Playfair Display Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#030206'/>
        <circle cx='250' cy='160' r='180' fill='#7928ca' opacity='0.28' filter='blur(50px)'/>
        <circle cx='550' cy='220' r='190' fill='#ff0080' opacity='0.22' filter='blur(55px)'/>
        <circle cx='400' cy='280' r='140' fill='#0070f3' opacity='0.20' filter='blur(45px)'/>
        <g fill='#ffffff'>
          <circle cx='80' cy='60' r='1.2' opacity='0.8'/>
          <circle cx='190' cy='110' r='1.5' opacity='0.9'/>
          <circle cx='340' cy='45' r='1.0' opacity='0.6'/>
          <circle cx='510' cy='85' r='1.8' opacity='0.95'/>
          <circle cx='680' cy='50' r='1.2' opacity='0.7'/>
          <circle cx='720' cy='170' r='1.5' opacity='0.85'/>
          <circle cx='630' cy='310' r='1.0' opacity='0.65'/>
          <circle cx='140' cy='290' r='1.4' opacity='0.75'/>
          <circle cx='280' cy='340' r='1.2' opacity='0.8'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-starlight-galaxy",
    name: "Andromeda Spiral",
    category: "space",
    dominantColor: "#04050d",
    accentColor: "#64b5f6",
    recommendedFont: "Instrument Serif",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#04050d'/>
        <ellipse cx='400' cy='200' rx='280' ry='90' fill='none' stroke='#64b5f6' stroke-width='1.5' opacity='0.22' transform='rotate(-18 400 200)'/>
        <ellipse cx='400' cy='200' rx='200' ry='60' fill='none' stroke='#ba68c8' stroke-width='2' opacity='0.28' transform='rotate(-18 400 200)'/>
        <ellipse cx='400' cy='200' rx='110' ry='35' fill='#ffffff' opacity='0.25' filter='blur(12px)' transform='rotate(-18 400 200)'/>
      </svg>
    `),
  },
  {
    id: "svg-solar-eclipse",
    name: "Solar Eclipse Corona",
    category: "space",
    dominantColor: "#050508",
    accentColor: "#ffd54f",
    recommendedFont: "Cormorant Garamond Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#050508'/>
        <circle cx='400' cy='200' r='115' fill='none' stroke='#ffd54f' stroke-width='12' opacity='0.25' filter='blur(14px)'/>
        <circle cx='400' cy='200' r='100' fill='#050508'/>
        <circle cx='400' cy='200' r='99' stroke='#ffe082' stroke-width='1.5' opacity='0.8' fill='none'/>
      </svg>
    `),
  },
  {
    id: "svg-black-hole",
    name: "Event Horizon",
    category: "space",
    dominantColor: "#020204",
    accentColor: "#ff9100",
    recommendedFont: "Anton",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020204'/>
        <ellipse cx='400' cy='200' rx='310' ry='70' fill='none' stroke='#ff9100' stroke-width='4' opacity='0.35' filter='blur(8px)'/>
        <ellipse cx='400' cy='200' rx='280' ry='50' fill='none' stroke='#ff3d00' stroke-width='2' opacity='0.5'/>
        <circle cx='400' cy='200' r='75' fill='#000000'/>
        <circle cx='400' cy='200' r='76' fill='none' stroke='#ffffff' stroke-width='1' opacity='0.6'/>
      </svg>
    `),
  },
  {
    id: "svg-constellation",
    name: "Cassiopeia Web",
    category: "space",
    dominantColor: "#060814",
    accentColor: "#80d8ff",
    recommendedFont: "Geist Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#060814'/>
        <g stroke='#80d8ff' stroke-width='1' opacity='0.3' fill='none'>
          <polyline points='120,180 220,100 360,140 480,80 620,160 710,110'/>
          <polyline points='220,100 300,240 420,290 480,80'/>
          <line x1='360' y1='140' x2='420' y2='290'/>
        </g>
        <g fill='#ffffff'>
          <circle cx='120' cy='180' r='3.5'/>
          <circle cx='220' cy='100' r='4'/>
          <circle cx='360' cy='140' r='3'/>
          <circle cx='480' cy='80' r='4.5'/>
          <circle cx='620' cy='160' r='3.5'/>
          <circle cx='710' cy='110' r='3'/>
          <circle cx='300' cy='240' r='3.5'/>
          <circle cx='420' cy='290' r='4'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-supernova",
    name: "Supernova Flare",
    category: "space",
    dominantColor: "#080310",
    accentColor: "#ea80fc",
    recommendedFont: "Instrument Serif",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#080310'/>
        <circle cx='400' cy='200' r='140' fill='#ea80fc' opacity='0.18' filter='blur(40px)'/>
        <line x1='400' y1='0' x2='400' y2='400' stroke='#ffffff' stroke-width='1.5' opacity='0.35' filter='blur(1px)'/>
        <line x1='0' y1='200' x2='800' y2='200' stroke='#ffffff' stroke-width='1.5' opacity='0.35' filter='blur(1px)'/>
        <circle cx='400' cy='200' r='20' fill='#ffffff' opacity='0.8' filter='blur(4px)'/>
      </svg>
    `),
  },
  {
    id: "svg-lunar-craters",
    name: "Lunar Phase",
    category: "space",
    dominantColor: "#08090d",
    accentColor: "#e0e0e0",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#08090d'/>
        <circle cx='400' cy='200' r='120' fill='#151821' stroke='rgba(255,255,255,0.08)' stroke-width='2'/>
        <path d='M400,80 A120,120 0 0,0 400,320 A85,120 0 0,1 400,80' fill='#e2e6f0' opacity='0.3'/>
        <circle cx='380' cy='160' r='16' fill='#11141c' opacity='0.4'/>
        <circle cx='430' cy='230' r='24' fill='#11141c' opacity='0.35'/>
        <circle cx='360' cy='240' r='12' fill='#11141c' opacity='0.4'/>
      </svg>
    `),
  },
  {
    id: "svg-interstellar-dust",
    name: "Interstellar Dust",
    category: "space",
    dominantColor: "#050612",
    accentColor: "#fef08a",
    recommendedFont: "Urbanist Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#04050e'/>
        <ellipse cx='380' cy='210' rx='360' ry='120' fill='none' stroke='#fde047' stroke-width='1.2' opacity='0.25' stroke-dasharray='12,20' transform='rotate(12 380 210)'/>
        <circle cx='320' cy='180' r='160' fill='#a855f7' opacity='0.16' filter='blur(60px)'/>
        <circle cx='540' cy='240' r='140' fill='#f43f5e' opacity='0.14' filter='blur(50px)'/>
        <circle cx='220' cy='130' r='2' fill='#ffffff' opacity='0.9'/>
        <circle cx='580' cy='160' r='2.5' fill='#ffffff' opacity='0.85'/>
        <circle cx='460' cy='280' r='1.5' fill='#fde047' opacity='0.9'/>
      </svg>
    `),
  },
  {
    id: "svg-pulsar-burst",
    name: "Pulsar Magnetic Rays",
    category: "space",
    dominantColor: "#060312",
    accentColor: "#818cf8",
    recommendedFont: "Sora Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#05020f'/>
        <circle cx='400' cy='200' r='30' fill='#ffffff' opacity='0.9' filter='blur(6px)'/>
        <path d='M400,200 C300,50 150,80 100,200 C150,320 300,350 400,200' fill='none' stroke='#818cf8' stroke-width='1.5' opacity='0.35'/>
        <path d='M400,200 C500,50 650,80 700,200 C650,320 500,350 400,200' fill='none' stroke='#c084fc' stroke-width='1.5' opacity='0.35'/>
        <line x1='400' y1='0' x2='400' y2='400' stroke='#38bdf8' stroke-width='2' opacity='0.6' filter='blur(2px)'/>
      </svg>
    `),
  },

  // =========================================================================
  // --- 3. Aurora & Atmosphere (9 backgrounds) ---
  // =========================================================================
  {
    id: "svg-aurora-borealis",
    name: "Nordic Aurora",
    category: "aurora",
    dominantColor: "#030c0c",
    accentColor: "#00ffb7",
    recommendedFont: "Plus Jakarta Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <linearGradient id='aurora1' x1='0%' y1='100%' x2='100%' y2='0%'>
            <stop offset='0%' stop-color='#00ffb7' stop-opacity='0.45'/>
            <stop offset='50%' stop-color='#0091ff' stop-opacity='0.35'/>
            <stop offset='100%' stop-color='#a855f7' stop-opacity='0.05'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='#02090b'/>
        <path d='M0,280 Q200,140 400,240 T800,160 L800,400 L0,400 Z' fill='url(#aurora1)' filter='blur(25px)'/>
        <path d='M0,230 Q220,100 440,200 T800,120 L800,400 L0,400 Z' fill='url(#aurora1)' filter='blur(35px)' opacity='0.7'/>
      </svg>
    `),
  },
  {
    id: "svg-emerald-polar",
    name: "Emerald Lights",
    category: "aurora",
    dominantColor: "#03140e",
    accentColor: "#2bfd97",
    recommendedFont: "Outfit Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020f0a'/>
        <path d='M0,320 C180,180 320,380 500,200 C640,60 740,240 800,160' fill='none' stroke='#2bfd97' stroke-width='40' opacity='0.25' filter='blur(30px)'/>
        <path d='M0,290 C150,140 360,320 540,160 C680,40 760,180 800,110' fill='none' stroke='#00e5ff' stroke-width='25' opacity='0.22' filter='blur(20px)'/>
      </svg>
    `),
  },
  {
    id: "svg-violet-dawn",
    name: "Violet Dusk",
    category: "aurora",
    dominantColor: "#0f0717",
    accentColor: "#d8b4fe",
    recommendedFont: "Fraunces Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <linearGradient id='duskGrad' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stop-color='#1e0836'/>
            <stop offset='60%' stop-color='#4a126d'/>
            <stop offset='100%' stop-color='#0f0717'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='url(#duskGrad)'/>
        <circle cx='400' cy='320' r='220' fill='#ff84b5' opacity='0.22' filter='blur(45px)'/>
      </svg>
    `),
  },
  {
    id: "svg-glacial-mist",
    name: "Glacial Frost",
    category: "aurora",
    dominantColor: "#060e17",
    accentColor: "#93c5fd",
    recommendedFont: "Instrument Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#060e17'/>
        <polygon points='0,400 180,240 340,310 520,180 680,290 800,210 800,400' fill='none' stroke='#93c5fd' stroke-width='1.2' opacity='0.25'/>
        <polygon points='0,400 120,290 280,340 440,250 600,320 740,260 800,310 800,400' fill='none' stroke='#60a5fa' stroke-width='1.2' opacity='0.18'/>
      </svg>
    `),
  },
  {
    id: "svg-solar-wind",
    name: "Solar Wind Stream",
    category: "aurora",
    dominantColor: "#12080a",
    accentColor: "#fb7185",
    recommendedFont: "Sora Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0f0608'/>
        <g fill='none' stroke='#fb7185' stroke-width='1.5' opacity='0.28'>
          <path d='M-50,120 C200,60 400,280 850,140'/>
          <path d='M-50,160 C220,100 420,320 850,180'/>
          <path d='M-50,200 C240,140 440,360 850,220'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-arctic-curtain",
    name: "Arctic Light Curtain",
    category: "aurora",
    dominantColor: "#02120e",
    accentColor: "#34d399",
    recommendedFont: "Outfit Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#010d0a'/>
        <path d='M80,0 L120,380 M180,0 L210,380 M280,0 L320,380 M390,0 L410,380 M510,0 L540,380 M630,0 L660,380 M720,0 L740,380' stroke='#34d399' stroke-width='12' opacity='0.16' filter='blur(16px)'/>
        <path d='M0,280 Q240,160 500,240 T800,190 L800,400 L0,400 Z' fill='#06b6d4' opacity='0.15' filter='blur(30px)'/>
      </svg>
    `),
  },
  {
    id: "svg-borealis-fjord",
    name: "Fjord Reflection",
    category: "aurora",
    dominantColor: "#040b10",
    accentColor: "#22d3ee",
    recommendedFont: "Plus Jakarta Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#03080c'/>
        <path d='M0,180 C200,80 400,260 800,120' stroke='#22d3ee' stroke-width='18' fill='none' opacity='0.3' filter='blur(22px)'/>
        <polygon points='0,240 160,180 320,240 480,160 640,230 800,190 800,250 0,250' fill='#07131b'/>
        <line x1='0' y1='250' x2='800' y2='250' stroke='rgba(255,255,255,0.08)' stroke-width='1'/>
        <path d='M0,260 C200,320 400,240 800,310' stroke='#00ffb7' stroke-width='14' fill='none' opacity='0.2' filter='blur(20px)'/>
      </svg>
    `),
  },
  {
    id: "svg-corona-green",
    name: "Aurora Corona Overhead",
    category: "aurora",
    dominantColor: "#03150d",
    accentColor: "#4ade80",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020e09'/>
        <g stroke='#4ade80' stroke-width='3' opacity='0.25' filter='blur(12px)'>
          <line x1='400' y1='200' x2='100' y2='20'/>
          <line x1='400' y1='200' x2='260' y2='0'/>
          <line x1='400' y1='200' x2='540' y2='0'/>
          <line x1='400' y1='200' x2='700' y2='30'/>
          <line x1='400' y1='200' x2='780' y2='220'/>
          <line x1='400' y1='200' x2='680' y2='370'/>
          <line x1='400' y1='200' x2='120' y2='350'/>
          <line x1='400' y1='200' x2='20' y2='180'/>
        </g>
        <circle cx='400' cy='200' r='55' fill='#86efac' opacity='0.22' filter='blur(20px)'/>
      </svg>
    `),
  },
  {
    id: "svg-geomagnetic-storm",
    name: "Geomagnetic Flare",
    category: "aurora",
    dominantColor: "#140410",
    accentColor: "#f43f5e",
    recommendedFont: "Syne Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0e020c'/>
        <path d='M-50,220 Q200,60 420,180 T850,110' fill='none' stroke='#f43f5e' stroke-width='35' opacity='0.24' filter='blur(30px)'/>
        <path d='M-50,260 Q180,100 400,220 T850,160' fill='none' stroke='#a855f7' stroke-width='25' opacity='0.28' filter='blur(24px)'/>
      </svg>
    `),
  },

  // =========================================================================
  // --- 4. Abstract Geometry & Modern (9 backgrounds) ---
  // =========================================================================
  {
    id: "svg-bauhaus-minimal",
    name: "Bauhaus Minimal",
    category: "abstract",
    dominantColor: "#0a0a0c",
    accentColor: "#ff4444",
    recommendedFont: "Space Grotesk Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0a0a0c'/>
        <circle cx='180' cy='200' r='100' fill='none' stroke='#ff4444' stroke-width='3' opacity='0.35'/>
        <rect x='340' y='110' width='180' height='180' fill='none' stroke='#ffbb00' stroke-width='3' opacity='0.35' transform='rotate(15 430 200)'/>
        <polygon points='660,100 580,280 740,280' fill='none' stroke='#0088ff' stroke-width='3' opacity='0.35'/>
      </svg>
    `),
  },
  {
    id: "svg-golden-spiral",
    name: "Golden Fibonacci",
    category: "abstract",
    dominantColor: "#0b0b0f",
    accentColor: "#e5c07b",
    recommendedFont: "Instrument Serif",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#08080c'/>
        <path d='M400,200 A10,10 0 0,1 390,200 A20,20 0 0,1 410,200 A40,40 0 0,1 370,200 A70,70 0 0,1 440,200 A120,120 0 0,1 320,200 A200,200 0 0,1 520,200' fill='none' stroke='#e5c07b' stroke-width='1.8' opacity='0.32'/>
      </svg>
    `),
  },
  {
    id: "svg-isometric-cubes",
    name: "Isometric Monoliths",
    category: "abstract",
    dominantColor: "#0c0d14",
    accentColor: "#818cf8",
    recommendedFont: "Manrope Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0a0b12'/>
        <g stroke='#818cf8' stroke-width='1.2' fill='none' opacity='0.28'>
          <polygon points='200,140 250,110 300,140 250,170'/>
          <polygon points='200,140 250,170 250,230 200,200'/>
          <polygon points='250,170 300,140 300,200 250,230'/>
          <polygon points='500,170 550,140 600,170 550,200'/>
          <polygon points='500,170 550,200 550,260 500,230'/>
          <polygon points='550,200 600,170 600,230 550,260'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-sine-spectrum",
    name: "Harmonic Sine",
    category: "abstract",
    dominantColor: "#080b12",
    accentColor: "#38bdf8",
    recommendedFont: "JetBrains Mono Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#060910'/>
        <g fill='none' stroke-width='1.5'>
          <path d='M0,200 Q100,80 200,200 T400,200 T600,200 T800,200' stroke='#38bdf8' opacity='0.35'/>
          <path d='M0,200 Q100,110 200,200 T400,200 T600,200 T800,200' stroke='#818cf8' opacity='0.3'/>
          <path d='M0,200 Q100,140 200,200 T400,200 T600,200 T800,200' stroke='#c084fc' opacity='0.25'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-memphis-wave",
    name: "Memphis Rhythm",
    category: "abstract",
    dominantColor: "#0f0e14",
    accentColor: "#f472b6",
    recommendedFont: "Bricolage Grotesque Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0d0c12'/>
        <circle cx='120' cy='90' r='35' fill='none' stroke='#f472b6' stroke-width='3' opacity='0.35'/>
        <path d='M250,80 L270,120 L290,80 L310,120 L330,80' fill='none' stroke='#38bdf8' stroke-width='3' opacity='0.35'/>
        <polygon points='500,70 540,130 460,130' fill='none' stroke='#facc15' stroke-width='3' opacity='0.35'/>
        <circle cx='680' cy='280' r='45' fill='none' stroke='#4ade80' stroke-width='3' opacity='0.35'/>
      </svg>
    `),
  },
  {
    id: "svg-brutalist-grid",
    name: "Brutalist Monoliths",
    category: "abstract",
    dominantColor: "#0a0a0a",
    accentColor: "#ffffff",
    recommendedFont: "Space Grotesk Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#080808'/>
        <line x1='120' y1='0' x2='120' y2='400' stroke='#ffffff' stroke-width='1' opacity='0.15'/>
        <line x1='280' y1='0' x2='280' y2='400' stroke='#ffffff' stroke-width='1.5' opacity='0.2'/>
        <line x1='520' y1='0' x2='520' y2='400' stroke='#ffffff' stroke-width='1' opacity='0.15'/>
        <line x1='680' y1='0' x2='680' y2='400' stroke='#ffffff' stroke-width='1.5' opacity='0.2'/>
        <line x1='0' y1='140' x2='800' y2='140' stroke='#ffffff' stroke-width='1' opacity='0.15'/>
        <line x1='0' y1='260' x2='800' y2='260' stroke='#ffffff' stroke-width='1' opacity='0.15'/>
        <rect x='280' y='140' width='240' height='120' fill='#ffffff' opacity='0.04'/>
      </svg>
    `),
  },
  {
    id: "svg-torus-mesh",
    name: "Wireframe Torus",
    category: "abstract",
    dominantColor: "#050814",
    accentColor: "#60a5fa",
    recommendedFont: "Geist Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#04060f'/>
        <g stroke='#60a5fa' stroke-width='1' fill='none' opacity='0.25'>
          <ellipse cx='400' cy='200' rx='240' ry='110'/>
          <ellipse cx='400' cy='200' rx='190' ry='85'/>
          <ellipse cx='400' cy='200' rx='140' ry='60'/>
          <ellipse cx='400' cy='200' rx='90' ry='40'/>
          <circle cx='240' cy='200' r='55'/>
          <circle cx='560' cy='200' r='55'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-penrose-tiling",
    name: "Penrose Geometry",
    category: "abstract",
    dominantColor: "#0a0b12",
    accentColor: "#e2e8f0",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#08090f'/>
        <g stroke='rgba(255,255,255,0.18)' stroke-width='1' fill='none'>
          <polygon points='400,100 460,160 400,220 340,160'/>
          <polygon points='400,220 460,280 400,340 340,280'/>
          <polygon points='340,160 400,220 340,280 280,220'/>
          <polygon points='460,160 520,220 460,280 400,220'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-kinetic-spheres",
    name: "Concentric Resonance",
    category: "abstract",
    dominantColor: "#070b14",
    accentColor: "#38bdf8",
    recommendedFont: "Plus Jakarta Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#05080f'/>
        <circle cx='280' cy='200' r='40' fill='none' stroke='#38bdf8' stroke-width='1' opacity='0.35'/>
        <circle cx='280' cy='200' r='80' fill='none' stroke='#38bdf8' stroke-width='1' opacity='0.25'/>
        <circle cx='280' cy='200' r='130' fill='none' stroke='#38bdf8' stroke-width='1' opacity='0.18'/>
        <circle cx='520' cy='200' r='50' fill='none' stroke='#a855f7' stroke-width='1' opacity='0.35'/>
        <circle cx='520' cy='200' r='100' fill='none' stroke='#a855f7' stroke-width='1' opacity='0.25'/>
        <circle cx='520' cy='200' r='160' fill='none' stroke='#a855f7' stroke-width='1' opacity='0.16'/>
      </svg>
    `),
  },

  // =========================================================================
  // --- 5. Liquid & Fluid Waves (9 backgrounds) ---
  // =========================================================================
  {
    id: "svg-liquid-glass",
    name: "Liquid Glass Ribbon",
    category: "liquid",
    dominantColor: "#0a0c18",
    accentColor: "#a5b4fc",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <linearGradient id='liqGrad' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop offset='0%' stop-color='#6366f1' stop-opacity='0.4'/>
            <stop offset='50%' stop-color='#a855f7' stop-opacity='0.3'/>
            <stop offset='100%' stop-color='#ec4899' stop-opacity='0.15'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='#080914'/>
        <path d='M-100,200 C150,50 300,350 500,180 C700,10 750,300 900,180 L900,400 L-100,400 Z' fill='url(#liqGrad)' filter='blur(15px)'/>
      </svg>
    `),
  },
  {
    id: "svg-ocean-abyss",
    name: "Oceanic Trench",
    category: "liquid",
    dominantColor: "#030c14",
    accentColor: "#06b6d4",
    recommendedFont: "Lexend Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#02080d'/>
        <path d='M0,180 C240,260 380,120 800,240 L800,400 L0,400 Z' fill='#083344' opacity='0.4'/>
        <path d='M0,230 C200,150 480,310 800,190 L800,400 L0,400 Z' fill='#0e7490' opacity='0.3'/>
        <path d='M0,290 C300,230 520,330 800,260 L800,400 L0,400 Z' fill='#06b6d4' opacity='0.25'/>
      </svg>
    `),
  },
  {
    id: "svg-molten-gold",
    name: "Molten Gold Silk",
    category: "liquid",
    dominantColor: "#120d06",
    accentColor: "#fbbf24",
    recommendedFont: "Instrument Serif",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0d0904'/>
        <path d='M0,160 C260,280 440,60 800,200 L800,400 L0,400 Z' fill='#78350f' opacity='0.35'/>
        <path d='M0,240 C300,120 500,320 800,170 L800,400 L0,400 Z' fill='#d97706' opacity='0.25'/>
        <circle cx='480' cy='180' r='140' fill='#fbbf24' opacity='0.12' filter='blur(40px)'/>
      </svg>
    `),
  },
  {
    id: "svg-prismatic-smoke",
    name: "Prismatic Wave",
    category: "liquid",
    dominantColor: "#0b0614",
    accentColor: "#e879f9",
    recommendedFont: "Syne Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#08040f'/>
        <path d='M0,190 C180,90 260,310 440,160 C620,10 700,280 800,180' fill='none' stroke='#e879f9' stroke-width='22' opacity='0.18' filter='blur(25px)'/>
        <path d='M0,220 C190,130 280,270 460,200 C640,130 720,240 800,210' fill='none' stroke='#38bdf8' stroke-width='16' opacity='0.22' filter='blur(20px)'/>
      </svg>
    `),
  },
  {
    id: "svg-holographic-foil",
    name: "Holographic Oil Slick",
    category: "liquid",
    dominantColor: "#0c0a17",
    accentColor: "#38bdf8",
    recommendedFont: "Plus Jakarta Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <linearGradient id='holo' x1='0' y1='0' x2='1' y2='1'>
            <stop offset='0%' stop-color='#f43f5e' stop-opacity='0.28'/>
            <stop offset='35%' stop-color='#38bdf8' stop-opacity='0.32'/>
            <stop offset='70%' stop-color='#4ade80' stop-opacity='0.25'/>
            <stop offset='100%' stop-color='#a855f7' stop-opacity='0.3'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='#080712'/>
        <path d='M-50,220 C200,80 340,360 560,190 C700,80 780,280 850,220 L850,400 L-50,400 Z' fill='url(#holo)' filter='blur(20px)'/>
      </svg>
    `),
  },
  {
    id: "svg-deep-tsunami",
    name: "Pacific Abyss Surge",
    category: "liquid",
    dominantColor: "#020d1a",
    accentColor: "#38bdf8",
    recommendedFont: "Lexend Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020812'/>
        <path d='M0,220 C180,140 320,300 500,180 C680,80 760,240 800,190 L800,400 L0,400 Z' fill='#0369a1' opacity='0.35'/>
        <path d='M0,270 C220,200 400,340 600,240 L800,280 L800,400 L0,400 Z' fill='#38bdf8' opacity='0.22' filter='blur(12px)'/>
      </svg>
    `),
  },
  {
    id: "svg-mercury-drop",
    name: "Liquid Quicksilver",
    category: "liquid",
    dominantColor: "#0c0d12",
    accentColor: "#cbd5e1",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#08090d'/>
        <ellipse cx='320' cy='200' rx='140' ry='70' fill='#94a3b8' opacity='0.18' filter='blur(18px)'/>
        <ellipse cx='480' cy='220' rx='110' ry='50' fill='#e2e8f0' opacity='0.22' filter='blur(14px)'/>
        <circle cx='400' cy='180' r='60' fill='#ffffff' opacity='0.1' filter='blur(20px)'/>
      </svg>
    `),
  },
  {
    id: "svg-crimson-tide",
    name: "Crimson Velvet Tide",
    category: "liquid",
    dominantColor: "#17050a",
    accentColor: "#f43f5e",
    recommendedFont: "Lora Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#100307'/>
        <path d='M0,180 C260,290 420,80 800,220 L800,400 L0,400 Z' fill='#881337' opacity='0.4'/>
        <path d='M0,250 C320,150 520,330 800,210 L800,400 L0,400 Z' fill='#e11d48' opacity='0.24' filter='blur(18px)'/>
      </svg>
    `),
  },
  {
    id: "svg-bioluminescent-wake",
    name: "Marine Bioluminescence",
    category: "liquid",
    dominantColor: "#031215",
    accentColor: "#06b6d4",
    recommendedFont: "Plus Jakarta Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020c0f'/>
        <path d='M0,210 Q220,130 420,220 T800,160' fill='none' stroke='#06b6d4' stroke-width='14' opacity='0.26' filter='blur(18px)'/>
        <circle cx='240' cy='180' r='3' fill='#67e8f9' opacity='0.8'/>
        <circle cx='380' cy='220' r='2' fill='#67e8f9' opacity='0.9'/>
        <circle cx='580' cy='170' r='3.5' fill='#67e8f9' opacity='0.75'/>
        <circle cx='700' cy='210' r='2' fill='#67e8f9' opacity='0.85'/>
      </svg>
    `),
  },

  // =========================================================================
  // --- 6. Dark OLED & Obsidian Minimal (8 backgrounds) ---
  // =========================================================================
  {
    id: "svg-oled-pure",
    name: "OLED Pitch Stealth",
    category: "oled",
    dominantColor: "#000000",
    accentColor: "#ffffff",
    recommendedFont: "Geist Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#000000'/>
        <circle cx='400' cy='200' r='180' fill='none' stroke='#1c1c24' stroke-width='1'/>
        <circle cx='400' cy='200' r='280' fill='none' stroke='#14141a' stroke-width='1' stroke-dasharray='4,8'/>
      </svg>
    `),
  },
  {
    id: "svg-carbon-mesh",
    name: "Carbon Fiber Tech",
    category: "oled",
    dominantColor: "#08080a",
    accentColor: "#9ca3af",
    recommendedFont: "Space Mono",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='carbon' width='12' height='12' patternUnits='userSpaceOnUse'>
            <rect width='6' height='6' fill='#0e0e12'/>
            <rect x='6' width='6' height='6' fill='#060608'/>
            <rect y='6' width='6' height='6' fill='#060608'/>
            <rect x='6' y='6' width='6' height='6' fill='#121217'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='url(#carbon)'/>
      </svg>
    `),
  },
  {
    id: "svg-dot-matrix",
    name: "Obsidian Halftone",
    category: "oled",
    dominantColor: "#050507",
    accentColor: "#4b5563",
    recommendedFont: "IBM Plex Mono",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='dots' width='24' height='24' patternUnits='userSpaceOnUse'>
            <circle cx='12' cy='12' r='1.5' fill='#2b2d38'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='#050507'/>
        <rect width='100%' height='100%' fill='url(#dots)'/>
      </svg>
    `),
  },
  {
    id: "svg-subtle-lines",
    name: "Stealth Pinstripes",
    category: "oled",
    dominantColor: "#070709",
    accentColor: "#6b7280",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='stripes' width='32' height='32' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'>
            <line x1='0' y1='0' x2='0' y2='32' stroke='rgba(255,255,255,0.04)' stroke-width='1'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='#060608'/>
        <rect width='100%' height='100%' fill='url(#stripes)'/>
      </svg>
    `),
  },
  {
    id: "svg-obsidian-radar",
    name: "Stealth Radar Sweep",
    category: "oled",
    dominantColor: "#030305",
    accentColor: "#64748b",
    recommendedFont: "Geist Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#000000'/>
        <circle cx='400' cy='200' r='60' fill='none' stroke='#27272a' stroke-width='1'/>
        <circle cx='400' cy='200' r='120' fill='none' stroke='#27272a' stroke-width='1' stroke-dasharray='4,6'/>
        <circle cx='400' cy='200' r='180' fill='none' stroke='#18181b' stroke-width='1'/>
        <line x1='400' y1='20' x2='400' y2='380' stroke='#18181b' stroke-width='1'/>
        <line x1='120' y1='200' x2='680' y2='200' stroke='#18181b' stroke-width='1'/>
      </svg>
    `),
  },
  {
    id: "svg-titanium-grain",
    name: "Brushed Titanium",
    category: "oled",
    dominantColor: "#0a0a0c",
    accentColor: "#a1a1aa",
    recommendedFont: "Inter Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='brush' width='800' height='2' patternUnits='userSpaceOnUse'>
            <line x1='0' y1='0' x2='800' y2='0' stroke='rgba(255,255,255,0.035)' stroke-width='1'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='#08080a'/>
        <rect width='100%' height='100%' fill='url(#brush)'/>
        <rect x='10' y='10' width='780' height='380' rx='20' fill='none' stroke='rgba(255,255,255,0.06)' stroke-width='1'/>
      </svg>
    `),
  },
  {
    id: "svg-topographic-dark",
    name: "Dark Topography",
    category: "oled",
    dominantColor: "#060608",
    accentColor: "#52525b",
    recommendedFont: "Outfit Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#050507'/>
        <g fill='none' stroke='rgba(255,255,255,0.06)' stroke-width='1'>
          <path d='M-20,100 Q150,40 320,120 T680,80 T820,140'/>
          <path d='M-20,160 Q180,90 360,180 T700,140 T820,200'/>
          <path d='M-20,220 Q200,150 400,240 T720,200 T820,260'/>
          <path d='M-20,280 Q220,210 440,300 T750,260 T820,320'/>
        </g>
      </svg>
    `),
  },
  {
    id: "svg-circuit-stealth",
    name: "Matte Black PCB",
    category: "oled",
    dominantColor: "#040406",
    accentColor: "#3f3f46",
    recommendedFont: "JetBrains Mono Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020204'/>
        <g stroke='#27272a' stroke-width='1.2' fill='none'>
          <path d='M40,50 L120,50 L160,90 L260,90'/>
          <path d='M40,150 L200,150 L240,110 L380,110'/>
          <path d='M520,320 L620,320 L660,280 L760,280'/>
          <circle cx='260' cy='90' r='2.5' fill='#3f3f46'/>
          <circle cx='380' cy='110' r='2.5' fill='#3f3f46'/>
          <circle cx='760' cy='280' r='2.5' fill='#3f3f46'/>
        </g>
      </svg>
    `),
  },

  // =========================================================================
  // --- 7. Gradient Meshes & Glows (8 backgrounds) ---
  // =========================================================================
  {
    id: "svg-peach-dusk",
    name: "Peach Mirage Glow",
    category: "gradients",
    dominantColor: "#170a12",
    accentColor: "#fda4af",
    recommendedFont: "Fraunces Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#12060d'/>
        <circle cx='200' cy='280' r='180' fill='#f43f5e' opacity='0.22' filter='blur(60px)'/>
        <circle cx='600' cy='120' r='190' fill='#fb923c' opacity='0.25' filter='blur(65px)'/>
      </svg>
    `),
  },
  {
    id: "svg-emerald-radiance",
    name: "Emerald Matrix Aura",
    category: "gradients",
    dominantColor: "#04140e",
    accentColor: "#34d399",
    recommendedFont: "Plus Jakarta Sans Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#020d09'/>
        <circle cx='300' cy='200' r='200' fill='#059669' opacity='0.25' filter='blur(60px)'/>
        <circle cx='550' cy='200' r='170' fill='#10b981' opacity='0.28' filter='blur(50px)'/>
      </svg>
    `),
  },
  {
    id: "svg-electric-lavender",
    name: "Electric Lavender",
    category: "gradients",
    dominantColor: "#100a1c",
    accentColor: "#c084fc",
    recommendedFont: "Cabinet Grotesk Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0a0614'/>
        <circle cx='350' cy='180' r='210' fill='#9333ea' opacity='0.24' filter='blur(60px)'/>
        <circle cx='500' cy='240' r='180' fill='#6366f1' opacity='0.28' filter='blur(55px)'/>
      </svg>
    `),
  },
  {
    id: "svg-arctic-glow",
    name: "Glacier Cyan Aura",
    category: "gradients",
    dominantColor: "#051119",
    accentColor: "#38bdf8",
    recommendedFont: "Onest Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#040c12'/>
        <circle cx='240' cy='160' r='180' fill='#0284c7' opacity='0.25' filter='blur(55px)'/>
        <circle cx='560' cy='240' r='190' fill='#06b6d4' opacity='0.22' filter='blur(50px)'/>
      </svg>
    `),
  },
  {
    id: "svg-sunset-gradient-mesh",
    name: "Calypso Sunset Mesh",
    category: "gradients",
    dominantColor: "#1c0b11",
    accentColor: "#fb7185",
    recommendedFont: "Outfit Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#12060b'/>
        <circle cx='180' cy='140' r='160' fill='#f43f5e' opacity='0.25' filter='blur(50px)'/>
        <circle cx='440' cy='260' r='180' fill='#fb923c' opacity='0.22' filter='blur(60px)'/>
        <circle cx='660' cy='160' r='150' fill='#e11d48' opacity='0.26' filter='blur(55px)'/>
      </svg>
    `),
  },
  {
    id: "svg-hyper-aurora-mesh",
    name: "Hyper Violet Cyan Mesh",
    category: "gradients",
    dominantColor: "#0b081a",
    accentColor: "#22d3ee",
    recommendedFont: "Syne Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#070512'/>
        <circle cx='260' cy='180' r='190' fill='#7c3aed' opacity='0.3' filter='blur(60px)'/>
        <circle cx='560' cy='220' r='180' fill='#06b6d4' opacity='0.25' filter='blur(55px)'/>
      </svg>
    `),
  },
  {
    id: "svg-midnight-velvet",
    name: "Midnight Sapphire Velvet",
    category: "gradients",
    dominantColor: "#040612",
    accentColor: "#3b82f6",
    recommendedFont: "Playfair Display Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#02040b'/>
        <circle cx='380' cy='200' r='220' fill='#1d4ed8' opacity='0.24' filter='blur(65px)'/>
        <circle cx='600' cy='140' r='160' fill='#6366f1' opacity='0.2' filter='blur(50px)'/>
      </svg>
    `),
  },
  {
    id: "svg-solar-flame-mesh",
    name: "Solar Radiance Mesh",
    category: "gradients",
    dominantColor: "#1a0b06",
    accentColor: "#f59e0b",
    recommendedFont: "Instrument Serif",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#120703'/>
        <circle cx='300' cy='200' r='180' fill='#ea580c' opacity='0.28' filter='blur(60px)'/>
        <circle cx='520' cy='180' r='160' fill='#f59e0b' opacity='0.24' filter='blur(50px)'/>
      </svg>
    `),
  },

  // =========================================================================
  // --- 8. Lo-Fi & Retro CRT/Vinyl (8 backgrounds) ---
  // =========================================================================
  {
    id: "svg-vinyl-grooves",
    name: "Vinyl Microgrooves",
    category: "retro",
    dominantColor: "#08080a",
    accentColor: "#d1d5db",
    recommendedFont: "DM Serif Display",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#060608'/>
        <g stroke='rgba(255,255,255,0.06)' stroke-width='1' fill='none'>
          <circle cx='400' cy='200' r='40'/>
          <circle cx='400' cy='200' r='70'/>
          <circle cx='400' cy='200' r='100'/>
          <circle cx='400' cy='200' r='130'/>
          <circle cx='400' cy='200' r='160'/>
          <circle cx='400' cy='200' r='190'/>
          <circle cx='400' cy='200' r='220'/>
        </g>
        <circle cx='400' cy='200' r='25' fill='#181820' stroke='rgba(255,255,255,0.1)'/>
      </svg>
    `),
  },
  {
    id: "svg-crt-scanline",
    name: "Amber CRT Scanlines",
    category: "retro",
    dominantColor: "#0d0a04",
    accentColor: "#f59e0b",
    recommendedFont: "VT323",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='crt' width='100%' height='4' patternUnits='userSpaceOnUse'>
            <line x1='0' y1='0' x2='100%' y2='0' stroke='rgba(245, 158, 11, 0.08)' stroke-width='1.5'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='#080602'/>
        <rect width='100%' height='100%' fill='url(#crt)'/>
        <circle cx='400' cy='200' r='240' fill='#f59e0b' opacity='0.08' filter='blur(50px)'/>
      </svg>
    `),
  },
  {
    id: "svg-cassette-tape",
    name: "Vintage Cassette Tape",
    category: "retro",
    dominantColor: "#0f0e0c",
    accentColor: "#f97316",
    recommendedFont: "Space Mono",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#090807'/>
        <rect x='160' y='80' width='480' height='240' rx='16' fill='#171513' stroke='rgba(255,255,255,0.12)' stroke-width='2'/>
        <rect x='220' y='130' width='360' height='140' rx='8' fill='#0e0c0a'/>
        <circle cx='300' cy='200' r='36' fill='none' stroke='#f97316' stroke-width='3' opacity='0.4'/>
        <circle cx='500' cy='200' r='36' fill='none' stroke='#f97316' stroke-width='3' opacity='0.4'/>
      </svg>
    `),
  },
  {
    id: "svg-green-terminal-crt",
    name: "Phosphor Green CRT",
    category: "retro",
    dominantColor: "#020d04",
    accentColor: "#22c55e",
    recommendedFont: "Fira Code",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <defs>
          <pattern id='pGreen' width='100%' height='3' patternUnits='userSpaceOnUse'>
            <line x1='0' y1='0' x2='100%' y2='0' stroke='rgba(34, 197, 94, 0.08)' stroke-width='1.2'/>
          </pattern>
        </defs>
        <rect width='100%' height='100%' fill='#010803'/>
        <rect width='100%' height='100%' fill='url(#pGreen)'/>
        <circle cx='400' cy='200' r='200' fill='#22c55e' opacity='0.08' filter='blur(45px)'/>
      </svg>
    `),
  },
  {
    id: "svg-vhs-static",
    name: "VHS Magnetic Tracking",
    category: "retro",
    dominantColor: "#09090b",
    accentColor: "#06b6d4",
    recommendedFont: "VT323",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#050507'/>
        <rect x='0' y='140' width='800' height='8' fill='#06b6d4' opacity='0.15'/>
        <rect x='0' y='152' width='800' height='4' fill='#f43f5e' opacity='0.18'/>
        <line x1='0' y1='280' x2='800' y2='280' stroke='#ffffff' stroke-width='1' opacity='0.2' stroke-dasharray='3,9'/>
        <line x1='0' y1='290' x2='800' y2='290' stroke='#ffffff' stroke-width='1' opacity='0.15' stroke-dasharray='12,6'/>
      </svg>
    `),
  },
  {
    id: "svg-synth-sunrise-grid",
    name: "Outrun Wireframe Horizon",
    category: "retro",
    dominantColor: "#13061c",
    accentColor: "#f43f5e",
    recommendedFont: "Space Grotesk Variable",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#0d0314'/>
        <polygon points='100,240 220,150 340,240 480,120 620,240 760,160 800,240 800,400 0,400 0,240' fill='none' stroke='#f43f5e' stroke-width='1.5' opacity='0.3'/>
        <line x1='0' y1='240' x2='800' y2='240' stroke='#38bdf8' stroke-width='1.5' opacity='0.4'/>
        <line x1='0' y1='280' x2='800' y2='280' stroke='#38bdf8' stroke-width='1' opacity='0.3'/>
        <line x1='0' y1='340' x2='800' y2='340' stroke='#38bdf8' stroke-width='1' opacity='0.2'/>
      </svg>
    `),
  },
  {
    id: "svg-lofi-sunset-stripes",
    name: "Lo-Fi Gradient Blinds",
    category: "retro",
    dominantColor: "#1a0814",
    accentColor: "#fb923c",
    recommendedFont: "DM Serif Display",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#10040c'/>
        <rect x='200' y='100' width='400' height='10' fill='#f43f5e' opacity='0.35'/>
        <rect x='200' y='120' width='400' height='12' fill='#fb7185' opacity='0.32'/>
        <rect x='200' y='142' width='400' height='14' fill='#fb923c' opacity='0.3'/>
        <rect x='200' y='166' width='400' height='16' fill='#facc15' opacity='0.28'/>
      </svg>
    `),
  },
  {
    id: "svg-reel-to-reel",
    name: "Studio Reel Hubs",
    category: "retro",
    dominantColor: "#0b0c10",
    accentColor: "#94a3b8",
    recommendedFont: "Space Mono",
    svg: encodeSvg(`
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'>
        <rect width='100%' height='100%' fill='#07080a'/>
        <circle cx='260' cy='200' r='100' fill='none' stroke='rgba(255,255,255,0.14)' stroke-width='2'/>
        <circle cx='260' cy='200' r='40' fill='none' stroke='#94a3b8' stroke-width='1.5'/>
        <circle cx='540' cy='200' r='100' fill='none' stroke='rgba(255,255,255,0.14)' stroke-width='2'/>
        <circle cx='540' cy='200' r='40' fill='none' stroke='#94a3b8' stroke-width='1.5'/>
        <line x1='260' y1='300' x2='540' y2='300' stroke='#f59e0b' stroke-width='1.5' opacity='0.35'/>
      </svg>
    `),
  },
];

// Helper to look up an SVG background by id
export function getSvgBackground(id: string): SvgBackground | undefined {
  return SVG_BACKGROUNDS.find((bg) => bg.id === id);
}
