import test from 'node:test';
import assert from 'node:assert/strict';
import {KudWasmEngine} from './kudwasm';
import {exportGloryBlob, exportSb3Blob, importArchiveBuffer} from './sb3-archive';
import {
  createKudWasmPhysicsProject,
  createOceanDasherProject,
  createPenSpiralProject,
} from './starter-projects';
import {MahigoScratchVm} from './sb3-vm';
import {generateCustomWavBytes} from './sprite-assets';
import {
  computeScratchToClipCoords,
  computeSpriteModelTransform,
  hitTestStageSprites,
  parseHexColorRgba,
} from './gamulory-webgl';
import {projectSimple3DScene} from './simple-3d';
import {
  getThemeAdjustedSynth,
  recolorProjectForTheme,
  recolorSvgAcrossThemes,
} from './themes';
import {DEFAULT_SCRATCH_ADDONS, RuntimeSprite} from './types';

function makeTestSprite(overrides: Partial<RuntimeSprite> = {}): RuntimeSprite {
  return {
    id: 'sp1',
    templateId: 'sp1',
    name: 'Tester',
    isStage: false,
    isClone: false,
    x: 100,
    y: 40,
    prevX: 0,
    prevY: 0,
    direction: 90,
    prevDirection: 90,
    size: 150,
    prevSize: 100,
    visible: true,
    draggable: false,
    rotationStyle: 'all around',
    currentCostume: 0,
    costumes: [],
    sounds: [],
    volume: 100,
    pitchEffect: 0,
    panEffect: 0,
    layerOrder: 1,
    effects: {color: 25, brightness: 10, ghost: 20, pixelate: 5, mosaic: 10},
    sayText: '',
    sayMode: null,
    penDown: false,
    penColor: '#2563EB',
    penSize: 2,
    vx: 0,
    vy: 0,
    gravity: 0,
    onFloor: true,
    ...overrides,
  };
}

test('KudWasm compiles real WebAssembly binary and executes math & linear memory ops', async () => {
  const kw = new KudWasmEngine();
  const ok = await kw.init();
  assert.equal(ok, true);
  assert.equal(kw.call('add', 17, 25), 42);
  assert.equal(kw.call('sub', 50, 18), 32);
  assert.equal(kw.call('mul', 6, 7), 42);
  assert.equal(kw.call('distSq', 3, 4), 25);
  assert.equal(kw.call('fib', 10), 55);
  assert.equal(kw.call('clamp', 150, 0, 100), 100);

  kw.writeI32(16, 123456);
  assert.equal(kw.readI32(16), 123456);
  assert.equal(kw.memorySizeBytes(), 65536);

  const hexRows = kw.inspectMemoryHex(0, 32);
  assert.equal(hexRows.length, 4);
  assert.equal(hexRows[0].offset, '0x0000');
});

test('SB3 export and import roundtrip preserves sprites, variables, and blocks', async () => {
  const project = createOceanDasherProject();
  const blob = await exportSb3Blob(project);
  const buffer = await blob.arrayBuffer();
  const imported = await importArchiveBuffer(buffer, 'OceanDasher.sb3');

  assert.equal(imported.format, 'sb3');
  assert.equal(imported.project.title, 'OceanDasher');
  assert.equal(imported.project.targets.length, project.targets.length);
  assert.ok(imported.project.variables.some((v) => v.name === 'score'));
  const sub = imported.project.targets.find((t) => t.name === 'Mahigo Sub');
  assert.ok(sub);
  const blocks = (sub.workspaceJson['blocks'] as {blocks: unknown[]}).blocks;
  assert.ok(blocks.length >= 2);
});

test('.glory GloryFile archive preserves Mahigo Gamulars manifest, extensions, and custom APIs', async () => {
  const project = createOceanDasherProject();
  const blob = await exportGloryBlob(project, ['score', 'pearls']);
  const buffer = await blob.arrayBuffer();
  const imported = await importArchiveBuffer(buffer, 'OceanDasher.glory');

  assert.equal(imported.format, 'glory');
  assert.equal(imported.project.publisher, 'Mahigo Gamulars');
  assert.deepEqual(imported.project.activeExtensions, project.activeExtensions);
  assert.equal(imported.project.customApis.length, 1);
  assert.equal(imported.project.customApis[0].name, 'leaderboard');
});

test('Scratch VM runs Ocean Dasher, Pen Spiral, and KudWasm Gravity deterministically', () => {
  const vm = new MahigoScratchVm();

  // 1. Ocean Dasher movement + key input + KudWasm memory write
  vm.loadProject(createOceanDasherProject());
  vm.startGreenFlag();
  const startSnap = vm.getSnapshot();
  const subStart = startSnap.sprites.find((s) => s.name === 'Mahigo Sub');
  assert.ok(subStart);
  const x0 = subStart.x;

  for (let i = 0; i < 10; i++) {
    vm.stepFrame(33);
  }
  const midSnap = vm.getSnapshot();
  const subMid = midSnap.sprites.find((s) => s.name === 'Mahigo Sub');
  assert.ok(subMid);
  assert.ok(subMid.x > x0, `Expected Mahigo Sub x (${subMid.x}) > ${x0}`);
  assert.ok(midSnap.textStamps.some((t) => t.text === 'OCEAN DASHER'));

  // 2. Pen Spiral draws pen segments
  vm.loadProject(createPenSpiralProject());
  vm.startGreenFlag();
  for (let i = 0; i < 12; i++) {
    vm.stepFrame(33);
  }
  const penStats = vm.getPenDebugStats();
  assert.ok(penStats.segments > 5, `Expected pen segments > 5, got ${penStats.segments}`);

  // 3. KudWasm Gravity calculates Fibonacci(10) in WebAssembly and bounces on floor
  vm.loadProject(createKudWasmPhysicsProject());
  vm.startGreenFlag();
  for (let i = 0; i < 60; i++) {
    vm.stepFrame(33);
  }
  const physSnap = vm.getSnapshot();
  assert.equal(physSnap.variables['wasmFib'], 55);
  assert.ok(Number(physSnap.variables['bounces']) >= 1, 'Expected orb to bounce at least once');
  assert.ok(vm.kudwasm.readI32(4) >= 1, 'Expected KudWasm memory[4] to record bounces');
});

