import {BlocklyStyleId, ExtensionId, ExtensionMeta} from './types';

export interface CategoryMeta {
  id: string;
  name: string;
  color: string;
  isExtension: boolean;
  extensionId?: ExtensionId;
  blocks: ToolboxBlockItem[];
}

export interface ToolboxBlockItem {
  type: string;
  inputs?: Record<string, {shadow: {type: string; fields: Record<string, unknown>}}>;
  fields?: Record<string, unknown>;
}

export const EXTENSION_CATALOG: ExtensionMeta[] = [
  {
    id: 'pen',
    name: 'Pen Drawing',
    shortName: 'Pen',
    description: 'Draw trails, geometric shapes, stamps, and pixel art directly on the stage.',
    color: '#0D9488',
    colorSecondary: '#0F766E',
    colorTertiary: '#115E59',
    blockCount: 9,
    categoryLabel: 'Pen',
  },
  {
    id: 'network',
    name: 'Network & Cloud Room',
    shortName: 'Network',
    description: 'Send real-time messages and shared cloud variables across browser tabs and rooms.',
    color: '#0369A1',
    colorSecondary: '#075985',
    colorTertiary: '#0C4A6E',
    blockCount: 9,
    categoryLabel: 'Network',
  },
  {
    id: 'camera',
    name: 'Camera & Video Sensing',
    shortName: 'Camera',
    description: 'Pan, zoom, shake, follow sprites, and blend live webcam video onto the stage.',
    color: '#0891B2',
    colorSecondary: '#0E7490',
    colorTertiary: '#155E75',
    blockCount: 9,
    categoryLabel: 'Camera',
  },
  {
    id: 'speech',
    name: 'Speech Recognition & Voice',
    shortName: 'Speech',
    description: 'Listen for spoken phrases with Web Speech API and speak game dialogue aloud.',
    color: '#1D4ED8',
    colorSecondary: '#1E40AF',
    colorTertiary: '#1E3A8A',
    blockCount: 8,
    categoryLabel: 'Speech',
  },
  {
    id: 'tts',
    name: 'Text-to-Speech (Google, Web Speech, Bing)',
    shortName: 'TTS',
    description: 'Read dialogue aloud using Google Translate API, Web Speech API, or Bing TTS API voices.',
    color: '#0369A1',
    colorSecondary: '#075985',
    colorTertiary: '#0C4A6E',
    blockCount: 8,
    categoryLabel: 'TTS',
  },
  {
    id: 'simple3d',
    name: '3D World (Easy 3D for Kids)',
    shortName: '3D World',
    description: 'Easy plain-English 3D blocks to add, move, spin, and paint 3D boxes, balls, houses, and trees.',
    color: '#0EA5E9',
    colorSecondary: '#0284C7',
    colorTertiary: '#0369A1',
    blockCount: 10,
    categoryLabel: '3D World',
  },
  {
    id: 'api',
    name: 'API & Custom API Blocks',
    shortName: 'API',
    description: 'Call REST APIs, register custom endpoints, parse JSON paths, and post high scores.',
    color: '#0F766E',
    colorSecondary: '#115E59',
    colorTertiary: '#134E4A',
    blockCount: 10,
    categoryLabel: 'API',
  },
  {
    id: 'text_engine',
    name: 'Text Engine',
    shortName: 'Text Engine',
    description: 'Render crisp HUD typography, typewriter text, and framed dialogue boxes on canvas.',
    color: '#2563EB',
    colorSecondary: '#1D4ED8',
    colorTertiary: '#1E40AF',
    blockCount: 9,
    categoryLabel: 'Text Engine',
  },
  {
    id: 'physics',
    name: 'Physics & Gravity',
    shortName: 'Physics',
    description: 'Apply real gravity, 2D velocity impulses, and bouncy floor collisions to sprites.',
    color: '#1E40AF',
    colorSecondary: '#1E3A8A',
    colorTertiary: '#172554',
    blockCount: 7,
    categoryLabel: 'Physics',
  },
  {
    id: 'particles',
    name: 'Particle FX',
    shortName: 'Particles',
    description: 'Burst colorful sparkles, bubble trails, and floating score popups on demand.',
    color: '#0284C7',
    colorSecondary: '#0369A1',
    colorTertiary: '#075985',
    blockCount: 5,
    categoryLabel: 'Particles',
  },
  {
    id: 'ai',
    name: 'AI CDN (Puter.js & Pollinations)',
    shortName: 'AI CDN',
    description: 'Zero-API-key AI generation using Puter.js browser CDN and Pollinations.ai for smart NPC dialogue, dynamic text, and AI sprite costumes.',
    color: '#6366F1',
    colorSecondary: '#4F46E5',
    colorTertiary: '#3730A3',
    blockCount: 9,
    categoryLabel: 'AI CDN',
  },
];

const numShadow = (val = 10) => ({
  shadow: {type: 'math_number', fields: {NUM: val}},
});

const textShadow = (val = 'Hello!') => ({
  shadow: {type: 'text', fields: {TEXT: val}},
});

const COLOR_OPTIONS: [string, string][] = [
  ['Cobalt Blue', '#2563EB'],
  ['Sky Blue', '#38BDF8'],
  ['Deep Navy', '#0F294D'],
  ['Ice White', '#EFF6FF'],
  ['Teal', '#0D9488'],
  ['Emerald', '#10B981'],
  ['Amber', '#F59E0B'],
  ['Coral Red', '#EF4444'],
];

/**
 * Complete Blockly JSON definitions for all core Scratch blocks, KudWasm blocks,
 * and all 8 addable/removable extension packs.
 */
