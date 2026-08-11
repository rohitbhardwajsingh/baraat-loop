import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const musicDir = path.join(root, "public", "music");
const coversDir = path.join(root, "public", "covers");

fs.mkdirSync(musicDir, { recursive: true });
fs.mkdirSync(coversDir, { recursive: true });

/** Write a 16-bit mono PCM WAV */
function writeWav(filePath, samples, sampleRate = 44100) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // audio format PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE((s * 32767) | 0, 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

function envelope(t, duration, attack = 0.05, release = 0.25) {
  if (t < attack) return t / attack;
  if (t > duration - release) return Math.max(0, (duration - t) / release);
  return 1;
}

function tone(freq, t) {
  // soft triangle-ish + sine blend for pleasant beep
  const s = Math.sin(2 * Math.PI * freq * t);
  const tri =
    (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * freq * t));
  return 0.7 * s + 0.3 * tri;
}

/** Short melodic motif: sequence of notes */
function generateMelody(freqs, noteDur, sampleRate = 44100) {
  const gap = 0.04;
  const totalDur = freqs.length * (noteDur + gap);
  const n = Math.floor(totalDur * sampleRate);
  const samples = new Float64Array(n);

  let offset = 0;
  for (const f of freqs) {
    const noteSamples = Math.floor(noteDur * sampleRate);
    for (let i = 0; i < noteSamples; i++) {
      const t = i / sampleRate;
      const amp = 0.28 * envelope(t, noteDur, 0.03, Math.min(0.2, noteDur * 0.4));
      const idx = offset + i;
      if (idx < n) {
        samples[idx] += amp * tone(f, t);
        // light octave harmonic
        samples[idx] += amp * 0.12 * Math.sin(2 * Math.PI * f * 2 * t);
      }
    }
    offset += Math.floor((noteDur + gap) * sampleRate);
  }
  return samples;
}

// Distinct pitch ranges / motifs (Hz) — royalty-free generated tones
const demos = [
  { name: "demo-1.wav", freqs: [392.0, 493.88, 587.33, 523.25], noteDur: 0.55 }, // G4 B4 D5 C5
  { name: "demo-2.wav", freqs: [261.63, 329.63, 392.0, 440.0], noteDur: 0.6 }, // C4 E4 G4 A4
  { name: "demo-3.wav", freqs: [523.25, 659.25, 783.99, 698.46], noteDur: 0.5 }, // C5 E5 G5 F5
  { name: "demo-4.wav", freqs: [220.0, 277.18, 329.63, 369.99], noteDur: 0.65 }, // A3 C#4 E4 F#4
];

for (const d of demos) {
  const samples = generateMelody(d.freqs, d.noteDur);
  writeWav(path.join(musicDir, d.name), samples);
}

const covers = [
  {
    name: "cover-1.svg",
    bg: ["#0a0a0c", "#1a1208"],
    accent: "#d4a017",
    accent2: "#f0c14b",
    motif: "arcs",
  },
  {
    name: "cover-2.svg",
    bg: ["#0c0b10", "#1f1510"],
    accent: "#c9862a",
    accent2: "#e8b86d",
    motif: "diamonds",
  },
  {
    name: "cover-3.svg",
    bg: ["#08090e", "#16120c"],
    accent: "#b8860b",
    accent2: "#daa520",
    motif: "rings",
  },
  {
    name: "cover-4.svg",
    bg: ["#0d0a08", "#1c140c"],
    accent: "#cd853f",
    accent2: "#ffbf69",
    motif: "lattice",
  },
];

