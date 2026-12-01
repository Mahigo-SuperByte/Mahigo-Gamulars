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
} from '@angular/core';
import {StudioService} from '../services/studio.service';
import {EsrbBadgeComponent} from './esrb-badge.component';

@Component({
  selector: 'app-play-mode-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EsrbBadgeComponent],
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
            Mahigo Gamulars · Arrow Keys / WASD / Space
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="studio.runGreenFlag()"
            class="px-3.5 py-1.5 rounded-lg bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Restart [R]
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
            class="relative z-10 w-full h-full block focus:outline-none"
          ></canvas>

          <!-- Live Score / Variables HUD -->
          <div class="absolute top-3 left-3 flex flex-wrap gap-2 pointer-events-none">
            @for (v of visibleVars(); track v.id) {
              <div class="px-3 py-1.5 rounded-lg bg-white/95 border border-[var(--m-border-strong)] text-[var(--m-ink)] text-xs font-bold shadow-sm tabular-nums">
                {{ v.name }}: {{ studio.vmSnapshot().variables[v.name] }}
              </div>
            }
          </div>

          <!-- Pause Modal Overlay -->
          @if (studio.gameShellState() === 'paused') {
            <div class="absolute inset-0 bg-[var(--m-ink)]/75 flex items-center justify-center p-4">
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
  readonly visibleVars = computed(() =>
    this.studio.project().variables.filter((v) => v.visible),
  );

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

  @HostListener('window:keydown', ['$event'])
  onKeyDown(ev: KeyboardEvent): void {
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

  @HostListener('window:keyup', ['$event'])
  onKeyUp(ev: KeyboardEvent): void {
    this.studio.vm.setKeyDown(ev.key, false);
  }

  restartFromPause(): void {
    this.studio.gameShellState.set('playing');
    this.studio.runGreenFlag();
  }

  ngOnDestroy(): void {
    if (this.playCanvas) {
      this.studio.unregisterStageCanvas(this.playCanvas.nativeElement);
    }
  }
}
