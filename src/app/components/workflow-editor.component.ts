import {isPlatformBrowser} from '@angular/common';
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
import {MatIconModule} from '@angular/material/icon';
import {ClassicPreset, GetSchemes, NodeEditor} from 'rete';
import {Area2D, AreaExtensions, AreaPlugin, RenderSignal} from 'rete-area-plugin';
import {Connection as ReteConnectionSignal, ConnectionPlugin, Presets as ConnectionPresets, Side} from 'rete-connection-plugin';
import {
  BlockJsonNode,
  MahigoWorkflowGraph,
  WORKFLOW_NODE_TEMPLATES,
  WorkflowEdgeData,
  WorkflowNodeCategory,
  WorkflowNodeData,
  WorkflowNodeTemplate,
  getWorkflowTemplateByKind,
  workflowGraphToWorkspace,
  workspaceToWorkflowGraph,
} from '../engine/code-workflow-bridge';
import {loadBrowserScript} from '../engine/dynamic-loader';
import {WorkflowEngineId} from '../engine/types';
import {StudioService} from '../services/studio.service';

interface WorkflowPaletteGroup {
  id: WorkflowNodeCategory;
  label: string;
  items: WorkflowNodeTemplate[];
}

interface LgWidget {
  value: unknown;
}

interface LgSlot {
  name: string;
  type: string;
}

interface LgLink {
  id: number;
  origin_id: number;
  origin_slot: number;
  target_id: number;
  target_slot: number;
}

interface LgNodeProperties extends Record<string, unknown> {
  _wfId?: string;
  _rawBlock?: BlockJsonNode;
}

interface LgNodeInstance {
  id: number;
  type?: string;
  title: string;
  pos: [number, number];
  size: [number, number];
  color?: string;
  bgcolor?: string;
  boxcolor?: string;
  properties: LgNodeProperties;
  inputs?: LgSlot[];
  outputs?: LgSlot[];
  widgets?: LgWidget[];
  addInput: (name: string, type: string) => void;
  addOutput: (name: string, type: string) => void;
  addWidget: (
    type: string,
    name: string,
    value: unknown,
    callback: ((v: never) => void) | ((v: string) => void) | ((v: number) => void),
    options?: Record<string, unknown>,
  ) => LgWidget;
  computeSize: (minSize: [number, number]) => [number, number];
  connect: (slot: number, targetNode: LgNodeInstance, targetSlot: number) => LgLink | null;
}

interface LgNodeConstructor {
  (this: LgNodeInstance): void;
  title?: string;
}

interface LgStatic {
  registerNodeType: (type: string, ctor: LgNodeConstructor) => void;
  createNode: (type: string) => LgNodeInstance | null;
}

interface LgGraphInstance {
  _nodes?: LgNodeInstance[];
  links?: Record<string, LgLink>;
  add: (node: LgNodeInstance) => void;
  clear: () => void;
  stop: () => void;
  getNodeById: (id: number) => LgNodeInstance | null;
}

interface LgCanvasInstance {
  background_image: string;
  clear_background_color: string;
  render_canvas_border: boolean;
  allow_searchbox: boolean;
  allow_dragcanvas: boolean;
  default_link_color: string;
  highquality_render: boolean;
  ds: {reset: () => void};
  resize: (width: number, height: number) => void;
  draw: (forceCanvas?: boolean, forceBg?: boolean) => void;
}

interface LgNamespace {
  LiteGraph: LgStatic;
  LGraph: new () => LgGraphInstance;
  LGraphCanvas: new (canvas: HTMLCanvasElement, graph: LgGraphInstance) => LgCanvasInstance;
}

type ReteNode = ClassicPreset.Node;
type ReteConnection = ClassicPreset.Connection<ReteNode, ReteNode>;
type ReteSchemes = GetSchemes<ReteNode, ReteConnection>;
type ReteSocketRenderSignal = RenderSignal<'socket', {nodeId: string; side: Side; key: string}>;
type ReteAreaExtra = ReteSocketRenderSignal | ReteConnectionSignal;

