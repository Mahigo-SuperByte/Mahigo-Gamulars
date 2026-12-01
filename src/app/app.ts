import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {AddonsModalComponent} from './components/addons-modal.component';
import {BlocklyEditorComponent} from './components/blockly-editor.component';
import {CostumesSoundsPanelComponent} from './components/costumes-sounds-panel.component';
import {CustomApiPanelComponent} from './components/custom-api-panel.component';
import {EsrbBadgeComponent} from './components/esrb-badge.component';
import {ExtensionModalComponent} from './components/extension-modal.component';
import {KudWasmPanelComponent} from './components/kudwasm-panel.component';
import {PlayModeModalComponent} from './components/play-mode-modal.component';
import {SpritePanelComponent} from './components/sprite-panel.component';
import {StageCanvasComponent} from './components/stage-canvas.component';
import {TitleScreenComponent} from './components/title-screen.component';
import {STARTER_PROJECTS} from './engine/starter-projects';
import {EditorTab, StudioService} from './services/studio.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [
    FormsModule,
    TitleScreenComponent,
    BlocklyEditorComponent,
    StageCanvasComponent,
    SpritePanelComponent,
    ExtensionModalComponent,
    AddonsModalComponent,
    KudWasmPanelComponent,
    CustomApiPanelComponent,
    CostumesSoundsPanelComponent,
    PlayModeModalComponent,
    EsrbBadgeComponent,
  ],
  template: `
    @if (studio.screenMode() === 'title') {
      <app-title-screen />
    } @else {
      <div class="min-h-screen flex flex-col bg-[var(--m-bg)] text-[var(--m-ink)]">
        <!-- Studio Top Bar -->
        <header class="bg-[var(--m-header)] text-white px-3 py-1.5 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 border-b border-[var(--m-header-deep)]">
          <div class="flex items-center gap-2 min-w-0 shrink-0">
            <button
              type="button"
              (click)="studio.returnToTitle()"
              aria-label="Return to Mahigo Gamulars Title Screen"
              class="flex items-center gap-1.5 text-left hover:opacity-90 cursor-pointer shrink-0"
            >
              <svg viewBox="0 0 36 36" class="w-7 h-7 shrink-0" aria-hidden="true">
                <rect x="1" y="1" width="34" height="34" rx="9" fill="#FFFFFF" />
                <path
                  d="M9 24 L14 11 L18 19 L22 11 L27 24"
                  fill="none"
                  [attr.stroke]="studio.currentTheme().accentHex"
                  stroke-width="2.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span class="font-display font-bold text-sm tracking-tight whitespace-nowrap">
                Mahigo Gamulars
              </span>
            </button>

            <app-esrb-badge [compact]="true" />

            <input
              type="text"
              aria-label="Project title"
              [ngModel]="studio.project().title"
              (ngModelChange)="studio.updateProjectTitle($event)"
              class="w-28 sm:w-32 px-2 py-1 text-xs font-semibold rounded-md bg-white/15 border border-white/25 text-white placeholder-white/70 focus:outline-none focus:bg-white focus:text-[var(--m-ink)]"
            />

            <select
              aria-label="Switch starter template"
              (change)="onSelectStarter($event)"
              class="hidden xl:block w-24 px-1.5 py-1 text-xs font-semibold rounded-md bg-[var(--m-header-deep)] border border-white/20 text-white cursor-pointer"
            >
              <option value="" selected>Templates...</option>
              @for (s of starters; track s.id) {
                <option [value]="s.id">{{ s.label }}</option>
              }
            </select>
          </div>

          <!-- Center Editor View Switcher -->
          <nav aria-label="Editor tabs" class="flex items-center gap-0.5 bg-[var(--m-header-deep)] p-1 rounded-lg shrink-0">
            @for (tab of tabs; track tab.id) {
              <button
                type="button"
                (click)="studio.activeEditorTab.set(tab.id)"
                [attr.aria-pressed]="studio.activeEditorTab() === tab.id"
                [class]="
                  'px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ' +
                  (studio.activeEditorTab() === tab.id
                    ? 'bg-white text-[var(--m-primary-hover)] shadow-xs'
                    : 'text-white/85 hover:text-white')
                "
              >
                {{ tab.label }}
              </button>
            }
          </nav>

          <!-- Archive & Addon Actions (.SB3 & .GLORY) -->
          <div class="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="open-addons-btn"
              (click)="studio.addonsModalOpen.set(true)"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-[11px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">tune</span>
              <span>Addons</span>
            </button>

            <label class="cursor-pointer inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-[11px] font-semibold text-white transition-colors whitespace-nowrap">
              <span class="material-icons text-[14px]" aria-hidden="true">upload_file</span>
              <span>Import</span>
              <input
                type="file"
                accept=".sb3,.glory,.zip"
                class="sr-only"
                (change)="onImportFile($event)"
              />
            </label>

            <button
              type="button"
              (click)="studio.exportAsSb3()"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-tint)] hover:bg-white text-[var(--m-primary-hover)] text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">download</span>
              <span>Export .SB3</span>
            </button>

            <button
              type="button"
              (click)="studio.exportAsGlory()"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white hover:bg-[var(--m-tint-strong)] text-[var(--m-ink)] text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">archive</span>
              <span>Export .GLORY</span>
            </button>
          </div>
        </header>

        <!-- Studio Split Workspace -->
        <main class="flex-1 p-3 lg:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-[1600px] w-full mx-auto">
          <!-- Left / Primary Editor Pane -->
          <section class="lg:col-span-7 xl:col-span-8 flex flex-col min-h-[540px]">
            @switch (studio.activeEditorTab()) {
              @case ('code') {
                <app-blockly-editor class="flex-1 block" />
              }
              @case ('costumes') {
                <app-costumes-sounds-panel mode="costumes" class="flex-1 block" />
              }
              @case ('sounds') {
                <app-costumes-sounds-panel mode="sounds" class="flex-1 block" />
              }
              @case ('kudwasm') {
                <app-kudwasm-panel class="flex-1 block" />
              }
              @case ('apis') {
                <app-custom-api-panel class="flex-1 block" />
              }
            }
          </section>

          <!-- Right / Stage + Sprites Pane -->
          <aside class="lg:col-span-5 xl:col-span-4 flex flex-col gap-4">
            <app-stage-canvas />
            <app-sprite-panel />
          </aside>
        </main>

        <!-- Notice Toast -->
        @if (studio.statusBanner(); as notice) {
          <div
            role="status"
            data-testid="studio-notice-toast"
            class="fixed bottom-4 right-4 z-40 px-4 py-2.5 rounded-xl bg-[var(--m-ink)] text-white text-xs font-semibold shadow-lg border border-[var(--m-border-strong)]"
          >
            {{ notice }}
          </div>
        }

        <!-- Modals -->
        @if (studio.extensionsModalOpen()) {
          <app-extension-modal />
        }
        @if (studio.addonsModalOpen()) {
          <app-addons-modal />
        }
        @if (studio.playModalOpen()) {
          <app-play-mode-modal />
        }
      </div>
    }
  `,
})
export class App {
  readonly studio = inject(StudioService);
  readonly starters = STARTER_PROJECTS;

  readonly tabs: {id: EditorTab; label: string}[] = [
    {id: 'code', label: 'Code'},
    {id: 'costumes', label: 'Costumes'},
    {id: 'sounds', label: 'Sounds'},
    {id: 'kudwasm', label: 'KudWasm'},
    {id: 'apis', label: 'API & Net'},
  ];

  onSelectStarter(ev: Event): void {
    const select = ev.target as HTMLSelectElement;
    if (select.value) {
      this.studio.loadStarterProject(select.value);
      select.value = '';
    }
  }

  onImportFile(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.studio.importProjectFile(file);
    }
    input.value = '';
  }
}
