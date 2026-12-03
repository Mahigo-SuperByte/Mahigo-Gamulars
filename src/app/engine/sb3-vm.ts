import {GamuloryWebGLRenderer} from './gamulory-webgl';
import {KudWasmEngine} from './kudwasm';
import {projectSimple3DScene} from './simple-3d';
import {getThemeDefinition} from './themes';
import {
  AiProviderId,
  AiRuntimeState,
  ApiRuntimeState,
  CameraState,
  CostumeAsset,
  CustomApiDef,
  DEFAULT_SCRATCH_ADDONS,
  MahigoProject,
  NetworkMessage,
  Particle,
  RuntimeSprite,
  ScratchAddonsConfig,
  Simple3DCamera,
  Simple3DObject,
  Simple3DShape,
  SoundAsset,
  SoundSynthConfig,
  SpeechState,
  TextStamp,
  TtsEngineId,
  TtsState,
} from './types';
import {generateAiCostumeImage, generateAiText} from './ai-cdn';

export interface AstNode {
  id: string;
  type: string;
  fields: Record<string, unknown>;
  inputs: Record<string, AstNode>;
  next: AstNode | null;
}

interface ExecFrame {
  nodes: AstNode[];
  pc: number;
  loopKind?: 'forever' | 'repeat' | 'repeat_until';
  remaining?: number;
  condNode?: AstNode;
  procArgs?: Record<string, string | number>;
}

interface Thread {
  id: string;
  spriteId: string;
  hatType: string;
  stack: ExecFrame[];
  waitUntilMs: number;
  waitingCond?: AstNode;
  waitingPromise?: boolean;
  glide?: {
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    startMs: number;
    durationMs: number;
  };
  sayClearAtMs?: number;
  done: boolean;
}

export interface VmPublicSnapshot {
  running: boolean;
  pausedAtBreakpoint: string | null;
  sprites: RuntimeSprite[];
  variables: Record<string, string | number>;
  lists: Record<string, (string | number)[]>;
  askingPrompt: string | null;
  answer: string;
  timerSecs: number;
  camera: CameraState;
  speech: SpeechState;
  tts: TtsState;
  simple3d: {enabled: boolean; objectCount: number; camera: Simple3DCamera};
  api: ApiRuntimeState;
  networkMessages: NetworkMessage[];
  cloudStore: Record<string, string | number>;
  networkRoom: string;
  networkConnected: boolean;
  networkPingMs: number;
  textStamps: TextStamp[];
  particlesCount: number;
  ai: AiRuntimeState;
}

interface RawBlocklyNode {
  id?: string;
  type: string;
  fields?: Record<string, unknown>;
  inputs?: Record<string, {block?: RawBlocklyNode; shadow?: RawBlocklyNode}>;
  next?: {block?: RawBlocklyNode};
}

export function compileWorkspaceToScripts(workspaceJson: Record<string, unknown>): {
  hats: AstNode[];
  procedures: Map<string, {argName: string; body: AstNode[]}>;
} {
  const blocksObj = workspaceJson['blocks'] as {blocks?: RawBlocklyNode[]} | undefined;
  const topList = blocksObj?.blocks ?? [];

  const toAst = (node: RawBlocklyNode | undefined): AstNode | null => {
    if (!node) return null;
    const inputs: Record<string, AstNode> = {};
    if (node.inputs) {
      for (const [key, val] of Object.entries(node.inputs)) {
        const chosen = val?.block ?? val?.shadow;
        const compiled = toAst(chosen);
        if (compiled) inputs[key] = compiled;
      }
    }
    return {
      id: node.id || `${node.type}_${Math.random().toString(36).slice(2, 7)}`,
      type: node.type,
      fields: {...(node.fields ?? {})},
      inputs,
      next: toAst(node.next?.block),
    };
  };

  const hats: AstNode[] = [];
  const procedures = new Map<string, {argName: string; body: AstNode[]}>();

  for (const rawTop of topList) {
    const ast = toAst(rawTop);
    if (!ast) continue;
    if (ast.type === 'procedures_definition') {
      const procName = String(ast.fields['PROC_NAME'] || 'customBlock');
      const argName = String(ast.fields['ARG_NAME'] || 'arg');
      const body = flattenChain(ast.next);
      procedures.set(procName, {argName, body});
    } else {
      hats.push(ast);
    }
  }

  return {hats, procedures};
}

function flattenChain(head: AstNode | null | undefined): AstNode[] {
  const out: AstNode[] = [];
  let cur: AstNode | null | undefined = head;
  let guard = 0;
  while (cur && guard++ < 500) {
    out.push(cur);
    cur = cur.next;
  }
  return out;
}

export class MahigoScratchVm {
  readonly kudwasm = new KudWasmEngine();

  private project: MahigoProject | null = null;
  private sprites: RuntimeSprite[] = [];
  private compiledScripts = new Map<
    string,
    {hats: AstNode[]; procedures: Map<string, {argName: string; body: AstNode[]}>}
  >();

  private variables = new Map<string, string | number>();
  private lists = new Map<string, (string | number)[]>();
  private customApis = new Map<string, CustomApiDef>();

  private threads: Thread[] = [];
  private running = false;
  private turboMode = false;
  private timerStartMs = 0;
  private nowMs = 0;
  private opcodesThisFrame = 0;

  // Input state
  private keysDown = new Set<string>();
  private mouseX = 0;
  private mouseY = 0;
  private mouseDown = false;
  private answer = '';
  private askingPrompt: string | null = null;
  private askWaitResolve: ((ans: string) => void) | null = null;

  // Pen persistent segments (also painted onto penCanvas when attached)
  private penSegments: {x1: number; y1: number; x2: number; y2: number; color: string; size: number}[] = [];
  private penCircles: {x: number; y: number; radius: number; color: string; size: number}[] = [];
  private penStamps: {x: number; y: number; direction: number; size: number; dataUrl: string}[] = [];
  private penCanvas: HTMLCanvasElement | null = null;
  private penCtx: CanvasRenderingContext2D | null = null;

  // Text Engine
  private textStamps: TextStamp[] = [];
  private textStyle = {
    font: 'Outfit',
    size: 20,
    color: '#0F294D',
    align: 'center' as 'left' | 'center' | 'right',
  };

  // Particles
  private particles: Particle[] = [];

  // Camera
  private camera: CameraState = {
    x: 0,
    y: 0,
    zoom: 100,
    followTarget: null,
    shakeIntensity: 0,
    videoEnabled: false,
    videoFlipped: false,
    videoTransparency: 40,
    motionLevel: 12,
  };

  // Speech
  private speech: SpeechState = {
    listening: false,
    lastText: '',
    pitch: 1,
    rate: 1,
    supported: false,
  };
  private recognition: unknown = null;

  // TTS Extension (Google Translate API, Web Speech API, Bing TTS API)
  private ttsState: TtsState = {
    activeEngine: 'google',
    language: 'en',
    pitch: 1,
    rate: 1,
    speaking: false,
    lastSpoken: '',
    lastBackendMode: 'ready',
  };
  private activeTtsAudio: HTMLAudioElement | null = null;

  // Simple 3D World Extension for Kids
  private simple3dCamera: Simple3DCamera = {
    enabled: false,
    far: 240,
    height: 60,
    spin: 30,
  };
  private simple3dObjects: Simple3DObject[] = [];

  // Network
  private broadcastChannel: BroadcastChannel | null = null;
  private networkRoom = 'mahigo-lobby';
  private networkConnected = false;
  private networkPingMs = 14;
  private networkMessages: NetworkMessage[] = [];
  private cloudStore = new Map<string, string | number>();
  private nextNetMsgId = 1;

  // API
  private apiState: ApiRuntimeState = {
    loading: false,
    lastStatus: 0,
    lastResponse: '',
    headers: {},
  };

  // AI Extension (Zero-API-key Puter.js / Pollinations.ai CDN)
  private aiState: AiRuntimeState = {
    busy: false,
    lastPrompt: '',
    lastResponse: '',
    lastImageUrl: '',
    activeProvider: 'pollinations',
    history: [],
  };

  // Audio
  private audioCtx: AudioContext | null = null;
  private soundEnabled = true;
  private audioBufferCache = new Map<string, AudioBuffer>();

  // Image & WebGL renderer caches
  private imageCache = new Map<string, HTMLImageElement>();
  private webglRenderers = new WeakMap<HTMLCanvasElement, GamuloryWebGLRenderer>();
  private videoElement: HTMLVideoElement | null = null;

  // Addons
  private addons: ScratchAddonsConfig = {...DEFAULT_SCRATCH_ADDONS};

