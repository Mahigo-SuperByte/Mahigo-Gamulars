import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {PLATFORM_ID} from '@angular/core';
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
    '(window:touchend)': 'onJoystickEnd()',
    '(window:mousemove)': 'onJoystickMove($event)',
    '(window:touchmove)': 'onJoystickMove($event)',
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
      <div class="flex-1 flex items-center justify-center p-4 relative min-h-0">
        <div class="relative w-full max-w-[840px] aspect-[4/3] bg-[var(--m-tint)] rounded-2xl overflow-hidden border-2 border-[var(--m-border-strong)] shadow-2xl flex items-center justify-center">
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

      <!-- Virtual Mobile & Tablet Game Controller (Smooth Analog Draggable Joystick, Numbers, Space) - Shown ONLY on mobile and tablets -->
      @if (isMobileOrTablet()) {
        <div class="px-4 py-3 bg-black/70 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <!-- Smooth Analog Draggable Joystick -->
          <div class="flex items-center gap-3">
            <div
              #joystickBase
              (touchstart)="onJoystickStart($event)"
              (mousedown)="onJoystickStart($event)"
              class="relative w-32 h-32 rounded-full bg-white/10 border-2 border-white/25 flex items-center justify-center select-none shadow-inner touch-none cursor-pointer"
            >
              <!-- Center Draggable Knob -->
              <div
                class="absolute w-12 h-12 rounded-full bg-blue-500 border-2 border-white shadow-lg flex items-center justify-center pointer-events-none"
                [style.transform]="joystickTransform()"
              >
                <div class="w-3 h-3 rounded-full bg-white"></div>
              </div>

              <!-- Direction Guide Indicators -->
              <span class="absolute top-1 text-[10px] text-white/50 font-bold pointer-events-none">▲ W</span>
              <span class="absolute bottom-1 text-[10px] text-white/50 font-bold pointer-events-none">▼ S</span>
              <span class="absolute left-1.5 text-[10px] text-white/50 font-bold pointer-events-none">◄ A</span>
              <span class="absolute right-1.5 text-[10px] text-white/50 font-bold pointer-events-none">► D</span>
            </div>
            <div class="text-[11px] text-white/80 space-y-0.5">
              <div class="font-bold text-blue-400">Smooth Joystick</div>
              <div class="text-[10px] text-white/60">Drag anywhere to move (No Drift)</div>
            </div>
          </div>

          <!-- Action Buttons (Space, Numbers 1-3) -->
          <div class="flex items-center gap-3">
            <!-- Number 1..3 Quick Keys -->
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (touchstart)="pressVirtualKey('1', '1', $event)"
                (touchend)="releaseVirtualKey('1', '1', $event)"
                (mousedown)="pressVirtualKey('1', '1')"
                (mouseup)="releaseVirtualKey('1', '1')"
                class="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 font-mono font-bold text-xs text-white flex items-center justify-center active:scale-95 cursor-pointer"
              >
                1
              </button>
              <button
                type="button"
                (touchstart)="pressVirtualKey('2', '2', $event)"
                (touchend)="releaseVirtualKey('2', '2', $event)"
                (mousedown)="pressVirtualKey('2', '2')"
                (mouseup)="releaseVirtualKey('2', '2')"
                class="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 font-mono font-bold text-xs text-white flex items-center justify-center active:scale-95 cursor-pointer"
              >
                2
              </button>
              <button
                type="button"
                (touchstart)="pressVirtualKey('3', '3', $event)"
                (touchend)="releaseVirtualKey('3', '3', $event)"
                (mousedown)="pressVirtualKey('3', '3')"
                (mouseup)="releaseVirtualKey('3', '3')"
                class="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 font-mono font-bold text-xs text-white flex items-center justify-center active:scale-95 cursor-pointer"
              >
                3
              </button>
            </div>

            <!-- Space / Action Button -->
            <button
              type="button"
              (touchstart)="pressVirtualKey(' ', ' ', $event)"
              (touchend)="releaseVirtualKey(' ', ' ', $event)"
              (mousedown)="pressVirtualKey(' ', ' ')"
              (mouseup)="releaseVirtualKey(' ', ' ')"
              class="px-6 h-11 rounded-2xl bg-amber-500 hover:bg-amber-600 border border-amber-300 font-display font-extrabold text-xs text-slate-950 flex items-center justify-center shadow-lg active:scale-95 cursor-pointer"
            >
              SPACE (Jump)
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class PlayModeModalComponent implements OnDestroy {
  @ViewChild('playCanvas') playCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('playWebglCanvas') playWebglCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('joystickBase') joystickBase?: ElementRef<HTMLElement>;

  readonly studio = inject(StudioService);
  private readonly platformId = inject(PLATFORM_ID);
  readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly isMobileOrTablet = signal<boolean>(false);

  readonly askControl = new FormControl('', {nonNullable: true});
  readonly visibleVars = computed(() =>
    this.studio.project().variables.filter((v) => v.visible),
  );
  private lastPointer = {x: 0, y: 0};

  readonly joystickOffset = signal<{x: number; y: number}>({x: 0, y: 0});
  private isDraggingJoystick = false;

  constructor() {
    afterNextRender(() => {
      if (this.isBrowser) {
        const isTouch =
          window.matchMedia('(pointer: coarse)').matches ||
          navigator.maxTouchPoints > 0 ||
          window.innerWidth <= 1024;
        this.isMobileOrTablet.set(isTouch);
      }
      if (this.playCanvas) {
        this.studio.registerStageCanvas(
          this.playCanvas.nativeElement,
          this.playWebglCanvas?.nativeElement,
        );
        this.playCanvas.nativeElement.focus();
      }
    });
  }

  readonly joystickTransform = computed(() => {
    const pos = this.joystickOffset();
    return `translate(${pos.x}px, ${pos.y}px)`;
  });

  onJoystickStart(ev: TouchEvent | MouseEvent): void {
    ev.preventDefault();
    this.isDraggingJoystick = true;
    this.updateJoystickPosition(ev);
  }

  onJoystickMove(ev: TouchEvent | MouseEvent): void {
    if (!this.isDraggingJoystick) return;
    ev.preventDefault();
    this.updateJoystickPosition(ev);
  }

  onJoystickEnd(): void {
    if (!this.isDraggingJoystick) return;
    this.isDraggingJoystick = false;
    this.joystickOffset.set({x: 0, y: 0});
    this.studio.vm.setKeyDown('ArrowLeft', false);
    this.studio.vm.setKeyDown('a', false);
    this.studio.vm.setKeyDown('ArrowRight', false);
    this.studio.vm.setKeyDown('d', false);
    this.studio.vm.setKeyDown('ArrowUp', false);
    this.studio.vm.setKeyDown('w', false);
    this.studio.vm.setKeyDown('ArrowDown', false);
    this.studio.vm.setKeyDown('s', false);
  }

  private updateJoystickPosition(ev: TouchEvent | MouseEvent): void {
    const baseEl = this.joystickBase?.nativeElement;
    if (!baseEl) return;
    const rect = baseEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const clientX = 'touches' in ev ? ev.touches[0].clientX : ev.clientX;
    const clientY = 'touches' in ev ? ev.touches[0].clientY : ev.clientY;

    let dx = clientX - centerX;
    let dy = clientY - centerY;

    const maxRadius = 40;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    this.joystickOffset.set({x: Math.round(dx), y: Math.round(dy)});

    const threshold = 6;
    const left = dx < -threshold;
    const right = dx > threshold;
    const up = dy < -threshold;
    const down = dy > threshold;

    this.studio.vm.setKeyDown('ArrowLeft', left);
    this.studio.vm.setKeyDown('a', left);
    this.studio.vm.setKeyDown('ArrowRight', right);
    this.studio.vm.setKeyDown('d', right);
    this.studio.vm.setKeyDown('ArrowUp', up);
    this.studio.vm.setKeyDown('w', up);
    this.studio.vm.setKeyDown('ArrowDown', down);
    this.studio.vm.setKeyDown('s', down);
  }

  pressVirtualKey(key1: string, key2?: string, ev?: Event): void {
    if (ev) ev.preventDefault();
    this.studio.vm.setKeyDown(key1, true);
    if (key2) this.studio.vm.setKeyDown(key2, true);
  }

  releaseVirtualKey(key1: string, key2?: string, ev?: Event): void {
    if (ev) ev.preventDefault();
    this.studio.vm.setKeyDown(key1, false);
    if (key2) this.studio.vm.setKeyDown(key2, false);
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
