import {getPresetSynthDefaults, svgToDataUrl} from './sprite-assets';
import {MahigoProject, MahigoThemeId, SoundSynthConfig} from './types';

export interface ThemeSoundProfile {
  waveformHint: SoundSynthConfig['waveform'];
  pitchMultiplier: number;
  durationMultiplier: number;
  description: string;
}

export interface MahigoThemeDefinition {
  id: MahigoThemeId;
  name: string;
  shortLabel: string;
  swatchHex: string;
  accentHex: string;
  stageClearRgba: [number, number, number, number];
  gridMinorRgba: [number, number, number, number];
  gridMajorRgba: [number, number, number, number];
  cssVars: Record<string, string>;
  /**
   * 14 ordered color slots matching all built-in sprite & backdrop SVG colors:
   * 0: primary (#2563EB)
   * 1: primary-dark (#1D4ED8)
   * 2: deep-mid (#1E40AF)
   * 3: dark-ink (#0F294D)
   * 4: mid-bright (#3B82F6)
   * 5: soft-mid (#60A5FA)
   * 6: soft-light (#93C5FD)
   * 7: tint (#DBEAFE)
   * 8: pale (#EFF6FF)
   * 9: ultra-pale (#F8FBFF)
   * 10: sky-accent (#0284C7)
   * 11: sky-dark (#0369A1)
   * 12: ice-1 (#BAE6FD)
   * 13: ice-2 (#E0F2FE)
   */
  svgPalette: readonly string[];
  soundProfile: ThemeSoundProfile;
}

