import {
  BUILTIN_BACKDROPS,
  BUILTIN_SPRITE_LIBRARY,
  BuiltinSpriteEntry,
  SpriteBehaviorPreset,
} from './sprite-assets';
import {recolorProjectForTheme} from './themes';
import {MahigoProject, MahigoThemeId, ProjectTarget} from './types';

export type GloryControlMode = 'arrows_wasd' | 'platformer' | 'shooter' | 'mouse';
export type GloryDifficultyId = 'chill' | 'arcade' | 'turbo';

export interface SpriteCollectionPack {
  id: string;
  name: string;
  genre: string;
  description: string;
  defaultTitle: string;
  heroKey: string;
  collectibleKey: string;
  enemyKey: string;
  bonusKey: string;
  spriteKeys: string[];
  backdropId: string;
  defaultControlMode: GloryControlMode;
}

export interface GloryGameBuildConfig {
  title: string;
  collectionId?: string;
  heroKey: string;
  collectibleKey: string;
  enemyKey: string;
  bonusKey?: string;
  backdropId: string;
  controlMode: GloryControlMode;
  difficulty: GloryDifficultyId;
  targetScore: number;
  theme?: MahigoThemeId;
}

export const SPRITE_BEHAVIOR_OPTIONS: {id: SpriteBehaviorPreset; label: string; hint: string}[] = [
  {id: 'hero_arrows', label: 'Hero (Arrows / WASD)', hint: '4-way steering + Spacebar FX'},
  {id: 'hero_platformer', label: 'Platformer Jumper', hint: 'Left/Right + Jump leap boost'},
  {id: 'hero_shooter', label: 'Space Shooter', hint: 'Steer + Spacebar laser score'},
  {id: 'hero_mouse', label: 'Mouse Follower', hint: 'Points and glides toward cursor'},
  {id: 'collectible', label: 'Collectible (+10)', hint: 'Spins and scores +10 on touch'},
  {id: 'patrol', label: 'Patrol Hazard', hint: 'Sweeps stage and bounces on edge'},
  {id: 'bouncer', label: 'Bouncer', hint: 'Diagonal glide + edge bounce'},
  {id: 'basic', label: 'Basic Starter', hint: 'When Blue Flag Clicked starter'},
];

