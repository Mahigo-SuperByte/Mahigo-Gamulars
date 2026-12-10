import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {hitTestStageSprites} from '../engine/gamulory-webgl';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-stage-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="bg-[var(--m-surface)] rounded-xl border border-[var(--m-border)] overflow-hidden flex flex-col">
      <!-- Stage Controls Bar -->
      <div class="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 bg-[var(--m-soft)] border-b border-[var(--m-border)]">
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="run-blue-flag-btn"
            (click)="studio.runGreenFlag()"
            aria-label="Run Blue Flag"
            title="When Blue Flag Clicked (Run)"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs border border-blue-400/50"
          >
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" aria-hidden="true">
              <path d="M5 3v18" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
              <path d="M6 4l13 3.8-13 4.7z" fill="#93C5FD" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round" />
            </svg>
            <span>Run</span>
          </button>

          <button
            type="button"
            (click)="studio.stopExecution()"
            aria-label="Stop Game"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[var(--m-tint)] border border-[var(--m-border-strong)] text-[var(--m-ink)] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span class="material-icons text-[15px]" aria-hidden="true">stop</span>
            <span>Stop</span>
          </button>

          <button
            type="button"
            (click)="studio.toggleTurboMode()"
            [attr.aria-pressed]="studio.turboMode()"
            [class]="
              'inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
              (studio.turboMode()
                ? 'bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)] border border-[var(--m-primary)]'
                : 'bg-white text-[var(--m-muted)] border border-[var(--m-border)] hover:bg-[var(--m-tint)]')
            "
          >
            <span class="material-icons text-[14px]" aria-hidden="true">bolt</span>
            <span>Turbo</span>
          </button>

          <button
            type="button"
            data-testid="toggle-webgl-btn"
            title="Gamulory VM (Gamular Glory VM) WebGL Renderer"
            (click)="studio.toggleAddon('webglRenderer')"
            [attr.aria-pressed]="studio.addons().webglRenderer"
            [class]="
              'inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
              (studio.addons().webglRenderer
                ? 'bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)] border border-[var(--m-primary)]'
                : 'bg-white text-[var(--m-muted)] border border-[var(--m-border)] hover:bg-[var(--m-tint)]')
            "
          >
            <span class="material-icons text-[14px]" aria-hidden="true">view_in_ar</span>
            <span>WebGL</span>
          </button>
        </div>

        <div class="flex items-center gap-1">
          <!-- Scratch-Style Stage Size / Code Expansion Controls -->
          <div class="flex items-center gap-0.5 bg-[var(--m-tint)] p-0.5 rounded-lg border border-[var(--m-border)] mr-1">
            <button
              type="button"
              data-testid="stage-size-small-btn"
              (click)="studio.setWorkspaceLayout('large')"
              [title]="'Small Stage (Larger Code Space)'"
              [class]="
                'p-1 rounded text-[var(--m-primary-hover)] cursor-pointer ' +
                (studio.workspaceLayout() === 'large' ? 'bg-white shadow-xs font-bold' : 'hover:bg-white/60 text-[var(--m-muted)]')
              "
            >
              <span class="material-icons text-[15px]" aria-hidden="true">view_sidebar</span>
            </button>
            <button
              type="button"
              data-testid="stage-size-standard-btn"
              (click)="studio.setWorkspaceLayout('standard')"
              [title]="'Standard Stage Split'"
              [class]="
                'p-1 rounded text-[var(--m-primary-hover)] cursor-pointer ' +
                (studio.workspaceLayout() === 'standard' ? 'bg-white shadow-xs font-bold' : 'hover:bg-white/60 text-[var(--m-muted)]')
              "
            >
              <span class="material-icons text-[15px]" aria-hidden="true">view_column</span>
            </button>
            <button
              type="button"
              data-testid="stage-size-max-code-btn"
              (click)="studio.setWorkspaceLayout('largest')"
              [title]="'Maximize Code Workspace (Largest)'"
              [class]="
                'p-1 rounded text-[var(--m-primary-hover)] cursor-pointer ' +
                (studio.workspaceLayout() === 'largest' ? 'bg-white shadow-xs font-bold' : 'hover:bg-white/60 text-[var(--m-muted)]')
              "
            >
              <span class="material-icons text-[15px]" aria-hidden="true">fullscreen</span>
            </button>
          </div>

          <button
            type="button"
            (click)="studio.toggleSound()"
            [attr.aria-label]="studio.soundEnabled() ? 'Mute audio' : 'Unmute audio'"
            class="p-1.5 rounded-lg text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] transition-colors cursor-pointer"
          >
            <span class="material-icons text-[17px]" aria-hidden="true">
              {{ studio.soundEnabled() ? 'volume_up' : 'volume_off' }}
            </span>
          </button>

          <button
            type="button"
            (click)="studio.openPlayMode()"
            aria-label="Play Mode"
            title="Fullscreen Play Mode"
            class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-tint)] hover:bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span class="material-icons text-[15px]" aria-hidden="true">play_arrow</span>
            <span>Play</span>
          </button>
        </div>
      </div>

      <!-- 480x360 Gamulory VM Stage Container (WebGL + 2D HUD Overlay) -->
      <div
        class="relative bg-[var(--m-tint)] aspect-[4/3] w-full select-none"
        [attr.data-renderer]="studio.activeRendererMode()"
      >
        <canvas
          #webglCanvas
          data-testid="gamulory-webgl-canvas"
          width="480"
          height="360"
          [class.hidden]="!studio.addons().webglRenderer"
          class="absolute inset-0 w-full h-full block pointer-events-none"
        ></canvas>
        <canvas
          #stageCanvas
          data-testid="stage-canvas"
          width="480"
          height="360"
          tabindex="0"
          (mousemove)="onMouseMove($event)"
          (mousedown)="onMouseDown($event)"
          (mouseup)="onMouseUp()"
          [class]="
            'relative z-10 w-full h-full block focus:outline-none focus:ring-2 focus:ring-[var(--m-primary)] ' +
            (draggingSpriteId() ? 'cursor-grabbing' : hoveringSprite() ? 'cursor-grab' : 'cursor-crosshair')
          "
        ></canvas>

        <!-- Variable & List Stage Monitors -->
        <div class="absolute top-2.5 left-2.5 flex flex-col gap-1.5 pointer-events-none z-20">
          @for (v of visibleVariables(); track v.id) {
            <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/95 border border-[var(--m-border-strong)] shadow-xs text-xs">
              <span class="font-semibold text-[var(--m-muted)]">{{ v.name }}</span>
              <span class="font-mono font-bold text-[var(--m-primary-hover)] tabular-nums">
                {{ studio.vmSnapshot().variables[v.name] }}
              </span>
            </div>
          }

          @for (l of visibleLists(); track l.id) {
            <div class="w-36 rounded-lg bg-white/95 border border-[var(--m-border-strong)] shadow-xs p-2 text-[11px]">
              <div class="font-bold text-[var(--m-ink)] border-b border-[var(--m-tint)] pb-1 mb-1">
                {{ l.name }} ({{ studio.vmSnapshot().lists[l.name].length }})
              </div>
              <div class="max-h-20 overflow-hidden space-y-0.5 text-[var(--m-muted)]">
                @for (item of studio.vmSnapshot().lists[l.name].slice(0, 4); track $index) {
                  <div class="truncate tabular-nums">{{ $index + 1 }}. {{ item }}</div>
                }
              </div>
            </div>
          }
        </div>

        <!-- Ask & Wait Prompt Bar -->
        @if (studio.vmSnapshot().askingPrompt) {
          <form
            (ngSubmit)="submitAsk()"
            class="absolute bottom-2.5 inset-x-2.5 z-20 bg-white border-2 border-[var(--m-primary)] rounded-lg p-2 flex items-center gap-2 shadow-md"
          >
            <label for="stage-ask-input" class="text-xs font-bold text-[var(--m-ink)] truncate max-w-[160px]">
              {{ studio.vmSnapshot().askingPrompt }}
            </label>
            <input
              id="stage-ask-input"
              type="text"
              [(ngModel)]="askInput"
              name="askInput"
              placeholder="Type answer..."
              class="flex-1 min-w-0 px-2.5 py-1 text-xs border border-[var(--m-border-strong)] rounded-md focus:outline-none focus:border-[var(--m-primary)]"
            />
            <button
              type="submit"
              class="px-3 py-1 rounded-md bg-[var(--m-primary)] text-white text-xs font-bold cursor-pointer"
            >
              Send
            </button>
          </form>
        }
      </div>

      <!-- Stage Drag Tip, Speech Quick-Tester & Coordinates Footer -->
      <div class="px-3 py-2 bg-[var(--m-soft)] border-t border-[var(--m-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--m-muted)]">
        <div class="flex items-center gap-2.5 tabular-nums">
          <span>Mouse: {{ mouseCoords.x }}, {{ mouseCoords.y }}</span>
          <span>·</span>
          <span>Clones: {{ cloneCount() }}</span>
          <span>·</span>
          <span title="Click and drag any sprite on the Stage to place it">Drag sprites to place</span>
        </div>

        @if (speechActive()) {
          <form (ngSubmit)="sendSpeechTest()" class="flex items-center gap-1.5">
            <input
              type="text"
              [(ngModel)]="speechPhraseInput"
              name="speechPhraseInput"
              aria-label="Test voice phrase"
              placeholder="Say phrase (e.g. jump)..."
              class="w-36 px-2 py-1 text-xs bg-white border border-[var(--m-border-strong)] rounded-md focus:outline-none focus:border-[var(--m-primary)]"
            />
            <button
              type="submit"
              class="px-2.5 py-1 rounded-md bg-[var(--m-primary-hover)] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Voice Trigger
            </button>
          </form>
        }
      </div>
    </div>
  `,
})
export class StageCanvasComponent implements OnDestroy {
  @ViewChild('stageCanvas') stageCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('webglCanvas') webglCanvas?: ElementRef<HTMLCanvasElement>;

  readonly studio = inject(StudioService);

  askInput = '';
  speechPhraseInput = 'jump';
  mouseCoords = {x: 0, y: 0};

  readonly draggingSpriteId = signal<string | null>(null);
  readonly hoveringSprite = signal<boolean>(false);
  private dragOffset = {x: 0, y: 0};

  readonly visibleVariables = computed(() =>
    this.studio.project().variables.filter((v) => v.visible),
  );
  readonly visibleLists = computed(() =>
    this.studio.project().lists.filter((l) => l.visible),
  );
  readonly cloneCount = computed(
    () => this.studio.vmSnapshot().sprites.filter((s) => s.isClone).length,
  );
  readonly speechActive = computed(() =>
    this.studio.activeExtensions().includes('speech'),
  );

  constructor() {
    afterNextRender(() => {
      if (this.stageCanvas) {
        this.studio.registerStageCanvas(
          this.stageCanvas.nativeElement,
          this.webglCanvas?.nativeElement,
        );
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(ev: KeyboardEvent): void {
    if (this.studio.screenMode() !== 'studio' || this.studio.playModalOpen()) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) {
      if (document.activeElement === this.stageCanvas?.nativeElement || this.studio.vmSnapshot().running) {
        ev.preventDefault();
      }
    }
    this.studio.vm.setKeyDown(ev.key, true);
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(ev: KeyboardEvent): void {
    this.studio.vm.setKeyDown(ev.key, false);
  }

  @HostListener('window:mouseup')
  onWindowMouseUp(): void {
    if (this.draggingSpriteId()) {
      this.onMouseUp();
    }
  }

  @HostListener('window:blur')
  onBlur(): void {
    this.studio.vm.clearAllKeys();
    this.draggingSpriteId.set(null);
  }

  onMouseMove(ev: MouseEvent): void {
    const pt = this.toStageCoords(ev);
    this.mouseCoords = pt;
    this.studio.vm.setPointer(pt.x, pt.y);

    const dragId = this.draggingSpriteId();
    if (dragId) {
      this.studio.dragSpriteOnStage(dragId, pt.x - this.dragOffset.x, pt.y - this.dragOffset.y, false);
      return;
    }

    const snap = this.studio.vmSnapshot();
    const hit = hitTestStageSprites(snap.sprites, pt.x, pt.y);
    this.hoveringSprite.set(Boolean(hit && (!snap.running || hit.draggable)));
  }

  onMouseDown(ev: MouseEvent): void {
    this.stageCanvas?.nativeElement.focus();
    const pt = this.toStageCoords(ev);
    this.mouseCoords = pt;

    const snap = this.studio.vmSnapshot();
    const hit = hitTestStageSprites(snap.sprites, pt.x, pt.y);
    if (hit && (!snap.running || hit.draggable)) {
      this.studio.selectTarget(hit.id);
      this.draggingSpriteId.set(hit.id);
      this.dragOffset = {x: pt.x - hit.x, y: pt.y - hit.y};
    }

    this.studio.vm.setPointer(pt.x, pt.y, true);
  }

  onMouseUp(): void {
    const dragId = this.draggingSpriteId();
    if (dragId) {
      const targetX = this.mouseCoords.x - this.dragOffset.x;
      const targetY = this.mouseCoords.y - this.dragOffset.y;
      this.studio.dragSpriteOnStage(dragId, targetX, targetY, true);
      this.draggingSpriteId.set(null);
    }
    this.studio.vm.setPointer(this.mouseCoords.x, this.mouseCoords.y, false);
  }

  submitAsk(): void {
    this.studio.vm.submitAnswer(this.askInput);
    this.askInput = '';
  }

  sendSpeechTest(): void {
    this.studio.vm.simulateSpeechPhrase(this.speechPhraseInput);
  }

  private toStageCoords(ev: MouseEvent): {x: number; y: number} {
    const el = this.stageCanvas?.nativeElement;
    if (!el) return {x: 0, y: 0};
    const rect = el.getBoundingClientRect();
    const nx = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 480 - 240;
    const ny = 180 - ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 360;
    return {x: Math.round(nx), y: Math.round(ny)};
  }

  ngOnDestroy(): void {
    if (this.stageCanvas) {
      this.studio.unregisterStageCanvas(this.stageCanvas.nativeElement);
    }
  }
}