export const THEME_DEFINITIONS: Record<MahigoThemeId, MahigoThemeDefinition> = {
  azure: {
    id: 'azure',
    name: 'Mahigo Azure (Default)',
    shortLabel: 'Mahigo Azure',
    swatchHex: '#2563EB',
    accentHex: '#1D4ED8',
    stageClearRgba: [0.937, 0.965, 1.0, 1.0],
    gridMinorRgba: [0.145, 0.388, 0.922, 0.24],
    gridMajorRgba: [0.114, 0.306, 0.847, 0.45],
    cssVars: {
      '--m-bg': '#F4F8FF',
      '--m-surface': '#FFFFFF',
      '--m-soft': '#F8FBFF',
      '--m-tint': '#EFF6FF',
      '--m-tint-strong': '#DBEAFE',
      '--m-hero-bg': '#DCEEFF',
      '--m-border': '#D6E4FF',
      '--m-border-strong': '#BFDBFE',
      '--m-primary': '#2563EB',
      '--m-primary-hover': '#1D4ED8',
      '--m-header': '#1D4ED8',
      '--m-header-deep': '#1E40AF',
      '--m-ink': '#0F294D',
      '--m-muted': '#47648E',
      '--m-scroll': '#93C5FD',
    },
    svgPalette: [
      '#2563EB',
      '#1D4ED8',
      '#1E40AF',
      '#0F294D',
      '#3B82F6',
      '#60A5FA',
      '#93C5FD',
      '#DBEAFE',
      '#EFF6FF',
      '#F8FBFF',
      '#0284C7',
      '#0369A1',
      '#BAE6FD',
      '#E0F2FE',
    ],
    soundProfile: {
      waveformHint: 'triangle',
      pitchMultiplier: 1.0,
      durationMultiplier: 1.0,
      description: 'Crisp ocean chime',
    },
  },
  pink: {
    id: 'pink',
    name: 'Candy Pink',
    shortLabel: 'Pink',
    swatchHex: '#EC4899',
    accentHex: '#BE185D',
    stageClearRgba: [0.992, 0.949, 0.973, 1.0],
    gridMinorRgba: [0.925, 0.282, 0.6, 0.22],
    gridMajorRgba: [0.745, 0.094, 0.365, 0.45],
    cssVars: {
      '--m-bg': '#FDF2F8',
      '--m-surface': '#FFFFFF',
      '--m-soft': '#FFF5FA',
      '--m-tint': '#FCE7F3',
      '--m-tint-strong': '#FBCFE8',
      '--m-hero-bg': '#FCE7F3',
      '--m-border': '#FBCFE8',
      '--m-border-strong': '#F9A8D4',
      '--m-primary': '#DB2777',
      '--m-primary-hover': '#BE185D',
      '--m-header': '#BE185D',
      '--m-header-deep': '#9D174D',
      '--m-ink': '#500724',
      '--m-muted': '#831843',
      '--m-scroll': '#F472B6',
    },
    svgPalette: [
      '#EC4899',
      '#DB2777',
      '#BE185D',
      '#500724',
      '#F472B6',
      '#F9A8D4',
      '#FBCFE8',
      '#FCE7F3',
      '#FDF2F8',
      '#FFF7FB',
      '#E11D48',
      '#BE123C',
      '#FECDD3',
      '#FFE4E6',
    ],
    soundProfile: {
      waveformHint: 'sine',
      pitchMultiplier: 1.18,
      durationMultiplier: 0.95,
      description: 'Sparkly high bell',
    },
  },
  red: {
    id: 'red',
    name: 'Ruby Red',
    shortLabel: 'Red',
    swatchHex: '#EF4444',
    accentHex: '#B91C1C',
    stageClearRgba: [0.996, 0.949, 0.949, 1.0],
    gridMinorRgba: [0.863, 0.149, 0.149, 0.22],
    gridMajorRgba: [0.725, 0.11, 0.11, 0.45],
    cssVars: {
      '--m-bg': '#FEF2F2',
      '--m-surface': '#FFFFFF',
      '--m-soft': '#FFF6F6',
      '--m-tint': '#FEE2E2',
      '--m-tint-strong': '#FECACA',
      '--m-hero-bg': '#FEE2E2',
      '--m-border': '#FECACA',
      '--m-border-strong': '#FCA5A5',
      '--m-primary': '#DC2626',
      '--m-primary-hover': '#B91C1C',
      '--m-header': '#B91C1C',
      '--m-header-deep': '#991B1B',
      '--m-ink': '#450A0A',
      '--m-muted': '#7F1D1D',
      '--m-scroll': '#F87171',
    },
    svgPalette: [
      '#EF4444',
      '#DC2626',
      '#B91C1C',
      '#450A0A',
      '#F87171',
      '#FCA5A5',
      '#FECACA',
      '#FEE2E2',
      '#FEF2F2',
      '#FFF5F5',
      '#EA580C',
      '#C2410C',
      '#FED7AA',
      '#FFEDD5',
    ],
    soundProfile: {
      waveformHint: 'sawtooth',
      pitchMultiplier: 0.9,
      durationMultiplier: 1.08,
      description: 'Bold arcade bass',
    },
  },
  green: {
    id: 'green',
    name: 'Emerald Green',
    shortLabel: 'Green',
    swatchHex: '#10B981',
    accentHex: '#047857',
    stageClearRgba: [0.925, 0.992, 0.961, 1.0],
    gridMinorRgba: [0.02, 0.588, 0.412, 0.22],
    gridMajorRgba: [0.016, 0.471, 0.341, 0.45],
    cssVars: {
      '--m-bg': '#ECFDF5',
      '--m-surface': '#FFFFFF',
      '--m-soft': '#F4FDF9',
      '--m-tint': '#D1FAE5',
      '--m-tint-strong': '#A7F3D0',
      '--m-hero-bg': '#D1FAE5',
      '--m-border': '#A7F3D0',
      '--m-border-strong': '#6EE7B7',
      '--m-primary': '#059669',
      '--m-primary-hover': '#047857',
      '--m-header': '#047857',
      '--m-header-deep': '#065F46',
      '--m-ink': '#022C22',
      '--m-muted': '#065F46',
      '--m-scroll': '#34D399',
    },
    svgPalette: [
      '#10B981',
      '#059669',
      '#047857',
      '#022C22',
      '#34D399',
      '#6EE7B7',
      '#A7F3D0',
      '#D1FAE5',
      '#ECFDF5',
      '#F3FDF9',
      '#0D9488',
      '#0F766E',
      '#99F6E4',
      '#CCFBF1',
    ],
    soundProfile: {
      waveformHint: 'triangle',
      pitchMultiplier: 1.06,
      durationMultiplier: 1.0,
      description: 'Forest marimba tone',
    },
  },
  yellow: {
    id: 'yellow',
    name: 'Sunny Yellow',
    shortLabel: 'Yellow',
    swatchHex: '#EAB308',
    accentHex: '#92400E',
    stageClearRgba: [0.996, 0.988, 0.91, 1.0],
    gridMinorRgba: [0.792, 0.541, 0.016, 0.22],
    gridMajorRgba: [0.631, 0.384, 0.027, 0.45],
    cssVars: {
      '--m-bg': '#FEFCE8',
      '--m-surface': '#FFFFFF',
      '--m-soft': '#FFFDF2',
      '--m-tint': '#FEF9C3',
      '--m-tint-strong': '#FEF08A',
      '--m-hero-bg': '#FEF3C7',
      '--m-border': '#FDE047',
      '--m-border-strong': '#FACC15',
      '--m-primary': '#B45309',
      '--m-primary-hover': '#92400E',
      '--m-header': '#92400E',
      '--m-header-deep': '#78350F',
      '--m-ink': '#422006',
      '--m-muted': '#713F12',
      '--m-scroll': '#FACC15',
    },
    svgPalette: [
      '#EAB308',
      '#CA8A04',
      '#A16207',
      '#422006',
      '#FACC15',
      '#FDE047',
      '#FEF08A',
      '#FEF9C3',
      '#FEFCE8',
      '#FFFDF4',
      '#D97706',
      '#B45309',
      '#FDE68A',
      '#FEF3C7',
    ],
    soundProfile: {
      waveformHint: 'square',
      pitchMultiplier: 1.24,
      durationMultiplier: 0.92,
      description: 'Sunny chiptune chime',
    },
  },
};

