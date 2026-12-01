import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {BUILTIN_BACKDROPS, BUILTIN_SPRITE_LIBRARY, svgToDataUrl} from '../engine/sprite-assets';
import {recolorSvgAcrossThemes} from '../engine/themes';
import {RotationStyle} from '../engine/types';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-sprite-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="bg-[var(--m-surface)] rounded-xl border border-[var(--m-border)] overflow-hidden flex flex-col">
      <!-- Selected Target Properties Inspector -->
      @if (selected(); as target) {
        <div class="p-3 bg-[var(--m-soft)] border-b border-[var(--m-border)] space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <label for="sprite-name-input" class="text-xs font-bold text-[var(--m-ink)]">
              {{ target.isStage ? 'Stage Backdrop' : 'Sprite' }}
            </label>
            @if (!target.isStage) {
              <button
                type="button"
                (click)="toggleVisible(target.visible)"
                [attr.aria-pressed]="target.visible"
                class="px-2.5 py-1 rounded-md text-xs font-semibold border border-[var(--m-border-strong)] bg-white text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] cursor-pointer"
              >
                {{ target.visible ? 'Visible' : 'Hidden' }}
              </button>
            }
          </div>

          @if (!target.isStage) {
            <div class="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
              <label class="sm:col-span-2 flex flex-col gap-1">
                <span class="text-[var(--m-muted)] font-medium">Name</span>
                <input
                  id="sprite-name-input"
                  type="text"
                  [ngModel]="target.name"
                  (ngModelChange)="studio.updateSelectedSpriteProps({name: $event})"
                  class="px-2 py-1 rounded-md border border-[var(--m-border-strong)] bg-white text-[var(--m-ink)] focus:outline-none focus:border-[var(--m-primary)]"
                />
              </label>

              <label class="flex flex-col gap-1">
                <span class="text-[var(--m-muted)] font-medium">X</span>
                <input
                  type="number"
                  aria-label="Sprite X"
                  data-testid="sprite-x-input"
                  [ngModel]="liveX()"
                  (ngModelChange)="studio.updateSelectedSpriteProps({x: +$event})"
                  class="w-full px-1.5 py-1 rounded-md border border-[var(--m-border-strong)] bg-white tabular-nums"
                />
              </label>

              <label class="flex flex-col gap-1">
                <span class="text-[var(--m-muted)] font-medium">Y</span>
                <input
                  type="number"
                  aria-label="Sprite Y"
                  data-testid="sprite-y-input"
                  [ngModel]="liveY()"
                  (ngModelChange)="studio.updateSelectedSpriteProps({y: +$event})"
                  class="w-full px-1.5 py-1 rounded-md border border-[var(--m-border-strong)] bg-white tabular-nums"
                />
              </label>

              <label class="flex flex-col gap-1">
                <span class="text-[var(--m-muted)] font-medium">Size %</span>
                <input
                  type="number"
                  [ngModel]="target.size"
                  (ngModelChange)="studio.updateSelectedSpriteProps({size: +$event})"
                  class="w-full px-1.5 py-1 rounded-md border border-[var(--m-border-strong)] bg-white tabular-nums"
                />
              </label>

              <label class="flex flex-col gap-1">
                <span class="text-[var(--m-muted)] font-medium">Dir</span>
                <input
                  type="number"
                  [ngModel]="target.direction"
                  (ngModelChange)="studio.updateSelectedSpriteProps({direction: +$event})"
                  class="w-full px-1.5 py-1 rounded-md border border-[var(--m-border-strong)] bg-white tabular-nums"
                />
              </label>
            </div>

            <div class="flex items-center justify-between gap-2 text-xs pt-1">
              <span class="text-[var(--m-muted)] font-medium">Rotation Style</span>
              <select
                aria-label="Rotation style"
                [ngModel]="target.rotationStyle"
                (ngModelChange)="updateRotation($event)"
                class="px-2 py-1 rounded-md border border-[var(--m-border-strong)] bg-white text-[var(--m-ink)]"
              >
                <option value="left-right">Left-Right</option>
                <option value="all around">All Around</option>
                <option value="don't rotate">Don't Rotate</option>
              </select>
            </div>
          } @else {
            <div class="flex flex-wrap gap-2">
              @for (bg of backdrops; track bg.id; let idx = $index) {
                <button
                  type="button"
                  (click)="studio.updateSelectedSpriteProps({currentCostume: idx})"
                  [class]="
                    'px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ' +
                    (target.currentCostume === idx
                      ? 'bg-[var(--m-tint-strong)] border-[var(--m-primary)] text-[var(--m-ink)]'
                      : 'bg-white border-[var(--m-border)] text-[var(--m-muted)] hover:bg-[var(--m-tint)]')
                  "
                >
                  {{ bg.name }}
                </button>
              }
            </div>
          }
        </div>
      }

      <!-- Sprites & Stage Strip -->
      <div class="p-3 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-[var(--m-ink)]">Sprites &amp; Stage</span>
          <button
            type="button"
            (click)="pickerOpen.set(!pickerOpen())"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <span class="material-icons text-[15px]" aria-hidden="true">add</span>
            <span>Add Sprite</span>
          </button>
        </div>

        @if (pickerOpen()) {
          <div class="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[var(--m-tint)] border border-[var(--m-border-strong)]">
            @for (item of themedLibrary(); track item.key) {
              <button
                type="button"
                (click)="addSprite(item.key)"
                class="flex flex-col items-center gap-1 p-2 rounded-lg bg-white hover:bg-[var(--m-tint-strong)] border border-[var(--m-border)] text-xs font-semibold text-[var(--m-ink)] cursor-pointer"
              >
                <img
                  [src]="item.previewUrl"
                  [alt]="item.name"
                  referrerpolicy="no-referrer"
                  class="w-9 h-9 object-contain"
                />
                <span class="truncate w-full text-center text-[11px]">{{ item.name }}</span>
              </button>
            }
          </div>
        }

        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
          @for (t of studio.project().targets; track t.id) {
            <div class="relative group">
              <button
                type="button"
                (click)="studio.selectTarget(t.id)"
                [attr.aria-pressed]="studio.selectedTargetId() === t.id"
                [class]="
                  'w-full flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-colors cursor-pointer ' +
                  (studio.selectedTargetId() === t.id
                    ? 'bg-[var(--m-tint)] border-[var(--m-primary)] ring-1 ring-[var(--m-primary)]'
                    : 'bg-white border-[var(--m-border)] hover:bg-[var(--m-soft)]')
                "
              >
                <img
                  [src]="t.costumes[t.currentCostume]?.dataUrl || t.costumes[0]?.dataUrl"
                  [alt]="t.name"
                  referrerpolicy="no-referrer"
                  class="w-10 h-10 object-contain rounded"
                />
                <span class="text-[11px] font-semibold text-[var(--m-ink)] truncate w-full">
                  {{ t.name }}
                </span>
              </button>

              @if (!t.isStage && spriteCount() > 1) {
                <button
                  type="button"
                  (click)="studio.deleteSprite(t.id)"
                  [attr.aria-label]="'Delete ' + t.name"
                  class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)] flex items-center justify-center text-xs cursor-pointer"
                >
                  ×
                </button>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class SpritePanelComponent {
  readonly studio = inject(StudioService);
  readonly pickerOpen = signal(false);

  readonly backdrops = BUILTIN_BACKDROPS;

  readonly themedLibrary = computed(() => {
    const activeTheme = this.studio.addons().theme ?? 'azure';
    return BUILTIN_SPRITE_LIBRARY.map((item) => {
      const first = item.costumes[0];
      const previewUrl =
        first?.dataFormat === 'svg' && first.rawSvg
          ? svgToDataUrl(recolorSvgAcrossThemes(first.rawSvg, 'azure', activeTheme))
          : first?.dataUrl || '';
      return {
        key: item.key,
        name: item.name,
        previewUrl,
      };
    });
  });

  readonly selected = computed(() => this.studio.selectedTarget());
  readonly spriteCount = computed(
    () => this.studio.project().targets.filter((t) => !t.isStage).length,
  );

  readonly liveX = computed(() => {
    const id = this.studio.selectedTargetId();
    const live = this.studio.vmSnapshot().sprites.find((s) => s.id === id);
    return Math.round(live?.x ?? this.selected()?.x ?? 0);
  });

  readonly liveY = computed(() => {
    const id = this.studio.selectedTargetId();
    const live = this.studio.vmSnapshot().sprites.find((s) => s.id === id);
    return Math.round(live?.y ?? this.selected()?.y ?? 0);
  });

  toggleVisible(current: boolean): void {
    this.studio.updateSelectedSpriteProps({visible: !current});
  }

  updateRotation(style: RotationStyle): void {
    this.studio.updateSelectedSpriteProps({rotationStyle: style});
  }

  addSprite(key: string): void {
    this.studio.addSpriteFromLibrary(key);
    this.pickerOpen.set(false);
  }
}
