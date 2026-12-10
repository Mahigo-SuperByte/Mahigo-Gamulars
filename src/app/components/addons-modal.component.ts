import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {THEME_LIST} from '../engine/themes';
import {BlocklyStyleId, MahigoThemeId, ScratchAddonsConfig} from '../engine/types';
import {StudioService} from '../services/studio.service';

interface AddonItem {
  key: keyof ScratchAddonsConfig;
  title: string;
  tag: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-addons-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="addons-dialog-title"
      class="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
    >
      <div class="w-full max-w-4xl max-h-[88vh] bg-[var(--m-surface)] rounded-2xl border border-[var(--m-border-strong)] shadow-xl flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="px-6 py-4 bg-[var(--m-soft)] border-b border-[var(--m-border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="addons-dialog-title" class="font-display font-bold text-xl text-[var(--m-ink)] flex items-center gap-2">
              <mat-icon class="text-[var(--m-primary)]">settings</mat-icon>
              <span>Settings, Workflow/Coding APIs &amp; Addons</span>
            </h2>
            <p class="text-xs text-[var(--m-muted)] mt-0.5">
              Switch Blockly style (Default Scratch, Microsoft PXT, or Normal Blockly), Workflow API, Coding API, Studio theme, and VM performance boosters. Saved inside .glory files.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="studio.applyAddonPreset('performance')"
              class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <mat-icon class="text-[16px] !w-4 !h-4 leading-none">bolt</mat-icon>
              <span>Enable 60 FPS + Interpolation</span>
            </button>

            <button
              type="button"
              (click)="studio.applyAddonPreset('defaults')"
              class="px-3 py-2 rounded-lg bg-white border border-[var(--m-border-strong)] text-xs font-semibold text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] cursor-pointer whitespace-nowrap"
            >
              Reset Defaults
            </button>

            <button
              type="button"
              (click)="studio.addonsModalOpen.set(false)"
              data-testid="settings-done-btn"
              class="px-3.5 py-2 rounded-lg bg-[var(--m-ink)] hover:opacity-90 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="p-6 overflow-y-auto space-y-6">
          <!-- Blockly Style Switch -->
          <section class="rounded-xl border border-[var(--m-border)] bg-[var(--m-soft)] p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-display font-bold text-sm text-[var(--m-ink)] flex items-center gap-1.5">
                <mat-icon class="text-[18px] !w-4 !h-4 leading-none text-[var(--m-primary)]">view_quilt</mat-icon>
                <span>Blockly Style Switch</span>
              </h3>
              <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)]">
                {{ activeBlocklyStyleLabel() }}
              </span>
            </div>
            <p class="text-xs text-[var(--m-muted)]">
              Choose the visual block geometry, toolbox rail, and color palette for the <strong>Blocks</strong> editor.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                role="switch"
                data-testid="setting-blockly-scratch"
                [attr.aria-checked]="activeBlocklyStyle() === 'scratch'"
                (click)="selectBlocklyStyle('scratch')"
                [class]="
                  'p-3 rounded-xl border text-left transition-all cursor-pointer ' +
                  (activeBlocklyStyle() === 'scratch'
                    ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                    : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                "
              >
                <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between gap-1">
                  <span>Default Scratch</span>
                  @if (activeBlocklyStyle() === 'scratch') {
                    <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                  }
                </div>
                <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
                  Scratch 3.0 smooth rounded Zelos blocks &amp; bright category dots
                </div>
              </button>

              <button
                type="button"
                role="switch"
                data-testid="setting-blockly-pxt"
                [attr.aria-checked]="activeBlocklyStyle() === 'pxt'"
                (click)="selectBlocklyStyle('pxt')"
                [class]="
                  'p-3 rounded-xl border text-left transition-all cursor-pointer ' +
                  (activeBlocklyStyle() === 'pxt'
                    ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                    : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                "
              >
                <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between gap-1">
                  <span>Microsoft PXT</span>
                  @if (activeBlocklyStyle() === 'pxt') {
                    <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                  }
                </div>
                <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
                  MakeCode PXT bold arcade blocks &amp; slate left-bar categories
                </div>
              </button>

              <button
                type="button"
                role="switch"
                data-testid="setting-blockly-blockly"
                [attr.aria-checked]="activeBlocklyStyle() === 'blockly'"
                (click)="selectBlocklyStyle('blockly')"
                [class]="
                  'p-3 rounded-xl border text-left transition-all cursor-pointer ' +
                  (activeBlocklyStyle() === 'blockly'
                    ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                    : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                "
              >
                <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between gap-1">
                  <span>Normal Blockly</span>
                  @if (activeBlocklyStyle() === 'blockly') {
                    <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                  }
                </div>
                <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
                  Classic Blockly jigsaw connectors (Geras renderer) &amp; palette
                </div>
              </button>
            </div>
          </section>

          <!-- Workflow & Coding API Switches -->
          <section class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Workflow API Switch -->
            <div class="rounded-xl border border-[var(--m-border)] bg-[var(--m-soft)] p-4 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h3 class="font-display font-bold text-sm text-[var(--m-ink)] flex items-center gap-1.5">
                  <mat-icon class="text-[18px] !w-4 !h-4 leading-none text-[var(--m-primary)]">hub</mat-icon>
                  <span>Workflow API Switch</span>
                </h3>
                <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)]">
                  {{ studio.addons().workflowEngine === 'rete' ? 'Rete.js' : 'LiteGraph.js' }}
                </span>
              </div>
              <p class="text-xs text-[var(--m-muted)]">
                Choose the node-graph engine used when switching into <strong>Workflow</strong> mode.
              </p>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  role="switch"
                  data-testid="setting-workflow-litegraph"
                  [attr.aria-checked]="studio.addons().workflowEngine === 'litegraph'"
                  (click)="studio.setWorkflowEngine('litegraph')"
                  [class]="
                    'p-3 rounded-xl border text-left transition-all cursor-pointer ' +
                    (studio.addons().workflowEngine === 'litegraph'
                      ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                      : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                  "
                >
                  <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between">
                    <span>LiteGraph.js</span>
                    @if (studio.addons().workflowEngine === 'litegraph') {
                      <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                    }
                  </div>
                  <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
                    HTML5 Canvas high-speed node graph
                  </div>
                </button>

                <button
                  type="button"
                  role="switch"
                  data-testid="setting-workflow-rete"
                  [attr.aria-checked]="studio.addons().workflowEngine === 'rete'"
                  (click)="studio.setWorkflowEngine('rete')"
                  [class]="
                    'p-3 rounded-xl border text-left transition-all cursor-pointer ' +
                    (studio.addons().workflowEngine === 'rete'
                      ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                      : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                  "
                >
                  <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between">
                    <span>Rete.js</span>
                    @if (studio.addons().workflowEngine === 'rete') {
                      <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                    }
                  </div>
                  <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
                    Interactive DOM + SVG visual flow v2
                  </div>
                </button>
              </div>
            </div>

            <!-- Coding API Switch -->
            <div class="rounded-xl border border-[var(--m-border)] bg-[var(--m-soft)] p-4 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h3 class="font-display font-bold text-sm text-[var(--m-ink)] flex items-center gap-1.5">
                  <mat-icon class="text-[18px] !w-4 !h-4 leading-none text-[var(--m-primary)]">code</mat-icon>
                  <span>Coding API Switch</span>
                </h3>
                <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)]">
                  {{ studio.addons().codingEditor === 'codemirror' ? 'CodeMirror' : 'Monaco' }} · {{ studio.addons().codingLanguage === 'javascript' ? 'JS' : 'Python' }}
                </span>
              </div>
              <p class="text-xs text-[var(--m-muted)]">
                Choose the code editor engine and scripting language used in <strong>Coding</strong> mode.
              </p>

              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  role="switch"
                  data-testid="setting-coding-monaco"
                  [attr.aria-checked]="studio.addons().codingEditor === 'monaco'"
                  (click)="studio.setCodingEditor('monaco')"
                  [class]="
                    'p-2.5 rounded-xl border text-left transition-all cursor-pointer ' +
                    (studio.addons().codingEditor === 'monaco'
                      ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                      : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                  "
                >
                  <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between">
                    <span>Monaco Editor</span>
                    @if (studio.addons().codingEditor === 'monaco') {
                      <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                    }
                  </div>
                  <div class="text-[10px] text-[var(--m-muted)] mt-0.5">VS Code engine</div>
                </button>

                <button
                  type="button"
                  role="switch"
                  data-testid="setting-coding-codemirror"
                  [attr.aria-checked]="studio.addons().codingEditor === 'codemirror'"
                  (click)="studio.setCodingEditor('codemirror')"
                  [class]="
                    'p-2.5 rounded-xl border text-left transition-all cursor-pointer ' +
                    (studio.addons().codingEditor === 'codemirror'
                      ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                      : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                  "
                >
                  <div class="font-display font-bold text-xs text-[var(--m-ink)] flex items-center justify-between">
                    <span>CodeMirror 6</span>
                    @if (studio.addons().codingEditor === 'codemirror') {
                      <span class="text-[10px] font-extrabold text-[var(--m-primary)]">ON</span>
                    }
                  </div>
                  <div class="text-[10px] text-[var(--m-muted)] mt-0.5">Lightweight extensible editor</div>
                </button>
              </div>

              <div class="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  data-testid="setting-lang-python"
                  [attr.aria-pressed]="studio.addons().codingLanguage === 'python'"
                  (click)="studio.setCodingLanguage('python')"
                  [class]="
                    'py-1.5 px-3 rounded-lg border text-xs font-bold cursor-pointer transition-colors ' +
                    (studio.addons().codingLanguage === 'python'
                      ? 'bg-[var(--m-primary)] border-[var(--m-primary)] text-white'
                      : 'bg-white border-[var(--m-border)] text-[var(--m-ink)] hover:bg-[var(--m-tint)]')
                  "
                >
                  Python
                </button>
                <button
                  type="button"
                  data-testid="setting-lang-javascript"
                  [attr.aria-pressed]="studio.addons().codingLanguage === 'javascript'"
                  (click)="studio.setCodingLanguage('javascript')"
                  [class]="
                    'py-1.5 px-3 rounded-lg border text-xs font-bold cursor-pointer transition-colors ' +
                    (studio.addons().codingLanguage === 'javascript'
                      ? 'bg-amber-500 border-amber-500 text-slate-950'
                      : 'bg-white border-[var(--m-border)] text-[var(--m-ink)] hover:bg-[var(--m-tint)]')
                  "
                >
                  JavaScript (JS)
                </button>
              </div>
            </div>
          </section>

          <!-- Studio Theme Selector -->
          <section class="rounded-xl border border-[var(--m-border)] bg-[var(--m-soft)] p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-display font-bold text-sm text-[var(--m-ink)] flex items-center gap-1.5">
                  <mat-icon class="text-[18px] !w-4 !h-4 leading-none text-[var(--m-primary)]">palette</mat-icon>
                  <span>Studio Theme (Updates UI, Costumes, Sprites &amp; Sounds)</span>
                </h3>
                <p class="text-xs text-[var(--m-muted)]">
                  Pick a theme to transform studio styling, sprite SVG costumes, stage backdrops, and preset sound tone.
                </p>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              @for (th of themes; track th.id) {
                @let isSelected = activeTheme() === th.id;
                <button
                  type="button"
                  [attr.data-testid]="'theme-btn-' + th.id"
                  [attr.aria-pressed]="isSelected"
                  (click)="selectTheme(th.id)"
                  [class]="
                    'p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 ' +
                    (isSelected
                      ? 'bg-white border-2 border-[var(--m-primary)] shadow-xs'
                      : 'bg-white/80 border-[var(--m-border)] hover:bg-white')
                  "
                >
                  <div class="flex items-center justify-between gap-2">
                    <span
                      class="w-6 h-6 rounded-full border border-black/15 shrink-0"
                      [style.background-color]="th.swatchHex"
                      aria-hidden="true"
                    ></span>
                    @if (isSelected) {
                      <span class="text-[10px] font-extrabold uppercase tracking-wide text-[var(--m-primary)]">
                        Active
                      </span>
                    }
                  </div>
                  <div>
                    <div class="font-display font-bold text-xs text-[var(--m-ink)] leading-tight">
                      {{ th.shortLabel }}
                    </div>
                    <div class="text-[10px] text-[var(--m-muted)] mt-0.5">
                      {{ th.soundProfile.description }}
                    </div>
                  </div>
                </button>
              }
            </div>
          </section>

          <!-- Addon Toggle Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            @for (item of items; track item.key) {
              @let enabled = isBoolAddonEnabled(item.key);
              <div
                [class]="
                  'rounded-xl border p-4 flex items-start justify-between gap-4 transition-colors ' +
                  (enabled
                    ? 'bg-[var(--m-tint)] border-[var(--m-primary)]'
                    : 'bg-white border-[var(--m-border)]')
                "
              >
                <div class="flex items-start gap-3 min-w-0">
                  <div
                    [class]="
                      'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ' +
                      (enabled ? 'bg-[var(--m-primary)] text-white' : 'bg-[var(--m-tint)] text-[var(--m-primary-hover)]')
                    "
                  >
                    <mat-icon class="text-[20px] !w-5 !h-5 leading-none">{{ item.icon }}</mat-icon>
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-display font-bold text-sm text-[var(--m-ink)]">{{ item.title }}</span>
                      <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--m-tint-strong)] text-[var(--m-primary-hover)]">
                        {{ item.tag }}
                      </span>
                    </div>
                    <p class="text-xs leading-relaxed text-[var(--m-muted)] mt-1">
                      {{ item.description }}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  [attr.aria-checked]="enabled"
                  [attr.aria-label]="'Toggle ' + item.title"
                  [attr.data-testid]="'addon-toggle-' + item.key"
                  (click)="studio.toggleAddon(item.key)"
                  [class]="
                    'shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ' +
                    (enabled
                      ? 'bg-[var(--m-primary)] text-white hover:bg-[var(--m-primary-hover)]'
                      : 'bg-[var(--m-soft)] border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)]')
                  "
                >
                  {{ enabled ? 'ON' : 'OFF' }}
                </button>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AddonsModalComponent {
  readonly studio = inject(StudioService);
  readonly themes = THEME_LIST;

  readonly items: AddonItem[] = [
    {
      key: 'webglRenderer',
      title: 'Gamulory VM WebGL Engine',
      tag: 'Gamular Glory VM',
      icon: 'view_in_ar',
      description: 'Hardware-accelerated WebGL stage renderer with GLSL shader effects for color, brightness, pixelate, pen, 3D World, and sprites.',
    },
    {
      key: 'fps60',
      title: '60 FPS Gameplay Loop',
      tag: 'Performance',
      icon: 'speed',
      description: 'Double VM tick frequency from 30 FPS to 60 FPS for faster input response and smoother physics steps.',
    },
    {
      key: 'interpolation',
      title: 'Frame Interpolation',
      tag: 'Motion',
      icon: 'animation',
      description: 'Sub-frame linear interpolation blends sprite position, angle, and size between logic ticks on canvas.',
    },
    {
      key: 'infiniteClones',
      title: 'Infinite Clones',
      tag: 'Limits',
      icon: 'all_inclusive',
      description: 'Raises the Scratch 300 clone limit up to 5,000 concurrent clones for large particle and enemy waves.',
    },
    {
      key: 'removeFencing',
      title: 'Disable Stage Fencing',
      tag: 'Stage',
      icon: 'open_with',
      description: 'Lets sprites move off-screen cleanly without getting clamped at the 480x360 Scratch stage borders.',
    },
    {
      key: 'stageGrid',
      title: 'Stage Coordinate Grid',
      tag: 'Editor',
      icon: 'grid_on',
      description: 'Draws subtle coordinate axes and 60px spacing markers over the Stage for layout alignment.',
    },
    {
      key: 'crispPen',
      title: 'High-Precision Pen',
      tag: 'Pen',
      icon: 'draw',
      description: 'Renders Pen extension trails with sharp, crisp line caps and exact floating-point coordinates.',
    },
    {
      key: 'wasdToArrows',
      title: 'WASD -> Arrow Keys',
      tag: 'Controls',
      icon: 'keyboard',
      description: 'Automatically maps W, A, S, and D keys onto Scratch up, down, left, and right arrow sensing blocks.',
    },
  ];

  activeBlocklyStyle(): BlocklyStyleId {
    return this.studio.addons().blocklyStyle ?? 'scratch';
  }

  activeBlocklyStyleLabel(): string {
    const s = this.activeBlocklyStyle();
    return s === 'pxt' ? 'Microsoft PXT' : s === 'blockly' ? 'Normal Blockly' : 'Default Scratch';
  }

  selectBlocklyStyle(style: BlocklyStyleId): void {
    this.studio.setBlocklyStyle(style);
  }

  activeTheme(): MahigoThemeId {
    return this.studio.addons().theme ?? 'azure';
  }

  selectTheme(id: MahigoThemeId): void {
    this.studio.setTheme(id);
  }

  isBoolAddonEnabled(key: keyof ScratchAddonsConfig): boolean {
    return Boolean(this.studio.addons()[key]);
  }
}
