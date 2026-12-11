import {Injectable, PLATFORM_ID, computed, inject, signal} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {
  BlocklyStyleId,
  CodingEditorId,
  CodingLanguageId,
  CostumeAsset,
  CustomApiDef,
  DEFAULT_SCRATCH_ADDONS,
  ExtensionId,
  MahigoProject,
  MahigoThemeId,
  ProgrammingViewMode,
  ProjectTarget,
  ScratchAddonsConfig,
  SoundAsset,
  WorkflowEngineId,
} from '../engine/types';
import {
  BUILTIN_BACKDROPS,
  BUILTIN_SPRITE_LIBRARY,
  SpriteBehaviorPreset,
  getPresetSynthDefaults,
  makeSvgCostume,
  svgToDataUrl,
} from '../engine/sprite-assets';
import {
  GloryGameBuildConfig,
  buildGloryGameFromCollection,
  buildSpriteBehaviorWorkspace,
} from '../engine/glory-game-builder';
import {
  getThemeAdjustedSynth,
  getThemeDefinition,
  recolorProjectForTheme,
  recolorSvgAcrossThemes,
} from '../engine/themes';
import {exportGloryBlob, exportSb3Blob, importArchiveBuffer} from '../engine/sb3-archive';
import {MahigoScratchVm, VmPublicSnapshot} from '../engine/sb3-vm';
import {generateAiCostumeImage} from '../engine/ai-cdn';
import {createOceanDasherProject} from '../engine/starter-projects';
import {createTemplateProjectById} from '../engine/template-catalog';

export type EditorTab = 'code' | 'costumes' | 'sounds' | 'kudwasm' | 'apis';
export type GameShellState = 'title' | 'playing' | 'paused' | 'gameover';
export type WorkspaceLayoutMode = 'standard' | 'large' | 'largest';