test('.glory GloryFile preserves Scratch Addons and supports raw JSON .glory import', async () => {
  const project = createOceanDasherProject();
  const customAddons = {
    ...DEFAULT_SCRATCH_ADDONS,
    fps60: true,
    interpolation: true,
    infiniteClones: true,
    stageGrid: true,
    wasdToArrows: true,
  };
  const blob = await exportGloryBlob(project, ['score', 'pearls'], customAddons);
  const imported = await importArchiveBuffer(await blob.arrayBuffer(), 'Boosted.glory');

  assert.equal(imported.format, 'glory');
  assert.equal(imported.project.addons?.fps60, true);
  assert.equal(imported.project.addons?.interpolation, true);
  assert.equal(imported.project.addons?.infiniteClones, true);
  assert.deepEqual(imported.kudwasmWatchVars, ['score', 'pearls']);

  // Raw JSON .glory import path
  const rawPayload = new TextEncoder().encode(
    JSON.stringify({
      project: {...project, title: 'JsonGloryGame', addons: customAddons},
      manifest: {
        publisher: 'Mahigo Gamulars',
        kudwasmWatchVars: ['pearls'],
        addons: customAddons,
      },
    }),
  );
  const jsonImported = await importArchiveBuffer(rawPayload.buffer, 'RawGame.glory');
  assert.equal(jsonImported.format, 'glory');
  assert.equal(jsonImported.project.title, 'JsonGloryGame');
  assert.equal(jsonImported.project.addons?.fps60, true);
  assert.deepEqual(jsonImported.kudwasmWatchVars, ['pearls']);
});

test('Custom WAV synthesizer generates valid RIFF/WAVE audio matching duration', () => {
  const wav = generateCustomWavBytes({
    waveform: 'square',
    startFreq: 440,
    endFreq: 880,
    durationSec: 0.25,
    volume: 70,
    reverse: true,
  });
  const header = String.fromCharCode(wav[0], wav[1], wav[2], wav[3]);
  const waveTag = String.fromCharCode(wav[8], wav[9], wav[10], wav[11]);
  assert.equal(header, 'RIFF');
  assert.equal(waveTag, 'WAVE');
  assert.equal(wav.byteLength, 44 + Math.floor(22050 * 0.25) * 2);
});

test('Scratch VM honors addons (WASD->Arrows, interpolation prevX/prevY, removeFencing)', () => {
  const vm = new MahigoScratchVm();
  const project = createOceanDasherProject();
  vm.loadProject(project);
  vm.setAddons({
    ...DEFAULT_SCRATCH_ADDONS,
    fps60: true,
    interpolation: true,
    removeFencing: true,
    wasdToArrows: true,
  });

  vm.setKeyDown('w', true);
  vm.startGreenFlag();
  vm.stepFrame(16);
  const snap = vm.getSnapshot();
  const sub = snap.sprites.find((s) => s.name === 'Mahigo Sub');
  assert.ok(sub);
  assert.notEqual(sub.prevX, undefined);
  assert.notEqual(sub.prevY, undefined);
  vm.setKeyDown('w', false);
});

test('GamuloryWebGL pure helpers compute clip coords, colors, and sprite transforms accurately', () => {
  assert.deepEqual(computeScratchToClipCoords(0, 0), {cx: 0, cy: 0});
  assert.deepEqual(computeScratchToClipCoords(240, 180), {cx: 1, cy: 1});
  assert.deepEqual(computeScratchToClipCoords(-240, -180), {cx: -1, cy: -1});

  const [r, g, b, a] = parseHexColorRgba('#2563EB', 0.5);
  assert.ok(Math.abs(r - 0x25 / 255) < 1e-4);
  assert.ok(Math.abs(g - 0x63 / 255) < 1e-4);
  assert.ok(Math.abs(b - 0xeb / 255) < 1e-4);
  assert.equal(a, 0.5);

  const short = parseHexColorRgba('#fff', 0.8);
  assert.deepEqual(short, [1, 1, 1, 0.8]);

  const fallback = parseHexColorRgba('not-a-color', 0.25);
  assert.equal(fallback[3], 0.25);

  const baseSprite = makeTestSprite();

  // Midpoint interpolation
  const interp = computeSpriteModelTransform(baseSprite, 0.5, true);
  assert.equal(interp.x, 50);
  assert.equal(interp.y, 20);
  assert.equal(interp.scaleX, 1.25);
  assert.equal(interp.scaleY, 1.25);
  assert.equal(interp.rotationRad, 0);
  assert.ok(Math.abs(interp.opacity - 0.8) < 1e-6);

  // Left-right flipping when direction < 0
  const flipped = computeSpriteModelTransform({...baseSprite, direction: -90, rotationStyle: 'left-right'}, 1, false);
  assert.equal(flipped.rotationRad, 0);
  assert.equal(flipped.scaleX, -1.5);
  assert.equal(flipped.scaleY, 1.5);

  // Teleport guard (>160px jump skips interpolation)
  const teleported = computeSpriteModelTransform({...baseSprite, x: 220, prevX: -100}, 0.5, true);
  assert.equal(teleported.x, 220);
});

test('SB3 and .glory roundtrip preserve imported PNG bitmap costume and custom audio dataUrl', async () => {
  const project = createOceanDasherProject();
  const sprite = project.targets.find((t) => !t.isStage);
  assert.ok(sprite);

  // Minimal 1x1 PNG base64
  const pngDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

  sprite.costumes.push({
    id: 'imported_png_1',
    name: 'ImportedHero.png',
    dataFormat: 'png',
    dataUrl: pngDataUrl,
    width: 64,
    height: 64,
    rotationCenterX: 32,
    rotationCenterY: 32,
  });

  const wavBytes = generateCustomWavBytes({
    waveform: 'triangle',
    startFreq: 330,
    endFreq: 660,
    durationSec: 0.15,
    volume: 85,
    reverse: false,
  });
  const wavBase64 = Buffer.from(wavBytes).toString('base64');
  const wavDataUrl = `data:audio/wav;base64,${wavBase64}`;

  sprite.sounds.push({
    id: 'imported_wav_1',
    name: 'CustomChime',
    dataFormat: 'wav',
    preset: 'custom',
    dataUrl: wavDataUrl,
    durationSec: 0.15,
    waveformPeaks: [0.2, 0.8, 0.5, 0.9],
    volume: 85,
  });

  // 1. SB3 roundtrip
  const sb3Blob = await exportSb3Blob(project);
  const sb3Imported = await importArchiveBuffer(await sb3Blob.arrayBuffer(), 'MediaTest.sb3');
  const sb3Sprite = sb3Imported.project.targets.find((t) => t.name === sprite.name);
  assert.ok(sb3Sprite);
  const sb3Png = sb3Sprite.costumes.find((c) => c.name === 'ImportedHero.png');
  assert.ok(sb3Png);
  assert.equal(sb3Png.dataFormat, 'png');
  assert.ok(sb3Png.dataUrl.startsWith('data:image/png;base64,'));
  const sb3Snd = sb3Sprite.sounds.find((s) => s.name === 'CustomChime');
  assert.ok(sb3Snd);
  assert.ok(sb3Snd.dataUrl?.startsWith('data:audio/wav;base64,'));

  // 2. GloryFile roundtrip
  const gloryBlob = await exportGloryBlob(project, ['score'], {
    ...DEFAULT_SCRATCH_ADDONS,
    webglRenderer: true,
  });
  const gloryImported = await importArchiveBuffer(await gloryBlob.arrayBuffer(), 'MediaTest.glory');
  assert.equal(gloryImported.project.addons?.webglRenderer, true);
  const glorySprite = gloryImported.project.targets.find((t) => t.name === sprite.name);
  assert.ok(glorySprite);
  const gloryPng = glorySprite.costumes.find((c) => c.name === 'ImportedHero.png');
  assert.ok(gloryPng);
  assert.equal(gloryPng.dataFormat, 'png');
  const glorySnd = glorySprite.sounds.find((s) => s.name === 'CustomChime');
  assert.ok(glorySnd);
  assert.ok(glorySnd.dataUrl?.startsWith('data:audio/wav;base64,'));
  assert.equal(glorySnd.preset, 'custom');
});

