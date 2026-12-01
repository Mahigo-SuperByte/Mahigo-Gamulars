import {CostumeAsset, SoundAsset, SoundSynthConfig} from './types';

export function svgToDataUrl(svg: string): string {
  const encoded = encodeURIComponent(svg)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

export function makeSvgCostume(
  id: string,
  name: string,
  svg: string,
  width: number,
  height: number,
  cx?: number,
  cy?: number,
): CostumeAsset {
  return {
    id,
    name,
    dataFormat: 'svg',
    dataUrl: svgToDataUrl(svg),
    rawSvg: svg,
    width,
    height,
    rotationCenterX: cx ?? Math.round(width / 2),
    rotationCenterY: cy ?? Math.round(height / 2),
  };
}

export const BUILTIN_SPRITE_LIBRARY: {
  key: string;
  name: string;
  costumes: CostumeAsset[];
  sounds: SoundAsset[];
}[] = [
  {
    key: 'submarine',
    name: 'Mahigo Sub',
    costumes: [
      makeSvgCostume(
        'sub-1',
        'Submarine Cruise',
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64">
          <rect x="18" y="18" width="58" height="32" rx="16" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <path d="M44 18 V8 H56 V12 H49 V18 Z" fill="#1D4ED8" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M18 28 L6 20 V44 L18 36 Z" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="34" r="6" fill="#EFF6FF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="54" cy="34" r="6" fill="#EFF6FF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="68" cy="34" r="4" fill="#93C5FD" stroke="#0F294D" stroke-width="2"/>
          <path d="M26 24 H64" stroke="#93C5FD" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`,
        96,
        64,
      ),
      makeSvgCostume(
        'sub-2',
        'Submarine Boost',
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64">
          <rect x="18" y="18" width="58" height="32" rx="16" fill="#0284C7" stroke="#0F294D" stroke-width="3"/>
          <path d="M44 18 V8 H56 V12 H49 V18 Z" fill="#0369A1" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M18 28 L4 18 V46 L18 36 Z" fill="#BAE6FD" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="34" r="6" fill="#FFFFFF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="54" cy="34" r="6" fill="#FFFFFF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="68" cy="34" r="4" fill="#E0F2FE" stroke="#0F294D" stroke-width="2"/>
          <circle cx="4" cy="24" r="3" fill="#BAE6FD"/>
          <circle cx="2" cy="38" r="2.5" fill="#E0F2FE"/>
        </svg>`,
        96,
        64,
      ),
    ],
    sounds: [
      {id: 'snd-pop', name: 'Bubble Pop', dataFormat: 'wav', preset: 'pop', rate: 22050, sampleCount: 4410},
      {id: 'snd-coin', name: 'Pearl Chime', dataFormat: 'wav', preset: 'coin', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'pearl',
    name: 'Star Pearl',
    costumes: [
      makeSvgCostume(
        'pearl-1',
        'Pearl Glow',
        `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52">
          <circle cx="26" cy="26" r="20" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/>
          <polygon points="26,11 30,21 41,21 32,27 35,38 26,31 17,38 20,27 11,21 22,21" fill="#2563EB" stroke="#0F294D" stroke-width="2"/>
          <circle cx="20" cy="18" r="3" fill="#FFFFFF"/>
        </svg>`,
        52,
        52,
      ),
    ],
    sounds: [
      {id: 'snd-coin2', name: 'Collect', dataFormat: 'wav', preset: 'coin', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'robot',
    name: 'Cobalt Bot',
    costumes: [
      makeSvgCostume(
        'bot-1',
        'Bot Ready',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="84" viewBox="0 0 76 84">
          <line x1="38" y1="6" x2="38" y2="16" stroke="#0F294D" stroke-width="3"/>
          <circle cx="38" cy="6" r="4" fill="#38BDF8" stroke="#0F294D" stroke-width="2"/>
          <rect x="16" y="16" width="44" height="30" rx="10" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="28" cy="30" r="4.5" fill="#2563EB"/>
          <circle cx="48" cy="30" r="4.5" fill="#2563EB"/>
          <path d="M30 39 Q38 44 46 39" fill="none" stroke="#0F294D" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="20" y="50" width="36" height="24" rx="8" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <rect x="28" y="56" width="20" height="10" rx="4" fill="#DBEAFE"/>
        </svg>`,
        76,
        84,
      ),
      makeSvgCostume(
        'bot-2',
        'Bot Talk',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="84" viewBox="0 0 76 84">
          <line x1="38" y1="6" x2="38" y2="16" stroke="#0F294D" stroke-width="3"/>
          <circle cx="38" cy="6" r="5" fill="#2563EB" stroke="#0F294D" stroke-width="2"/>
          <rect x="16" y="16" width="44" height="30" rx="10" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="28" cy="30" r="5" fill="#0284C7"/>
          <circle cx="48" cy="30" r="5" fill="#0284C7"/>
          <ellipse cx="38" cy="40" rx="6" ry="3.5" fill="#1D4ED8"/>
          <rect x="20" y="50" width="36" height="24" rx="8" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <rect x="28" y="56" width="20" height="10" rx="4" fill="#FFFFFF"/>
        </svg>`,
        76,
        84,
      ),
    ],
    sounds: [
      {id: 'snd-laser', name: 'Beep', dataFormat: 'wav', preset: 'laser', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'orb',
    name: 'Azure Orb',
    costumes: [
      makeSvgCostume(
        'orb-1',
        'Glowing Orb',
        `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="22" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <circle cx="28" cy="28" r="14" fill="#60A5FA"/>
          <circle cx="21" cy="21" r="5" fill="#FFFFFF"/>
        </svg>`,
        56,
        56,
      ),
    ],
    sounds: [
      {id: 'snd-jump', name: 'Bounce', dataFormat: 'wav', preset: 'jump', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'jelly',
    name: 'Wave Jelly',
    costumes: [
      makeSvgCostume(
        'jelly-1',
        'Jelly Float',
        `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="68" viewBox="0 0 60 68">
          <path d="M10 34 C10 14, 50 14, 50 34 Z" fill="#93C5FD" stroke="#1E40AF" stroke-width="3"/>
          <circle cx="23" cy="26" r="3" fill="#0F294D"/>
          <circle cx="37" cy="26" r="3" fill="#0F294D"/>
          <path d="M18 34 Q14 48 20 58" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
          <path d="M30 34 Q34 48 28 60" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
          <path d="M42 34 Q46 48 40 58" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
        </svg>`,
        60,
        68,
      ),
    ],
    sounds: [
      {id: 'snd-splash', name: 'Splash', dataFormat: 'wav', preset: 'splash', rate: 22050, sampleCount: 5512},
    ],
  },
  {
    key: 'rocket',
    name: 'Sky Rocket',
    costumes: [
      makeSvgCostume(
        'rocket-1',
        'Rocket Flight',
        `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="56" viewBox="0 0 80 56">
          <path d="M18 18 L66 28 L18 38 L24 28 Z" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="3"/>
          <path d="M24 18 L12 8 L28 22 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="2"/>
          <path d="M24 38 L12 48 L28 34 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="2"/>
          <circle cx="44" cy="28" r="5" fill="#93C5FD" stroke="#0F294D" stroke-width="2"/>
        </svg>`,
        80,
        56,
      ),
    ],
    sounds: [
      {id: 'snd-victory', name: 'Launch', dataFormat: 'wav', preset: 'victory', rate: 22050, sampleCount: 8820},
    ],
  },
];

export const BUILTIN_BACKDROPS: CostumeAsset[] = [
  makeSvgCostume(
    'bg-ocean',
    'Mahigo Ocean',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EFF6FF"/>
          <stop offset="45%" stop-color="#DBEAFE"/>
          <stop offset="100%" stop-color="#BFDBFE"/>
        </linearGradient>
      </defs>
      <rect width="480" height="360" fill="url(#sea)"/>
      <path d="M0 245 Q80 220 160 245 T320 245 T480 245 V360 H0 Z" fill="#93C5FD" opacity="0.55"/>
      <path d="M0 285 Q100 265 200 285 T400 285 T480 285 V360 H0 Z" fill="#60A5FA" opacity="0.45"/>
      <circle cx="78" cy="70" r="32" fill="#FFFFFF" opacity="0.7"/>
      <circle cx="385" cy="95" r="16" fill="#FFFFFF" opacity="0.55"/>
      <circle cx="415" cy="65" r="10" fill="#FFFFFF" opacity="0.55"/>
    </svg>`,
    480,
    360,
    240,
    180,
  ),
  makeSvgCostume(
    'bg-blueprint',
    'Azure Blueprint Grid',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#F8FBFF"/>
      <g stroke="#DBEAFE" stroke-width="1">
        <path d="M60 0 V360 M120 0 V360 M180 0 V360 M300 0 V360 M360 0 V360 M420 0 V360"/>
        <path d="M0 60 H480 M0 120 H480 M0 240 H480 M0 300 H480"/>
      </g>
      <line x1="240" y1="0" x2="240" y2="360" stroke="#93C5FD" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="0" y1="180" x2="480" y2="180" stroke="#93C5FD" stroke-width="1.5" stroke-dasharray="4 4"/>
    </svg>`,
    480,
    360,
    240,
    180,
  ),
  makeSvgCostume(
    'bg-sky',
    'Sky Arena',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="skygrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3B82F6"/>
          <stop offset="70%" stop-color="#93C5FD"/>
          <stop offset="100%" stop-color="#EFF6FF"/>
        </linearGradient>
      </defs>
      <rect width="480" height="360" fill="url(#skygrad)"/>
      <ellipse cx="110" cy="95" rx="48" ry="20" fill="#FFFFFF" opacity="0.85"/>
      <ellipse cx="360" cy="70" rx="58" ry="22" fill="#FFFFFF" opacity="0.8"/>
      <rect x="0" y="316" width="480" height="44" fill="#1D4ED8"/>
    </svg>`,
    480,
    360,
    240,
    180,
  ),
];

export function getPresetSynthDefaults(preset: SoundAsset['preset']): SoundSynthConfig {
  switch (preset) {
    case 'coin':
      return {waveform: 'triangle', startFreq: 784, endFreq: 1046, durationSec: 0.22, volume: 80};
    case 'laser':
      return {waveform: 'sawtooth', startFreq: 880, endFreq: 220, durationSec: 0.16, volume: 70};
    case 'jump':
      return {waveform: 'sine', startFreq: 300, endFreq: 660, durationSec: 0.18, volume: 80};
    case 'splash':
      return {waveform: 'triangle', startFreq: 420, endFreq: 180, durationSec: 0.24, volume: 75};
    case 'victory':
      return {waveform: 'triangle', startFreq: 523, endFreq: 1046, durationSec: 0.42, volume: 85};
    case 'pop':
    default:
      return {waveform: 'sine', startFreq: 520, endFreq: 780, durationSec: 0.14, volume: 80};
  }
}

export function generateCustomWavBytes(synth: SoundSynthConfig): Uint8Array {
  const sampleRate = 22050;
  const duration = Math.max(0.05, Math.min(2.0, synth.durationSec || 0.2));
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const amp = Math.max(0.05, Math.min(1, (synth.volume ?? 80) / 100)) * 0.48;
  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const progress = synth.reverse ? 1 - i / numSamples : i / numSamples;
    const env = Math.max(0, 1 - i / numSamples);
    const freq = synth.startFreq + (synth.endFreq - synth.startFreq) * progress;
    phase += (2 * Math.PI * Math.max(60, freq)) / sampleRate;

    let wave = Math.sin(phase);
    if (synth.waveform === 'square') {
      wave = Math.sin(phase) >= 0 ? 1 : -1;
    } else if (synth.waveform === 'sawtooth') {
      wave = ((phase / Math.PI) % 2) - 1;
    } else if (synth.waveform === 'triangle') {
      wave = (2 / Math.PI) * Math.asin(Math.sin(phase));
    }

    const sample = wave * env * amp;
    view.setInt16(44 + i * 2, Math.max(-32768, Math.min(32767, Math.floor(sample * 32767))), true);
  }

  return new Uint8Array(buffer);
}

export function generateMinimalWavBytes(preset: SoundAsset['preset']): Uint8Array {
  return generateCustomWavBytes(getPresetSynthDefaults(preset));
}