export const SPRITE_COLLECTIONS: SpriteCollectionPack[] = [
  {
    id: 'ocean-glory',
    name: 'Ocean Glory Squad',
    genre: 'Underwater Arcade',
    description: 'Steer the Mahigo Sub through deep currents, scoop Star Pearls, and dodge Reef Sharks.',
    defaultTitle: 'Deep Pearl Glory',
    heroKey: 'submarine',
    collectibleKey: 'pearl',
    enemyKey: 'shark',
    bonusKey: 'jelly',
    spriteKeys: ['submarine', 'pearl', 'shark', 'jelly'],
    backdropId: 'bg-ocean',
    defaultControlMode: 'arrows_wasd',
  },
  {
    id: 'galactic-fleet',
    name: 'Galactic Space Fleet',
    genre: 'Space Shooter',
    description: 'Pilot Sky Rocket past Crater Meteors and Scout Saucers while firing Spacebar plasma bursts.',
    defaultTitle: 'Nebula Glory Blitz',
    heroKey: 'rocket',
    collectibleKey: 'orb',
    enemyKey: 'meteor',
    bonusKey: 'ufo',
    spriteKeys: ['rocket', 'orb', 'meteor', 'ufo'],
    backdropId: 'bg-space',
    defaultControlMode: 'shooter',
  },
  {
    id: 'dungeon-party',
    name: 'Dungeon Quest Party',
    genre: 'Fantasy Quest',
    description: 'Charge into the stone keep as Azure Knight to claim the Glory Trophy from Ember Drake.',
    defaultTitle: 'Dragon Keep Glory',
    heroKey: 'knight',
    collectibleKey: 'trophy',
    enemyKey: 'dragon',
    bonusKey: 'slime',
    spriteKeys: ['knight', 'trophy', 'dragon', 'slime'],
    backdropId: 'bg-dungeon',
    defaultControlMode: 'arrows_wasd',
  },
  {
    id: 'cyber-circuit',
    name: 'Cyber Neon Circuit',
    genre: 'Synth Runner',
    description: 'Zip Cobalt Bot along glowing grid lanes collecting Glory Gems and dodging Hover Drones.',
    defaultTitle: 'Cyber Bot Run',
    heroKey: 'robot',
    collectibleKey: 'gem',
    enemyKey: 'drone',
    bonusKey: 'laserbolt',
    spriteKeys: ['robot', 'gem', 'drone', 'laserbolt'],
    backdropId: 'bg-cyber',
    defaultControlMode: 'arrows_wasd',
  },
  {
    id: 'pixel-meadow',
    name: 'Pixel Cat Adventure',
    genre: 'Platform Hop',
    description: 'Bounce across the meadow as Pixel Cat, grab spinning Gold Coins, and leap past Phantoms.',
    defaultTitle: 'Pixel Cat Glory',
    heroKey: 'ninjacat',
    collectibleKey: 'coin',
    enemyKey: 'ghost',
    bonusKey: 'platform',
    spriteKeys: ['ninjacat', 'coin', 'ghost', 'platform'],
    backdropId: 'bg-meadow',
    defaultControlMode: 'platformer',
  },
  {
    id: 'turbo-rally',
    name: 'Turbo Street Rally',
    genre: 'Blueprint Racer',
    description: 'Drift Turbo Kart across the blueprint track, dodge Hazard Spikes, and win the cup.',
    defaultTitle: 'Turbo Glory GP',
    heroKey: 'racer',
    collectibleKey: 'trophy',
    enemyKey: 'spike',
    bonusKey: 'crate',
    spriteKeys: ['racer', 'trophy', 'spike', 'crate'],
    backdropId: 'bg-blueprint',
    defaultControlMode: 'arrows_wasd',
  },
  {
    id: 'arcane-warp',
    name: 'Arcane Warp Keep',
    genre: 'Cursor Magic',
    description: 'Guide Prism Mage with your mouse to unlock Master Keys while Warp Gates swirl.',
    defaultTitle: 'Prism Spell Glory',
    heroKey: 'wizard',
    collectibleKey: 'key',
    enemyKey: 'ghost',
    bonusKey: 'portal',
    spriteKeys: ['wizard', 'key', 'ghost', 'portal'],
    backdropId: 'bg-dungeon',
    defaultControlMode: 'mouse',
  },
  {
    id: 'astro-boss',
    name: 'Astro Boss Rush',
    genre: 'Sky Arena',
    description: 'Jet-hop through Sky Arena as Astro Hopper, collect Heart Cores, and outsmart Saucers.',
    defaultTitle: 'Sky Hopper Glory',
    heroKey: 'astronaut',
    collectibleKey: 'heart',
    enemyKey: 'ufo',
    bonusKey: 'dragon',
    spriteKeys: ['astronaut', 'heart', 'ufo', 'dragon'],
    backdropId: 'bg-sky',
    defaultControlMode: 'platformer',
  },
];

const num = (n: number) => ({shadow: {type: 'math_number', fields: {NUM: n}}});
const txt = (t: string) => ({shadow: {type: 'text', fields: {TEXT: t}}});

type BlockNode = Record<string, unknown>;

function chainBlocks(blocks: BlockNode[]): BlockNode | undefined {
  if (blocks.length === 0) return undefined;
  const cloned = blocks.map((b) => ({...b}));
  for (let i = 0; i < cloned.length - 1; i++) {
    cloned[i]['next'] = {block: cloned[i + 1]};
  }
  return cloned[0];
}