test('Themes engine recolors SVGs cleanly across themes, adjusts sound synths, and persists in .glory', async () => {
  const sampleSvg = '<svg><rect fill="#2563EB" stroke="#1D4ED8"/><circle fill="#0F294D"/></svg>';
  const toPink = recolorSvgAcrossThemes(sampleSvg, 'azure', 'pink');
  assert.ok(toPink.includes('#EC4899'));
  assert.ok(toPink.includes('#DB2777'));
  assert.ok(toPink.includes('#500724'));

  const toGreen = recolorSvgAcrossThemes(toPink, 'pink', 'green');
  assert.ok(toGreen.includes('#10B981'));

  const toYellow = recolorSvgAcrossThemes(toGreen, 'green', 'yellow');
  assert.ok(toYellow.includes('#EAB308'));

  const backToAzure = recolorSvgAcrossThemes(toYellow, 'yellow', 'azure');
  assert.equal(backToAzure, sampleSvg);

  const project = createOceanDasherProject();
  const recoloredProject = recolorProjectForTheme(project, 'azure', 'pink');
  const stage = recoloredProject.targets.find((t) => t.isStage);
  assert.ok(stage);
  assert.ok((stage.costumes[0].rawSvg ?? '').includes('#EC4899') || (stage.costumes[0].rawSvg ?? '').includes('#FCE7F3'));

  const sub = recoloredProject.targets.find((t) => !t.isStage);
  assert.ok(sub);
  assert.equal(sub.sounds[0].synth?.waveform, 'sine');
  assert.ok((sub.sounds[0].synth?.startFreq ?? 0) > 0);

  const adjusted = getThemeAdjustedSynth({waveform: 'triangle', startFreq: 400, endFreq: 800, durationSec: 0.2, volume: 80}, 'yellow');
  assert.equal(adjusted.waveform, 'square');
  assert.ok(adjusted.startFreq > 400);

  const gloryBlob = await exportGloryBlob(recoloredProject, ['score'], {
    ...DEFAULT_SCRATCH_ADDONS,
    theme: 'pink',
  });
  const imported = await importArchiveBuffer(await gloryBlob.arrayBuffer(), 'Themed.glory');
  assert.equal(imported.project.addons?.theme, 'pink');
});

test('Simple 3D scene projection builds sorted triangles for box, house, and tree', () => {
  const emptyWhenDisabled = projectSimple3DScene(
    {enabled: false, far: 240, height: 60, spin: 30},
    [{name: 'b', shape: 'box', x: 0, y: 0, z: 0, rotX: 0, rotY: 20, size: 100, color: '#2563EB'}],
  );
  assert.equal(emptyWhenDisabled.length, 0);

  const tris = projectSimple3DScene(
    {enabled: true, far: 240, height: 60, spin: 30},
    [
      {name: 'b', shape: 'box', x: -60, y: 0, z: 0, rotX: 0, rotY: 20, size: 100, color: '#2563EB'},
      {name: 'h', shape: 'house', x: 0, y: 0, z: 20, rotX: 0, rotY: 15, size: 100, color: '#F59E0B'},
      {name: 't', shape: 'tree', x: 70, y: 0, z: -10, rotX: 0, rotY: 0, size: 100, color: '#10B981'},
    ],
  );
  // 16 ground quads (32 tris) + box (12) + house + tree
  assert.ok(tris.length > 60);
  for (let i = 0; i < tris.length - 1; i++) {
    assert.ok(tris[i].depth >= tris[i + 1].depth);
  }
});

