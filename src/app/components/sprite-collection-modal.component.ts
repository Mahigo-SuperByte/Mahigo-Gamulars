import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  GloryControlMode,
  GloryDifficultyId,
  SPRITE_BEHAVIOR_OPTIONS,
  SPRITE_COLLECTIONS,
  SpriteCollectionPack,
} from '../engine/glory-game-builder';
import {
  BUILTIN_BACKDROPS,
  BUILTIN_SPRITE_LIBRARY,
  SPRITE_CATEGORIES,
  SpriteBehaviorPreset,
  SpriteCategoryId,
  svgToDataUrl,
} from '../engine/sprite-assets';
import {recolorSvgAcrossThemes} from '../engine/themes';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-sprite-collection-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sprite-collection-title"
      data-testid="sprite-collection-modal"
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div class="w-full max-w-6xl bg-white rounded-2xl border border-[var(--m-border-strong)] shadow-xl flex flex-col overflow-hidden max-h-[92vh]">
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-0.5">
            <h2 id="sprite-collection-title" class="font-display font-bold text-xl text-[var(--m-ink)] tracking-tight">
              Sprite Collection &amp; Make Your Own Glory Game
            </h2>
            <p class="text-xs text-[var(--m-muted)] tabular-nums">
              {{ totalSprites }} illustrated SVG sprites · {{ collections.length }} curated Sprite Collections · Build playable .glory games in seconds
            </p>
          </div>

          <div class="flex items-center gap-3">
            <!-- Mode Tabs -->
            <div class="flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200" role="tablist">
              <button
                type="button"
                role="tab"
                data-testid="tab-glory-collections"
                [attr.aria-selected]="activeTab() === 'collections'"
                (click)="activeTab.set('collections')"
                [class]="
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ' +
                  (activeTab() === 'collections'
                    ? 'bg-white text-[var(--m-primary)] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900')
                "
              >
                <mat-icon class="!text-[16px] !w-4 !h-4 leading-none">auto_fix_high</mat-icon>
                <span>Sprite Collections ({{ collections.length }})</span>
              </button>

              <button
                type="button"
                role="tab"
                data-testid="tab-all-sprites"
                [attr.aria-selected]="activeTab() === 'sprites'"
                (click)="activeTab.set('sprites')"
                [class]="
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ' +
                  (activeTab() === 'sprites'
                    ? 'bg-white text-[var(--m-primary)] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900')
                "
              >
                <mat-icon class="!text-[16px] !w-4 !h-4 leading-none">collections</mat-icon>
                <span>All Sprites ({{ totalSprites }})</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="close-sprite-collection-btn"
              (click)="close()"
              class="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              aria-label="Close Sprite Collection"
            >
              <mat-icon>close</mat-icon>
            </button>
          </div>
        </div>

        <!-- TAB 1: SPRITE COLLECTIONS -> MAKE YOUR OWN GLORY GAME -->
        @if (activeTab() === 'collections') {
          <div class="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <!-- Left: 8 Curated Sprite Collections -->
            <div class="lg:col-span-7 p-5 space-y-4 overflow-y-auto bg-slate-50/50">
              <div class="flex items-baseline justify-between gap-2">
                <h3 class="font-display font-bold text-sm text-[var(--m-ink)]">
                  1. Pick a Sprite Collection Pack
                </h3>
                <span class="text-xs text-[var(--m-muted)]">
                  Bundles hero, treasure, hazard, companion &amp; backdrop
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                @for (pack of themedCollections(); track pack.id) {
                  <button
                    type="button"
                    (click)="selectCollection(pack)"
                    [attr.data-testid]="'collection-card-' + pack.id"
                    [class]="
                      'text-left rounded-xl border p-3.5 transition-all cursor-pointer flex flex-col justify-between gap-3 ' +
                      (selectedCollectionId() === pack.id
                        ? 'bg-[var(--m-tint)] border-[var(--m-primary)] ring-2 ring-[var(--m-primary)]/30 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-[var(--m-border-strong)] hover:bg-[var(--m-soft)]')
                    "
                  >
                    <div class="space-y-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-display font-bold text-sm text-[var(--m-ink)]">
                          {{ pack.name }}
                        </span>
                        @if (selectedCollectionId() === pack.id) {
                          <mat-icon class="!text-[18px] !w-4 !h-4 text-[var(--m-primary)] shrink-0">check_circle</mat-icon>
                        }
                      </div>
                      <div class="text-[11px] font-medium text-[var(--m-muted)]">
                        {{ pack.genre }} · {{ pack.previews.length }} sprites · {{ pack.backdropName }}
                      </div>
                      <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {{ pack.description }}
                      </p>
                    </div>

                    <div class="grid grid-cols-4 gap-1.5 p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                      @for (sp of pack.previews; track sp.key) {
                        <div class="flex flex-col items-center gap-0.5">
                          <img
                            [src]="sp.previewUrl"
                            [alt]="sp.name"
                            referrerpolicy="no-referrer"
                            class="w-9 h-9 object-contain"
                          />
                          <span class="text-[10px] text-slate-600 truncate w-full text-center font-medium">
                            {{ sp.name }}
                          </span>
                        </div>
                      }
                    </div>
                  </button>
                }
              </div>
            </div>

            <!-- Right: Custom Make Your Own Glory Game Composer -->
            <div class="lg:col-span-5 p-5 space-y-4 bg-white overflow-y-auto">
              <div class="flex items-baseline justify-between gap-2">
                <h3 class="font-display font-bold text-sm text-[var(--m-ink)]">
                  2. Customize Your Glory Game
                </h3>
                <span class="text-xs text-[var(--m-muted)]">Swap any role freely</span>
              </div>

              <!-- Game Title -->
              <label class="block space-y-1">
                <span class="text-xs font-semibold text-slate-700">Glory Game Title</span>
                <input
                  type="text"
                  data-testid="glory-title-input"
                  [value]="gameTitle()"
                  (input)="onTitleInput($event)"
                  placeholder="My Glory Game"
                  class="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--m-primary)]"
                />
              </label>

              <!-- 4 Customizable Cast Slots -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                  <span class="text-[11px] font-bold text-slate-700 block">Hero (You Control)</span>
                  <div class="flex items-center gap-2">
                    <img
                      [src]="spritePreviewUrl(heroKey())"
                      [alt]="spriteName(heroKey())"
                      referrerpolicy="no-referrer"
                      class="w-9 h-9 object-contain shrink-0 bg-white rounded-lg border border-slate-200 p-1"
                    />
                    <select
                      data-testid="glory-hero-select"
                      [value]="heroKey()"
                      (change)="onHeroChange($event)"
                      class="flex-1 min-w-0 px-2 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800"
                    >
                      @for (item of spriteLibrary(); track item.key) {
                        <option [value]="item.key">{{ item.name }}</option>
                      }
                    </select>
                  </div>
                </label>

                <label class="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                  <span class="text-[11px] font-bold text-slate-700 block">Collectible (+10 Pts)</span>
                  <div class="flex items-center gap-2">
                    <img
                      [src]="spritePreviewUrl(collectibleKey())"
                      [alt]="spriteName(collectibleKey())"
                      referrerpolicy="no-referrer"
                      class="w-9 h-9 object-contain shrink-0 bg-white rounded-lg border border-slate-200 p-1"
                    />
                    <select
                      data-testid="glory-collectible-select"
                      [value]="collectibleKey()"
                      (change)="onCollectibleChange($event)"
                      class="flex-1 min-w-0 px-2 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800"
                    >
                      @for (item of spriteLibrary(); track item.key) {
                        <option [value]="item.key">{{ item.name }}</option>
                      }
                    </select>
                  </div>
                </label>

                <label class="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                  <span class="text-[11px] font-bold text-slate-700 block">Hazard / Rival (-1 HP)</span>
                  <div class="flex items-center gap-2">
                    <img
                      [src]="spritePreviewUrl(enemyKey())"
                      [alt]="spriteName(enemyKey())"
                      referrerpolicy="no-referrer"
                      class="w-9 h-9 object-contain shrink-0 bg-white rounded-lg border border-slate-200 p-1"
                    />
                    <select
                      data-testid="glory-enemy-select"
                      [value]="enemyKey()"
                      (change)="onEnemyChange($event)"
                      class="flex-1 min-w-0 px-2 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800"
                    >
                      @for (item of spriteLibrary(); track item.key) {
                        <option [value]="item.key">{{ item.name }}</option>
                      }
                    </select>
                  </div>
                </label>

                <label class="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                  <span class="text-[11px] font-bold text-slate-700 block">Bonus Roamer (+20 Pts)</span>
                  <div class="flex items-center gap-2">
                    @if (bonusKey()) {
                      <img
                        [src]="spritePreviewUrl(bonusKey())"
                        [alt]="spriteName(bonusKey())"
                        referrerpolicy="no-referrer"
                        class="w-9 h-9 object-contain shrink-0 bg-white rounded-lg border border-slate-200 p-1"
                      />
                    } @else {
                      <div class="w-9 h-9 shrink-0 bg-white rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400">
                        None
                      </div>
                    }
                    <select
                      data-testid="glory-bonus-select"
                      [value]="bonusKey()"
                      (change)="onBonusChange($event)"
                      class="flex-1 min-w-0 px-2 py-1.5 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800"
                    >
                      <option value="">None (3 Sprites)</option>
                      @for (item of spriteLibrary(); track item.key) {
                        <option [value]="item.key">{{ item.name }}</option>
                      }
                    </select>
                  </div>
                </label>
              </div>

              <!-- Stage Backdrop Selector -->
              <label class="block p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                <span class="text-[11px] font-bold text-slate-700 block">Stage Backdrop</span>
                <div class="flex items-center gap-3">
                  <img
                    [src]="backdropPreviewUrl(backdropId())"
                    [alt]="backdropName(backdropId())"
                    referrerpolicy="no-referrer"
                    class="w-16 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                  />
                  <select
                    data-testid="glory-backdrop-select"
                    [value]="backdropId()"
                    (change)="onBackdropChange($event)"
                    class="flex-1 px-2.5 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800"
                  >
                    @for (bg of backdrops; track bg.id) {
                      <option [value]="bg.id">{{ bg.name }}</option>
                    }
                  </select>
                </div>
              </label>

              <!-- Control Style -->
              <div class="space-y-1.5">
                <span class="text-xs font-semibold text-slate-700 block">Player Controls</span>
                <div class="grid grid-cols-2 gap-1.5">
                  @for (mode of controlModes; track mode.id) {
                    <button
                      type="button"
                      (click)="controlMode.set(mode.id)"
                      [attr.data-testid]="'control-mode-' + mode.id"
                      [class]="
                        'px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ' +
                        (controlMode() === mode.id
                          ? 'bg-[var(--m-tint)] border-[var(--m-primary)] text-[var(--m-ink)] font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 font-medium')
                      "
                    >
                      <div class="text-xs">{{ mode.label }}</div>
                      <div class="text-[10px] text-slate-500">{{ mode.hint }}</div>
                    </button>
                  }
                </div>
              </div>

              <!-- Speed & Win Score -->
              <div class="grid grid-cols-2 gap-3">
                <div class="space-y-1">
                  <span class="text-xs font-semibold text-slate-700 block">Enemy Speed</span>
                  <div class="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                    @for (lvl of difficulties; track lvl.id) {
                      <button
                        type="button"
                        (click)="difficulty.set(lvl.id)"
                        [class]="
                          'flex-1 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ' +
                          (difficulty() === lvl.id
                            ? 'bg-white text-[var(--m-primary)] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900')
                        "
                      >
                        {{ lvl.label }}
                      </button>
                    }
                  </div>
                </div>

                <div class="space-y-1">
                  <span class="text-xs font-semibold text-slate-700 block">Win Target Score</span>
                  <div class="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                    @for (goal of goalOptions; track goal) {
                      <button
                        type="button"
                        (click)="targetScore.set(goal)"
                        [class]="
                          'flex-1 py-1 rounded text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ' +
                          (targetScore() === goal
                            ? 'bg-white text-[var(--m-primary)] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900')
                        "
                      >
                        {{ goal }}
                      </button>
                    }
                  </div>
                </div>
              </div>

              <!-- Primary Actions -->
              <div class="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  data-testid="build-glory-edit-btn"
                  (click)="createGloryGame(false)"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[var(--m-tint)] border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
                >
                  <mat-icon class="!text-[17px] !w-4 !h-4 leading-none">build</mat-icon>
                  <span>Create &amp; Edit in Studio</span>
                </button>

                <button
                  type="button"
                  data-testid="build-glory-play-btn"
                  (click)="createGloryGame(true)"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold shadow-sm cursor-pointer transition-colors whitespace-nowrap"
                >
                  <mat-icon class="!text-[17px] !w-4 !h-4 leading-none">play_arrow</mat-icon>
                  <span>Create &amp; Play Now</span>
                </button>
              </div>
            </div>
          </div>
        } @else {
          <!-- TAB 2: ALL 28 SPRITES LIBRARY -->
          <div class="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1">
              <button
                type="button"
                data-testid="sprite-cat-all"
                (click)="selectedCategory.set('all')"
                [class]="
                  'px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ' +
                  (selectedCategory() === 'all'
                    ? 'bg-[var(--m-primary)] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/70')
                "
              >
                All ({{ totalSprites }})
              </button>
              @for (cat of categories; track cat.id) {
                <button
                  type="button"
                  [attr.data-testid]="'sprite-cat-' + cat.id"
                  (click)="selectedCategory.set(cat.id)"
                  [class]="
                    'px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ' +
                    (selectedCategory() === cat.id
                      ? 'bg-[var(--m-primary)] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/70')
                  "
                >
                  {{ cat.label }}
                </button>
              }
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <label class="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <span class="font-semibold whitespace-nowrap">Script:</span>
                <select
                  data-testid="sprite-behavior-select"
                  [value]="selectedBehavior()"
                  (change)="onBehaviorChange($event)"
                  class="px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-800"
                >
                  <option value="auto">Auto (Recommended)</option>
                  @for (b of behaviorOptions; track b.id) {
                    <option [value]="b.id">{{ b.label }}</option>
                  }
                </select>
              </label>

              <div class="relative">
                <label for="sprite-search-input" class="sr-only">Search sprites</label>
                <mat-icon class="!text-[16px] !w-4 !h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  search
                </mat-icon>
                <input
                  id="sprite-search-input"
                  type="search"
                  data-testid="sprite-search-input"
                  [value]="spriteSearch()"
                  (input)="onSearchInput($event)"
                  placeholder="Search sprites..."
                  class="w-44 sm:w-56 pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--m-primary)]"
                />
              </div>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-6 bg-white">
            @if (filteredSprites().length === 0) {
              <div class="py-12 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50 text-sm text-slate-600">
                No sprites match "{{ spriteSearch() }}". Try clearing your search filter.
              </div>
            } @else {
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                @for (item of filteredSprites(); track item.key) {
                  <div
                    [class]="
                      'rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ' +
                      (isBatchSelected(item.key)
                        ? 'bg-[var(--m-tint)] border-[var(--m-primary)]'
                        : 'bg-slate-50/70 border-slate-200 hover:border-[var(--m-border-strong)] hover:bg-white')
                    "
                  >
                    <div class="flex items-start justify-between gap-1">
                      <span class="text-[10px] font-medium text-slate-500">
                        {{ item.costumes.length }} {{ item.costumes.length === 1 ? 'frame' : 'frames' }}
                      </span>
                      <button
                        type="button"
                        (click)="toggleBatchSelect(item.key)"
                        [attr.aria-pressed]="isBatchSelected(item.key)"
                        [attr.aria-label]="'Select ' + item.name + ' for batch add'"
                        [class]="
                          'w-5 h-5 rounded border flex items-center justify-center text-xs cursor-pointer ' +
                          (isBatchSelected(item.key)
                            ? 'bg-[var(--m-primary)] border-[var(--m-primary)] text-white'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400')
                        "
                      >
                        ✓
                      </button>
                    </div>

                    <div class="flex flex-col items-center text-center gap-1.5">
                      <img
                        [src]="item.previewUrl"
                        [alt]="item.name"
                        referrerpolicy="no-referrer"
                        class="w-14 h-14 object-contain"
                      />
                      <div class="font-display font-bold text-xs text-[var(--m-ink)]">
                        {{ item.name }}
                      </div>
                      <p class="text-[10px] text-slate-500 line-clamp-2 leading-snug">
                        {{ item.tagline }}
                      </p>
                    </div>

                    <button
                      type="button"
                      [attr.data-testid]="'sprite-lib-add-' + item.key"
                      (click)="addSingleSprite(item.key, item.recommendedBehavior)"
                      class="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[var(--m-primary)] hover:text-white border border-slate-300 hover:border-[var(--m-primary)] text-xs font-bold text-slate-800 cursor-pointer transition-colors"
                    >
                      <mat-icon class="!text-[15px] !w-4 !h-4 leading-none">add</mat-icon>
                      <span>Add to Stage</span>
                    </button>
                  </div>
                }
              </div>
            }
          </div>

          @if (batchSelectedKeys().length > 0) {
            <div class="px-6 py-3 border-t border-slate-200 bg-[var(--m-tint)] flex flex-wrap items-center justify-between gap-3">
              <span class="text-xs font-bold text-[var(--m-ink)] tabular-nums">
                {{ batchSelectedKeys().length }} sprites selected for Stage
              </span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="batchSelectedKeys.set([])"
                  class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  data-testid="add-selected-sprites-btn"
                  (click)="addBatchSprites()"
                  class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold cursor-pointer"
                >
                  <mat-icon class="!text-[16px] !w-4 !h-4 leading-none">playlist_add</mat-icon>
                  <span>Add {{ batchSelectedKeys().length }} Sprites to Stage</span>
                </button>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class SpriteCollectionModalComponent {
  readonly studio = inject(StudioService);

  readonly activeTab = signal<'collections' | 'sprites'>('collections');
  readonly selectedCategory = signal<SpriteCategoryId | 'all'>('all');
  readonly spriteSearch = signal<string>('');
  readonly selectedBehavior = signal<SpriteBehaviorPreset | 'auto'>('auto');
  readonly batchSelectedKeys = signal<string[]>([]);

  readonly selectedCollectionId = signal<string>(SPRITE_COLLECTIONS[0].id);
  readonly gameTitle = signal<string>(SPRITE_COLLECTIONS[0].defaultTitle);
  readonly heroKey = signal<string>(SPRITE_COLLECTIONS[0].heroKey);
  readonly collectibleKey = signal<string>(SPRITE_COLLECTIONS[0].collectibleKey);
  readonly enemyKey = signal<string>(SPRITE_COLLECTIONS[0].enemyKey);
  readonly bonusKey = signal<string>(SPRITE_COLLECTIONS[0].bonusKey);
  readonly backdropId = signal<string>(SPRITE_COLLECTIONS[0].backdropId);
  readonly controlMode = signal<GloryControlMode>(SPRITE_COLLECTIONS[0].defaultControlMode);
  readonly difficulty = signal<GloryDifficultyId>('arcade');
  readonly targetScore = signal<number>(100);

  readonly collections = SPRITE_COLLECTIONS;
  readonly categories = SPRITE_CATEGORIES;
  readonly backdrops = BUILTIN_BACKDROPS;
  readonly behaviorOptions = SPRITE_BEHAVIOR_OPTIONS;
  readonly totalSprites = BUILTIN_SPRITE_LIBRARY.length;

  readonly controlModes: {id: GloryControlMode; label: string; hint: string}[] = [
    {id: 'arrows_wasd', label: 'Arrows + WASD', hint: '4-way steer + Space burst'},
    {id: 'platformer', label: 'Platformer Jump', hint: 'Run + Space leap boost'},
    {id: 'shooter', label: 'Space Shooter', hint: 'Dodge + Space laser +5'},
    {id: 'mouse', label: 'Mouse Follow', hint: 'Sprite tracks cursor'},
  ];

  readonly difficulties: {id: GloryDifficultyId; label: string}[] = [
    {id: 'chill', label: 'Chill'},
    {id: 'arcade', label: 'Arcade'},
    {id: 'turbo', label: 'Turbo'},
  ];

  readonly goalOptions = [50, 100, 200];

  readonly spriteLibrary = computed(() => {
    const activeTheme = this.studio.addons().theme ?? 'azure';
    return BUILTIN_SPRITE_LIBRARY.map((entry) => {
      const first = entry.costumes[0];
      const previewUrl =
        first?.dataFormat === 'svg' && first.rawSvg
          ? svgToDataUrl(recolorSvgAcrossThemes(first.rawSvg, 'azure', activeTheme))
          : first?.dataUrl || '';
      return {
        ...entry,
        previewUrl,
      };
    });
  });

  readonly filteredSprites = computed(() => {
    const cat = this.selectedCategory();
    const q = this.spriteSearch().trim().toLowerCase();
    return this.spriteLibrary().filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.tagline.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  });

  readonly themedCollections = computed(() => {
    const lib = this.spriteLibrary();
    return SPRITE_COLLECTIONS.map((pack) => {
      const bg = BUILTIN_BACKDROPS.find((b) => b.id === pack.backdropId) ?? BUILTIN_BACKDROPS[0];
      const previews = pack.spriteKeys.map((key) => {
        const found = lib.find((s) => s.key === key) ?? lib[0];
        return {key: found.key, name: found.name, previewUrl: found.previewUrl};
      });
      return {
        ...pack,
        backdropName: bg.name,
        previews,
      };
    });
  });

  spritePreviewUrl(key: string): string {
    return this.spriteLibrary().find((s) => s.key === key)?.previewUrl ?? '';
  }

  spriteName(key: string): string {
    return this.spriteLibrary().find((s) => s.key === key)?.name ?? 'Sprite';
  }

  backdropPreviewUrl(id: string): string {
    const bg = BUILTIN_BACKDROPS.find((b) => b.id === id) ?? BUILTIN_BACKDROPS[0];
    return bg.dataUrl;
  }

  backdropName(id: string): string {
    return (BUILTIN_BACKDROPS.find((b) => b.id === id) ?? BUILTIN_BACKDROPS[0]).name;
  }

  selectCollection(pack: SpriteCollectionPack): void {
    this.selectedCollectionId.set(pack.id);
    this.gameTitle.set(pack.defaultTitle);
    this.heroKey.set(pack.heroKey);
    this.collectibleKey.set(pack.collectibleKey);
    this.enemyKey.set(pack.enemyKey);
    this.bonusKey.set(pack.bonusKey);
    this.backdropId.set(pack.backdropId);
    this.controlMode.set(pack.defaultControlMode);
  }

  onTitleInput(ev: Event): void {
    const val = (ev.target as HTMLInputElement).value;
    this.gameTitle.set(val);
  }

  onHeroChange(ev: Event): void {
    this.heroKey.set((ev.target as HTMLSelectElement).value);
  }

  onCollectibleChange(ev: Event): void {
    this.collectibleKey.set((ev.target as HTMLSelectElement).value);
  }

  onEnemyChange(ev: Event): void {
    this.enemyKey.set((ev.target as HTMLSelectElement).value);
  }

  onBonusChange(ev: Event): void {
    this.bonusKey.set((ev.target as HTMLSelectElement).value);
  }

  onBackdropChange(ev: Event): void {
    this.backdropId.set((ev.target as HTMLSelectElement).value);
  }

  onBehaviorChange(ev: Event): void {
    this.selectedBehavior.set((ev.target as HTMLSelectElement).value as SpriteBehaviorPreset | 'auto');
  }

  onSearchInput(ev: Event): void {
    this.spriteSearch.set((ev.target as HTMLInputElement).value);
  }

  createGloryGame(openPlayMode: boolean): void {
    this.studio.buildAndLoadGloryGame(
      {
        title: this.gameTitle().trim() || 'My Glory Game',
        collectionId: this.selectedCollectionId(),
        heroKey: this.heroKey(),
        collectibleKey: this.collectibleKey(),
        enemyKey: this.enemyKey(),
        bonusKey: this.bonusKey() || undefined,
        backdropId: this.backdropId(),
        controlMode: this.controlMode(),
        difficulty: this.difficulty(),
        targetScore: this.targetScore(),
      },
      openPlayMode,
    );
  }

  addSingleSprite(key: string, recommended: SpriteBehaviorPreset): void {
    const chosen = this.selectedBehavior() === 'auto' ? recommended : (this.selectedBehavior() as SpriteBehaviorPreset);
    this.studio.addSpriteFromLibrary(key, chosen);
    this.close();
  }

  isBatchSelected(key: string): boolean {
    return this.batchSelectedKeys().includes(key);
  }

  toggleBatchSelect(key: string): void {
    this.batchSelectedKeys.update((list) =>
      list.includes(key) ? list.filter((k) => k !== key) : [...list, key],
    );
  }

  addBatchSprites(): void {
    const keys = this.batchSelectedKeys();
    const override = this.selectedBehavior();
    for (const k of keys) {
      const entry = BUILTIN_SPRITE_LIBRARY.find((s) => s.key === k);
      const behavior = override === 'auto' ? (entry?.recommendedBehavior ?? 'basic') : (override as SpriteBehaviorPreset);
      this.studio.addSpriteFromLibrary(k, behavior);
    }
    this.batchSelectedKeys.set([]);
    this.close();
  }

  close(): void {
    this.studio.spriteCollectionModalOpen.set(false);
  }
}
