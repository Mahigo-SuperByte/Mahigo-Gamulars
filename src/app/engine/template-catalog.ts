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
    description: 'Watch Cobalt Bot sketch a crisp blue kaleidoscope spiral using Pen and KudWasm!',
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
    description: 'Fetches live questions from Mahigo Trivia API, renders Text Engine dialog boxes, and responds to voice!',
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
    description: 'Bouncing Azure Orb powered by Physics Gravity, Particle FX, and live KudWasm WebAssembly memory writes.',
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
  varName: string;
} {
  const idx = entry.index;
  const speed = 2 + (idx % 5);
  const turnDeg = 12 + (idx % 30);
  const upperTitle = entry.title.toUpperCase().slice(0, 22);

  switch (entry.category) {
    case 'simple3d': {
      const shapes = ['house', 'tree', 'box', 'pyramid', 'cone', 'donut', 'ball'];
      const shape = shapes[idx % shapes.length];
      return {
        varName: 'objects3D',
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
                                type: 'text_engine_draw',
                                inputs: {TEXT: txt(upperTitle), X: num(0), Y: num(150)},
                                next: {
                                  block: {
                                    type: 'control_forever',
                                    inputs: {
                                      SUBSTACK: {
                                        block: {
                                          type: 'simple3d_spin_thing',
                                          inputs: {NAME: txt('center'), ANGLE: num(4 + (idx % 4))},
                                          next: {
                                            block: {
                                              type: 'data_setvariableto',
                                              fields: {VARIABLE: 'objects3D'},
                                              inputs: {VALUE: {block: {type: 'simple3d_count'}}},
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
        partnerBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'motion_gotoxy',
                inputs: {X: num(140), Y: num(-110)},
              },
            },
          },
        ],
      };
    }

    case 'pen_art':
      return {
        varName: 'steps',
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
                                inputs: {TEXT: txt(upperTitle), X: num(0), Y: num(150)},
                                next: {
                                  block: {
                                    type: 'control_repeat',
                                    inputs: {
                                      TIMES: num(36 + (idx % 24)),
                                      SUBSTACK: {
                                        block: {
                                          type: 'motion_movesteps',
                                          inputs: {STEPS: {block: {type: 'data_variable', fields: {VARIABLE: 'steps'}}}},
                                          next: {
                                            block: {
                                              type: 'motion_turnright',
                                              inputs: {DEGREES: num(25 + (idx % 45))},
                                              next: {
                                                block: {
                                                  type: 'data_changevariableby',
                                                  fields: {VARIABLE: 'steps'},
                                                  inputs: {VALUE: num(2)},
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
        ],
        partnerBlocks: [],
      };

    case 'physics':
      return {
        varName: 'bounces',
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
        partnerBlocks: [],
      };

    case 'tts_stories': {
      const engines = ['webspeech', 'google', 'bing'];
      const eng = engines[idx % engines.length];
      return {
        varName: 'chapter',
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
                          TEXT: txt(`Welcome to ${entry.title}!`),
                          X: num(0),
                          Y: num(-110),
                          WIDTH: num(420),
                        },
                        next: {
                          block: {
                            type: 'tts_speak',
                            fields: {ENGINE: eng},
                            inputs: {TEXT: txt(`Hello explorer! Welcome to ${entry.title}.`)},
                            next: {
                              block: {
                                type: 'looks_sayforsecs',
                                inputs: {MESSAGE: txt(`Story ${entry.title} ready!`), SECS: num(2.5)},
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
        partnerBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'motion_gotoxy',
                inputs: {X: num(110), Y: num(10)},
              },
            },
          },
        ],
      };
    }

    case 'ai_npcs':
      return {
        varName: 'mood',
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
                    type: 'data_setvariableto',
                    fields: {VARIABLE: 'mood'},
                    inputs: {
                      VALUE: {
                        block: {
                          type: 'ai_classify',
                          inputs: {TEXT: txt(`Excited to explore ${entry.title}!`)},
                        },
                      },
                    },
                    next: {
                      block: {
                        type: 'text_engine_box',
                        inputs: {
                          TEXT: txt(`${entry.title} AI Companion Ready!`),
                          X: num(0),
                          Y: num(-110),
                          WIDTH: num(410),
                        },
                        next: {
                          block: {
                            type: 'ai_character_dialogue',
                            fields: {MOOD: 'friendly'},
                            inputs: {
                              CHARACTER: txt('Guide Bot'),
                              PROMPT: txt(`Give a fun 1-sentence quest for ${entry.title}`),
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
        partnerBlocks: [],
      };

    case 'kudwasm':
      return {
        varName: 'wasmResult',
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
                              inputs: {A: num(6 + (idx % 7)), B: num(3 + (idx % 5))},
                            },
                          },
                        },
                        next: {
                          block: {
                            type: 'kudwasm_mem_write',
                            inputs: {
                              ADDR: num(0),
                              VAL: {block: {type: 'data_variable', fields: {VARIABLE: 'wasmResult'}}},
                            },
                            next: {
                              block: {
                                type: 'text_engine_draw',
                                inputs: {TEXT: txt(upperTitle), X: num(0), Y: num(145)},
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
        partnerBlocks: [],
      };

    case 'music':
      return {
        varName: 'beats',
        heroBlocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: {
                type: 'text_engine_draw',
                inputs: {TEXT: txt(upperTitle), X: num(0), Y: num(145)},
                next: {
                  block: {
                    type: 'control_repeat',
                    inputs: {
                      TIMES: num(8),
                      SUBSTACK: {
                        block: {
                          type: 'sound_playnote',
                          inputs: {NOTE: num(55 + (idx % 12)), BEATS: num(0.25)},
                          next: {
                            block: {
                              type: 'data_changevariableby',
                              fields: {VARIABLE: 'beats'},
                              inputs: {VALUE: num(1)},
                              next: {
                                block: {
                                  type: 'particles_burst',
                                  fields: {COLOR: '#2563EB'},
                                  inputs: {COUNT: num(6)},
                                  next: {
                                    block: {
                                      type: 'motion_turnright',
                                      inputs: {DEGREES: num(15)},
                                      next: {
                                        block: {
                                          type: 'control_wait',
                                          inputs: {DURATION: num(0.25)},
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
        partnerBlocks: [],
      };

    case 'quiz':
      return {
        varName: 'question',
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
                    inputs: {
                      VALUE: {
                        block: {
                          type: 'api_json_path',
                          inputs: {PATH: txt('question'), JSON: {block: {type: 'api_last_response'}}},
                        },
                      },
                    },
                    next: {
                      block: {
                        type: 'text_engine_box',
                        inputs: {
                          TEXT: {block: {type: 'data_variable', fields: {VARIABLE: 'question'}}},
                          X: num(0),
                          Y: num(-110),
                          WIDTH: num(420),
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
        varName: 'distance',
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
                    inputs: {TEXT: txt(upperTitle), X: num(0), Y: num(148)},
                    next: {
                      block: {
                        type: 'control_forever',
                        inputs: {
                          SUBSTACK: {
                            block: {
                              type: 'motion_movesteps',
                              inputs: {STEPS: num(speed)},
                              next: {
                                block: {
                                  type: 'motion_turnright',
                                  inputs: {DEGREES: num(2 + (idx % 4))},
                                  next: {
                                    block: {
                                      type: 'motion_ifonedgebounce',
                                      next: {
                                        block: {
                                          type: 'particles_trail',
                                          fields: {COLOR: '#38BDF8'},
                                          next: {
                                            block: {
                                              type: 'data_changevariableby',
                                              fields: {VARIABLE: 'distance'},
                                              inputs: {VALUE: num(1)},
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
        partnerBlocks: [],
      };

    case 'arcade':
    default:
      return {
        varName: 'score',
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
                    inputs: {TEXT: txt(upperTitle), X: num(0), Y: num(148)},
                    next: {
                      block: {
                        type: 'control_forever',
                        inputs: {
                          SUBSTACK: {
                            block: {
                              type: 'motion_movesteps',
                              inputs: {STEPS: num(speed)},
                              next: {
                                block: {
                                  type: 'motion_turnright',
                                  inputs: {DEGREES: num(turnDeg % 7)},
                                  next: {
                                    block: {
                                      type: 'motion_ifonedgebounce',
                                      next: {
                                        block: {
                                          type: 'particles_trail',
                                          fields: {COLOR: '#38BDF8'},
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
                      type: 'motion_turnright',
                      inputs: {DEGREES: num(4)},
                    },
                  },
                },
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
  const {heroBlocks, partnerBlocks, varName} = makeWorkspaceForEntry(entry);

  const baseProject: MahigoProject = {
    id: `tpl-${entry.id}`,
    title: entry.title,
    author: 'Mahigo Gamulars',
    publisher: 'Mahigo Gamulars',
    description: entry.description,
    activeExtensions: [...entry.extensions],
    variables: [
      {id: `var_${varName}`, name: varName, value: varName === 'steps' ? 4 : 0, visible: true},
    ],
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