function keyIf(keyName: string, action: BlockNode): BlockNode {
  return {
    type: 'control_if',
    inputs: {
      CONDITION: {
        block: {
          type: 'sensing_keypressed',
          fields: {KEY_OPTION: keyName},
        },
      },
      SUBSTACK: {
        block: action,
      },
    },
  };
}

export function buildSpriteBehaviorWorkspace(
  behavior: SpriteBehaviorPreset,
  options?: {heroName?: string; speedSteps?: number; targetScore?: number; bannerTitle?: string},
): Record<string, unknown> {
  const heroName = options?.heroName || 'Mahigo Sub';
  const speed = options?.speedSteps ?? 3;
  const targetScore = options?.targetScore ?? 100;
  const banner = options?.bannerTitle || '';

  const introHeader: BlockNode[] = banner
    ? [
        {type: 'kudwasm_init'},
        {type: 'text_engine_set_font', fields: {FONT: 'Outfit'}, inputs: {SIZE: num(16)}},
        {
          type: 'text_engine_draw',
          inputs: {TEXT: txt(banner.toUpperCase().slice(0, 28)), X: num(0), Y: num(150)},
        },
      ]
    : [];

  if (behavior === 'hero_arrows') {
    const loopBody = chainBlocks([
      {type: 'motion_movesteps', inputs: {STEPS: num(1)}},
      {type: 'motion_ifonedgebounce'},
      {type: 'particles_trail', fields: {COLOR: '#38BDF8'}},
      keyIf('up arrow', {type: 'motion_changeyby', inputs: {DY: num(6)}}),
      keyIf('down arrow', {type: 'motion_changeyby', inputs: {DY: num(-6)}}),
      keyIf('right arrow', {type: 'motion_changexby', inputs: {DX: num(6)}}),
      keyIf('left arrow', {type: 'motion_changexby', inputs: {DX: num(-6)}}),
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                ...introHeader,
                {type: 'motion_gotoxy', inputs: {X: num(-110), Y: num(0)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 360,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'looks_nextcostume'},
                {type: 'sound_play', fields: {SOUND_MENU: 'pop'}},
                {type: 'particles_burst', fields: {COLOR: '#2563EB'}, inputs: {COUNT: num(12)}},
              ]),
            },
          },
        ],
      },
    };
  }

  if (behavior === 'hero_platformer') {
    const loopBody = chainBlocks([
      {type: 'motion_ifonedgebounce'},
      {type: 'particles_trail', fields: {COLOR: '#60A5FA'}},
      keyIf('right arrow', {type: 'motion_changexby', inputs: {DX: num(7)}}),
      keyIf('left arrow', {type: 'motion_changexby', inputs: {DX: num(-7)}}),
      keyIf('up arrow', {type: 'motion_changeyby', inputs: {DY: num(8)}}),
      keyIf('down arrow', {type: 'motion_changeyby', inputs: {DY: num(-6)}}),
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                ...introHeader,
                {type: 'motion_gotoxy', inputs: {X: num(-120), Y: num(-40)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 360,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'sound_play', fields: {SOUND_MENU: 'jump'}},
                {type: 'looks_nextcostume'},
                {type: 'motion_changeyby', inputs: {DY: num(36)}},
                {type: 'particles_burst', fields: {COLOR: '#3B82F6'}, inputs: {COUNT: num(10)}},
                {type: 'control_wait', inputs: {DURATION: num(0.18)}},
                {type: 'motion_changeyby', inputs: {DY: num(-36)}},
              ]),
            },
          },
        ],
      },
    };
  }

  if (behavior === 'hero_shooter') {
    const loopBody = chainBlocks([
      {type: 'motion_ifonedgebounce'},
      {type: 'particles_trail', fields: {COLOR: '#3B82F6'}},
      keyIf('up arrow', {type: 'motion_changeyby', inputs: {DY: num(6)}}),
      keyIf('down arrow', {type: 'motion_changeyby', inputs: {DY: num(-6)}}),
      keyIf('right arrow', {type: 'motion_changexby', inputs: {DX: num(6)}}),
      keyIf('left arrow', {type: 'motion_changexby', inputs: {DX: num(-6)}}),
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                ...introHeader,
                {type: 'motion_gotoxy', inputs: {X: num(-130), Y: num(0)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 360,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'sound_play', fields: {SOUND_MENU: 'laser'}},
                {type: 'particles_burst', fields: {COLOR: '#60A5FA'}, inputs: {COUNT: num(16)}},
                {type: 'motion_movesteps', inputs: {STEPS: num(14)}},
                {type: 'data_changevariableby', fields: {VARIABLE: 'score'}, inputs: {VALUE: num(5)}},
              ]),
            },
          },
        ],
      },
    };
  }

  if (behavior === 'hero_mouse') {
    const loopBody = chainBlocks([
      {type: 'motion_pointtowards', fields: {TOWARDS: '_mouse_'}},
      {type: 'motion_movesteps', inputs: {STEPS: num(4)}},
      {type: 'motion_ifonedgebounce'},
      {type: 'particles_trail', fields: {COLOR: '#93C5FD'}},
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                ...introHeader,
                {type: 'motion_gotoxy', inputs: {X: num(-100), Y: num(0)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
          {
            type: 'event_whenkeypressed',
            fields: {KEY_OPTION: 'space'},
            x: 360,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'looks_nextcostume'},
                {type: 'particles_burst', fields: {COLOR: '#2563EB'}, inputs: {COUNT: num(14)}},
              ]),
            },
          },
        ],
      },
    };
  }

  if (behavior === 'collectible') {
    const victoryBlock: BlockNode = {
      type: 'control_if',
      inputs: {
        CONDITION: {
          block: {
            type: 'operator_gt',
            inputs: {
              OPERAND1: {block: {type: 'data_variable', fields: {VARIABLE: 'score'}}},
              OPERAND2: num(Math.max(10, targetScore - 1)),
            },
          },
        },
        SUBSTACK: {
          block: chainBlocks([
            {type: 'sound_play', fields: {SOUND_MENU: 'victory'}},
            {type: 'particles_burst', fields: {COLOR: '#2563EB'}, inputs: {COUNT: num(24)}},
            {
              type: 'looks_sayforsecs',
              inputs: {MESSAGE: txt('VICTORY! Glory Master!'), SECS: num(3)},
            },
          ]),
        },
      },
    };

    const collectBody = chainBlocks([
      {type: 'sound_play', fields: {SOUND_MENU: 'coin'}},
      {type: 'data_changevariableby', fields: {VARIABLE: 'score'}, inputs: {VALUE: num(10)}},
      {type: 'particles_popup', fields: {COLOR: '#1D4ED8'}, inputs: {TEXT: txt('+10')}},
      {type: 'motion_goto', fields: {TO: '_random_'}},
      victoryBlock,
    ]);

    const loopBody = chainBlocks([
      {type: 'motion_turnright', inputs: {DEGREES: num(3)}},
      {
        type: 'control_if',
        inputs: {
          CONDITION: {
            block: {
              type: 'sensing_touchingobject',
              fields: {TOUCHINGOBJECTMENU: heroName},
            },
          },
          SUBSTACK: {block: collectBody},
        },
      },
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'motion_gotoxy', inputs: {X: num(95), Y: num(30)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
        ],
      },
    };
  }

  if (behavior === 'patrol') {
    const hitHero = chainBlocks([
      {type: 'sound_play', fields: {SOUND_MENU: 'splash'}},
      {type: 'data_changevariableby', fields: {VARIABLE: 'lives'}, inputs: {VALUE: num(-1)}},
      {type: 'particles_popup', fields: {COLOR: '#DC2626'}, inputs: {TEXT: txt('-1 HP')}},
      {type: 'motion_gotoxy', inputs: {X: num(145), Y: num(-85)}},
    ]);

    const loopBody = chainBlocks([
      {type: 'motion_movesteps', inputs: {STEPS: num(speed)}},
      {type: 'motion_ifonedgebounce'},
      {
        type: 'control_if',
        inputs: {
          CONDITION: {
            block: {
              type: 'sensing_touchingobject',
              fields: {TOUCHINGOBJECTMENU: heroName},
            },
          },
          SUBSTACK: {block: hitHero},
        },
      },
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'motion_gotoxy', inputs: {X: num(135), Y: num(-85)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
        ],
      },
    };
  }

  if (behavior === 'bouncer') {
    const loopBody = chainBlocks([
      {type: 'motion_movesteps', inputs: {STEPS: num(speed)}},
      {type: 'motion_turnright', inputs: {DEGREES: num(2)}},
      {type: 'motion_ifonedgebounce'},
      {
        type: 'control_if',
        inputs: {
          CONDITION: {
            block: {
              type: 'sensing_touchingobject',
              fields: {TOUCHINGOBJECTMENU: heroName},
            },
          },
          SUBSTACK: {
            block: chainBlocks([
              {type: 'sound_play', fields: {SOUND_MENU: 'coin'}},
              {type: 'data_changevariableby', fields: {VARIABLE: 'score'}, inputs: {VALUE: num(20)}},
              {type: 'particles_popup', fields: {COLOR: '#2563EB'}, inputs: {TEXT: txt('+20')}},
              {type: 'motion_goto', fields: {TO: '_random_'}},
            ]),
          },
        },
      },
    ]);

    return {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'event_whenflagclicked',
            x: 24,
            y: 24,
            next: {
              block: chainBlocks([
                {type: 'motion_gotoxy', inputs: {X: num(-15), Y: num(100)}},
                {type: 'control_forever', inputs: {SUBSTACK: {block: loopBody}}},
              ]),
            },
          },
        ],
      },
    };
  }

  // Basic fallback
  return {
    blocks: {
      languageVersion: 0,
      blocks: [
        {
          type: 'event_whenflagclicked',
          x: 24,
          y: 24,
          next: {
            block: {
              type: 'motion_movesteps',
              inputs: {STEPS: num(10)},
            },
          },
        },
      ],
    },
  };
}

