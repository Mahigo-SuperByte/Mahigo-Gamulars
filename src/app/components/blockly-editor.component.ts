import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {FormsModule} from '@angular/forms';
import type * as BlocklyTypes from 'blockly';
import {
  BlocklyStyleSpec,
  CategoryMeta,
  buildFlyoutContents,
  getAllBlockDefinitions,
  getBlocklyStyleSpec,
  getVisibleCategories,
} from '../engine/blocks-catalog';
import {loadBrowserScript} from '../engine/dynamic-loader';
import {BlocklyStyleId} from '../engine/types';
import {StudioService} from '../services/studio.service';

let globalBlocksRegistered = false;
const globalBlocklyThemes = new Map<string, BlocklyTypes.Theme>();

@Component({
  selector: 'app-blockly-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div
      [attr.data-blockly-style]="styleSpec().id"
      [class]="
        'flex h-full bg-[var(--m-surface)] rounded-xl border border-[var(--m-border)] overflow-hidden transition-all ' +
        (studio.workspaceLayout() === 'largest' ? 'min-h-[calc(100vh-130px)] shadow-md' : 'min-h-[520px] lg:min-h-[580px]')
      "
    >
      <!-- Category Rail (Adapts to Default Scratch / Microsoft PXT / Normal Blockly) -->
      <nav
        aria-label="Block categories"
        [class]="
          'w-[152px] shrink-0 border-r flex flex-col justify-between overflow-y-auto transition-colors ' +
          (styleSpec().id === 'pxt'
            ? 'bg-[#1E293B] border-slate-700'
            : styleSpec().id === 'blockly'
              ? 'bg-[#F1F5F9] border-slate-300'
              : 'bg-[var(--m-soft)] border-[var(--m-border)]')
        "
      >
        <div class="p-2 space-y-1">
          @for (cat of categories(); track cat.id) {
            @let catColor = getCategoryColor(cat);
            @let isSelected = studio.activeCategoryId() === cat.id;
            <button
              type="button"
              (click)="selectCategory(cat)"
              [attr.aria-pressed]="isSelected"
              [style.border-left-color]="styleSpec().id === 'pxt' ? catColor : null"
              [class]="
                styleSpec().id === 'pxt'
                  ? 'w-full flex items-center gap-2 px-2.5 py-2 rounded-r-md border-l-4 text-left text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ' +
                    (isSelected ? 'bg-slate-700 text-white' : 'text-slate-200 hover:bg-slate-800')
                  : styleSpec().id === 'blockly'
                    ? 'w-full flex items-center gap-2 px-2 py-2 rounded-sm text-left text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
                      (isSelected ? 'bg-slate-300/80 text-slate-900 font-bold' : 'text-slate-700 hover:bg-slate-200/70')
                    : 'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
                      (isSelected ? 'bg-[var(--m-tint-strong)] text-[var(--m-ink)]' : 'text-[var(--m-muted)] hover:bg-[var(--m-tint)]')
              "
            >
              @if (styleSpec().id === 'pxt') {
                <span
                  class="w-2 h-2 rounded-xs shrink-0"
                  [style.background-color]="catColor"
                  aria-hidden="true"
                ></span>
              } @else if (styleSpec().id === 'blockly') {
                <span
                  class="w-2.5 h-4 rounded-xs shrink-0 border border-black/15"
                  [style.background-color]="catColor"
                  aria-hidden="true"
                ></span>
              } @else {
                <span
                  class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                  [style.background-color]="catColor"
                  aria-hidden="true"
                ></span>
              }
              <span class="truncate">{{ cat.name }}</span>
            </button>
          }
        </div>

        <div
          [class]="
            'p-2 border-t ' +
            (styleSpec().id === 'pxt'
              ? 'border-slate-700 bg-slate-800/80'
              : styleSpec().id === 'blockly'
                ? 'border-slate-300 bg-slate-200/70'
                : 'border-[var(--m-border)] bg-[var(--m-tint)]')
          "
        >
          <button
            type="button"
            (click)="studio.extensionsModalOpen.set(true)"
            class="w-full flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-lg bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span class="material-icons text-[16px]" aria-hidden="true">extension</span>
            <span>Add Extension</span>
          </button>
        </div>
      </nav>

      <!-- Blockly Workspace Canvas + Toolbar -->
      <div class="flex-1 flex flex-col min-w-0 relative">
        <!-- Quick Builders & Workspace Controls -->
        <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[var(--m-soft)] border-b border-[var(--m-border)]">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="openCreator('variable')"
              class="px-2.5 py-1 text-xs font-semibold rounded-md bg-white border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] transition-colors cursor-pointer whitespace-nowrap"
            >
              + Make Variable
            </button>
            <button
              type="button"
              (click)="openCreator('list')"
              class="px-2.5 py-1 text-xs font-semibold rounded-md bg-white border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] transition-colors cursor-pointer whitespace-nowrap"
            >
              + Make List
            </button>
            <button
              type="button"
              (click)="openCreator('block')"
              class="px-2.5 py-1 text-xs font-semibold rounded-md bg-white border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] transition-colors cursor-pointer whitespace-nowrap"
            >
              + Make a Block
            </button>
          </div>

          <div class="flex items-center gap-1">
            <button
              type="button"
              (click)="undo()"
              aria-label="Undo block edit"
              class="p-1.5 rounded-md text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)] transition-colors cursor-pointer"
            >
              <span class="material-icons text-[18px]" aria-hidden="true">undo</span>
            </button>
            <button
              type="button"
              (click)="redo()"
              aria-label="Redo block edit"
              class="p-1.5 rounded-md text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)] transition-colors cursor-pointer"
            >
              <span class="material-icons text-[18px]" aria-hidden="true">redo</span>
            </button>
            <button
              type="button"
              (click)="zoomIn()"
              aria-label="Zoom in blocks"
              class="p-1.5 rounded-md text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)] transition-colors cursor-pointer"
            >
              <span class="material-icons text-[18px]" aria-hidden="true">zoom_in</span>
            </button>
            <button
              type="button"
              (click)="zoomOut()"
              aria-label="Zoom out blocks"
              class="p-1.5 rounded-md text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)] transition-colors cursor-pointer"
            >
              <span class="material-icons text-[18px]" aria-hidden="true">zoom_out</span>
            </button>
            <button
              type="button"
              (click)="cleanUp()"
              aria-label="Tidy up blocks"
              class="p-1.5 rounded-md text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)] transition-colors cursor-pointer"
            >
              <span class="material-icons text-[18px]" aria-hidden="true">auto_fix_high</span>
            </button>

            <div class="h-4 w-px bg-[var(--m-border-strong)] mx-0.5"></div>

            <!-- Workspace Layout Selector (Standard / Large / Largest) -->
            <div class="flex items-center gap-0.5 bg-[var(--m-tint)] p-0.5 rounded-md border border-[var(--m-border-strong)]" title="Editor Space / Layout Size">
              <button
                type="button"
                data-testid="blockly-layout-standard"
                (click)="studio.setWorkspaceLayout('standard')"
                [title]="'Standard Split View'"
                [class]="
                  'p-1 rounded text-xs cursor-pointer ' +
                  (studio.workspaceLayout() === 'standard'
                    ? 'bg-white text-[var(--m-primary-hover)] shadow-xs font-bold'
                    : 'text-[var(--m-muted)] hover:bg-white/60')
                "
              >
                <span class="material-icons text-[15px]" aria-hidden="true">view_column</span>
              </button>
              <button
                type="button"
                data-testid="blockly-layout-large"
                (click)="studio.setWorkspaceLayout('large')"
                [title]="'Large Code Workspace (Small Stage)'"
                [class]="
                  'p-1 rounded text-xs cursor-pointer ' +
                  (studio.workspaceLayout() === 'large'
                    ? 'bg-white text-[var(--m-primary-hover)] shadow-xs font-bold'
                    : 'text-[var(--m-muted)] hover:bg-white/60')
                "
              >
                <span class="material-icons text-[15px]" aria-hidden="true">view_sidebar</span>
              </button>
              <button
                type="button"
                data-testid="blockly-layout-largest"
                (click)="studio.setWorkspaceLayout('largest')"
                [title]="'Largest Code Workspace (Full Width)'"
                [class]="
                  'p-1 rounded text-xs cursor-pointer ' +
                  (studio.workspaceLayout() === 'largest'
                    ? 'bg-white text-[var(--m-primary-hover)] shadow-xs font-bold'
                    : 'text-[var(--m-muted)] hover:bg-white/60')
                "
              >
                <span class="material-icons text-[15px]" aria-hidden="true">fullscreen</span>
              </button>
            </div>

            <!-- Prominent Button to Make Code Workspace Largest / Restore View -->
            <button
              type="button"
              data-testid="toggle-largest-code-btn"
              (click)="studio.toggleMaximizeCode()"
              [title]="studio.workspaceLayout() === 'largest' ? 'Restore Standard Split' : 'Make Code Workspace Largest (Full Width)'"
              [class]="
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap ' +
                (studio.workspaceLayout() === 'largest'
                  ? 'bg-[var(--m-primary)] text-white shadow-xs'
                  : 'bg-white border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)]')
              "
            >
              <span class="material-icons text-[16px]" aria-hidden="true">
                {{ studio.workspaceLayout() === 'largest' ? 'close_fullscreen' : 'fit_screen' }}
              </span>
              <span>{{ studio.workspaceLayout() === 'largest' ? 'Restore View' : 'Maximize Code' }}</span>
            </button>
          </div>
        </div>

        <!-- Blockly Injection Target -->
        <div
          #blocklyHost
          data-testid="blockly-workspace"
          [attr.data-blockly-style]="styleSpec().id"
          [attr.data-blockly-renderer]="styleSpec().renderer"
          class="flex-1 w-full h-full min-h-[460px]"
          [style.background-color]="styleSpec().workspaceBg"
        ></div>

        <!-- Inline Creator Dialog (Variable / List / My Block) -->
        @if (creatorMode()) {
          <div
            role="dialog"
            aria-modal="true"
            class="absolute inset-0 bg-black/35 flex items-center justify-center p-4 z-30"
          >
            <form
              (ngSubmit)="submitCreator()"
              class="w-full max-w-sm bg-white rounded-xl border border-[var(--m-border-strong)] shadow-lg p-5 space-y-4"
            >
              <h3 class="font-display font-bold text-base text-[#0F294D]">
                @if (creatorMode() === 'variable') {
                  New Variable
                } @else if (creatorMode() === 'list') {
                  New List
                } @else {
                  Make a Custom Block
                }
              </h3>

              <div class="space-y-1.5">
                <label class="block text-xs font-semibold text-[#33517A]" for="creator-name-input">
                  Name
                </label>
                <input
                  id="creator-name-input"
                  type="text"
                  [(ngModel)]="creatorName"
                  name="creatorName"
                  required
                  placeholder="Enter name..."
                  class="w-full px-3 py-2 text-sm rounded-lg border border-[#BFDBFE] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              @if (creatorMode() === 'block') {
                <div class="space-y-1.5">
                  <label class="block text-xs font-semibold text-[#33517A]" for="creator-arg-input">
                    Input Parameter Name
                  </label>
                  <input
                    id="creator-arg-input"
                    type="text"
                    [(ngModel)]="creatorArg"
                    name="creatorArg"
                    placeholder="power"
                    class="w-full px-3 py-2 text-sm rounded-lg border border-[#BFDBFE] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              }

              <div class="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  (click)="creatorMode.set(null)"
                  class="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#D6E4FF] text-[#33517A] hover:bg-[#EFF6FF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="px-4 py-2 text-xs font-bold rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        }
      </div>
    </div>
  `,
})
export class BlocklyEditorComponent implements OnDestroy {
  @ViewChild('blocklyHost') blocklyHost?: ElementRef<HTMLDivElement>;

  readonly studio = inject(StudioService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly categories = computed(() => getVisibleCategories(this.studio.activeExtensions()));
  readonly activeStyleId = computed<BlocklyStyleId>(() => this.studio.addons().blocklyStyle ?? 'scratch');
  readonly styleSpec = computed<BlocklyStyleSpec>(() => getBlocklyStyleSpec(this.activeStyleId()));
  readonly flyoutMeta = computed(() => {
    const p = this.studio.project();
    return {
      catId: this.studio.activeCategoryId(),
      cats: this.categories(),
      varNames: p.variables.map((v) => v.name),
      listNames: p.lists.map((l) => l.name),
      procNames: p.customProcedures.map((c) => c.name),
    };
  });
  readonly creatorMode = signal<'variable' | 'list' | 'block' | null>(null);
  creatorName = '';
  creatorArg = 'power';

  private Blockly: typeof BlocklyTypes | null = null;
  private workspace: BlocklyTypes.WorkspaceSvg | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private isApplyingRemoteLoad = false;
  private lastInsertedSeq = 0;
  private lastLoadedToken = -1;
  private lastLoadedTargetId = '';
  private lastFlyoutKey = '';
  private injectedStyleId: BlocklyStyleId | null = null;

  constructor() {
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.initBlockly();
      }
    });

    // Re-inject Blockly workspace cleanly whenever Blockly style (Scratch / PXT / Normal Blockly) switches
    effect(() => {
      const styleId = this.activeStyleId();
      if (this.Blockly && this.injectedStyleId && styleId !== this.injectedStyleId) {
        this.injectWorkspaceWithStyle(this.Blockly, styleId);
      }
    });

    // Reload workspace ONLY when selected sprite or project sync token changes (not on block edits)
    effect(() => {
      const token = this.studio.workspaceSyncToken();
      const targetId = this.studio.selectedTargetId();
      if (token > 0 && this.workspace && this.Blockly) {
        if (token !== this.lastLoadedToken || targetId !== this.lastLoadedTargetId) {
          this.lastLoadedToken = token;
          this.lastLoadedTargetId = targetId;
          const target = untracked(() => this.studio.selectedTarget());
          if (target) {
            this.loadTargetIntoWorkspace(target.workspaceJson);
          }
        }
      }
    });

    // Update flyout ONLY when category, extensions, or var/list/proc definitions change
    effect(() => {
      const meta = this.flyoutMeta();
      if (this.workspace && this.Blockly) {
        const cat = meta.cats.find((c) => c.id === meta.catId) ?? meta.cats[0];
        if (cat) {
          const key = `${this.injectedStyleId ?? 'scratch'}::${cat.id}::${meta.varNames.join(',')}::${meta.listNames.join(',')}::${meta.procNames.join(',')}`;
          if (key !== this.lastFlyoutKey) {
            this.lastFlyoutKey = key;
            this.showCategoryFlyout(cat, meta.varNames, meta.listNames, meta.procNames);
          }
        }
      }
    });

    // Handle programmatic block insertions (e.g. Custom API / My Blocks)
    effect(() => {
      const req = this.studio.pendingBlockInsert();
      if (req && req.seq !== this.lastInsertedSeq && this.workspace && this.Blockly) {
        this.lastInsertedSeq = req.seq;
        this.insertBlockProgrammatically(req.type, req.fields);
      }
    });
  }

  getCategoryColor(cat: CategoryMeta): string {
    return this.styleSpec().categoryColors[cat.id] ?? cat.color;
  }

  private async initBlockly(): Promise<void> {
    if (!this.blocklyHost || !isPlatformBrowser(this.platformId)) return;
    try {
      const win = window as Window & {Blockly?: typeof BlocklyTypes};
      if (!win.Blockly) {
        await loadBrowserScript('/vendor/blockly/blockly.min.js', () => Boolean(win.Blockly));
      }
      const BlocklyModule = win.Blockly;
      if (!BlocklyModule) {
        throw new Error('Blockly failed to initialize on window');
      }
      this.Blockly = BlocklyModule;

      if (!globalBlocksRegistered) {
        globalBlocksRegistered = true;
        const missingDefs = getAllBlockDefinitions().filter(
          (def) => !BlocklyModule.Blocks[String(def['type'] || '')],
        );
        if (missingDefs.length > 0) {
          BlocklyModule.common.defineBlocksWithJsonArray(missingDefs);
        }
      }

      this.injectWorkspaceWithStyle(BlocklyModule, untracked(() => this.activeStyleId()));

      this.resizeObserver = new ResizeObserver(() => {
        if (this.workspace && this.Blockly) {
          this.Blockly.svgResize(this.workspace);
        }
      });
      this.resizeObserver.observe(this.blocklyHost.nativeElement);
    } catch (err) {
      console.error('Failed to initialize Blockly editor:', err);
    }
  }

  private injectWorkspaceWithStyle(BlocklyModule: typeof BlocklyTypes, styleId: BlocklyStyleId): void {
    if (!this.blocklyHost) return;
    const spec = getBlocklyStyleSpec(styleId);
    this.injectedStyleId = styleId;

    if (this.workspace) {
      this.workspace.dispose();
      this.workspace = null;
    }

    let theme = globalBlocklyThemes.get(spec.themeName);
    if (!theme) {
      theme = BlocklyModule.Theme.defineTheme(spec.themeName, spec.themeConfig);
      globalBlocklyThemes.set(spec.themeName, theme);
    }

    const cats = untracked(() => this.categories());
    const activeCatId = untracked(() => this.studio.activeCategoryId());
    const initialCat = cats.find((c) => c.id === activeCatId) ?? cats[0];
    const proj = untracked(() => this.studio.project());
    const varNames = proj.variables.map((v) => v.name);
    const listNames = proj.lists.map((l) => l.name);
    const procNames = proj.customProcedures.map((p) => p.name);
    const initialFlyout = buildFlyoutContents(initialCat, varNames, listNames, procNames);
    this.lastFlyoutKey = `${styleId}::${initialCat.id}::${varNames.join(',')}::${listNames.join(',')}::${procNames.join(',')}`;

    this.workspace = BlocklyModule.inject(this.blocklyHost.nativeElement, {
      media: '/vendor/blockly/media/',
      renderer: spec.renderer,
      theme,
      toolbox: {
        kind: 'flyoutToolbox',
        contents: initialFlyout as unknown as BlocklyTypes.utils.toolbox.ToolboxItemInfo[],
      },
      zoom: {
        controls: false,
        wheel: true,
        startScale: styleId === 'blockly' ? 0.84 : 0.78,
        maxScale: 1.5,
        minScale: 0.45,
        scaleSpeed: 1.12,
      },
      grid: spec.grid,
      trashcan: true,
      move: {
        scrollbars: {
          horizontal: true,
          vertical: true,
        },
        drag: true,
        wheel: true,
      },
    });

    this.workspace.addChangeListener((ev: BlocklyTypes.Events.Abstract) => {
      if (this.isApplyingRemoteLoad || ev.isUiEvent) return;
      if (this.workspace?.isDragging()) return;
      if (ev.type === BlocklyModule.Events.BLOCK_DRAG) return;
      const target = untracked(() => this.studio.selectedTarget());
      if (!target || !this.workspace || !this.Blockly) return;
      const serialized = this.Blockly.serialization.workspaces.save(this.workspace);
      this.studio.updateTargetWorkspace(target.id, serialized);
    });

    const target = untracked(() => this.studio.selectedTarget());
    this.lastLoadedToken = untracked(() => this.studio.workspaceSyncToken());
    this.lastLoadedTargetId = untracked(() => this.studio.selectedTargetId());
    if (target) {
      this.loadTargetIntoWorkspace(target.workspaceJson);
    }
  }

  private loadTargetIntoWorkspace(workspaceJson: Record<string, unknown>): void {
    if (!this.workspace || !this.Blockly) return;
    this.isApplyingRemoteLoad = true;
    try {
      this.workspace.clear();
      if (workspaceJson && Object.keys(workspaceJson).length > 0) {
        this.Blockly.serialization.workspaces.load(workspaceJson, this.workspace);
      }
    } catch {
      // Ignore malformed blocks gracefully
    } finally {
      this.isApplyingRemoteLoad = false;
    }
  }

  private showCategoryFlyout(
    cat: CategoryMeta,
    varNames: string[],
    listNames: string[],
    procNames: string[],
  ): void {
    if (!this.workspace) return;
    const contents = buildFlyoutContents(cat, varNames, listNames, procNames);
    const flyout = this.workspace.getFlyout();
    if (flyout) {
      flyout.show(contents as unknown as BlocklyTypes.utils.toolbox.FlyoutDefinition);
    }
  }

  private insertBlockProgrammatically(type: string, fields?: Record<string, unknown>): void {
    if (!this.workspace) return;
    const block = this.workspace.newBlock(type);
    if (fields) {
      for (const [k, v] of Object.entries(fields)) {
        block.setFieldValue(String(v), k);
      }
    }
    block.initSvg();
    block.render();
    block.moveBy(40 + Math.round(Math.random() * 60), 40 + Math.round(Math.random() * 60));
  }

  selectCategory(cat: CategoryMeta): void {
    this.studio.activeCategoryId.set(cat.id);
  }

  openCreator(mode: 'variable' | 'list' | 'block'): void {
    this.creatorName = '';
    this.creatorArg = 'power';
    this.creatorMode.set(mode);
  }

  submitCreator(): void {
    const mode = this.creatorMode();
    if (!this.creatorName.trim()) return;
    if (mode === 'variable') {
      this.studio.addVariable(this.creatorName, 0);
      this.studio.activeCategoryId.set('variables');
    } else if (mode === 'list') {
      this.studio.addList(this.creatorName);
      this.studio.activeCategoryId.set('lists');
    } else if (mode === 'block') {
      this.studio.addCustomProcedure(this.creatorName, this.creatorArg);
      this.studio.activeCategoryId.set('my_blocks');
    }
    this.creatorMode.set(null);
  }

  undo(): void {
    this.workspace?.undo(false);
  }

  redo(): void {
    this.workspace?.undo(true);
  }

  zoomIn(): void {
    this.workspace?.zoomCenter(1);
  }

  zoomOut(): void {
    this.workspace?.zoomCenter(-1);
  }

  cleanUp(): void {
    this.workspace?.cleanUp();
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.workspace?.dispose();
  }
}