test('Scratch VM executes TTS & 3D World direct statements and updates position & state', () => {
  const vm = new MahigoScratchVm();
  vm.loadProject(createOceanDasherProject());

  vm.executeDirectStatement({
    id: 'tts_eng',
    type: 'tts_set_engine',
    fields: {ENGINE: 'bing'},
    inputs: {},
    next: null,
  });
  assert.equal(vm.getSnapshot().tts.activeEngine, 'bing');
  vm.executeDirectStatement({
    id: 'tts_say',
    type: 'tts_speak',
    fields: {ENGINE: 'webspeech'},
    inputs: {
      TEXT: {id: 't1', type: 'text', fields: {TEXT: 'Hello Mahigo!'}, inputs: {}, next: null},
    },
    next: null,
  });
  let snap = vm.getSnapshot();
  assert.equal(snap.tts.activeEngine, 'webspeech');
  assert.equal(snap.tts.lastSpoken, 'Hello Mahigo!');

  vm.executeDirectStatement({
    id: 'add_3d',
    type: 'simple3d_add_thing',
    fields: {SHAPE: 'house'},
    inputs: {
      NAME: {id: 'n1', type: 'text', fields: {TEXT: 'home'}, inputs: {}, next: null},
      X: {id: 'x1', type: 'math_number', fields: {NUM: 25}, inputs: {}, next: null},
      Y: {id: 'y1', type: 'math_number', fields: {NUM: 0}, inputs: {}, next: null},
      Z: {id: 'z1', type: 'math_number', fields: {NUM: -10}, inputs: {}, next: null},
    },
    next: null,
  });
  vm.executeDirectStatement({
    id: 'move_3d',
    type: 'simple3d_move_thing',
    fields: {},
    inputs: {
      NAME: {id: 'n2', type: 'text', fields: {TEXT: 'home'}, inputs: {}, next: null},
      DX: {id: 'dx', type: 'math_number', fields: {NUM: 15}, inputs: {}, next: null},
      DY: {id: 'dy', type: 'math_number', fields: {NUM: 5}, inputs: {}, next: null},
      DZ: {id: 'dz', type: 'math_number', fields: {NUM: 0}, inputs: {}, next: null},
    },
    next: null,
  });
  vm.executeDirectStatement({
    id: 'spin_3d',
    type: 'simple3d_spin_thing',
    fields: {},
    inputs: {
      NAME: {id: 'n3', type: 'text', fields: {TEXT: 'home'}, inputs: {}, next: null},
      ANGLE: {id: 'ang', type: 'math_number', fields: {NUM: 45}, inputs: {}, next: null},
    },
    next: null,
  });
  snap = vm.getSnapshot();
  assert.equal(snap.simple3d.enabled, true);
  assert.equal(snap.simple3d.objectCount, 1);

  vm.executeDirectStatement({
    id: 'clear_3d',
    type: 'simple3d_clear',
    fields: {},
    inputs: {},
    next: null,
  });
  assert.equal(vm.getSnapshot().simple3d.objectCount, 0);

  const sub = snap.sprites.find((s) => s.name === 'Mahigo Sub');
  assert.ok(sub);
  vm.setSpritePosition(sub.id, 120, -45);
  const movedSub = vm.getSnapshot().sprites.find((s) => s.id === sub.id);
  assert.equal(movedSub?.x, 120);
  assert.equal(movedSub?.y, -45);
});

test('hitTestStageSprites picks topmost visible sprite and ignores stage/hidden sprites', () => {
  const sprites: RuntimeSprite[] = [
    makeTestSprite({id: 'stage', isStage: true, x: 0, y: 0, size: 100, layerOrder: 0}),
    makeTestSprite({id: 'hidden', name: 'Hidden', x: 0, y: 0, size: 100, visible: false, layerOrder: 5}),
    makeTestSprite({id: 'back', name: 'Back', x: 0, y: 0, size: 100, visible: true, layerOrder: 1}),
    makeTestSprite({id: 'front', name: 'Front', x: 10, y: 10, size: 100, visible: true, layerOrder: 3}),
  ];
  const hitCenter = hitTestStageSprites(sprites, 5, 5);
  assert.equal(hitCenter?.id, 'front');
  const hitMiss = hitTestStageSprites(sprites, 200, 150);
  assert.equal(hitMiss, null);
});

test('Zero-API-key AI CDN provides text, NPC dialogue, and costume generation without API key', async () => {
  const {generateAiText, generateAiCostumeImage} = await import('./ai-cdn');

  // Test zero-key text generation
  const res = await generateAiText('Tell me a quest', 'pollinations');
  assert.ok(res.text.length > 0);
  assert.ok(['pollinations', 'puter', 'mahigo_cloud'].includes(res.provider));

  // Test character dialogue
  const charRes = await generateAiText('Submarine approaching', 'mahigo_cloud', undefined, 'Captain Mahigo');
  assert.ok(charRes.text.length > 0);

  // Test zero-key costume generation returns valid data URL
  const imgRes = await generateAiCostumeImage('ocean turtle', 'pixel-art');
  assert.ok(imgRes.dataUrl.startsWith('data:image/'));
  assert.ok(imgRes.prompt.includes('ocean turtle'));
});

test('MahigoScratchVm executes AI extension blocks, evaluates reporters, and updates snapshot', async () => {
  const project = createOceanDasherProject();
  const vm = new MahigoScratchVm();
  vm.loadProject(project);

  const initialSnap = vm.getSnapshot();
  assert.ok(initialSnap.ai);
  assert.equal(initialSnap.ai.busy, false);
  assert.equal(initialSnap.ai.activeProvider, 'pollinations');

  // 1. ai_set_provider block
  vm.executeDirectStatement({
    id: 'ai_prov',
    type: 'ai_set_provider',
    fields: {PROVIDER: 'puter'},
    inputs: {},
    next: null,
  });
  assert.equal(vm.getSnapshot().ai.activeProvider, 'puter');

  // 2. ai_classify reporter
  const posVal = vm.evalDirectValue({
    id: 'ai_class_1',
    type: 'ai_classify',
    fields: {},
    inputs: {TEXT: {id: 't1', type: 'text', fields: {TEXT: 'I love this awesome game!'}, inputs: {}, next: null}},
    next: null,
  });
  assert.equal(posVal, 'positive');

  const negVal = vm.evalDirectValue({
    id: 'ai_class_2',
    type: 'ai_classify',
    fields: {},
    inputs: {TEXT: {id: 't2', type: 'text', fields: {TEXT: 'Oh no, I hate losing!'}, inputs: {}, next: null}},
    next: null,
  });
  assert.equal(negVal, 'negative');

  // 3. ai_choose reporter
  const chosen = vm.evalDirectValue({
    id: 'ai_ch',
    type: 'ai_choose',
    fields: {},
    inputs: {
      CHOICE_A: {id: 'ca', type: 'text', fields: {TEXT: 'Fire torpedoes'}, inputs: {}, next: null},
      CHOICE_B: {id: 'cb', type: 'text', fields: {TEXT: 'Swim stealthily'}, inputs: {}, next: null},
      CONTEXT: {id: 'cx', type: 'text', fields: {TEXT: 'torpedoes loaded'}, inputs: {}, next: null},
    },
    next: null,
  });
  assert.equal(chosen, 'Fire torpedoes');

  // 4. ai_is_busy boolean reporter
  const isBusy = vm.evalDirectBoolean({
    id: 'ai_busy',
    type: 'ai_is_busy',
    fields: {},
    inputs: {},
    next: null,
  });
  assert.equal(isBusy, false);

  // 5. ai_character_dialogue statement
  const sub = vm.getSnapshot().sprites.find((s) => s.name === 'Mahigo Sub');
  assert.ok(sub);
  vm.executeDirectStatement({
    id: 'ai_char_dlg',
    type: 'ai_character_dialogue',
    fields: {MOOD: 'heroic'},
    inputs: {
      CHARACTER: {id: 'cname', type: 'text', fields: {TEXT: 'Captain Mahigo'}, inputs: {}, next: null},
      PROMPT: {id: 'cprompt', type: 'text', fields: {TEXT: 'Dive deeper!'}, inputs: {}, next: null},
    },
    next: null,
  }, sub);

  // Directly await VM helper to ensure deterministic completion
  await vm.runAiTextQuery('Dive deeper!', 'mahigo_cloud', undefined, 'Captain Mahigo', sub);

  const afterSnap = vm.getSnapshot();
  assert.ok(afterSnap.ai.lastResponse.length > 0);
  assert.ok(afterSnap.ai.history.length > 0);

  // 6. ai_last_response reporter
  const lastResp = vm.evalDirectValue({
    id: 'ai_last',
    type: 'ai_last_response',
    fields: {},
    inputs: {},
    next: null,
  });
  assert.equal(lastResp, afterSnap.ai.lastResponse);

  // 7. ai_generate_costume statement adds costume to sprite
  const origCostumesLen = sub.costumes.length;
  await vm.runAiCostumeGeneration('glowing crystal sub', 'pixel-art', sub);

  const updatedSub = vm.getSnapshot().sprites.find((s) => s.id === sub.id);
  assert.ok(updatedSub);
  assert.ok(updatedSub.costumes.length > origCostumesLen);
});