  private onChangeListeners = new Set<() => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      const w = window as unknown as Record<string, unknown>;
      this.speech.supported = Boolean(w['SpeechRecognition'] || w['webkitSpeechRecognition']);
    }
  }

  setAddons(addons: ScratchAddonsConfig): void {
    this.addons = {...addons};
  }

  getAddons(): ScratchAddonsConfig {
    return {...this.addons};
  }

  subscribe(fn: () => void): () => void {
    this.onChangeListeners.add(fn);
    return () => this.onChangeListeners.delete(fn);
  }

  private emitChange(): void {
    for (const fn of this.onChangeListeners) fn();
  }

  loadProject(project: MahigoProject): void {
    this.stopAll();
    this.project = project;
    this.kudwasm.initSync();
    this.kudwasm.resetRuntimeState();

    this.variables.clear();
    for (const v of project.variables) {
      this.variables.set(v.name, v.value);
    }

    this.lists.clear();
    for (const l of project.lists) {
      this.lists.set(l.name, [...l.items]);
    }

    this.customApis.clear();
    for (const api of project.customApis) {
      this.customApis.set(api.name, {...api});
    }

    this.resetSpritesFromProject();
    this.recompileAllScripts();
    this.clearStageEffects();
    this.emitChange();
  }

  private resetSpritesFromProject(): void {
    if (!this.project) return;
    this.sprites = this.project.targets.map((t) => ({
      id: t.id,
      templateId: t.id,
      name: t.name,
      isStage: t.isStage,
      isClone: false,
      x: t.x,
      y: t.y,
      direction: t.direction,
      size: t.size,
      prevX: t.x,
      prevY: t.y,
      prevDirection: t.direction,
      prevSize: t.size,
      visible: t.visible,
      draggable: t.draggable,
      rotationStyle: t.rotationStyle,
      currentCostume: t.currentCostume,
      costumes: t.costumes,
      sounds: t.sounds,
      volume: t.volume,
      pitchEffect: 0,
      panEffect: 0,
      layerOrder: t.layerOrder,
      effects: {color: 0, brightness: 0, ghost: 0, pixelate: 0, mosaic: 0},
      sayText: '',
      sayMode: null,
      penDown: false,
      penColor: '#2563EB',
      penSize: 3,
      vx: 0,
      vy: 0,
      gravity: 0,
      onFloor: false,
    }));
  }

  updateTargetWorkspace(targetId: string, workspaceJson: Record<string, unknown>): void {
    if (!this.project) return;
    const target = this.project.targets.find((t) => t.id === targetId);
    if (!target) return;
    target.workspaceJson = workspaceJson;
    this.compiledScripts.set(targetId, compileWorkspaceToScripts(workspaceJson));
  }

  syncProjectData(project: MahigoProject): void {
    this.project = project;
    for (const v of project.variables) {
      if (!this.variables.has(v.name)) {
        this.variables.set(v.name, v.value);
      }
    }
    for (const l of project.lists) {
      if (!this.lists.has(l.name)) {
        this.lists.set(l.name, [...l.items]);
      }
    }
    this.customApis.clear();
    for (const api of project.customApis) {
      this.customApis.set(api.name, {...api});
    }
    this.recompileAllScripts();
  }

  private recompileAllScripts(): void {
    this.compiledScripts.clear();
    if (!this.project) return;
    for (const target of this.project.targets) {
      this.compiledScripts.set(target.id, compileWorkspaceToScripts(target.workspaceJson));
    }
  }

  setTurboMode(enabled: boolean): void {
    this.turboMode = enabled;
  }

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  startGreenFlag(): void {
    if (!this.project) return;
    this.threads = [];
    this.kudwasm.clearBreakpoint();
    this.kudwasm.resetRuntimeState();
    this.timerStartMs = this.nowMs;
    this.askingPrompt = null;
    this.askWaitResolve = null;

    // Reset variables/lists to project initial values on Green Flag
    for (const v of this.project.variables) {
      this.variables.set(v.name, v.value);
    }
    for (const l of this.project.lists) {
      this.lists.set(l.name, [...l.items]);
    }

    this.resetSpritesFromProject();
    this.clearStageEffects();
    this.recompileAllScripts();

    this.running = true;
    for (const sprite of this.sprites) {
      const compiled = this.compiledScripts.get(sprite.templateId);
      if (!compiled) continue;
      for (const hat of compiled.hats) {
        if (hat.type === 'event_whenflagclicked') {
          this.spawnThread(sprite.id, hat);
        }
      }
    }
    this.emitChange();
  }

  stopAll(): void {
    this.running = false;
    this.threads = [];
    this.askingPrompt = null;
    this.askWaitResolve = null;
    this.kudwasm.clearBreakpoint();
    this.stopSpeechRecognition();
    this.sprites = this.sprites.filter((s) => !s.isClone);
    for (const s of this.sprites) {
      s.sayText = '';
      s.sayMode = null;
    }
    this.emitChange();
  }

  clearStageEffects(): void {
    this.penSegments = [];
    this.penCircles = [];
    this.penStamps = [];
    if (this.penCtx && this.penCanvas) {
      this.penCtx.clearRect(0, 0, this.penCanvas.width, this.penCanvas.height);
    }
    this.textStamps = [];
    this.particles = [];
    this.simple3dObjects = [];
    this.simple3dCamera = {
      enabled: false,
      far: 240,
      height: 60,
      spin: 30,
    };
    this.camera = {
      ...this.camera,
      x: 0,
      y: 0,
      zoom: 100,
      followTarget: null,
      shakeIntensity: 0,
    };
  }

  setSpritePosition(spriteId: string, x: number, y: number): void {
    const sp = this.sprites.find((s) => s.id === spriteId && !s.isStage);
    if (!sp) return;
    if (this.addons.removeFencing) {
      sp.x = x;
      sp.y = y;
    } else {
      sp.x = Math.max(-240, Math.min(240, x));
      sp.y = Math.max(-180, Math.min(180, y));
    }
    sp.prevX = sp.x;
    sp.prevY = sp.y;
    this.emitChange();
  }

  executeDirectStatement(ast: AstNode, spriteId?: string): void {
    const sprite =
      (spriteId ? this.sprites.find((s) => s.id === spriteId) : undefined) ??
      this.sprites.find((s) => !s.isStage) ??
      this.sprites[0];
    if (!sprite) return;
    const dummyThread: Thread = {
      id: 'direct',
      spriteId: sprite.id,
      hatType: 'direct',
      stack: [],
      waitUntilMs: 0,
      done: false,
    };
    this.executeStatement(ast, sprite, dummyThread);
    this.emitChange();
  }

  evalDirectValue(ast: AstNode, spriteId?: string): string | number {
    const sprite =
      (spriteId ? this.sprites.find((s) => s.id === spriteId) : undefined) ??
      this.sprites.find((s) => !s.isStage) ??
      this.sprites[0];
    if (!sprite) return 0;
    const dummyThread: Thread = {
      id: 'direct_val',
      spriteId: sprite.id,
      hatType: 'direct',
      stack: [],
      waitUntilMs: 0,
      done: false,
    };
    return this.evalValue(ast, sprite, dummyThread, 0);
  }

  evalDirectBoolean(ast: AstNode, spriteId?: string): boolean {
    const sprite =
      (spriteId ? this.sprites.find((s) => s.id === spriteId) : undefined) ??
      this.sprites.find((s) => !s.isStage) ??
      this.sprites[0];
    if (!sprite) return false;
    const dummyThread: Thread = {
      id: 'direct_bool',
      spriteId: sprite.id,
      hatType: 'direct',
      stack: [],
      waitUntilMs: 0,
      done: false,
    };
    return this.evalBoolean(ast, sprite, dummyThread);
  }

  resumeFromBreakpoint(): void {
    this.kudwasm.clearBreakpoint();
    this.emitChange();
  }

  stepOneCycle(): void {
    const wasPaused = this.kudwasm.isPaused();
    this.kudwasm.clearBreakpoint();
    this.stepFrame(16.6, true);
    if (wasPaused && !this.kudwasm.isPaused()) {
      this.kudwasm.triggerBreakpoint('single-step');
    }
    this.emitChange();
  }

  setKeyDown(key: string, down: boolean): void {
    const normalized = this.normalizeKey(key);
    this.applyKeyState(normalized, down);
    if (this.addons.wasdToArrows) {
      const wasdMap: Record<string, string> = {
        w: 'up arrow',
        a: 'left arrow',
        s: 'down arrow',
        d: 'right arrow',
      };
      const mapped = wasdMap[normalized];
      if (mapped) this.applyKeyState(mapped, down);
    }
  }

  private applyKeyState(normalized: string, down: boolean): void {
    const wasDown = this.keysDown.has(normalized);
    if (down) {
      this.keysDown.add(normalized);
      if (!wasDown) {
        this.triggerKeyHats(normalized);
      }
    } else {
      this.keysDown.delete(normalized);
    }
  }

  clearAllKeys(): void {
    this.keysDown.clear();
    this.mouseDown = false;
  }

  setPointer(stageX: number, stageY: number, down?: boolean): void {
    this.mouseX = Math.max(-240, Math.min(240, stageX));
    this.mouseY = Math.max(-180, Math.min(180, stageY));
    if (down !== undefined) {
      const clicked = down && !this.mouseDown;
      this.mouseDown = down;
      if (clicked) {
        this.handleStageClick(this.mouseX, this.mouseY);
      }
    }
  }

  submitAnswer(value: string): void {
    this.answer = value;
    this.askingPrompt = null;
    if (this.askWaitResolve) {
      const fn = this.askWaitResolve;
      this.askWaitResolve = null;
      fn(value);
    }
    this.emitChange();
  }

  simulateSpeechPhrase(phrase: string): void {
    const clean = phrase.trim();
    if (!clean) return;
    this.speech.lastText = clean;
    this.triggerSpeechHats(clean);
    this.emitChange();
  }

  private normalizeKey(raw: string): string {
    const lower = raw.toLowerCase();
    if (lower === ' ' || lower === 'spacebar') return 'space';
    if (lower === 'arrowup') return 'up arrow';
    if (lower === 'arrowdown') return 'down arrow';
    if (lower === 'arrowleft') return 'left arrow';
    if (lower === 'arrowright') return 'right arrow';
    return lower;
  }

  private triggerKeyHats(key: string): void {
    if (!this.project) return;
    this.running = true;
    for (const sprite of this.sprites) {
      const compiled = this.compiledScripts.get(sprite.templateId);
      if (!compiled) continue;
      for (const hat of compiled.hats) {
        if (hat.type === 'event_whenkeypressed') {
          const opt = String(hat.fields['KEY_OPTION'] || 'space').toLowerCase();
          if (opt === 'any' || opt === key) {
            this.spawnThread(sprite.id, hat);
          }
        }
      }
    }
  }

  private handleStageClick(sx: number, sy: number): void {
    for (let i = this.sprites.length - 1; i >= 0; i--) {
      const sp = this.sprites[i];
      if (sp.isStage || !sp.visible) continue;
      const hitRadius = (44 * sp.size) / 100;
      if (Math.hypot(sx - sp.x, sy - sp.y) <= hitRadius) {
        const compiled = this.compiledScripts.get(sp.templateId);
        if (!compiled) continue;
        this.running = true;
        for (const hat of compiled.hats) {
          if (hat.type === 'event_whenthisspriteclicked') {
            this.spawnThread(sp.id, hat);
          }
        }
        break;
      }
    }
  }

  private triggerBroadcast(msgName: string): Thread[] {
    const spawned: Thread[] = [];
    for (const sprite of this.sprites) {
      const compiled = this.compiledScripts.get(sprite.templateId);
      if (!compiled) continue;
      for (const hat of compiled.hats) {
        if (
          hat.type === 'event_whenbroadcastreceived' &&
          String(hat.fields['BROADCAST_OPTION'] || '') === msgName
        ) {
          spawned.push(this.spawnThread(sprite.id, hat));
        }
      }
    }
    return spawned;
  }

  private triggerSpeechHats(spoken: string): void {
    const lower = spoken.toLowerCase();
    for (const sprite of this.sprites) {
      const compiled = this.compiledScripts.get(sprite.templateId);
      if (!compiled) continue;
      for (const hat of compiled.hats) {
        if (hat.type === 'speech_when_hear') {
          const phrase = String(hat.fields['PHRASE'] || '').toLowerCase();
          if (phrase && lower.includes(phrase)) {
            this.running = true;
            this.spawnThread(sprite.id, hat);
          }
        }
      }
    }
  }

  private triggerNetworkHats(channel: string): void {
    for (const sprite of this.sprites) {
      const compiled = this.compiledScripts.get(sprite.templateId);
      if (!compiled) continue;
      for (const hat of compiled.hats) {
        if (
          hat.type === 'network_when_received' &&
          String(hat.fields['CHANNEL'] || '') === channel
        ) {
          this.running = true;
          this.spawnThread(sprite.id, hat);
        }
      }
    }
  }

  private spawnThread(spriteId: string, hatNode: AstNode): Thread {
    const body = flattenChain(hatNode.next);
    const thread: Thread = {
      id: `thr_${Math.random().toString(36).slice(2, 9)}`,
      spriteId,
      hatType: hatNode.type,
      stack: [{nodes: body, pc: 0}],
      waitUntilMs: 0,
      done: body.length === 0,
    };
    this.threads.push(thread);
    return thread;
  }

  stepFrame(dtMs: number, singleStep = false): void {
    const clampedDt = Math.min(50, Math.max(1, dtMs));
    this.nowMs += clampedDt;
    const frameStart = typeof performance !== 'undefined' ? performance.now() : this.nowMs;

    // Snapshot previous transforms for frame interpolation addon
    for (const sp of this.sprites) {
      sp.prevX = sp.x;
      sp.prevY = sp.y;
      sp.prevDirection = sp.direction;
      sp.prevSize = sp.size;
    }

    // Update particles & camera shake & typewriter text
    this.updateParticles(clampedDt / 1000);
    this.updateTextTypewriters();
    if (this.camera.shakeIntensity > 0) {
      this.camera.shakeIntensity = Math.max(0, this.camera.shakeIntensity - clampedDt * 0.025);
    }
    if (this.camera.followTarget) {
      const targetSp = this.sprites.find((s) => s.name === this.camera.followTarget && !s.isStage);
      if (targetSp) {
        this.camera.x += (targetSp.x - this.camera.x) * 0.18;
        this.camera.y += (targetSp.y - this.camera.y) * 0.18;
      }
    }

    if (!this.running || this.kudwasm.isPaused()) {
      return;
    }

    this.opcodesThisFrame = 0;
    const maxCycles = singleStep ? 1 : this.turboMode ? 12 : 1;

    for (let cycle = 0; cycle < maxCycles; cycle++) {
      const currentThreads = [...this.threads];
      for (const thr of currentThreads) {
        if (thr.done) continue;
        this.stepThread(thr, singleStep);
        if (this.kudwasm.isPaused()) break;
      }
      if (this.kudwasm.isPaused()) break;
    }

    // Clear expired say bubbles
    for (const sp of this.sprites) {
      // Check active threads for expired say timers
      const activeSay = this.threads.some(
        (t) => !t.done && t.spriteId === sp.id && t.sayClearAtMs && this.nowMs < t.sayClearAtMs,
      );
      if (!activeSay) {
        // Keep persistent looks_say unless cleared
      }
    }

    // Prune completed threads
    this.threads = this.threads.filter((t) => !t.done);

    const elapsedMs =
      (typeof performance !== 'undefined' ? performance.now() : this.nowMs) - frameStart;
    this.kudwasm.recordTelemetry(this.opcodesThisFrame, elapsedMs);
  }

  private stepThread(thr: Thread, singleStep: boolean): void {
    const sprite = this.sprites.find((s) => s.id === thr.spriteId);
    if (!sprite) {
      thr.done = true;
      return;
    }

    if (thr.waitingPromise) return;

    if (thr.waitUntilMs > 0) {
      if (this.nowMs < thr.waitUntilMs) return;
      thr.waitUntilMs = 0;
      if (thr.sayClearAtMs && this.nowMs >= thr.sayClearAtMs) {
        sprite.sayText = '';
        sprite.sayMode = null;
        thr.sayClearAtMs = undefined;
      }
    }

    if (thr.waitingCond) {
      if (!this.evalBoolean(thr.waitingCond, sprite, thr)) return;
      thr.waitingCond = undefined;
    }

    if (thr.glide) {
      const progress = Math.min(1, (this.nowMs - thr.glide.startMs) / Math.max(1, thr.glide.durationMs));
      const nextX = thr.glide.startX + (thr.glide.targetX - thr.glide.startX) * progress;
      const nextY = thr.glide.startY + (thr.glide.targetY - thr.glide.startY) * progress;
      this.moveSpriteTo(sprite, nextX, nextY);
      if (progress < 1) return;
      thr.glide = undefined;
    }

    let stepsInSlice = 0;
    const maxStepsPerFrame = singleStep ? 1 : 220;

    while (thr.stack.length > 0 && stepsInSlice < maxStepsPerFrame) {
      const frame = thr.stack[thr.stack.length - 1];
      if (frame.pc >= frame.nodes.length) {
        if (frame.loopKind === 'forever') {
          frame.pc = 0;
          return; // Scratch yield at end of forever loop
        }
        if (frame.loopKind === 'repeat' && (frame.remaining ?? 0) > 1) {
          frame.remaining = (frame.remaining ?? 1) - 1;
          frame.pc = 0;
          return; // Scratch yield at end of repeat iteration
        }
        if (frame.loopKind === 'repeat_until' && frame.condNode) {
          if (!this.evalBoolean(frame.condNode, sprite, thr)) {
            frame.pc = 0;
            return;
          }
        }
        thr.stack.pop();
        continue;
      }

      const node = frame.nodes[frame.pc++];
      stepsInSlice++;
      this.opcodesThisFrame++;

      const yielded = this.executeStatement(node, sprite, thr);
      if (yielded || this.kudwasm.isPaused()) {
        return;
      }
    }

    if (thr.stack.length === 0) {
      thr.done = true;
    }
  }

  private executeStatement(node: AstNode, sprite: RuntimeSprite, thr: Thread): boolean {
    const f = node.fields;
    const inp = node.inputs;

    switch (node.type) {
      // === MOTION ===
      case 'motion_movesteps': {
        const steps = this.evalNumber(inp['STEPS'], sprite, thr, 10);
        const rad = ((90 - sprite.direction) * Math.PI) / 180;
        this.moveSpriteTo(sprite, sprite.x + Math.cos(rad) * steps, sprite.y + Math.sin(rad) * steps);
        return false;
      }
      case 'motion_turnright': {
        sprite.direction = this.wrapAngle(sprite.direction + this.evalNumber(inp['DEGREES'], sprite, thr, 15));
        return false;
      }
      case 'motion_turnleft': {
        sprite.direction = this.wrapAngle(sprite.direction - this.evalNumber(inp['DEGREES'], sprite, thr, 15));
        return false;
      }
      case 'motion_gotoxy': {
        const x = this.evalNumber(inp['X'], sprite, thr, 0);
        const y = this.evalNumber(inp['Y'], sprite, thr, 0);
        this.moveSpriteTo(sprite, x, y);
        return false;
      }
      case 'motion_goto': {
        const to = String(f['TO'] || '_random_');
        if (to === '_mouse_') {
          this.moveSpriteTo(sprite, this.mouseX, this.mouseY);
        } else {
          this.moveSpriteTo(sprite, Math.round(Math.random() * 420 - 210), Math.round(Math.random() * 300 - 150));
        }
        return false;
      }
      case 'motion_glidesecstoxy': {
        const secs = Math.max(0.02, this.evalNumber(inp['SECS'], sprite, thr, 1));
        const tx = this.evalNumber(inp['X'], sprite, thr, 0);
        const ty = this.evalNumber(inp['Y'], sprite, thr, 0);
        thr.glide = {
          startX: sprite.x,
          startY: sprite.y,
          targetX: tx,
          targetY: ty,
          startMs: this.nowMs,
          durationMs: secs * 1000,
        };
        return true;
      }
      case 'motion_pointindirection': {
        sprite.direction = this.wrapAngle(this.evalNumber(inp['DIRECTION'], sprite, thr, 90));
        return false;
      }
      case 'motion_pointtowards': {
        const towards = String(f['TOWARDS'] || '_mouse_');
        const tx = towards === '_center_' ? 0 : this.mouseX;
        const ty = towards === '_center_' ? 0 : this.mouseY;
        const deg = (Math.atan2(tx - sprite.x, ty - sprite.y) * 180) / Math.PI;
        sprite.direction = this.wrapAngle(deg);
        return false;
      }
      case 'motion_changexby': {
        this.moveSpriteTo(sprite, sprite.x + this.evalNumber(inp['DX'], sprite, thr, 10), sprite.y);
        return false;
      }
      case 'motion_setx': {
        this.moveSpriteTo(sprite, this.evalNumber(inp['X'], sprite, thr, 0), sprite.y);
        return false;
      }
      case 'motion_changeyby': {
        this.moveSpriteTo(sprite, sprite.x, sprite.y + this.evalNumber(inp['DY'], sprite, thr, 10));
        return false;
      }
      case 'motion_sety': {
        this.moveSpriteTo(sprite, sprite.x, this.evalNumber(inp['Y'], sprite, thr, 0));
        return false;
      }
      case 'motion_ifonedgebounce': {
        if (sprite.x > 220) {
          sprite.x = 220;
          sprite.direction = this.wrapAngle(-sprite.direction);
        } else if (sprite.x < -220) {
          sprite.x = -220;
          sprite.direction = this.wrapAngle(-sprite.direction);
        }
        if (sprite.y > 160) {
          sprite.y = 160;
          sprite.direction = this.wrapAngle(180 - sprite.direction);
        } else if (sprite.y < -160) {
          sprite.y = -160;
          sprite.direction = this.wrapAngle(180 - sprite.direction);
        }
        return false;
      }
      case 'motion_setrotationstyle': {
        sprite.rotationStyle = String(f['STYLE'] || 'all around') as RuntimeSprite['rotationStyle'];
        return false;
      }

      // === LOOKS ===
      case 'looks_say': {
        sprite.sayText = String(this.evalValue(inp['MESSAGE'], sprite, thr, ''));
        sprite.sayMode = sprite.sayText ? 'say' : null;
        return false;
      }
      case 'looks_sayforsecs': {
        sprite.sayText = String(this.evalValue(inp['MESSAGE'], sprite, thr, 'Hello!'));
        sprite.sayMode = sprite.sayText ? 'say' : null;
        const secs = Math.max(0.05, this.evalNumber(inp['SECS'], sprite, thr, 2));
        thr.waitUntilMs = this.nowMs + secs * 1000;
        thr.sayClearAtMs = thr.waitUntilMs;
        return true;
      }
      case 'looks_think': {
        sprite.sayText = String(this.evalValue(inp['MESSAGE'], sprite, thr, ''));
        sprite.sayMode = sprite.sayText ? 'think' : null;
        return false;
      }
      case 'looks_thinkforsecs': {
        sprite.sayText = String(this.evalValue(inp['MESSAGE'], sprite, thr, 'Hmm...'));
        sprite.sayMode = sprite.sayText ? 'think' : null;
        const secs = Math.max(0.05, this.evalNumber(inp['SECS'], sprite, thr, 2));
        thr.waitUntilMs = this.nowMs + secs * 1000;
        thr.sayClearAtMs = thr.waitUntilMs;
        return true;
      }
      case 'looks_switchcostumeto': {
        const val = this.evalValue(inp['COSTUME'], sprite, thr, 1);
        if (typeof val === 'number' || !Number.isNaN(Number(val))) {
          const idx = Math.max(0, Math.min(sprite.costumes.length - 1, Math.trunc(Number(val)) - 1));
          sprite.currentCostume = idx;
        } else {
          const found = sprite.costumes.findIndex((c) => c.name === String(val));
          if (found >= 0) sprite.currentCostume = found;
        }
        return false;
      }
      case 'looks_nextcostume': {
        if (sprite.costumes.length > 0) {
          sprite.currentCostume = (sprite.currentCostume + 1) % sprite.costumes.length;
        }
        return false;
      }
      case 'looks_switchbackdropto': {
        const stage = this.sprites.find((s) => s.isStage);
        if (stage && stage.costumes.length > 0) {
          const target = String(this.evalValue(inp['BACKDROP'], sprite, thr, ''));
          const byName = stage.costumes.findIndex((c) => c.name === target);
          if (byName >= 0) {
            stage.currentCostume = byName;
          } else {
            const byIdx = Number(target);
            if (Number.isFinite(byIdx)) {
              stage.currentCostume = Math.max(0, Math.min(stage.costumes.length - 1, Math.trunc(byIdx) - 1));
            }
          }
        }
        return false;
      }
      case 'looks_nextbackdrop': {
        const stage = this.sprites.find((s) => s.isStage);
        if (stage && stage.costumes.length > 0) {
          stage.currentCostume = (stage.currentCostume + 1) % stage.costumes.length;
        }
        return false;
      }
      case 'looks_changesizeby': {
        sprite.size = Math.max(5, Math.min(400, sprite.size + this.evalNumber(inp['CHANGE'], sprite, thr, 10)));
        return false;
      }
      case 'looks_setsizeto': {
        sprite.size = Math.max(5, Math.min(400, this.evalNumber(inp['SIZE'], sprite, thr, 100)));
        return false;
      }
      case 'looks_changeeffectby': {
        const eff = String(f['EFFECT'] || 'COLOR');
        const delta = this.evalNumber(inp['CHANGE'], sprite, thr, 25);
        this.applyGraphicEffect(sprite, eff, delta, true);
        return false;
      }
      case 'looks_seteffectto': {
        const eff = String(f['EFFECT'] || 'COLOR');
        const val = this.evalNumber(inp['VALUE'], sprite, thr, 0);
        this.applyGraphicEffect(sprite, eff, val, false);
        return false;
      }
      case 'looks_cleargraphiceffects': {
        sprite.effects = {color: 0, brightness: 0, ghost: 0, pixelate: 0, mosaic: 0};
        return false;
      }
      case 'looks_show': {
        sprite.visible = true;
        return false;
      }
      case 'looks_hide': {
        sprite.visible = false;
        return false;
      }
      case 'looks_gotofrontback': {
        const dir = String(f['FRONT_BACK'] || 'front');
        const idx = this.sprites.indexOf(sprite);
        if (idx > 0) {
          this.sprites.splice(idx, 1);
          if (dir === 'front') this.sprites.push(sprite);
          else this.sprites.splice(1, 0, sprite);
        }
        return false;
      }

      // === SOUND ===
      case 'sound_play': {
        const preset = String(f['SOUND_MENU'] || 'pop') as SoundAsset['preset'];
        this.playSoundPreset(preset, sprite);
        return false;
      }
      case 'sound_playuntildone': {
        const preset = String(f['SOUND_MENU'] || 'pop') as SoundAsset['preset'];
        this.playSoundPreset(preset, sprite);
        thr.waitUntilMs = this.nowMs + 220;
        return true;
      }
      case 'sound_stopallsounds': {
        if (this.audioCtx) {
          this.audioCtx.close().catch(() => undefined);
          this.audioCtx = null;
        }
        return false;
      }
      case 'sound_playnote': {
        const note = this.evalNumber(inp['NOTE'], sprite, thr, 60);
        const beats = Math.max(0.05, this.evalNumber(inp['BEATS'], sprite, thr, 0.5));
        this.playMidiNote(note, beats * 0.4, sprite);
        thr.waitUntilMs = this.nowMs + beats * 400;
        return true;
      }
      case 'sound_playdrum': {
        const drum = String(f['DRUM'] || 'kick');
        const beats = Math.max(0.05, this.evalNumber(inp['BEATS'], sprite, thr, 0.25));
        this.playDrum(drum, sprite);
        thr.waitUntilMs = this.nowMs + beats * 400;
        return true;
      }
      case 'sound_changeeffectby': {
        const eff = String(f['EFFECT'] || 'PITCH');
        const val = this.evalNumber(inp['VALUE'], sprite, thr, 10);
        if (eff === 'PITCH') sprite.pitchEffect += val;
        else sprite.panEffect += val;
        return false;
      }
      case 'sound_seteffectto': {
        const eff = String(f['EFFECT'] || 'PITCH');
        const val = this.evalNumber(inp['VALUE'], sprite, thr, 0);
        if (eff === 'PITCH') sprite.pitchEffect = val;
        else sprite.panEffect = val;
        return false;
      }
      case 'sound_cleareffects': {
        sprite.pitchEffect = 0;
        sprite.panEffect = 0;
        return false;
      }
      case 'sound_changevolumeby': {
        sprite.volume = Math.max(0, Math.min(100, sprite.volume + this.evalNumber(inp['VOLUME'], sprite, thr, -10)));
        return false;
      }
      case 'sound_setvolumeto': {
        sprite.volume = Math.max(0, Math.min(100, this.evalNumber(inp['VOLUME'], sprite, thr, 100)));
        return false;
      }

      // === EVENTS ===
      case 'event_broadcast': {
        const msg = String(this.evalValue(inp['BROADCAST_INPUT'], sprite, thr, 'message1'));
        this.triggerBroadcast(msg);
        return false;
      }
      case 'event_broadcastandwait': {
        const msg = String(this.evalValue(inp['BROADCAST_INPUT'], sprite, thr, 'message1'));
        this.triggerBroadcast(msg);
        thr.waitUntilMs = this.nowMs + 50;
        return true;
      }

      // === CONTROL ===
      case 'control_wait': {
        const secs = Math.max(0.01, this.evalNumber(inp['DURATION'], sprite, thr, 1));
        thr.waitUntilMs = this.nowMs + secs * 1000;
        return true;
      }
      case 'control_repeat': {
        const times = Math.max(0, Math.trunc(this.evalNumber(inp['TIMES'], sprite, thr, 10)));
        const sub = flattenChain(inp['SUBSTACK']);
        if (times > 0 && sub.length > 0) {
          thr.stack.push({nodes: sub, pc: 0, loopKind: 'repeat', remaining: times});
        }
        return false;
      }
      case 'control_forever': {
        const sub = flattenChain(inp['SUBSTACK']);
        if (sub.length > 0) {
          thr.stack.push({nodes: sub, pc: 0, loopKind: 'forever'});
        }
        return false;
      }
      case 'control_if': {
        const cond = this.evalBoolean(inp['CONDITION'], sprite, thr);
        if (cond) {
          const sub = flattenChain(inp['SUBSTACK']);
          if (sub.length > 0) thr.stack.push({nodes: sub, pc: 0});
        }
        return false;
      }
      case 'control_if_else': {
        const cond = this.evalBoolean(inp['CONDITION'], sprite, thr);
        const sub = flattenChain(cond ? inp['SUBSTACK'] : inp['SUBSTACK2']);
        if (sub.length > 0) thr.stack.push({nodes: sub, pc: 0});
        return false;
      }
      case 'control_wait_until': {
        if (!this.evalBoolean(inp['CONDITION'], sprite, thr)) {
          thr.waitingCond = inp['CONDITION'];
          return true;
        }
        return false;
      }
      case 'control_repeat_until': {
        const condNode = inp['CONDITION'];
        if (!this.evalBoolean(condNode, sprite, thr)) {
          const sub = flattenChain(inp['SUBSTACK']);
          if (sub.length > 0) {
            thr.stack.push({nodes: sub, pc: 0, loopKind: 'repeat_until', condNode});
          }
        }
        return false;
      }
      case 'control_stop': {
        const opt = String(f['STOP_OPTION'] || 'all');
        if (opt === 'all') {
          this.stopAll();
        } else if (opt === 'this script') {
          thr.done = true;
          thr.stack = [];
        } else {
          for (const t of this.threads) {
            if (t.spriteId === sprite.id && t.id !== thr.id) t.done = true;
          }
        }
        return true;
      }
      case 'control_create_clone_of': {
        const opt = String(f['CLONE_OPTION'] || '_myself_');
        const source =
          opt === '_myself_'
            ? sprite
            : this.sprites.find((s) => s.name === opt && !s.isClone && !s.isStage);
        const cloneCap = this.addons.infiniteClones ? 5000 : 300;
        if (source && this.sprites.filter((s) => s.isClone).length < cloneCap) {
          const clone: RuntimeSprite = {
            ...source,
            id: `clone_${Math.random().toString(36).slice(2, 9)}`,
            isClone: true,
            effects: {...source.effects},
          };
          this.sprites.push(clone);
          const compiled = this.compiledScripts.get(clone.templateId);
          if (compiled) {
            for (const hat of compiled.hats) {
              if (hat.type === 'control_start_as_clone') {
                this.spawnThread(clone.id, hat);
              }
            }
          }
        }
        return false;
      }
      case 'control_delete_this_clone': {
        if (sprite.isClone) {
          this.sprites = this.sprites.filter((s) => s.id !== sprite.id);
          thr.done = true;
          thr.stack = [];
        }
        return true;
      }

      // === SENSING ===
      case 'sensing_askandwait': {
        const q = String(this.evalValue(inp['QUESTION'], sprite, thr, 'What is your name?'));
        this.askingPrompt = q;
        thr.waitingPromise = true;
        this.askWaitResolve = () => {
          thr.waitingPromise = false;
        };
        this.emitChange();
        return true;
      }
      case 'sensing_setdragmode': {
        sprite.draggable = String(f['DRAG_MODE']) === 'draggable';
        return false;
      }
      case 'sensing_resettimer': {
        this.timerStartMs = this.nowMs;
        return false;
      }

      // === VARIABLES & LISTS ===
      case 'data_setvariableto': {
        const name = String(f['VARIABLE'] || 'score');
        const val = this.evalValue(inp['VALUE'], sprite, thr, 0);
        this.variables.set(name, val);
        return false;
      }
      case 'data_changevariableby': {
        const name = String(f['VARIABLE'] || 'score');
        const delta = this.evalNumber(inp['VALUE'], sprite, thr, 1);
        const cur = Number(this.variables.get(name) ?? 0);
        this.variables.set(name, (Number.isFinite(cur) ? cur : 0) + delta);
        return false;
      }
      case 'data_showvariable': {
        const name = String(f['VARIABLE'] || 'score');
        const v = this.project?.variables.find((x) => x.name === name);
        if (v) v.visible = true;
        return false;
      }
      case 'data_hidevariable': {
        const name = String(f['VARIABLE'] || 'score');
        const v = this.project?.variables.find((x) => x.name === name);
        if (v) v.visible = false;
        return false;
      }
      case 'data_addtolist': {
        const name = String(f['LIST'] || 'inventory');
        const arr = this.getOrCreateList(name);
        arr.push(this.evalValue(inp['ITEM'], sprite, thr, ''));
        return false;
      }
      case 'data_deleteoflist': {
        const name = String(f['LIST'] || 'inventory');
        const arr = this.getOrCreateList(name);
        const idx = Math.trunc(this.evalNumber(inp['INDEX'], sprite, thr, 1)) - 1;
        if (idx >= 0 && idx < arr.length) arr.splice(idx, 1);
        return false;
      }
      case 'data_deletealloflist': {
        const name = String(f['LIST'] || 'inventory');
        this.lists.set(name, []);
        return false;
      }
      case 'data_insertatlist': {
        const name = String(f['LIST'] || 'inventory');
        const arr = this.getOrCreateList(name);
        const idx = Math.max(0, Math.trunc(this.evalNumber(inp['INDEX'], sprite, thr, 1)) - 1);
        arr.splice(idx, 0, this.evalValue(inp['ITEM'], sprite, thr, ''));
        return false;
      }
      case 'data_replaceitemoflist': {
        const name = String(f['LIST'] || 'inventory');
        const arr = this.getOrCreateList(name);
        const idx = Math.trunc(this.evalNumber(inp['INDEX'], sprite, thr, 1)) - 1;
        if (idx >= 0 && idx < arr.length) {
          arr[idx] = this.evalValue(inp['ITEM'], sprite, thr, '');
        }
        return false;
      }

      // === MY BLOCKS ===
      case 'procedures_call': {
        const procName = String(f['PROC_NAME'] || '');
        const compiled = this.compiledScripts.get(sprite.templateId);
        const proc = compiled?.procedures.get(procName);
        if (proc && proc.body.length > 0 && thr.stack.length < 32) {
          const argVal = this.evalValue(inp['ARG_VAL'], sprite, thr, 0);
          thr.stack.push({
            nodes: proc.body,
            pc: 0,
            procArgs: {[proc.argName]: argVal},
          });
        }
        return false;
      }
      case 'procedures_return': {
        thr.stack.pop();
        return false;
      }

      // === KUSUM DEBUG (KUDWASM) ===
      case 'kudwasm_init': {
        this.kudwasm.initSync();
        return false;
      }
      case 'kudwasm_log': {
        const msg = String(this.evalValue(inp['MSG'], sprite, thr, ''));
        this.kudwasm.addLog('info', msg, sprite.name);
        return false;
      }
      case 'kudwasm_assert': {
        const cond = this.evalBoolean(inp['COND'], sprite, thr);
        const msg = String(this.evalValue(inp['MSG'], sprite, thr, 'Assertion failed'));
        this.kudwasm.assertCondition(cond, msg, sprite.name);
        return false;
      }
      case 'kudwasm_breakpoint': {
        const label = String(f['LABEL'] || 'breakpoint');
        this.kudwasm.triggerBreakpoint(label, sprite.name);
        this.emitChange();
        return true;
      }
      case 'kudwasm_watch': {
        const varName = String(f['VAR_NAME'] || 'score');
        this.kudwasm.watchVariable(varName);
        return false;
      }
      case 'kudwasm_mem_write': {
        const addr = this.evalNumber(inp['ADDR'], sprite, thr, 0);
        const val = this.evalNumber(inp['VAL'], sprite, thr, 0);
        this.kudwasm.writeI32(addr, val);
        return false;
      }

      // === EXT: PEN ===
      case 'pen_clear': {
        this.penSegments = [];
        this.penCircles = [];
        this.penStamps = [];
        if (this.penCtx && this.penCanvas) {
          this.penCtx.clearRect(0, 0, this.penCanvas.width, this.penCanvas.height);
        }
        return false;
      }
      case 'pen_stamp': {
        const costume = sprite.costumes[sprite.currentCostume] ?? sprite.costumes[0];
        if (costume) {
          this.penStamps.push({
            x: sprite.x,
            y: sprite.y,
            direction: sprite.direction,
            size: sprite.size,
            dataUrl: costume.dataUrl,
          });
        }
        return false;
      }
      case 'pen_penDown': {
        sprite.penDown = true;
        return false;
      }
      case 'pen_penUp': {
        sprite.penDown = false;
        return false;
      }
      case 'pen_setPenColorToColor': {
        sprite.penColor = String(f['COLOR'] || '#2563EB');
        return false;
      }
      case 'pen_changePenSizeBy': {
        sprite.penSize = Math.max(1, Math.min(50, sprite.penSize + this.evalNumber(inp['SIZE'], sprite, thr, 1)));
        return false;
      }
      case 'pen_setPenSizeTo': {
        sprite.penSize = Math.max(1, Math.min(50, this.evalNumber(inp['SIZE'], sprite, thr, 3)));
        return false;
      }
      case 'pen_drawCircle': {
        const radius = Math.max(1, this.evalNumber(inp['RADIUS'], sprite, thr, 20));
        this.penCircles.push({x: sprite.x, y: sprite.y, radius, color: sprite.penColor, size: sprite.penSize});
        return false;
      }
      case 'pen_drawLine': {
        const x1 = this.evalNumber(inp['X1'], sprite, thr, 0);
        const y1 = this.evalNumber(inp['Y1'], sprite, thr, 0);
        const x2 = this.evalNumber(inp['X2'], sprite, thr, 50);
        const y2 = this.evalNumber(inp['Y2'], sprite, thr, 50);
        this.penSegments.push({x1, y1, x2, y2, color: sprite.penColor, size: sprite.penSize});
        return false;
      }

      // === EXT: NETWORK ===
      case 'network_connect': {
        const room = String(this.evalValue(inp['ROOM'], sprite, thr, 'mahigo-lobby'));
        this.connectNetworkRoom(room);
        return false;
      }
      case 'network_send': {
        const channel = String(this.evalValue(inp['CHANNEL'], sprite, thr, 'chat'));
        const data = String(this.evalValue(inp['DATA'], sprite, thr, ''));
        this.sendNetworkMessage(channel, data, sprite.name);
        return false;
      }
      case 'network_set_cloud': {
        const key = String(this.evalValue(inp['KEY'], sprite, thr, 'key'));
        const val = this.evalValue(inp['VAL'], sprite, thr, 0);
        this.cloudStore.set(key, val);
        if (this.broadcastChannel) {
          this.broadcastChannel.postMessage({type: 'cloud', key, val, sender: sprite.name});
        }
        return false;
      }

      // === EXT: CAMERA ===
      case 'camera_video_toggle': {
        const state = String(f['STATE'] || 'on');
        this.camera.videoEnabled = state !== 'off';
        this.camera.videoFlipped = state === 'on-flipped';
        if (this.camera.videoEnabled) {
          this.startWebcam();
        } else {
          this.stopWebcam();
        }
        return false;
      }
      case 'camera_transparency': {
        this.camera.videoTransparency = Math.max(0, Math.min(100, this.evalNumber(inp['VAL'], sprite, thr, 40)));
        return false;
      }
      case 'camera_pan': {
        this.camera.x = this.evalNumber(inp['X'], sprite, thr, 0);
        this.camera.y = this.evalNumber(inp['Y'], sprite, thr, 0);
        return false;
      }
      case 'camera_zoom': {
        this.camera.zoom = Math.max(25, Math.min(300, this.evalNumber(inp['ZOOM'], sprite, thr, 100)));
        return false;
      }
      case 'camera_follow': {
        const tgt = String(f['TARGET'] || 'none');
        this.camera.followTarget = tgt === 'none' ? null : tgt === '_myself_' ? sprite.name : tgt;
        return false;
      }
      case 'camera_shake': {
        this.camera.shakeIntensity = Math.max(0, Math.min(40, this.evalNumber(inp['INTENSITY'], sprite, thr, 8)));
        return false;
      }

      // === EXT: SPEECH ===
      case 'speech_start': {
        this.startSpeechRecognition();
        return false;
      }
      case 'speech_stop': {
        this.stopSpeechRecognition();
        return false;
      }
      case 'speech_speak': {
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, 'Hello!'));
        this.speakAloud(text);
        return false;
      }
      case 'speech_set_voice': {
        this.speech.pitch = Math.max(0.5, Math.min(2, this.evalNumber(inp['PITCH'], sprite, thr, 1)));
        this.speech.rate = Math.max(0.5, Math.min(2, this.evalNumber(inp['RATE'], sprite, thr, 1)));
        return false;
      }

      // === EXT: API & CUSTOM API ===
      case 'api_http_get': {
        const url = String(this.evalValue(inp['URL'], sprite, thr, '/api/mahigo/trivia'));
        this.executeHttpCall('GET', url, undefined, thr);
        return true;
      }
      case 'api_http_post': {
        const url = String(this.evalValue(inp['URL'], sprite, thr, '/api/mahigo/echo'));
        const body = String(this.evalValue(inp['BODY'], sprite, thr, '{}'));
        this.executeHttpCall('POST', url, body, thr);
        return true;
      }
      case 'api_set_header': {
        const key = String(this.evalValue(inp['KEY'], sprite, thr, 'Accept'));
        const val = String(this.evalValue(inp['VAL'], sprite, thr, 'application/json'));
        if (key) this.apiState.headers[key] = val;
        return false;
      }
      case 'api_register_custom': {
        const name = String(f['NAME'] || 'customApi');
        const method = String(f['METHOD'] || 'GET') as 'GET' | 'POST';
        const url = String(this.evalValue(inp['URL'], sprite, thr, '/api/mahigo/trivia'));
        const def: CustomApiDef = {
          id: `api_${name}`,
          name,
          method,
          url,
          headers: {...this.apiState.headers},
          sampleBody: '{}',
          lastStatus: null,
          lastResponse: '',
        };
        this.customApis.set(name, def);
        if (this.project) {
          const existing = this.project.customApis.findIndex((a) => a.name === name);
          if (existing >= 0) this.project.customApis[existing] = def;
          else this.project.customApis.push(def);
        }
        return false;
      }
      case 'api_call_custom': {
        const name = String(f['NAME'] || 'trivia');
        const body = String(this.evalValue(inp['BODY'], sprite, thr, '{}'));
        const def = this.customApis.get(name);
        if (def) {
          this.executeHttpCall(def.method, def.url, def.method === 'POST' ? body : undefined, thr, def);
          return true;
        }
        this.apiState.lastStatus = 404;
        this.apiState.lastResponse = JSON.stringify({error: `Custom API "${name}" not registered`});
        return false;
      }
      case 'api_clear_cache': {
        this.apiState.lastResponse = '';
        this.apiState.lastStatus = 0;
        return false;
      }

      // === EXT: AI (ZERO-API-KEY CDN) ===
      case 'ai_ask': {
        const prompt = String(this.evalValue(inp['PROMPT'], sprite, thr, 'What is an awesome game idea?'));
        const provider = (f['PROVIDER'] as AiProviderId) || this.aiState.activeProvider;
        this.runAiTextQuery(prompt, provider, undefined, undefined, sprite, thr, false);
        return true;
      }
      case 'ai_say': {
        const prompt = String(this.evalValue(inp['PROMPT'], sprite, thr, 'Hello from Mahigo AI!'));
        this.runAiTextQuery(prompt, this.aiState.activeProvider, undefined, undefined, sprite, thr, true);
        return true;
      }
      case 'ai_character_dialogue': {
        const character = String(this.evalValue(inp['CHARACTER'], sprite, thr, 'Captain Mahigo'));
        const prompt = String(this.evalValue(inp['PROMPT'], sprite, thr, 'We found the treasure!'));
        const mood = String(f['MOOD'] || 'happy');
        const sys = `You are roleplaying as the game character "${character}". Your mood is ${mood}. Reply in character with 1-2 short playful kid-friendly game lines.`;
        this.runAiTextQuery(prompt, this.aiState.activeProvider, sys, character, sprite, thr, true);
        return true;
      }
      case 'ai_generate_costume': {
        const prompt = String(this.evalValue(inp['PROMPT'], sprite, thr, 'glowing ocean crystal'));
        const style = String(f['STYLE'] || 'pixel-art');
        this.runAiCostumeGeneration(prompt, style, sprite, thr);
        return true;
      }
      case 'ai_set_provider': {
        const provider = (f['PROVIDER'] as AiProviderId) || 'pollinations';
        this.aiState.activeProvider = provider;
        return false;
      }

      // === EXT: TEXT ENGINE ===
      case 'text_engine_draw': {
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, ''));
        const x = this.evalNumber(inp['X'], sprite, thr, 0);
        const y = this.evalNumber(inp['Y'], sprite, thr, 120);
        this.pushTextStamp(text, x, y, 0, false, 0);
        return false;
      }
      case 'text_engine_typewriter': {
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, ''));
        const x = this.evalNumber(inp['X'], sprite, thr, 0);
        const y = this.evalNumber(inp['Y'], sprite, thr, 100);
        const speed = Math.max(10, this.evalNumber(inp['SPEED'], sprite, thr, 35));
        this.pushTextStamp(text, x, y, speed, false, 0);
        return false;
      }
      case 'text_engine_box': {
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, ''));
        const x = this.evalNumber(inp['X'], sprite, thr, 0);
        const y = this.evalNumber(inp['Y'], sprite, thr, -120);
        const width = Math.max(80, this.evalNumber(inp['WIDTH'], sprite, thr, 320));
        this.pushTextStamp(text, x, y, 0, true, width);
        return false;
      }
      case 'text_engine_set_font': {
        this.textStyle.font = String(f['FONT'] || 'Outfit');
        this.textStyle.size = Math.max(8, Math.min(72, this.evalNumber(inp['SIZE'], sprite, thr, 20)));
        return false;
      }
      case 'text_engine_set_color': {
        this.textStyle.color = String(f['COLOR'] || '#0F294D');
        return false;
      }
      case 'text_engine_set_align': {
        this.textStyle.align = String(f['ALIGN'] || 'center') as 'left' | 'center' | 'right';
        return false;
      }
      case 'text_engine_clear': {
        this.textStamps = [];
        return false;
      }

      // === EXT: PHYSICS & GRAVITY ===
      case 'physics_enable_gravity': {
        sprite.gravity = this.evalNumber(inp['G'], sprite, thr, 0.6);
        return false;
      }
      case 'physics_set_velocity': {
        sprite.vx = this.evalNumber(inp['VX'], sprite, thr, 0);
        sprite.vy = this.evalNumber(inp['VY'], sprite, thr, 0);
        return false;
      }
      case 'physics_impulse': {
        sprite.vx += this.evalNumber(inp['IX'], sprite, thr, 0);
        sprite.vy += this.evalNumber(inp['IY'], sprite, thr, 12);
        return false;
      }
      case 'physics_step_bounce': {
        const restitution = Math.max(0, Math.min(1.1, this.evalNumber(inp['REST'], sprite, thr, 0.8)));
        sprite.vy -= sprite.gravity;
        let nx = sprite.x + sprite.vx;
        let ny = sprite.y + sprite.vy;
        const floorY = -142;
        if (ny <= floorY) {
          ny = floorY;
          sprite.vy = Math.abs(sprite.vy) * restitution;
          if (sprite.vy < 1.2) sprite.vy = 0;
          sprite.onFloor = true;
        } else {
          sprite.onFloor = false;
        }
        if (nx > 215 || nx < -215) {
          nx = Math.max(-215, Math.min(215, nx));
          sprite.vx = -sprite.vx * restitution;
        }
        if (ny > 160) {
          ny = 160;
          sprite.vy = -Math.abs(sprite.vy) * restitution;
        }
        this.moveSpriteTo(sprite, nx, ny);
        return false;
      }

      // === EXT: PARTICLE FX ===
      case 'particles_burst': {
        const count = Math.max(1, Math.min(60, Math.trunc(this.evalNumber(inp['COUNT'], sprite, thr, 12))));
        const color = String(f['COLOR'] || '#2563EB');
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 140;
          this.particles.push({
            x: sprite.x,
            y: sprite.y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            life: 0.7,
            maxLife: 0.7,
            size: 3 + Math.random() * 4,
            color,
          });
        }
        return false;
      }
      case 'particles_trail': {
        const color = String(f['COLOR'] || '#60A5FA');
        this.particles.push({
          x: sprite.x,
          y: sprite.y,
          vx: (Math.random() - 0.5) * 24,
          vy: 18 + Math.random() * 25,
          life: 0.55,
          maxLife: 0.55,
          size: 4,
          color,
        });
        return false;
      }
      case 'particles_popup': {
        const label = String(this.evalValue(inp['TEXT'], sprite, thr, '+10'));
        const color = String(f['COLOR'] || '#1D4ED8');
        this.particles.push({
          x: sprite.x,
          y: sprite.y + 18,
          vx: 0,
          vy: 42,
          life: 0.9,
          maxLife: 0.9,
          size: 14,
          color,
          label,
        });
        return false;
      }
      case 'particles_clear': {
        this.particles = [];
        return false;
      }

      // === EXT: TTS (Google Translate, Web Speech API, Bing TTS) ===
      case 'tts_speak': {
        const engine = (String(f['ENGINE'] || this.ttsState.activeEngine) as TtsEngineId) || 'google';
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, 'Hello!'));
        this.speakWithTts(text, engine);
        return false;
      }
      case 'tts_set_engine': {
        const engine = String(f['ENGINE'] || 'google') as TtsEngineId;
        this.ttsState.activeEngine = engine;
        return false;
      }
      case 'tts_set_language': {
        this.ttsState.language = String(f['LANG'] || 'en');
        return false;
      }
      case 'tts_set_voice_style': {
        this.ttsState.pitch = Math.max(0.4, Math.min(2.0, this.evalNumber(inp['PITCH'], sprite, thr, 1)));
        this.ttsState.rate = Math.max(0.5, Math.min(2.5, this.evalNumber(inp['RATE'], sprite, thr, 1)));
        return false;
      }
      case 'tts_stop': {
        this.stopTts();
        return false;
      }

      // === EXT: 3D WORLD (Easy Plain-English 3D for Kids) ===
      case 'simple3d_turn_on': {
        this.simple3dCamera.enabled = true;
        return false;
      }
      case 'simple3d_turn_off': {
        this.simple3dCamera.enabled = false;
        return false;
      }
      case 'simple3d_add_thing': {
        this.simple3dCamera.enabled = true;
        const shape = (String(f['SHAPE'] || 'box') as Simple3DShape) || 'box';
        const name = String(this.evalValue(inp['NAME'], sprite, thr, 'box1')).trim() || 'box1';
        const x = this.evalNumber(inp['X'], sprite, thr, 0);
        const y = this.evalNumber(inp['Y'], sprite, thr, 0);
        const z = this.evalNumber(inp['Z'], sprite, thr, 0);
        const themeHex = getThemeDefinition(this.addons.theme).swatchHex;
        const defaultColor = shape === 'tree' ? '#10B981' : themeHex;
        const existing = this.simple3dObjects.find((o) => o.name === name);
        if (existing) {
          existing.shape = shape;
          existing.x = x;
          existing.y = y;
          existing.z = z;
        } else {
          this.simple3dObjects.push({
            name,
            shape,
            x,
            y,
            z,
            rotY: 20,
            rotX: 0,
            size: 100,
            color: defaultColor,
          });
        }
        return false;
      }
      case 'simple3d_move_thing': {
        const name = String(this.evalValue(inp['NAME'], sprite, thr, 'box1')).trim();
        const obj = this.simple3dObjects.find((o) => o.name === name);
        if (obj) {
          obj.x += this.evalNumber(inp['DX'], sprite, thr, 0);
          obj.y += this.evalNumber(inp['DY'], sprite, thr, 0);
          obj.z += this.evalNumber(inp['DZ'], sprite, thr, 0);
        }
        return false;
      }
      case 'simple3d_spin_thing': {
        const name = String(this.evalValue(inp['NAME'], sprite, thr, 'box1')).trim();
        const obj = this.simple3dObjects.find((o) => o.name === name);
        if (obj) {
          obj.rotY = (obj.rotY + this.evalNumber(inp['ANGLE'], sprite, thr, 15)) % 360;
        }
        return false;
      }
      case 'simple3d_paint_thing': {
        const name = String(this.evalValue(inp['NAME'], sprite, thr, 'box1')).trim();
        const obj = this.simple3dObjects.find((o) => o.name === name);
        if (obj) {
          obj.color = String(f['COLOR'] || '#2563EB');
        }
        return false;
      }
      case 'simple3d_size_thing': {
        const name = String(this.evalValue(inp['NAME'], sprite, thr, 'box1')).trim();
        const obj = this.simple3dObjects.find((o) => o.name === name);
        if (obj) {
          obj.size = Math.max(10, Math.min(400, this.evalNumber(inp['SIZE'], sprite, thr, 100)));
        }
        return false;
      }
      case 'simple3d_camera_look': {
        this.simple3dCamera.enabled = true;
        this.simple3dCamera.far = Math.max(80, Math.min(600, this.evalNumber(inp['FAR'], sprite, thr, 240)));
        this.simple3dCamera.height = Math.max(-180, Math.min(260, this.evalNumber(inp['UP'], sprite, thr, 60)));
        this.simple3dCamera.spin = this.evalNumber(inp['TURN'], sprite, thr, 30);
        return false;
      }
      case 'simple3d_clear': {
        this.simple3dObjects = [];
        return false;
      }
    }

    return false;
  }

  private evalValue(node: AstNode | undefined, sprite: RuntimeSprite, thr: Thread, fallback: string | number = 0): string | number {
    if (!node) return fallback;
    const f = node.fields;
    const inp = node.inputs;

    switch (node.type) {
      case 'math_number':
        return Number(f['NUM'] ?? 0);
      case 'text':
        return String(f['TEXT'] ?? '');
      case 'motion_xposition':
        return Math.round(sprite.x * 10) / 10;
      case 'motion_yposition':
        return Math.round(sprite.y * 10) / 10;
      case 'motion_direction':
        return Math.round(sprite.direction);
      case 'looks_costumenumbername':
        return String(f['NUMBER_NAME']) === 'name'
          ? sprite.costumes[sprite.currentCostume]?.name ?? ''
          : sprite.currentCostume + 1;
      case 'looks_size':
        return Math.round(sprite.size);
      case 'sound_volume':
        return Math.round(sprite.volume);
      case 'sensing_answer':
        return this.answer;
      case 'sensing_mousex':
        return Math.round(this.mouseX);
      case 'sensing_mousey':
        return Math.round(this.mouseY);
      case 'sensing_loudness':
        return this.speech.listening ? 35 : 0;
      case 'sensing_timer':
        return Math.round(((this.nowMs - this.timerStartMs) / 1000) * 100) / 100;
      case 'sensing_distanceto': {
        const target = String(f['DISTANCETOMENU'] || '_mouse_');
        if (target === '_mouse_') {
          return Math.round(Math.hypot(this.mouseX - sprite.x, this.mouseY - sprite.y));
        }
        const sp = this.sprites.find((s) => s.name === target && !s.isStage);
        return sp ? Math.round(Math.hypot(sp.x - sprite.x, sp.y - sprite.y)) : 9999;
      }
      case 'sensing_current': {
        const d = new Date();
        switch (String(f['CURRENTMENU'])) {
          case 'YEAR': return d.getFullYear();
          case 'MONTH': return d.getMonth() + 1;
          case 'DATE': return d.getDate();
          case 'HOUR': return d.getHours();
          case 'MINUTE': return d.getMinutes();
          default: return d.getSeconds();
        }
      }
      case 'operator_add':
        return this.evalNumber(inp['NUM1'], sprite, thr) + this.evalNumber(inp['NUM2'], sprite, thr);
      case 'operator_subtract':
        return this.evalNumber(inp['NUM1'], sprite, thr) - this.evalNumber(inp['NUM2'], sprite, thr);
      case 'operator_multiply':
        return this.evalNumber(inp['NUM1'], sprite, thr) * this.evalNumber(inp['NUM2'], sprite, thr);
      case 'operator_divide': {
        const d = this.evalNumber(inp['NUM2'], sprite, thr, 1);
        return d === 0 ? 0 : this.evalNumber(inp['NUM1'], sprite, thr) / d;
      }
      case 'operator_random': {
        const a = this.evalNumber(inp['FROM'], sprite, thr, 1);
        const b = this.evalNumber(inp['TO'], sprite, thr, 10);
        const min = Math.min(a, b);
        const max = Math.max(a, b);
        return Number.isInteger(a) && Number.isInteger(b)
          ? Math.floor(Math.random() * (max - min + 1)) + min
          : Math.random() * (max - min) + min;
      }
      case 'operator_join':
        return String(this.evalValue(inp['STRING1'], sprite, thr, '')) + String(this.evalValue(inp['STRING2'], sprite, thr, ''));
      case 'operator_letter_of': {
        const idx = Math.trunc(this.evalNumber(inp['LETTER'], sprite, thr, 1)) - 1;
        const s = String(this.evalValue(inp['STRING'], sprite, thr, ''));
        return s[idx] ?? '';
      }
      case 'operator_length':
        return String(this.evalValue(inp['STRING'], sprite, thr, '')).length;
      case 'operator_mod': {
        const b = this.evalNumber(inp['NUM2'], sprite, thr, 1);
        return b === 0 ? 0 : this.evalNumber(inp['NUM1'], sprite, thr) % b;
      }
      case 'operator_round':
        return Math.round(this.evalNumber(inp['NUM'], sprite, thr));
      case 'operator_mathop': {
        const op = String(f['OPERATOR'] || 'abs');
        const v = this.evalNumber(inp['NUM'], sprite, thr);
        switch (op) {
          case 'abs': return Math.abs(v);
          case 'floor': return Math.floor(v);
          case 'ceiling': return Math.ceil(v);
          case 'sqrt': return Math.sqrt(Math.max(0, v));
          case 'sin': return Math.sin((v * Math.PI) / 180);
          case 'cos': return Math.cos((v * Math.PI) / 180);
          case 'tan': return Math.tan((v * Math.PI) / 180);
          default: return v;
        }
      }
      case 'data_variable': {
        const name = String(f['VARIABLE'] || 'score');
        return this.variables.get(name) ?? 0;
      }
      case 'data_listcontents': {
        const name = String(f['LIST'] || 'inventory');
        return (this.lists.get(name) ?? []).join(' ');
      }
      case 'data_itemoflist': {
        const name = String(f['LIST'] || 'inventory');
        const idx = Math.trunc(this.evalNumber(inp['INDEX'], sprite, thr, 1)) - 1;
        return this.lists.get(name)?.[idx] ?? '';
      }
      case 'data_itemnumoflist': {
        const name = String(f['LIST'] || 'inventory');
        const item = this.evalValue(inp['ITEM'], sprite, thr, '');
        const idx = (this.lists.get(name) ?? []).findIndex((x) => String(x) === String(item));
        return idx >= 0 ? idx + 1 : 0;
      }
      case 'data_lengthoflist':
        return (this.lists.get(String(f['LIST'] || 'inventory')) ?? []).length;
      case 'procedures_arg': {
        const argName = String(f['ARG_NAME'] || 'arg');
        for (let i = thr.stack.length - 1; i >= 0; i--) {
          const args = thr.stack[i].procArgs;
          if (args && argName in args) return args[argName];
        }
        return 0;
      }
      case 'kudwasm_mem_read':
        return this.kudwasm.readI32(this.evalNumber(inp['ADDR'], sprite, thr, 0));
      case 'kudwasm_call': {
        const fn = String(f['FN'] || 'add') as 'add' | 'sub' | 'mul' | 'distSq' | 'fib';
        return this.kudwasm.call(
          fn,
          this.evalNumber(inp['A'], sprite, thr, 0),
          this.evalNumber(inp['B'], sprite, thr, 0),
        );
      }
      case 'kudwasm_benchmark':
        return this.kudwasm.runBenchmark(this.evalNumber(inp['COUNT'], sprite, thr, 1000));
      case 'kudwasm_mem_size':
        return this.kudwasm.memorySizeBytes();
      case 'kudwasm_frame_ms':
        return this.kudwasm.getSnapshot({}).frameTimeMs;
      case 'network_last_message':
        return this.networkMessages[0]?.payload ?? '';
      case 'network_last_sender':
        return this.networkMessages[0]?.sender ?? '';
      case 'network_get_cloud':
        return this.cloudStore.get(String(this.evalValue(inp['KEY'], sprite, thr, ''))) ?? '';
      case 'network_ping':
        return this.networkPingMs;
      case 'camera_video_motion':
        return this.camera.videoEnabled ? this.camera.motionLevel : 0;
      case 'camera_x':
        return Math.round(this.camera.x);
      case 'camera_y':
        return Math.round(this.camera.y);
      case 'speech_last_text':
        return this.speech.lastText;
      case 'api_last_response':
        return this.apiState.lastResponse;
      case 'api_last_status':
        return this.apiState.lastStatus;
      case 'api_json_path': {
        const path = String(this.evalValue(inp['PATH'], sprite, thr, ''));
        const rawJson = String(this.evalValue(inp['JSON'], sprite, thr, ''));
        return this.extractJsonPath(rawJson, path);
      }
      case 'ai_last_response':
        return this.aiState.lastResponse;
      case 'ai_classify': {
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, '')).toLowerCase();
        if (text.includes('happy') || text.includes('love') || text.includes('win') || text.includes('great') || text.includes('fun') || text.includes('cool')) {
          return 'positive';
        }
        if (text.includes('sad') || text.includes('hate') || text.includes('lose') || text.includes('bad') || text.includes('hurt') || text.includes('danger')) {
          return 'negative';
        }
        return 'neutral';
      }
      case 'ai_choose': {
        const a = String(this.evalValue(inp['CHOICE_A'], sprite, thr, 'Option A'));
        const b = String(this.evalValue(inp['CHOICE_B'], sprite, thr, 'Option B'));
        const ctx = String(this.evalValue(inp['CONTEXT'], sprite, thr, '')).toLowerCase();
        const aMatches = ctx.split(/\s+/).filter(w => w.length > 2 && a.toLowerCase().includes(w)).length;
        const bMatches = ctx.split(/\s+/).filter(w => w.length > 2 && b.toLowerCase().includes(w)).length;
        if (aMatches > bMatches) return a;
        if (bMatches > aMatches) return b;
        return (a.length % 2 === 0) ? a : b;
      }
      case 'text_engine_measure': {
        const text = String(this.evalValue(inp['TEXT'], sprite, thr, ''));
        return Math.round(text.length * this.textStyle.size * 0.56);
      }
      case 'text_engine_count':
        return this.textStamps.length;
      case 'physics_vx':
        return Math.round(sprite.vx * 100) / 100;
      case 'physics_vy':
        return Math.round(sprite.vy * 100) / 100;
      case 'particles_count':
        return this.particles.length;
      case 'tts_last_spoken':
        return this.ttsState.lastSpoken;
      case 'tts_active_engine':
        return this.ttsState.activeEngine;
      case 'simple3d_count':
        return this.simple3dObjects.length;
      default:
        return this.evalBoolean(node, sprite, thr) ? 1 : 0;
    }
  }

  private evalNumber(node: AstNode | undefined, sprite: RuntimeSprite, thr: Thread, fallback = 0): number {
    const val = Number(this.evalValue(node, sprite, thr, fallback));
    return Number.isFinite(val) ? val : fallback;
  }

  private evalBoolean(node: AstNode | undefined, sprite: RuntimeSprite, thr: Thread): boolean {
    if (!node) return false;
    const f = node.fields;
    const inp = node.inputs;

    switch (node.type) {
      case 'sensing_touchingobject': {
        const target = String(f['TOUCHINGOBJECTMENU'] || '_edge_');
        if (target === '_edge_') {
          return Math.abs(sprite.x) >= 216 || Math.abs(sprite.y) >= 156;
        }
        if (target === '_mouse_') {
          return Math.hypot(this.mouseX - sprite.x, this.mouseY - sprite.y) <= (32 * sprite.size) / 100;
        }
        const candidates = this.sprites.filter((s) => s.name === target && s.id !== sprite.id && s.visible);
        return candidates.some(
          (other) => Math.hypot(other.x - sprite.x, other.y - sprite.y) <= ((28 * (sprite.size + other.size)) / 200),
        );
      }
      case 'sensing_touchingcolor': {
        const targetColor = String(f['COLOR'] || '#2563EB').toLowerCase();
        return this.penSegments.some(
          (seg) =>
            seg.color.toLowerCase() === targetColor &&
            Math.hypot((seg.x1 + seg.x2) / 2 - sprite.x, (seg.y1 + seg.y2) / 2 - sprite.y) < 30,
        );
      }
      case 'sensing_keypressed': {
        const key = String(f['KEY_OPTION'] || 'space').toLowerCase();
        if (key === 'any') return this.keysDown.size > 0;
        return this.keysDown.has(key);
      }
      case 'sensing_mousedown':
        return this.mouseDown;
      case 'operator_gt':
        return this.evalNumber(inp['OPERAND1'], sprite, thr) > this.evalNumber(inp['OPERAND2'], sprite, thr);
      case 'operator_lt':
        return this.evalNumber(inp['OPERAND1'], sprite, thr) < this.evalNumber(inp['OPERAND2'], sprite, thr);
      case 'operator_equals':
        return String(this.evalValue(inp['OPERAND1'], sprite, thr, '')) === String(this.evalValue(inp['OPERAND2'], sprite, thr, ''));
      case 'operator_and':
        return this.evalBoolean(inp['OPERAND1'], sprite, thr) && this.evalBoolean(inp['OPERAND2'], sprite, thr);
      case 'operator_or':
        return this.evalBoolean(inp['OPERAND1'], sprite, thr) || this.evalBoolean(inp['OPERAND2'], sprite, thr);
      case 'operator_not':
        return !this.evalBoolean(inp['OPERAND'], sprite, thr);
      case 'operator_contains': {
        const a = String(this.evalValue(inp['STRING1'], sprite, thr, '')).toLowerCase();
        const b = String(this.evalValue(inp['STRING2'], sprite, thr, '')).toLowerCase();
        return a.includes(b);
      }
      case 'data_listcontainsitem': {
        const name = String(f['LIST'] || 'inventory');
        const item = String(this.evalValue(inp['ITEM'], sprite, thr, ''));
        return (this.lists.get(name) ?? []).some((x) => String(x) === item);
      }
      case 'network_is_online':
        return this.networkConnected;
      case 'speech_is_listening':
        return this.speech.listening;
      case 'speech_heard_phrase': {
        const phrase = String(this.evalValue(inp['PHRASE'], sprite, thr, '')).toLowerCase();
        return Boolean(phrase) && this.speech.lastText.toLowerCase().includes(phrase);
      }
      case 'api_is_loading':
        return this.apiState.loading;
      case 'ai_is_busy':
        return this.aiState.busy;
      case 'physics_on_floor':
        return sprite.onFloor;
      case 'tts_is_speaking':
        return this.ttsState.speaking;
      default:
        return Boolean(this.evalValue(node, sprite, thr, 0));
    }
  }

  private moveSpriteTo(sprite: RuntimeSprite, x: number, y: number): void {
    const oldX = sprite.x;
    const oldY = sprite.y;
    if (this.addons.removeFencing) {
      sprite.x = x;
      sprite.y = y;
    } else {
      sprite.x = Math.max(-240, Math.min(240, x));
      sprite.y = Math.max(-180, Math.min(180, y));
    }
    if (sprite.penDown && (oldX !== sprite.x || oldY !== sprite.y)) {
      this.penSegments.push({
        x1: oldX,
        y1: oldY,
        x2: sprite.x,
        y2: sprite.y,
        color: sprite.penColor,
        size: sprite.penSize,
      });
      if (this.penSegments.length > 4000) {
        this.penSegments.shift();
      }
    }
  }

  private wrapAngle(deg: number): number {
    let a = ((deg + 180) % 360 + 360) % 360 - 180;
    if (a === -180) a = 180;
    return a;
  }

  private applyGraphicEffect(sprite: RuntimeSprite, eff: string, val: number, relative: boolean): void {
    const key = eff.toLowerCase() as keyof RuntimeSprite['effects'];
    if (key in sprite.effects) {
      sprite.effects[key] = relative ? sprite.effects[key] + val : val;
    }
  }

  private getOrCreateList(name: string): (string | number)[] {
    let arr = this.lists.get(name);
    if (!arr) {
      arr = [];
      this.lists.set(name, arr);
    }
    return arr;
  }

  private pushTextStamp(
    text: string,
    x: number,
    y: number,
    speedMs: number,
    isBox: boolean,
    boxWidth: number,
  ): void {
    // Update existing stamp at same coords or add new
    const existing = this.textStamps.find((t) => Math.abs(t.x - x) < 2 && Math.abs(t.y - y) < 2);
    const stamp: TextStamp = {
      id: existing?.id || `txt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      visibleChars: speedMs > 0 ? 0 : text.length,
      targetChars: text.length,
      speedMs,
      lastStepTime: this.nowMs,
      x,
      y,
      font: this.textStyle.font,
      size: this.textStyle.size,
      color: this.textStyle.color,
      align: this.textStyle.align,
      isBox,
      boxWidth,
    };
    if (existing) {
      Object.assign(existing, stamp);
    } else {
      this.textStamps.push(stamp);
      if (this.textStamps.length > 24) this.textStamps.shift();
    }
  }

  private updateTextTypewriters(): void {
    for (const st of this.textStamps) {
      if (st.visibleChars < st.targetChars && st.speedMs > 0) {
        if (this.nowMs - st.lastStepTime >= st.speedMs) {
          st.visibleChars++;
          st.lastStepTime = this.nowMs;
        }
      }
    }
  }

  private updateParticles(dtSec: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dtSec;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
    }
  }

  // === AUDIO ENGINE ===
  private ensureAudio(): AudioContext | null {
    if (!this.soundEnabled || typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => undefined);
    }
    return this.audioCtx;
  }

  playCustomSynth(synth: SoundSynthConfig, sprite?: RuntimeSprite): void {
    if (!this.soundEnabled) return;
    const ctx = this.ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const dur = Math.max(0.05, Math.min(2.0, synth.durationSec || 0.2));
    const vol = ((sprite?.volume ?? 100) / 100) * ((synth.volume ?? 80) / 100) * 0.22;
    const pitchMult = Math.pow(2, (sprite?.pitchEffect ?? 0) / 120);
    const fStart = Math.max(50, (synth.reverse ? synth.endFreq : synth.startFreq) * pitchMult);
    const fEnd = Math.max(50, (synth.reverse ? synth.startFreq : synth.endFreq) * pitchMult);

    osc.type = synth.waveform;
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    gain.gain.setValueAtTime(Math.max(0.005, vol), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playAudioDataUrl(dataUrl: string, sound?: SoundAsset, sprite?: RuntimeSprite): void {
    if (!this.soundEnabled || !dataUrl) return;
    const ctx = this.ensureAudio();
    const vol = Math.max(0, Math.min(1, ((sprite?.volume ?? 100) / 100) * ((sound?.synth?.volume ?? 100) / 100)));
    const playbackRate = Math.pow(2, (sprite?.pitchEffect ?? 0) / 120);

    if (ctx) {
      const cached = this.audioBufferCache.get(dataUrl);
      if (cached) {
        this.playDecodedBuffer(ctx, cached, vol, playbackRate, Boolean(sound?.synth?.reverse));
        return;
      }

      fetch(dataUrl)
        .then((res) => res.arrayBuffer())
        .then((arr) => ctx.decodeAudioData(arr))
        .then((buf) => {
          this.audioBufferCache.set(dataUrl, buf);
          this.playDecodedBuffer(ctx, buf, vol, playbackRate, Boolean(sound?.synth?.reverse));
        })
        .catch(() => {
          if (typeof Audio !== 'undefined') {
            const audio = new Audio(dataUrl);
            audio.volume = vol;
            void audio.play().catch(() => undefined);
          }
        });
      return;
    }

    if (typeof Audio !== 'undefined') {
      const audio = new Audio(dataUrl);
      audio.volume = vol;
      void audio.play().catch(() => undefined);
    }
  }

  private playDecodedBuffer(
    ctx: AudioContext,
    buf: AudioBuffer,
    vol: number,
    playbackRate: number,
    reverse: boolean,
  ): void {
    let playBuf = buf;
    if (reverse) {
      playBuf = ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const src = buf.getChannelData(c);
        const dst = playBuf.getChannelData(c);
        for (let i = 0, n = src.length; i < n; i++) {
          dst[i] = src[n - 1 - i];
        }
      }
    }
    const source = ctx.createBufferSource();
    source.buffer = playBuf;
    source.playbackRate.value = Math.max(0.25, Math.min(4, playbackRate));
    const gain = ctx.createGain();
    gain.gain.value = vol;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
  }

  playSoundAsset(sound: SoundAsset, sprite?: RuntimeSprite): void {
    if (sound.dataUrl) {
      this.playAudioDataUrl(sound.dataUrl, sound, sprite);
      return;
    }
    if (sound.synth) {
      this.playCustomSynth(sound.synth, sprite);
      return;
    }
    this.playSoundPreset(sound.preset, sprite);
  }

  playSoundPreset(preset: SoundAsset['preset'], sprite?: RuntimeSprite): void {
    if (!this.soundEnabled) return;
    const customSound = sprite?.sounds.find((s) => s.preset === preset || s.name.toLowerCase() === String(preset).toLowerCase());
    if (customSound?.dataUrl) {
      this.playAudioDataUrl(customSound.dataUrl, customSound, sprite);
      return;
    }
    if (customSound?.synth) {
      this.playCustomSynth(customSound.synth, sprite);
      return;
    }

    const ctx = this.ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const vol = ((sprite?.volume ?? 100) / 100) * 0.18;
    const themeSound = getThemeDefinition(this.addons.theme).soundProfile;
    const pitchMult = Math.pow(2, (sprite?.pitchEffect ?? 0) / 120) * themeSound.pitchMultiplier;

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (preset === 'coin') {
      osc.type = this.addons.theme === 'azure' ? 'triangle' : themeSound.waveformHint;
      osc.frequency.setValueAtTime(784 * pitchMult, now);
      osc.frequency.setValueAtTime(1046.5 * pitchMult, now + 0.07);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (preset === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880 * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(220 * pitchMult, now + 0.14);
      gain.gain.setValueAtTime(vol * 0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (preset === 'jump') {
      osc.type = this.addons.theme === 'azure' ? 'sine' : themeSound.waveformHint;
      osc.frequency.setValueAtTime(300 * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(660 * pitchMult, now + 0.16);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (preset === 'victory') {
      osc.type = this.addons.theme === 'azure' ? 'triangle' : themeSound.waveformHint;
      osc.frequency.setValueAtTime(523.25 * pitchMult, now);
      osc.frequency.setValueAtTime(659.25 * pitchMult, now + 0.09);
      osc.frequency.setValueAtTime(783.99 * pitchMult, now + 0.18);
      osc.frequency.setValueAtTime(1046.5 * pitchMult, now + 0.27);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else {
      osc.type = this.addons.theme === 'azure' ? 'sine' : themeSound.waveformHint;
      osc.frequency.setValueAtTime(520 * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(780 * pitchMult, now + 0.09);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  private playMidiNote(midi: number, durationSec: number, sprite: RuntimeSprite): void {
    const ctx = this.ensureAudio();
    if (!ctx) return;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime((sprite.volume / 100) * 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec);
  }

  private playDrum(drum: string, sprite: RuntimeSprite): void {
    const ctx = this.ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = drum === 'kick' ? 'sine' : 'square';
    osc.frequency.setValueAtTime(drum === 'kick' ? 140 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.1);
    gain.gain.setValueAtTime((sprite.volume / 100) * 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // === NETWORK EXTENSION ===
  connectNetworkRoom(room: string): void {
    this.networkRoom = room || 'mahigo-lobby';
    this.networkConnected = true;
    this.networkPingMs = 8 + Math.floor(Math.random() * 14);
    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel?.close();
      this.broadcastChannel = new BroadcastChannel(`mahigo_room_${this.networkRoom}`);
      this.broadcastChannel.onmessage = (ev) => {
        const msg = ev.data as {type?: string; channel?: string; payload?: string; sender?: string; key?: string; val?: string | number};
        if (msg.type === 'cloud' && msg.key) {
          this.cloudStore.set(msg.key, msg.val ?? '');
        } else if (msg.channel) {
          this.networkMessages.unshift({
            id: this.nextNetMsgId++,
            channel: msg.channel,
            sender: msg.sender || 'RemotePlayer',
            payload: String(msg.payload ?? ''),
            timestamp: Date.now(),
          });
          if (this.networkMessages.length > 30) this.networkMessages.length = 30;
          this.triggerNetworkHats(msg.channel);
        }
        this.emitChange();
      };
    }
    this.emitChange();
  }

  sendNetworkMessage(channel: string, payload: string, sender = 'LocalSprite'): void {
    if (!this.networkConnected) this.connectNetworkRoom(this.networkRoom);
    const entry: NetworkMessage = {
      id: this.nextNetMsgId++,
      channel,
      sender,
      payload,
      timestamp: Date.now(),
    };
    this.networkMessages.unshift(entry);
    if (this.networkMessages.length > 30) this.networkMessages.length = 30;
    this.broadcastChannel?.postMessage({type: 'msg', channel, payload, sender});
    this.triggerNetworkHats(channel);
    this.emitChange();
  }

  // === SPEECH EXTENSION ===
  startSpeechRecognition(): void {
    this.speech.listening = true;
    if (typeof window !== 'undefined') {
      const w = window as unknown as Record<string, unknown>;
      const Rec = (w['SpeechRecognition'] || w['webkitSpeechRecognition']) as
        | (new () => {
            continuous: boolean;
            interimResults: boolean;
            lang: string;
            onresult: (ev: {results: ArrayLike<ArrayLike<{transcript: string}>>}) => void;
            onerror: () => void;
            start: () => void;
            stop: () => void;
          })
        | undefined;
      if (Rec && !this.recognition) {
        try {
          const rec = new Rec();
          rec.continuous = true;
          rec.interimResults = false;
          rec.lang = 'en-US';
          rec.onresult = (ev) => {
            const last = ev.results[ev.results.length - 1];
            const transcript = last?.[0]?.transcript?.trim();
            if (transcript) {
              this.simulateSpeechPhrase(transcript);
            }
          };
          rec.onerror = () => {
            this.speech.listening = false;
          };
          rec.start();
          this.recognition = rec;
        } catch {
          // Graceful fallback to simulated voice phrase controls
        }
      }
    }
    this.emitChange();
  }

  stopSpeechRecognition(): void {
    this.speech.listening = false;
    const rec = this.recognition as {stop?: () => void} | null;
    if (rec?.stop) {
      try {
        rec.stop();
      } catch {
        // Ignore
      }
    }
    this.recognition = null;
  }

  speakAloud(text: string): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = this.ttsState.language || 'en-US';
        utter.pitch = this.speech.pitch;
        utter.rate = this.speech.rate;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore in headless environments
      }
    }
  }

  // === TTS EXTENSION (Google Translate API / Web Speech API / Bing TTS API) ===
  speakWithTts(text: string, engineOverride?: TtsEngineId): void {
    const clean = text.trim();
    if (!clean) return;
    const engine = engineOverride ?? this.ttsState.activeEngine;
    this.ttsState.activeEngine = engine;
    this.ttsState.lastSpoken = clean;
    this.ttsState.speaking = true;

    const finishSpeaking = () => {
      this.ttsState.speaking = false;
      this.emitChange();
    };

    const runWebSpeechFallback = (modeLabel: string) => {
      this.ttsState.lastBackendMode = modeLabel;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(clean);
          utter.lang = this.ttsState.language || 'en';
          utter.pitch = this.ttsState.pitch;
          utter.rate = this.ttsState.rate;
          utter.onend = finishSpeaking;
          utter.onerror = finishSpeaking;
          window.speechSynthesis.speak(utter);
          setTimeout(finishSpeaking, 1800);
          return;
        } catch {
          // Fall through
        }
      }
      setTimeout(finishSpeaking, 450);
    };

    if (engine === 'webspeech' || typeof window === 'undefined' || typeof fetch === 'undefined') {
      runWebSpeechFallback(engine === 'webspeech' ? 'Web Speech API' : `${engine} (offline)`);
      this.emitChange();
      return;
    }

    const url = `/api/mahigo/tts?engine=${encodeURIComponent(engine)}&text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(this.ttsState.language)}`;
    this.ttsState.lastBackendMode = engine === 'bing' ? 'Bing TTS API' : 'Google Translate API';
    fetch(url)
      .then(async (res) => {
        const ctype = res.headers.get('content-type') || '';
        if (res.ok && ctype.startsWith('audio/')) {
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          this.activeTtsAudio?.pause();
          const audio = new Audio(objUrl);
          this.activeTtsAudio = audio;
          audio.onended = () => {
            URL.revokeObjectURL(objUrl);
            finishSpeaking();
          };
          audio.onerror = () => {
            URL.revokeObjectURL(objUrl);
            runWebSpeechFallback(`${this.ttsState.lastBackendMode} -> Web Speech`);
          };
          void audio.play().catch(() => runWebSpeechFallback(`${this.ttsState.lastBackendMode} -> Web Speech`));
        } else {
          runWebSpeechFallback(`${this.ttsState.lastBackendMode} (Web Speech voice)`);
        }
      })
      .catch(() => {
        runWebSpeechFallback(`${this.ttsState.lastBackendMode} -> Web Speech`);
      });

    this.emitChange();
  }

  stopTts(): void {
    this.ttsState.speaking = false;
    if (this.activeTtsAudio) {
      this.activeTtsAudio.pause();
      this.activeTtsAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.emitChange();
  }

  // === CAMERA EXTENSION ===
  private startWebcam(): void {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    if (this.videoElement) return;
    navigator.mediaDevices
      .getUserMedia({video: {width: 480, height: 360}})
      .then((stream) => {
        const vid = document.createElement('video');
        vid.srcObject = stream;
        vid.muted = true;
        vid.playsInline = true;
        vid.play().catch(() => undefined);
        this.videoElement = vid;
      })
      .catch(() => {
        // Fallback blue camera feed pattern renders on stage if no webcam permission
      });
  }

  private stopWebcam(): void {
    if (this.videoElement?.srcObject) {
      const stream = this.videoElement.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
    }
    this.videoElement = null;
  }

  // === API & CUSTOM API EXTENSION ===
  async executeHttpCall(
    method: 'GET' | 'POST',
    url: string,
    body?: string,
    thr?: Thread,
    customDef?: CustomApiDef,
  ): Promise<{status: number; response: string}> {
    this.apiState.loading = true;
    if (thr) thr.waitingPromise = true;
    this.emitChange();

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...this.apiState.headers,
          ...(customDef?.headers ?? {}),
        },
        ...(method === 'POST' && body ? {body} : {}),
      });
      const text = await res.text();
      this.apiState.lastStatus = res.status;
      this.apiState.lastResponse = text;
      if (customDef) {
        customDef.lastStatus = res.status;
        customDef.lastResponse = text;
      }
      return {status: res.status, response: text};
    } catch (err) {
      const errJson = JSON.stringify({error: err instanceof Error ? err.message : 'Request failed'});
      this.apiState.lastStatus = 0;
      this.apiState.lastResponse = errJson;
      if (customDef) {
        customDef.lastStatus = 0;
        customDef.lastResponse = errJson;
      }
      return {status: 0, response: errJson};
    } finally {
      this.apiState.loading = false;
      if (thr) thr.waitingPromise = false;
      this.emitChange();
    }
  }

  // === AI CDN ZERO-KEY EXTENSION HELPERS ===
  async runAiTextQuery(
    prompt: string,
    provider?: AiProviderId,
    systemPrompt?: string,
    character?: string,
    targetSprite?: RuntimeSprite,
    thr?: Thread,
    shouldSay = false,
  ): Promise<string> {
    this.aiState.busy = true;
    this.aiState.lastPrompt = prompt;
    if (thr) thr.waitingPromise = true;
    this.emitChange();

    try {
      const active = provider ?? this.aiState.activeProvider;
      const res = await generateAiText(prompt, active, systemPrompt, character);
      this.aiState.lastResponse = res.text;
      this.aiState.history.unshift({
        prompt,
        response: res.text,
        provider: res.provider,
        timestamp: Date.now(),
      });
      if (this.aiState.history.length > 20) this.aiState.history.pop();

      if (targetSprite && shouldSay) {
        targetSprite.sayText = res.text;
        targetSprite.sayClearAtMs = Date.now() + 4500;
      }
      return res.text;
    } finally {
      this.aiState.busy = false;
      if (thr) thr.waitingPromise = false;
      this.emitChange();
    }
  }

  async runAiCostumeGeneration(
    prompt: string,
    style = 'pixel-art',
    targetSprite?: RuntimeSprite,
    thr?: Thread,
  ): Promise<string> {
    this.aiState.busy = true;
    this.aiState.lastPrompt = prompt;
    if (thr) thr.waitingPromise = true;
    this.emitChange();

    try {
      const res = await generateAiCostumeImage(prompt, style);
      this.aiState.lastImageUrl = res.dataUrl;

      if (targetSprite) {
        const costumeId = `ai_costume_${Date.now()}`;
        const newCostume: CostumeAsset = {
          id: costumeId,
          name: prompt.slice(0, 18).trim() || 'AI Costume',
          dataFormat: 'png',
          rotationCenterX: 64,
          rotationCenterY: 64,
          width: 128,
          height: 128,
          dataUrl: res.dataUrl,
        };
        targetSprite.costumes.push(newCostume);
        targetSprite.currentCostume = targetSprite.costumes.length - 1;
      }
      return res.dataUrl;
    } finally {
      this.aiState.busy = false;
      if (thr) thr.waitingPromise = false;
      this.emitChange();
    }
  }

  extractJsonPath(rawJson: string, path: string): string {
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      const parts = path.split('.').filter(Boolean);
      let cur: unknown = parsed;
      for (const part of parts) {
        if (cur && typeof cur === 'object') {
          if (Array.isArray(cur)) {
            cur = cur[Number(part)];
          } else {
            cur = (cur as Record<string, unknown>)[part];
          }
        } else {
          return '';
        }
      }
      if (cur === undefined || cur === null) return '';
      return typeof cur === 'object' ? JSON.stringify(cur) : String(cur);
    } catch {
      return '';
    }
  }

  // === GAMULORY VM STAGE RENDERER (WebGL + 2D Text/Speech Overlay) ===
  disposeWebGLCanvas(canvas: HTMLCanvasElement): void {
    const renderer = this.webglRenderers.get(canvas);
    if (renderer) {
      renderer.dispose();
      this.webglRenderers.delete(canvas);
    }
  }

  renderStage(
    canvas2d: HTMLCanvasElement,
    canvasWebgl?: HTMLCanvasElement,
    interpAlpha = 1,
  ): 'webgl' | 'canvas2d' {
    if (this.addons.webglRenderer && canvasWebgl) {
      let renderer = this.webglRenderers.get(canvasWebgl);
      if (!renderer) {
        const created = GamuloryWebGLRenderer.create(canvasWebgl);
        if (created) {
          this.webglRenderers.set(canvasWebgl, created);
          renderer = created;
        }
      }
      if (renderer) {
        const stage = this.sprites.find((s) => s.isStage);
        const simple3dTris = projectSimple3DScene(this.simple3dCamera, this.simple3dObjects);
        renderer.render(
          {
            stage,
            sprites: this.sprites,
            camera: this.camera,
            penSegments: this.penSegments,
            penCircles: this.penCircles,
            penStamps: this.penStamps,
            particles: this.particles,
            simple3dTris,
            addons: this.addons,
            interpAlpha,
            running: this.running,
            videoElement: this.videoElement,
          },
          () => {
            this.renderStage(canvas2d, canvasWebgl, 1);
          },
        );
        this.renderHudOverlay2D(canvas2d, interpAlpha);
        return 'webgl';
      }
    }

    this.renderToCanvas(canvas2d, interpAlpha);
    return 'canvas2d';
  }

  private renderHudOverlay2D(canvas: HTMLCanvasElement, interpAlpha = 1): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 480;
    const H = 360;
    ctx.clearRect(0, 0, W, H);

    // Camera active banner when no physical webcam is attached
    if (this.camera.videoEnabled && !(this.videoElement && this.videoElement.readyState >= 2)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
      ctx.strokeRect(18, 18, W - 36, H - 36);
      ctx.fillStyle = '#1E40AF';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('CAMERA FEED ACTIVE', 28, 38);
      ctx.restore();
    }

    const useInterp = this.addons.interpolation && this.running && interpAlpha < 1 && interpAlpha >= 0;
    const shakeX = this.camera.shakeIntensity > 0 ? (Math.random() - 0.5) * this.camera.shakeIntensity * 2 : 0;
    const shakeY = this.camera.shakeIntensity > 0 ? (Math.random() - 0.5) * this.camera.shakeIntensity * 2 : 0;
    const zoomScale = this.camera.zoom / 100;

    ctx.save();
    ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
    ctx.scale(zoomScale, zoomScale);
    ctx.translate(-this.camera.x, this.camera.y);

    // Speech / Thought bubbles
    for (const sp of this.sprites) {
      if (sp.isStage || !sp.visible || !sp.sayText) continue;
      const px = sp.prevX ?? sp.x;
      const py = sp.prevY ?? sp.y;
      const teleported = Math.hypot(sp.x - px, sp.y - py) > 160;
      const drawX = useInterp && !teleported ? px + (sp.x - px) * interpAlpha : sp.x;
      const drawY = useInterp && !teleported ? py + (sp.y - py) * interpAlpha : sp.y;
      const drawSize = useInterp ? (sp.prevSize ?? sp.size) + (sp.size - (sp.prevSize ?? sp.size)) * interpAlpha : sp.size;
      this.drawSpeechBubble(ctx, drawX, -drawY - 44 * (drawSize / 100), sp.sayText, sp.sayMode === 'think');
    }

    // Labeled Particles
    for (const p of this.particles) {
      if (!p.label) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.font = `700 ${p.size}px "Outfit", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.label, p.x, -p.y);
      ctx.restore();
    }

    // Text Engine Stamps
    for (const st of this.textStamps) {
      const displayStr = st.text.slice(0, st.visibleChars);
      ctx.save();
      ctx.font = `700 ${st.size}px "${st.font}", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = st.align;
      ctx.textBaseline = 'middle';
      if (st.isBox) {
        const bw = st.boxWidth;
        const bh = Math.max(46, st.size * 2.2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, st.x - bw / 2, -st.y - bh / 2, bw, bh, 12);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = st.color;
      ctx.fillText(displayStr, st.x, -st.y);
      ctx.restore();
    }

    ctx.restore();
  }

  // === STAGE CANVAS RENDERER (480x360 Canvas2D Fallback) ===
  renderToCanvas(canvas: HTMLCanvasElement, interpAlpha = 1): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 360;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = this.addons.crispPen;
    if (this.addons.crispPen && 'imageSmoothingQuality' in ctx) {
      ctx.imageSmoothingQuality = 'high';
    }

    // 1. Stage Backdrop
    const stage = this.sprites.find((s) => s.isStage);
    const backdrop = stage?.costumes[stage.currentCostume] ?? stage?.costumes[0];
    if (backdrop) {
      const img = this.getCachedImage(backdrop.dataUrl);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#EFF6FF';
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      ctx.fillStyle = '#EFF6FF';
      ctx.fillRect(0, 0, W, H);
    }

    // Optional Addon: Stage Coordinate Grid Overlay
    if (this.addons.stageGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.22)';
      ctx.lineWidth = 1;
      for (let gx = 60; gx < W; gx += 60) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 60; gy < H; gy += 60) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Camera Webcam Overlay (if enabled)
    if (this.camera.videoEnabled) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, 1 - this.camera.videoTransparency / 100);
      if (this.camera.videoFlipped) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      if (this.videoElement && this.videoElement.readyState >= 2) {
        ctx.drawImage(this.videoElement, 0, 0, W, H);
      } else {
        // Clean synthetic camera preview grid when headless/no webcam
        ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
        ctx.strokeRect(18, 18, W - 36, H - 36);
        ctx.fillStyle = '#1E40AF';
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('CAMERA FEED ACTIVE', 28, 38);
      }
      ctx.restore();
    }

    // Apply Camera transform for world layers
    ctx.save();
    const shakeX = this.camera.shakeIntensity > 0 ? (Math.random() - 0.5) * this.camera.shakeIntensity * 2 : 0;
    const shakeY = this.camera.shakeIntensity > 0 ? (Math.random() - 0.5) * this.camera.shakeIntensity * 2 : 0;
    const zoomScale = this.camera.zoom / 100;
    ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
    ctx.scale(zoomScale, zoomScale);
    ctx.translate(-this.camera.x, this.camera.y);

    // 2.5 Simple 3D World Triangles (Canvas2D fallback)
    const simple3dTris = projectSimple3DScene(this.simple3dCamera, this.simple3dObjects);
    if (simple3dTris.length > 0) {
      for (const tri of simple3dTris) {
        ctx.fillStyle = tri.cssRgba;
        ctx.beginPath();
        ctx.moveTo(tri.x1, -tri.y1);
        ctx.lineTo(tri.x2, -tri.y2);
        ctx.lineTo(tri.x3, -tri.y3);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 3. Pen Layer (stamps, lines, circles)
    for (const stamp of this.penStamps) {
      const img = this.getCachedImage(stamp.dataUrl);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.translate(stamp.x, -stamp.y);
        ctx.rotate(((stamp.direction - 90) * Math.PI) / 180);
        const sc = stamp.size / 100;
        ctx.scale(sc, sc);
        ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
        ctx.restore();
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const seg of this.penSegments) {
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = seg.size;
      ctx.beginPath();
      ctx.moveTo(seg.x1, -seg.y1);
      ctx.lineTo(seg.x2, -seg.y2);
      ctx.stroke();
    }
    for (const circ of this.penCircles) {
      ctx.strokeStyle = circ.color;
      ctx.lineWidth = circ.size;
      ctx.beginPath();
      ctx.arc(circ.x, -circ.y, circ.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Sprites (and Clones) with optional Frame Interpolation Addon
    const useInterp = this.addons.interpolation && this.running && interpAlpha < 1 && interpAlpha >= 0;
    for (const sp of this.sprites) {
      if (sp.isStage || !sp.visible) continue;
      const costume = sp.costumes[sp.currentCostume] ?? sp.costumes[0];
      if (!costume) continue;
      const img = this.getCachedImage(costume.dataUrl);

      const px = sp.prevX ?? sp.x;
      const py = sp.prevY ?? sp.y;
      const teleported = Math.hypot(sp.x - px, sp.y - py) > 160;
      const drawX = useInterp && !teleported ? px + (sp.x - px) * interpAlpha : sp.x;
      const drawY = useInterp && !teleported ? py + (sp.y - py) * interpAlpha : sp.y;
      const drawDir = useInterp ? (sp.prevDirection ?? sp.direction) + (sp.direction - (sp.prevDirection ?? sp.direction)) * interpAlpha : sp.direction;
      const drawSize = useInterp ? (sp.prevSize ?? sp.size) + (sp.size - (sp.prevSize ?? sp.size)) * interpAlpha : sp.size;

      ctx.save();
      ctx.translate(drawX, -drawY);
      ctx.globalAlpha = Math.max(0, Math.min(1, 1 - sp.effects.ghost / 100));

      if (sp.rotationStyle === 'all around') {
        ctx.rotate(((drawDir - 90) * Math.PI) / 180);
      } else if (sp.rotationStyle === 'left-right' && drawDir < 0) {
        ctx.scale(-1, 1);
      }

      const scale = drawSize / 100;
      ctx.scale(scale, scale);

      if (sp.effects.color !== 0 || sp.effects.brightness !== 0) {
        ctx.filter = `hue-rotate(${sp.effects.color * 1.8}deg) brightness(${100 + sp.effects.brightness}%)`;
      }

      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(
          img,
          -costume.rotationCenterX,
          -costume.rotationCenterY,
          costume.width || img.naturalWidth,
          costume.height || img.naturalHeight,
        );
      } else {
        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Speech / Thought bubble (unrotated)
      if (sp.sayText) {
        this.drawSpeechBubble(ctx, drawX, -drawY - 44 * (drawSize / 100), sp.sayText, sp.sayMode === 'think');
      }
    }

    // 5. Particle FX
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.label) {
        ctx.font = `700 ${p.size}px "Outfit", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p.label, p.x, -p.y);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, -p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Text Engine Overlay
    for (const st of this.textStamps) {
      const displayStr = st.text.slice(0, st.visibleChars);
      ctx.save();
      ctx.font = `700 ${st.size}px "${st.font}", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = st.align;
      ctx.textBaseline = 'middle';
      if (st.isBox) {
        const bw = st.boxWidth;
        const bh = Math.max(46, st.size * 2.2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, st.x - bw / 2, -st.y - bh / 2, bw, bh, 12);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = st.color;
      ctx.fillText(displayStr, st.x, -st.y);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawSpeechBubble(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    isThink: boolean,
  ): void {
    ctx.save();
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    const padX = 12;
    const textW = Math.min(200, Math.max(40, ctx.measureText(text).width));
    const bw = textW + padX * 2;
    const bh = 30;
    const bx = Math.max(-232, Math.min(232 - bw, x - bw / 2));
    const by = Math.max(-172, y - bh);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2;
    this.roundRect(ctx, bx, by, bw, bh, isThink ? 15 : 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F294D';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 32), bx + bw / 2, by + bh / 2);
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  private getCachedImage(dataUrl: string): HTMLImageElement | null {
    if (typeof Image === 'undefined') return null;
    let img = this.imageCache.get(dataUrl);
    if (!img) {
      img = new Image();
      img.src = dataUrl;
      this.imageCache.set(dataUrl, img);
    }
    return img;
  }

  getSnapshot(): VmPublicSnapshot {
    const varsObj: Record<string, string | number> = {};
    for (const [k, v] of this.variables.entries()) varsObj[k] = v;
    const listsObj: Record<string, (string | number)[]> = {};
    for (const [k, v] of this.lists.entries()) listsObj[k] = [...v];
    const cloudObj: Record<string, string | number> = {};
    for (const [k, v] of this.cloudStore.entries()) cloudObj[k] = v;

    return {
      running: this.running,
      pausedAtBreakpoint: this.kudwasm.getSnapshot(varsObj).pausedAtBreakpoint,
      sprites: this.sprites.map((s) => ({...s, effects: {...s.effects}})),
      variables: varsObj,
      lists: listsObj,
      askingPrompt: this.askingPrompt,
      answer: this.answer,
      timerSecs: Math.round(((this.nowMs - this.timerStartMs) / 1000) * 10) / 10,
      camera: {...this.camera},
      speech: {...this.speech},
      tts: {...this.ttsState},
      simple3d: {
        enabled: this.simple3dCamera.enabled,
        objectCount: this.simple3dObjects.length,
        camera: {...this.simple3dCamera},
      },
      api: {...this.apiState, headers: {...this.apiState.headers}},
      ai: {
        ...this.aiState,
        history: [...this.aiState.history],
      },
      networkMessages: [...this.networkMessages],
      cloudStore: cloudObj,
      networkRoom: this.networkRoom,
      networkConnected: this.networkConnected,
      networkPingMs: this.networkPingMs,
      textStamps: [...this.textStamps],
      particlesCount: this.particles.length,
    };
  }

  getKudWasmSnapshot() {
    const varsObj: Record<string, string | number> = {};
    for (const [k, v] of this.variables.entries()) varsObj[k] = v;
    return this.kudwasm.getSnapshot(varsObj);
  }

  getPenDebugStats() {
    return {
      segments: this.penSegments.length,
      circles: this.penCircles.length,
      stamps: this.penStamps.length,
    };
  }
}
