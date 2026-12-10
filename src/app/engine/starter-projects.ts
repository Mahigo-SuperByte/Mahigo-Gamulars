import {BUILTIN_BACKDROPS, BUILTIN_SPRITE_LIBRARY} from './sprite-assets';
import {MahigoProject} from './types';

function cloneSprite(key: string) {
  const found = BUILTIN_SPRITE_LIBRARY.find((s) => s.key === key) ?? BUILTIN_SPRITE_LIBRARY[0];
  return {
    name: found.name,
    costumes: found.costumes.map((c) => ({...c})),
    sounds: found.sounds.map((s) => ({...s})),
  };
}

const num = (n: number) => ({shadow: {type: 'math_number', fields: {NUM: n}}});
const txt = (t: string) => ({shadow: {type: 'text', fields: {TEXT: t}}});

export function createOceanDasherProject(): MahigoProject {
  const sub = cloneSprite('submarine');
  const pearl = cloneSprite('pearl');
  const jelly = cloneSprite('jelly');

  return {
    id: 'starter-ocean-dasher',
    title: 'Ocean Dasher',
    author: 'Mahigo Gamulars',
    publisher: 'Mahigo Gamulars',
    description: 'Steer the Mahigo Sub with Arrow keys or WASD, collect Star Pearls, and dodge Wave Jellies!',
    activeExtensions: ['pen', 'text_engine', 'particles'],
    variables: [
      {id: 'var_score', name: 'score', value: 0, visible: true},
      {id: 'var_pearls', name: 'pearls', value: 0, visible: true},
    ],
    lists: [
      {id: 'list_log', name: 'inventory', items: ['Sonar', 'Boost'], visible: false},
    ],
    customProcedures: [
      {id: 'proc_pulse', name: 'pulseBoost', params: ['power']},
    ],
    customApis: [
      {
        id: 'api_leaderboard',
        name: 'leaderboard',
        method: 'GET',
        url: '/api/mahigo/leaderboard',
        headers: {},
        sampleBody: '{}',
        lastStatus: null,
        lastResponse: '',
      },
    ],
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
        currentCostume: 0,
        costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
        sounds: [],
        volume: 100,
        layerOrder: 0,
        workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
      },
      {
        id: 'sprite-sub',
        name: sub.name,
        isStage: false,
        x: -110,
        y: 0,
        direction: 90,
        size: 100,
        visible: true,
        draggable: false,
        rotationStyle: 'left-right',
        currentCostume: 0,
        costumes: sub.costumes,
        sounds: sub.sounds,
        volume: 100,
        layerOrder: 3,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: [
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
                        fields: {VAR_NAME: 'score'},
                        next: {
                          block: {
                            type: 'motion_gotoxy',
                            inputs: {X: num(-110), Y: num(0)},
                            next: {
                              block: {
                                type: 'text_engine_set_font',
                                fields: {FONT: 'Outfit'},
                                inputs: {SIZE: num(18)},
                                next: {
                                  block: {
                                    type: 'text_engine_draw',
                                    inputs: {TEXT: txt('OCEAN DASHER'), X: num(0), Y: num(150)},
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
                                                  type: 'motion_ifonedgebounce',
                                                  next: {
                                                    block: {
                                                      type: 'particles_trail',
                                                      fields: {COLOR: '#38BDF8'},
                                                      next: {
                                                        block: {
                                                          type: 'control_if',
                                                          inputs: {
                                                            CONDITION: {
                                                              block: {
                                                                type: 'sensing_keypressed',
                                                                fields: {KEY_OPTION: 'up arrow'},
                                                              },
                                                            },
                                                            SUBSTACK: {
                                                              block: {
                                                                type: 'motion_changeyby',
                                                                inputs: {DY: num(6)},
                                                              },
                                                            },
                                                          },
                                                          next: {
                                                            block: {
                                                              type: 'control_if',
                                                              inputs: {
                                                                CONDITION: {
                                                                  block: {
                                                                    type: 'sensing_keypressed',
                                                                    fields: {KEY_OPTION: 'down arrow'},
                                                                  },
                                                                },
                                                                SUBSTACK: {
                                                                  block: {
                                                                    type: 'motion_changeyby',
                                                                    inputs: {DY: num(-6)},
                                                                  },
                                                                },
                                                              },
                                                              next: {
                                                                block: {
                                                                  type: 'control_if',
                                                                  inputs: {
                                                                    CONDITION: {
                                                                      block: {
                                                                        type: 'sensing_keypressed',
                                                                        fields: {KEY_OPTION: 'right arrow'},
                                                                      },
                                                                    },
                                                                    SUBSTACK: {
                                                                      block: {
                                                                        type: 'motion_changexby',
                                                                        inputs: {DX: num(6)},
                                                                      },
                                                                    },
                                                                  },
                                                                  next: {
                                                                    block: {
                                                                      type: 'control_if',
                                                                      inputs: {
                                                                        CONDITION: {
                                                                          block: {
                                                                            type: 'sensing_keypressed',
                                                                            fields: {KEY_OPTION: 'left arrow'},
                                                                          },
                                                                        },
                                                                        SUBSTACK: {
                                                                          block: {
                                                                            type: 'motion_changexby',
                                                                            inputs: {DX: num(-6)},
                                                                          },
                                                                        },
                                                                      },
                                                                      next: {
                                                                        block: {
                                                                          type: 'kudwasm_mem_write',
                                                                          inputs: {
                                                                            ADDR: num(0),
                                                                            VAL: {block: {type: 'motion_xposition'}},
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
                },
              },
              {
                type: 'event_whenkeypressed',
                fields: {KEY_OPTION: 'space'},
                x: 380,
                y: 24,
                next: {
                  block: {
                    type: 'looks_nextcostume',
                    next: {
                      block: {
                        type: 'sound_play',
                        fields: {SOUND_MENU: 'pop'},
                        next: {
                          block: {
                            type: 'particles_burst',
                            fields: {COLOR: '#2563EB'},
                            inputs: {COUNT: num(12)},
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      },
      {
        id: 'sprite-pearl',
        name: pearl.name,
        isStage: false,
        x: 90,
        y: 20,
        direction: 90,
        size: 95,
        visible: true,
        draggable: false,
        rotationStyle: 'all around',
        currentCostume: 0,
        costumes: pearl.costumes,
        sounds: pearl.sounds,
        volume: 100,
        layerOrder: 2,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: [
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
                          inputs: {DEGREES: num(3)},
                          next: {
                            block: {
                              type: 'control_if',
                              inputs: {
                                CONDITION: {
                                  block: {
                                    type: 'sensing_touchingobject',
                                    fields: {TOUCHINGOBJECTMENU: 'Mahigo Sub'},
                                  },
                                },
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
                                            type: 'data_changevariableby',
                                            fields: {VARIABLE: 'pearls'},
                                            inputs: {VALUE: num(1)},
                                            next: {
                                              block: {
                                                type: 'particles_popup',
                                                fields: {COLOR: '#1D4ED8'},
                                                inputs: {TEXT: txt('+10')},
                                                next: {
                                                  block: {
                                                    type: 'motion_goto',
                                                    fields: {TO: '_random_'},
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
          },
        },
      },
      {
        id: 'sprite-jelly',
        name: jelly.name,
        isStage: false,
        x: 130,
        y: -85,
        direction: 45,
        size: 85,
        visible: true,
        draggable: false,
        rotationStyle: 'left-right',
        currentCostume: 0,
        costumes: jelly.costumes,
        sounds: jelly.sounds,
        volume: 100,
        layerOrder: 1,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: [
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
                              type: 'motion_ifonedgebounce',
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      },
    ],
  };
}

export function createPenSpiralProject(): MahigoProject {
  const bot = cloneSprite('robot');
  return {
    id: 'starter-pen-spiral',
    title: 'Pen Spiral Lab',
    author: 'Mahigo Gamulars',
    publisher: 'Mahigo Gamulars',
    description: 'Steer Cobalt Bot with Arrow keys or Mouse-down draw, press Space to burst colors, or click Bot to reset!',
    activeExtensions: ['pen', 'text_engine', 'particles'],
    variables: [
      {id: 'var_step', name: 'step', value: 4, visible: true},
      {id: 'var_strokes', name: 'strokes', value: 0, visible: true},
    ],
    lists: [],
    customProcedures: [],
    customApis: [],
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
        currentCostume: 1,
        costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
        sounds: [],
        volume: 100,
        layerOrder: 0,
        workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
      },
      {
        id: 'sprite-bot',
        name: bot.name,
        isStage: false,
        x: 0,
        y: 0,
        direction: 90,
        size: 75,
        visible: true,
        draggable: false,
        rotationStyle: 'all around',
        currentCostume: 0,
        costumes: bot.costumes,
        sounds: bot.sounds,
        volume: 100,
        layerOrder: 1,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: [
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
                            type: 'pen_setPenColorToColor',
                            fields: {COLOR: '#2563EB'},
                            next: {
                              block: {
                                type: 'pen_setPenSizeTo',
                                inputs: {SIZE: num(3)},
                                next: {
                                  block: {
                                    type: 'pen_penDown',
                                    next: {
                                      block: {
                                        type: 'text_engine_draw',
                                        inputs: {TEXT: txt('AZURE SPIRAL LAB'), X: num(0), Y: num(150)},
                                        next: {
                                          block: {
                                            type: 'control_repeat',
                                            inputs: {
                                              TIMES: num(48),
                                              SUBSTACK: {
                                                block: {
                                                  type: 'motion_movesteps',
                                                  inputs: {STEPS: {block: {type: 'data_variable', fields: {VARIABLE: 'step'}}}},
                                                  next: {
                                                    block: {
                                                      type: 'motion_turnright',
                                                      inputs: {DEGREES: num(38)},
                                                      next: {
                                                        block: {
                                                          type: 'data_changevariableby',
                                                          fields: {VARIABLE: 'step'},
                                                          inputs: {VALUE: num(2)},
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
                },
              },
              {
                type: 'event_whenkeypressed',
                fields: {KEY_OPTION: 'space'},
                x: 380,
                y: 24,
                next: {
                  block: {
                    type: 'pen_changePenColorParamBy',
                    fields: {COLOR_PARAM: 'color'},
                    inputs: {VALUE: num(18)},
                    next: {
                      block: {
                        type: 'pen_stamp',
                        next: {
                          block: {
                            type: 'particles_burst',
                            fields: {COLOR: '#2563EB'},
                            inputs: {COUNT: num(10)},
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
                },
              },
              {
                type: 'event_whenthisspriteclicked',
                x: 380,
                y: 220,
                next: {
                  block: {
                    type: 'pen_clear',
                    next: {
                      block: {
                        type: 'looks_nextcostume',
                        next: {
                          block: {
                            type: 'motion_gotoxy',
                            inputs: {X: num(0), Y: num(0)},
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      },
    ],
  };
}

export function createApiVoiceTriviaProject(): MahigoProject {
  const bot = cloneSprite('robot');
  return {
    id: 'starter-api-voice',
    title: 'API & Voice Quiz',
    author: 'Mahigo Gamulars',
    publisher: 'Mahigo Gamulars',
    description: 'Fetches live questions from Mahigo Trivia API — press Space or click Bot to answer and score points!',
    activeExtensions: ['api', 'speech', 'text_engine', 'network'],
    variables: [
      {id: 'var_q', name: 'question', value: 'Click Flag to fetch!', visible: true},
      {id: 'var_ans', name: 'correctAnswer', value: '', visible: true},
      {id: 'var_score', name: 'score', value: 0, visible: true},
    ],
    lists: [],
    customProcedures: [],
    customApis: [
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
      {
        id: 'api_weather',
        name: 'weather',
        method: 'GET',
        url: '/api/mahigo/weather?city=AzureBay',
        headers: {},
        sampleBody: '{}',
        lastStatus: null,
        lastResponse: '',
      },
    ],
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
        currentCostume: 1,
        costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
        sounds: [],
        volume: 100,
        layerOrder: 0,
        workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
      },
      {
        id: 'sprite-quizbot',
        name: bot.name,
        isStage: false,
        x: 0,
        y: 35,
        direction: 90,
        size: 120,
        visible: true,
        draggable: false,
        rotationStyle: 'all around',
        currentCostume: 0,
        costumes: bot.costumes,
        sounds: bot.sounds,
        volume: 100,
        layerOrder: 1,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: [
              {
                type: 'event_whenflagclicked',
                x: 24,
                y: 24,
                next: {
                  block: {
                    type: 'api_call_custom',
                    fields: {NAME: 'trivia'},
                    inputs: {BODY: txt('{}')},
                    next: {
                      block: {
                        type: 'data_setvariableto',
                        fields: {VARIABLE: 'question'},
                        inputs: {
                          VALUE: {
                            block: {
                              type: 'api_json_path',
                              inputs: {
                                PATH: txt('question'),
                                JSON: {block: {type: 'api_last_response'}},
                              },
                            },
                          },
                        },
                        next: {
                          block: {
                            type: 'data_setvariableto',
                            fields: {VARIABLE: 'correctAnswer'},
                            inputs: {
                              VALUE: {
                                block: {
                                  type: 'api_json_path',
                                  inputs: {
                                    PATH: txt('answer'),
                                    JSON: {block: {type: 'api_last_response'}},
                                  },
                                },
                              },
                            },
                            next: {
                              block: {
                                type: 'text_engine_set_font',
                                fields: {FONT: 'Plus Jakarta Sans'},
                                inputs: {SIZE: num(14)},
                                next: {
                                  block: {
                                    type: 'text_engine_box',
                                    inputs: {
                                      TEXT: {block: {type: 'data_variable', fields: {VARIABLE: 'question'}}},
                                      X: num(0),
                                      Y: num(-110),
                                      WIDTH: num(420),
                                    },
                                    next: {
                                      block: {
                                        type: 'looks_nextcostume',
                                        next: {
                                          block: {
                                            type: 'looks_say',
                                            inputs: {MESSAGE: txt('Press Space or click me to answer!')},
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
                type: 'speech_when_hear',
                fields: {PHRASE: 'jump'},
                x: 380,
                y: 24,
                next: {
                  block: {
                    type: 'looks_sayforsecs',
                    inputs: {MESSAGE: txt('Voice heard! Jumping!'), SECS: num(1.5)},
                    next: {
                      block: {
                        type: 'motion_changeyby',
                        inputs: {DY: num(35)},
                        next: {
                          block: {
                            type: 'control_wait',
                            inputs: {DURATION: num(0.2)},
                            next: {
                              block: {
                                type: 'motion_changeyby',
                                inputs: {DY: num(-35)},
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
                y: 230,
                next: {
                  block: {
                    type: 'sensing_askandwait',
                    inputs: {QUESTION: {block: {type: 'data_variable', fields: {VARIABLE: 'question'}}}},
                    next: {
                      block: {
                        type: 'control_if_else',
                        inputs: {
                          CONDITION: {
                            block: {
                              type: 'operator_contains',
                              inputs: {
                                STRING1: {block: {type: 'data_variable', fields: {VARIABLE: 'correctAnswer'}}},
                                STRING2: {block: {type: 'sensing_answer'}},
                              },
                            },
                          },
                          SUBSTACK: {
                            block: {
                              type: 'data_changevariableby',
                              fields: {VARIABLE: 'score'},
                              inputs: {VALUE: num(10)},
                              next: {
                                block: {
                                  type: 'looks_sayforsecs',
                                  inputs: {MESSAGE: txt('Correct! +10 pts'), SECS: num(1.8)},
                                },
                              },
                            },
                          },
                          SUBSTACK2: {
                            block: {
                              type: 'looks_sayforsecs',
                              inputs: {MESSAGE: txt('Nice try! Press Space again.'), SECS: num(1.8)},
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
                y: 470,
                next: {
                  block: {
                    type: 'looks_nextcostume',
                    next: {
                      block: {
                        type: 'data_changevariableby',
                        fields: {VARIABLE: 'score'},
                        inputs: {VALUE: num(5)},
                        next: {
                          block: {
                            type: 'looks_sayforsecs',
                            inputs: {MESSAGE: txt('Bonus hint ready! Press Space!'), SECS: num(1.5)},
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      },
    ],
  };
}

export function createKudWasmPhysicsProject(): MahigoProject {
  const orb = cloneSprite('orb');
  return {
    id: 'starter-kudwasm-physics',
    title: 'KudWasm Gravity',
    author: 'Mahigo Gamulars',
    publisher: 'Mahigo Gamulars',
    description: 'Steer the Bouncing Azure Orb with Arrow keys, press Space to boost-jump, or click Orb for live KudWasm gravity physics!',
    activeExtensions: ['physics', 'particles', 'camera', 'text_engine'],
    variables: [
      {id: 'var_bounces', name: 'bounces', value: 0, visible: true},
      {id: 'var_wasm_fib', name: 'wasmFib', value: 0, visible: true},
    ],
    lists: [],
    customProcedures: [],
    customApis: [],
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
        currentCostume: 2,
        costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
        sounds: [],
        volume: 100,
        layerOrder: 0,
        workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
      },
      {
        id: 'sprite-orb',
        name: orb.name,
        isStage: false,
        x: 0,
        y: 110,
        direction: 90,
        size: 100,
        visible: true,
        draggable: false,
        rotationStyle: 'all around',
        currentCostume: 0,
        costumes: orb.costumes,
        sounds: orb.sounds,
        volume: 100,
        layerOrder: 1,
        workspaceJson: {
          blocks: {
            languageVersion: 0,
            blocks: [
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
                        fields: {VAR_NAME: 'bounces'},
                        next: {
                          block: {
                            type: 'motion_gotoxy',
                            inputs: {X: num(-120), Y: num(110)},
                            next: {
                              block: {
                                type: 'physics_enable_gravity',
                                inputs: {G: num(0.7)},
                                next: {
                                  block: {
                                    type: 'physics_set_velocity',
                                    inputs: {VX: num(4), VY: num(2)},
                                    next: {
                                      block: {
                                        type: 'data_setvariableto',
                                        fields: {VARIABLE: 'wasmFib'},
                                        inputs: {
                                          VALUE: {
                                            block: {
                                              type: 'kudwasm_call',
                                              fields: {FN: 'fib'},
                                              inputs: {A: num(10), B: num(0)},
                                            },
                                          },
                                        },
                                        next: {
                                          block: {
                                            type: 'control_forever',
                                            inputs: {
                                              SUBSTACK: {
                                                block: {
                                                  type: 'physics_step_bounce',
                                                  inputs: {REST: num(0.88)},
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
                                                                inputs: {COUNT: num(10)},
                                                                next: {
                                                                  block: {
                                                                    type: 'kudwasm_mem_write',
                                                                    inputs: {
                                                                      ADDR: num(4),
                                                                      VAL: {block: {type: 'data_variable', fields: {VARIABLE: 'bounces'}}},
                                                                    },
                                                                  },
                                                                },
                                                              },
                                                            },
                                                          },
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
                                                              type: 'physics_impulse',
                                                              inputs: {IX: num(-1.4), IY: num(0)},
                                                            },
                                                          },
                                                        },
                                                        next: {
                                                          block: {
                                                            type: 'control_if',
                                                            inputs: {
                                                              CONDITION: {block: {type: 'sensing_keypressed', fields: {KEY_OPTION: 'right arrow'}}},
                                                              SUBSTACK: {
                                                                block: {
                                                                  type: 'physics_impulse',
                                                                  inputs: {IX: num(1.4), IY: num(0)},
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
                                                                      type: 'physics_impulse',
                                                                      inputs: {IX: num(0), IY: num(2.2)},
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
                    type: 'physics_impulse',
                    inputs: {IX: num(0), IY: num(11)},
                    next: {
                      block: {
                        type: 'particles_burst',
                        fields: {COLOR: '#2563EB'},
                        inputs: {COUNT: num(10)},
                      },
                    },
                  },
                },
              },
              {
                type: 'event_whenthisspriteclicked',
                x: 380,
                y: 190,
                next: {
                  block: {
                    type: 'physics_impulse',
                    inputs: {IX: num(2), IY: num(12)},
                    next: {
                      block: {
                        type: 'data_changevariableby',
                        fields: {VARIABLE: 'bounces'},
                        inputs: {VALUE: num(1)},
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      },
    ],
  };
}

export const STARTER_PROJECTS: {id: string; label: string; create: () => MahigoProject}[] = [
  {id: 'ocean', label: 'Ocean Dasher', create: createOceanDasherProject},
  {id: 'pen', label: 'Pen Spiral Lab', create: createPenSpiralProject},
  {id: 'api', label: 'API & Voice Quiz', create: createApiVoiceTriviaProject},
  {id: 'kudwasm', label: 'KudWasm Gravity', create: createKudWasmPhysicsProject},
];