export function getAllBlockDefinitions(): Record<string, unknown>[] {
  return [
    // ========================
    // 1. MOTION
    // ========================
    {
      type: 'motion_movesteps',
      message0: 'move %1 steps',
      args0: [{type: 'input_value', name: 'STEPS', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_turnright',
      message0: 'turn right ↻ %1 degrees',
      args0: [{type: 'input_value', name: 'DEGREES', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_turnleft',
      message0: 'turn left ↺ %1 degrees',
      args0: [{type: 'input_value', name: 'DEGREES', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_gotoxy',
      message0: 'go to x: %1 y: %2',
      args0: [
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_goto',
      message0: 'go to %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'TO',
          options: [
            ['random position', '_random_'],
            ['mouse-pointer', '_mouse_'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_glidesecstoxy',
      message0: 'glide %1 secs to x: %2 y: %3',
      args0: [
        {type: 'input_value', name: 'SECS', check: 'Number'},
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_pointindirection',
      message0: 'point in direction %1',
      args0: [{type: 'input_value', name: 'DIRECTION', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_pointtowards',
      message0: 'point towards %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'TOWARDS',
          options: [
            ['mouse-pointer', '_mouse_'],
            ['center (0,0)', '_center_'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_changexby',
      message0: 'change x by %1',
      args0: [{type: 'input_value', name: 'DX', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_setx',
      message0: 'set x to %1',
      args0: [{type: 'input_value', name: 'X', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_changeyby',
      message0: 'change y by %1',
      args0: [{type: 'input_value', name: 'DY', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_sety',
      message0: 'set y to %1',
      args0: [{type: 'input_value', name: 'Y', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_ifonedgebounce',
      message0: 'if on edge, bounce',
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_setrotationstyle',
      message0: 'set rotation style %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'STYLE',
          options: [
            ['left-right', 'left-right'],
            ["don't rotate", "don't rotate"],
            ['all around', 'all around'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'motion_blocks',
    },
    {
      type: 'motion_xposition',
      message0: 'x position',
      output: 'Number',
      style: 'motion_blocks',
    },
    {
      type: 'motion_yposition',
      message0: 'y position',
      output: 'Number',
      style: 'motion_blocks',
    },
    {
      type: 'motion_direction',
      message0: 'direction',
      output: 'Number',
      style: 'motion_blocks',
    },

    // ========================
    // 2. LOOKS
    // ========================
    {
      type: 'looks_sayforsecs',
      message0: 'say %1 for %2 seconds',
      args0: [
        {type: 'input_value', name: 'MESSAGE'},
        {type: 'input_value', name: 'SECS', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_say',
      message0: 'say %1',
      args0: [{type: 'input_value', name: 'MESSAGE'}],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_thinkforsecs',
      message0: 'think %1 for %2 seconds',
      args0: [
        {type: 'input_value', name: 'MESSAGE'},
        {type: 'input_value', name: 'SECS', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_think',
      message0: 'think %1',
      args0: [{type: 'input_value', name: 'MESSAGE'}],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_switchcostumeto',
      message0: 'switch costume to %1',
      args0: [{type: 'input_value', name: 'COSTUME'}],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_nextcostume',
      message0: 'next costume',
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_switchbackdropto',
      message0: 'switch backdrop to %1',
      args0: [{type: 'input_value', name: 'BACKDROP'}],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_nextbackdrop',
      message0: 'next backdrop',
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_changesizeby',
      message0: 'change size by %1',
      args0: [{type: 'input_value', name: 'CHANGE', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_setsizeto',
      message0: 'set size to %1 %%',
      args0: [{type: 'input_value', name: 'SIZE', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_changeeffectby',
      message0: 'change %1 effect by %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'EFFECT',
          options: [
            ['color', 'COLOR'],
            ['brightness', 'BRIGHTNESS'],
            ['ghost', 'GHOST'],
            ['pixelate', 'PIXELATE'],
          ],
        },
        {type: 'input_value', name: 'CHANGE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_seteffectto',
      message0: 'set %1 effect to %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'EFFECT',
          options: [
            ['color', 'COLOR'],
            ['brightness', 'BRIGHTNESS'],
            ['ghost', 'GHOST'],
            ['pixelate', 'PIXELATE'],
          ],
        },
        {type: 'input_value', name: 'VALUE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_cleargraphiceffects',
      message0: 'clear graphic effects',
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_show',
      message0: 'show',
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_hide',
      message0: 'hide',
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_gotofrontback',
      message0: 'go to %1 layer',
      args0: [
        {
          type: 'field_dropdown',
          name: 'FRONT_BACK',
          options: [
            ['front', 'front'],
            ['back', 'back'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'looks_blocks',
    },
    {
      type: 'looks_costumenumbername',
      message0: 'costume %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'NUMBER_NAME',
          options: [
            ['number', 'number'],
            ['name', 'name'],
          ],
        },
      ],
      output: 'Number',
      style: 'looks_blocks',
    },
    {
      type: 'looks_size',
      message0: 'size',
      output: 'Number',
      style: 'looks_blocks',
    },

    // ========================
    // 3. SOUND
    // ========================
    {
      type: 'sound_playuntildone',
      message0: 'play sound %1 until done',
      args0: [
        {
          type: 'field_dropdown',
          name: 'SOUND_MENU',
          options: [
            ['Bubble Pop', 'pop'],
            ['Pearl Chime', 'coin'],
            ['Beep Laser', 'laser'],
            ['Bounce Jump', 'jump'],
            ['Ocean Splash', 'splash'],
            ['Victory Fanfare', 'victory'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_play',
      message0: 'start sound %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'SOUND_MENU',
          options: [
            ['Bubble Pop', 'pop'],
            ['Pearl Chime', 'coin'],
            ['Beep Laser', 'laser'],
            ['Bounce Jump', 'jump'],
            ['Ocean Splash', 'splash'],
            ['Victory Fanfare', 'victory'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_stopallsounds',
      message0: 'stop all sounds',
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_playnote',
      message0: 'play note %1 for %2 beats',
      args0: [
        {type: 'input_value', name: 'NOTE', check: 'Number'},
        {type: 'input_value', name: 'BEATS', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_playdrum',
      message0: 'play drum %1 for %2 beats',
      args0: [
        {
          type: 'field_dropdown',
          name: 'DRUM',
          options: [
            ['Snare Drum', 'snare'],
            ['Bass Kick', 'kick'],
            ['Hi-Hat', 'hihat'],
            ['Clap', 'clap'],
          ],
        },
        {type: 'input_value', name: 'BEATS', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_changeeffectby',
      message0: 'change %1 sound effect by %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'EFFECT',
          options: [
            ['pitch', 'PITCH'],
            ['pan left/right', 'PAN'],
          ],
        },
        {type: 'input_value', name: 'VALUE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_seteffectto',
      message0: 'set %1 sound effect to %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'EFFECT',
          options: [
            ['pitch', 'PITCH'],
            ['pan left/right', 'PAN'],
          ],
        },
        {type: 'input_value', name: 'VALUE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_cleareffects',
      message0: 'clear sound effects',
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_changevolumeby',
      message0: 'change volume by %1',
      args0: [{type: 'input_value', name: 'VOLUME', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_setvolumeto',
      message0: 'set volume to %1 %%',
      args0: [{type: 'input_value', name: 'VOLUME', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'sound_blocks',
    },
    {
      type: 'sound_volume',
      message0: 'volume',
      output: 'Number',
      style: 'sound_blocks',
    },

    // ========================
    // 4. EVENTS
    // ========================
    {
      type: 'event_whenflagclicked',
      message0: 'when %1 blue flag clicked',
      args0: [
        {
          type: 'field_image',
          src:
            'data:image/svg+xml;utf8,' +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M5 3v18" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/><path d="M6 4l13 3.8-13 4.7z" fill="#2563EB" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round"/></svg>',
            ),
          width: 18,
          height: 18,
          alt: 'blue flag',
        },
      ],
      nextStatement: null,
      style: 'events_hat',
    },
    {
      type: 'event_whenkeypressed',
      message0: 'when %1 key pressed',
      args0: [
        {
          type: 'field_dropdown',
          name: 'KEY_OPTION',
          options: [
            ['space', 'space'],
            ['up arrow', 'up arrow'],
            ['down arrow', 'down arrow'],
            ['right arrow', 'right arrow'],
            ['left arrow', 'left arrow'],
            ['any', 'any'],
            ['w', 'w'],
            ['a', 'a'],
            ['s', 's'],
            ['d', 'd'],
          ],
        },
      ],
      nextStatement: null,
      style: 'events_hat',
    },
    {
      type: 'event_whenthisspriteclicked',
      message0: 'when this sprite clicked',
      nextStatement: null,
      style: 'events_hat',
    },
    {
      type: 'event_whenbackdropswitchesto',
      message0: 'when backdrop switches to %1',
      args0: [{type: 'field_input', name: 'BACKDROP', text: 'Mahigo Ocean'}],
      nextStatement: null,
      style: 'events_hat',
    },
    {
      type: 'event_whengreaterthan',
      message0: 'when %1 > %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'WHENGREATERTHANMENU',
          options: [
            ['timer', 'TIMER'],
            ['loudness', 'LOUDNESS'],
          ],
        },
        {type: 'input_value', name: 'VALUE', check: 'Number'},
      ],
      nextStatement: null,
      style: 'events_hat',
    },
    {
      type: 'event_whenbroadcastreceived',
      message0: 'when I receive %1',
      args0: [{type: 'field_input', name: 'BROADCAST_OPTION', text: 'message1'}],
      nextStatement: null,
      style: 'events_hat',
    },
    {
      type: 'event_broadcast',
      message0: 'broadcast %1',
      args0: [{type: 'input_value', name: 'BROADCAST_INPUT'}],
      previousStatement: null,
      nextStatement: null,
      style: 'events_blocks',
    },
    {
      type: 'event_broadcastandwait',
      message0: 'broadcast %1 and wait',
      args0: [{type: 'input_value', name: 'BROADCAST_INPUT'}],
      previousStatement: null,
      nextStatement: null,
      style: 'events_blocks',
    },

    // ========================
    // 5. CONTROL
    // ========================
    {
      type: 'control_wait',
      message0: 'wait %1 seconds',
      args0: [{type: 'input_value', name: 'DURATION', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_repeat',
      message0: 'repeat %1 %2 %3',
      args0: [
        {type: 'input_value', name: 'TIMES', check: 'Number'},
        {type: 'input_dummy'},
        {type: 'input_statement', name: 'SUBSTACK'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_forever',
      message0: 'forever %1 %2',
      args0: [
        {type: 'input_dummy'},
        {type: 'input_statement', name: 'SUBSTACK'},
      ],
      previousStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_if',
      message0: 'if %1 then %2 %3',
      args0: [
        {type: 'input_value', name: 'CONDITION', check: 'Boolean'},
        {type: 'input_dummy'},
        {type: 'input_statement', name: 'SUBSTACK'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_if_else',
      message0: 'if %1 then %2 %3 else %4 %5',
      args0: [
        {type: 'input_value', name: 'CONDITION', check: 'Boolean'},
        {type: 'input_dummy'},
        {type: 'input_statement', name: 'SUBSTACK'},
        {type: 'input_dummy'},
        {type: 'input_statement', name: 'SUBSTACK2'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_wait_until',
      message0: 'wait until %1',
      args0: [{type: 'input_value', name: 'CONDITION', check: 'Boolean'}],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_repeat_until',
      message0: 'repeat until %1 %2 %3',
      args0: [
        {type: 'input_value', name: 'CONDITION', check: 'Boolean'},
        {type: 'input_dummy'},
        {type: 'input_statement', name: 'SUBSTACK'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_stop',
      message0: 'stop %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'STOP_OPTION',
          options: [
            ['all', 'all'],
            ['this script', 'this script'],
            ['other scripts in sprite', 'other scripts in sprite'],
          ],
        },
      ],
      previousStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_start_as_clone',
      message0: 'when I start as a clone',
      nextStatement: null,
      style: 'control_hat',
    },
    {
      type: 'control_create_clone_of',
      message0: 'create clone of %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'CLONE_OPTION',
          options: [
            ['myself', '_myself_'],
            ['Star Pearl', 'Star Pearl'],
            ['Wave Jelly', 'Wave Jelly'],
            ['Azure Orb', 'Azure Orb'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
    },
    {
      type: 'control_delete_this_clone',
      message0: 'delete this clone',
      previousStatement: null,
      style: 'control_blocks',
    },

    // ========================
    // 6. SENSING
    // ========================
    {
      type: 'sensing_touchingobject',
      message0: 'touching %1 ?',
      args0: [
        {
          type: 'field_dropdown',
          name: 'TOUCHINGOBJECTMENU',
          options: [
            ['edge', '_edge_'],
            ['mouse-pointer', '_mouse_'],
            ['Star Pearl', 'Star Pearl'],
            ['Wave Jelly', 'Wave Jelly'],
            ['Mahigo Sub', 'Mahigo Sub'],
            ['Azure Orb', 'Azure Orb'],
          ],
        },
      ],
      output: 'Boolean',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_touchingcolor',
      message0: 'touching color %1 ?',
      args0: [{type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS}],
      output: 'Boolean',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_distanceto',
      message0: 'distance to %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'DISTANCETOMENU',
          options: [
            ['mouse-pointer', '_mouse_'],
            ['Star Pearl', 'Star Pearl'],
            ['Wave Jelly', 'Wave Jelly'],
            ['Mahigo Sub', 'Mahigo Sub'],
          ],
        },
      ],
      output: 'Number',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_askandwait',
      message0: 'ask %1 and wait',
      args0: [{type: 'input_value', name: 'QUESTION'}],
      previousStatement: null,
      nextStatement: null,
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_answer',
      message0: 'answer',
      output: 'String',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_keypressed',
      message0: 'key %1 pressed?',
      args0: [
        {
          type: 'field_dropdown',
          name: 'KEY_OPTION',
          options: [
            ['space', 'space'],
            ['up arrow', 'up arrow'],
            ['down arrow', 'down arrow'],
            ['right arrow', 'right arrow'],
            ['left arrow', 'left arrow'],
            ['any', 'any'],
            ['w', 'w'],
            ['a', 'a'],
            ['s', 's'],
            ['d', 'd'],
          ],
        },
      ],
      output: 'Boolean',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_mousedown',
      message0: 'mouse down?',
      output: 'Boolean',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_mousex',
      message0: 'mouse x',
      output: 'Number',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_mousey',
      message0: 'mouse y',
      output: 'Number',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_setdragmode',
      message0: 'set drag mode %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'DRAG_MODE',
          options: [
            ['draggable', 'draggable'],
            ['not draggable', 'not draggable'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_loudness',
      message0: 'loudness',
      output: 'Number',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_timer',
      message0: 'timer',
      output: 'Number',
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_resettimer',
      message0: 'reset timer',
      previousStatement: null,
      nextStatement: null,
      style: 'sensing_blocks',
    },
    {
      type: 'sensing_current',
      message0: 'current %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'CURRENTMENU',
          options: [
            ['year', 'YEAR'],
            ['month', 'MONTH'],
            ['date', 'DATE'],
            ['hour', 'HOUR'],
            ['minute', 'MINUTE'],
            ['second', 'SECOND'],
          ],
        },
      ],
      output: 'Number',
      style: 'sensing_blocks',
    },

    // ========================
    // 7. OPERATORS
    // ========================
    {
      type: 'operator_add',
      message0: '%1 + %2',
      args0: [
        {type: 'input_value', name: 'NUM1', check: 'Number'},
        {type: 'input_value', name: 'NUM2', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_subtract',
      message0: '%1 - %2',
      args0: [
        {type: 'input_value', name: 'NUM1', check: 'Number'},
        {type: 'input_value', name: 'NUM2', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_multiply',
      message0: '%1 * %2',
      args0: [
        {type: 'input_value', name: 'NUM1', check: 'Number'},
        {type: 'input_value', name: 'NUM2', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_divide',
      message0: '%1 / %2',
      args0: [
        {type: 'input_value', name: 'NUM1', check: 'Number'},
        {type: 'input_value', name: 'NUM2', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_random',
      message0: 'pick random %1 to %2',
      args0: [
        {type: 'input_value', name: 'FROM', check: 'Number'},
        {type: 'input_value', name: 'TO', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_gt',
      message0: '%1 > %2',
      args0: [
        {type: 'input_value', name: 'OPERAND1'},
        {type: 'input_value', name: 'OPERAND2'},
      ],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_lt',
      message0: '%1 < %2',
      args0: [
        {type: 'input_value', name: 'OPERAND1'},
        {type: 'input_value', name: 'OPERAND2'},
      ],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_equals',
      message0: '%1 = %2',
      args0: [
        {type: 'input_value', name: 'OPERAND1'},
        {type: 'input_value', name: 'OPERAND2'},
      ],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_and',
      message0: '%1 and %2',
      args0: [
        {type: 'input_value', name: 'OPERAND1', check: 'Boolean'},
        {type: 'input_value', name: 'OPERAND2', check: 'Boolean'},
      ],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_or',
      message0: '%1 or %2',
      args0: [
        {type: 'input_value', name: 'OPERAND1', check: 'Boolean'},
        {type: 'input_value', name: 'OPERAND2', check: 'Boolean'},
      ],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_not',
      message0: 'not %1',
      args0: [{type: 'input_value', name: 'OPERAND', check: 'Boolean'}],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_join',
      message0: 'join %1 %2',
      args0: [
        {type: 'input_value', name: 'STRING1'},
        {type: 'input_value', name: 'STRING2'},
      ],
      output: 'String',
      style: 'operators_blocks',
    },
    {
      type: 'operator_letter_of',
      message0: 'letter %1 of %2',
      args0: [
        {type: 'input_value', name: 'LETTER', check: 'Number'},
        {type: 'input_value', name: 'STRING'},
      ],
      output: 'String',
      style: 'operators_blocks',
    },
    {
      type: 'operator_length',
      message0: 'length of %1',
      args0: [{type: 'input_value', name: 'STRING'}],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_contains',
      message0: '%1 contains %2 ?',
      args0: [
        {type: 'input_value', name: 'STRING1'},
        {type: 'input_value', name: 'STRING2'},
      ],
      output: 'Boolean',
      style: 'operators_blocks',
    },
    {
      type: 'operator_mod',
      message0: '%1 mod %2',
      args0: [
        {type: 'input_value', name: 'NUM1', check: 'Number'},
        {type: 'input_value', name: 'NUM2', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_round',
      message0: 'round %1',
      args0: [{type: 'input_value', name: 'NUM', check: 'Number'}],
      output: 'Number',
      style: 'operators_blocks',
    },
    {
      type: 'operator_mathop',
      message0: '%1 of %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'OPERATOR',
          options: [
            ['abs', 'abs'],
            ['floor', 'floor'],
            ['ceiling', 'ceiling'],
            ['sqrt', 'sqrt'],
            ['sin', 'sin'],
            ['cos', 'cos'],
            ['tan', 'tan'],
          ],
        },
        {type: 'input_value', name: 'NUM', check: 'Number'},
      ],
      output: 'Number',
      style: 'operators_blocks',
    },

    // ========================
    // 8. VARIABLES
    // ========================
    {
      type: 'data_variable',
      message0: 'var %1',
      args0: [{type: 'field_input', name: 'VARIABLE', text: 'score'}],
      output: 'Number',
      style: 'variables_blocks',
    },
    {
      type: 'data_setvariableto',
      message0: 'set %1 to %2',
      args0: [
        {type: 'field_input', name: 'VARIABLE', text: 'score'},
        {type: 'input_value', name: 'VALUE'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'variables_blocks',
    },
    {
      type: 'data_changevariableby',
      message0: 'change %1 by %2',
      args0: [
        {type: 'field_input', name: 'VARIABLE', text: 'score'},
        {type: 'input_value', name: 'VALUE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'variables_blocks',
    },
    {
      type: 'data_showvariable',
      message0: 'show variable %1',
      args0: [{type: 'field_input', name: 'VARIABLE', text: 'score'}],
      previousStatement: null,
      nextStatement: null,
      style: 'variables_blocks',
    },
    {
      type: 'data_hidevariable',
      message0: 'hide variable %1',
      args0: [{type: 'field_input', name: 'VARIABLE', text: 'score'}],
      previousStatement: null,
      nextStatement: null,
      style: 'variables_blocks',
    },

    // ========================
    // 9. LISTS
    // ========================
    {
      type: 'data_listcontents',
      message0: 'list %1',
      args0: [{type: 'field_input', name: 'LIST', text: 'inventory'}],
      output: 'String',
      style: 'lists_blocks',
    },
    {
      type: 'data_addtolist',
      message0: 'add %1 to %2',
      args0: [
        {type: 'input_value', name: 'ITEM'},
        {type: 'field_input', name: 'LIST', text: 'inventory'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'lists_blocks',
    },
    {
      type: 'data_deleteoflist',
      message0: 'delete %1 of %2',
      args0: [
        {type: 'input_value', name: 'INDEX', check: 'Number'},
        {type: 'field_input', name: 'LIST', text: 'inventory'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'lists_blocks',
    },
    {
      type: 'data_deletealloflist',
      message0: 'delete all of %1',
      args0: [{type: 'field_input', name: 'LIST', text: 'inventory'}],
      previousStatement: null,
      nextStatement: null,
      style: 'lists_blocks',
    },
    {
      type: 'data_insertatlist',
      message0: 'insert %1 at %2 of %3',
      args0: [
        {type: 'input_value', name: 'ITEM'},
        {type: 'input_value', name: 'INDEX', check: 'Number'},
        {type: 'field_input', name: 'LIST', text: 'inventory'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'lists_blocks',
    },
    {
      type: 'data_replaceitemoflist',
      message0: 'replace item %1 of %2 with %3',
      args0: [
        {type: 'input_value', name: 'INDEX', check: 'Number'},
        {type: 'field_input', name: 'LIST', text: 'inventory'},
        {type: 'input_value', name: 'ITEM'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'lists_blocks',
    },
    {
      type: 'data_itemoflist',
      message0: 'item %1 of %2',
      args0: [
        {type: 'input_value', name: 'INDEX', check: 'Number'},
        {type: 'field_input', name: 'LIST', text: 'inventory'},
      ],
      output: 'String',
      style: 'lists_blocks',
    },
    {
      type: 'data_itemnumoflist',
      message0: 'item # of %1 in %2',
      args0: [
        {type: 'input_value', name: 'ITEM'},
        {type: 'field_input', name: 'LIST', text: 'inventory'},
      ],
      output: 'Number',
      style: 'lists_blocks',
    },
    {
      type: 'data_lengthoflist',
      message0: 'length of list %1',
      args0: [{type: 'field_input', name: 'LIST', text: 'inventory'}],
      output: 'Number',
      style: 'lists_blocks',
    },
    {
      type: 'data_listcontainsitem',
      message0: '%1 contains %2 ?',
      args0: [
        {type: 'field_input', name: 'LIST', text: 'inventory'},
        {type: 'input_value', name: 'ITEM'},
      ],
      output: 'Boolean',
      style: 'lists_blocks',
    },

    // ========================
    // 10. MY BLOCKS
    // ========================
    {
      type: 'procedures_definition',
      message0: 'define %1 (arg: %2)',
      args0: [
        {type: 'field_input', name: 'PROC_NAME', text: 'jumpAndSpin'},
        {type: 'field_input', name: 'ARG_NAME', text: 'power'},
      ],
      nextStatement: null,
      style: 'procedures_hat',
    },
    {
      type: 'procedures_call',
      message0: 'run block %1 with %2',
      args0: [
        {type: 'field_input', name: 'PROC_NAME', text: 'jumpAndSpin'},
        {type: 'input_value', name: 'ARG_VAL'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'procedures_blocks',
    },
    {
      type: 'procedures_arg',
      message0: 'block param %1',
      args0: [{type: 'field_input', name: 'ARG_NAME', text: 'power'}],
      output: 'Number',
      style: 'procedures_blocks',
    },
    {
      type: 'procedures_return',
      message0: 'return %1',
      args0: [{type: 'input_value', name: 'VALUE'}],
      previousStatement: null,
      style: 'procedures_blocks',
    },

    // ========================
    // 11. KUSUM DEBUG (KUDWASM)
    // ========================
    {
      type: 'kudwasm_init',
      message0: 'KudWasm init WebAssembly module',
      previousStatement: null,
      nextStatement: null,
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_log',
      message0: 'KudWasm debug log %1',
      args0: [{type: 'input_value', name: 'MSG'}],
      previousStatement: null,
      nextStatement: null,
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_assert',
      message0: 'KudWasm assert %1 msg %2',
      args0: [
        {type: 'input_value', name: 'COND', check: 'Boolean'},
        {type: 'input_value', name: 'MSG'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_breakpoint',
      message0: 'KudWasm breakpoint %1',
      args0: [{type: 'field_input', name: 'LABEL', text: 'check-1'}],
      previousStatement: null,
      nextStatement: null,
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_watch',
      message0: 'KudWasm watch variable %1',
      args0: [{type: 'field_input', name: 'VAR_NAME', text: 'score'}],
      previousStatement: null,
      nextStatement: null,
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_mem_write',
      message0: 'KudWasm write i32 at addr %1 value %2',
      args0: [
        {type: 'input_value', name: 'ADDR', check: 'Number'},
        {type: 'input_value', name: 'VAL', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_mem_read',
      message0: 'KudWasm read i32 at addr %1',
      args0: [{type: 'input_value', name: 'ADDR', check: 'Number'}],
      output: 'Number',
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_call',
      message0: 'KudWasm call %1 ( %2 , %3 )',
      args0: [
        {
          type: 'field_dropdown',
          name: 'FN',
          options: [
            ['add', 'add'],
            ['sub', 'sub'],
            ['mul', 'mul'],
            ['distSq', 'distSq'],
            ['fib', 'fib'],
          ],
        },
        {type: 'input_value', name: 'A', check: 'Number'},
        {type: 'input_value', name: 'B', check: 'Number'},
      ],
      output: 'Number',
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_benchmark',
      message0: 'KudWasm benchmark %1 iterations (ms)',
      args0: [{type: 'input_value', name: 'COUNT', check: 'Number'}],
      output: 'Number',
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_mem_size',
      message0: 'KudWasm linear memory bytes',
      output: 'Number',
      style: 'kudwasm_blocks',
    },
    {
      type: 'kudwasm_frame_ms',
      message0: 'KudWasm frame time ms',
      output: 'Number',
      style: 'kudwasm_blocks',
    },

    // ========================
    // EXT: PEN
    // ========================
    {
      type: 'pen_clear',
      message0: 'erase all pen',
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_stamp',
      message0: 'stamp sprite',
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_penDown',
      message0: 'pen down',
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_penUp',
      message0: 'pen up',
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_setPenColorToColor',
      message0: 'set pen color to %1',
      args0: [{type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS}],
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_changePenSizeBy',
      message0: 'change pen size by %1',
      args0: [{type: 'input_value', name: 'SIZE', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_setPenSizeTo',
      message0: 'set pen size to %1',
      args0: [{type: 'input_value', name: 'SIZE', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_drawCircle',
      message0: 'pen draw circle radius %1',
      args0: [{type: 'input_value', name: 'RADIUS', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },
    {
      type: 'pen_drawLine',
      message0: 'pen draw line x1: %1 y1: %2 to x2: %3 y2: %4',
      args0: [
        {type: 'input_value', name: 'X1', check: 'Number'},
        {type: 'input_value', name: 'Y1', check: 'Number'},
        {type: 'input_value', name: 'X2', check: 'Number'},
        {type: 'input_value', name: 'Y2', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'pen_blocks',
    },

    // ========================
    // EXT: NETWORK
    // ========================
    {
      type: 'network_connect',
      message0: 'network join room %1',
      args0: [{type: 'input_value', name: 'ROOM'}],
      previousStatement: null,
      nextStatement: null,
      style: 'network_blocks',
    },
    {
      type: 'network_send',
      message0: 'network send channel %1 data %2',
      args0: [
        {type: 'input_value', name: 'CHANNEL'},
        {type: 'input_value', name: 'DATA'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'network_blocks',
    },
    {
      type: 'network_when_received',
      message0: 'when network channel %1 received',
      args0: [{type: 'field_input', name: 'CHANNEL', text: 'chat'}],
      nextStatement: null,
      style: 'network_hat',
    },
    {
      type: 'network_last_message',
      message0: 'last network message',
      output: 'String',
      style: 'network_blocks',
    },
    {
      type: 'network_last_sender',
      message0: 'last network sender',
      output: 'String',
      style: 'network_blocks',
    },
    {
      type: 'network_set_cloud',
      message0: 'set cloud key %1 to %2',
      args0: [
        {type: 'input_value', name: 'KEY'},
        {type: 'input_value', name: 'VAL'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'network_blocks',
    },
    {
      type: 'network_get_cloud',
      message0: 'get cloud key %1',
      args0: [{type: 'input_value', name: 'KEY'}],
      output: 'String',
      style: 'network_blocks',
    },
    {
      type: 'network_is_online',
      message0: 'network connected?',
      output: 'Boolean',
      style: 'network_blocks',
    },
    {
      type: 'network_ping',
      message0: 'network ping ms',
      output: 'Number',
      style: 'network_blocks',
    },

    // ========================
    // EXT: CAMERA
    // ========================
    {
      type: 'camera_video_toggle',
      message0: 'turn webcam video %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'STATE',
          options: [
            ['on', 'on'],
            ['off', 'off'],
            ['on-flipped', 'on-flipped'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'camera_blocks',
    },
    {
      type: 'camera_transparency',
      message0: 'set video transparency to %1 %%',
      args0: [{type: 'input_value', name: 'VAL', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'camera_blocks',
    },
    {
      type: 'camera_pan',
      message0: 'camera pan to x: %1 y: %2',
      args0: [
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'camera_blocks',
    },
    {
      type: 'camera_zoom',
      message0: 'camera zoom to %1 %%',
      args0: [{type: 'input_value', name: 'ZOOM', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'camera_blocks',
    },
    {
      type: 'camera_follow',
      message0: 'camera follow sprite %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'TARGET',
          options: [
            ['none', 'none'],
            ['myself', '_myself_'],
            ['Mahigo Sub', 'Mahigo Sub'],
            ['Cobalt Bot', 'Cobalt Bot'],
            ['Azure Orb', 'Azure Orb'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'camera_blocks',
    },
    {
      type: 'camera_shake',
      message0: 'camera shake intensity %1',
      args0: [{type: 'input_value', name: 'INTENSITY', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'camera_blocks',
    },
    {
      type: 'camera_video_motion',
      message0: 'camera video motion',
      output: 'Number',
      style: 'camera_blocks',
    },
    {
      type: 'camera_x',
      message0: 'camera x',
      output: 'Number',
      style: 'camera_blocks',
    },
    {
      type: 'camera_y',
      message0: 'camera y',
      output: 'Number',
      style: 'camera_blocks',
    },

    // ========================
    // EXT: SPEECH RECOGNITION
    // ========================
    {
      type: 'speech_start',
      message0: 'start speech recognition',
      previousStatement: null,
      nextStatement: null,
      style: 'speech_blocks',
    },
    {
      type: 'speech_stop',
      message0: 'stop speech recognition',
      previousStatement: null,
      nextStatement: null,
      style: 'speech_blocks',
    },
    {
      type: 'speech_when_hear',
      message0: 'when I hear %1',
      args0: [{type: 'field_input', name: 'PHRASE', text: 'jump'}],
      nextStatement: null,
      style: 'speech_hat',
    },
    {
      type: 'speech_speak',
      message0: 'speak aloud %1',
      args0: [{type: 'input_value', name: 'TEXT'}],
      previousStatement: null,
      nextStatement: null,
      style: 'speech_blocks',
    },
    {
      type: 'speech_set_voice',
      message0: 'set voice pitch %1 rate %2',
      args0: [
        {type: 'input_value', name: 'PITCH', check: 'Number'},
        {type: 'input_value', name: 'RATE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'speech_blocks',
    },
    {
      type: 'speech_last_text',
      message0: 'last heard speech',
      output: 'String',
      style: 'speech_blocks',
    },
    {
      type: 'speech_is_listening',
      message0: 'speech listening?',
      output: 'Boolean',
      style: 'speech_blocks',
    },
    {
      type: 'speech_heard_phrase',
      message0: 'heard phrase %1 ?',
      args0: [{type: 'input_value', name: 'PHRASE'}],
      output: 'Boolean',
      style: 'speech_blocks',
    },

    // ========================
    // EXT: API & CUSTOM API
    // ========================
    {
      type: 'api_http_get',
      message0: 'API GET url %1',
      args0: [{type: 'input_value', name: 'URL'}],
      previousStatement: null,
      nextStatement: null,
      style: 'api_blocks',
    },
    {
      type: 'api_http_post',
      message0: 'API POST url %1 json %2',
      args0: [
        {type: 'input_value', name: 'URL'},
        {type: 'input_value', name: 'BODY'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'api_blocks',
    },
    {
      type: 'api_set_header',
      message0: 'API set header %1 : %2',
      args0: [
        {type: 'input_value', name: 'KEY'},
        {type: 'input_value', name: 'VAL'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'api_blocks',
    },
    {
      type: 'api_register_custom',
      message0: 'register custom API %1 method %2 url %3',
      args0: [
        {type: 'field_input', name: 'NAME', text: 'trivia'},
        {
          type: 'field_dropdown',
          name: 'METHOD',
          options: [
            ['GET', 'GET'],
            ['POST', 'POST'],
          ],
        },
        {type: 'input_value', name: 'URL'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'api_blocks',
    },
    {
      type: 'api_call_custom',
      message0: 'call custom API %1 body %2',
      args0: [
        {type: 'field_input', name: 'NAME', text: 'trivia'},
        {type: 'input_value', name: 'BODY'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'api_blocks',
    },
    {
      type: 'api_last_response',
      message0: 'last API response',
      output: 'String',
      style: 'api_blocks',
    },
    {
      type: 'api_last_status',
      message0: 'last API status code',
      output: 'Number',
      style: 'api_blocks',
    },
    {
      type: 'api_json_path',
      message0: 'JSON field %1 from %2',
      args0: [
        {type: 'input_value', name: 'PATH'},
        {type: 'input_value', name: 'JSON'},
      ],
      output: 'String',
      style: 'api_blocks',
    },
    {
      type: 'api_is_loading',
      message0: 'API request loading?',
      output: 'Boolean',
      style: 'api_blocks',
    },
    {
      type: 'api_clear_cache',
      message0: 'clear API response',
      previousStatement: null,
      nextStatement: null,
      style: 'api_blocks',
    },

    // ========================
    // EXT: TEXT ENGINE
    // ========================
    {
      type: 'text_engine_draw',
      message0: 'draw text %1 at x: %2 y: %3',
      args0: [
        {type: 'input_value', name: 'TEXT'},
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_typewriter',
      message0: 'typewriter %1 at x: %2 y: %3 speed %4 ms',
      args0: [
        {type: 'input_value', name: 'TEXT'},
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
        {type: 'input_value', name: 'SPEED', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_box',
      message0: 'draw text box %1 at x: %2 y: %3 width %4',
      args0: [
        {type: 'input_value', name: 'TEXT'},
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
        {type: 'input_value', name: 'WIDTH', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_set_font',
      message0: 'set text font %1 size %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'FONT',
          options: [
            ['Outfit', 'Outfit'],
            ['Plus Jakarta Sans', 'Plus Jakarta Sans'],
            ['JetBrains Mono', 'JetBrains Mono'],
            ['Georgia', 'Georgia'],
          ],
        },
        {type: 'input_value', name: 'SIZE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_set_color',
      message0: 'set text color %1',
      args0: [{type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS}],
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_set_align',
      message0: 'set text align %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'ALIGN',
          options: [
            ['left', 'left'],
            ['center', 'center'],
            ['right', 'right'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_measure',
      message0: 'measure width of %1',
      args0: [{type: 'input_value', name: 'TEXT'}],
      output: 'Number',
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_clear',
      message0: 'clear all engine text',
      previousStatement: null,
      nextStatement: null,
      style: 'text_engine_blocks',
    },
    {
      type: 'text_engine_count',
      message0: 'drawn text count',
      output: 'Number',
      style: 'text_engine_blocks',
    },

    // ========================
    // EXT: PHYSICS & GRAVITY
    // ========================
    {
      type: 'physics_enable_gravity',
      message0: 'set gravity %1',
      args0: [{type: 'input_value', name: 'G', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'physics_blocks',
    },
    {
      type: 'physics_set_velocity',
      message0: 'set velocity vx: %1 vy: %2',
      args0: [
        {type: 'input_value', name: 'VX', check: 'Number'},
        {type: 'input_value', name: 'VY', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'physics_blocks',
    },
    {
      type: 'physics_impulse',
      message0: 'apply impulse ix: %1 iy: %2',
      args0: [
        {type: 'input_value', name: 'IX', check: 'Number'},
        {type: 'input_value', name: 'IY', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'physics_blocks',
    },
    {
      type: 'physics_step_bounce',
      message0: 'step physics & bounce restitution %1',
      args0: [{type: 'input_value', name: 'REST', check: 'Number'}],
      previousStatement: null,
      nextStatement: null,
      style: 'physics_blocks',
    },
    {
      type: 'physics_vx',
      message0: 'velocity x',
      output: 'Number',
      style: 'physics_blocks',
    },
    {
      type: 'physics_vy',
      message0: 'velocity y',
      output: 'Number',
      style: 'physics_blocks',
    },
    {
      type: 'physics_on_floor',
      message0: 'touching stage floor?',
      output: 'Boolean',
      style: 'physics_blocks',
    },

    // ========================
    // EXT: PARTICLE FX
    // ========================
    {
      type: 'particles_burst',
      message0: 'spawn %1 particles color %2',
      args0: [
        {type: 'input_value', name: 'COUNT', check: 'Number'},
        {type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'particles_blocks',
    },
    {
      type: 'particles_trail',
      message0: 'spawn trail particle color %1',
      args0: [{type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS}],
      previousStatement: null,
      nextStatement: null,
      style: 'particles_blocks',
    },
    {
      type: 'particles_popup',
      message0: 'spawn floating text %1 color %2',
      args0: [
        {type: 'input_value', name: 'TEXT'},
        {type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'particles_blocks',
    },
    {
      type: 'particles_clear',
      message0: 'clear all particles',
      previousStatement: null,
      nextStatement: null,
      style: 'particles_blocks',
    },
    {
      type: 'particles_count',
      message0: 'active particle count',
      output: 'Number',
      style: 'particles_blocks',
    },

    // ========================
    // EXT: TTS (Google Translate, Web Speech API, Bing TTS)
    // ========================
    {
      type: 'tts_speak',
      message0: 'TTS %1 speak %2',
      args0: [
        {
          type: 'field_dropdown',
          name: 'ENGINE',
          options: [
            ['Google Translate API', 'google'],
            ['Web Speech API', 'webspeech'],
            ['Bing TTS API', 'bing'],
          ],
        },
        {type: 'input_value', name: 'TEXT'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'tts_blocks',
    },
    {
      type: 'tts_set_engine',
      message0: 'set TTS engine %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'ENGINE',
          options: [
            ['Google Translate API', 'google'],
            ['Web Speech API', 'webspeech'],
            ['Bing TTS API', 'bing'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'tts_blocks',
    },
    {
      type: 'tts_set_language',
      message0: 'set TTS language %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'LANG',
          options: [
            ['English (en)', 'en'],
            ['Spanish (es)', 'es'],
            ['French (fr)', 'fr'],
            ['German (de)', 'de'],
            ['Hindi (hi)', 'hi'],
            ['Japanese (ja)', 'ja'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'tts_blocks',
    },
    {
      type: 'tts_set_voice_style',
      message0: 'set TTS voice pitch %1 speed %2',
      args0: [
        {type: 'input_value', name: 'PITCH', check: 'Number'},
        {type: 'input_value', name: 'RATE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'tts_blocks',
    },
    {
      type: 'tts_stop',
      message0: 'stop TTS speaking',
      previousStatement: null,
      nextStatement: null,
      style: 'tts_blocks',
    },
    {
      type: 'tts_last_spoken',
      message0: 'last TTS spoken text',
      output: 'String',
      style: 'tts_blocks',
    },
    {
      type: 'tts_active_engine',
      message0: 'current TTS engine',
      output: 'String',
      style: 'tts_blocks',
    },
    {
      type: 'tts_is_speaking',
      message0: 'TTS speaking?',
      output: 'Boolean',
      style: 'tts_blocks',
    },

    // ========================
    // EXT: 3D WORLD (Easy Plain-English 3D for Kids)
    // ========================
    {
      type: 'simple3d_turn_on',
      message0: 'turn on 3D world',
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_turn_off',
      message0: 'turn off 3D world',
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_add_thing',
      message0: 'put a 3D %1 named %2 at left-right %3 up-down %4 near-far %5',
      args0: [
        {
          type: 'field_dropdown',
          name: 'SHAPE',
          options: [
            ['box', 'box'],
            ['ball', 'ball'],
            ['cone', 'cone'],
            ['pyramid', 'pyramid'],
            ['donut', 'donut'],
            ['house', 'house'],
            ['tree', 'tree'],
          ],
        },
        {type: 'input_value', name: 'NAME'},
        {type: 'input_value', name: 'X', check: 'Number'},
        {type: 'input_value', name: 'Y', check: 'Number'},
        {type: 'input_value', name: 'Z', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_move_thing',
      message0: 'move 3D %1 left-right %2 up-down %3 near-far %4',
      args0: [
        {type: 'input_value', name: 'NAME'},
        {type: 'input_value', name: 'DX', check: 'Number'},
        {type: 'input_value', name: 'DY', check: 'Number'},
        {type: 'input_value', name: 'DZ', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_spin_thing',
      message0: 'spin 3D %1 by %2',
      args0: [
        {type: 'input_value', name: 'NAME'},
        {type: 'input_value', name: 'ANGLE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_paint_thing',
      message0: 'paint 3D %1 color %2',
      args0: [
        {type: 'input_value', name: 'NAME'},
        {type: 'field_dropdown', name: 'COLOR', options: COLOR_OPTIONS},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_size_thing',
      message0: 'make 3D %1 size %2 %%',
      args0: [
        {type: 'input_value', name: 'NAME'},
        {type: 'input_value', name: 'SIZE', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_camera_look',
      message0: 'look at 3D from far %1 up %2 turn %3',
      args0: [
        {type: 'input_value', name: 'FAR', check: 'Number'},
        {type: 'input_value', name: 'UP', check: 'Number'},
        {type: 'input_value', name: 'TURN', check: 'Number'},
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_clear',
      message0: 'clear all 3D things',
      previousStatement: null,
      nextStatement: null,
      style: 'simple3d_blocks',
    },
    {
      type: 'simple3d_count',
      message0: 'how many 3D things',
      output: 'Number',
      style: 'simple3d_blocks',
    },

    // ========================
    // EXT: AI CDN (Puter.js & Pollinations.ai Zero-API-Key)
    // ========================
    {
      type: 'ai_ask',
      message0: 'AI ask %1 using %2',
      args0: [
        {type: 'input_value', name: 'PROMPT'},
        {
          type: 'field_dropdown',
          name: 'PROVIDER',
          options: [
            ['Pollinations AI CDN', 'pollinations'],
            ['Puter.js CDN', 'puter'],
            ['Auto CDN', 'mahigo_cloud'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'ai_blocks',
    },
    {
      type: 'ai_say',
      message0: 'AI say reply to %1',
      args0: [{type: 'input_value', name: 'PROMPT'}],
      previousStatement: null,
      nextStatement: null,
      style: 'ai_blocks',
    },
    {
      type: 'ai_character_dialogue',
      message0: 'AI character %1 say %2 mood %3',
      args0: [
        {type: 'input_value', name: 'CHARACTER'},
        {type: 'input_value', name: 'PROMPT'},
        {
          type: 'field_dropdown',
          name: 'MOOD',
          options: [
            ['happy & adventurous', 'happy'],
            ['heroic & brave', 'heroic'],
            ['mysterious & wise', 'mysterious'],
            ['funny & silly', 'funny'],
            ['dramatic villain', 'dramatic'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'ai_blocks',
    },
    {
      type: 'ai_generate_costume',
      message0: 'AI paint costume from %1 style %2',
      args0: [
        {type: 'input_value', name: 'PROMPT'},
        {
          type: 'field_dropdown',
          name: 'STYLE',
          options: [
            ['pixel-art', 'pixel-art'],
            ['cartoon', 'cartoon'],
            ['vector mascot', 'vector'],
            ['fantasy RPG', 'fantasy'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'ai_blocks',
    },
    {
      type: 'ai_classify',
      message0: 'AI sentiment of %1',
      args0: [{type: 'input_value', name: 'TEXT'}],
      output: 'String',
      style: 'ai_blocks',
    },
    {
      type: 'ai_choose',
      message0: 'AI pick between %1 and %2 for context %3',
      args0: [
        {type: 'input_value', name: 'CHOICE_A'},
        {type: 'input_value', name: 'CHOICE_B'},
        {type: 'input_value', name: 'CONTEXT'},
      ],
      output: 'String',
      style: 'ai_blocks',
    },
    {
      type: 'ai_set_provider',
      message0: 'set AI CDN provider to %1',
      args0: [
        {
          type: 'field_dropdown',
          name: 'PROVIDER',
          options: [
            ['Pollinations AI CDN (Open Zero-Key)', 'pollinations'],
            ['Puter.js CDN (Client-Side Cloud)', 'puter'],
            ['Mahigo Cloud (Auto Coordinator)', 'mahigo_cloud'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'ai_blocks',
    },
    {
      type: 'ai_last_response',
      message0: 'AI last response',
      output: 'String',
      style: 'ai_blocks',
    },
    {
      type: 'ai_is_busy',
      message0: 'AI is thinking?',
      output: 'Boolean',
      style: 'ai_blocks',
    },
  ];
}

export const CORE_CATEGORIES: CategoryMeta[] = [
  {
    id: 'motion',
    name: 'Motion',
    color: '#2563EB',
    isExtension: false,
    blocks: [
      {type: 'motion_movesteps', inputs: {STEPS: numShadow(10)}},
      {type: 'motion_turnright', inputs: {DEGREES: numShadow(15)}},
      {type: 'motion_turnleft', inputs: {DEGREES: numShadow(15)}},
      {type: 'motion_gotoxy', inputs: {X: numShadow(0), Y: numShadow(0)}},
      {type: 'motion_goto'},
      {type: 'motion_glidesecstoxy', inputs: {SECS: numShadow(1), X: numShadow(0), Y: numShadow(0)}},
      {type: 'motion_pointindirection', inputs: {DIRECTION: numShadow(90)}},
      {type: 'motion_pointtowards'},
      {type: 'motion_changexby', inputs: {DX: numShadow(10)}},
      {type: 'motion_setx', inputs: {X: numShadow(0)}},
      {type: 'motion_changeyby', inputs: {DY: numShadow(10)}},
      {type: 'motion_sety', inputs: {Y: numShadow(0)}},
      {type: 'motion_ifonedgebounce'},
      {type: 'motion_setrotationstyle'},
      {type: 'motion_xposition'},
      {type: 'motion_yposition'},
      {type: 'motion_direction'},
    ],
  },
  {
    id: 'looks',
    name: 'Looks',
    color: '#4F46E5',
    isExtension: false,
    blocks: [
      {type: 'looks_sayforsecs', inputs: {MESSAGE: textShadow('Hello!'), SECS: numShadow(2)}},
      {type: 'looks_say', inputs: {MESSAGE: textShadow('Hello!')}},
      {type: 'looks_thinkforsecs', inputs: {MESSAGE: textShadow('Hmm...'), SECS: numShadow(2)}},
      {type: 'looks_think', inputs: {MESSAGE: textShadow('Hmm...')}},
      {type: 'looks_switchcostumeto', inputs: {COSTUME: numShadow(1)}},
      {type: 'looks_nextcostume'},
      {type: 'looks_switchbackdropto', inputs: {BACKDROP: textShadow('Mahigo Ocean')}},
      {type: 'looks_nextbackdrop'},
      {type: 'looks_changesizeby', inputs: {CHANGE: numShadow(10)}},
      {type: 'looks_setsizeto', inputs: {SIZE: numShadow(100)}},
      {type: 'looks_changeeffectby', inputs: {CHANGE: numShadow(25)}},
      {type: 'looks_seteffectto', inputs: {VALUE: numShadow(0)}},
      {type: 'looks_cleargraphiceffects'},
      {type: 'looks_show'},
      {type: 'looks_hide'},
      {type: 'looks_gotofrontback'},
      {type: 'looks_costumenumbername'},
      {type: 'looks_size'},
    ],
  },
  {
    id: 'sound',
    name: 'Sound',
    color: '#7C3AED',
    isExtension: false,
    blocks: [
      {type: 'sound_playuntildone'},
      {type: 'sound_play'},
      {type: 'sound_stopallsounds'},
      {type: 'sound_playnote', inputs: {NOTE: numShadow(60), BEATS: numShadow(0.5)}},
      {type: 'sound_playdrum', inputs: {BEATS: numShadow(0.25)}},
      {type: 'sound_changeeffectby', inputs: {VALUE: numShadow(10)}},
      {type: 'sound_seteffectto', inputs: {VALUE: numShadow(0)}},
      {type: 'sound_cleareffects'},
      {type: 'sound_changevolumeby', inputs: {VOLUME: numShadow(-10)}},
      {type: 'sound_setvolumeto', inputs: {VOLUME: numShadow(100)}},
      {type: 'sound_volume'},
    ],
  },
  {
    id: 'events',
    name: 'Events',
    color: '#D97706',
    isExtension: false,
    blocks: [
      {type: 'event_whenflagclicked'},
      {type: 'event_whenkeypressed'},
      {type: 'event_whenthisspriteclicked'},
      {type: 'event_whenbackdropswitchesto'},
      {type: 'event_whengreaterthan', inputs: {VALUE: numShadow(10)}},
      {type: 'event_whenbroadcastreceived'},
      {type: 'event_broadcast', inputs: {BROADCAST_INPUT: textShadow('message1')}},
      {type: 'event_broadcastandwait', inputs: {BROADCAST_INPUT: textShadow('message1')}},
    ],
  },
  {
    id: 'control',
    name: 'Control',
    color: '#EA580C',
    isExtension: false,
    blocks: [
      {type: 'control_wait', inputs: {DURATION: numShadow(1)}},
      {type: 'control_repeat', inputs: {TIMES: numShadow(10)}},
      {type: 'control_forever'},
      {type: 'control_if'},
      {type: 'control_if_else'},
      {type: 'control_wait_until'},
      {type: 'control_repeat_until'},
      {type: 'control_stop'},
      {type: 'control_start_as_clone'},
      {type: 'control_create_clone_of'},
      {type: 'control_delete_this_clone'},
    ],
  },
  {
    id: 'sensing',
    name: 'Sensing',
    color: '#0284C7',
    isExtension: false,
    blocks: [
      {type: 'sensing_touchingobject'},
      {type: 'sensing_touchingcolor'},
      {type: 'sensing_distanceto'},
      {type: 'sensing_askandwait', inputs: {QUESTION: textShadow('What is your name?')}},
      {type: 'sensing_answer'},
      {type: 'sensing_keypressed'},
      {type: 'sensing_mousedown'},
      {type: 'sensing_mousex'},
      {type: 'sensing_mousey'},
      {type: 'sensing_setdragmode'},
      {type: 'sensing_loudness'},
      {type: 'sensing_timer'},
      {type: 'sensing_resettimer'},
      {type: 'sensing_current'},
    ],
  },
  {
    id: 'operators',
    name: 'Operators',
    color: '#059669',
    isExtension: false,
    blocks: [
      {type: 'operator_add', inputs: {NUM1: numShadow(1), NUM2: numShadow(2)}},
      {type: 'operator_subtract', inputs: {NUM1: numShadow(10), NUM2: numShadow(3)}},
      {type: 'operator_multiply', inputs: {NUM1: numShadow(4), NUM2: numShadow(5)}},
      {type: 'operator_divide', inputs: {NUM1: numShadow(20), NUM2: numShadow(4)}},
      {type: 'operator_random', inputs: {FROM: numShadow(1), TO: numShadow(10)}},
      {type: 'operator_gt', inputs: {OPERAND1: numShadow(10), OPERAND2: numShadow(50)}},
      {type: 'operator_lt', inputs: {OPERAND1: numShadow(10), OPERAND2: numShadow(50)}},
      {type: 'operator_equals', inputs: {OPERAND1: numShadow(50), OPERAND2: numShadow(50)}},
      {type: 'operator_and'},
      {type: 'operator_or'},
      {type: 'operator_not'},
      {type: 'operator_join', inputs: {STRING1: textShadow('Mahigo '), STRING2: textShadow('Game')}},
      {type: 'operator_letter_of', inputs: {LETTER: numShadow(1), STRING: textShadow('Mahigo')}},
      {type: 'operator_length', inputs: {STRING: textShadow('Mahigo')}},
      {type: 'operator_contains', inputs: {STRING1: textShadow('Mahigo'), STRING2: textShadow('hi')}},
      {type: 'operator_mod', inputs: {NUM1: numShadow(10), NUM2: numShadow(3)}},
      {type: 'operator_round', inputs: {NUM: numShadow(3.6)}},
      {type: 'operator_mathop', inputs: {NUM: numShadow(16)}},
    ],
  },
  {
    id: 'variables',
    name: 'Variables',
    color: '#DC2626',
    isExtension: false,
    blocks: [
      {type: 'data_variable'},
      {type: 'data_setvariableto', inputs: {VALUE: numShadow(0)}},
      {type: 'data_changevariableby', inputs: {VALUE: numShadow(1)}},
      {type: 'data_showvariable'},
      {type: 'data_hidevariable'},
    ],
  },
  {
    id: 'lists',
    name: 'Lists',
    color: '#E11D48',
    isExtension: false,
    blocks: [
      {type: 'data_listcontents'},
      {type: 'data_addtolist', inputs: {ITEM: textShadow('pearl')}},
      {type: 'data_deleteoflist', inputs: {INDEX: numShadow(1)}},
      {type: 'data_deletealloflist'},
      {type: 'data_insertatlist', inputs: {ITEM: textShadow('pearl'), INDEX: numShadow(1)}},
      {type: 'data_replaceitemoflist', inputs: {INDEX: numShadow(1), ITEM: textShadow('gem')}},
      {type: 'data_itemoflist', inputs: {INDEX: numShadow(1)}},
      {type: 'data_itemnumoflist', inputs: {ITEM: textShadow('pearl')}},
      {type: 'data_lengthoflist'},
      {type: 'data_listcontainsitem', inputs: {ITEM: textShadow('pearl')}},
    ],
  },
  {
    id: 'my_blocks',
    name: 'My Blocks',
    color: '#DB2777',
    isExtension: false,
    blocks: [
      {type: 'procedures_definition'},
      {type: 'procedures_call', inputs: {ARG_VAL: numShadow(15)}},
      {type: 'procedures_arg'},
      {type: 'procedures_return', inputs: {VALUE: numShadow(0)}},
    ],
  },
  {
    id: 'kudwasm',
    name: 'Kusum Debug',
    color: '#1E3A8A',
    isExtension: false,
    blocks: [
      {type: 'kudwasm_init'},
      {type: 'kudwasm_log', inputs: {MSG: textShadow('Frame check OK')}},
      {type: 'kudwasm_assert', inputs: {MSG: textShadow('Expected valid bounds')}},
      {type: 'kudwasm_breakpoint'},
      {type: 'kudwasm_watch'},
      {type: 'kudwasm_mem_write', inputs: {ADDR: numShadow(0), VAL: numShadow(42)}},
      {type: 'kudwasm_mem_read', inputs: {ADDR: numShadow(0)}},
      {type: 'kudwasm_call', inputs: {A: numShadow(12), B: numShadow(8)}},
      {type: 'kudwasm_benchmark', inputs: {COUNT: numShadow(5000)}},
      {type: 'kudwasm_mem_size'},
      {type: 'kudwasm_frame_ms'},
    ],
  },
];

export const EXTENSION_CATEGORIES: Record<ExtensionId, CategoryMeta> = {
  pen: {
    id: 'ext_pen',
    name: 'Pen',
    color: '#0D9488',
    isExtension: true,
    extensionId: 'pen',
    blocks: [
      {type: 'pen_clear'},
      {type: 'pen_stamp'},
      {type: 'pen_penDown'},
      {type: 'pen_penUp'},
      {type: 'pen_setPenColorToColor'},
      {type: 'pen_changePenSizeBy', inputs: {SIZE: numShadow(2)}},
      {type: 'pen_setPenSizeTo', inputs: {SIZE: numShadow(4)}},
      {type: 'pen_drawCircle', inputs: {RADIUS: numShadow(28)}},
      {type: 'pen_drawLine', inputs: {X1: numShadow(-60), Y1: numShadow(0), X2: numShadow(60), Y2: numShadow(40)}},
    ],
  },
  network: {
    id: 'ext_network',
    name: 'Network',
    color: '#0369A1',
    isExtension: true,
    extensionId: 'network',
    blocks: [
      {type: 'network_connect', inputs: {ROOM: textShadow('mahigo-lobby')}},
      {type: 'network_send', inputs: {CHANNEL: textShadow('chat'), DATA: textShadow('Ready!')}},
      {type: 'network_when_received'},
      {type: 'network_last_message'},
      {type: 'network_last_sender'},
      {type: 'network_set_cloud', inputs: {KEY: textShadow('highScore'), VAL: numShadow(100)}},
      {type: 'network_get_cloud', inputs: {KEY: textShadow('highScore')}},
      {type: 'network_is_online'},
      {type: 'network_ping'},
    ],
  },
  camera: {
    id: 'ext_camera',
    name: 'Camera',
    color: '#0891B2',
    isExtension: true,
    extensionId: 'camera',
    blocks: [
      {type: 'camera_video_toggle'},
      {type: 'camera_transparency', inputs: {VAL: numShadow(40)}},
      {type: 'camera_pan', inputs: {X: numShadow(0), Y: numShadow(0)}},
      {type: 'camera_zoom', inputs: {ZOOM: numShadow(120)}},
      {type: 'camera_follow'},
      {type: 'camera_shake', inputs: {INTENSITY: numShadow(8)}},
      {type: 'camera_video_motion'},
      {type: 'camera_x'},
      {type: 'camera_y'},
    ],
  },
  speech: {
    id: 'ext_speech',
    name: 'Speech',
    color: '#1D4ED8',
    isExtension: true,
    extensionId: 'speech',
    blocks: [
      {type: 'speech_start'},
      {type: 'speech_stop'},
      {type: 'speech_when_hear'},
      {type: 'speech_speak', inputs: {TEXT: textShadow('Welcome to Mahigo Gamulars!')}},
      {type: 'speech_set_voice', inputs: {PITCH: numShadow(1.1), RATE: numShadow(1)}},
      {type: 'speech_last_text'},
      {type: 'speech_is_listening'},
      {type: 'speech_heard_phrase', inputs: {PHRASE: textShadow('jump')}},
    ],
  },
  api: {
    id: 'ext_api',
    name: 'API Blocks',
    color: '#0F766E',
    isExtension: true,
    extensionId: 'api',
    blocks: [
      {type: 'api_http_get', inputs: {URL: textShadow('/api/mahigo/trivia')}},
      {type: 'api_http_post', inputs: {URL: textShadow('/api/mahigo/echo'), BODY: textShadow('{"hello":"world"}')}},
      {type: 'api_set_header', inputs: {KEY: textShadow('X-Game-Client'), VAL: textShadow('Mahigo')}},
      {type: 'api_register_custom', inputs: {URL: textShadow('/api/mahigo/trivia')}},
      {type: 'api_call_custom', inputs: {BODY: textShadow('{}')}},
      {type: 'api_last_response'},
      {type: 'api_last_status'},
      {type: 'api_json_path', inputs: {PATH: textShadow('question'), JSON: textShadow('{"question":"Ready?"}')}},
      {type: 'api_is_loading'},
      {type: 'api_clear_cache'},
    ],
  },
  text_engine: {
    id: 'ext_text_engine',
    name: 'Text Engine',
    color: '#2563EB',
    isExtension: true,
    extensionId: 'text_engine',
    blocks: [
      {type: 'text_engine_draw', inputs: {TEXT: textShadow('MAHIGO GLORY'), X: numShadow(0), Y: numShadow(140)}},
      {type: 'text_engine_typewriter', inputs: {TEXT: textShadow('Dive for Star Pearls!'), X: numShadow(0), Y: numShadow(110), SPEED: numShadow(35)}},
      {type: 'text_engine_box', inputs: {TEXT: textShadow('Press Arrow keys to steer.'), X: numShadow(0), Y: numShadow(-120), WIDTH: numShadow(320)}},
      {type: 'text_engine_set_font', inputs: {SIZE: numShadow(20)}},
      {type: 'text_engine_set_color'},
      {type: 'text_engine_set_align'},
      {type: 'text_engine_measure', inputs: {TEXT: textShadow('Hello')}},
      {type: 'text_engine_clear'},
      {type: 'text_engine_count'},
    ],
  },
  physics: {
    id: 'ext_physics',
    name: 'Physics',
    color: '#1E40AF',
    isExtension: true,
    extensionId: 'physics',
    blocks: [
      {type: 'physics_enable_gravity', inputs: {G: numShadow(0.65)}},
      {type: 'physics_set_velocity', inputs: {VX: numShadow(4), VY: numShadow(10)}},
      {type: 'physics_impulse', inputs: {IX: numShadow(0), IY: numShadow(12)}},
      {type: 'physics_step_bounce', inputs: {REST: numShadow(0.82)}},
      {type: 'physics_vx'},
      {type: 'physics_vy'},
      {type: 'physics_on_floor'},
    ],
  },
  particles: {
    id: 'ext_particles',
    name: 'Particles',
    color: '#0284C7',
    isExtension: true,
    extensionId: 'particles',
    blocks: [
      {type: 'particles_burst', inputs: {COUNT: numShadow(16)}},
      {type: 'particles_trail'},
      {type: 'particles_popup', inputs: {TEXT: textShadow('+10')}},
      {type: 'particles_clear'},
      {type: 'particles_count'},
    ],
  },
  tts: {
    id: 'ext_tts',
    name: 'TTS',
    color: '#0369A1',
    isExtension: true,
    extensionId: 'tts',
    blocks: [
      {type: 'tts_speak', inputs: {TEXT: textShadow('Hello from Mahigo!')}},
      {type: 'tts_set_engine'},
      {type: 'tts_set_language'},
      {type: 'tts_set_voice_style', inputs: {PITCH: numShadow(1), RATE: numShadow(1)}},
      {type: 'tts_stop'},
      {type: 'tts_last_spoken'},
      {type: 'tts_active_engine'},
      {type: 'tts_is_speaking'},
    ],
  },
  simple3d: {
    id: 'ext_simple3d',
    name: '3D World',
    color: '#0EA5E9',
    isExtension: true,
    extensionId: 'simple3d',
    blocks: [
      {type: 'simple3d_turn_on'},
      {type: 'simple3d_add_thing', inputs: {NAME: textShadow('box1'), X: numShadow(0), Y: numShadow(0), Z: numShadow(0)}},
      {type: 'simple3d_move_thing', inputs: {NAME: textShadow('box1'), DX: numShadow(10), DY: numShadow(0), DZ: numShadow(0)}},
      {type: 'simple3d_spin_thing', inputs: {NAME: textShadow('box1'), ANGLE: numShadow(15)}},
      {type: 'simple3d_paint_thing', inputs: {NAME: textShadow('box1')}},
      {type: 'simple3d_size_thing', inputs: {NAME: textShadow('box1'), SIZE: numShadow(120)}},
      {type: 'simple3d_camera_look', inputs: {FAR: numShadow(240), UP: numShadow(60), TURN: numShadow(30)}},
      {type: 'simple3d_clear'},
      {type: 'simple3d_turn_off'},
      {type: 'simple3d_count'},
    ],
  },
  ai: {
    id: 'ext_ai',
    name: 'AI CDN',
    color: '#6366F1',
    isExtension: true,
    extensionId: 'ai',
    blocks: [
      {type: 'ai_ask', inputs: {PROMPT: textShadow('What is a cool submarine upgrade?')}},
      {type: 'ai_say', inputs: {PROMPT: textShadow('Hello from Mahigo AI!')}},
      {type: 'ai_character_dialogue', inputs: {CHARACTER: textShadow('Captain Mahigo'), PROMPT: textShadow('We found a sunken treasure!')}},
      {type: 'ai_generate_costume', inputs: {PROMPT: textShadow('glowing ocean crystal')}},
      {type: 'ai_classify', inputs: {TEXT: textShadow('I love exploring the deep sea!')}},
      {type: 'ai_choose', inputs: {CHOICE_A: textShadow('Attack monster'), CHOICE_B: textShadow('Swim stealthily'), CONTEXT: textShadow('low energy')}},
      {type: 'ai_set_provider'},
      {type: 'ai_last_response'},
      {type: 'ai_is_busy'},
    ],
  },
};

export function getVisibleCategories(activeExtensions: ExtensionId[]): CategoryMeta[] {
  const exts = activeExtensions
    .map((id) => EXTENSION_CATEGORIES[id])
    .filter((cat): cat is CategoryMeta => Boolean(cat));
  return [...CORE_CATEGORIES, ...exts];
}

export function buildFlyoutContents(
  category: CategoryMeta,
  variableNames: string[],
  listNames: string[],
  customProcedureNames: string[],
): Record<string, unknown>[] {
  return category.blocks.map((item) => {
    const entry: Record<string, unknown> = {
      kind: 'block',
      type: item.type,
    };
    const fields: Record<string, unknown> = {...(item.fields ?? {})};

    if (category.id === 'variables' && variableNames.length > 0 && item.type.startsWith('data_')) {
      fields['VARIABLE'] = variableNames[0];
    }
    if (category.id === 'lists' && listNames.length > 0 && item.type.startsWith('data_')) {
      fields['LIST'] = listNames[0];
    }
    if (category.id === 'my_blocks' && customProcedureNames.length > 0 && (item.type === 'procedures_definition' || item.type === 'procedures_call')) {
      fields['PROC_NAME'] = customProcedureNames[0];
    }

    if (Object.keys(fields).length > 0) {
      entry['fields'] = fields;
    }
    if (item.inputs) {
      entry['inputs'] = item.inputs;
    }
    return entry;
  });
}

export interface BlocklyBlockStyleConfig {
  colourPrimary: string;
  colourSecondary: string;
  colourTertiary: string;
  hat?: string;
}

export interface BlocklyThemeConfig {
  name: string;
  blockStyles: Record<string, BlocklyBlockStyleConfig>;
  componentStyles: {
    workspaceBackgroundColour: string;
    toolboxBackgroundColour: string;
    toolboxForegroundColour: string;
    flyoutBackgroundColour: string;
    flyoutForegroundColour: string;
    flyoutOpacity: number;
    scrollbarColour: string;
    insertionMarkerColour: string;
    insertionMarkerOpacity: number;
  };
}

export const BLOCKLY_THEME_CONFIG: BlocklyThemeConfig = {
  name: 'mahigoBlue',
  blockStyles: {
    motion_blocks: {colourPrimary: '#2563EB', colourSecondary: '#1D4ED8', colourTertiary: '#1E40AF'},
    looks_blocks: {colourPrimary: '#4F46E5', colourSecondary: '#4338CA', colourTertiary: '#3730A3'},
    sound_blocks: {colourPrimary: '#7C3AED', colourSecondary: '#6D28D9', colourTertiary: '#5B21B6'},
    events_blocks: {colourPrimary: '#D97706', colourSecondary: '#B45309', colourTertiary: '#92400E'},
    events_hat: {colourPrimary: '#D97706', colourSecondary: '#B45309', colourTertiary: '#92400E', hat: 'cap'},
    control_blocks: {colourPrimary: '#EA580C', colourSecondary: '#C2410C', colourTertiary: '#9A3412'},
    control_hat: {colourPrimary: '#EA580C', colourSecondary: '#C2410C', colourTertiary: '#9A3412', hat: 'cap'},
    sensing_blocks: {colourPrimary: '#0284C7', colourSecondary: '#0369A1', colourTertiary: '#075985'},
    operators_blocks: {colourPrimary: '#059669', colourSecondary: '#047857', colourTertiary: '#065F46'},
    variables_blocks: {colourPrimary: '#DC2626', colourSecondary: '#B91C1C', colourTertiary: '#991B1B'},
    lists_blocks: {colourPrimary: '#E11D48', colourSecondary: '#BE123C', colourTertiary: '#9F1239'},
    procedures_blocks: {colourPrimary: '#DB2777', colourSecondary: '#BE185D', colourTertiary: '#9D174D'},
    procedures_hat: {colourPrimary: '#DB2777', colourSecondary: '#BE185D', colourTertiary: '#9D174D', hat: 'cap'},
    kudwasm_blocks: {colourPrimary: '#1E3A8A', colourSecondary: '#1E40AF', colourTertiary: '#172554'},
    pen_blocks: {colourPrimary: '#0D9488', colourSecondary: '#0F766E', colourTertiary: '#115E59'},
    network_blocks: {colourPrimary: '#0369A1', colourSecondary: '#075985', colourTertiary: '#0C4A6E'},
    network_hat: {colourPrimary: '#0369A1', colourSecondary: '#075985', colourTertiary: '#0C4A6E', hat: 'cap'},
    camera_blocks: {colourPrimary: '#0891B2', colourSecondary: '#0E7490', colourTertiary: '#155E75'},
    speech_blocks: {colourPrimary: '#1D4ED8', colourSecondary: '#1E40AF', colourTertiary: '#1E3A8A'},
    speech_hat: {colourPrimary: '#1D4ED8', colourSecondary: '#1E40AF', colourTertiary: '#1E3A8A', hat: 'cap'},
    api_blocks: {colourPrimary: '#0F766E', colourSecondary: '#115E59', colourTertiary: '#134E4A'},
    text_engine_blocks: {colourPrimary: '#2563EB', colourSecondary: '#1D4ED8', colourTertiary: '#1E40AF'},
    physics_blocks: {colourPrimary: '#1E40AF', colourSecondary: '#1E3A8A', colourTertiary: '#172554'},
    particles_blocks: {colourPrimary: '#0284C7', colourSecondary: '#0369A1', colourTertiary: '#075985'},
    tts_blocks: {colourPrimary: '#0369A1', colourSecondary: '#075985', colourTertiary: '#0C4A6E'},
    simple3d_blocks: {colourPrimary: '#0EA5E9', colourSecondary: '#0284C7', colourTertiary: '#0369A1'},
    ai_blocks: {colourPrimary: '#6366F1', colourSecondary: '#4F46E5', colourTertiary: '#3730A3'},
    math_blocks: {colourPrimary: '#FFFFFF', colourSecondary: '#EFF6FF', colourTertiary: '#93C5FD'},
    text_blocks: {colourPrimary: '#FFFFFF', colourSecondary: '#EFF6FF', colourTertiary: '#93C5FD'},
  },
  componentStyles: {
    workspaceBackgroundColour: '#F8FBFF',
    toolboxBackgroundColour: '#EFF6FF',
    toolboxForegroundColour: '#0F294D',
    flyoutBackgroundColour: '#F8FBFF',
    flyoutForegroundColour: '#0F294D',
    flyoutOpacity: 0.98,
    scrollbarColour: '#93C5FD',
    insertionMarkerColour: '#2563EB',
    insertionMarkerOpacity: 0.35,
  },
};

export const PXT_BLOCKLY_THEME_CONFIG: BlocklyThemeConfig = {
  name: 'mahigoPxt',
  blockStyles: {
    motion_blocks: {colourPrimary: '#0284C7', colourSecondary: '#0369A1', colourTertiary: '#075985'},
    looks_blocks: {colourPrimary: '#7600A8', colourSecondary: '#5B0082', colourTertiary: '#42005E'},
    sound_blocks: {colourPrimary: '#D61C4E', colourSecondary: '#B0123D', colourTertiary: '#880D2E'},
    events_blocks: {colourPrimary: '#D54322', colourSecondary: '#B33519', colourTertiary: '#8C2711'},
    events_hat: {colourPrimary: '#D54322', colourSecondary: '#B33519', colourTertiary: '#8C2711', hat: 'cap'},
    control_blocks: {colourPrimary: '#20BF6B', colourSecondary: '#169853', colourTertiary: '#0F743E'},
    control_hat: {colourPrimary: '#20BF6B', colourSecondary: '#169853', colourTertiary: '#0F743E', hat: 'cap'},
    sensing_blocks: {colourPrimary: '#2D9CDB', colourSecondary: '#1B7CB5', colourTertiary: '#125B87'},
    operators_blocks: {colourPrimary: '#00A4A6', colourSecondary: '#008183', colourTertiary: '#006264'},
    variables_blocks: {colourPrimary: '#DC143C', colourSecondary: '#B20E2F', colourTertiary: '#850922'},
    lists_blocks: {colourPrimary: '#E65722', colourSecondary: '#C24517', colourTertiary: '#993410'},
    procedures_blocks: {colourPrimary: '#005A9E', colourSecondary: '#00457A', colourTertiary: '#003259'},
    procedures_hat: {colourPrimary: '#005A9E', colourSecondary: '#00457A', colourTertiary: '#003259', hat: 'cap'},
    kudwasm_blocks: {colourPrimary: '#3B3A39', colourSecondary: '#292827', colourTertiary: '#1B1A19'},
    pen_blocks: {colourPrimary: '#008272', colourSecondary: '#006357', colourTertiary: '#004B42'},
    network_blocks: {colourPrimary: '#0078D4', colourSecondary: '#005EA6', colourTertiary: '#004578'},
    network_hat: {colourPrimary: '#0078D4', colourSecondary: '#005EA6', colourTertiary: '#004578', hat: 'cap'},
    camera_blocks: {colourPrimary: '#038387', colourSecondary: '#026468', colourTertiary: '#014A4D'},
    speech_blocks: {colourPrimary: '#5C2D91', colourSecondary: '#472172', colourTertiary: '#341755'},
    speech_hat: {colourPrimary: '#5C2D91', colourSecondary: '#472172', colourTertiary: '#341755', hat: 'cap'},
    api_blocks: {colourPrimary: '#107C10', colourSecondary: '#0B5E0B', colourTertiary: '#084208'},
    text_engine_blocks: {colourPrimary: '#0078D4', colourSecondary: '#005A9E', colourTertiary: '#004275'},
    physics_blocks: {colourPrimary: '#4B3F72', colourSecondary: '#382E58', colourTertiary: '#261F3E'},
    particles_blocks: {colourPrimary: '#0099BC', colourSecondary: '#007793', colourTertiary: '#00576D'},
    tts_blocks: {colourPrimary: '#0063B1', colourSecondary: '#004C8A', colourTertiary: '#003766'},
    simple3d_blocks: {colourPrimary: '#008272', colourSecondary: '#006357', colourTertiary: '#004A40'},
    ai_blocks: {colourPrimary: '#8764B8', colourSecondary: '#6B4C9A', colourTertiary: '#503777'},
    math_blocks: {colourPrimary: '#FFFFFF', colourSecondary: '#F3F2F1', colourTertiary: '#C8C6C4'},
    text_blocks: {colourPrimary: '#FFFFFF', colourSecondary: '#F3F2F1', colourTertiary: '#C8C6C4'},
  },
  componentStyles: {
    workspaceBackgroundColour: '#EDF2F7',
    toolboxBackgroundColour: '#1E293B',
    toolboxForegroundColour: '#F8FAFC',
    flyoutBackgroundColour: '#334155',
    flyoutForegroundColour: '#F8FAFC',
    flyoutOpacity: 0.96,
    scrollbarColour: '#94A3B8',
    insertionMarkerColour: '#0078D4',
    insertionMarkerOpacity: 0.4,
  },
};

export const NORMAL_BLOCKLY_THEME_CONFIG: BlocklyThemeConfig = {
  name: 'mahigoBlockly',
  blockStyles: {
    motion_blocks: {colourPrimary: '#5B80A5', colourSecondary: '#4A6B8C', colourTertiary: '#3B5672'},
    looks_blocks: {colourPrimary: '#745BA5', colourSecondary: '#604A8C', colourTertiary: '#4C3B72'},
    sound_blocks: {colourPrimary: '#995BA5', colourSecondary: '#7E4A8C', colourTertiary: '#653B72'},
    events_blocks: {colourPrimary: '#A5745B', colourSecondary: '#8C604A', colourTertiary: '#724C3B'},
    events_hat: {colourPrimary: '#A5745B', colourSecondary: '#8C604A', colourTertiary: '#724C3B'},
    control_blocks: {colourPrimary: '#5BA55B', colourSecondary: '#4A8C4A', colourTertiary: '#3B723B'},
    control_hat: {colourPrimary: '#5BA55B', colourSecondary: '#4A8C4A', colourTertiary: '#3B723B'},
    sensing_blocks: {colourPrimary: '#5B93A5', colourSecondary: '#4A7B8C', colourTertiary: '#3B6372'},
    operators_blocks: {colourPrimary: '#5BA580', colourSecondary: '#4A8C6B', colourTertiary: '#3B7256'},
    variables_blocks: {colourPrimary: '#A55B80', colourSecondary: '#8C4A6B', colourTertiary: '#723B56'},
    lists_blocks: {colourPrimary: '#A55B5B', colourSecondary: '#8C4A4A', colourTertiary: '#723B3B'},
    procedures_blocks: {colourPrimary: '#995BA5', colourSecondary: '#7E4A8C', colourTertiary: '#653B72'},
    procedures_hat: {colourPrimary: '#995BA5', colourSecondary: '#7E4A8C', colourTertiary: '#653B72'},
    kudwasm_blocks: {colourPrimary: '#5B67A5', colourSecondary: '#4A548C', colourTertiary: '#3B4372'},
    pen_blocks: {colourPrimary: '#5BA599', colourSecondary: '#4A8C81', colourTertiary: '#3B7268'},
    network_blocks: {colourPrimary: '#5B80A5', colourSecondary: '#4A6B8C', colourTertiary: '#3B5672'},
    network_hat: {colourPrimary: '#5B80A5', colourSecondary: '#4A6B8C', colourTertiary: '#3B5672'},
    camera_blocks: {colourPrimary: '#5B93A5', colourSecondary: '#4A7B8C', colourTertiary: '#3B6372'},
    speech_blocks: {colourPrimary: '#745BA5', colourSecondary: '#604A8C', colourTertiary: '#4C3B72'},
    speech_hat: {colourPrimary: '#745BA5', colourSecondary: '#604A8C', colourTertiary: '#4C3B72'},
    api_blocks: {colourPrimary: '#5BA58C', colourSecondary: '#4A8C75', colourTertiary: '#3B725E'},
    text_engine_blocks: {colourPrimary: '#5B80A5', colourSecondary: '#4A6B8C', colourTertiary: '#3B5672'},
    physics_blocks: {colourPrimary: '#675BA5', colourSecondary: '#544A8C', colourTertiary: '#433B72'},
    particles_blocks: {colourPrimary: '#5B93A5', colourSecondary: '#4A7B8C', colourTertiary: '#3B6372'},
    tts_blocks: {colourPrimary: '#5B80A5', colourSecondary: '#4A6B8C', colourTertiary: '#3B5672'},
    simple3d_blocks: {colourPrimary: '#5BA599', colourSecondary: '#4A8C81', colourTertiary: '#3B7268'},
    ai_blocks: {colourPrimary: '#805BA5', colourSecondary: '#6A4A8C', colourTertiary: '#553B72'},
    math_blocks: {colourPrimary: '#5B67A5', colourSecondary: '#4A548C', colourTertiary: '#3B4372'},
    text_blocks: {colourPrimary: '#5BA58C', colourSecondary: '#4A8C75', colourTertiary: '#3B725E'},
  },
  componentStyles: {
    workspaceBackgroundColour: '#FFFFFF',
    toolboxBackgroundColour: '#F1F5F9',
    toolboxForegroundColour: '#1E293B',
    flyoutBackgroundColour: '#E2E8F0',
    flyoutForegroundColour: '#1E293B',
    flyoutOpacity: 0.96,
    scrollbarColour: '#94A3B8',
    insertionMarkerColour: '#475569',
    insertionMarkerOpacity: 0.35,
  },
};

export interface BlocklyStyleSpec {
  id: BlocklyStyleId;
  label: string;
  shortLabel: string;
  description: string;
  renderer: 'zelos' | 'geras';
  themeName: string;
  themeConfig: BlocklyThemeConfig;
  workspaceBg: string;
  flyoutBg: string;
  grid: {
    spacing: number;
    length: number;
    colour: string;
    snap: boolean;
  };
  categoryColors: Record<string, string>;
}

const SCRATCH_CAT_COLORS: Record<string, string> = {
  motion: '#2563EB',
  looks: '#4F46E5',
  sound: '#7C3AED',
  events: '#D97706',
  control: '#EA580C',
  sensing: '#0284C7',
  operators: '#059669',
  variables: '#DC2626',
  lists: '#E11D48',
  my_blocks: '#DB2777',
  kudwasm: '#1E3A8A',
};

const PXT_CAT_COLORS: Record<string, string> = {
  motion: '#0284C7',
  looks: '#7600A8',
  sound: '#D61C4E',
  events: '#D54322',
  control: '#20BF6B',
  sensing: '#2D9CDB',
  operators: '#00A4A6',
  variables: '#DC143C',
  lists: '#E65722',
  my_blocks: '#005A9E',
  kudwasm: '#4B5563',
};

const NORMAL_BLOCKLY_CAT_COLORS: Record<string, string> = {
  motion: '#5B80A5',
  looks: '#745BA5',
  sound: '#995BA5',
  events: '#A5745B',
  control: '#5BA55B',
  sensing: '#5B93A5',
  operators: '#5BA580',
  variables: '#A55B80',
  lists: '#A55B5B',
  my_blocks: '#995BA5',
  kudwasm: '#5B67A5',
};

export function getBlocklyStyleSpec(style: BlocklyStyleId = 'scratch'): BlocklyStyleSpec {
  if (style === 'pxt') {
    return {
      id: 'pxt',
      label: 'Microsoft PXT',
      shortLabel: 'Microsoft PXT',
      description: 'MakeCode PXT rounded blocks, vivid arcade palette & slate toolbox',
      renderer: 'zelos',
      themeName: 'mahigoPxt',
      themeConfig: PXT_BLOCKLY_THEME_CONFIG,
      workspaceBg: '#EDF2F7',
      flyoutBg: '#334155',
      grid: {spacing: 20, length: 2, colour: '#CBD5E1', snap: true},
      categoryColors: PXT_CAT_COLORS,
    };
  }
  if (style === 'blockly') {
    return {
      id: 'blockly',
      label: 'Normal Blockly',
      shortLabel: 'Normal Blockly',
      description: 'Classic Blockly jigsaw connectors (Geras renderer) & traditional palette',
      renderer: 'geras',
      themeName: 'mahigoBlockly',
      themeConfig: NORMAL_BLOCKLY_THEME_CONFIG,
      workspaceBg: '#FFFFFF',
      flyoutBg: '#E2E8F0',
      grid: {spacing: 24, length: 4, colour: '#CBD5E1', snap: true},
      categoryColors: NORMAL_BLOCKLY_CAT_COLORS,
    };
  }
  return {
    id: 'scratch',
    label: 'Default Scratch',
    shortLabel: 'Scratch (Default)',
    description: 'Scratch 3.0 smooth Zelos blocks with rounded inputs and bright categories',
    renderer: 'zelos',
    themeName: 'mahigoBlue',
    themeConfig: BLOCKLY_THEME_CONFIG,
    workspaceBg: '#F8FBFF',
    flyoutBg: '#F8FBFF',
    grid: {spacing: 24, length: 2, colour: '#DBEAFE', snap: true},
    categoryColors: SCRATCH_CAT_COLORS,
  };
}

