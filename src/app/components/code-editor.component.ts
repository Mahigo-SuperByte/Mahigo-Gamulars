import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import type * as MonacoNs from 'monaco-editor';
import {basicSetup} from 'codemirror';
import {Compartment, EditorState, Extension} from '@codemirror/state';
import {EditorView as CmEditorView} from '@codemirror/view';
import {python} from '@codemirror/lang-python';
import {javascript} from '@codemirror/lang-javascript';
import {oneDark} from '@codemirror/theme-one-dark';
import {parseCodeToWorkspace, workspaceToCode} from '../engine/code-workflow-bridge';
import {loadMonacoFromVendor} from '../engine/dynamic-loader';
import {CodingEditorId, CodingLanguageId} from '../engine/types';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-code-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      [class]="
        'flex flex-col h-full bg-slate-950 text-white rounded-xl border border-[var(--m-border)] overflow-hidden transition-all ' +
        (studio.workspaceLayout() === 'largest' ? 'min-h-[calc(100vh-175px)] shadow-md' : 'min-h-[500px] lg:min-h-[560px]')
      "
    >
      <!-- Top Coding Bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800">
        <div class="flex flex-wrap items-center gap-2">
          <span
            data-testid="coding-active-editor"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-300 text-xs font-bold"
          >
            <mat-icon class="!text-[16px] !w-[18px] !h-[18px] shrink-0 leading-none">code</mat-icon>
            <span>{{ activeEditor() === 'monaco' ? 'Monaco Editor' : 'CodeMirror 6' }}</span>
          </span>

          <!-- Language Switcher (Python | JavaScript) -->
          <div class="flex items-center bg-slate-800 p-0.5 rounded-md border border-slate-700" role="group" aria-label="Coding Language">
            <button
              type="button"
              data-testid="coding-lang-python"
              (click)="selectLanguage('python')"
              [attr.aria-pressed]="activeLanguage() === 'python'"
              [class]="
                'px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ' +
                (activeLanguage() === 'python'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white')
              "
            >
              Python
            </button>
            <button
              type="button"
              data-testid="coding-lang-javascript"
              (click)="selectLanguage('javascript')"
              [attr.aria-pressed]="activeLanguage() === 'javascript'"
              [class]="
                'px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ' +
                (activeLanguage() === 'javascript'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white')
              "
            >
              JavaScript
            </button>
          </div>

          <button
            type="button"
            data-testid="coding-open-settings-btn"
            (click)="studio.addonsModalOpen.set(true)"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
            title="Switch between Monaco and CodeMirror in Settings"
          >
            <mat-icon class="text-[14px] !w-3.5 !h-3.5 leading-none">tune</mat-icon>
            <span>Coding API Switch (Settings)</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            (click)="syncFromBlocks()"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
            title="Regenerate code from current sprite blocks"
          >
            <mat-icon class="text-[14px] !w-3.5 !h-3.5 leading-none">refresh</mat-icon>
            <span>Sync from Blocks</span>
          </button>

          <button
            type="button"
            data-testid="coding-run-btn"
            (click)="applyAndRunBlueFlag()"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            title="Compile code to VM and trigger When Blue Flag Clicked"
          >
            <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" aria-hidden="true">
              <path d="M5 3v18" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" />
              <path d="M6 4l13 3.8-13 4.7z" fill="#93C5FD" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round" />
            </svg>
            <span>Apply &amp; Run Blue Flag</span>
          </button>
        </div>
      </div>

      <!-- Quick Snippet Insert Bar -->
      <div class="flex flex-wrap items-center gap-1.5 px-3 py-1.5 bg-slate-900/75 border-b border-slate-800/80 text-[11px]">
        <span class="text-slate-400 font-semibold mr-1">Insert:</span>
        <button
          type="button"
          (click)="insertSnippet('blueflag')"
          class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-blue-300 font-mono cursor-pointer"
        >
          + Blue Flag Loop
        </button>
        <button
          type="button"
          (click)="insertSnippet('keys')"
          class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-mono cursor-pointer"
        >
          + Arrow Keys
        </button>
        <button
          type="button"
          (click)="insertSnippet('score')"
          class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 font-mono cursor-pointer"
        >
          + Score &amp; FX
        </button>
        <button
          type="button"
          (click)="insertSnippet('world3d')"
          class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-purple-300 font-mono cursor-pointer"
        >
          + 3D Object
        </button>
        <span class="ml-auto text-[10px] text-slate-400 font-mono hidden sm:inline">
          Target: {{ studio.selectedTarget()?.name ?? 'Sprite' }}
        </span>
      </div>

      <!-- Editor Mount Surface -->
      <div #editorStageHost class="relative flex-1 min-h-[390px] overflow-hidden">
        @if (activeEditor() === 'monaco') {
          <div #monacoHost data-testid="monaco-editor-host" class="w-full h-full min-h-[390px]"></div>
        } @else {
          <div #codemirrorHost data-testid="codemirror-editor-host" class="w-full h-full min-h-[390px] overflow-auto"></div>
        }
      </div>

      <!-- Diagnostics & Footer -->
      <div class="px-3 py-1.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span class="text-slate-300 font-medium">
          {{ statusMessage() || 'Edit Python or JavaScript directly, then click Apply & Run Blue Flag.' }}
        </span>
        @if (diagnostics().length > 0) {
          <span class="text-amber-400 font-mono truncate max-w-md">
            {{ diagnostics()[0] }}
          </span>
        }
      </div>
    </div>
  `,
})
export class CodeEditorComponent implements OnDestroy {
  readonly studio = inject(StudioService);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('editorStageHost') editorStageHost?: ElementRef<HTMLDivElement>;
  @ViewChild('monacoHost') monacoHost?: ElementRef<HTMLDivElement>;
  @ViewChild('codemirrorHost') codemirrorHost?: ElementRef<HTMLDivElement>;

  readonly activeEditor = computed<CodingEditorId>(() => this.studio.addons().codingEditor ?? 'monaco');
  readonly activeLanguage = computed<CodingLanguageId>(() => this.studio.addons().codingLanguage ?? 'python');

  readonly codeText = signal<string>('');
  readonly statusMessage = signal<string | null>(null);
  readonly diagnostics = signal<string[]>([]);

  private viewReady = false;
  private resizeObserver: ResizeObserver | null = null;
  private suppressProjectSync = false;
  private lastLoadedTargetKey = '';
  private lastLanguage: CodingLanguageId = 'python';

  private monacoApi: typeof MonacoNs | null = null;
  private monacoInstance: MonacoNs.editor.IStandaloneCodeEditor | null = null;
  private settingEditorValue = false;

  private cmView: CmEditorView | null = null;
  private cmLangCompartment: Compartment | null = null;
  private cmPyExtension: Extension | null = null;
  private cmJsExtension: Extension | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.viewReady = true;
      this.setupResizeObserver();
      this.lastLanguage = this.activeLanguage();
      const target = this.studio.selectedTarget();
      const initialCode = workspaceToCode(
        target?.workspaceJson,
        this.lastLanguage,
        target?.name ?? 'Sprite',
      );
      this.codeText.set(initialCode);
      this.lastLoadedTargetKey = `${target?.id ?? 'none'}:${this.studio.workspaceSyncToken()}`;
      void this.mountEditor(this.activeEditor());
    });

    effect(() => {
      const target = this.studio.selectedTarget();
      const syncToken = this.studio.workspaceSyncToken();
      const key = `${target?.id ?? 'none'}:${syncToken}`;
      if (!this.viewReady || !target) return;
      if (this.suppressProjectSync) {
        this.suppressProjectSync = false;
        this.lastLoadedTargetKey = key;
        return;
      }
      if (key !== this.lastLoadedTargetKey) {
        this.lastLoadedTargetKey = key;
        const nextCode = workspaceToCode(target.workspaceJson, this.activeLanguage(), target.name);
        untracked(() => {
          this.codeText.set(nextCode);
          this.setEditorCode(nextCode);
        });
      }
    });

    effect(() => {
      const editorId = this.activeEditor();
      if (!this.viewReady) return;
      untracked(() => {
        void this.mountEditor(editorId);
      });
    });

    effect(() => {
      const lang = this.activeLanguage();
      if (!this.viewReady || lang === this.lastLanguage) return;
      this.lastLanguage = lang;
      untracked(() => {
        const target = this.studio.selectedTarget();
        const converted = workspaceToCode(target?.workspaceJson, lang, target?.name ?? 'Sprite');
        this.codeText.set(converted);
        this.setEditorCode(converted);
        this.setEditorLanguage(lang);
      });
    });
  }

  private setupResizeObserver(): void {
    const host = this.editorStageHost?.nativeElement;
    if (!host || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => {
      this.monacoInstance?.layout();
    });
    this.resizeObserver.observe(host);
  }

  private teardownEditors(): void {
    if (this.monacoInstance) {
      try {
        this.monacoInstance.dispose();
      } catch {
        // ignore
      }
      this.monacoInstance = null;
    }
    if (this.cmView) {
      try {
        this.cmView.destroy();
      } catch {
        // ignore
      }
      this.cmView = null;
    }
  }

  private async mountEditor(editorId: CodingEditorId): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    this.teardownEditors();
    await new Promise((r) => setTimeout(r, 20));

    if (editorId === 'monaco') {
      try {
        await this.initMonaco();
      } catch (err) {
        console.warn('Monaco dynamic load error, trying CodeMirror fallback:', err);
        try {
          await this.initCodeMirror();
          this.statusMessage.set('Monaco loading paused; switched to lightweight CodeMirror 6.');
        } catch {
          this.statusMessage.set('Code editor initialization paused. Please reload.');
        }
      }
    } else {
      try {
        await this.initCodeMirror();
      } catch (err) {
        console.warn('CodeMirror dynamic load error:', err);
        this.statusMessage.set('Code editor initialization error. Please reload.');
      }
    }
  }

  private async initMonaco(): Promise<void> {
    const host = this.monacoHost?.nativeElement;
    if (!host) return;

    const monaco = await loadMonacoFromVendor();
    this.monacoApi = monaco;

    const lang = this.activeLanguage();
    const instance = monaco.editor.create(host, {
      value: this.codeText(),
      language: lang === 'python' ? 'python' : 'javascript',
      theme: 'vs-dark',
      automaticLayout: true,
      minimap: {enabled: false},
      fontSize: 13,
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      lineNumbers: 'on',
      roundedSelection: true,
      scrollBeyondLastLine: false,
      tabSize: lang === 'python' ? 4 : 2,
      padding: {top: 10, bottom: 10},
    });

    instance.onDidChangeModelContent(() => {
      if (this.settingEditorValue) return;
      this.codeText.set(instance.getValue());
    });

    this.monacoInstance = instance;
    this.statusMessage.set(`Monaco Editor ready (${lang.toUpperCase()}).`);
  }

  private async initCodeMirror(): Promise<void> {
    const host = this.codemirrorHost?.nativeElement;
    if (!host) return;

    const langComp = new Compartment();
    const pyExt = python();
    const jsExt = javascript();
    this.cmLangCompartment = langComp;
    this.cmPyExtension = pyExt;
    this.cmJsExtension = jsExt;

    const lang = this.activeLanguage();
    const state = EditorState.create({
      doc: this.codeText(),
      extensions: [
        basicSetup,
        oneDark,
        langComp.of(lang === 'python' ? pyExt : jsExt),
        CmEditorView.theme({
          '&': {height: '100%', minHeight: '390px', fontSize: '13px'},
          '.cm-scroller': {fontFamily: "'JetBrains Mono', ui-monospace, monospace"},
        }),
        CmEditorView.updateListener.of((update) => {
          if (update.docChanged && !this.settingEditorValue) {
            this.codeText.set(update.state.doc.toString());
          }
        }),
      ],
    });

    this.cmView = new CmEditorView({state, parent: host});
    this.statusMessage.set(`CodeMirror 6 ready (${lang.toUpperCase()}).`);
  }

  private setEditorCode(text: string): void {
    this.settingEditorValue = true;
    try {
      if (this.monacoInstance) {
        this.monacoInstance.setValue(text);
      }
      if (this.cmView) {
        const curLen = this.cmView.state.doc.length;
        this.cmView.dispatch({changes: {from: 0, to: curLen, insert: text}});
      }
    } finally {
      this.settingEditorValue = false;
    }
  }

  private setEditorLanguage(lang: CodingLanguageId): void {
    if (this.monacoApi && this.monacoInstance) {
      const model = this.monacoInstance.getModel();
      if (model) {
        this.monacoApi.editor.setModelLanguage(model, lang === 'python' ? 'python' : 'javascript');
      }
    }
    const ext = lang === 'python' ? this.cmPyExtension : this.cmJsExtension;
    if (this.cmView && this.cmLangCompartment && ext) {
      this.cmView.dispatch({
        effects: this.cmLangCompartment.reconfigure(ext),
      });
    }
  }

  selectLanguage(lang: CodingLanguageId): void {
    if (this.activeLanguage() === lang) return;
    const current = this.readCurrentEditorText();
    if (current.trim().length > 0) {
      const parsed = parseCodeToWorkspace(current, this.activeLanguage());
      const target = this.studio.selectedTarget();
      if (target && parsed.hatCount > 0) {
        this.suppressProjectSync = true;
        this.studio.updateTargetWorkspace(target.id, parsed.workspaceJson);
      }
    }
    this.studio.setCodingLanguage(lang);
  }

  private readCurrentEditorText(): string {
    if (this.monacoInstance) return this.monacoInstance.getValue();
    if (this.cmView) return this.cmView.state.doc.toString();
    return this.codeText();
  }

  syncFromBlocks(): void {
    const target = this.studio.selectedTarget();
    if (!target) return;
    const nextCode = workspaceToCode(target.workspaceJson, this.activeLanguage(), target.name);
    this.codeText.set(nextCode);
    this.setEditorCode(nextCode);
    this.diagnostics.set([]);
    this.statusMessage.set(`Synced ${this.activeLanguage()} code from ${target.name} blocks.`);
  }

  insertSnippet(kind: 'blueflag' | 'keys' | 'score' | 'world3d'): void {
    const lang = this.activeLanguage();
    let snippet = '';
    if (lang === 'python') {
      if (kind === 'blueflag') {
        snippet =
          '\n@when_blue_flag_clicked\ndef on_blue_flag():\n    sprite.go_to(0, 0)\n    while True:  # forever\n        sprite.move(5)\n        sprite.if_on_edge_bounce()\n';
      } else if (kind === 'keys') {
        snippet =
          '\n@on_key("right arrow")\ndef move_right():\n    sprite.change_x(12)\n\n@on_key("left arrow")\ndef move_left():\n    sprite.change_x(-12)\n';
      } else if (kind === 'score') {
        snippet =
          '\n@on_key("space")\ndef score_boost():\n    score += 10\n    sound.play("coin")\n    particles.burst(18, "#38BDF8")\n';
      } else {
        snippet =
          '\n@when_blue_flag_clicked\ndef spawn_3d():\n    world3d.add("box", "heroCube", 0, 0, 0)\n    world3d.spin("heroCube", 25)\n';
      }
    } else {
      if (kind === 'blueflag') {
        snippet =
          '\nonBlueFlag(() => {\n  sprite.goTo(0, 0);\n  forever(() => {\n    sprite.move(5);\n    sprite.ifOnEdgeBounce();\n  });\n});\n';
      } else if (kind === 'keys') {
        snippet =
          '\nonKey("right arrow", () => {\n  sprite.changeX(12);\n});\n\nonKey("left arrow", () => {\n  sprite.changeX(-12);\n});\n';
      } else if (kind === 'score') {
        snippet =
          '\nonKey("space", () => {\n  score += 10;\n  sound.play("coin");\n  particles.burst(18, "#38BDF8");\n});\n';
      } else {
        snippet =
          '\nonBlueFlag(() => {\n  world3d.add("box", "heroCube", 0, 0, 0);\n  world3d.spin("heroCube", 25);\n});\n';
      }
    }

    const updated = this.readCurrentEditorText().trimEnd() + '\n' + snippet.trimStart();
    this.codeText.set(updated);
    this.setEditorCode(updated);
    this.statusMessage.set(`Inserted ${kind} snippet.`);
  }

  applyAndRunBlueFlag(): void {
    const target = this.studio.selectedTarget();
    if (!target) return;
    const source = this.readCurrentEditorText();
    const result = parseCodeToWorkspace(source, this.activeLanguage());
    this.diagnostics.set(result.diagnostics);

    this.suppressProjectSync = true;
    this.studio.updateTargetWorkspace(target.id, result.workspaceJson);
    this.studio.runGreenFlag();
    const label = this.activeLanguage() === 'python' ? 'Python' : 'JavaScript';
    this.statusMessage.set(
      `Compiled ${label} (${result.statementCount} ops) & running Blue Flag on ${target.name}!`,
    );
    this.studio.showNotice(`${label} code compiled (${result.statementCount} ops) & Blue Flag started!`);
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.teardownEditors();
  }
}