export const THEME_LIST: MahigoThemeDefinition[] = [
  THEME_DEFINITIONS.azure,
  THEME_DEFINITIONS.pink,
  THEME_DEFINITIONS.red,
  THEME_DEFINITIONS.green,
  THEME_DEFINITIONS.yellow,
];

export function getThemeDefinition(id?: MahigoThemeId): MahigoThemeDefinition {
  return (id && THEME_DEFINITIONS[id]) || THEME_DEFINITIONS.azure;
}

/**
 * Remap SVG fill/stroke/stop-color hex codes from one theme palette to another
 * cleanly in a single pass using placeholder tokens so swaps never collide.
 */
export function recolorSvgAcrossThemes(
  rawSvg: string,
  fromTheme: MahigoThemeId,
  toTheme: MahigoThemeId,
): string {
  if (!rawSvg || fromTheme === toTheme) return rawSvg;
  const src = getThemeDefinition(fromTheme).svgPalette;
  const dst = getThemeDefinition(toTheme).svgPalette;
  let out = rawSvg;

  // Replace via temporary unique markers so overlapping hexes never double-swap
  for (let i = 0; i < src.length; i++) {
    const escaped = src[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(escaped, 'gi'), `__MTHEME_SLOT_${i}__`);
  }
  for (let i = 0; i < dst.length; i++) {
    out = out.replaceAll(`__MTHEME_SLOT_${i}__`, dst[i]);
  }
  return out;
}

export function getThemeAdjustedSynth(
  base: SoundSynthConfig,
  themeId: MahigoThemeId,
): SoundSynthConfig {
  const prof = getThemeDefinition(themeId).soundProfile;
  return {
    ...base,
    waveform: prof.waveformHint,
    startFreq: Math.max(80, Math.min(1800, Math.round(base.startFreq * prof.pitchMultiplier))),
    endFreq: Math.max(80, Math.min(1800, Math.round(base.endFreq * prof.pitchMultiplier))),
    durationSec: Number(
      Math.max(0.06, Math.min(1.5, base.durationSec * prof.durationMultiplier)).toFixed(2),
    ),
  };
}

export function recolorProjectForTheme(
  project: MahigoProject,
  fromTheme: MahigoThemeId,
  toTheme: MahigoThemeId,
): MahigoProject {
  if (fromTheme === toTheme) return project;
  const nextTargets = project.targets.map((target) => ({
    ...target,
    costumes: target.costumes.map((costume) => {
      if (costume.dataFormat !== 'svg') return costume;
      const sourceSvg =
        costume.rawSvg ??
        (costume.dataUrl.startsWith('data:image/svg+xml;charset=utf-8,')
          ? decodeURIComponent(costume.dataUrl.slice('data:image/svg+xml;charset=utf-8,'.length))
          : '');
      if (!sourceSvg) return costume;
      const nextSvg = recolorSvgAcrossThemes(sourceSvg, fromTheme, toTheme);
      return {
        ...costume,
        rawSvg: nextSvg,
        dataUrl: svgToDataUrl(nextSvg),
      };
    }),
    sounds: target.sounds.map((sound) => {
      if (sound.dataUrl || sound.preset === 'custom') return sound;
      const base = getPresetSynthDefaults(sound.preset);
      const nextSynth = getThemeAdjustedSynth(base, toTheme);
      return {
        ...sound,
        synth: nextSynth,
        sampleCount: Math.max(1000, Math.floor(22050 * nextSynth.durationSec)),
      };
    }),
  }));

  return {
    ...project,
    targets: nextTargets,
  };
}
