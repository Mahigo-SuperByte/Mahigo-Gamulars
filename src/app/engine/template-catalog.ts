import {BUILTIN_BACKDROPS, BUILTIN_SPRITE_LIBRARY} from './sprite-assets';
import {
  createApiVoiceTriviaProject,
  createKudWasmPhysicsProject,
  createOceanDasherProject,
  createPenSpiralProject,
} from './starter-projects';
import {recolorProjectForTheme} from './themes';
import {
  DEFAULT_SCRATCH_ADDONS,
  ExtensionId,
  MahigoProject,
  MahigoThemeId,
  TemplateCatalogEntry,
  TemplateCategoryId,
  TemplateDifficulty,
} from './types';

export interface TemplateCategoryMeta {
  id: TemplateCategoryId;
  label: string;
  description: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategoryMeta[] = [
  {id: 'arcade', label: 'Arcade Action', description: 'Chase, dodge, collect, and platformer games'},
  {id: 'simple3d', label: 'Easy 3D Worlds', description: '3D houses, trees, towers, and spin cameras for kids'},
  {id: 'pen_art', label: 'Pen & Art Studio', description: 'Mandala spirals, geometric art, and rainbow stamps'},
  {id: 'physics', label: 'Physics & Gravity', description: 'Bouncing orbs, trampolines, and orbital motion'},
  {id: 'tts_stories', label: 'TTS & Stories', description: 'Talking characters with Google, Web Speech, and Bing TTS'},
  {id: 'ai_npcs', label: 'AI & Smart NPCs', description: 'Zero-key AI dialogue, smart choices, and quest generators'},
  {id: 'kudwasm', label: 'KudWasm Math Lab', description: 'WebAssembly Fibonacci, primes, and memory experiments'},
  {id: 'music', label: 'Music & Rhythm', description: 'Synth drum beats, chime scales, and pitch effects'},
  {id: 'quiz', label: 'Quiz & Education', description: 'Trivia, flashcards, math drills, and spelling challenges'},
  {id: 'space', label: 'Space & Adventure', description: 'Rocket missions, nebula explorers, and star quests'},
];

const THEMES: MahigoThemeId[] = ['azure', 'pink', 'red', 'green', 'yellow'];
const DIFFICULTIES: TemplateDifficulty[] = ['Beginner', 'Intermediate', 'Creator'];

interface CategoryBlueprint {
  category: TemplateCategoryId;
  categoryLabel: string;
  extensions: ExtensionId[];
  sprites: [string, string][];
  prefixes: string[];
  nouns: string[];
  verbPhrases: string[];
}

const CATEGORY_BLUEPRINTS: CategoryBlueprint[] = [
  {
    category: 'arcade',
    categoryLabel: 'Arcade Action',
    extensions: ['pen', 'particles', 'text_engine'],
    sprites: [
      ['submarine', 'pearl'],
      ['rocket', 'orb'],
      ['robot', 'pearl'],
      ['jelly', 'pearl'],
      ['orb', 'jelly'],
    ],
    prefixes: [
      'Bubble',
      'Coral',
      'Turbo',
      'Hyper',
      'Starlight',
      'Lagoon',
      'Crystal',
      'Frost',
      'Comet',
      'Shadow',
    ],
    nouns: ['Dodger', 'Dash', 'Collector', 'Hopper', 'Run'],
    verbPhrases: [
      'Steer smoothly, collect gleaming targets, and rack up high combos',
      'Zoom past bouncing hazards while leaving glowing particle trails',
      'Press arrow keys or WASD to grab bonus gems before time runs out',
      'Bounce across the stage and trigger bursts on every milestone',
      'Chase moving stars and trigger celebratory effects on touch',
    ],
  },
  {
    category: 'simple3d',
    categoryLabel: 'Easy 3D Worlds',
    extensions: ['simple3d', 'text_engine', 'particles'],
    sprites: [
      ['robot', 'orb'],
      ['submarine', 'pearl'],
      ['rocket', 'orb'],
      ['orb', 'pearl'],
      ['jelly', 'orb'],
    ],
    prefixes: [
      'Sunny',
      'Blocky',
      'Cozy',
      'Emerald',
      'Voxel',
      'Timber',
      'Candy',
      'Canyon',
      'Skyline',
      'Wonder',
    ],
    nouns: ['Village 3D', 'Forest 3D', 'Castle 3D', 'Island 3D', 'Park 3D'],
    verbPhrases: [
      'Build a kid-friendly 3D world with houses, trees, and spinning cameras',
      'Add colorful 3D boxes, pyramids, and pine trees with simple English blocks',
      'Rotate around a custom 3D neighborhood and paint shapes in real time',
      'Stack 3D towers and zoom the world camera in and out smoothly',
      'Explore a floating 3D diorama with spinning geometric landmarks',
    ],
  },
  {
    category: 'pen_art',
    categoryLabel: 'Pen & Art Studio',
    extensions: ['pen', 'particles', 'text_engine'],
    sprites: [
      ['robot', 'orb'],
      ['orb', 'pearl'],
      ['pearl', 'jelly'],
      ['rocket', 'orb'],
      ['submarine', 'pearl'],
    ],
    prefixes: [
      'Prism',
      'Lotus',
      'Golden',
      'Mosaic',
      'Neon',
      'Rainbow',
      'Origami',
      'Polygon',
      'Fractal',
      'Spiro',
    ],
    nouns: ['Mandala', 'Starburst', 'Lattice', 'Rosette', 'Kaleidoscope'],
    verbPhrases: [
      'Draw crisp geometric rosettes and rotating mathematical petals',
      'Trace rainbow spirals while stepping variable radius across frames',
      'Paint symmetrical polygons and stamp sprite emblems across the canvas',
      'Sketch woven star curves using turn angles and dynamic pen sizes',
      'Create living algorithmic poster art with crisp pen strokes',
    ],
  },
  {
    category: 'physics',
    categoryLabel: 'Physics & Gravity',
    extensions: ['physics', 'particles', 'camera'],
    sprites: [
      ['orb', 'pearl'],
      ['rocket', 'orb'],
      ['pearl', 'jelly'],
      ['submarine', 'orb'],
      ['robot', 'orb'],
    ],
    prefixes: [
      'Bouncy',
      'Zero-G',
      'Marble',
      'Pendulum',
      'Meteor',
      'Spring',
      'Trampoline',
      'Kinetic',
      'Orbit',
      'Magnet',
    ],
    nouns: ['Drop', 'Pinball', 'Slingshot', 'Lander', 'Ricochet'],
    verbPhrases: [
      'Experiment with gravity, floor restitution, and velocity impulses',
      'Bounce energy orbs across the stage floor with particle shockwaves',
      'Simulate downward acceleration and record bounce counts in variables',
      'Launch high-speed projectiles that ricochet with realistic damping',
      'Balance upward thrust impulses against steady pull of gravity',
    ],
  },
  {
    category: 'tts_stories',
    categoryLabel: 'TTS & Stories',
    extensions: ['tts', 'text_engine', 'speech'],
    sprites: [
      ['robot', 'pearl'],
      ['submarine', 'jelly'],
      ['jelly', 'pearl'],
      ['rocket', 'robot'],
      ['orb', 'robot'],
    ],
    prefixes: [
      'Whispering',
      'Adventure',
      'Captain',
      'Clockwork',
      'Mermaid',
      'Mountain',
      'Moonlit',
      'Hidden',
      'Silver',
      'Friendly',
    ],
    nouns: ['Chronicle', 'Storybook', 'Puppet Show', 'Fable', 'Theater'],
    verbPhrases: [
      'Bring characters to life using Google, Web Speech, and Bing TTS voices',
      'Read interactive story chapters aloud with animated speech bubbles',
      'Switch narrator pitch and speed while characters react on stage',
      'Tell multi-scene bedtime adventures with synchronized text boxes',
      'Hear sprites narrate clues aloud and respond to spoken keywords',
    ],
  },
  {
    category: 'ai_npcs',
    categoryLabel: 'AI & Smart NPCs',
    extensions: ['ai', 'text_engine', 'tts'],
    sprites: [
      ['robot', 'orb'],
      ['submarine', 'robot'],
      ['jelly', 'orb'],
      ['rocket', 'pearl'],
      ['orb', 'pearl'],
    ],
    prefixes: [
      'Oracle',
      'Quest',
      'Smart',
      'Explorer',
      'Storyweaver',
      'Guardian',
      'Brainy',
      'Pixel',
      'Mystic',
      'Inventor',
    ],
    nouns: ['Companion', 'Mentor', 'Dialogue', 'Bot', 'Guide'],
    verbPhrases: [
      'Generate dynamic NPC banter and quest ideas with zero API keys',
      'Classify player mood and pick smart story branches automatically',
      'Ask AI CDN guides for riddle hints and speak answers on stage',
      'Combine Pollinations, Puter, and Cloud AI narration inside blocks',
      'Create responsive town characters that react to every player choice',
    ],
  },
  {
    category: 'kudwasm',
    categoryLabel: 'KudWasm Math Lab',
    extensions: ['text_engine', 'pen', 'particles'],
    sprites: [
      ['orb', 'robot'],
      ['robot', 'orb'],
      ['pearl', 'orb'],
      ['rocket', 'orb'],
      ['submarine', 'orb'],
    ],
    prefixes: [
      'Binary',
      'Fibonacci',
      'Linear',
      'Prime',
      'Matrix',
      'Heap',
      'Vector',
      'Bytecode',
      'Turbo',
      'Kernel',
    ],
    nouns: ['Compute', 'Memory Lab', 'Benchmark', 'Solver', 'Engine'],
    verbPhrases: [
      'Run native WebAssembly math calls and inspect live linear memory hex',
      'Watch KudWasm write coordinates directly into i32 memory slots',
      'Compute fast Fibonacci and distance-squared formulas in WebAssembly',
      'Visualize WASM memory mutations on stage with live watch variables',
      'Benchmark frame timing while executing compiled KudWasm opcodes',
    ],
  },
  {
    category: 'music',
    categoryLabel: 'Music & Rhythm',
    extensions: ['particles', 'text_engine', 'tts'],
    sprites: [
      ['pearl', 'orb'],
      ['jelly', 'pearl'],
      ['robot', 'orb'],
      ['orb', 'pearl'],
      ['submarine', 'jelly'],
    ],
    prefixes: [
      'Synth',
      'Chime',
      'Groove',
      'Echo',
      'Pulse',
      'Melody',
      'Bassline',
      'Chord',
      'Marimba',
      'Tempo',
    ],
    nouns: ['Sequencer', 'Beatbox', 'Jukebox', 'Studio', 'Jam'],
    verbPhrases: [
      'Trigger melodic notes, drum hits, and shimmering sound bursts on key press',
      'Compose looping synth rhythms paired with pulsing visual particle rings',
      'Play scale harmonies using Scratch pitch effects and custom WAV synths',
      'Jam along with animated sprites that dance on every beat tick',
      'Build an interactive musical instrument driven by keyboard keys',
    ],
  },
  {
    category: 'quiz',
    categoryLabel: 'Quiz & Education',
    extensions: ['api', 'text_engine', 'tts'],
    sprites: [
      ['robot', 'pearl'],
      ['orb', 'pearl'],
      ['submarine', 'pearl'],
      ['rocket', 'robot'],
      ['jelly', 'pearl'],
    ],
    prefixes: [
      'Solar',
      'Ocean',
      'Math',
      'Science',
      'Geography',
      'Coding',
      'Animal',
      'History',
      'Spelling',
      'Trivia',
    ],
    nouns: ['Challenge', 'Flashcards', 'Academy', 'Quiz Show', 'Bee'],
    verbPhrases: [
      'Quiz players with live Text Engine cards, score counters, and voice feedback',
      'Fetch fresh trivia prompts and celebrate right answers with chime bursts',
      'Practice quick mental math and watch variables tally streaks automatically',
      'Listen to spoken clues and type or speak answers to advance rounds',
      'Build an educational classroom game with kid-friendly visual feedback',
    ],
  },
  {
    category: 'space',
    categoryLabel: 'Space & Adventure',
    extensions: ['particles', 'camera', 'simple3d'],
    sprites: [
      ['rocket', 'orb'],
      ['orb', 'pearl'],
      ['robot', 'rocket'],
      ['submarine', 'rocket'],
      ['rocket', 'jelly'],
    ],
    prefixes: [
      'Nebula',
      'Pulsar',
      'Lunar',
      'Galactic',
      'Asteroid',
      'Mars',
      'Comet',
      'Supernova',
      'Starfleet',
      'Saturn',
    ],
    nouns: ['Voyager', 'Odyssey', 'Station', 'Patrol', 'Mission'],
    verbPhrases: [
      'Pilot rockets across starfields, dodge asteroids, and scan 3D satellites',
      'Zoom past glowing planets with camera shake and thruster particles',
      'Explore alien moons while tracking fuel and mission score variables',
      'Steer your starcraft through asteroid belts using responsive controls',
      'Discover shimmering beacons across outer space sectors',
    ],
  },
];

const FLAGSHIP_ENTRIES: TemplateCatalogEntry[] = [
  {
    id: 'ocean',
    index: 1,
    title: 'Ocean Dasher',
    category: 'arcade',
    categoryLabel: 'Arcade Action',
    description: 'Steer the Mahigo Sub with Arrow keys or WASD, collect Star Pearls, and dodge Wave Jellies!',
    extensions: ['pen', 'text_engine', 'particles'],
    theme: 'azure',
    difficulty: 'Beginner',
    spriteKey: 'submarine',
    secondarySpriteKey: 'pearl',
    backdropIndex: 0,
  },
  {
    id: 'pen',
    index: 2,
    title: 'Pen Spiral Lab',
    category: 'pen_art',
    categoryLabel: 'Pen & Art Studio',
    description: 'Steer Cobalt Bot with Arrow keys or Mouse-down draw, press Space to burst colors, or click Bot to reset!',
    extensions: ['pen', 'text_engine', 'particles'],
    theme: 'azure',
    difficulty: 'Beginner',
    spriteKey: 'robot',
    secondarySpriteKey: 'orb',
    backdropIndex: 1,
  },
  {
    id: 'api',
    index: 3,
    title: 'API & Voice Quiz',
    category: 'quiz',
    categoryLabel: 'Quiz & Education',
    description: 'Fetches live questions from Mahigo Trivia API — press Space or click Bot to answer and score points!',
    extensions: ['api', 'speech', 'text_engine', 'network'],
    theme: 'azure',
    difficulty: 'Intermediate',
    spriteKey: 'robot',
    secondarySpriteKey: 'pearl',
    backdropIndex: 1,
  },
  {
    id: 'kudwasm',
    index: 4,
    title: 'KudWasm Gravity',
    category: 'physics',
    categoryLabel: 'Physics & Gravity',
    description: 'Steer the Bouncing Azure Orb with Arrow keys, press Space to boost-jump, or click Orb for live KudWasm gravity physics!',
    extensions: ['physics', 'particles', 'camera', 'text_engine'],
    theme: 'azure',
    difficulty: 'Intermediate',
    spriteKey: 'orb',
    secondarySpriteKey: 'pearl',
    backdropIndex: 2,
  },
];

function build500CatalogEntries(): TemplateCatalogEntry[] {
  const entries: TemplateCatalogEntry[] = [...FLAGSHIP_ENTRIES];
  const countPerCat: Record<TemplateCategoryId, number> = {
    arcade: 1,
    pen_art: 1,
    quiz: 1,
    physics: 1,
    simple3d: 0,
    tts_stories: 0,
    ai_npcs: 0,
    kudwasm: 0,
    music: 0,
    space: 0,
  };

  let globalIndex = entries.length + 1;

  for (const bp of CATEGORY_BLUEPRINTS) {
    for (let p = 0; p < bp.prefixes.length; p++) {
      for (let n = 0; n < bp.nouns.length; n++) {
        if (countPerCat[bp.category] >= 50) {
          continue;
        }
        // Skip 1 extra combination for categories that already have a flagship template so total = exactly 500 (50 per category)
        if (
          (bp.category === 'arcade' ||
            bp.category === 'pen_art' ||
            bp.category === 'quiz' ||
            bp.category === 'physics') &&
          p === bp.prefixes.length - 1 &&
          n === bp.nouns.length - 1
        ) {
          continue;
        }

        const comboIdx = p * bp.nouns.length + n;
        const [primarySprite, secondarySprite] = bp.sprites[comboIdx % bp.sprites.length];
        const theme = THEMES[(globalIndex - 1) % THEMES.length];
        const difficulty = DIFFICULTIES[(comboIdx + p) % DIFFICULTIES.length];
        const title = `${bp.prefixes[p]} ${bp.nouns[n]}`;
        const desc = `${bp.verbPhrases[comboIdx % bp.verbPhrases.length]} in ${title}.`;
        const slug = `${bp.category}-${String(globalIndex).padStart(3, '0')}`;

        entries.push({
          id: slug,
          index: globalIndex,
          title,
          category: bp.category,
          categoryLabel: bp.categoryLabel,
          description: desc,
          extensions: [...bp.extensions],
          theme,
          difficulty,
          spriteKey: primarySprite,
          secondarySpriteKey: secondarySprite,
          backdropIndex: comboIdx % BUILTIN_BACKDROPS.length,
        });

        countPerCat[bp.category]++;
        globalIndex++;
      }
    }
  }

  return entries;
}

export const TEMPLATE_CATALOG: TemplateCatalogEntry[] = build500CatalogEntries();
export const TOTAL_TEMPLATE_COUNT = TEMPLATE_CATALOG.length;

const num = (n: number) => ({shadow: {type: 'math_number', fields: {NUM: n}}});
const txt = (t: string) => ({shadow: {type: 'text', fields: {TEXT: t}}});

function cloneSpriteAsset(key: string) {
  const found = BUILTIN_SPRITE_LIBRARY.find((s) => s.key === key) ?? BUILTIN_SPRITE_LIBRARY[0];
  return {
    name: found.name,
    costumes: found.costumes.map((c) => ({...c})),
    sounds: found.sounds.map((s) => ({...s})),
  };
}

function makeWorkspaceForEntry(entry: TemplateCatalogEntry): {
  heroBlocks: Record<string, unknown>[];
  partnerBlocks: Record<string, unknown>[];
  variables: {id: string; name: string; value: string | number; visible: boolean}[];
} {
  const idx = entry.index;
  const speed = 4 + (idx % 4);
  const turnDeg = 12 + (idx % 30);
  const upperTitle = entry.title.toUpperCase().slice(0, 18);
  const heroSprite = cloneSpriteAsset(entry.spriteKey);

  switch (entry.category) {
    case 'simple3d': {
      const shapes = ['house', 'tree', 'box', 'pyramid', 'cone', 'donut', 'ball'];
      const shape = shapes[idx % shapes.length];
      return {
        variables: [{id: 'var_objects3D', name: 'objects3D', value: 0, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'simple3d_turn_on',
                next: {
                  block: {
                    type: 'simple3d_clear',
                    next: {
                      block: {
                        type: 'simple3d_add_thing',
                        fields: {SHAPE: shape},
                        inputs: {NAME: txt('center'), X: num(0), Y: num(0), Z: num(0)},
                        next: {
                          block: {
                            type: 'simple3d_add_thing',
                            fields: {SHAPE: 'tree'},
                            inputs: {NAME: txt('pine'), X: num(-55), Y: num(0), Z: num(25)},
                            next: {
                              block: {
                                type: 'data_setvariableto',
                                fields: {VARIABLE: 'objects3D'},
                                inputs: {VALUE: {block: {type: 'simple3d_count'}}},
                                next: {
                                  block: {
                                    type: 'text_engine_draw',
                                    inputs: {TEXT: txt(`${upperTitle} · ARROWS + SPACE`), X: num(0), Y: num(-155)},
                                    next: {
                                      block: {
                                        type: 'control_forever',
                                        inputs: {
                                          SUBSTACK: {
                                            block: {
                                              type: 'simple3d_spin_thing',
                                              inputs: {NAME: txt('center'), ANGLE: num(3 + (idx % 3))},
                                              next: {
                                                block: {
                                                  type: 'control_if',
                                                  inputs: {
                                                    CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                                    SUBSTACK: {
                                                      block: {
                                                        type: 'simple3d_move_thing',
                                                        inputs: {NAME: txt('center'), DX: num(5), DY: num(0), DZ: num(0)},
                                                        next: {block: {type: 'motion_changexby', inputs: {DX: num(4)}}},
                                                      },
                                                    },
                                                  },
                                                  next: {
                                                    block: {
                                                      type: 'control_if',
                                                      inputs: {
                                                        CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                                        SUBSTACK: {
                                                          block: {
                                                            type: 'simple3d_move_thing',
                                                            inputs: {NAME: txt('center'), DX: num(-5), DY: num(0), DZ: num(0)},
                                                            next: {block: {type: 'motion_changexby', inputs: {DX: num(-4)}}},
                                                          },
                                                        },
                                                      },
                                                      next: {
                                                        block: {
                                                          type: 'control_if',
                                                          inputs: {
                                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'up arrow'}}},
                                                            SUBSTACK: {
                                                              block: {
                                                                type: 'simple3d_move_thing',
                                                                inputs: {NAME: txt('center'), DX: num(0), DY: num(5), DZ: num(0)},
                                                                next: {block: {type: 'motion_changeyby', inputs: {DY: num(4)}}},
                                                              },
                                                            },
                                                          },
                                                          next: {
                                                            block: {
                                                              type: 'control_if',
                                                              inputs: {
                                                                CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'down arrow'}}},
                                                                SUBSTACK: {
                                                                  block: {
                                                                    type: 'simple3d_move_thing',
                                                                    inputs: {NAME: txt('center'), DX: num(0), DY: num(-5), DZ: num(0)},
                                                                    next: {block: {type: 'motion_changeyby', inputs: {DY: num(-4)}}},
                                                                  },
                                                                },
                                                              },
                                                            },
                                                          },
                                                        },
                                                      },
                                                    },
                                                  },
                                                },
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'simple3d_add_thing',
                fields: {SHAPE: 'pyramid'},
                inputs: {
                  NAME: {block: {type: 'operator_join', inputs: {STRING1: txt('tower'), STRING2: {block: {type: 'simple3d_count'}}}}},
                  X: {block: {type: 'operator_random', inputs: {FROM: num(-80), TO: num(80)}}},
                  Y: num(0),
                  Z: {block: {type: 'operator_random', inputs: {FROM: num(-35), TO: num(35)}}},
                },
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'objects3D'},
                    inputs: {VALUE: {block: {type: 'simple3d_count'}}},
                    next: {
                      block: {
                        type: 'sound_play',
                        fields: {SOUND_MENU: 'pop'},
                        next: {
                          block: {
                            type: 'particles_burst',
                            fields: {COLOR: '#38BDF8'},
                            inputs: {COUNT: num(8)},
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 350,
            next: {
              block: {
                type: 'simple3d_spin_thing',
                inputs: {NAME: txt('center'), ANGLE: num(45)},
                next: {
                  block: {
                    type: 'looks_sayforsecs',
                    inputs: {MESSAGE: txt('Arrows move 3D · Space adds 3D!'), SECS: num(2)},
                  },
                },
              },
            },
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenthisspriteclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'simple3d_paint_thing',
                fields: {COLOR: '#F59E0B'},
                inputs: {NAME: txt('center')},
                next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'coin'}}},
              },
            },
          },
        ],
      };
    }

    case 'pen_art':
      return {
        variables: [{id: 'var_strokes', name: 'strokes', value: 4, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'pen_clear',
                next: {
                  block: {
                    type: 'motion_gotoxy',
                    inputs: {X: num(0), Y: num(0)},
                    next: {
                      block: {
                        type: 'pen_setPenSizeTo',
                        inputs: {SIZE: num(2 + (idx % 3))},
                        next: {
                          block: {
                            type: 'pen_penDown',
                            next: {
                              block: {
                                type: 'text_engine_draw',
                                inputs: {TEXT: txt(`${upperTitle} · MOUSE/ARROWS + SPACE`), X: num(0), Y: num(-155)},
                                next: {
                                  block: {
                                    type: 'control_repeat',
                                    inputs: {
                                      TIMES: num(18 + (idx % 12)),
                                      SUBSTACK: {
                                        block: {
                                          type: 'motion_movesteps',
                                          inputs: {STEPS: {block: {type: 'data_variable', fields: {VARIABLE: 'strokes'}}}},
                                          next: {
                                            block: {
                                              type: 'motion_turnright',
                                              inputs: {DEGREES: num(25 + (idx % 45))},
                                              next: {
                                                block: {
                                                  type: 'data_changevariableby',
                                                  fields: {VARIABLE: 'strokes'},
                                                  inputs: {VALUE: num(1)},
                                                },
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                    next: {
                                      block: {
                                        type: 'control_forever',
                                        inputs: {
                                          SUBSTACK: {
                                            block: {
                                              type: 'control_if',
                                              inputs: {
                                                CONDITION: {block: {type: 'sensing_mousedown'}},
                                                SUBSTACK: {
                                                  block: {
                                                    type: 'motion_goto',
                                                    fields: {TO: '_mouse_'},
                                                    next: {block: {type: 'data_changevariableby', fields: {VARIABLE: 'strokes'}, inputs: {VALUE: num(1)}}},
                                                  },
                                                },
                                              },
                                              next: {
                                                block: {
                                                  type: 'control_if',
                                                  inputs: {
                                                    CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'up arrow'}}},
                                                    SUBSTACK: {block: {type: 'motion_changeyby', inputs: {DY: num(6)}}},
                                                  },
                                                  next: {
                                                    block: {
                                                      type: 'control_if',
                                                      inputs: {
                                                        CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'down arrow'}}},
                                                        SUBSTACK: {block: {type: 'motion_changeyby', inputs: {DY: num(-6)}}},
                                                      },
                                                      next: {
                                                        block: {
                                                          type: 'control_if',
                                                          inputs: {
                                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                                            SUBSTACK: {block: {type: 'motion_changexby', inputs: {DX: num(6)}}},
                                                          },
                                                          next: {
                                                            block: {
                                                              type: 'control_if',
                                                              inputs: {
                                                                CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                                                SUBSTACK: {block: {type: 'motion_changexby', inputs: {DX: num(-6)}}},
                                                              },
                                                            },
                                                          },
                                                        },
                                                      },
                                                    },
                                                  },
                                                },
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'pen_stamp',
                next: {
                  block: {
                    type: 'pen_drawCircle',
                    inputs: {RADIUS: num(22)},
                    next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'pop'}}},
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 220,
            next: {
              block: {
                type: 'pen_clear',
                next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Hold mouse or Arrows to draw!'), SECS: num(2)}}},
              },
            },
          },
        ],
        partnerBlocks: [],
      };

    case 'physics':
      return {
        variables: [{id: 'var_bounces', name: 'bounces', value: 0, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'motion_gotoxy',
                inputs: {X: num(-100), Y: num(115)},
                next: {
                  block: {
                    type: 'physics_enable_gravity',
                    inputs: {G: num(0.55 + (idx % 4) * 0.1)},
                    next: {
                      block: {
                        type: 'physics_set_velocity',
                        inputs: {VX: num(3 + (idx % 3)), VY: num(2)},
                        next: {
                          block: {
                            type: 'text_engine_draw',
                            inputs: {TEXT: txt(`${upperTitle} · ARROWS + SPACE JUMP`), X: num(0), Y: num(-155)},
                            next: {
                              block: {
                                type: 'control_forever',
                                inputs: {
                                  SUBSTACK: {
                                    block: {
                                      type: 'physics_step_bounce',
                                      inputs: {REST: num(0.86)},
                                      next: {
                                        block: {
                                          type: 'control_if',
                                          inputs: {
                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                            SUBSTACK: {block: {type: 'physics_impulse', inputs: {IX: num(0.8), IY: num(0)}}},
                                          },
                                          next: {
                                            block: {
                                              type: 'control_if',
                                              inputs: {
                                                CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                                SUBSTACK: {block: {type: 'physics_impulse', inputs: {IX: num(-0.8), IY: num(0)}}},
                                              },
                                              next: {
                                                block: {
                                                  type: 'control_if',
                                                  inputs: {
                                                    CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'up arrow'}}},
                                                    SUBSTACK: {block: {type: 'physics_impulse', inputs: {IX: num(0), IY: num(1.4)}}},
                                                  },
                                                  next: {
                                                    block: {
                                                      type: 'control_if',
                                                      inputs: {
                                                        CONDITION: {block: {type: 'physics_on_floor'}},
                                                        SUBSTACK: {
                                                          block: {
                                                            type: 'data_changevariableby',
                                                            fields: {VARIABLE: 'bounces'},
                                                            inputs: {VALUE: num(1)},
                                                            next: {
                                                              block: {
                                                                type: 'particles_burst',
                                                                fields: {COLOR: '#2563EB'},
                                                                inputs: {COUNT: num(6)},
                                                              },
                                                            },
                                                          },
                                                        },
                                                      },
                                                    },
                                                  },
                                                },
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'physics_impulse',
                inputs: {IX: num(0), IY: num(12)},
                next: {
                  block: {
                    type: 'sound_play',
                    fields: {SOUND_MENU: 'jump'},
                    next: {block: {type: 'particles_burst', fields: {COLOR: '#38BDF8'}, inputs: {COUNT: num(10)}}},
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 220,
            next: {
              block: {
                type: 'physics_impulse',
                inputs: {IX: num(0), IY: num(12)},
                next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'pop'}}},
              },
            },
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'control_forever',
                inputs: {
                  SUBSTACK: {
                    block: {
                      type: 'control_if',
                      inputs: {
                        CONDITION: {block: {type: 'sensing_touchingobject', fields: {TOUCHINGOBJECTMENU: heroSprite.name}}},
                        SUBSTACK: {
                          block: {
                            type: 'sound_play',
                            fields: {SOUND_MENU: 'coin'},
                            next: {
                              block: {
                                type: 'data_changevariableby',
                                fields: {VARIABLE: 'bounces'},
                                inputs: {VALUE: num(5)},
                                next: {
                                  block: {
                                    type: 'particles_popup',
                                    fields: {COLOR: '#1D4ED8'},
                                    inputs: {TEXT: txt('+5')},
                                    next: {block: {type: 'motion_goto', fields: {TO: '_random_'}}},
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        ],
      };

    case 'tts_stories': {
      const engines = ['webspeech', 'google', 'bing'];
      const eng = engines[idx % engines.length];
      return {
        variables: [{id: 'var_chapter', name: 'chapter', value: 1, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'tts_set_engine',
                fields: {ENGINE: eng},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'chapter'},
                    inputs: {VALUE: num(1)},
                    next: {
                      block: {
                        type: 'text_engine_box',
                        inputs: {
                          TEXT: txt(`${entry.title} · SPACE OR CLICK FOR NEXT PAGE`),
                          X: num(0),
                          Y: num(-110),
                          WIDTH: num(420),
                        },
                        next: {
                          block: {
                            type: 'tts_speak',
                            fields: {ENGINE: eng},
                            inputs: {TEXT: txt(`Hello explorer! Press Space or click me for ${entry.title}.`)},
                            next: {
                              block: {
                                type: 'control_forever',
                                inputs: {
                                  SUBSTACK: {
                                    block: {
                                      type: 'control_if',
                                      inputs: {
                                        CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                        SUBSTACK: {block: {type: 'motion_changexby', inputs: {DX: num(5)}}},
                                      },
                                      next: {
                                        block: {
                                          type: 'control_if',
                                          inputs: {
                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                            SUBSTACK: {block: {type: 'motion_changexby', inputs: {DX: num(-5)}}},
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'chapter'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'looks_nextcostume',
                    next: {
                      block: {
                        type: 'text_engine_box',
                        inputs: {
                          TEXT: {block: {type: 'operator_join', inputs: {STRING1: txt('Chapter '), STRING2: {block: {type: 'data_variable', fields: {VARIABLE: 'chapter'}}}}}},
                          X: num(0),
                          Y: num(-110),
                          WIDTH: num(420),
                        },
                        next: {
                          block: {
                            type: 'tts_speak',
                            fields: {ENGINE: eng},
                            inputs: {TEXT: {block: {type: 'operator_join', inputs: {STRING1: txt('Chapter '), STRING2: {block: {type: 'data_variable', fields: {VARIABLE: 'chapter'}}}}}}},
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 260,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'chapter'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'tts_speak',
                    fields: {ENGINE: eng},
                    inputs: {TEXT: txt(`Next page of ${entry.title}!`)},
                    next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Story page spoken aloud!'), SECS: num(2)}}},
                  },
                },
              },
            },
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenthisspriteclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'tts_speak',
                fields: {ENGINE: eng},
                inputs: {TEXT: txt(`Let us explore ${entry.title} together!`)},
                next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Press Space for next chapter!'), SECS: num(2)}}},
              },
            },
          },
        ],
      };
    }

    case 'ai_npcs':
      return {
        variables: [{id: 'var_mood', name: 'mood', value: 'ready', visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'ai_set_provider',
                fields: {PROVIDER: 'pollinations'},
                next: {
                  block: {
                    type: 'text_engine_box',
                    inputs: {
                      TEXT: txt(`${entry.title} · SPACE OR CLICK TO CHAT!`),
                      X: num(0),
                      Y: num(-110),
                      WIDTH: num(420),
                    },
                    next: {
                      block: {
                        type: 'control_forever',
                        inputs: {
                          SUBSTACK: {
                            block: {
                              type: 'control_if',
                              inputs: {
                                CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                SUBSTACK: {block: {type: 'motion_changexby', inputs: {DX: num(5)}}},
                              },
                              next: {
                                block: {
                                  type: 'control_if',
                                  inputs: {
                                    CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                    SUBSTACK: {block: {type: 'motion_changexby', inputs: {DX: num(-5)}}},
                                  },
                                  next: {
                                    block: {
                                      type: 'control_if',
                                      inputs: {
                                        CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'up arrow'}}},
                                        SUBSTACK: {block: {type: 'motion_changeyby', inputs: {DY: num(5)}}},
                                      },
                                      next: {
                                        block: {
                                          type: 'control_if',
                                          inputs: {
                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'down arrow'}}},
                                            SUBSTACK: {block: {type: 'motion_changeyby', inputs: {DY: num(-5)}}},
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'sensing_askandwait',
                inputs: {QUESTION: txt(`Ask ${entry.title} Guide anything!`)},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'mood'},
                    inputs: {VALUE: {block: {type: 'ai_classify', inputs: {TEXT: {block: {type: 'sensing_answer'}}}}}},
                    next: {
                      block: {
                        type: 'ai_character_dialogue',
                        fields: {MOOD: 'happy'},
                        inputs: {
                          CHARACTER: txt('Guide Bot'),
                          PROMPT: {block: {type: 'sensing_answer'}},
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 260,
            next: {
              block: {
                type: 'sensing_askandwait',
                inputs: {QUESTION: txt('What quest should we try?')},
                next: {
                  block: {
                    type: 'ai_character_dialogue',
                    fields: {MOOD: 'heroic'},
                    inputs: {CHARACTER: txt('Guide Bot'), PROMPT: {block: {type: 'sensing_answer'}}},
                  },
                },
              },
            },
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenthisspriteclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'particles_burst',
                fields: {COLOR: '#6366F1'},
                inputs: {COUNT: num(8)},
                next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Press Space to talk with AI!'), SECS: num(2)}}},
              },
            },
          },
        ],
      };

    case 'kudwasm':
      return {
        variables: [
          {id: 'var_inputN', name: 'inputN', value: 6 + (idx % 7), visible: true},
          {id: 'var_wasmResult', name: 'wasmResult', value: 0, visible: true},
        ],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'kudwasm_init',
                next: {
                  block: {
                    type: 'kudwasm_watch',
                    fields: {VAR_NAME: 'wasmResult'},
                    next: {
                      block: {
                        type: 'data_setvariableto',
                        fields: {VARIABLE: 'wasmResult'},
                        inputs: {
                          VALUE: {
                            block: {
                              type: 'kudwasm_call',
                              fields: {FN: idx % 2 === 0 ? 'fib' : 'mul'},
                              inputs: {A: {block: {type: 'data_variable', fields: {VARIABLE: 'inputN'}}}, B: num(3 + (idx % 5))},
                            },
                          },
                        },
                        next: {
                          block: {
                            type: 'kudwasm_mem_write',
                            inputs: {ADDR: num(0), VAL: {block: {type: 'data_variable', fields: {VARIABLE: 'wasmResult'}}}},
                            next: {
                              block: {
                                type: 'text_engine_draw',
                                inputs: {TEXT: txt(`${upperTitle} · UP/DOWN/SPACE: WASM`), X: num(0), Y: num(-155)},
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'up arrow'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'inputN'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'wasmResult'},
                    inputs: {
                      VALUE: {
                        block: {
                          type: 'kudwasm_call',
                          fields: {FN: idx % 2 === 0 ? 'fib' : 'mul'},
                          inputs: {A: {block: {type: 'data_variable', fields: {VARIABLE: 'inputN'}}}, B: num(3 + (idx % 5))},
                        },
                      },
                    },
                    next: {
                      block: {
                        type: 'kudwasm_mem_write',
                        inputs: {ADDR: num(0), VAL: {block: {type: 'data_variable', fields: {VARIABLE: 'wasmResult'}}}},
                        next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'pop'}}},
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 220,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'inputN'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'wasmResult'},
                    inputs: {
                      VALUE: {
                        block: {
                          type: 'kudwasm_call',
                          fields: {FN: 'add'},
                          inputs: {A: {block: {type: 'data_variable', fields: {VARIABLE: 'inputN'}}}, B: num(10)},
                        },
                      },
                    },
                    next: {block: {type: 'particles_burst', fields: {COLOR: '#2563EB'}, inputs: {COUNT: num(8)}}},
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 410,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'inputN'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'wasmResult'},
                    inputs: {
                      VALUE: {
                        block: {
                          type: 'kudwasm_call',
                          fields: {FN: 'mul'},
                          inputs: {A: {block: {type: 'data_variable', fields: {VARIABLE: 'inputN'}}}, B: num(4)},
                        },
                      },
                    },
                    next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'coin'}}},
                  },
                },
              },
            },
          },
        ],
        partnerBlocks: [],
      };

    case 'music':
      return {
        variables: [{id: 'var_beats', name: 'beats', value: 0, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'text_engine_draw',
                inputs: {TEXT: txt(`${upperTitle} · KEYS: SPACE / ARROWS / CLICK!`), X: num(0), Y: num(-155)},
                next: {
                  block: {
                    type: 'data_changevariableby',
                    fields: {VARIABLE: 'beats'},
                    inputs: {VALUE: num(1)},
                    next: {
                      block: {
                        type: 'sound_playnote',
                        inputs: {NOTE: num(60 + (idx % 8)), BEATS: num(0.25)},
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 360,
            y: 24,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'beats'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'particles_burst',
                    fields: {COLOR: '#2563EB'},
                    inputs: {COUNT: num(8)},
                    next: {
                      block: {
                        type: 'sound_playdrum',
                        fields: {DRUM: 'kick'},
                        inputs: {BEATS: num(0.25)},
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'up arrow'},
            x: 360,
            y: 180,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'beats'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'sound_playnote',
                    inputs: {NOTE: num(64 + (idx % 5)), BEATS: num(0.25)},
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'right arrow'},
            x: 360,
            y: 330,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'beats'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'sound_playdrum',
                    fields: {DRUM: 'snare'},
                    inputs: {BEATS: num(0.25)},
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 24,
            y: 200,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'beats'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'motion_turnright',
                    inputs: {DEGREES: num(20)},
                    next: {
                      block: {
                        type: 'sound_play',
                        fields: {SOUND_MENU: 'coin'},
                      },
                    },
                  },
                },
              },
            },
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenthisspriteclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'beats'},
                inputs: {VALUE: num(1)},
                next: {
                  block: {
                    type: 'sound_playdrum',
                    fields: {DRUM: 'clap'},
                    inputs: {BEATS: num(0.25)},
                  },
                },
              },
            },
          },
        ],
      };

    case 'quiz':
      return {
        variables: [
          {id: 'var_score', name: 'score', value: 0, visible: true},
          {id: 'var_question', name: 'question', value: 'Click Run or Space!', visible: true},
          {id: 'var_answer', name: 'correctAnswer', value: '', visible: false},
        ],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'api_http_get',
                inputs: {URL: txt('/api/mahigo/trivia')},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'question'},
                    inputs: {VALUE: {block: {type: 'api_json_path', inputs: {PATH: txt('question'), JSON: {block: {type: 'api_last_response'}}}}}},
                    next: {
                      block: {
                        type: 'data_setvariableto',
                        fields: {VARIABLE: 'correctAnswer'},
                        inputs: {VALUE: {block: {type: 'api_json_path', inputs: {PATH: txt('answer'), JSON: {block: {type: 'api_last_response'}}}}}},
                        next: {
                          block: {
                            type: 'text_engine_box',
                            inputs: {TEXT: {block: {type: 'data_variable', fields: {VARIABLE: 'question'}}}, X: num(0), Y: num(-110), WIDTH: num(420)},
                            next: {
                              block: {
                                type: 'sensing_askandwait',
                                inputs: {QUESTION: txt('Type your answer below!')},
                                next: {
                                  block: {
                                    type: 'control_if_else',
                                    inputs: {
                                      CONDITION: {
                                        block: {
                                          type: 'operator_contains',
                                          inputs: {
                                            STRING1: {block: {type: 'sensing_answer'}},
                                            STRING2: {block: {type: 'data_variable', fields: {VARIABLE: 'correctAnswer'}}},
                                          },
                                        },
                                      },
                                      SUBSTACK: {
                                        block: {
                                          type: 'sound_play',
                                          fields: {SOUND_MENU: 'victory'},
                                          next: {
                                            block: {
                                              type: 'data_changevariableby',
                                              fields: {VARIABLE: 'score'},
                                              inputs: {VALUE: num(10)},
                                              next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Correct! +10 Points!'), SECS: num(2)}}},
                                            },
                                          },
                                        },
                                      },
                                      SUBSTACK2: {
                                        block: {
                                          type: 'looks_sayforsecs',
                                          inputs: {
                                            MESSAGE: {block: {type: 'operator_join', inputs: {STRING1: txt('Answer: '), STRING2: {block: {type: 'data_variable', fields: {VARIABLE: 'correctAnswer'}}}}}},
                                            SECS: num(2.5),
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'api_http_get',
                inputs: {URL: txt('/api/mahigo/trivia')},
                next: {
                  block: {
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'question'},
                    inputs: {VALUE: {block: {type: 'api_json_path', inputs: {PATH: txt('question'), JSON: {block: {type: 'api_last_response'}}}}}},
                    next: {
                      block: {
                        type: 'text_engine_box',
                        inputs: {TEXT: {block: {type: 'data_variable', fields: {VARIABLE: 'question'}}}, X: num(0), Y: num(-110), WIDTH: num(420)},
                        next: {block: {type: 'sensing_askandwait', inputs: {QUESTION: txt('New trivia! Type your answer:')}}},
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 260,
            next: {
              block: {
                type: 'sensing_askandwait',
                inputs: {QUESTION: txt('Quick bonus: What is 7 + 5?')},
                next: {
                  block: {
                    type: 'control_if',
                    inputs: {
                      CONDITION: {block: {type: 'operator_equals', inputs: {OPERAND1: {block: {type: 'sensing_answer'}}, OPERAND2: txt('12')}}},
                      SUBSTACK: {
                        block: {
                          type: 'data_changevariableby',
                          fields: {VARIABLE: 'score'},
                          inputs: {VALUE: num(10)},
                          next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'coin'}}},
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        ],
        partnerBlocks: [],
      };

    case 'space':
      return {
        variables: [{id: 'var_score', name: 'score', value: 0, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'motion_gotoxy',
                inputs: {X: num(-110), Y: num(10)},
                next: {
                  block: {
                    type: 'text_engine_draw',
                    inputs: {TEXT: txt(`${upperTitle} · ARROWS/WASD + SPACE`), X: num(0), Y: num(-155)},
                    next: {
                      block: {
                        type: 'control_forever',
                        inputs: {
                          SUBSTACK: {
                            block: {
                              type: 'control_if',
                              inputs: {
                                CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'up arrow'}}},
                                SUBSTACK: {
                                  block: {
                                    type: 'motion_movesteps',
                                    inputs: {STEPS: num(speed + 2)},
                                    next: {block: {type: 'particles_trail', fields: {COLOR: '#38BDF8'}}},
                                  },
                                },
                              },
                              next: {
                                block: {
                                  type: 'control_if',
                                  inputs: {
                                    CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'down arrow'}}},
                                    SUBSTACK: {block: {type: 'motion_movesteps', inputs: {STEPS: num(-3)}}},
                                  },
                                  next: {
                                    block: {
                                      type: 'control_if',
                                      inputs: {
                                        CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                        SUBSTACK: {block: {type: 'motion_turnleft', inputs: {DEGREES: num(6)}}},
                                      },
                                      next: {
                                        block: {
                                          type: 'control_if',
                                          inputs: {
                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                            SUBSTACK: {block: {type: 'motion_turnright', inputs: {DEGREES: num(6)}}},
                                          },
                                          next: {block: {type: 'motion_ifonedgebounce'}},
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'motion_movesteps',
                inputs: {STEPS: num(22)},
                next: {
                  block: {
                    type: 'motion_ifonedgebounce',
                    next: {
                      block: {
                        type: 'sound_play',
                        fields: {SOUND_MENU: 'laser'},
                        next: {block: {type: 'particles_burst', fields: {COLOR: '#F59E0B'}, inputs: {COUNT: num(10)}}},
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 340,
            next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Fly with Arrows/WASD + Space Boost!'), SECS: num(2)}}},
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'control_forever',
                inputs: {
                  SUBSTACK: {
                    block: {
                      type: 'motion_movesteps',
                      inputs: {STEPS: num(2)},
                      next: {
                        block: {
                          type: 'motion_turnright',
                          inputs: {DEGREES: num(2)},
                          next: {
                            block: {
                              type: 'motion_ifonedgebounce',
                              next: {
                                block: {
                                  type: 'control_if',
                                  inputs: {
                                    CONDITION: {block: {type: 'sensing_touchingobject', fields: {TOUCHINGOBJECTMENU: heroSprite.name}}},
                                    SUBSTACK: {
                                      block: {
                                        type: 'sound_play',
                                        fields: {SOUND_MENU: 'coin'},
                                        next: {
                                          block: {
                                            type: 'data_changevariableby',
                                            fields: {VARIABLE: 'score'},
                                            inputs: {VALUE: num(25)},
                                            next: {
                                              block: {
                                                type: 'particles_popup',
                                                fields: {COLOR: '#1D4ED8'},
                                                inputs: {TEXT: txt('+25')},
                                                next: {block: {type: 'motion_goto', fields: {TO: '_random_'}}},
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        ],
      };

    case 'arcade':
    default:
      return {
        variables: [{id: 'var_score', name: 'score', value: 0, visible: true}],
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'motion_gotoxy',
                inputs: {X: num(-90), Y: num(0)},
                next: {
                  block: {
                    type: 'text_engine_draw',
                    inputs: {TEXT: txt(`${upperTitle} · ARROWS/WASD + SPACE`), X: num(0), Y: num(-155)},
                    next: {
                      block: {
                        type: 'control_forever',
                        inputs: {
                          SUBSTACK: {
                            block: {
                              type: 'control_if',
                              inputs: {
                                CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'up arrow'}}},
                                SUBSTACK: {block: {type: 'motion_changeyby', inputs: {DY: num(speed)}}},
                              },
                              next: {
                                block: {
                                  type: 'control_if',
                                  inputs: {
                                    CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'down arrow'}}},
                                    SUBSTACK: {block: {type: 'motion_changeyby', inputs: {DY: num(-speed)}}},
                                  },
                                  next: {
                                    block: {
                                      type: 'control_if',
                                      inputs: {
                                        CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                        SUBSTACK: {
                                          block: {
                                            type: 'motion_pointindirection',
                                            inputs: {DIRECTION: num(90)},
                                            next: {block: {type: 'motion_changexby', inputs: {DX: num(speed)}}},
                                          },
                                        },
                                      },
                                      next: {
                                        block: {
                                          type: 'control_if',
                                          inputs: {
                                            CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'left arrow'}}},
                                            SUBSTACK: {
                                              block: {
                                                type: 'motion_pointindirection',
                                                inputs: {DIRECTION: num(-90)},
                                                next: {block: {type: 'motion_changexby', inputs: {DX: num(-speed)}}},
                                              },
                                            },
                                          },
                                          next: {
                                            block: {
                                              type: 'motion_ifonedgebounce',
                                              next: {block: {type: 'particles_trail', fields: {COLOR: '#38BDF8'}}},
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'motion_movesteps',
                inputs: {STEPS: num(18)},
                next: {
                  block: {
                    type: 'motion_ifonedgebounce',
                    next: {
                      block: {
                        type: 'sound_play',
                        fields: {SOUND_MENU: 'jump'},
                        next: {
                          block: {
                            type: 'particles_burst',
                            fields: {COLOR: '#2563EB'},
                            inputs: {COUNT: num(10)},
                            next: {block: {type: 'looks_nextcostume'}},
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 350,
            next: {block: {type: 'looks_sayforsecs', inputs: {MESSAGE: txt('Use Arrows/WASD to catch the target!'), SECS: num(2)}}},
          },
        ],
        partnerBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'control_forever',
                inputs: {
                  SUBSTACK: {
                    block: {
                      type: 'motion_movesteps',
                      inputs: {STEPS: num(1 + (idx % 2))},
                      next: {
                        block: {
                          type: 'motion_turnright',
                          inputs: {DEGREES: num((turnDeg % 5) + 1)},
                          next: {
                            block: {
                              type: 'motion_ifonedgebounce',
                              next: {
                                block: {
                                  type: 'control_if',
                                  inputs: {
                                    CONDITION: {block: {type: 'sensing_touchingobject', fields: {TOUCHINGOBJECTMENU: heroSprite.name}}},
                                    SUBSTACK: {
                                      block: {
                                        type: 'sound_play',
                                        fields: {SOUND_MENU: 'coin'},
                                        next: {
                                          block: {
                                            type: 'data_changevariableby',
                                            fields: {VARIABLE: 'score'},
                                            inputs: {VALUE: num(10)},
                                            next: {
                                              block: {
                                                type: 'particles_popup',
                                                fields: {COLOR: '#1D4ED8'},
                                                inputs: {TEXT: txt('+10')},
                                                next: {block: {type: 'motion_goto', fields: {TO: '_random_'}}},
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: 'event_whenthisspriteclicked',
            x: 380,
            y: 24,
            next: {
              block: {
                type: 'data_changevariableby',
                fields: {VARIABLE: 'score'},
                inputs: {VALUE: num(5)},
                next: {block: {type: 'sound_play', fields: {SOUND_MENU: 'coin'}}},
              },
            },
          },
        ],
      };
  }
}

export function buildTemplateProject(entry: TemplateCatalogEntry): MahigoProject {
  if (entry.id === 'ocean') return createOceanDasherProject();
  if (entry.id === 'pen') return createPenSpiralProject();
  if (entry.id === 'api') return createApiVoiceTriviaProject();
  if (entry.id === 'kudwasm') return createKudWasmPhysicsProject();

  const hero = cloneSpriteAsset(entry.spriteKey);
  const partner = cloneSpriteAsset(entry.secondarySpriteKey);
  const {heroBlocks, partnerBlocks, variables} = makeWorkspaceForEntry(entry);

  const baseProject: MahigoProject = {
    id: `tpl-${entry.id}`,
    title: entry.title,
    author: 'Mahigo Gamulars',
    publisher: 'Mahigo Gamulars',
    description: entry.description,
    activeExtensions: [...entry.extensions],
    variables,
    lists: [],
    customProcedures: [],
    customApis: entry.category === 'quiz'
      ? [
          {
            id: 'api_trivia',
            name: 'trivia',
            method: 'GET',
            url: '/api/mahigo/trivia',
            headers: {},
            sampleBody: '{}',
            lastStatus: null,
            lastResponse: '',
          },
        ]
      : [],
    addons: {
      ...DEFAULT_SCRATCH_ADDONS,
      theme: entry.theme,
    },
    targets: [
      {
        id: 'stage',
        name: 'Stage',
        isStage: true,
        x: 0,
        y: 0,
        direction: 90,
        size: 100,
        visible: true,
        draggable: false,
        rotationStyle: 'all around',
        currentCostume: entry.backdropIndex % BUILTIN_BACKDROPS.length,
        costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
        sounds: [],
        volume: 100,
        layerOrder: 0,
        workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
      },
      {
        id: `sprite-hero-${entry.index}`,
        name: hero.name,
        isStage: false,
        x: -60,
        y: 10,
        direction: 90,
        size: 100,
        visible: true,
        draggable: false,
        rotationStyle: 'left-right',
        currentCostume: 0,
        costumes: hero.costumes,
        sounds: hero.sounds,
        volume: 100,
        layerOrder: 2,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: heroBlocks,
          },
        },
      },
      {
        id: `sprite-partner-${entry.index}`,
        name: `${partner.name} II`,
        isStage: false,
        x: 110,
        y: -30,
        direction: 90,
        size: 85,
        visible: true,
        draggable: false,
        rotationStyle: 'all around',
        currentCostume: 0,
        costumes: partner.costumes,
        sounds: partner.sounds,
        volume: 100,
        layerOrder: 1,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: partnerBlocks,
          },
        },
      },
    ],
  };

  if (entry.theme !== 'azure') {
    return recolorProjectForTheme(baseProject, 'azure', entry.theme);
  }
  return baseProject;
}

export function createTemplateProjectById(id: string): MahigoProject {
  const found = TEMPLATE_CATALOG.find((e) => e.id === id) ?? TEMPLATE_CATALOG[0];
  return buildTemplateProject(found);
}

export function filterTemplateCatalog(
  query: string,
  category: TemplateCategoryId | 'all' = 'all',
  difficulty: TemplateDifficulty | 'all' = 'all',
): TemplateCatalogEntry[] {
  const q = query.trim().toLowerCase();
  return TEMPLATE_CATALOG.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (difficulty !== 'all' && entry.difficulty !== difficulty) return false;
    if (!q) return true;
    return (
      entry.title.toLowerCase().includes(q) ||
      entry.description.toLowerCase().includes(q) ||
      entry.categoryLabel.toLowerCase().includes(q) ||
      entry.extensions.some((ext) => ext.toLowerCase().includes(q)) ||
      String(entry.index) === q
    );
  });
}
