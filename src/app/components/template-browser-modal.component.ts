import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  TEMPLATE_CATEGORIES,
  TOTAL_TEMPLATE_COUNT,
  filterTemplateCatalog,
} from '../engine/template-catalog';
import {TemplateCatalogEntry, TemplateCategoryId, TemplateDifficulty} from '../engine/types';
import {StudioService} from '../services/studio.service';

const PAGE_SIZE = 24;

@Component({
  selector: 'app-template-browser-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-browser-title"
      class="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      data-testid="template-browser-modal"
    >
      <div class="w-full max-w-6xl bg-white rounded-2xl border border-[var(--m-border-strong)] shadow-xl flex flex-col overflow-hidden max-h-[92vh]">
        <!-- Top Header -->
        <div class="px-6 py-4 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-0.5">
            <h2 id="template-browser-title" class="font-display font-bold text-xl text-[var(--m-ink)] tracking-tight">
              Project Template Library
            </h2>
            <p class="text-xs text-[var(--m-muted)] tabular-nums">
              {{ totalCount }} playable Scratch SB3 &amp; .glory templates across {{ categories.length }} categories
            </p>
          </div>

          <div class="flex items-center gap-3">
            <div class="relative">
              <label for="template-search-input" class="sr-only">Search 500 templates</label>
              <mat-icon class="text-[18px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
                search
              </mat-icon>
              <input
                id="template-search-input"
                type="search"
                data-testid="template-search-input"
                [value]="searchQuery()"
                (input)="onSearchChange($any($event.target).value)"
                placeholder="Search 500 templates (e.g. 3D, Mandala, Space)..."
                class="w-64 sm:w-80 pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--m-primary)]"
              />
            </div>

            <button
              type="button"
              (click)="close()"
              data-testid="close-template-browser-btn"
              class="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              aria-label="Close Template Library"
            >
              <mat-icon>close</mat-icon>
            </button>
          </div>
        </div>

        <!-- Category & Difficulty Filter Toolbar -->
        <div class="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Template categories">
            <button
              type="button"
              (click)="selectCategory('all')"
              data-testid="cat-filter-all"
              [class]="
                'px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ' +
                (selectedCategory() === 'all'
                  ? 'bg-[var(--m-primary)] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200/70')
              "
            >
              All ({{ totalCount }})
            </button>
            @for (cat of categories; track cat.id) {
              <button
                type="button"
                (click)="selectCategory(cat.id)"
                [attr.data-testid]="'cat-filter-' + cat.id"
                [class]="
                  'px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ' +
                  (selectedCategory() === cat.id
                    ? 'bg-[var(--m-primary)] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/70')
                "
              >
                {{ cat.label }}
              </button>
            }
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <label for="template-difficulty-select" class="text-xs font-medium text-slate-600 whitespace-nowrap">
              Level
            </label>
            <select
              id="template-difficulty-select"
              [value]="selectedDifficulty()"
              (change)="onDifficultyChange($any($event.target).value)"
              class="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Creator">Creator</option>
            </select>
          </div>
        </div>

        <!-- Template Grid -->
        <div class="flex-1 overflow-y-auto p-6 bg-white">
          @if (pagedEntries().length === 0) {
            <div class="py-16 text-center space-y-2 border border-dashed border-slate-300 rounded-xl bg-slate-50">
              <mat-icon class="text-3xl text-slate-400">search_off</mat-icon>
              <p class="text-sm font-semibold text-slate-700">No matching project templates found</p>
              <p class="text-xs text-slate-500">Try clearing your search or switching back to All categories.</p>
              <button
                type="button"
                (click)="resetFilters()"
                class="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--m-primary)] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          } @else {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              @for (entry of pagedEntries(); track entry.id) {
                <button
                  type="button"
                  (click)="launchTemplate(entry)"
                  [attr.data-testid]="'template-card-' + entry.id"
                  class="text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-[var(--m-primary)] hover:bg-[var(--m-tint)]/45 transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
                >
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                      <span>#{{ formatIndex(entry.index) }} · {{ entry.categoryLabel }}</span>
                      <span class="font-medium text-slate-600">{{ entry.difficulty }}</span>
                    </div>

                    <h3 class="font-display font-bold text-sm text-[var(--m-ink)] group-hover:text-[var(--m-primary-hover)] transition-colors truncate">
                      {{ entry.title }}
                    </h3>

                    <p class="text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {{ entry.description }}
                    </p>
                  </div>

                  <div class="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span class="truncate">{{ entry.extensions.join(' · ') }}</span>
                    <span class="inline-flex items-center gap-0.5 font-semibold text-[var(--m-primary-hover)] whitespace-nowrap shrink-0">
                      <span>Open</span>
                      <mat-icon class="text-[15px] leading-none" aria-hidden="true">arrow_forward</mat-icon>
                    </span>
                  </div>
                </button>
              }
            </div>
          }
        </div>

        <!-- Pagination Footer -->
        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="text-xs text-slate-600 tabular-nums">
            Showing <strong class="text-slate-900">{{ rangeStart() }}–{{ rangeEnd() }}</strong> of
            <strong class="text-slate-900">{{ filteredEntries().length }}</strong> matching templates
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="prevPage()"
              [disabled]="currentPage() <= 1"
              data-testid="template-prev-page-btn"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-45 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <mat-icon class="text-[16px]" aria-hidden="true">chevron_left</mat-icon>
              <span>Previous</span>
            </button>

            <span class="px-2 text-xs font-semibold text-slate-700 tabular-nums">
              Page {{ currentPage() }} / {{ totalPages() }}
            </span>

            <button
              type="button"
              (click)="nextPage()"
              [disabled]="currentPage() >= totalPages()"
              data-testid="template-next-page-btn"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-45 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <span>Next</span>
              <mat-icon class="text-[16px]" aria-hidden="true">chevron_right</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class TemplateBrowserModalComponent {
  readonly studio = inject(StudioService);
  readonly categories = TEMPLATE_CATEGORIES;
  readonly totalCount = TOTAL_TEMPLATE_COUNT;

  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<TemplateCategoryId | 'all'>('all');
  readonly selectedDifficulty = signal<TemplateDifficulty | 'all'>('all');
  readonly currentPage = signal<number>(1);

  readonly filteredEntries = computed(() =>
    filterTemplateCatalog(this.searchQuery(), this.selectedCategory(), this.selectedDifficulty()),
  );

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredEntries().length / PAGE_SIZE)),
  );

  readonly pagedEntries = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * PAGE_SIZE;
    return this.filteredEntries().slice(start, start + PAGE_SIZE);
  });

  readonly rangeStart = computed(() => {
    if (this.filteredEntries().length === 0) return 0;
    const page = Math.min(this.currentPage(), this.totalPages());
    return (page - 1) * PAGE_SIZE + 1;
  });

  readonly rangeEnd = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    return Math.min(page * PAGE_SIZE, this.filteredEntries().length);
  });

  formatIndex(n: number): string {
    return String(n).padStart(3, '0');
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
  }

  selectCategory(cat: TemplateCategoryId | 'all'): void {
    this.selectedCategory.set(cat);
    this.currentPage.set(1);
  }

  onDifficultyChange(value: string): void {
    this.selectedDifficulty.set((value as TemplateDifficulty | 'all') || 'all');
    this.currentPage.set(1);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('all');
    this.selectedDifficulty.set('all');
    this.currentPage.set(1);
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((p) => p - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((p) => p + 1);
    }
  }

  launchTemplate(entry: TemplateCatalogEntry): void {
    this.studio.enterStudio(entry.id);
    this.studio.templatesModalOpen.set(false);
    this.studio.showNotice(`Loaded template #${entry.index}: ${entry.title}`);
  }

  close(): void {
    this.studio.templatesModalOpen.set(false);
  }
}
