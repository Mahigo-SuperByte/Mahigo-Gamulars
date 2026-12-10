import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  afterNextRender,
  computed,
  inject,
} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {StudioService} from '../services/studio.service';
import {EsrbBadgeComponent} from './esrb-badge.component';

@Component({
  selector: 'app-play-mode-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EsrbBadgeComponent, ReactiveFormsModule],
  host: {
    '(window:keydown)': 'onKeyDown($event)',
    '(window:keyup)': 'onKeyUp($event)',
    '(window:mouseup)': 'onMouseUp($event)',
    '(window:blur)': 'onBlur()',
  },
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen Game Player"
      class="fixed inset-0 z-50 bg-[var(--m-ink)] text-white flex flex-col"
    >
      <!-- Top Minimal Game Shell HUD -->
      <div class="px-5 py-3 flex items-center justify-between gap-4 border-b border-white/15">
        <div class="flex items-center gap-3">
          <app-esrb-badge [compact]="true" />
          <span class="font-display font-bold text-base tracking-tight text-white">
            {{ studio.project().title }}
          </span>
          <span class="text-xs text-white/75 hidden sm:inline">
            Mahigo Gamulars · Arrow Keys / WASD / Space / Mouse
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="studio.runGreenFlag()"
            title="When Blue Flag Clicked (Restart)"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <path d="M5 3v18" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" />
              <path d="M6 4l13 3.8-13 4.7z" fill="#93C5FD" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round" />
            </svg>
            <span>Restart [R]</span>
          </button>
          <button
            type="button"
            (click)="studio.togglePausePlayMode()"
            class="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {{ studio.gameShellState() === 'paused' ? 'Resume [P]' : 'Pause [P]' }}
          </button>
          <button
            type="button"
            (click)="studio.closePlayMode()"
            class="px-3.5 py-1.5 rounded-lg bg-white text-[var(--m-ink)] hover:bg-[var(--m-tint-strong)] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Back to Editor
          </button>
        </div>
      </div>

      <!-- Playfield -->
      <div class="flex-1 flex items-center justify-center p-6 relative">
        <div class="relative w-full max-w-[840px] aspect-[4/3] bg-[var(--m-tint)] rounded-2xl overflow-hidden border-2 border-[var(--m-border-strong)] shadow-2xl">
          <canvas
            #playWebglCanvas
            width="480"
            height="360"
            [class.hidden]="!studio.addons().webglRenderer"
            class="absolute inset-0 w-full h-full block pointer-events-none"
          ></canvas>
          <canvas
            #playCanvas
            width="480"
            height="360"
            tabindex="0"
            (mousemove)="onMouseMove($event)"
            (mousedown)="onMouseDown($event)"
            (mouseup)="onMouseUp($event)"
            class="relative z-10 w-full h-full block cursor-pointer focus:outline-none"
          ></canvas>

          <!-- Live Score / Variables HUD -->
          <div class="absolute top-3 left-3 z-20 flex flex-wrap gap-2 pointer-events-none">
            @for (v of visibleVars(); track v.id) {
              <div class="px-3 py-1.5 rounded-lg bg-white/95 border border-[var(--m-border-strong)] text-[var(--m-ink)] text-xs font-bold shadow-sm tabular-nums">
                {{ v.name }}: {{ studio.vmSnapshot().variables[v.name] }}
              </div>
            }
          </div>

          <!-- Ask & Wait Interactive Prompt Overlay -->
          @if (studio.vmSnapshot().askingPrompt; as prompt) {
            <form
              (submit)="submitAsk($event)"
              class="absolute bottom-3 inset-x-3 z-20 bg-white/95 text-[var(--m-ink)] border border-[var(--m-primary)] rounded-xl p-2.5 shadow-lg flex items-center gap-2"
            >
              <span class="text-xs font-bold text-[var(--m-primary-hover)] truncate max-w-[45%]">
                {{ prompt }}
              </span>
              <input
                type="text"
                [formControl]="askControl"
                aria-label="Game answer input"
                placeholder="Type answer & Enter..."
                class="flex-1 px-2.5 py-1.5 text-xs bg-[var(--m-surface-subtle)] border border-[var(--m-border-strong)] rounded-lg text-[var(--m-ink)] focus:outline-none focus:border-[var(--m-primary)]"
              />
              <button
                type="submit"
                class="px-3 py-1.5 rounded-lg bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Submit
              </button>
            </form>
          }

          <!-- Pause Modal Overlay -->
          @if (studio.gameShellState() === 'paused') {
            <div class="absolute inset-0 z-30 bg-[var(--m-ink)]/75 flex items-center justify-center p-4">
              <div class="w-full max-w-xs bg-white text-[var(--m-ink)] rounded-2xl p-6 text-center space-y-4 shadow-xl border border-[var(--m-border-strong)]">
                <h3 class="font-display font-extrabold text-2xl">Game Paused</h3>
                <p class="text-xs text-[var(--m-muted)]">
                  Timer: {{ studio.vmSnapshot().timerSecs }}s · Press P or Resume to continue playing.
                </p>
                <div class="flex flex-col gap-2">
                  <button
                    type="button"
                    (click)="studio.togglePausePlayMode()"
                    class="w-full py-2.5 rounded-lg bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-sm font-bold cursor-pointer"
                  >
                    Resume Game
                  </button>
                  <button
                    type="button"
                    (click)="restartFromPause()"
                    class="w-full py-2 rounded-lg bg-[var(--m-tint)] hover:bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)] text-sm font-semibold cursor-pointer"
                  >
                    Restart
                  </button>
                  <button
                    type="button"
                    (click)="studio.closePlayMode()"
                    class="w-full py-2 rounded-lg border border-[var(--m-border)] text-[var(--m-muted)] text-sm font-semibold cursor-pointer"
                  >
                    Return to Scratch Editor
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class PlayModeModalComponent implements OnDestroy {
  @ViewChild('playCanvas') playCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('playWebglCanvas') playWebglCanvas?: ElementRef<HTMLCanvasElement>;

  readonly studio = inject(StudioService);
  readonly askControl = new FormControl('', {nonNullable: true});
  readonly visibleVars = computed(() =>
    this.studio.project().variables.filter((v) => v.visible),
  );
  private lastPointer = {x: 0, y: 0};

  constructor() {
    afterNextRender(() => {
      if (this.playCanvas) {
        this.studio.registerStageCanvas(
          this.playCanvas.nativeElement,
          this.playWebglCanvas?.nativeElement,
        );
        this.playCanvas.nativeElement.focus();
      }
    });
  }

  onKeyDown(ev: KeyboardEvent): void {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      return;
    }
    if (ev.key === 'Escape' || ev.key.toLowerCase() === 'p') {
      ev.preventDefault();
      this.studio.togglePausePlayMode();
      return;
    }
    if (ev.key.toLowerCase() === 'r') {
      ev.preventDefault();
      this.studio.runGreenFlag();
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) {
      ev.preventDefault();
    }
    this.studio.vm.setKeyDown(ev.key, true);
  }

  onKeyUp(ev: KeyboardEvent): void {
    this.studio.vm.setKeyDown(ev.key, false);
  }

  onBlur(): void {
    this.studio.vm.clearAllKeys();
  }

  onMouseMove(ev: MouseEvent): void {
    const pt = this.toStageCoords(ev);
    this.lastPointer = pt;
    this.studio.vm.setPointer(pt.x, pt.y);
  }

  onMouseDown(ev: MouseEvent): void {
    this.playCanvas?.nativeElement.focus();
    const pt = this.toStageCoords(ev);
    this.lastPointer = pt;
    this.studio.vm.setPointer(pt.x, pt.y, true);
  }

  onMouseUp(ev?: MouseEvent): void {
    const pt = ev ? this.toStageCoords(ev) : this.lastPointer;
    this.studio.vm.setPointer(pt.x, pt.y, false);
  }

  submitAsk(ev: Event): void {
    ev.preventDefault();
    this.studio.vm.submitAnswer(this.askControl.value);
    this.askControl.setValue('');
    this.playCanvas?.nativeElement.focus();
  }

  restartFromPause(): void {
    this.studio.gameShellState.set('playing');
    this.studio.runGreenFlag();
  }

  private toStageCoords(ev: MouseEvent): {x: number; y: number} {
    const canvas = this.playCanvas?.nativeElement;
    if (!canvas) return {x: 0, y: 0};
    const rect = canvas.getBoundingClientRect();
    const nx = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 480 - 240;
    const ny = 180 - ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 360;
    return {
      x: Math.round(Math.max(-240, Math.min(240, nx))),
      y: Math.round(Math.max(-180, Math.min(180, ny))),
    };
  }

  ngOnDestroy(): void {
    if (this.playCanvas) {
      this.studio.unregisterStageCanvas(this.playCanvas.nativeElement);
    }
  }
}