@Injectable({providedIn: 'root'})
export class StudioService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly vm = new MahigoScratchVm();

  readonly screenMode = signal<'title' | 'studio' | 'about'>('title');
  readonly aboutReturnTarget = signal<'title' | 'studio'>('title');
  readonly playModalOpen = signal<boolean>(false);
  readonly gameShellState = signal<GameShellState>('title');
  readonly workspaceLayout = signal<WorkspaceLayoutMode>('standard');
  readonly floatingStageOpen = signal<boolean>(false);

  readonly project = signal<MahigoProject>(createOceanDasherProject());
  readonly selectedTargetId = signal<string>('sprite-sub');
  readonly activeCategoryId = signal<string>('motion');
  readonly activeEditorTab = signal<EditorTab>('code');
  readonly programmingMode = signal<ProgrammingViewMode>('blocks');
  readonly extensionsModalOpen = signal<boolean>(false);
  readonly addonsModalOpen = signal<boolean>(false);
  readonly aiModalOpen = signal<boolean>(false);
  readonly templatesModalOpen = signal<boolean>(false);
  readonly spriteCollectionModalOpen = signal<boolean>(false);
  readonly addons = signal<ScratchAddonsConfig>({...DEFAULT_SCRATCH_ADDONS});

  readonly turboMode = signal<boolean>(false);
  readonly soundEnabled = signal<boolean>(true);
  readonly statusBanner = signal<string | null>(null);
  readonly activeRendererMode = signal<'webgl' | 'canvas2d'>('webgl');

  readonly vmSnapshot = signal<VmPublicSnapshot>(this.vm.getSnapshot());
  readonly kudwasmSnapshot = signal(this.vm.getKudWasmSnapshot());

  // Incrementing counter that signals BlocklyEditorComponent to reload workspace from project
  readonly workspaceSyncToken = signal<number>(1);
  // Request to programmatically insert a block into the active sprite workspace
  readonly pendingBlockInsert = signal<{type: string; fields?: Record<string, unknown>; inputs?: Record<string, unknown>; seq: number} | null>(null);

  private rafId: number | null = null;
  private lastRafMs = 0;
  private lastUiSyncMs = 0;
  private stageCanvases = new Map<HTMLCanvasElement, HTMLCanvasElement | undefined>();
  private insertSeq = 1;

  readonly selectedTarget = computed<ProjectTarget | undefined>(() => {
    const p = this.project();
    return p.targets.find((t) => t.id === this.selectedTargetId()) ?? p.targets[1] ?? p.targets[0];
  });

  readonly activeExtensions = computed<ExtensionId[]>(() => this.project().activeExtensions);
  readonly currentTheme = computed(() => getThemeDefinition(this.addons().theme));

  constructor() {
    this.vm.loadProject(this.project());
    this.vm.subscribe(() => {
      this.refreshSnapshots();
    });

    if (this.isBrowser) {
      this.applyDomTheme(this.addons().theme);
      const params = new URLSearchParams(window.location.search);
      if (params.get('page') === 'about' || window.location.pathname === '/about') {
        this.screenMode.set('about');
      } else if (params.get('autostart') === '1') {
        this.screenMode.set('studio');
        this.gameShellState.set('playing');
      }
      this.syncBodyState();
      this.startRenderLoop();
    }
  }

  private applyDomTheme(themeId: MahigoThemeId): void {
    if (!this.isBrowser) return;
    const def = getThemeDefinition(themeId);
    const root = document.documentElement;
    for (const [k, v] of Object.entries(def.cssVars)) {
      root.style.setProperty(k, v);
    }
    root.dataset['mahigoTheme'] = def.id;
  }

  private syncBodyState(): void {
    if (!this.isBrowser) return;
    if (this.screenMode() === 'title') {
      document.body.dataset['state'] = 'title';
    } else {
      document.body.dataset['state'] = this.gameShellState();
    }
  }

  registerStageCanvas(canvas2d: HTMLCanvasElement, canvasWebgl?: HTMLCanvasElement): void {
    this.stageCanvases.set(canvas2d, canvasWebgl);
    const mode = this.vm.renderStage(canvas2d, canvasWebgl, 1);
    this.activeRendererMode.set(mode);
  }

  unregisterStageCanvas(canvas2d: HTMLCanvasElement): void {
    const webglCanvas = this.stageCanvases.get(canvas2d);
    if (webglCanvas) {
      this.vm.disposeWebGLCanvas(webglCanvas);
    }
    this.stageCanvases.delete(canvas2d);
  }

  private renderAllCanvases(alpha: number): void {
    let resolvedMode: 'webgl' | 'canvas2d' = 'canvas2d';
    for (const [canvas2d, canvasWebgl] of this.stageCanvases.entries()) {
      resolvedMode = this.vm.renderStage(canvas2d, canvasWebgl, alpha);
    }
    if (this.stageCanvases.size > 0 && this.activeRendererMode() !== resolvedMode) {
      this.activeRendererMode.set(resolvedMode);
    }
  }

  private startRenderLoop(): void {
    if (this.rafId !== null) return;
    this.lastRafMs = performance.now();
    let lastDrawMs = 0;
    const tick = (now: number) => {
      const cfg = this.addons();
      const stepInterval = cfg.fps60 ? 16 : 32;
      const elapsed = now - this.lastRafMs;
      const isRunning = this.vm.getSnapshot().running && this.gameShellState() !== 'paused';

      if (elapsed >= stepInterval) {
        const dt = Math.min(50, Math.max(1, elapsed));
        this.lastRafMs = now;

        if (isRunning) {
          this.vm.stepFrame(dt);
          this.renderAllCanvases(1);
          lastDrawMs = now;
        } else if (now - lastDrawMs >= 500) {
          this.renderAllCanvases(1);
          lastDrawMs = now;
        }

        if (now - this.lastUiSyncMs >= 150) {
          this.lastUiSyncMs = now;
          this.refreshSnapshots();
        }
      } else if (isRunning && cfg.interpolation && now - lastDrawMs >= 14) {
        const alpha = Math.max(0, Math.min(1, elapsed / stepInterval));
        this.renderAllCanvases(alpha);
        lastDrawMs = now;
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  refreshSnapshots(): void {
    this.vmSnapshot.set(this.vm.getSnapshot());
    this.kudwasmSnapshot.set(this.vm.getKudWasmSnapshot());
  }

  enterStudio(starterId?: string): void {
    if (starterId) {
      this.loadStarterProject(starterId);
    }
    this.screenMode.set('studio');
    this.gameShellState.set('playing');
    this.syncBodyState();
    if (this.isBrowser && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  returnToTitle(): void {
    this.vm.stopAll();
    this.playModalOpen.set(false);
    this.screenMode.set('title');
    this.gameShellState.set('title');
    this.syncBodyState();
  }

  openAboutUs(): void {
    const cur = this.screenMode();
    if (cur === 'title' || cur === 'studio') {
      this.aboutReturnTarget.set(cur);
    }
    this.playModalOpen.set(false);
    this.screenMode.set('about');
    this.syncBodyState();
    if (this.isBrowser) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }

  closeAboutUs(): void {
    const dest = this.aboutReturnTarget();
    this.screenMode.set(dest);
    if (dest === 'studio') {
      this.gameShellState.set('playing');
    } else {
      this.gameShellState.set('title');
    }
    this.syncBodyState();
  }

  openAboutUs(): void {
    const cur = this.screenMode();
    if (cur === 'title' || cur === 'studio') {
      this.aboutReturnTarget.set(cur);
    }
    this.playModalOpen.set(false);
    this.screenMode.set('about');
    this.syncBodyState();
    if (this.isBrowser) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }

  closeAboutUs(): void {
    const dest = this.aboutReturnTarget();
    this.screenMode.set(dest);
    if (dest === 'studio') {
      this.gameShellState.set('playing');
    } else {
      this.gameShellState.set('title');
    }
    this.syncBodyState();
  }

  openAboutUs(): void {
    const cur = this.screenMode();
    if (cur === 'title' || cur === 'studio') {
      this.aboutReturnTarget.set(cur);
    }
    this.playModalOpen.set(false);
    this.screenMode.set('about');
    this.syncBodyState();
    if (this.isBrowser) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }

  closeAboutUs(): void {
    const dest = this.aboutReturnTarget();
    this.screenMode.set(dest);
    if (dest === 'studio') {
      this.gameShellState.set('playing');
    } else {
      this.gameShellState.set('title');
    }
    this.syncBodyState();
  }

  loadStarterProject(id: string): void {
    const proj = createTemplateProjectById(id);
    this.setLoadedProject(proj);
  }

  createBlankProject(): void {
    const sub = BUILTIN_SPRITE_LIBRARY[0];
    const blank: MahigoProject = {
      id: `proj-${Date.now()}`,
      title: 'My Glory Game',
      author: 'Young Creator',
      publisher: 'Mahigo Gamulars',
      description: 'Custom Scratch SB3 / .glory game',
      activeExtensions: ['pen', 'text_engine'],
      variables: [{id: 'var_score', name: 'score', value: 0, visible: true}],
      lists: [{id: 'list_items', name: 'inventory', items: [], visible: false}],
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
          currentCostume: 0,
          costumes: BUILTIN_BACKDROPS.map((b) => ({...b})),
          sounds: [],
          volume: 100,
          layerOrder: 0,
          workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
        },
        {
          id: 'sprite-1',
          name: sub.name,
          isStage: false,
          x: 0,
          y: 0,
          direction: 90,
          size: 100,
          visible: true,
          draggable: false,
          rotationStyle: 'left-right',
          currentCostume: 0,
          costumes: sub.costumes.map((c) => ({...c})),
          sounds: sub.sounds.map((s) => ({...s})),
          volume: 100,
          layerOrder: 1,
          workspaceJson: {
            blocks: {
              languageVersion: 0,
              blocks: [
                {
                  type: 'event_whenflagclicked',
                  x: 32,
                  y: 32,
                  next: {
                    block: {
                      type: 'looks_sayforsecs',
                      inputs: {
                        MESSAGE: {shadow: {type: 'text', fields: {TEXT: 'Ready to build!'}}},
                        SECS: {shadow: {type: 'math_number', fields: {NUM: 2}}},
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
    this.setLoadedProject(blank);
  }

  setLoadedProject(proj: MahigoProject): void {
    const mergedAddons: ScratchAddonsConfig = {
      ...DEFAULT_SCRATCH_ADDONS,
      ...(proj.addons ?? {}),
    };
    const nextTheme = mergedAddons.theme ?? 'azure';
    this.project.set(proj);
    this.addons.set(mergedAddons);
    this.vm.setAddons(mergedAddons);
    this.applyDomTheme(nextTheme);
    const firstSprite = proj.targets.find((t) => !t.isStage) ?? proj.targets[0];
    this.selectedTargetId.set(firstSprite?.id ?? 'stage');
    this.activeCategoryId.set('motion');
    this.vm.loadProject(proj);
    this.workspaceSyncToken.update((v) => v + 1);
    this.refreshSnapshots();
  }

  selectTarget(id: string): void {
    this.selectedTargetId.set(id);
    this.workspaceSyncToken.update((v) => v + 1);
  }

  updateTargetWorkspace(targetId: string, workspaceJson: Record<string, unknown>): void {
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => (t.id === targetId ? {...t, workspaceJson} : t)),
    }));
    this.vm.updateTargetWorkspace(targetId, workspaceJson);
  }

  updateProjectTitle(title: string): void {
    this.project.update((p) => ({...p, title: title.trim() || 'Untitled Glory Game'}));
  }

  updateSelectedSpriteProps(patch: Partial<Pick<ProjectTarget, 'name' | 'x' | 'y' | 'size' | 'direction' | 'visible' | 'rotationStyle' | 'currentCostume'>>): void {
    const id = this.selectedTargetId();
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => (t.id === id ? {...t, ...patch} : t)),
    }));
    if (!this.vmSnapshot().running) {
      this.vm.loadProject(this.project());
    }
    this.redrawStageNow();
  }

  dragSpriteOnStage(spriteId: string, x: number, y: number, commitToProject: boolean): void {
    const clampedX = this.addons().removeFencing ? Math.round(x) : Math.max(-240, Math.min(240, Math.round(x)));
    const clampedY = this.addons().removeFencing ? Math.round(y) : Math.max(-180, Math.min(180, Math.round(y)));
    this.vm.setSpritePosition(spriteId, clampedX, clampedY);
    if (commitToProject) {
      this.project.update((p) => ({
        ...p,
        targets: p.targets.map((t) => (t.id === spriteId ? {...t, x: clampedX, y: clampedY} : t)),
      }));
    }
    this.redrawStageNow();
    this.refreshSnapshots();
  }

  redrawStageNow(): void {
    this.renderAllCanvases(1);
  }

  setTheme(themeId: MahigoThemeId): void {
    const prevTheme = this.addons().theme ?? 'azure';
    if (prevTheme === themeId) return;
    const nextAddons: ScratchAddonsConfig = {
      ...this.addons(),
      theme: themeId,
    };
    const recolored = recolorProjectForTheme(this.project(), prevTheme, themeId);
    const updatedProj: MahigoProject = {
      ...recolored,
      addons: nextAddons,
    };
    this.addons.set(nextAddons);
    this.vm.setAddons(nextAddons);
    this.project.set(updatedProj);
    this.applyDomTheme(themeId);
    this.vm.loadProject(updatedProj);
    this.redrawStageNow();
    this.refreshSnapshots();
    const def = getThemeDefinition(themeId);
    this.showNotice(`Applied "${def.shortLabel}" theme to UI, costumes, sprites & sounds`);
  }

  setProgrammingMode(mode: ProgrammingViewMode): void {
    this.programmingMode.set(mode);
  }

  setWorkflowEngine(engine: WorkflowEngineId): void {
    if (this.addons().workflowEngine === engine) return;
    const next: ScratchAddonsConfig = {
      ...this.addons(),
      workflowEngine: engine,
    };
    this.addons.set(next);
    this.vm.setAddons(next);
    this.project.update((p) => ({...p, addons: next}));
    this.showNotice(
      engine === 'rete' ? 'Workflow API switched to Rete.js v2' : 'Workflow API switched to LiteGraph.js',
    );
  }

  setCodingEditor(editor: CodingEditorId): void {
    if (this.addons().codingEditor === editor) return;
    const next: ScratchAddonsConfig = {
      ...this.addons(),
      codingEditor: editor,
    };
    this.addons.set(next);
    this.vm.setAddons(next);
    this.project.update((p) => ({...p, addons: next}));
    this.showNotice(
      editor === 'codemirror' ? 'Coding API switched to CodeMirror 6' : 'Coding API switched to Monaco Editor',
    );
  }

  setCodingLanguage(language: CodingLanguageId): void {
    if (this.addons().codingLanguage === language) return;
    const next: ScratchAddonsConfig = {
      ...this.addons(),
      codingLanguage: language,
    };
    this.addons.set(next);
    this.vm.setAddons(next);
    this.project.update((p) => ({...p, addons: next}));
    this.showNotice(
      language === 'javascript' ? 'Coding language set to JavaScript' : 'Coding language set to Python',
    );
  }

  setBlocklyStyle(style: BlocklyStyleId): void {
    if (this.addons().blocklyStyle === style) return;
    const next: ScratchAddonsConfig = {
      ...this.addons(),
      blocklyStyle: style,
    };
    this.addons.set(next);
    this.vm.setAddons(next);
    this.project.update((p) => ({...p, addons: next}));
    const label =
      style === 'pxt' ? 'Microsoft PXT (MakeCode)' : style === 'blockly' ? 'Normal Blockly (Geras)' : 'Default Scratch (Zelos)';
    this.showNotice(`Blockly style switched to ${label}`);
  }

  toggleAddon(key: keyof ScratchAddonsConfig): void {
    if (
      key === 'theme' ||
      key === 'blocklyStyle' ||
      key === 'workflowEngine' ||
      key === 'codingEditor' ||
      key === 'codingLanguage'
    ) {
      return;
    }
    const next = {...this.addons(), [key]: !this.addons()[key]};
    this.addons.set(next);
    this.vm.setAddons(next);
    this.project.update((p) => ({...p, addons: next}));
    this.redrawStageNow();
  }

  applyAddonPreset(preset: 'performance' | 'defaults'): void {
    const current = this.addons();
    const currentTheme = current.theme ?? 'azure';
    const next: ScratchAddonsConfig =
      preset === 'performance'
        ? {
            fps60: true,
            interpolation: true,
            infiniteClones: true,
            removeFencing: false,
            stageGrid: current.stageGrid,
            crispPen: true,
            wasdToArrows: true,
            webglRenderer: true,
            theme: currentTheme,
            blocklyStyle: current.blocklyStyle ?? 'scratch',
            workflowEngine: current.workflowEngine,
            codingEditor: current.codingEditor,
            codingLanguage: current.codingLanguage,
          }
        : {...DEFAULT_SCRATCH_ADDONS};

    if (preset === 'defaults' && currentTheme !== 'azure') {
      this.setTheme('azure');
    }
    this.addons.set(next);
    this.vm.setAddons(next);
    this.project.update((p) => ({...p, addons: next}));
    this.applyDomTheme(next.theme);
    this.redrawStageNow();
    this.showNotice(preset === 'performance' ? 'Enabled 60 FPS + Interpolation + WebGL Gamulory VM' : 'Reset Scratch Addons & Theme to defaults');
  }

  saveSelectedTargetCostume(index: number, patch: Partial<CostumeAsset>): void {
    const id = this.selectedTargetId();
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        const costumes = t.costumes.map((c, i) => (i === index ? {...c, ...patch} : c));
        return {...t, costumes};
      }),
    }));
    this.vm.loadProject(this.project());
    this.redrawStageNow();
  }

  addBlankCostumeToSelectedTarget(name?: string): number {
    const id = this.selectedTargetId();
    const target = this.selectedTarget();
    const isStage = Boolean(target?.isStage);
    const w = isStage ? 480 : 96;
    const h = isStage ? 360 : 96;
    const nextNum = (target?.costumes.length ?? 0) + 1;
    const activeTheme = this.addons().theme ?? 'azure';
    const rawBaseSvg = isStage
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect x="0" y="0" width="480" height="360" fill="#EFF6FF"/><rect x="40" y="260" width="400" height="60" rx="16" fill="#2563EB"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect x="18" y="18" width="60" height="60" rx="12" fill="#2563EB" stroke="#0F294D" stroke-width="3"/></svg>`;
    const blankSvg = recolorSvgAcrossThemes(rawBaseSvg, 'azure', activeTheme);
    const asset = makeSvgCostume(`costume-${Date.now()}`, name || `Costume ${nextNum}`, blankSvg, w, h);
    let newIndex = nextNum - 1;
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        const costumes = [...t.costumes, asset];
        newIndex = costumes.length - 1;
        return {...t, costumes, currentCostume: newIndex};
      }),
    }));
    this.vm.loadProject(this.project());
    this.redrawStageNow();
    return newIndex;
  }

  addCostumeAssetToSelectedTarget(asset: CostumeAsset): number {
    const id = this.selectedTargetId();
    let newIndex = 0;
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        const costumes = [...t.costumes, asset];
        newIndex = costumes.length - 1;
        return {...t, costumes, currentCostume: newIndex};
      }),
    }));
    this.vm.loadProject(this.project());
    this.redrawStageNow();
    return newIndex;
  }

  async generateAiCostumeForSelected(prompt: string, style = 'pixel-art'): Promise<CostumeAsset> {
    const res = await generateAiCostumeImage(prompt, style);
    const costumeId = `costume-ai-${Date.now()}`;
    const name = prompt.slice(0, 16).trim() || 'AI Costume';
    const isSvg = res.dataUrl.startsWith('data:image/svg+xml');
    const asset: CostumeAsset = {
      id: costumeId,
      name,
      dataFormat: isSvg ? 'svg' : 'png',
      rotationCenterX: 48,
      rotationCenterY: 48,
      width: 96,
      height: 96,
      dataUrl: res.dataUrl,
    };
    this.addCostumeAssetToSelectedTarget(asset);
    return asset;
  }

  setSpriteSay(spriteId: string, text: string, durationMs = 3000): void {
    const sprite = this.vm.getSnapshot().sprites.find((s) => s.id === spriteId);
    if (sprite) {
      sprite.sayText = text;
      sprite.sayMode = 'say';
      sprite.sayClearAtMs = durationMs > 0 ? Date.now() + durationMs : undefined;
      this.redrawStageNow();
      if (durationMs > 0 && this.isBrowser) {
        setTimeout(() => {
          if (sprite.sayText === text) {
            sprite.sayText = '';
            sprite.sayMode = null;
            this.redrawStageNow();
          }
        }, durationMs);
      }
    }
  }

  deleteCostumeFromSelectedTarget(index: number): void {
    const id = this.selectedTargetId();
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id || t.costumes.length <= 1) return t;
        const costumes = t.costumes.filter((_, i) => i !== index);
        const currentCostume = Math.min(t.currentCostume, costumes.length - 1);
        return {...t, costumes, currentCostume};
      }),
    }));
    this.vm.loadProject(this.project());
    this.redrawStageNow();
  }

  saveSelectedTargetSound(index: number, patch: Partial<SoundAsset>): void {
    const id = this.selectedTargetId();
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        const sounds = t.sounds.map((s, i) => (i === index ? {...s, ...patch} : s));
        return {...t, sounds};
      }),
    }));
    this.vm.syncProjectData(this.project());
  }

  addSoundToSelectedTarget(preset: SoundAsset['preset'], label: string): number {
    const id = this.selectedTargetId();
    const activeTheme = this.addons().theme ?? 'azure';
    const synth = getThemeAdjustedSynth(getPresetSynthDefaults(preset), activeTheme);
    const asset: SoundAsset = {
      id: `snd-${Date.now()}`,
      name: label,
      dataFormat: 'wav',
      preset,
      rate: 22050,
      sampleCount: Math.floor(22050 * synth.durationSec),
      synth,
    };
    let newIndex = 0;
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        const sounds = [...t.sounds, asset];
        newIndex = sounds.length - 1;
        return {...t, sounds};
      }),
    }));
    this.vm.syncProjectData(this.project());
    return newIndex;
  }

  addImportedAudioToSelectedTarget(asset: SoundAsset): number {
    const id = this.selectedTargetId();
    let newIndex = 0;
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        const sounds = [...t.sounds, asset];
        newIndex = sounds.length - 1;
        return {...t, sounds};
      }),
    }));
    this.vm.syncProjectData(this.project());
    return newIndex;
  }

  deleteSoundFromSelectedTarget(index: number): void {
    const id = this.selectedTargetId();
    this.project.update((p) => ({
      ...p,
      targets: p.targets.map((t) => {
        if (t.id !== id) return t;
        return {...t, sounds: t.sounds.filter((_, i) => i !== index)};
      }),
    }));
    this.vm.syncProjectData(this.project());
  }

  addSpriteFromLibrary(key: string, behavior: SpriteBehaviorPreset = 'basic'): void {
    const template = BUILTIN_SPRITE_LIBRARY.find((s) => s.key === key) ?? BUILTIN_SPRITE_LIBRARY[0];
    const count = this.project().targets.length;
    const activeTheme = this.addons().theme ?? 'azure';
    const existingHero = this.project().targets.find((t) => !t.isStage);
    const themedCostumes = template.costumes.map((c) => {
      if (c.dataFormat !== 'svg' || !c.rawSvg) return {...c};
      const nextSvg = recolorSvgAcrossThemes(c.rawSvg, 'azure', activeTheme);
      return {...c, rawSvg: nextSvg, dataUrl: svgToDataUrl(nextSvg)};
    });
    const themedSounds = template.sounds.map((s) => {
      const synth = getThemeAdjustedSynth(getPresetSynthDefaults(s.preset), activeTheme);
      return {...s, synth, sampleCount: Math.max(1000, Math.floor(22050 * synth.durationSec))};
    });
    const usedNames = new Set(this.project().targets.map((t) => t.name));
    const uniqueName = usedNames.has(template.name) ? `${template.name} ${count}` : template.name;
    const newTarget: ProjectTarget = {
      id: `sprite-${Date.now()}-${count}`,
      name: uniqueName,
      isStage: false,
      x: Math.round((Math.random() - 0.5) * 160),
      y: Math.round((Math.random() - 0.5) * 120),
      direction: 90,
      size: 95,
      visible: true,
      draggable: false,
      rotationStyle: behavior === 'collectible' ? 'all around' : 'left-right',
      currentCostume: 0,
      costumes: themedCostumes,
      sounds: themedSounds,
      volume: 100,
      layerOrder: count,
      workspaceJson: buildSpriteBehaviorWorkspace(behavior, {
        heroName: existingHero?.name ?? uniqueName,
      }),
    };
    this.project.update((p) => ({...p, targets: [...p.targets, newTarget]}));
    this.selectedTargetId.set(newTarget.id);
    this.vm.loadProject(this.project());
    this.workspaceSyncToken.update((v) => v + 1);
    this.redrawStageNow();
    this.showNotice(`Added sprite "${uniqueName}" to Stage`);
  }

  buildAndLoadGloryGame(config: GloryGameBuildConfig, openPlayMode = false): void {
    const activeTheme = this.addons().theme ?? 'azure';
    const built = buildGloryGameFromCollection({
      ...config,
      theme: activeTheme,
    });
    const projectWithAddons: MahigoProject = {
      ...built,
      addons: {...this.addons()},
    };
    this.spriteCollectionModalOpen.set(false);
    this.templatesModalOpen.set(false);
    this.screenMode.set('studio');
    this.activeEditorTab.set('code');
    this.setLoadedProject(projectWithAddons);
    this.syncBodyState();
    this.showNotice(`Created "${projectWithAddons.title}" (.glory game ready!)`);
    if (openPlayMode) {
      this.openPlayMode();
    }
  }

  deleteSprite(id: string): void {
    const p = this.project();
    const target = p.targets.find((t) => t.id === id);
    if (!target || target.isStage || p.targets.filter((t) => !t.isStage).length <= 1) return;
    const nextTargets = p.targets.filter((t) => t.id !== id);
    this.project.set({...p, targets: nextTargets});
    const fallback = nextTargets.find((t) => !t.isStage) ?? nextTargets[0];
    this.selectedTargetId.set(fallback.id);
    this.vm.loadProject(this.project());
    this.workspaceSyncToken.update((v) => v + 1);
  }

  toggleExtension(extId: ExtensionId): void {
    const p = this.project();
    const exists = p.activeExtensions.includes(extId);
    const next = exists
      ? p.activeExtensions.filter((e) => e !== extId)
      : [...p.activeExtensions, extId];
    this.project.set({...p, activeExtensions: next});
    if (!exists) {
      this.activeCategoryId.set(`ext_${extId}`);
      this.showNotice(`Added ${extId.replace('_', ' ')} extension blocks`);
    } else {
      if (this.activeCategoryId() === `ext_${extId}`) {
        this.activeCategoryId.set('motion');
      }
      this.showNotice(`Removed ${extId.replace('_', ' ')} extension`);
    }
  }

  addVariable(name: string, initialValue: string | number = 0): void {
    const clean = name.trim();
    if (!clean) return;
    const p = this.project();
    if (p.variables.some((v) => v.name === clean)) return;
    const next = {
      ...p,
      variables: [
        ...p.variables,
        {id: `var_${Date.now()}`, name: clean, value: initialValue, visible: true},
      ],
    };
    this.project.set(next);
    this.vm.syncProjectData(next);
  }

  toggleVariableVisibility(varId: string): void {
    this.project.update((p) => ({
      ...p,
      variables: p.variables.map((v) => (v.id === varId ? {...v, visible: !v.visible} : v)),
    }));
  }

  addList(name: string): void {
    const clean = name.trim();
    if (!clean) return;
    const p = this.project();
    if (p.lists.some((l) => l.name === clean)) return;
    const next = {
      ...p,
      lists: [...p.lists, {id: `list_${Date.now()}`, name: clean, items: [], visible: true}],
    };
    this.project.set(next);
    this.vm.syncProjectData(next);
  }

  addCustomProcedure(name: string, paramName: string): void {
    const clean = name.trim().replace(/\s+/g, '');
    const arg = paramName.trim().replace(/\s+/g, '') || 'value';
    if (!clean) return;
    const p = this.project();
    if (!p.customProcedures.some((c) => c.name === clean)) {
      this.project.set({
        ...p,
        customProcedures: [...p.customProcedures, {id: `proc_${Date.now()}`, name: clean, params: [arg]}],
      });
    }
    this.insertBlockIntoWorkspace('procedures_definition', {PROC_NAME: clean, ARG_NAME: arg});
  }

  saveCustomApi(def: CustomApiDef): void {
    this.project.update((p) => {
      const idx = p.customApis.findIndex((a) => a.id === def.id || a.name === def.name);
      const nextApis =
        idx >= 0
          ? p.customApis.map((a, i) => (i === idx ? def : a))
          : [...p.customApis, def];
      return {...p, customApis: nextApis};
    });
    this.vm.syncProjectData(this.project());
  }

  removeCustomApi(id: string): void {
    this.project.update((p) => ({
      ...p,
      customApis: p.customApis.filter((a) => a.id !== id),
    }));
    this.vm.syncProjectData(this.project());
  }

  insertBlockIntoWorkspace(
    type: string,
    fields?: Record<string, unknown>,
    inputs?: Record<string, unknown>,
  ): void {
    this.activeEditorTab.set('code');
    this.pendingBlockInsert.set({type, fields, inputs, seq: this.insertSeq++});
  }

  runGreenFlag(): void {
    this.gameShellState.set('playing');
    this.syncBodyState();
    this.vm.startGreenFlag();
    this.refreshSnapshots();
  }

  stopExecution(): void {
    this.vm.stopAll();
    this.refreshSnapshots();
  }

  toggleTurboMode(): void {
    const next = !this.turboMode();
    this.turboMode.set(next);
    this.vm.setTurboMode(next);
  }

  toggleSound(): void {
    const next = !this.soundEnabled();
    this.soundEnabled.set(next);
    this.vm.setSoundEnabled(next);
  }

  openPlayMode(): void {
    this.playModalOpen.set(true);
    this.gameShellState.set('playing');
    this.syncBodyState();
    this.vm.startGreenFlag();
  }

  closePlayMode(): void {
    this.playModalOpen.set(false);
    this.gameShellState.set('playing');
    this.syncBodyState();
  }

  togglePausePlayMode(): void {
    const next = this.gameShellState() === 'paused' ? 'playing' : 'paused';
    this.gameShellState.set(next);
    this.syncBodyState();
  }

  async exportAsSb3(): Promise<void> {
    const blob = await exportSb3Blob(this.project());
    const safeName = this.project().title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'mahigo-game';
    this.downloadBlob(blob, `${safeName}.sb3`);
    this.showNotice(`Exported ${safeName}.sb3 (Scratch 3.0 Archive)`);
  }

  async exportAsGlory(): Promise<void> {
    const watchVars = this.vm.kudwasm.getWatchNames();
    const blob = await exportGloryBlob(this.project(), watchVars, this.addons());
    const safeName = this.project().title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'mahigo-game';
    this.downloadBlob(blob, `${safeName}.glory`);
    this.showNotice(`Exported ${safeName}.glory (Mahigo GloryFile)`);
  }

  async importProjectFile(file: File): Promise<void> {
    try {
      const buffer = await file.arrayBuffer();
      const {project, format, kudwasmWatchVars} = await importArchiveBuffer(buffer, file.name);
      this.setLoadedProject(project);
      if (kudwasmWatchVars && kudwasmWatchVars.length > 0) {
        for (const wv of kudwasmWatchVars) {
          this.vm.kudwasm.watchVariable(wv);
        }
      }
      this.screenMode.set('studio');
      this.gameShellState.set('playing');
      this.syncBodyState();
      this.redrawStageNow();
      this.refreshSnapshots();
      this.showNotice(
        `Parsed & imported ${file.name} (${format === 'glory' ? 'GloryFile' : 'Scratch SB3'} · ${project.targets.length} targets)`,
      );
    } catch (err) {
      this.showNotice(`Import error: ${err instanceof Error ? err.message : 'Invalid archive'}`);
    }
  }

  private downloadBlob(blob: Blob, filename: string): void {
    if (!this.isBrowser) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  showNotice(msg: string): void {
    this.statusBanner.set(msg);
    if (this.isBrowser) {
      setTimeout(() => {
        if (this.statusBanner() === msg) {
          this.statusBanner.set(null);
        }
      }, 3200);
    }
  }

  setWorkspaceLayout(mode: WorkspaceLayoutMode): void {
    this.workspaceLayout.set(mode);
    if (mode === 'largest') {
      this.showNotice('Maximized Code Workspace (Largest View)');
    } else if (mode === 'large') {
      this.showNotice('Large Code Workspace with Compact Stage');
    } else {
      this.showNotice('Standard Code & Stage Split View');
    }
    if (this.isBrowser) {
      window.dispatchEvent(new Event('resize'));
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
      setTimeout(() => window.dispatchEvent(new Event('resize')), 200);
    }
  }

  toggleMaximizeCode(): void {
    const next = this.workspaceLayout() === 'largest' ? 'standard' : 'largest';
    this.setWorkspaceLayout(next);
  }

  toggleFloatingStage(): void {
    this.floatingStageOpen.update((v) => !v);
  }
}