function findSpriteEntry(key: string): BuiltinSpriteEntry {
  return BUILTIN_SPRITE_LIBRARY.find((s) => s.key === key) ?? BUILTIN_SPRITE_LIBRARY[0];
}

function makeTargetFromEntry(
  id: string,
  name: string,
  entry: BuiltinSpriteEntry,
  opts: {
    x: number;
    y: number;
    direction?: number;
    size?: number;
    rotationStyle?: ProjectTarget['rotationStyle'];
    layerOrder: number;
    workspaceJson: Record<string, unknown>;
  },
): ProjectTarget {
  return {
    id,
    name,
    isStage: false,
    x: opts.x,
    y: opts.y,
    direction: opts.direction ?? 90,
    size: opts.size ?? 95,
    visible: true,
    draggable: false,
    rotationStyle: opts.rotationStyle ?? 'left-right',
    currentCostume: 0,
    costumes: entry.costumes.map((c) => ({...c})),
    sounds: entry.sounds.map((s) => ({...s})),
    volume: 100,
    layerOrder: opts.layerOrder,
    workspaceJson: opts.workspaceJson,
  };
}

export function buildGloryGameFromCollection(config: GloryGameBuildConfig): MahigoProject {
  const cleanTitle = config.title.trim() || 'My Glory Game';
  const heroEntry = findSpriteEntry(config.heroKey);
  const collectibleEntry = findSpriteEntry(config.collectibleKey);
  const enemyEntry = findSpriteEntry(config.enemyKey);
  const bonusEntry = config.bonusKey ? findSpriteEntry(config.bonusKey) : null;

  // Ensure unique target names if the user selected matching keys across roles
  const heroName = heroEntry.name;
  const collectibleName =
    collectibleEntry.name === heroName ? `${collectibleEntry.name} Star` : collectibleEntry.name;
  const enemyName =
    enemyEntry.name === heroName || enemyEntry.name === collectibleName
      ? `${enemyEntry.name} Rival`
      : enemyEntry.name;
  const bonusName = bonusEntry
    ? bonusEntry.name === heroName ||
      bonusEntry.name === collectibleName ||
      bonusEntry.name === enemyName
      ? `${bonusEntry.name} Bonus`
      : bonusEntry.name
    : '';

  const enemySpeed = config.difficulty === 'turbo' ? 5 : config.difficulty === 'arcade' ? 3 : 2;
  const targetScore = Math.max(20, Math.min(1000, config.targetScore || 100));

  const heroBehavior: SpriteBehaviorPreset =
    config.controlMode === 'platformer'
      ? 'hero_platformer'
      : config.controlMode === 'shooter'
        ? 'hero_shooter'
        : config.controlMode === 'mouse'
          ? 'hero_mouse'
          : 'hero_arrows';

  const backdropIdx = Math.max(
    0,
    BUILTIN_BACKDROPS.findIndex((b) => b.id === config.backdropId),
  );

  const targets: ProjectTarget[] = [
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
      currentCostume: backdropIdx,
      costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
      sounds: [],
      volume: 100,
      layerOrder: 0,
      workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
    },
    makeTargetFromEntry('glory-hero', heroName, heroEntry, {
      x: -110,
      y: 0,
      size: 95,
      rotationStyle: config.controlMode === 'mouse' ? 'all around' : 'left-right',
      layerOrder: 4,
      workspaceJson: buildSpriteBehaviorWorkspace(heroBehavior, {
        heroName,
        bannerTitle: cleanTitle,
      }),
    }),
    makeTargetFromEntry('glory-collectible', collectibleName, collectibleEntry, {
      x: 95,
      y: 30,
      size: 90,
      rotationStyle: 'all around',
      layerOrder: 3,
      workspaceJson: buildSpriteBehaviorWorkspace('collectible', {
        heroName,
        targetScore,
      }),
    }),
    makeTargetFromEntry('glory-enemy', enemyName, enemyEntry, {
      x: 135,
      y: -85,
      direction: 45,
      size: 88,
      rotationStyle: 'left-right',
      layerOrder: 2,
      workspaceJson: buildSpriteBehaviorWorkspace('patrol', {
        heroName,
        speedSteps: enemySpeed,
      }),
    }),
  ];

  if (bonusEntry && bonusName) {
    targets.push(
      makeTargetFromEntry('glory-bonus', bonusName, bonusEntry, {
        x: -15,
        y: 100,
        direction: 120,
        size: 82,
        rotationStyle: 'left-right',
        layerOrder: 1,
        workspaceJson: buildSpriteBehaviorWorkspace('bouncer', {
          heroName,
          speedSteps: 2,
        }),
      }),
    );
  }

  const project: MahigoProject = {
    id: `glory-custom-${Date.now().toString(36)}`,
    title: cleanTitle,
    author: 'You · Mahigo Maker',
    publisher: 'Mahigo Gamulars',
    description: `Custom .glory game built from Sprite Collection (${heroName} vs ${enemyName}, collect ${collectibleName} to reach ${targetScore} pts).`,
    activeExtensions: ['pen', 'particles', 'text_engine'],
    variables: [
      {id: 'var_score', name: 'score', value: 0, visible: true},
      {id: 'var_lives', name: 'lives', value: 5, visible: true},
      {id: 'var_goal', name: 'goal', value: targetScore, visible: true},
    ],
    lists: [{id: 'list_log', name: 'log', items: ['Glory Game Ready'], visible: false}],
    customProcedures: [{id: 'proc_boost', name: 'gloryBoost', params: ['speed']}],
    customApis: [],
    targets,
  };

  return config.theme && config.theme !== 'azure'
    ? recolorProjectForTheme(project, 'azure', config.theme)
    : project;
}