@Component({
  selector: 'app-workflow-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      [class]="
        'flex h-full bg-[var(--m-surface)] rounded-xl border border-[var(--m-border)] overflow-hidden transition-all ' +
        (studio.workspaceLayout() === 'largest' ? 'min-h-[calc(100vh-175px)] shadow-md' : 'min-h-[500px] lg:min-h-[560px]')
      "
    >
      <!-- Left Node Palette -->
      <aside class="w-[186px] shrink-0 bg-[var(--m-soft)] border-r border-[var(--m-border)] flex flex-col overflow-hidden">
        <div class="px-3 py-2.5 border-b border-[var(--m-border)] bg-[var(--m-tint)]">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-[var(--m-ink)]">
            Workflow Nodes
          </div>
          <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
            Click to add into {{ activeEngine() === 'litegraph' ? 'LiteGraph.js' : 'Rete.js' }}
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-2 space-y-3">
          @for (group of paletteGroups; track group.id) {
            <div>
              <div class="px-1.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--m-muted)]">
                {{ group.label }}
              </div>
              <div class="space-y-1">
                @for (tpl of group.items; track tpl.kind) {
                  <button
                    type="button"
                    (click)="addNodeFromPalette(tpl)"
                    [attr.data-testid]="'wf-add-' + tpl.kind"
                    class="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white hover:bg-[var(--m-tint)] border border-[var(--m-border)] text-left text-[11px] font-semibold text-[var(--m-ink)] transition-colors cursor-pointer"
                  >
                    <span
                      class="w-2.5 h-2.5 rounded-full shrink-0"
                      [style.background-color]="tpl.color"
                      aria-hidden="true"
                    ></span>
                    <span class="truncate flex-1">{{ tpl.title }}</span>
                    <span class="text-[11px] font-bold text-[var(--m-primary)]">+</span>
                  </button>
                }
              </div>
            </div>
          }
        </div>
      </aside>

      <!-- Main Graph Canvas Area -->
      <div class="flex-1 flex flex-col min-w-0 bg-slate-950 text-white relative">
        <!-- Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800">
          <div class="flex flex-wrap items-center gap-2">
            <span
              data-testid="workflow-active-engine"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-300 text-xs font-bold"
            >
              <mat-icon class="text-[15px] !w-4 !h-4 leading-none">hub</mat-icon>
              <span>{{ activeEngine() === 'litegraph' ? 'LiteGraph.js Canvas' : 'Rete.js Node Graph' }}</span>
            </span>

            <span class="text-[11px] text-slate-400 font-medium">
              {{ nodeCount() }} nodes · {{ edgeCount() }} links
            </span>

            <button
              type="button"
              data-testid="workflow-open-settings-btn"
              (click)="studio.addonsModalOpen.set(true)"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
              title="Switch between LiteGraph.js and Rete.js in Settings"
            >
              <mat-icon class="text-[14px] !w-3.5 !h-3.5 leading-none">tune</mat-icon>
              <span>Workflow API Switch (Settings)</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              (click)="syncFromSelectedTarget()"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
              title="Reload nodes from Blocks"
            >
              <mat-icon class="text-[14px] !w-3.5 !h-3.5 leading-none">refresh</mat-icon>
              <span>Sync from Blocks</span>
            </button>

            <button
              type="button"
              (click)="fitGraphView()"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
              title="Reset zoom and center graph"
            >
              <mat-icon class="text-[14px] !w-3.5 !h-3.5 leading-none">center_focus_strong</mat-icon>
              <span>Fit</span>
            </button>

            <button
              type="button"
              data-testid="workflow-run-btn"
              (click)="applyAndRunBlueFlag()"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              title="Compile Workflow to VM and trigger When Blue Flag Clicked"
            >
              <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" aria-hidden="true">
                <path d="M5 3v18" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" />
                <path d="M6 4l13 3.8-13 4.7z" fill="#93C5FD" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round" />
              </svg>
              <span>Apply &amp; Run Blue Flag</span>
            </button>
          </div>
        </div>

        <!-- Engine Host Surface -->
        <div #graphStageHost class="relative flex-1 min-h-[430px] overflow-hidden select-none">
          @if (activeEngine() === 'litegraph') {
            <canvas
              #litegraphCanvas
              data-testid="litegraph-canvas"
              class="lgraphcanvas block w-full h-full"
            ></canvas>
          } @else {
            <div
              #reteContainer
              data-testid="rete-canvas"
              class="w-full h-full relative overflow-hidden"
              style="background-image: radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px); background-size: 22px 22px;"
            ></div>
          }

          @if (statusMsg(); as msg) {
            <div class="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/90 border border-slate-700 text-[11px] text-blue-300 font-medium">
              {{ msg }}
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class WorkflowEditorComponent implements OnDestroy {
  readonly studio = inject(StudioService);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('graphStageHost') graphStageHost?: ElementRef<HTMLDivElement>;
  @ViewChild('litegraphCanvas') litegraphCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('reteContainer') reteContainerRef?: ElementRef<HTMLDivElement>;

  readonly activeEngine = computed<WorkflowEngineId>(() => this.studio.addons().workflowEngine ?? 'litegraph');
  readonly nodeCount = signal<number>(0);
  readonly edgeCount = signal<number>(0);
  readonly statusMsg = signal<string | null>(null);

  readonly paletteGroups: WorkflowPaletteGroup[] = [
    {
      id: 'event',
      label: 'Events (Blue Flag)',
      items: WORKFLOW_NODE_TEMPLATES.filter((t) => t.category === 'event'),
    },
    {
      id: 'control',
      label: 'Control & Logic',
      items: WORKFLOW_NODE_TEMPLATES.filter((t) => t.category === 'control'),
    },
    {
      id: 'motion',
      label: 'Motion',
      items: WORKFLOW_NODE_TEMPLATES.filter((t) => t.category === 'motion'),
    },
    {
      id: 'looks',
      label: 'Looks',
      items: WORKFLOW_NODE_TEMPLATES.filter((t) => t.category === 'looks'),
    },
    {
      id: 'data',
      label: 'Variables',
      items: WORKFLOW_NODE_TEMPLATES.filter((t) => t.category === 'data'),
    },
    {
      id: 'fx',
      label: 'Sound / 3D / FX',
      items: WORKFLOW_NODE_TEMPLATES.filter((t) => t.category === 'fx'),
    },
  ];

  private viewReady = false;
  private resizeObserver: ResizeObserver | null = null;
  private suppressProjectSync = false;
  private lastLoadedTargetKey = '';

  private lgLib: LgNamespace | null = null;
  private lgGraph: LgGraphInstance | null = null;
  private lgCanvas: LgCanvasInstance | null = null;
  private lgRegistered = false;

  private reteEditor: NodeEditor<ReteSchemes> | null = null;
  private reteArea: AreaPlugin<ReteSchemes, ReteAreaExtra> | null = null;
  private reteSockets = new Map<string, HTMLElement>();
  private reteSocketPayload: ClassicPreset.Socket | null = null;
  private reteNodeDataMap = new Map<string, WorkflowNodeData>();

  private currentGraph: MahigoWorkflowGraph = {nodes: [], edges: []};

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.viewReady = true;
      this.setupResizeObserver();
      void this.mountEngine(this.activeEngine(), true);
    });

    effect(() => {
      const target = this.studio.selectedTarget();
      const syncToken = this.studio.workspaceSyncToken();
      const targetKey = `${target?.id ?? 'none'}:${syncToken}`;
      if (!this.viewReady || !target) return;
      if (this.suppressProjectSync) {
        this.suppressProjectSync = false;
        this.lastLoadedTargetKey = targetKey;
        return;
      }
      if (targetKey !== this.lastLoadedTargetKey) {
        this.lastLoadedTargetKey = targetKey;
        this.currentGraph = workspaceToWorkflowGraph(target.workspaceJson);
        untracked(() => {
          void this.populateActiveEngine(this.currentGraph);
        });
      }
    });

    effect(() => {
      const eng = this.activeEngine();
      if (!this.viewReady) return;
      untracked(() => {
        void this.mountEngine(eng, false);
      });
    });

    effect(() => {
      this.studio.workspaceLayout();
      if (!this.viewReady) return;
      setTimeout(() => this.resizeCanvas(), 60);
    });
  }

  private setupResizeObserver(): void {
    const host = this.graphStageHost?.nativeElement;
    if (!host || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
    this.resizeObserver.observe(host);
  }

  private resizeCanvas(): void {
    const host = this.graphStageHost?.nativeElement;
    if (!host) return;
    if (this.activeEngine() === 'litegraph' && this.litegraphCanvasRef?.nativeElement && this.lgCanvas) {
      const canvasEl = this.litegraphCanvasRef.nativeElement;
      const w = Math.max(320, host.clientWidth);
      const h = Math.max(320, host.clientHeight);
      canvasEl.width = w;
      canvasEl.height = h;
      this.lgCanvas.resize(w, h);
      this.lgCanvas.draw(true, true);
    }
  }

  private teardownEngines(): void {
    if (this.lgGraph) {
      try {
        this.lgGraph.stop();
      } catch {
        // ignore
      }
      this.lgGraph = null;
      this.lgCanvas = null;
    }
    if (this.reteArea) {
      try {
        this.reteArea.destroy();
      } catch {
        // ignore
      }
      this.reteArea = null;
      this.reteEditor = null;
      this.reteSockets.clear();
      this.reteNodeDataMap.clear();
    }
  }

  private async mountEngine(engine: WorkflowEngineId, loadFromTarget: boolean): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    if (loadFromTarget || this.currentGraph.nodes.length === 0) {
      const target = this.studio.selectedTarget();
      this.currentGraph = workspaceToWorkflowGraph(target?.workspaceJson);
      this.lastLoadedTargetKey = `${target?.id ?? 'none'}:${this.studio.workspaceSyncToken()}`;
    }

    this.teardownEngines();
    await new Promise((r) => setTimeout(r, 20));

    if (engine === 'litegraph') {
      try {
        await this.initLiteGraph(this.currentGraph);
      } catch (err) {
        console.warn('LiteGraph dynamic load failed, falling back to Rete:', err);
        try {
          await this.initRete(this.currentGraph);
          this.statusMsg.set('LiteGraph loading paused; switched to Rete.js v2.');
        } catch {
          this.statusMsg.set('Workflow engine loading error. Please reload.');
        }
      }
    } else {
      try {
        await this.initRete(this.currentGraph);
      } catch (err) {
        console.warn('Rete dynamic load failed, falling back to LiteGraph:', err);
        try {
          await this.initLiteGraph(this.currentGraph);
          this.statusMsg.set('Rete.js loading paused; switched to LiteGraph.');
        } catch {
          this.statusMsg.set('Workflow engine loading error. Please reload.');
        }
      }
    }
  }

  private async initLiteGraph(graphData: MahigoWorkflowGraph): Promise<void> {
    const canvasEl = this.litegraphCanvasRef?.nativeElement;
    const host = this.graphStageHost?.nativeElement;
    if (!canvasEl || !host || !isPlatformBrowser(this.platformId)) return;

    const win = window as unknown as Window & Partial<LgNamespace>;
    const hasLgGlobals = () => {
      const ns = win.LiteGraph as unknown as (LgStatic & Partial<LgNamespace>) | undefined;
      return Boolean(ns && (win.LGraph || ns.LGraph) && (win.LGraphCanvas || ns.LGraphCanvas));
    };
    if (!hasLgGlobals()) {
      await loadBrowserScript('/vendor/litegraph/litegraph.min.js', hasLgGlobals);
    }
    const liteGraphStatic = win.LiteGraph as unknown as (LgStatic & Partial<LgNamespace>) | undefined;
    const LGraphCtor = win.LGraph ?? liteGraphStatic?.LGraph;
    const LGraphCanvasCtor = win.LGraphCanvas ?? liteGraphStatic?.LGraphCanvas;
    if (!liteGraphStatic || !LGraphCtor || !LGraphCanvasCtor) {
      throw new Error('LiteGraph failed to register on window');
    }
    const LG: LgNamespace = {
      LiteGraph: liteGraphStatic,
      LGraph: LGraphCtor,
      LGraphCanvas: LGraphCanvasCtor,
    };
    this.lgLib = LG;

    if (!this.lgRegistered) {
      this.registerLiteGraphNodeTypes(LG.LiteGraph);
      this.lgRegistered = true;
    }

    const graph = new LG.LGraph();
    canvasEl.width = Math.max(360, host.clientWidth);
    canvasEl.height = Math.max(340, host.clientHeight);

    const canvas = new LG.LGraphCanvas(canvasEl, graph);
    canvas.background_image = '';
    canvas.clear_background_color = '#0B1220';
    canvas.render_canvas_border = false;
    canvas.allow_searchbox = true;
    canvas.allow_dragcanvas = true;
    canvas.default_link_color = '#38BDF8';
    canvas.highquality_render = true;

    this.lgGraph = graph;
    this.lgCanvas = canvas;

    this.populateLiteGraph(graphData);
    canvas.draw(true, true);
    this.statusMsg.set('LiteGraph.js ready — drag nodes or wire ports, then Apply & Run Blue Flag.');
  }

  private registerLiteGraphNodeTypes(LiteGraph: LgStatic): void {
    const createCtor = (tpl: WorkflowNodeTemplate): LgNodeConstructor => {
      function MahigoLgNode(this: LgNodeInstance) {
        this.properties = {...tpl.defaults};
        this.color = tpl.color;
        this.bgcolor = '#1E293B';
        this.boxcolor = '#93C5FD';

        if (tpl.hasFlowIn) {
          this.addInput('in', 'mahigo_flow');
        }
        if (tpl.hasBodyOut) {
          this.addOutput('body', 'mahigo_flow');
        }
        if (tpl.hasElseOut) {
          this.addOutput('else', 'mahigo_flow');
        }
        if (tpl.hasFlowOut) {
          this.addOutput('out', 'mahigo_flow');
        }

        for (const p of tpl.params) {
          if (p.type === 'number') {
            this.addWidget(
              'number',
              p.label,
              Number(this.properties[p.key] ?? 0),
              (val: number) => {
                this.properties[p.key] = Number(val);
              },
              {step: 1, precision: 2},
            );
          } else if (p.type === 'select' && p.options?.length) {
            this.addWidget(
              'combo',
              p.label,
              String(this.properties[p.key] ?? p.options[0].value),
              (val: string) => {
                this.properties[p.key] = val;
              },
              {values: p.options.map((o) => o.value)},
            );
          } else {
            this.addWidget('text', p.label, String(this.properties[p.key] ?? ''), (val: string) => {
              this.properties[p.key] = String(val);
            });
          }
        }

        const computed = this.computeSize([215, Math.max(76, 48 + tpl.params.length * 26)]);
        const minTitleWidth = Math.max(215, tpl.title.length * 8.5 + 36);
        this.size = [Math.max(computed[0], minTitleWidth), Math.max(computed[1], 76)];
      }
      MahigoLgNode.title = tpl.title;
      return MahigoLgNode;
    };

    for (const tpl of WORKFLOW_NODE_TEMPLATES) {
      LiteGraph.registerNodeType(tpl.kind, createCtor(tpl));
    }

    function RawBlockLgNode(this: LgNodeInstance) {
      this.properties = {blockType: 'block'};
      this.color = '#334155';
      this.bgcolor = '#1E293B';
      this.addInput('in', 'mahigo_flow');
      this.addOutput('out', 'mahigo_flow');
      this.size = [215, 62];
    }
    RawBlockLgNode.title = 'Custom Block';
    LiteGraph.registerNodeType('mahigo/raw_block', RawBlockLgNode);
  }

  private populateLiteGraph(graphData: MahigoWorkflowGraph): void {
    if (!this.lgGraph || !this.lgLib) return;
    this.lgGraph.clear();

    const idToLgNode = new Map<string, LgNodeInstance>();
    for (const n of graphData.nodes) {
      const lgNode =
        this.lgLib.LiteGraph.createNode(n.kind) ?? this.lgLib.LiteGraph.createNode('mahigo/raw_block');
      if (!lgNode) continue;
      lgNode.title = n.title;
      lgNode.pos = [n.x, n.y];
      lgNode.properties = {...lgNode.properties, ...n.params, _wfId: n.id, _rawBlock: n.rawBlock};
      if (Array.isArray(lgNode.widgets)) {
        const tpl = getWorkflowTemplateByKind(n.kind);
        lgNode.widgets.forEach((w: LgWidget, idx: number) => {
          const pDef = tpl?.params[idx];
          if (pDef && n.params[pDef.key] !== undefined) {
            w.value = n.params[pDef.key];
          }
        });
      }
      const minW = Math.max(215, (n.title?.length ?? 10) * 8.5 + 36);
      lgNode.size = [Math.max(lgNode.size?.[0] ?? 215, minW), lgNode.size?.[1] ?? 76];
      this.lgGraph.add(lgNode);
      idToLgNode.set(n.id, lgNode);
    }

    for (const edge of graphData.edges) {
      const src = idToLgNode.get(edge.sourceId);
      const dst = idToLgNode.get(edge.targetId);
      if (!src || !dst || !Array.isArray(src.outputs)) continue;
      const outIdx = src.outputs.findIndex((o: LgSlot) => o.name === edge.sourcePort);
      if (outIdx >= 0) {
        src.connect(outIdx, dst, 0);
      }
    }

    this.nodeCount.set(graphData.nodes.length);
    this.edgeCount.set(graphData.edges.length);
    this.lgCanvas?.draw(true, true);
  }

  private extractLiteGraphData(): MahigoWorkflowGraph {
    if (!this.lgGraph) return this.currentGraph;
    const nodes: WorkflowNodeData[] = [];
    const edges: WorkflowEdgeData[] = [];
    const lgIdToWfId = new Map<number, string>();

    const lgNodes: LgNodeInstance[] = this.lgGraph._nodes ?? [];
    lgNodes.forEach((ln: LgNodeInstance, idx: number) => {
      const wfId = String(ln.properties?._wfId || `lg_n_${ln.id ?? idx}`);
      lgIdToWfId.set(ln.id, wfId);
      const cleanParams: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(ln.properties ?? {})) {
        if (k === '_wfId' || k === '_rawBlock') continue;
        if (typeof v === 'string' || typeof v === 'number') cleanParams[k] = v;
      }
      nodes.push({
        id: wfId,
        kind: ln.type || 'mahigo/raw_block',
        title: ln.title || 'Node',
        x: Math.round(ln.pos?.[0] ?? 40),
        y: Math.round(ln.pos?.[1] ?? 40),
        params: cleanParams,
        rawBlock: ln.properties?._rawBlock,
      });
    });

    const linksObj = this.lgGraph.links ?? {};
    Object.values(linksObj).forEach((link: LgLink | undefined, idx: number) => {
      if (!link) return;
      const srcWfId = lgIdToWfId.get(link.origin_id);
      const dstWfId = lgIdToWfId.get(link.target_id);
      const srcNode = this.lgGraph?.getNodeById(link.origin_id) ?? null;
      const portName = srcNode?.outputs?.[link.origin_slot]?.name || 'out';
      if (srcWfId && dstWfId) {
        edges.push({
          id: `lg_e_${idx}`,
          sourceId: srcWfId,
          sourcePort: portName === 'body' ? 'body' : portName === 'else' ? 'else' : 'out',
          targetId: dstWfId,
          targetPort: 'in',
        });
      }
    });

    return {nodes, edges};
  }

  private async initRete(graphData: MahigoWorkflowGraph): Promise<void> {
    const container = this.reteContainerRef?.nativeElement;
    if (!container) return;

    const flowSocket = new ClassicPreset.Socket('flow');
    this.reteSocketPayload = flowSocket;

    const editor = new NodeEditor<ReteSchemes>();
    const area = new AreaPlugin<ReteSchemes, ReteAreaExtra>(container);
    const connection = new ConnectionPlugin<ReteSchemes, Area2D<ReteSchemes>>();
    connection.addPreset(ConnectionPresets.classic.setup());

    const socketElements = this.reteSockets;
    socketElements.clear();

    const updateAllConnectionPaths = () => {
      const contentHolder = container.firstElementChild as HTMLElement | null;
      const transform = area.area.transform;
      for (const conn of editor.getConnections()) {
        const view = area.connectionViews.get(conn.id);
        if (!view) continue;
        this.renderReteConnectionSvg(view.element, conn, contentHolder, transform.k);
      }
    };

    area.addPipe(async (context) => {
      if (context.type === 'render') {
        if (context.data.type === 'node') {
          const node = context.data.payload;
          const wfData = this.reteNodeDataMap.get(node.id);
          await this.renderReteNodeElement(context.data.element, node, wfData, area, editor, socketElements, () => {
            this.currentGraph = this.extractReteData();
            this.nodeCount.set(this.currentGraph.nodes.length);
            this.edgeCount.set(this.currentGraph.edges.length);
          });
        } else if (context.data.type === 'connection') {
          const contentHolder = container.firstElementChild as HTMLElement | null;
          this.renderReteConnectionSvg(
            context.data.element,
            context.data.payload,
            contentHolder,
            area.area.transform.k,
          );
        }
      }
      if (context.type === 'nodetranslated') {
        updateAllConnectionPaths();
      }
      if (context.type === 'rendered' && context.data?.type === 'node') {
        requestAnimationFrame(updateAllConnectionPaths);
      }
      return context;
    });

    editor.addPipe((context) => {
      if (
        context.type === 'connectioncreated' ||
        context.type === 'connectionremoved' ||
        context.type === 'noderemoved'
      ) {
        this.currentGraph = this.extractReteData();
        this.nodeCount.set(this.currentGraph.nodes.length);
        this.edgeCount.set(this.currentGraph.edges.length);
        requestAnimationFrame(updateAllConnectionPaths);
      }
      return context;
    });

    editor.use(area);
    area.use(connection);
    AreaExtensions.selectableNodes(area, AreaExtensions.selector(), {
      accumulating: AreaExtensions.accumulateOnCtrl(),
    });
    AreaExtensions.snapGrid(area, {size: 16});

    this.reteEditor = editor;
    this.reteArea = area;

    await this.populateRete(graphData, ClassicPreset);
    requestAnimationFrame(() => updateAllConnectionPaths());
    this.statusMsg.set('Rete.js v2 ready — drag nodes, connect ports, then Apply & Run Blue Flag.');
  }

  private async populateRete(
    graphData: MahigoWorkflowGraph,
    ClassicPresetArg?: typeof ClassicPreset,
  ): Promise<void> {
    if (!this.reteEditor || !this.reteArea) return;
    const ClassicPresetCtor = ClassicPresetArg ?? ClassicPreset;
    if (!this.reteSocketPayload) {
      this.reteSocketPayload = new ClassicPresetCtor.Socket('flow');
    }
    const flowSocket = this.reteSocketPayload;

    await this.reteEditor.clear();
    this.reteSockets.clear();
    this.reteNodeDataMap.clear();

    const wfIdToReteNode = new Map<string, ReteNode>();

    for (const n of graphData.nodes) {
      const tpl = getWorkflowTemplateByKind(n.kind);
      const reteNode = new ClassicPresetCtor.Node(n.title);
      if (tpl?.hasFlowIn || n.kind === 'mahigo/raw_block') {
        reteNode.addInput('in', new ClassicPresetCtor.Input(flowSocket, 'In'));
      }
      if (tpl?.hasBodyOut) {
        reteNode.addOutput('body', new ClassicPresetCtor.Output(flowSocket, 'Body'));
      }
      if (tpl?.hasElseOut) {
        reteNode.addOutput('else', new ClassicPresetCtor.Output(flowSocket, 'Else'));
      }
      if (tpl?.hasFlowOut ?? true) {
        reteNode.addOutput('out', new ClassicPresetCtor.Output(flowSocket, 'Next'));
      }

      const clonedNodeData: WorkflowNodeData = {
        ...n,
        params: {...n.params},
      };
      this.reteNodeDataMap.set(reteNode.id, clonedNodeData);
      await this.reteEditor.addNode(reteNode);
      await this.reteArea.translate(reteNode.id, {x: n.x, y: n.y});
      wfIdToReteNode.set(n.id, reteNode);
    }

    for (const edge of graphData.edges) {
      const src = wfIdToReteNode.get(edge.sourceId);
      const dst = wfIdToReteNode.get(edge.targetId);
      if (!src || !dst) continue;
      if (src.outputs?.[edge.sourcePort] && dst.inputs?.['in']) {
        await this.reteEditor.addConnection(
          new ClassicPresetCtor.Connection(src, edge.sourcePort, dst, 'in'),
        );
      }
    }

    this.nodeCount.set(graphData.nodes.length);
    this.edgeCount.set(graphData.edges.length);
  }

  private async renderReteNodeElement(
    element: HTMLElement,
    node: ReteNode,
    wfData: WorkflowNodeData | undefined,
    area: AreaPlugin<ReteSchemes, ReteAreaExtra>,
    editor: NodeEditor<ReteSchemes>,
    socketMap: Map<string, HTMLElement>,
    onMutated: () => void,
  ): Promise<void> {
    const tpl = wfData ? getWorkflowTemplateByKind(wfData.kind) : undefined;
    const headerColor = tpl?.color ?? '#334155';

    element.innerHTML = '';
    element.style.width = '226px';
    element.className =
      'rounded-xl bg-slate-900/95 border border-slate-700 shadow-lg text-slate-100 select-none overflow-hidden';

    const header = document.createElement('div');
    header.style.backgroundColor = headerColor;
    header.className = 'px-3 py-1.5 flex items-center justify-between gap-2 text-white text-xs font-bold cursor-grab';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'truncate';
    titleSpan.textContent = node.label;
    header.appendChild(titleSpan);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '×';
    delBtn.title = 'Remove node';
    delBtn.className = 'w-5 h-5 rounded hover:bg-black/25 text-white text-sm leading-none flex items-center justify-center cursor-pointer';
    delBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    delBtn.addEventListener('click', async () => {
      const conns = editor.getConnections().filter((c) => c.source === node.id || c.target === node.id);
      for (const c of conns) await editor.removeConnection(c.id);
      await editor.removeNode(node.id);
      onMutated();
    });
    header.appendChild(delBtn);
    element.appendChild(header);

    const body = document.createElement('div');
    body.className = 'p-2.5 space-y-2 text-[11px]';

    const portsRow = document.createElement('div');
    portsRow.className = 'flex items-start justify-between gap-2';

    const leftCol = document.createElement('div');
    leftCol.className = 'space-y-1.5';
    for (const [key, inp] of Object.entries(node.inputs ?? {})) {
      if (!inp) continue;
      const row = document.createElement('div');
      row.className = 'flex items-center gap-1.5';
      const sock = document.createElement('div');
      sock.className = 'w-3.5 h-3.5 rounded-full bg-sky-400 border-2 border-slate-950 cursor-crosshair shrink-0';
      socketMap.set(`${node.id}:input:${key}`, sock);
      await area.emit({
        type: 'render',
        data: {type: 'socket', element: sock, nodeId: node.id, side: 'input', key},
      });
      const lbl = document.createElement('span');
      lbl.className = 'text-slate-300 font-semibold';
      lbl.textContent = inp.label || key;
      row.appendChild(sock);
      row.appendChild(lbl);
      leftCol.appendChild(row);
    }

    const rightCol = document.createElement('div');
    rightCol.className = 'space-y-1.5 ml-auto';
    for (const [key, out] of Object.entries(node.outputs ?? {})) {
      if (!out) continue;
      const row = document.createElement('div');
      row.className = 'flex items-center justify-end gap-1.5';
      const lbl = document.createElement('span');
      lbl.className = 'text-slate-300 font-semibold';
      lbl.textContent = out.label || key;
      const sock = document.createElement('div');
      sock.className =
        key === 'body'
          ? 'w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-950 cursor-crosshair shrink-0'
          : 'w-3.5 h-3.5 rounded-full bg-blue-400 border-2 border-slate-950 cursor-crosshair shrink-0';
      socketMap.set(`${node.id}:output:${key}`, sock);
      await area.emit({
        type: 'render',
        data: {type: 'socket', element: sock, nodeId: node.id, side: 'output', key},
      });
      row.appendChild(lbl);
      row.appendChild(sock);
      rightCol.appendChild(row);
    }

    portsRow.appendChild(leftCol);
    portsRow.appendChild(rightCol);
    body.appendChild(portsRow);

    if (tpl && wfData && tpl.params.length > 0) {
      const controlsWrap = document.createElement('div');
      controlsWrap.className = 'pt-1.5 border-t border-slate-800 space-y-1.5';
      for (const p of tpl.params) {
        const ctrlRow = document.createElement('label');
        ctrlRow.className = 'flex items-center justify-between gap-2';
        const lbl = document.createElement('span');
        lbl.className = 'text-[10px] text-slate-400 font-semibold shrink-0';
        lbl.textContent = p.label;
        ctrlRow.appendChild(lbl);

        if (p.type === 'select' && p.options) {
          const sel = document.createElement('select');
          sel.className =
            'flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-100 text-[11px] font-medium';
          for (const opt of p.options) {
            const oEl = document.createElement('option');
            oEl.value = opt.value;
            oEl.textContent = opt.label;
            sel.appendChild(oEl);
          }
          sel.value = String(wfData.params[p.key] ?? p.options[0].value);
          sel.addEventListener('pointerdown', (e) => e.stopPropagation());
          sel.addEventListener('change', () => {
            wfData.params[p.key] = sel.value;
            onMutated();
          });
          ctrlRow.appendChild(sel);
        } else {
          const inpEl = document.createElement('input');
          inpEl.type = p.type === 'number' ? 'number' : 'text';
          inpEl.className =
            'w-28 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-100 text-[11px] font-mono';
          inpEl.value = String(wfData.params[p.key] ?? '');
          inpEl.addEventListener('pointerdown', (e) => e.stopPropagation());
          inpEl.addEventListener('input', () => {
            wfData.params[p.key] = p.type === 'number' ? Number(inpEl.value) : inpEl.value;
            onMutated();
          });
          ctrlRow.appendChild(inpEl);
        }

        controlsWrap.appendChild(ctrlRow);
      }
      body.appendChild(controlsWrap);
    }

    element.appendChild(body);
  }

  private renderReteConnectionSvg(
    element: HTMLElement,
    conn: ReteConnection,
    contentHolder: HTMLElement | null,
    zoomScale: number,
  ): void {
    const srcEl = this.reteSockets.get(`${conn.source}:output:${String(conn.sourceOutput)}`);
    const dstEl = this.reteSockets.get(`${conn.target}:input:${String(conn.targetInput)}`);
    if (!srcEl || !dstEl || !contentHolder) return;

    const holderRect = contentHolder.getBoundingClientRect();
    const srcRect = srcEl.getBoundingClientRect();
    const dstRect = dstEl.getBoundingClientRect();
    const scale = zoomScale || 1;

    const x1 = (srcRect.left + srcRect.width / 2 - holderRect.left) / scale;
    const y1 = (srcRect.top + srcRect.height / 2 - holderRect.top) / scale;
    const x2 = (dstRect.left + dstRect.width / 2 - holderRect.left) / scale;
    const y2 = (dstRect.top + dstRect.height / 2 - holderRect.top) / scale;

    const dx = Math.max(48, Math.abs(x2 - x1) * 0.5);
    const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    const stroke = conn.sourceOutput === 'body' ? '#FBBF24' : '#38BDF8';

    element.innerHTML = `<svg style="position:absolute;inset:0;overflow:visible;pointer-events:none;" width="1" height="1"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/></svg>`;
  }

  private extractReteData(): MahigoWorkflowGraph {
    if (!this.reteEditor || !this.reteArea) return this.currentGraph;
    const nodes: WorkflowNodeData[] = [];
    const edges: WorkflowEdgeData[] = [];

    for (const rNode of this.reteEditor.getNodes()) {
      const base = this.reteNodeDataMap.get(rNode.id);
      const view = this.reteArea.nodeViews.get(rNode.id);
      nodes.push({
        id: rNode.id,
        kind: base?.kind ?? 'mahigo/raw_block',
        title: base?.title ?? rNode.label,
        x: Math.round(view?.position?.x ?? base?.x ?? 40),
        y: Math.round(view?.position?.y ?? base?.y ?? 40),
        params: {...(base?.params ?? {})},
        rawBlock: base?.rawBlock,
      });
    }

    for (const conn of this.reteEditor.getConnections()) {
      edges.push({
        id: conn.id,
        sourceId: conn.source,
        sourcePort: conn.sourceOutput === 'body' ? 'body' : conn.sourceOutput === 'else' ? 'else' : 'out',
        targetId: conn.target,
        targetPort: 'in',
      });
    }

    return {nodes, edges};
  }

  private captureCurrentGraph(): MahigoWorkflowGraph {
    if (this.activeEngine() === 'litegraph') {
      return this.extractLiteGraphData();
    }
    return this.extractReteData();
  }

  private async populateActiveEngine(graphData: MahigoWorkflowGraph): Promise<void> {
    if (this.activeEngine() === 'litegraph') {
      this.populateLiteGraph(graphData);
    } else {
      await this.populateRete(graphData);
    }
  }

  async addNodeFromPalette(tpl: WorkflowNodeTemplate): Promise<void> {
    const graph = this.captureCurrentGraph();
    const count = graph.nodes.length;
    const newNode: WorkflowNodeData = {
      id: `wf_add_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      kind: tpl.kind,
      title: tpl.title,
      x: 80 + (count % 4) * 240,
      y: 60 + Math.floor(count / 4) * 145,
      params: {...tpl.defaults},
    };
    graph.nodes.push(newNode);
    this.currentGraph = graph;
    await this.populateActiveEngine(graph);
    this.statusMsg.set(`Added "${tpl.title}" node. Connect ports & click Apply & Run Blue Flag.`);
  }

  async syncFromSelectedTarget(): Promise<void> {
    const target = this.studio.selectedTarget();
    if (!target) return;
    this.currentGraph = workspaceToWorkflowGraph(target.workspaceJson);
    await this.populateActiveEngine(this.currentGraph);
    this.statusMsg.set(`Synced ${this.currentGraph.nodes.length} workflow nodes from ${target.name} blocks.`);
  }

  async fitGraphView(): Promise<void> {
    if (this.activeEngine() === 'litegraph' && this.lgCanvas) {
      this.lgCanvas.ds.reset();
      this.lgCanvas.draw(true, true);
    } else if (this.activeEngine() === 'rete' && this.reteArea && this.reteEditor) {
      const nodes = this.reteEditor.getNodes();
      if (nodes.length > 0) {
        await AreaExtensions.zoomAt(this.reteArea, nodes);
      }
    }
  }

  applyAndRunBlueFlag(): void {
    const target = this.studio.selectedTarget();
    if (!target) return;
    const graph = this.captureCurrentGraph();
    this.currentGraph = graph;
    const workspaceJson = workflowGraphToWorkspace(graph);
    this.suppressProjectSync = true;
    this.studio.updateTargetWorkspace(target.id, workspaceJson);
    this.studio.runGreenFlag();
    this.statusMsg.set(`Compiled ${graph.nodes.length} workflow nodes to ${target.name} & started Blue Flag!`);
    this.studio.showNotice(`Workflow compiled (${graph.nodes.length} nodes) & running Blue Flag!`);
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.teardownEngines();
  }
}