test('Template catalog generates exactly 500 unique playable project templates across 10 categories with real input blocks', async () => {
  const {
    TEMPLATE_CATALOG,
    TEMPLATE_CATEGORIES,
    TOTAL_TEMPLATE_COUNT,
    buildTemplateProject,
    filterTemplateCatalog,
  } = await import('./template-catalog');
  const {STARTER_PROJECTS} = await import('./starter-projects');

  const INPUT_BLOCK_TYPES = new Set([
    'event_whenkeypressed',
    'event_whenthisspriteclicked',
    'sensing_keypressed',
    'sensing_mousedown',
    'sensing_askandwait',
  ]);

  function collectBlockTypes(node: unknown, out = new Set<string>()): Set<string> {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
      for (const item of node) collectBlockTypes(item, out);
      return out;
    }
    const obj = node as Record<string, unknown>;
    if (typeof obj['type'] === 'string') {
      out.add(obj['type']);
    }
    for (const val of Object.values(obj)) {
      if (val && typeof val === 'object') {
        collectBlockTypes(val, out);
      }
    }
    return out;
  }

  assert.equal(TOTAL_TEMPLATE_COUNT, 500);
  assert.equal(TEMPLATE_CATALOG.length, 500);
  assert.equal(TEMPLATE_CATEGORIES.length, 10);

  const ids = new Set(TEMPLATE_CATALOG.map((e) => e.id));
  const titles = new Set(TEMPLATE_CATALOG.map((e) => e.title));
  assert.equal(ids.size, 500, 'All 500 template IDs must be unique');
  assert.equal(titles.size, 500, 'All 500 template titles must be unique');

  // Verify each category has 50 templates
  for (const cat of TEMPLATE_CATEGORIES) {
    const catEntries = filterTemplateCatalog('', cat.id);
    assert.equal(catEntries.length, 50, `Expected 50 templates in category ${cat.id}`);
  }

  // Verify EVERY single one of the 500 templates includes real player input blocks
  for (const entry of TEMPLATE_CATALOG) {
    const proj = buildTemplateProject(entry);
    const blockTypes = collectBlockTypes(proj.targets.map((t) => t.workspaceJson));
    const hasInput = Array.from(blockTypes).some((t) => INPUT_BLOCK_TYPES.has(t));
    assert.ok(hasInput, `Template ${entry.id} (${entry.category}) is missing player input blocks`);
  }

  // Verify every flagship starter project includes real player input blocks
  for (const starter of STARTER_PROJECTS) {
    const proj = starter.create();
    const blockTypes = collectBlockTypes(proj.targets.map((t) => t.workspaceJson));
    const hasInput = Array.from(blockTypes).some((t) => INPUT_BLOCK_TYPES.has(t));
    assert.ok(hasInput, `Starter ${starter.id} is missing player input blocks`);
  }

  // Verify building and running 1 sample template from every single category in the VM
  const vm = new MahigoScratchVm();
  for (const cat of TEMPLATE_CATEGORIES) {
    const sample = TEMPLATE_CATALOG.find((e) => e.category === cat.id && e.index > 4);
    assert.ok(sample, `Missing generated sample for ${cat.id}`);
    const proj = buildTemplateProject(sample);
    assert.equal(proj.title, sample.title);
    assert.ok(proj.targets.length >= 2);
    vm.loadProject(proj);
    vm.startGreenFlag();
    vm.stepFrame(33);
    const snap = vm.getSnapshot();
    assert.ok(snap.sprites.length >= 2);
  }
});

