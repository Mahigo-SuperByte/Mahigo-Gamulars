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

export type SpriteCategoryId = 'heroes' | 'creatures' | 'space' | 'collectibles' | 'props';

export type SpriteBehaviorPreset =
  | 'basic'
  | 'hero_arrows'
  | 'hero_platformer'
  | 'hero_shooter'
  | 'hero_mouse'
  | 'collectible'
  | 'patrol'
  | 'bouncer';

export interface BuiltinSpriteEntry {
  key: string;
  name: string;
  category: SpriteCategoryId;
  recommendedBehavior: SpriteBehaviorPreset;
  tagline: string;
  costumes: CostumeAsset[];
  sounds: SoundAsset[];
}

export const SPRITE_CATEGORIES: {id: SpriteCategoryId; label: string}[] = [
  {id: 'heroes', label: 'Heroes'},
  {id: 'creatures', label: 'Creatures'},
  {id: 'space', label: 'Space & Tech'},
  {id: 'collectibles', label: 'Collectibles'},
  {id: 'props', label: 'Obstacles & Props'},
];

export const BUILTIN_SPRITE_LIBRARY: BuiltinSpriteEntry[] = [
  {
    key: 'submarine',
    name: 'Mahigo Sub',
    category: 'heroes',
    recommendedBehavior: 'hero_arrows',
    tagline: 'Deep-sea explorer cruiser with twin portholes',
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
    key: 'robot',
    name: 'Cobalt Bot',
    category: 'heroes',
    recommendedBehavior: 'hero_arrows',
    tagline: 'Programmable cyber droid with glowing visor',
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
    key: 'knight',
    name: 'Azure Knight',
    category: 'heroes',
    recommendedBehavior: 'hero_arrows',
    tagline: 'Armored dungeon guardian with shield and blade',
    costumes: [
      makeSvgCostume(
        'knight-1',
        'Knight Guard',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="84" viewBox="0 0 76 84">
          <path d="M30 8 L38 2 L46 8 L42 18 H34 Z" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <rect x="20" y="16" width="36" height="30" rx="9" fill="#DBEAFE" stroke="#1E3A8A" stroke-width="3"/>
          <rect x="26" y="27" width="24" height="8" rx="3" fill="#0F294D"/>
          <circle cx="32" cy="31" r="2.2" fill="#93C5FD"/>
          <circle cx="44" cy="31" r="2.2" fill="#93C5FD"/>
          <rect x="22" y="48" width="32" height="26" rx="7" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <path d="M8 46 H22 V62 L15 68 L8 62 Z" fill="#93C5FD" stroke="#0F294D" stroke-width="2.5"/>
          <rect x="56" y="34" width="6" height="28" rx="2" fill="#FFFFFF" stroke="#0F294D" stroke-width="2"/>
          <rect x="52" y="56" width="14" height="4" rx="1.5" fill="#60A5FA" stroke="#0F294D" stroke-width="1.5"/>
        </svg>`,
        76,
        84,
      ),
      makeSvgCostume(
        'knight-2',
        'Knight Charge',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="84" viewBox="0 0 76 84">
          <path d="M30 8 L38 2 L46 8 L42 18 H34 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="2.5"/>
          <rect x="20" y="16" width="36" height="30" rx="9" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="26" y="27" width="24" height="8" rx="3" fill="#0F294D"/>
          <circle cx="33" cy="31" r="2.5" fill="#FFFFFF"/>
          <circle cx="45" cy="31" r="2.5" fill="#FFFFFF"/>
          <rect x="22" y="48" width="32" height="26" rx="7" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <path d="M8 46 H22 V62 L15 68 L8 62 Z" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M55 44 L72 28 L68 48 Z" fill="#FFFFFF" stroke="#0F294D" stroke-width="2"/>
        </svg>`,
        76,
        84,
      ),
    ],
    sounds: [
      {id: 'snd-knight-jump', name: 'Armor Dash', dataFormat: 'wav', preset: 'jump', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'astronaut',
    name: 'Astro Hopper',
    category: 'heroes',
    recommendedBehavior: 'hero_platformer',
    tagline: 'Zero-G space suit explorer with star jetpack',
    costumes: [
      makeSvgCostume(
        'astro-1',
        'Astro Float',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="84" viewBox="0 0 76 84">
          <rect x="10" y="44" width="12" height="22" rx="4" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="28" r="20" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="25" y="19" width="26" height="16" rx="8" fill="#1E3A8A"/>
          <circle cx="33" cy="26" r="3" fill="#93C5FD"/>
          <rect x="22" y="48" width="32" height="24" rx="8" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="30" y="54" width="16" height="8" rx="3" fill="#2563EB"/>
        </svg>`,
        76,
        84,
      ),
      makeSvgCostume(
        'astro-2',
        'Astro Boost',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="84" viewBox="0 0 76 84">
          <rect x="10" y="42" width="12" height="22" rx="4" fill="#3B82F6" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M12 64 L16 78 L20 64 Z" fill="#93C5FD"/>
          <circle cx="38" cy="26" r="20" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="25" y="17" width="26" height="16" rx="8" fill="#0F294D"/>
          <circle cx="34" cy="24" r="3" fill="#BAE6FD"/>
          <rect x="22" y="46" width="32" height="24" rx="8" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="30" y="52" width="16" height="8" rx="3" fill="#1D4ED8"/>
        </svg>`,
        76,
        84,
      ),
    ],
    sounds: [
      {id: 'snd-astro-jump', name: 'Jet Hop', dataFormat: 'wav', preset: 'jump', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'wizard',
    name: 'Prism Mage',
    category: 'heroes',
    recommendedBehavior: 'hero_arrows',
    tagline: 'Starlight spellcaster wielding an orb staff',
    costumes: [
      makeSvgCostume(
        'wizard-1',
        'Mage Idle',
        `<svg xmlns="http://www.w3.org/2000/svg" width="78" height="84" viewBox="0 0 78 84">
          <path d="M22 30 L38 4 L54 30 Z" fill="#1D4ED8" stroke="#0F294D" stroke-width="2.5"/>
          <ellipse cx="38" cy="30" rx="22" ry="5" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="40" r="11" fill="#EFF6FF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="34" cy="39" r="2" fill="#0F294D"/>
          <circle cx="42" cy="39" r="2" fill="#0F294D"/>
          <path d="M24 52 H52 L58 78 H18 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <line x1="64" y1="22" x2="64" y2="76" stroke="#0F294D" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="64" cy="18" r="6" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2.5"/>
        </svg>`,
        78,
        84,
      ),
      makeSvgCostume(
        'wizard-2',
        'Mage Cast',
        `<svg xmlns="http://www.w3.org/2000/svg" width="78" height="84" viewBox="0 0 78 84">
          <path d="M22 30 L38 4 L54 30 Z" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <ellipse cx="38" cy="30" rx="22" ry="5" fill="#3B82F6" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="40" r="11" fill="#FFFFFF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="34" cy="39" r="2.2" fill="#1D4ED8"/>
          <circle cx="42" cy="39" r="2.2" fill="#1D4ED8"/>
          <path d="M24 52 H52 L58 78 H18 Z" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <line x1="64" y1="22" x2="64" y2="76" stroke="#0F294D" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="64" cy="18" r="8" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.5"/>
          <circle cx="64" cy="18" r="3" fill="#FFFFFF"/>
        </svg>`,
        78,
        84,
      ),
    ],
    sounds: [
      {id: 'snd-mage-pop', name: 'Arcane Chime', dataFormat: 'wav', preset: 'coin', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'racer',
    name: 'Turbo Kart',
    category: 'heroes',
    recommendedBehavior: 'hero_arrows',
    tagline: 'High-speed arcade sprint racer with aero wing',
    costumes: [
      makeSvgCostume(
        'racer-1',
        'Kart Cruise',
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="58" viewBox="0 0 96 58">
          <rect x="14" y="20" width="66" height="20" rx="8" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <path d="M32 20 L42 10 H58 L66 20 Z" fill="#93C5FD" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="28" cy="42" r="9" fill="#0F294D"/>
          <circle cx="28" cy="42" r="4" fill="#DBEAFE"/>
          <circle cx="66" cy="42" r="9" fill="#0F294D"/>
          <circle cx="66" cy="42" r="4" fill="#DBEAFE"/>
          <rect x="8" y="14" width="10" height="8" rx="2" fill="#3B82F6" stroke="#0F294D" stroke-width="2"/>
        </svg>`,
        96,
        58,
      ),
      makeSvgCostume(
        'racer-2',
        'Kart Nitro',
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="58" viewBox="0 0 96 58">
          <path d="M12 24 L2 29 L12 34 Z" fill="#60A5FA"/>
          <rect x="14" y="20" width="66" height="20" rx="8" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <path d="M32 20 L42 10 H58 L66 20 Z" fill="#FFFFFF" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="28" cy="42" r="9" fill="#0F294D"/>
          <circle cx="28" cy="42" r="4" fill="#FFFFFF"/>
          <circle cx="66" cy="42" r="9" fill="#0F294D"/>
          <circle cx="66" cy="42" r="4" fill="#FFFFFF"/>
          <rect x="8" y="14" width="10" height="8" rx="2" fill="#60A5FA" stroke="#0F294D" stroke-width="2"/>
        </svg>`,
        96,
        58,
      ),
    ],
    sounds: [
      {id: 'snd-racer-boost', name: 'Turbo Rev', dataFormat: 'wav', preset: 'victory', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'ninjacat',
    name: 'Pixel Cat',
    category: 'heroes',
    recommendedBehavior: 'hero_platformer',
    tagline: 'Agile mascot hero ready for platformer leaps',
    costumes: [
      makeSvgCostume(
        'cat-1',
        'Cat Ready',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="80" viewBox="0 0 76 80">
          <path d="M18 30 L14 10 L30 22 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M58 30 L62 10 L46 22 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="34" r="18" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="31" cy="32" r="3" fill="#0F294D"/>
          <circle cx="45" cy="32" r="3" fill="#0F294D"/>
          <polygon points="38,37 35,41 41,41" fill="#2563EB"/>
          <rect x="24" y="50" width="28" height="22" rx="9" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <path d="M52 62 Q66 56 62 44" fill="none" stroke="#1D4ED8" stroke-width="4" stroke-linecap="round"/>
        </svg>`,
        76,
        80,
      ),
      makeSvgCostume(
        'cat-2',
        'Cat Leap',
        `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="80" viewBox="0 0 76 80">
          <path d="M18 28 L14 8 L30 20 Z" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M58 28 L62 8 L46 20 Z" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="38" cy="32" r="18" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="31" cy="30" r="3" fill="#1D4ED8"/>
          <circle cx="45" cy="30" r="3" fill="#1D4ED8"/>
          <polygon points="38,35 35,39 41,39" fill="#3B82F6"/>
          <rect x="24" y="48" width="28" height="22" rx="9" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <path d="M52 58 Q68 48 64 36" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
        </svg>`,
        76,
        80,
      ),
    ],
    sounds: [
      {id: 'snd-cat-jump', name: 'Pounce', dataFormat: 'wav', preset: 'jump', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'jelly',
    name: 'Wave Jelly',
    category: 'creatures',
    recommendedBehavior: 'bouncer',
    tagline: 'Drifting ocean hazard with electric tentacles',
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
    key: 'dragon',
    name: 'Ember Drake',
    category: 'creatures',
    recommendedBehavior: 'bouncer',
    tagline: 'Winged sky boss patrolling castle battlements',
    costumes: [
      makeSvgCostume(
        'dragon-1',
        'Drake Wing Up',
        `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="76" viewBox="0 0 90 76">
          <path d="M36 28 L14 8 L22 36 Z" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <ellipse cx="46" cy="44" rx="22" ry="16" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <circle cx="66" cy="28" r="13" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <path d="M62 16 L58 6 L68 14 Z" fill="#DBEAFE" stroke="#0F294D" stroke-width="2"/>
          <circle cx="70" cy="25" r="2.8" fill="#FFFFFF"/>
          <path d="M24 46 L10 54 L20 56 Z" fill="#1D4ED8" stroke="#0F294D" stroke-width="2"/>
        </svg>`,
        90,
        76,
      ),
      makeSvgCostume(
        'dragon-2',
        'Drake Swoop',
        `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="76" viewBox="0 0 90 76">
          <path d="M36 40 L12 52 L24 30 Z" fill="#93C5FD" stroke="#0F294D" stroke-width="2.5"/>
          <ellipse cx="46" cy="44" rx="22" ry="16" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <circle cx="66" cy="28" r="13" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <path d="M62 16 L58 6 L68 14 Z" fill="#FFFFFF" stroke="#0F294D" stroke-width="2"/>
          <circle cx="70" cy="25" r="2.8" fill="#BAE6FD"/>
          <path d="M78 30 L88 26 L84 36 Z" fill="#93C5FD"/>
        </svg>`,
        90,
        76,
      ),
    ],
    sounds: [
      {id: 'snd-drake-roar', name: 'Drake Swoop', dataFormat: 'wav', preset: 'laser', rate: 22050, sampleCount: 5512},
    ],
  },
  {
    key: 'slime',
    name: 'Bouncy Slime',
    category: 'creatures',
    recommendedBehavior: 'patrol',
    tagline: 'Gelatinous dungeon hopper patrolling the floor',
    costumes: [
      makeSvgCostume(
        'slime-1',
        'Slime Tall',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="58" viewBox="0 0 64 58">
          <path d="M10 46 C10 18, 54 18, 54 46 C54 50, 10 50, 10 46 Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="3"/>
          <circle cx="24" cy="34" r="3.5" fill="#0F294D"/>
          <circle cx="40" cy="34" r="3.5" fill="#0F294D"/>
          <circle cx="20" cy="24" r="4" fill="#EFF6FF" opacity="0.75"/>
        </svg>`,
        64,
        58,
      ),
      makeSvgCostume(
        'slime-2',
        'Slime Squish',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="58" viewBox="0 0 64 58">
          <path d="M6 48 C6 26, 58 26, 58 48 C58 52, 6 52, 6 48 Z" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3"/>
          <circle cx="24" cy="39" r="3.5" fill="#0F294D"/>
          <circle cx="40" cy="39" r="3.5" fill="#0F294D"/>
          <circle cx="18" cy="31" r="4" fill="#FFFFFF" opacity="0.7"/>
        </svg>`,
        64,
        58,
      ),
    ],
    sounds: [
      {id: 'snd-slime-pop', name: 'Squish', dataFormat: 'wav', preset: 'pop', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'shark',
    name: 'Reef Shark',
    category: 'creatures',
    recommendedBehavior: 'patrol',
    tagline: 'Swift ocean predator patrolling deep waters',
    costumes: [
      makeSvgCostume(
        'shark-1',
        'Shark Swim',
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="56" viewBox="0 0 96 56">
          <path d="M40 16 L50 4 L56 16 Z" fill="#1D4ED8" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M18 28 Q48 10 82 28 Q52 46 18 28 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <path d="M18 28 L6 16 L12 28 L6 40 Z" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="68" cy="24" r="3" fill="#FFFFFF"/>
          <circle cx="69" cy="24" r="1.4" fill="#0F294D"/>
        </svg>`,
        96,
        56,
      ),
      makeSvgCostume(
        'shark-2',
        'Shark Chomp',
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="56" viewBox="0 0 96 56">
          <path d="M40 16 L50 4 L56 16 Z" fill="#1D4ED8" stroke="#0F294D" stroke-width="2.5"/>
          <path d="M18 28 Q48 10 82 24 L68 30 L82 34 Q48 46 18 28 Z" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <path d="M18 28 L4 18 L10 28 L4 38 Z" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <circle cx="66" cy="22" r="3" fill="#FFFFFF"/>
        </svg>`,
        96,
        56,
      ),
    ],
    sounds: [
      {id: 'snd-shark-splash', name: 'Fin Dash', dataFormat: 'wav', preset: 'splash', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'ufo',
    name: 'Scout Saucer',
    category: 'creatures',
    recommendedBehavior: 'bouncer',
    tagline: 'Extraterrestrial cruiser weaving across the sky',
    costumes: [
      makeSvgCostume(
        'ufo-1',
        'Saucer Hover',
        `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="54" viewBox="0 0 84 54">
          <path d="M26 24 C26 10, 58 10, 58 24 Z" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.5"/>
          <ellipse cx="42" cy="28" rx="34" ry="10" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <circle cx="24" cy="28" r="3" fill="#FFFFFF"/>
          <circle cx="42" cy="29" r="3" fill="#93C5FD"/>
          <circle cx="60" cy="28" r="3" fill="#FFFFFF"/>
        </svg>`,
        84,
        54,
      ),
      makeSvgCostume(
        'ufo-2',
        'Saucer Beam',
        `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="54" viewBox="0 0 84 54">
          <polygon points="30,36 54,36 64,52 20,52" fill="#93C5FD" opacity="0.55"/>
          <path d="M26 24 C26 10, 58 10, 58 24 Z" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.5"/>
          <ellipse cx="42" cy="28" rx="34" ry="10" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <circle cx="24" cy="28" r="3" fill="#BAE6FD"/>
          <circle cx="42" cy="29" r="3" fill="#FFFFFF"/>
          <circle cx="60" cy="28" r="3" fill="#BAE6FD"/>
        </svg>`,
        84,
        54,
      ),
    ],
    sounds: [
      {id: 'snd-ufo-beam', name: 'Beam Pulse', dataFormat: 'wav', preset: 'laser', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'ghost',
    name: 'Pixel Phantom',
    category: 'creatures',
    recommendedBehavior: 'bouncer',
    tagline: 'Playful floating spirit haunting castle halls',
    costumes: [
      makeSvgCostume(
        'ghost-1',
        'Phantom Glide',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="72" viewBox="0 0 64 72">
          <path d="M12 60 V32 C12 14, 52 14, 52 32 V60 L44 52 L36 60 L28 52 L20 60 Z" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="25" cy="30" r="4" fill="#0F294D"/>
          <circle cx="39" cy="30" r="4" fill="#0F294D"/>
          <ellipse cx="32" cy="40" rx="5" ry="3" fill="#60A5FA"/>
        </svg>`,
        64,
        72,
      ),
      makeSvgCostume(
        'ghost-2',
        'Phantom Spook',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="72" viewBox="0 0 64 72">
          <path d="M12 58 V30 C12 12, 52 12, 52 30 V58 L44 50 L36 58 L28 50 L20 58 Z" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/>
          <circle cx="25" cy="28" r="5" fill="#1D4ED8"/>
          <circle cx="39" cy="28" r="5" fill="#1D4ED8"/>
          <circle cx="32" cy="40" r="4.5" fill="#0F294D"/>
        </svg>`,
        64,
        72,
      ),
    ],
    sounds: [
      {id: 'snd-ghost-wisp', name: 'Wisp Echo', dataFormat: 'wav', preset: 'pop', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'rocket',
    name: 'Sky Rocket',
    category: 'space',
    recommendedBehavior: 'hero_shooter',
    tagline: 'Aerodynamic starship built for space shooters',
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
  {
    key: 'orb',
    name: 'Azure Orb',
    category: 'space',
    recommendedBehavior: 'bouncer',
    tagline: 'Physics energy sphere with luminous core',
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
    key: 'drone',
    name: 'Hover Drone',
    category: 'space',
    recommendedBehavior: 'patrol',
    tagline: 'Twin-rotor security drone for neon circuits',
    costumes: [
      makeSvgCostume(
        'drone-1',
        'Drone Scan',
        `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="56" viewBox="0 0 84 56">
          <rect x="6" y="10" width="24" height="5" rx="2.5" fill="#60A5FA" stroke="#0F294D" stroke-width="2"/>
          <rect x="54" y="10" width="24" height="5" rx="2.5" fill="#60A5FA" stroke="#0F294D" stroke-width="2"/>
          <rect x="20" y="18" width="44" height="24" rx="10" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <circle cx="42" cy="30" r="7" fill="#FFFFFF" stroke="#0F294D" stroke-width="2"/>
          <circle cx="42" cy="30" r="3" fill="#38BDF8"/>
        </svg>`,
        84,
        56,
      ),
      makeSvgCostume(
        'drone-2',
        'Drone Alert',
        `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="56" viewBox="0 0 84 56">
          <rect x="6" y="10" width="24" height="5" rx="2.5" fill="#93C5FD" stroke="#0F294D" stroke-width="2"/>
          <rect x="54" y="10" width="24" height="5" rx="2.5" fill="#93C5FD" stroke="#0F294D" stroke-width="2"/>
          <rect x="20" y="18" width="44" height="24" rx="10" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <circle cx="42" cy="30" r="7" fill="#DBEAFE" stroke="#0F294D" stroke-width="2"/>
          <circle cx="42" cy="30" r="3.5" fill="#2563EB"/>
        </svg>`,
        84,
        56,
      ),
    ],
    sounds: [
      {id: 'snd-drone-hum', name: 'Scanner', dataFormat: 'wav', preset: 'laser', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'laserbolt',
    name: 'Plasma Bolt',
    category: 'space',
    recommendedBehavior: 'bouncer',
    tagline: 'Fast cyber energy pulse for arcade lanes',
    costumes: [
      makeSvgCostume(
        'laser-1',
        'Plasma Core',
        `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="32" viewBox="0 0 56 32">
          <rect x="6" y="8" width="44" height="16" rx="8" fill="#60A5FA" stroke="#0F294D" stroke-width="2.5"/>
          <rect x="14" y="12" width="28" height="8" rx="4" fill="#FFFFFF"/>
        </svg>`,
        56,
        32,
      ),
    ],
    sounds: [
      {id: 'snd-plasma', name: 'Zap', dataFormat: 'wav', preset: 'laser', rate: 22050, sampleCount: 3300},
    ],
  },
  {
    key: 'meteor',
    name: 'Crater Meteor',
    category: 'space',
    recommendedBehavior: 'bouncer',
    tagline: 'Spinning space asteroid obstacle',
    costumes: [
      makeSvgCostume(
        'meteor-1',
        'Asteroid Rock',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <polygon points="18,10 44,8 56,26 50,50 24,56 8,38 12,18" fill="#64748B" stroke="#0F294D" stroke-width="3"/>
          <circle cx="24" cy="24" r="5" fill="#475569"/>
          <circle cx="40" cy="34" r="7" fill="#475569"/>
          <circle cx="26" cy="44" r="4" fill="#94A3B8"/>
        </svg>`,
        64,
        64,
      ),
    ],
    sounds: [
      {id: 'snd-meteor-hit', name: 'Impact', dataFormat: 'wav', preset: 'splash', rate: 22050, sampleCount: 4410},
    ],
  },
  {
    key: 'pearl',
    name: 'Star Pearl',
    category: 'collectibles',
    recommendedBehavior: 'collectible',
    tagline: 'Luminous ocean treasure worth +10 points',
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
    key: 'gem',
    name: 'Glory Gem',
    category: 'collectibles',
    recommendedBehavior: 'collectible',
    tagline: 'Cut sapphire crystal for bonus combos',
    costumes: [
      makeSvgCostume(
        'gem-1',
        'Gem Facet',
        `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 54 54">
          <polygon points="15,10 39,10 49,24 27,48 5,24" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <polygon points="15,10 39,10 33,24 21,24" fill="#93C5FD"/>
          <polygon points="21,24 33,24 27,48" fill="#1D4ED8"/>
        </svg>`,
        54,
        54,
      ),
      makeSvgCostume(
        'gem-2',
        'Gem Sparkle',
        `<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 54 54">
          <polygon points="15,10 39,10 49,24 27,48 5,24" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <polygon points="15,10 39,10 33,24 21,24" fill="#FFFFFF"/>
          <polygon points="21,24 33,24 27,48" fill="#60A5FA"/>
          <circle cx="42" cy="10" r="3" fill="#BAE6FD"/>
        </svg>`,
        54,
        54,
      ),
    ],
    sounds: [
      {id: 'snd-gem', name: 'Gem Chime', dataFormat: 'wav', preset: 'coin', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'coin',
    name: 'Gold Coin',
    category: 'collectibles',
    recommendedBehavior: 'collectible',
    tagline: 'Spinning arcade token with crisp emblem',
    costumes: [
      makeSvgCostume(
        'coin-1',
        'Coin Front',
        `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50">
          <circle cx="25" cy="25" r="20" fill="#93C5FD" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="25" cy="25" r="14" fill="#DBEAFE" stroke="#2563EB" stroke-width="2"/>
          <rect x="22" y="16" width="6" height="18" rx="2" fill="#1D4ED8"/>
        </svg>`,
        50,
        50,
      ),
      makeSvgCostume(
        'coin-2',
        'Coin Spin',
        `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50">
          <ellipse cx="25" cy="25" rx="10" ry="20" fill="#60A5FA" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="23" y="15" width="4" height="20" rx="1.5" fill="#FFFFFF"/>
        </svg>`,
        50,
        50,
      ),
    ],
    sounds: [
      {id: 'snd-coin-spin', name: 'Coin Ding', dataFormat: 'wav', preset: 'coin', rate: 22050, sampleCount: 5512},
    ],
  },
  {
    key: 'heart',
    name: 'Heart Core',
    category: 'collectibles',
    recommendedBehavior: 'collectible',
    tagline: 'Restores energy or grants bonus points on pickup',
    costumes: [
      makeSvgCostume(
        'heart-1',
        'Heart Beat',
        `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="50" viewBox="0 0 52 50">
          <path d="M26 44 C10 34, 6 22, 6 16 C6 9, 12 6, 17 6 C21 6, 24 8, 26 12 C28 8, 31 6, 35 6 C40 6, 46 9, 46 16 C46 22, 42 34, 26 44 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <circle cx="17" cy="15" r="3" fill="#FFFFFF"/>
        </svg>`,
        52,
        50,
      ),
      makeSvgCostume(
        'heart-2',
        'Heart Pulse',
        `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="50" viewBox="0 0 52 50">
          <path d="M26 42 C12 33, 8 22, 8 17 C8 11, 13 8, 18 8 C22 8, 24 10, 26 13 C28 10, 30 8, 34 8 C39 8, 44 11, 44 17 C44 22, 40 33, 26 42 Z" fill="#60A5FA" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="17" cy="16" r="3.5" fill="#FFFFFF"/>
        </svg>`,
        52,
        50,
      ),
    ],
    sounds: [
      {id: 'snd-heart-up', name: 'Power Up', dataFormat: 'wav', preset: 'victory', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'key',
    name: 'Master Key',
    category: 'collectibles',
    recommendedBehavior: 'collectible',
    tagline: 'Unlocks warp gates and dungeon treasure rooms',
    costumes: [
      makeSvgCostume(
        'key-1',
        'Master Key',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="40" viewBox="0 0 64 40">
          <circle cx="16" cy="20" r="10" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/>
          <circle cx="16" cy="20" r="4" fill="#1D4ED8"/>
          <rect x="25" y="17" width="32" height="6" rx="2" fill="#3B82F6" stroke="#0F294D" stroke-width="2"/>
          <rect x="44" y="23" width="5" height="8" fill="#3B82F6" stroke="#0F294D" stroke-width="2"/>
          <rect x="52" y="23" width="5" height="6" fill="#3B82F6" stroke="#0F294D" stroke-width="2"/>
        </svg>`,
        64,
        40,
      ),
    ],
    sounds: [
      {id: 'snd-key-get', name: 'Key Chime', dataFormat: 'wav', preset: 'coin', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'trophy',
    name: 'Glory Trophy',
    category: 'collectibles',
    recommendedBehavior: 'collectible',
    tagline: 'Champion cup awarded for winning Glory games',
    costumes: [
      makeSvgCostume(
        'trophy-1',
        'Trophy Shine',
        `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="66" viewBox="0 0 60 66">
          <path d="M16 14 H44 V28 C44 38, 36 44, 30 44 C24 44, 16 38, 16 28 Z" fill="#60A5FA" stroke="#0F294D" stroke-width="3"/>
          <path d="M16 18 H8 C8 28, 12 32, 16 30" fill="none" stroke="#1D4ED8" stroke-width="3"/>
          <path d="M44 18 H52 C52 28, 48 32, 44 30" fill="none" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="27" y="44" width="6" height="10" fill="#2563EB" stroke="#0F294D" stroke-width="2"/>
          <rect x="18" y="54" width="24" height="7" rx="3" fill="#1D4ED8" stroke="#0F294D" stroke-width="2.5"/>
          <polygon points="30,19 32,25 38,25 33,28 35,34 30,30 25,34 27,28 22,25 28,25" fill="#FFFFFF"/>
        </svg>`,
        60,
        66,
      ),
      makeSvgCostume(
        'trophy-2',
        'Trophy Crown',
        `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="66" viewBox="0 0 60 66">
          <path d="M16 14 H44 V28 C44 38, 36 44, 30 44 C24 44, 16 38, 16 28 Z" fill="#3B82F6" stroke="#0F294D" stroke-width="3"/>
          <path d="M16 18 H8 C8 28, 12 32, 16 30" fill="none" stroke="#0F294D" stroke-width="3"/>
          <path d="M44 18 H52 C52 28, 48 32, 44 30" fill="none" stroke="#0F294D" stroke-width="3"/>
          <rect x="27" y="44" width="6" height="10" fill="#1D4ED8" stroke="#0F294D" stroke-width="2"/>
          <rect x="18" y="54" width="24" height="7" rx="3" fill="#0F294D"/>
          <circle cx="30" cy="27" r="6" fill="#DBEAFE"/>
        </svg>`,
        60,
        66,
      ),
    ],
    sounds: [
      {id: 'snd-trophy-win', name: 'Victory Fanfare', dataFormat: 'wav', preset: 'victory', rate: 22050, sampleCount: 8820},
    ],
  },
  {
    key: 'crate',
    name: 'Supply Crate',
    category: 'props',
    recommendedBehavior: 'patrol',
    tagline: 'Reinforced wooden cargo block for obstacles',
    costumes: [
      makeSvgCostume(
        'crate-1',
        'Crate Block',
        `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
          <rect x="6" y="6" width="44" height="44" rx="6" fill="#93C5FD" stroke="#0F294D" stroke-width="3"/>
          <rect x="13" y="13" width="30" height="30" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/>
          <line x1="13" y1="13" x2="43" y2="43" stroke="#1D4ED8" stroke-width="2.5"/>
          <line x1="43" y1="13" x2="13" y2="43" stroke="#1D4ED8" stroke-width="2.5"/>
        </svg>`,
        56,
        56,
      ),
    ],
    sounds: [
      {id: 'snd-crate-bump', name: 'Thud', dataFormat: 'wav', preset: 'pop', rate: 22050, sampleCount: 3300},
    ],
  },
  {
    key: 'portal',
    name: 'Warp Gate',
    category: 'props',
    recommendedBehavior: 'bouncer',
    tagline: 'Swirling dimensional vortex for teleporting stages',
    costumes: [
      makeSvgCostume(
        'portal-1',
        'Portal Swirl A',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="#1D4ED8" stroke="#0F294D" stroke-width="3"/>
          <circle cx="32" cy="32" r="18" fill="#3B82F6"/>
          <circle cx="32" cy="32" r="10" fill="#93C5FD"/>
          <circle cx="32" cy="32" r="4" fill="#FFFFFF"/>
        </svg>`,
        64,
        64,
      ),
      makeSvgCostume(
        'portal-2',
        'Portal Swirl B',
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="#2563EB" stroke="#0F294D" stroke-width="3"/>
          <circle cx="32" cy="32" r="19" fill="#60A5FA"/>
          <circle cx="32" cy="32" r="11" fill="#DBEAFE"/>
          <circle cx="32" cy="32" r="5" fill="#1D4ED8"/>
        </svg>`,
        64,
        64,
      ),
    ],
    sounds: [
      {id: 'snd-portal-warp', name: 'Warp Chime', dataFormat: 'wav', preset: 'victory', rate: 22050, sampleCount: 6615},
    ],
  },
  {
    key: 'spike',
    name: 'Hazard Spike',
    category: 'props',
    recommendedBehavior: 'patrol',
    tagline: 'Sharp metallic floor hazard to leap or steer around',
    costumes: [
      makeSvgCostume(
        'spike-1',
        'Triple Spike',
        `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="44" viewBox="0 0 72 44">
          <polygon points="8,38 18,10 28,38" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <polygon points="26,38 36,6 46,38" fill="#1D4ED8" stroke="#0F294D" stroke-width="2.5"/>
          <polygon points="44,38 54,10 64,38" fill="#2563EB" stroke="#0F294D" stroke-width="2.5"/>
          <rect x="4" y="36" width="64" height="6" rx="2" fill="#0F294D"/>
        </svg>`,
        72,
        44,
      ),
    ],
    sounds: [
      {id: 'snd-spike-hit', name: 'Clang', dataFormat: 'wav', preset: 'laser', rate: 22050, sampleCount: 3300},
    ],
  },
  {
    key: 'platform',
    name: 'Cloud Pad',
    category: 'props',
    recommendedBehavior: 'patrol',
    tagline: 'Floating sky platform that drifts back and forth',
    costumes: [
      makeSvgCostume(
        'platform-1',
        'Cloud Ledge',
        `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="36" viewBox="0 0 110 36">
          <rect x="6" y="12" width="98" height="18" rx="9" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/>
          <rect x="16" y="16" width="78" height="6" rx="3" fill="#FFFFFF"/>
        </svg>`,
        110,
        36,
      ),
    ],
    sounds: [
      {id: 'snd-platform-step', name: 'Soft Pop', dataFormat: 'wav', preset: 'pop', rate: 22050, sampleCount: 3300},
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
  makeSvgCostume(
    'bg-space',
    'Deep Space Nebula',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="spacegrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="55%" stop-color="#1E3A8A"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="480" height="360" fill="url(#spacegrad)"/>
      <circle cx="70" cy="64" r="2" fill="#FFFFFF"/>
      <circle cx="145" cy="120" r="1.5" fill="#BAE6FD"/>
      <circle cx="240" cy="48" r="2.2" fill="#FFFFFF"/>
      <circle cx="340" cy="96" r="1.8" fill="#93C5FD"/>
      <circle cx="420" cy="60" r="2.5" fill="#FFFFFF"/>
      <circle cx="110" cy="240" r="1.8" fill="#FFFFFF"/>
      <circle cx="290" cy="270" r="2" fill="#BAE6FD"/>
      <circle cx="410" cy="220" r="1.5" fill="#FFFFFF"/>
      <circle cx="375" cy="285" r="36" fill="#2563EB" opacity="0.35"/>
    </svg>`,
    480,
    360,
    240,
    180,
  ),
  makeSvgCostume(
    'bg-dungeon',
    'Dungeon Stone',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#1E293B"/>
      <g stroke="#334155" stroke-width="2" fill="none">
        <path d="M0 72 H480 M0 144 H480 M0 216 H480 M0 288 H480"/>
        <path d="M120 0 V72 M360 0 V72 M60 72 V144 M240 72 V144 M420 72 V144 M120 144 V216 M360 144 V216 M60 216 V288 M240 216 V288 M420 216 V288"/>
      </g>
      <rect x="0" y="308" width="480" height="52" fill="#0F172A"/>
    </svg>`,
    480,
    360,
    240,
    180,
  ),
  makeSvgCostume(
    'bg-cyber',
    'Cyber Neon Grid',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <rect width="480" height="360" fill="#0B132B"/>
      <g stroke="#1D4ED8" stroke-width="1" opacity="0.65">
        <path d="M40 0 V360 M80 0 V360 M120 0 V360 M160 0 V360 M200 0 V360 M240 0 V360 M280 0 V360 M320 0 V360 M360 0 V360 M400 0 V360 M440 0 V360"/>
        <path d="M0 40 H480 M0 80 H480 M0 120 H480 M0 160 H480 M0 200 H480 M0 240 H480 M0 280 H480 M0 320 H480"/>
      </g>
      <line x1="0" y1="260" x2="480" y2="260" stroke="#60A5FA" stroke-width="2"/>
    </svg>`,
    480,
    360,
    240,
    180,
  ),
  makeSvgCostume(
    'bg-meadow',
    'Emerald Meadow',
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
      <defs>
        <linearGradient id="meadowsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DBEAFE"/>
          <stop offset="100%" stop-color="#EFF6FF"/>
        </linearGradient>
      </defs>
      <rect width="480" height="360" fill="url(#meadowsky)"/>
      <circle cx="400" cy="64" r="28" fill="#FFFFFF"/>
      <path d="M0 265 Q120 235 240 260 T480 250 V360 H0 Z" fill="#93C5FD" opacity="0.7"/>
      <rect x="0" y="295" width="480" height="65" fill="#60A5FA"/>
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