function svgFor(c) {
  const [b0, b1] = c.bg;
  let shapes = "";
  if (c.motif === "arcs") {
    shapes = `
  <circle cx="200" cy="280" r="140" fill="none" stroke="${c.accent}" stroke-width="1.5" opacity="0.35"/>
  <circle cx="200" cy="280" r="100" fill="none" stroke="${c.accent2}" stroke-width="1" opacity="0.5"/>
  <circle cx="200" cy="280" r="60" fill="none" stroke="${c.accent}" stroke-width="2" opacity="0.7"/>
  <path d="M80 120 Q200 40 320 120" fill="none" stroke="${c.accent2}" stroke-width="1.2" opacity="0.45"/>
  <path d="M100 160 Q200 90 300 160" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.35"/>
  <polygon points="200,90 208,115 235,115 214,132 222,158 200,142 178,158 186,132 165,115 192,115" fill="${c.accent2}" opacity="0.55"/>`;
  } else if (c.motif === "diamonds") {
    shapes = `
  <g opacity="0.4" stroke="${c.accent}" fill="none" stroke-width="1.2">
    <polygon points="200,60 280,160 200,260 120,160"/>
    <polygon points="200,100 250,160 200,220 150,160"/>
  </g>
  <polygon points="200,120 230,160 200,200 170,160" fill="${c.accent2}" opacity="0.25"/>
  <line x1="40" y1="320" x2="360" y2="320" stroke="${c.accent}" stroke-width="0.8" opacity="0.3"/>
  <line x1="80" y1="340" x2="320" y2="340" stroke="${c.accent2}" stroke-width="0.8" opacity="0.25"/>
  <circle cx="200" cy="160" r="6" fill="${c.accent2}" opacity="0.8"/>`;
  } else if (c.motif === "rings") {
    shapes = `
  <ellipse cx="170" cy="180" rx="55" ry="28" fill="none" stroke="${c.accent}" stroke-width="3" opacity="0.65" transform="rotate(-25 170 180)"/>
  <ellipse cx="230" cy="180" rx="55" ry="28" fill="none" stroke="${c.accent2}" stroke-width="3" opacity="0.65" transform="rotate(25 230 180)"/>
  <circle cx="200" cy="100" r="3" fill="${c.accent2}" opacity="0.7"/>
  <circle cx="120" cy="80" r="2" fill="${c.accent}" opacity="0.5"/>
  <circle cx="280" cy="90" r="2.5" fill="${c.accent2}" opacity="0.5"/>
  <path d="M60 300 C120 250, 280 250, 340 300" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.35"/>
  <path d="M80 320 C140 280, 260 280, 320 320" fill="none" stroke="${c.accent2}" stroke-width="1" opacity="0.3"/>`;
  } else {
    shapes = `
  <g stroke="${c.accent}" stroke-width="0.9" opacity="0.35" fill="none">
    <path d="M50 50 L350 50 L350 350 L50 350 Z"/>
    <path d="M90 90 L310 90 L310 310 L90 310 Z"/>
    <path d="M130 130 L270 130 L270 270 L130 270 Z"/>
  </g>
  <line x1="50" y1="50" x2="350" y2="350" stroke="${c.accent2}" stroke-width="1" opacity="0.25"/>
  <line x1="350" y1="50" x2="50" y2="350" stroke="${c.accent}" stroke-width="1" opacity="0.25"/>
  <circle cx="200" cy="200" r="18" fill="none" stroke="${c.accent2}" stroke-width="1.5" opacity="0.6"/>
  <circle cx="200" cy="200" r="8" fill="${c.accent}" opacity="0.5"/>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" role="img" aria-label="Demo cover art">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${b0}"/>
      <stop offset="100%" stop-color="${b1}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="${c.accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${b0}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="400" fill="url(#bg)"/>
  <rect width="400" height="400" fill="url(#glow)"/>
  ${shapes}
</svg>
`;
}

for (const c of covers) {
  fs.writeFileSync(path.join(coversDir, c.name), svgFor(c), "utf8");
}

function listSizes(dir, names) {
  return names.map((n) => {
    const p = path.join(dir, n);
    const st = fs.statSync(p);
    return { file: path.relative(root, p).replace(/\\/g, "/"), bytes: st.size };
  });
}

const all = [
  ...listSizes(
    musicDir,
    demos.map((d) => d.name)
  ),
  ...listSizes(
    coversDir,
    covers.map((c) => c.name)
  ),
];

console.log(JSON.stringify(all, null, 2));