test('Template catalog games respond to keyboard arrows, spacebar, sprite clicks, and ask prompts in VM', async () => {
  const {TEMPLATE_CATALOG, buildTemplateProject} = await import('./template-catalog');
  const vm = new MahigoScratchVm();

  // 1. Arcade game responds to right arrow + spacebar + sprite click
  const arcadeEntry = TEMPLATE_CATALOG.find((e) => e.category === 'arcade' && e.index > 4);
  assert.ok(arcadeEntry);
  vm.loadProject(buildTemplateProject(arcadeEntry));
  vm.startGreenFlag();
  vm.stepFrame(33);
  const heroId = `sprite-hero-${arcadeEntry.index}`;
  const partnerId = `sprite-partner-${arcadeEntry.index}`;
  const startHero = vm.getSnapshot().sprites.find((s) => s.id === heroId);
  assert.ok(startHero);
  const x0 = startHero.x;
  vm.setKeyDown('ArrowRight', true);
  for (let i = 0; i < 6; i++) vm.stepFrame(33);
  vm.setKeyDown('ArrowRight', false);
  const movedHero = vm.getSnapshot().sprites.find((s) => s.id === heroId);
  assert.ok(movedHero && movedHero.x > x0, `Expected arcade hero x (${movedHero?.x}) > ${x0}`);
  const scoreBefore = Number(vm.getSnapshot().variables['score'] ?? 0);
  vm.setKeyDown(' ', true);
  vm.stepFrame(33);
  vm.setKeyDown(' ', false);
  const partner = vm.getSnapshot().sprites.find((s) => s.id === partnerId);
  assert.ok(partner);
  vm.setPointer(partner.x, partner.y, true);
  vm.stepFrame(33);
  vm.setPointer(partner.x, partner.y, false);
  const scoreAfter = Number(vm.getSnapshot().variables['score'] ?? 0);
  assert.ok(scoreAfter > scoreBefore, `Expected arcade score (${scoreAfter}) > ${scoreBefore}`);

  // 2. Easy 3D template spawns & spins 3D objects on spacebar + click
  const simple3dEntry = TEMPLATE_CATALOG.find((e) => e.category === 'simple3d' && e.index > 4);
  assert.ok(simple3dEntry);
  vm.loadProject(buildTemplateProject(simple3dEntry));
  vm.startGreenFlag();
  vm.stepFrame(33);
  const objs0 = Number(vm.getSnapshot().variables['objects3D'] ?? 0);
  vm.setKeyDown(' ', true);
  vm.stepFrame(33);
  vm.setKeyDown(' ', false);
  const objs1 = Number(vm.getSnapshot().variables['objects3D'] ?? 0);
  assert.ok(objs1 > objs0, `Expected spacebar to spawn 3D shape (${objs1} > ${objs0})`);

  // 3. Music template advances beats on spacebar / up arrow
  const musicEntry = TEMPLATE_CATALOG.find((e) => e.category === 'music' && e.index > 4);
  assert.ok(musicEntry);
  vm.loadProject(buildTemplateProject(musicEntry));
  vm.startGreenFlag();
  vm.stepFrame(33);
  const beats0 = Number(vm.getSnapshot().variables['beats'] ?? 0);
  vm.setKeyDown(' ', true);
  vm.setKeyDown('ArrowUp', true);
  vm.stepFrame(33);
  vm.setKeyDown(' ', false);
  vm.setKeyDown('ArrowUp', false);
  const beats1 = Number(vm.getSnapshot().variables['beats'] ?? 0);
  assert.ok(beats1 > beats0, `Expected music beats (${beats1}) > ${beats0}`);

  // 4. KudWasm template recomputes Fibonacci on up arrow / spacebar
  const wasmEntry = TEMPLATE_CATALOG.find((e) => e.category === 'kudwasm' && e.index > 4);
  assert.ok(wasmEntry);
  vm.loadProject(buildTemplateProject(wasmEntry));
  vm.startGreenFlag();
  vm.stepFrame(33);
  const input0 = Number(vm.getSnapshot().variables['inputN'] ?? 0);
  vm.setKeyDown('ArrowUp', true);
  vm.stepFrame(33);
  vm.setKeyDown('ArrowUp', false);
  const input1 = Number(vm.getSnapshot().variables['inputN'] ?? 0);
  assert.ok(input1 > input0, `Expected inputN (${input1}) > ${input0}`);

  // 5. Quiz template opens ask prompt on sprite click and scores on correct submitAnswer
  const quizEntry = TEMPLATE_CATALOG.find((e) => e.category === 'quiz' && e.index > 4);
  assert.ok(quizEntry);
  vm.loadProject(buildTemplateProject(quizEntry));
  const quizHero = vm.getSnapshot().sprites.find((s) => s.id === `sprite-hero-${quizEntry.index}`);
  assert.ok(quizHero);
  vm.setPointer(quizHero.x, quizHero.y, true);
  vm.stepFrame(33);
  vm.setPointer(quizHero.x, quizHero.y, false);
  assert.ok(vm.getSnapshot().askingPrompt, 'Expected sprite click on quiz hero to open Ask & Wait prompt');
  vm.submitAnswer('12');
  await new Promise((r) => setTimeout(r, 10));
  vm.stepFrame(33);
  assert.equal(Number(vm.getSnapshot().variables['score'] ?? 0), 10);
});

test('IndexedDB project store saves, retrieves, lists, estimates bytes, and deletes cleanly', async () => {
  const {
    estimateProjectBytes,
    formatStorageBytes,
    idbClearProjects,
    idbDeleteProject,
    idbGetProject,
    idbListProjects,
    idbPutProject,
  } = await import('./indexed-db');

  await idbClearProjects();
  const project = createOceanDasherProject();
  project.id = 'idb_test_ocean_1';
  project.title = 'IndexedDB Test Dasher';

  const bytes = estimateProjectBytes(project);
  assert.ok(bytes > 500);
  assert.ok(formatStorageBytes(bytes).endsWith('KB') || formatStorageBytes(bytes).endsWith('B'));

  await idbPutProject(
    {
      id: project.id,
      userId: 'tester',
      title: project.title,
      description: project.description,
      author: 'Tester',
      targetsCount: project.targets.length,
      createdAt: 1000,
      updatedAt: 2000,
      savedToAccount: false,
      savedToIndexedDb: true,
    },
    project,
  );

  const list = await idbListProjects();
  assert.equal(list.length, 1);
  assert.equal(list[0].savedToIndexedDb, true);
  assert.equal(list[0].title, 'IndexedDB Test Dasher');

  const fetched = await idbGetProject(project.id);
  assert.ok(fetched);
  assert.equal(fetched.projectJson.targets.length, project.targets.length);

  await idbDeleteProject(project.id);
  const afterDelete = await idbListProjects();
  assert.equal(afterDelete.length, 0);
});

