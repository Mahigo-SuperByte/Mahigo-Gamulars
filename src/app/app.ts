import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {AboutPageComponent} from './components/about-page.component';
import {AboutPageComponent} from './components/about-page.component';
import {AboutPageComponent} from './components/about-page.component';
import {AddonsModalComponent} from './components/addons-modal.component';
import {AiModalComponent} from './components/ai-modal.component';
import {AuthModalComponent} from './components/auth-modal.component';
import {BlocklyEditorComponent} from './components/blockly-editor.component';
import {CodeEditorComponent} from './components/code-editor.component';
import {CostumesSoundsPanelComponent} from './components/costumes-sounds-panel.component';
import {CustomApiPanelComponent} from './components/custom-api-panel.component';
import {EsrbBadgeComponent} from './components/esrb-badge.component';
import {ExtensionModalComponent} from './components/extension-modal.component';
import {KudWasmPanelComponent} from './components/kudwasm-panel.component';
import {PlayModeModalComponent} from './components/play-mode-modal.component';
import {SpriteCollectionModalComponent} from './components/sprite-collection-modal.component';
import {SpritePanelComponent} from './components/sprite-panel.component';
import {StageCanvasComponent} from './components/stage-canvas.component';
import {TemplateBrowserModalComponent} from './components/template-browser-modal.component';
import {TitleScreenComponent} from './components/title-screen.component';
import {WorkflowEditorComponent} from './components/workflow-editor.component';
import {TOTAL_TEMPLATE_COUNT} from './engine/template-catalog';
import {AuthService} from './services/auth.service';
import {EditorTab, StudioService} from './services/studio.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [
    FormsModule,
    TitleScreenComponent,
    AboutPageComponent,
    BlocklyEditorComponent,
    WorkflowEditorComponent,
    CodeEditorComponent,
    StageCanvasComponent,
    SpritePanelComponent,
    ExtensionModalComponent,
    AddonsModalComponent,
    KudWasmPanelComponent,
    CustomApiPanelComponent,
    CostumesSoundsPanelComponent,
    PlayModeModalComponent,
    EsrbBadgeComponent,
    AiModalComponent,
    AuthModalComponent,
    TemplateBrowserModalComponent,
    SpriteCollectionModalComponent,
  ],
  template: `
    @if (studio.screenMode() === 'title') {
      <app-title-screen />
    } @else if (studio.screenMode() === 'about') {
      <app-about-page />
    } @else {
      <div class="min-h-screen flex flex-col bg-[var(--m-bg)] text-[var(--m-ink)]">
        <!-- Studio Top Bar -->
        <header class="bg-[var(--m-header)] text-white px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1.5 border-b border-[var(--m-header-deep)]">
          <div class="flex items-center gap-1.5 min-w-0 shrink-0">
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
              <span class="font-display font-bold text-xs xl:text-sm tracking-tight whitespace-nowrap">
                Mahigo Gamulars
              </span>
            </button>

            <app-esrb-badge [compact]="true" />

            <input
              type="text"
              aria-label="Project title"
              [ngModel]="studio.project().title"
              (ngModelChange)="studio.updateProjectTitle($event)"
              class="w-24 xl:w-28 px-2 py-1 text-xs font-semibold rounded-md bg-white/15 border border-white/25 text-white placeholder-white/70 focus:outline-none focus:bg-white focus:text-[var(--m-ink)]"
            />

            <button
              type="button"
              (click)="studio.templatesModalOpen.set(true)"
              data-testid="studio-templates-btn"
              class="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold rounded-md bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-white cursor-pointer whitespace-nowrap tabular-nums"
              title="Browse 500 Project Templates"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">grid_view</span>
              <span>{{ totalTemplates }}</span>
            </button>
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

          <!-- Workspace Space / Layout Mode Selector (Standard / Large Code / Largest Code) on ultra-wide -->
          <div class="hidden 2xl:flex items-center gap-0.5 bg-[var(--m-header-deep)] p-0.5 rounded-lg shrink-0 border border-white/10" title="Workspace Layout Size">
            <button
              type="button"
              data-testid="layout-standard-btn"
              (click)="studio.setWorkspaceLayout('standard')"
              [attr.aria-pressed]="studio.workspaceLayout() === 'standard'"
              [class]="
                'inline-flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
                (studio.workspaceLayout() === 'standard'
                  ? 'bg-white text-[var(--m-primary-hover)] shadow-xs font-bold'
                  : 'text-white/80 hover:text-white')
              "
              title="Standard Split View (Default)"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">view_column</span>
              <span>Split</span>
            </button>

            <button
              type="button"
              data-testid="layout-large-btn"
              (click)="studio.setWorkspaceLayout('large')"
              [attr.aria-pressed]="studio.workspaceLayout() === 'large'"
              [class]="
                'inline-flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
                (studio.workspaceLayout() === 'large'
                  ? 'bg-white text-[var(--m-primary-hover)] shadow-xs font-bold'
                  : 'text-white/80 hover:text-white')
              "
              title="Large Code View (Small Stage)"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">view_sidebar</span>
              <span>Large</span>
            </button>

            <button
              type="button"
              data-testid="layout-largest-btn"
              (click)="studio.setWorkspaceLayout('largest')"
              [attr.aria-pressed]="studio.workspaceLayout() === 'largest'"
              [class]="
                'inline-flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ' +
                (studio.workspaceLayout() === 'largest'
                  ? 'bg-white text-[var(--m-primary-hover)] shadow-xs font-bold'
                  : 'text-white/80 hover:text-white')
              "
              title="Largest Code View (Maximized 100% Full Width Code Canvas)"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">fullscreen</span>
              <span>Largest</span>
            </button>
          </div>

          <!-- Archive, Account & Addon Actions (.SB3 & .GLORY) -->
          <div class="flex flex-wrap items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="open-addons-btn"
              (click)="studio.addonsModalOpen.set(true)"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-[11px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              title="Settings: Workflow API, Coding API, Themes & Addons"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">settings</span>
              <span>Settings</span>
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

            <!-- Save Project Button -->
            <button
              type="button"
              (click)="onQuickSave()"
              data-testid="header-save-project-btn"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              title="Save project to Account and IndexedDB"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">save</span>
              <span>Save</span>
            </button>

            <!-- Online Showcase & Publish Button -->
            <button
              type="button"
              (click)="auth.openAuthModal('community')"
              data-testid="header-publish-online-btn"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-white text-[11px] font-bold transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              title="Publish project to Online Community Server"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">public</span>
              <span>Online Showcase</span>
            </button>

            <!-- Auth Sign In / User Profile Button -->
            @if (auth.currentUser(); as user) {
              <button
                type="button"
                (click)="auth.openAuthModal('projects')"
                data-testid="header-account-btn"
                class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                title="Account & Saved Projects"
              >
                <span>{{ user.avatar || '⭐' }}</span>
                <span class="max-w-[70px] truncate font-bold">{{ user.username }}</span>
              </button>
            } @else {
              <button
                type="button"
                (click)="auth.openAuthModal('signin')"
                data-testid="auth-login-btn"
                class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 border border-white/30 text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                title="Sign in or Sign up to Save Projects"
              >
                <span class="material-icons text-[14px]" aria-hidden="true">account_circle</span>
                <span>Sign In</span>
              </button>
            }

            <button
              type="button"
              (click)="studio.openAboutUs()"
              data-testid="studio-about-btn"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              title="About Mahigo Gamulars, Fluxer Social Media &amp; Contact Us"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">info</span>
              <span>About Us</span>
            </button>

            <button
              type="button"
              (click)="studio.openAboutUs()"
              data-testid="studio-about-btn"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              title="About Mahigo Gamulars, Fluxer Social Media &amp; Contact Us"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">info</span>
              <span>About Us</span>
            </button>

            <button
              type="button"
              (click)="studio.openAboutUs()"
              data-testid="studio-about-btn"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-header-deep)] hover:opacity-90 border border-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              title="About Mahigo Gamulars, Fluxer Social Media &amp; Contact Us"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">info</span>
              <span>About Us</span>
            </button>

            <button
              type="button"
              (click)="studio.aiModalOpen.set(true)"
              data-testid="open-ai-modal-btn"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shadow-xs"
              title="Open AI Assistant & CDN Engine (Zero API Key)"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">auto_awesome</span>
              <span>AI CDN</span>
            </button>

            <button
              type="button"
              (click)="studio.exportAsSb3()"
              title="Export .SB3 Archive"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[var(--m-tint)] hover:bg-white text-[var(--m-primary-hover)] text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">download</span>
              <span>.SB3</span>
            </button>

            <button
              type="button"
              (click)="studio.exportAsGlory()"
              title="Export .GLORY Archive"
              class="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white hover:bg-[var(--m-tint-strong)] text-[var(--m-ink)] text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <span class="material-icons text-[14px]" aria-hidden="true">archive</span>
              <span>.GLORY</span>
            </button>
          </div>
        </header>

        <!-- Dynamic Studio Workspace (Standard / Large / Largest) -->
        <main
          [class]="
            'flex-1 transition-all ' +
            (studio.workspaceLayout() === 'largest'
              ? 'p-2 lg:p-3 w-full max-w-none flex flex-col'
              : studio.workspaceLayout() === 'large'
                ? 'p-2.5 lg:p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 max-w-none w-full mx-auto'
                : 'p-3 lg:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-[1600px] w-full mx-auto')
          "
        >
          <!-- Primary Editor Pane (Code / Costumes / Sounds / KudWasm / APIs) -->
          <section
            [class]="
              'flex flex-col transition-all ' +
              (studio.workspaceLayout() === 'largest'
                ? 'w-full flex-1 min-h-[calc(100vh-125px)]'
                : studio.workspaceLayout() === 'large'
                  ? 'lg:col-span-9 xl:col-span-10 min-h-[580px]'
                  : 'lg:col-span-7 xl:col-span-8 min-h-[540px]')
            "
          >
            @switch (studio.activeEditorTab()) {
              @case ('code') {
                <div class="flex flex-col flex-1 gap-2 min-h-0">
                  <!-- Programming Mode Switch: Workflow | Blocks | Coding -->
                  <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[var(--m-surface)] border border-[var(--m-border)] shadow-xs">
                    <div
                      role="group"
                      aria-label="Programming mode switch"
                      class="inline-flex items-center gap-1 bg-[var(--m-soft)] p-1 rounded-lg border border-[var(--m-border)]"
                    >
                      <button
                        type="button"
                        data-testid="mode-switch-workflow"
                        (click)="studio.setProgrammingMode('workflow')"
                        [attr.aria-pressed]="studio.programmingMode() === 'workflow'"
                        [class]="
                          'inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ' +
                          (studio.programmingMode() === 'workflow'
                            ? 'bg-[var(--m-primary)] text-white shadow-xs'
                            : 'text-[var(--m-muted)] hover:text-[var(--m-ink)] hover:bg-white')
                        "
                      >
                        <span class="material-icons text-[15px]" aria-hidden="true">hub</span>
                        <span>Workflow</span>
                      </button>

                      <button
                        type="button"
                        data-testid="mode-switch-blocks"
                        (click)="studio.setProgrammingMode('blocks')"
                        [attr.aria-pressed]="studio.programmingMode() === 'blocks'"
                        [class]="
                          'inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ' +
                          (studio.programmingMode() === 'blocks'
                            ? 'bg-[var(--m-primary)] text-white shadow-xs'
                            : 'text-[var(--m-muted)] hover:text-[var(--m-ink)] hover:bg-white')
                        "
                      >
                        <span class="material-icons text-[15px]" aria-hidden="true">extension</span>
                        <span>Blocks</span>
                      </button>

                      <button
                        type="button"
                        data-testid="mode-switch-coding"
                        (click)="studio.setProgrammingMode('coding')"
                        [attr.aria-pressed]="studio.programmingMode() === 'coding'"
                        [class]="
                          'inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ' +
                          (studio.programmingMode() === 'coding'
                            ? 'bg-[var(--m-primary)] text-white shadow-xs'
                            : 'text-[var(--m-muted)] hover:text-[var(--m-ink)] hover:bg-white')
                        "
                      >
                        <span class="material-icons text-[15px]" aria-hidden="true">code</span>
                        <span>Coding</span>
                      </button>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                      @if (studio.programmingMode() === 'workflow') {
                        <span class="text-[11px] font-semibold text-[var(--m-muted)]">
                          API:
                          <strong class="text-[var(--m-ink)]">
                            {{ studio.addons().workflowEngine === 'rete' ? 'Rete.js' : 'LiteGraph.js' }}
                          </strong>
                        </span>
                      } @else if (studio.programmingMode() === 'coding') {
                        <span class="text-[11px] font-semibold text-[var(--m-muted)]">
                          API:
                          <strong class="text-[var(--m-ink)]">
                            {{ studio.addons().codingEditor === 'codemirror' ? 'CodeMirror' : 'Monaco' }}
                            ({{ studio.addons().codingLanguage === 'javascript' ? 'JS' : 'Python' }})
                          </strong>
                        </span>
                      } @else {
                        <span class="text-[11px] font-semibold text-[var(--m-muted)]">
                          Style:
                          <strong class="text-blue-600" data-testid="active-blockly-style-label">
                            {{
                              studio.addons().blocklyStyle === 'pxt'
                                ? 'Microsoft PXT'
                                : studio.addons().blocklyStyle === 'blockly'
                                  ? 'Normal Blockly'
                                  : 'Default Scratch'
                            }}
                          </strong>
                        </span>
                      }

                      <button
                        type="button"
                        data-testid="code-bar-settings-btn"
                        (click)="studio.addonsModalOpen.set(true)"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--m-tint)] hover:bg-[var(--m-tint-strong)] border border-[var(--m-border-strong)] text-[11px] font-bold text-[var(--m-primary-hover)] cursor-pointer"
                        title="Open Settings to switch Workflow & Coding APIs"
                      >
                        <span class="material-icons text-[14px]" aria-hidden="true">tune</span>
                        <span>API Settings</span>
                      </button>

                      <button
                        type="button"
                        (click)="studio.toggleMaximizeCode()"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-[var(--m-tint)] border border-[var(--m-border-strong)] text-[11px] font-bold text-[var(--m-ink)] cursor-pointer"
                        [title]="studio.workspaceLayout() === 'largest' ? 'Restore Standard Split' : 'Make Workspace Largest'"
                      >
                        <span class="material-icons text-[14px]" aria-hidden="true">
                          {{ studio.workspaceLayout() === 'largest' ? 'close_fullscreen' : 'fullscreen' }}
                        </span>
                        <span>{{ studio.workspaceLayout() === 'largest' ? 'Split' : 'Largest' }}</span>
                      </button>
                    </div>
                  </div>

                  @switch (studio.programmingMode()) {
                    @case ('workflow') {
                      <app-workflow-editor class="flex-1 block min-h-0" />
                    }
                    @case ('coding') {
                      <app-code-editor class="flex-1 block min-h-0" />
                    }
                    @default {
                      <app-blockly-editor class="flex-1 block min-h-0" />
                    }
                  }
                </div>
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

          <!-- Right / Stage + Sprites Pane (Visible in Standard & Large Mode) -->
          @if (studio.workspaceLayout() !== 'largest') {
            <aside
              [class]="
                'flex flex-col gap-3 min-w-0 transition-all ' +
                (studio.workspaceLayout() === 'large' ? 'lg:col-span-3 xl:col-span-2' : 'lg:col-span-5 xl:col-span-4')
              "
            >
              <app-stage-canvas />
              <app-sprite-panel />
            </aside>
          }
        </main>

        <!-- Floating Stage Widget & Toggle (When in Largest Mode) -->
        @if (studio.workspaceLayout() === 'largest') {
          <div class="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
            @if (studio.floatingStageOpen()) {
              <div
                class="w-80 sm:w-96 bg-[var(--m-surface)] rounded-2xl border-2 border-[var(--m-primary)] shadow-2xl overflow-hidden flex flex-col"
              >
                <div class="px-3 py-2 bg-[var(--m-soft)] border-b border-[var(--m-border)] flex items-center justify-between gap-2">
                  <span class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center gap-1.5">
                    <span class="material-icons text-[15px] text-[var(--m-primary)]" aria-hidden="true">smart_display</span>
                    <span>Floating Stage Preview</span>
                  </span>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      (click)="studio.setWorkspaceLayout('standard')"
                      class="px-2 py-0.5 rounded text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] cursor-pointer text-[10px] font-bold border border-[var(--m-border-strong)]"
                      title="Dock Stage Back into Split View"
                    >
                      Dock Stage
                    </button>
                    <button
                      type="button"
                      (click)="studio.toggleFloatingStage()"
                      class="p-1 rounded text-[var(--m-muted)] hover:text-[var(--m-ink)] cursor-pointer"
                      aria-label="Close Floating Stage"
                    >
                      <span class="material-icons text-[16px]" aria-hidden="true">close</span>
                    </button>
                  </div>
                </div>
                <div class="p-2 space-y-2 max-h-[75vh] overflow-y-auto">
                  <app-stage-canvas />
                  <app-sprite-panel />
                </div>
              </div>
            }

            <button
              type="button"
              data-testid="floating-stage-toggle"
              (click)="studio.toggleFloatingStage()"
              class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold shadow-xl cursor-pointer transition-all hover:scale-105"
              [title]="studio.floatingStageOpen() ? 'Hide Floating Stage' : 'Open Floating Stage Preview'"
            >
              <span class="material-icons text-[17px]" aria-hidden="true">
                {{ studio.floatingStageOpen() ? 'close' : 'smart_display' }}
              </span>
              <span>{{ studio.floatingStageOpen() ? 'Hide Stage' : 'Floating Stage' }}</span>
            </button>
          </div>
        }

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
        @if (studio.aiModalOpen()) {
          <app-ai-modal />
        }
        @if (auth.authModalOpen()) {
          <app-auth-modal />
        }
        @if (studio.templatesModalOpen()) {
          <app-template-browser-modal />
        }
        @if (studio.spriteCollectionModalOpen()) {
          <app-sprite-collection-modal />
        }
      </div>
    }
  `,
})
export class App {
  readonly studio = inject(StudioService);
  readonly auth = inject(AuthService);
  readonly totalTemplates = TOTAL_TEMPLATE_COUNT;

  async onQuickSave(): Promise<void> {
    const project = this.studio.project();
    const res = await this.auth.saveCurrentProject(project, undefined, undefined, 'auto');
    if (res.ok) {
      if (this.auth.isAuthenticated()) {
        this.studio.showNotice(`Project "${project.title}" saved to Account & IndexedDB!`);
      } else {
        this.studio.showNotice(`Project "${project.title}" saved to IndexedDB! Sign in anytime to sync to your Account.`);
      }
    }
  }

  readonly tabs: {id: EditorTab; label: string}[] = [
    {id: 'code', label: 'Code'},
    {id: 'costumes', label: 'Costumes'},
    {id: 'sounds', label: 'Sounds'},
    {id: 'kudwasm', label: 'KudWasm'},
    {id: 'apis', label: 'API & Net'},
  ];

  onImportFile(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.studio.importProjectFile(file);
    }
    input.value = '';
  }
}