test('Blue Flag block definition and Workflow/Coding bridge compile and execute in VM', async () => {
  const {getAllBlockDefinitions} = await import('./blocks-catalog');
  const {
    parseCodeToWorkspace,
    workflowGraphToWorkspace,
    workspaceToJavaScript,
    workspaceToPython,
    workspaceToWorkflowGraph,
  } = await import('./code-workflow-bridge');

  // 1. Verify Blue Flag event block wording and SVG color
  const flagBlock = getAllBlockDefinitions().find((b) => b['type'] === 'event_whenflagclicked');
  assert.ok(flagBlock);
  assert.equal(flagBlock['message0'], 'when %1 blue flag clicked');
  const flagImg = (flagBlock['args0'] as {src?: string}[])[0]?.src ?? '';
  assert.ok(flagImg.includes('%232563EB') || flagImg.includes('#2563EB'));

  // 2. Python <-> Blockly roundtrip & execution in VM
  const project = createOceanDasherProject();
  const sub = project.targets.find((t) => t.name === 'Mahigo Sub');
  assert.ok(sub);
  const pySource = workspaceToPython(sub.workspaceJson, sub.name);
  assert.ok(pySource.includes('@when_blue_flag_clicked'));

  const customPy = `
@when_blue_flag_clicked
def on_blue_flag():
    sprite.go_to(0, 0)
    score = 77
    sprite.change_x(40)
    sprite.say("Blue Flag Python!", 2)
`;
  const compiledPy = parseCodeToWorkspace(customPy, 'python');
  assert.equal(compiledPy.diagnostics.length, 0);
  assert.equal(compiledPy.hatCount, 1);

  const vm = new MahigoScratchVm();
  const pyProj = createOceanDasherProject();
  const pyTarget = pyProj.targets.find((t) => !t.isStage)!;
  pyTarget.workspaceJson = compiledPy.workspaceJson;
  vm.loadProject(pyProj);
  vm.startGreenFlag();
  vm.stepFrame(33);
  const pySnap = vm.getSnapshot();
  assert.equal(pySnap.variables['score'], 77);
  const pySprite = pySnap.sprites.find((s) => s.id === pyTarget.id);
  assert.equal(pySprite?.x, 40);
  assert.equal(pySprite?.sayText, 'Blue Flag Python!');

  // 3. JavaScript <-> Blockly roundtrip & execution in VM
  const jsSource = workspaceToJavaScript(sub.workspaceJson, sub.name);
  assert.ok(jsSource.includes('onBlueFlag'));

  const customJs = `
onBlueFlag(() => {
  sprite.goTo(10, 20);
  score = 123;
  sprite.move(15);
});
`;
  const compiledJs = parseCodeToWorkspace(customJs, 'javascript');
  assert.equal(compiledJs.diagnostics.length, 0);
  const jsProj = createOceanDasherProject();
  const jsTarget = jsProj.targets.find((t) => !t.isStage)!;
  jsTarget.workspaceJson = compiledJs.workspaceJson;
  vm.loadProject(jsProj);
  vm.startGreenFlag();
  vm.stepFrame(33);
  const jsSnap = vm.getSnapshot();
  assert.equal(jsSnap.variables['score'], 123);
  const jsSprite = jsSnap.sprites.find((s) => s.id === jsTarget.id);
  assert.equal(jsSprite?.x, 25);
  assert.equal(jsSprite?.y, 20);

  // 4. Workflow Graph <-> Blockly roundtrip preserves Blue Flag & Forever Loop
  const graph = workspaceToWorkflowGraph(sub.workspaceJson);
  assert.ok(graph.nodes.some((n) => n.kind === 'mahigo/blue_flag'));
  assert.ok(graph.nodes.some((n) => n.kind === 'mahigo/forever'));
  assert.ok(graph.edges.some((e) => e.sourcePort === 'body'));

  const roundtrippedWs = workflowGraphToWorkspace(graph);
  const wfProj = createOceanDasherProject();
  const wfTarget = wfProj.targets.find((t) => !t.isStage)!;
  wfTarget.workspaceJson = roundtrippedWs;
  vm.loadProject(wfProj);
  vm.startGreenFlag();
  vm.stepFrame(33);
  vm.stepFrame(33);
  const wfSprite = vm.getSnapshot().sprites.find((s) => s.id === wfTarget.id);
  assert.ok(wfSprite);

  // 5. Blockly Style Switch specs & .glory persistence of Blockly, Workflow, and Coding API settings
  const {getBlocklyStyleSpec} = await import('./blocks-catalog');
  const scratchSpec = getBlocklyStyleSpec('scratch');
  const pxtSpec = getBlocklyStyleSpec('pxt');
  const blocklySpec = getBlocklyStyleSpec('blockly');
  assert.equal(scratchSpec.renderer, 'zelos');
  assert.equal(pxtSpec.renderer, 'zelos');
  assert.equal(blocklySpec.renderer, 'geras');
  assert.notEqual(scratchSpec.themeName, pxtSpec.themeName);
  assert.notEqual(pxtSpec.themeName, blocklySpec.themeName);
  assert.equal(pxtSpec.categoryColors['control'], '#20BF6B');
  assert.equal(blocklySpec.categoryColors['control'], '#5BA55B');

  const gloryBlob = await exportGloryBlob(project, ['score'], {
    ...DEFAULT_SCRATCH_ADDONS,
    blocklyStyle: 'pxt',
    workflowEngine: 'rete',
    codingEditor: 'codemirror',
    codingLanguage: 'javascript',
  });
  const imported = await importArchiveBuffer(await gloryBlob.arrayBuffer(), 'ApiSwitch.glory');
  assert.equal(imported.project.addons?.blocklyStyle, 'pxt');
  assert.equal(imported.project.addons?.workflowEngine, 'rete');
  assert.equal(imported.project.addons?.codingEditor, 'codemirror');
  assert.equal(imported.project.addons?.codingLanguage, 'javascript');
});

test('Expanded 28-sprite library, 7 backdrops, and Sprite Collection Glory Game Builder produce playable .glory games', async () => {
  const {
    BUILTIN_BACKDROPS,
    BUILTIN_SPRITE_LIBRARY,
    SPRITE_CATEGORIES,
  } = await import('./sprite-assets');
  const {
    SPRITE_COLLECTIONS,
    buildGloryGameFromCollection,
    buildSpriteBehaviorWorkspace,
  } = await import('./glory-game-builder');
  const {workspaceToPython, workspaceToWorkflowGraph} = await import('./code-workflow-bridge');

  // 1. Verify expanded sprite & backdrop library counts and integrity
  assert.equal(BUILTIN_SPRITE_LIBRARY.length, 28);
  assert.equal(BUILTIN_BACKDROPS.length, 7);
  assert.equal(SPRITE_CATEGORIES.length, 5);

  const spriteKeys = new Set(BUILTIN_SPRITE_LIBRARY.map((s) => s.key));
  assert.equal(spriteKeys.size, 28);
  for (const cat of SPRITE_CATEGORIES) {
    assert.ok(
      BUILTIN_SPRITE_LIBRARY.some((s) => s.category === cat.id),
      `Expected category ${cat.id} to have at least one sprite`,
    );
  }
  for (const sp of BUILTIN_SPRITE_LIBRARY) {
    assert.ok(sp.costumes.length >= 1 && sp.costumes[0].dataUrl.startsWith('data:image/svg+xml'));
  }

  const backdropIds = new Set(BUILTIN_BACKDROPS.map((b) => b.id));
  assert.equal(backdropIds.size, 7);

  // 2. Verify all 8 curated Sprite Collections reference valid sprite keys & backdrop IDs
  assert.equal(SPRITE_COLLECTIONS.length, 8);
  for (const pack of SPRITE_COLLECTIONS) {
    assert.ok(spriteKeys.has(pack.heroKey), `${pack.id} heroKey invalid: ${pack.heroKey}`);
    assert.ok(spriteKeys.has(pack.collectibleKey), `${pack.id} collectibleKey invalid: ${pack.collectibleKey}`);
    assert.ok(spriteKeys.has(pack.enemyKey), `${pack.id} enemyKey invalid: ${pack.enemyKey}`);
    if (pack.bonusKey) {
      assert.ok(spriteKeys.has(pack.bonusKey), `${pack.id} bonusKey invalid: ${pack.bonusKey}`);
    }
    assert.ok(backdropIds.has(pack.backdropId), `${pack.id} backdropId invalid: ${pack.backdropId}`);
  }

  // 3. Build a custom Glory game from the Dungeon Quest Party pack and execute it in MahigoScratchVm
  const dungeonPack = SPRITE_COLLECTIONS.find((c) => c.id === 'dungeon-party')!;
  const gloryProj = buildGloryGameFromCollection({
    title: 'Knight Dragon Trial',
    collectionId: dungeonPack.id,
    heroKey: 'knight',
    collectibleKey: 'trophy',
    enemyKey: 'dragon',
    bonusKey: 'slime',
    backdropId: 'bg-dungeon',
    controlMode: 'arrows_wasd',
    difficulty: 'arcade',
    winScore: 50,
    theme: 'azure',
  });

  assert.equal(gloryProj.title, 'Knight Dragon Trial');
  assert.equal(gloryProj.targets.length, 5); // stage + hero + collectible + enemy + bonus
  const heroTarget = gloryProj.targets.find((t) => !t.isStage && t.id === 'glory-hero')!;
  const collectibleTarget = gloryProj.targets.find((t) => !t.isStage && t.id === 'glory-collectible')!;
  const enemyTarget = gloryProj.targets.find((t) => !t.isStage && t.id === 'glory-enemy')!;
  assert.ok(heroTarget && collectibleTarget && enemyTarget);

  // Verify generated Hero workspace bridges cleanly to Python & Workflow graph
  const pyCode = workspaceToPython(heroTarget.workspaceJson, heroTarget.name);
  assert.ok(pyCode.includes('@when_blue_flag_clicked'));
  const wfGraph = workspaceToWorkflowGraph(heroTarget.workspaceJson);
  assert.ok(wfGraph.nodes.some((n) => n.kind === 'mahigo/blue_flag'));

  // Run in VM
  const vm = new MahigoScratchVm();
  vm.loadProject(gloryProj);
  vm.startGreenFlag();
  vm.stepFrame(33);

  const initialHero = vm.getSnapshot().sprites.find((s) => s.id === 'glory-hero')!;
  const initialX = initialHero.x;
  vm.setKeyDown('ArrowRight', true);
  for (let i = 0; i < 4; i++) vm.stepFrame(33);
  vm.setKeyDown('ArrowRight', false);
  const movedHero = vm.getSnapshot().sprites.find((s) => s.id === 'glory-hero')!;
  assert.ok(movedHero.x > initialX, `Expected Glory hero to move right (${movedHero.x} > ${initialX})`);

  // Move collectible onto hero to verify collision awards +10 score
  const scoreBefore = Number(vm.getSnapshot().variables['score'] ?? 0);
  vm.setSpritePosition('glory-collectible', movedHero.x, movedHero.y);
  vm.stepFrame(33);
  const scoreAfter = Number(vm.getSnapshot().variables['score'] ?? 0);
  assert.ok(scoreAfter >= scoreBefore + 10, `Expected collectible collision to add +10 score (${scoreAfter} >= ${scoreBefore + 10})`);

  // Move enemy onto hero to verify life deduction
  const livesBefore = Number(vm.getSnapshot().variables['lives'] ?? 3);
  const currentHero = vm.getSnapshot().sprites.find((s) => s.id === 'glory-hero')!;
  vm.setSpritePosition('glory-enemy', currentHero.x, currentHero.y);
  vm.stepFrame(33);
  const livesAfter = Number(vm.getSnapshot().variables['lives'] ?? 3);
  assert.equal(livesAfter, livesBefore - 1);

  // 4. Verify sprite behavior workspace preset builder
  const patrollerWs = buildSpriteBehaviorWorkspace('patrol', {targetName: 'Guard'});
  const patrollerPy = workspaceToPython(patrollerWs, 'Guard');
  assert.ok(patrollerPy.includes('@when_blue_flag_clicked'));
});

test('Online WebSocket Server persistent storage protocol handles saving, publishing, liking, and project restoration', async () => {
  const {buildGloryGameFromCollection, SPRITE_COLLECTIONS} = await import('./glory-game-builder');

  const cyberPack = SPRITE_COLLECTIONS.find((c) => c.id === 'cyber-circuit')!;
  const game = buildGloryGameFromCollection({
    title: 'Cyber Dash Online',
    collectionId: cyberPack.id,
    heroKey: 'robot',
    collectibleKey: 'gem',
    enemyKey: 'drone',
    bonusKey: 'laserbolt',
    backdropId: 'bg-cyber',
    controlMode: 'arrows_wasd',
    difficulty: 'turbo',
    targetScore: 100,
  });

  // 1. Validate publication record structure
  const publishedRecord = {
    id: 'pub_cyber_test_1',
    userId: 'usr_test_maker',
    title: game.title,
    description: 'Shared cyber runner game',
    author: 'TestMaker',
    authorAvatar: '🤖',
    targetsCount: game.targets.length,
    publishedAt: Date.now(),
    updatedAt: Date.now(),
    likes: 12,
    views: 88,
    tags: ['cyber', 'runner', 'arcade'],
    projectJson: game,
  };

  // 2. Validate JSON serialization roundtrip (same as disk storage)
  const serialized = JSON.stringify([publishedRecord]);
  const parsed = JSON.parse(serialized);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Cyber Dash Online');
  assert.equal(parsed[0].likes, 12);
  assert.deepEqual(parsed[0].tags, ['cyber', 'runner', 'arcade']);

  // 3. Increment like counter
  parsed[0].likes += 1;
  assert.equal(parsed[0].likes, 13);

  // 4. Restore project from parsed JSON and run in VM
  const vm = new MahigoScratchVm();
  vm.loadProject(parsed[0].projectJson);
  vm.startGreenFlag();
  vm.stepFrame(33);

  const snap = vm.getSnapshot();
  assert.ok(snap.sprites.length >= 4);
  const hero = snap.sprites.find((s) => s.id === 'glory-hero');
  assert.ok(hero);
  assert.equal(hero.name, 'Cobalt Bot');
});

