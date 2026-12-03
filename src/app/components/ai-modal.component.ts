import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {generateAiText} from '../engine/ai-cdn';
import {AiProviderId} from '../engine/types';
import {StudioService} from '../services/studio.service';

type AiModalTab = 'playground' | 'dialogue' | 'quests' | 'costume';

interface PresetPrompt {
  label: string;
  category: 'quest' | 'dialogue' | 'idea';
  prompt: string;
  character?: string;
  mood?: string;
}

const PRESET_PROMPTS: PresetPrompt[] = [
  {
    label: 'Sunken Submarine Quest',
    category: 'quest',
    prompt: 'Give me a 3-step underwater submarine quest with glowing coral keys and a sunken vault.',
  },
  {
    label: 'Heroic Captain Line',
    category: 'dialogue',
    character: 'Captain Mahigo',
    mood: 'heroic',
    prompt: 'A giant tidal wave is coming, rally the crew to full propulsion!',
  },
  {
    label: 'Mischievous Crab NPC',
    category: 'dialogue',
    character: 'Barnaby the Crab',
    mood: 'funny',
    prompt: 'You stole a shiny coin from the player and now want to make a trade.',
  },
  {
    label: 'Deep Sea Lore & Secrets',
    category: 'idea',
    prompt: 'Describe a mysterious glowing sunken city where sea creatures communicate through pulses of light.',
  },
  {
    label: 'Boss Battle Mechanics',
    category: 'idea',
    prompt: 'Suggest 3 fun phases for a giant mechanical octopus boss in an arcade Scratch game.',
  },
];

@Component({
  selector: 'app-ai-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-dialog-title"
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div class="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl border border-indigo-200 shadow-2xl flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="px-6 py-4 bg-gradient-to-r from-indigo-900 via-blue-900 to-[#0F294D] text-white flex flex-wrap items-center justify-between gap-3 border-b border-indigo-950">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
              <mat-icon class="text-2xl">auto_awesome</mat-icon>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 id="ai-dialog-title" class="font-display font-bold text-lg text-white">
                  Mahigo AI Assistant &amp; CDN Engine
                </h2>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                  Zero API Key
                </span>
              </div>
              <p class="text-xs text-indigo-200/80">
                Powered by Puter.js browser CDN and Pollinations.ai CDN with offline resilience.
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs text-indigo-100">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>CDN Active: <strong>{{ activeProviderLabel() }}</strong></span>
            </div>
            <button
              type="button"
              (click)="studio.aiModalOpen.set(false)"
              class="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <mat-icon>close</mat-icon>
            </button>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="px-6 py-2 bg-indigo-50/50 border-b border-indigo-100 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            (click)="activeTab.set('playground')"
            [class]="
              'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ' +
              (activeTab() === 'playground'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-indigo-100/50')
            "
          >
            <mat-icon class="text-[16px] !w-4 !h-4 leading-none">terminal</mat-icon>
            <span>Live CDN Playground</span>
          </button>

          <button
            type="button"
            (click)="activeTab.set('dialogue')"
            [class]="
              'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ' +
              (activeTab() === 'dialogue'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-indigo-100/50')
            "
          >
            <mat-icon class="text-[16px] !w-4 !h-4 leading-none">chat</mat-icon>
            <span>NPC Dialogue Generator</span>
          </button>

          <button
            type="button"
            (click)="activeTab.set('quests')"
            [class]="
              'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ' +
              (activeTab() === 'quests'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-indigo-100/50')
            "
          >
            <mat-icon class="text-[16px] !w-4 !h-4 leading-none">sports_esports</mat-icon>
            <span>Quests &amp; Game Ideas</span>
          </button>

          <button
            type="button"
            (click)="activeTab.set('costume')"
            [class]="
              'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ' +
              (activeTab() === 'costume'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-indigo-100/50')
            "
          >
            <mat-icon class="text-[16px] !w-4 !h-4 leading-none">palette</mat-icon>
            <span>AI Sprite Painter</span>
          </button>
        </div>

        <!-- Body Content -->
        <div class="p-6 overflow-y-auto flex-1 space-y-5">
          <!-- Preset Chips -->
          <div class="space-y-1.5">
            <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Quick Game Presets</span>
            <div class="flex flex-wrap gap-2">
              @for (preset of presetList; track preset.label) {
                <button
                  type="button"
                  (click)="applyPreset(preset)"
                  class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-xs text-slate-700 font-medium cursor-pointer transition-colors"
                >
                  ⚡ {{ preset.label }}
                </button>
              }
            </div>
          </div>

          <!-- Main Input Section -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <!-- Left Config & Prompt -->
            <div class="lg:col-span-7 space-y-4">
              <div class="space-y-1">
                <label for="ai-modal-prompt-input" class="block text-xs font-bold text-slate-700">AI Prompt or Game Instruction</label>
                <textarea
                  id="ai-modal-prompt-input"
                  rows="4"
                  [value]="promptText()"
                  (input)="onPromptInput($event)"
                  placeholder="e.g. Write a submarine sonar ping quest where the player discovers glowing sunken ruins..."
                  class="w-full p-3 text-xs border border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 text-slate-900"
                  data-testid="ai-modal-prompt-input"
                ></textarea>
              </div>

              <!-- Extra options based on tab -->
              @if (activeTab() === 'dialogue') {
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label for="ai-char-name-input" class="block text-xs font-bold text-slate-700 mb-1">Character Name</label>
                    <input
                      id="ai-char-name-input"
                      type="text"
                      [value]="characterName()"
                      (input)="characterName.set($any($event.target).value)"
                      placeholder="e.g. Captain Mahigo"
                      class="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label for="ai-char-mood-select" class="block text-xs font-bold text-slate-700 mb-1">Character Mood</label>
                    <select
                      id="ai-char-mood-select"
                      [value]="characterMood()"
                      (change)="characterMood.set($any($event.target).value)"
                      class="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="happy">Happy &amp; Adventurous</option>
                      <option value="heroic">Heroic &amp; Brave</option>
                      <option value="mysterious">Mysterious &amp; Wise</option>
                      <option value="funny">Funny &amp; Silly</option>
                      <option value="dramatic">Dramatic Rival</option>
                    </select>
                  </div>
                </div>
              }

              @if (activeTab() === 'costume') {
                <div>
                  <span class="block text-xs font-bold text-slate-700 mb-1">Art Style</span>
                  <div class="flex flex-wrap gap-2">
                    @for (st of ['pixel-art', 'cartoon', 'vector', 'fantasy']; track st) {
                      <button
                        type="button"
                        (click)="costumeStyle.set(st)"
                        [class]="
                          'px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ' +
                          (costumeStyle() === st
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500'
                            : 'bg-white border-slate-200 text-slate-600')
                        "
                      >
                        {{ st }}
                      </button>
                    }
                  </div>
                </div>
              }

              <!-- Provider selection -->
              <div class="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2">
                <span class="text-xs font-bold text-indigo-900 block">AI CDN Service (Zero Key Required)</span>
                <div class="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    (click)="selectedProvider.set('pollinations')"
                    [class]="
                      'px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-center cursor-pointer ' +
                      (selectedProvider() === 'pollinations'
                        ? 'bg-white border-indigo-600 text-indigo-700 shadow-xs ring-1 ring-indigo-600'
                        : 'bg-white/70 border-slate-200 text-slate-600')
                    "
                  >
                    🌸 Pollinations CDN
                  </button>
                  <button
                    type="button"
                    (click)="selectedProvider.set('puter')"
                    [class]="
                      'px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-center cursor-pointer ' +
                      (selectedProvider() === 'puter'
                        ? 'bg-white border-indigo-600 text-indigo-700 shadow-xs ring-1 ring-indigo-600'
                        : 'bg-white/70 border-slate-200 text-slate-600')
                    "
                  >
                    ⚡ Puter.js CDN
                  </button>
                  <button
                    type="button"
                    (click)="selectedProvider.set('mahigo_cloud')"
                    [class]="
                      'px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-center cursor-pointer ' +
                      (selectedProvider() === 'mahigo_cloud'
                        ? 'bg-white border-indigo-600 text-indigo-700 shadow-xs ring-1 ring-indigo-600'
                        : 'bg-white/70 border-slate-200 text-slate-600')
                    "
                  >
                    ☁️ Auto Coordinator
                  </button>
                </div>
              </div>

              <!-- Action buttons -->
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="runAiGeneration()"
                  [disabled]="loading()"
                  data-testid="ai-modal-generate-btn"
                  class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md cursor-pointer transition-all"
                >
                  <mat-icon class="text-[18px]">auto_awesome</mat-icon>
                  <span>{{ loading() ? 'Querying AI CDN...' : 'Generate with Zero-Key AI CDN' }}</span>
                </button>

                @if (activeTab() === 'costume') {
                  <button
                    type="button"
                    (click)="runCostumeSpriteGeneration()"
                    [disabled]="loading()"
                    class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-all shadow-md"
                  >
                    🎨 Paint Sprite
                  </button>
                }
              </div>
            </div>

            <!-- Right Output & Preview -->
            <div class="lg:col-span-5 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-700">CDN Response</span>
                @if (lastLatency() > 0) {
                  <span class="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    ⚡ {{ lastLatency() }}ms
                  </span>
                }
              </div>

              <div class="flex-1 min-h-[180px] p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-y-auto border border-slate-800 space-y-2">
                @if (loading()) {
                  <div class="flex flex-col items-center justify-center py-10 gap-2 text-indigo-300">
                    <div class="w-7 h-7 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                    <span>Reaching AI CDN...</span>
                  </div>
                } @else if (responseText()) {
                  <p class="whitespace-pre-wrap leading-relaxed">{{ responseText() }}</p>
                } @else {
                  <p class="text-slate-400 italic">No output yet. Enter a prompt or select a preset and click "Generate".</p>
                }
              </div>

              @if (costumePreview()) {
                <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <img [src]="costumePreview()!" alt="Costume Preview" referrerpolicy="no-referrer" class="w-12 h-12 object-contain bg-white rounded-lg p-1 border border-indigo-100" />
                    <div>
                      <span class="font-bold text-xs text-indigo-950 block">AI Costume Created</span>
                      <span class="text-[11px] text-indigo-600">Added to selected sprite!</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    (click)="studio.activeEditorTab.set('costumes')"
                    class="px-2.5 py-1 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer"
                  >
                    Open Editor
                  </button>
                </div>
              }

              <!-- Actions on Output -->
              @if (responseText()) {
                <div class="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    (click)="copyOutput()"
                    class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <mat-icon class="text-[15px] !w-4 !h-4 leading-none">content_copy</mat-icon>
                    <span>{{ copied() ? 'Copied!' : 'Copy Text' }}</span>
                  </button>

                  <button
                    type="button"
                    (click)="applyAsSayText()"
                    class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <mat-icon class="text-[15px] !w-4 !h-4 leading-none">record_voice_over</mat-icon>
                    <span>Say on Sprite</span>
                  </button>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div class="flex items-center gap-2">
            <span class="font-bold text-slate-700">Supported Blocks:</span>
            <code class="px-1.5 py-0.5 rounded bg-slate-200 text-[11px] text-indigo-900 font-mono">ai_ask</code>
            <code class="px-1.5 py-0.5 rounded bg-slate-200 text-[11px] text-indigo-900 font-mono">ai_say</code>
            <code class="px-1.5 py-0.5 rounded bg-slate-200 text-[11px] text-indigo-900 font-mono">ai_character_dialogue</code>
            <code class="px-1.5 py-0.5 rounded bg-slate-200 text-[11px] text-indigo-900 font-mono">ai_generate_costume</code>
          </div>

          <button
            type="button"
            (click)="studio.aiModalOpen.set(false)"
            class="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AiModalComponent {
  readonly studio = inject(StudioService);

  readonly activeTab = signal<AiModalTab>('playground');
  readonly selectedProvider = signal<AiProviderId>('pollinations');
  readonly promptText = signal<string>('What is an exciting quest for an ocean explorer submarine?');
  readonly characterName = signal<string>('Captain Mahigo');
  readonly characterMood = signal<string>('heroic');
  readonly costumeStyle = signal<string>('pixel-art');

  readonly loading = signal<boolean>(false);
  readonly responseText = signal<string>('');
  readonly lastLatency = signal<number>(0);
  readonly costumePreview = signal<string | null>(null);
  readonly copied = signal<boolean>(false);

  readonly presetList = PRESET_PROMPTS;

  activeProviderLabel(): string {
    switch (this.selectedProvider()) {
      case 'pollinations':
        return 'Pollinations AI CDN';
      case 'puter':
        return 'Puter.js CDN';
      case 'mahigo_cloud':
        return 'Mahigo Cloud CDN';
    }
  }

  onPromptInput(event: Event): void {
    const val = (event.target as HTMLTextAreaElement).value;
    this.promptText.set(val);
  }

  applyPreset(preset: PresetPrompt): void {
    this.promptText.set(preset.prompt);
    if (preset.character) this.characterName.set(preset.character);
    if (preset.mood) this.characterMood.set(preset.mood);
    if (preset.category === 'dialogue') this.activeTab.set('dialogue');
    else if (preset.category === 'quest') this.activeTab.set('quests');
    else this.activeTab.set('playground');
  }

  async runAiGeneration(): Promise<void> {
    const prompt = this.promptText().trim();
    if (!prompt) return;

    this.loading.set(true);
    this.copied.set(false);
    try {
      let sys: string | undefined;
      let char: string | undefined;
      if (this.activeTab() === 'dialogue') {
        char = this.characterName();
        sys = `You are roleplaying as the game character "${char}". Mood: ${this.characterMood()}. Reply in character with 1-2 short playful kid-friendly lines.`;
      } else if (this.activeTab() === 'quests') {
        sys = 'You are a kid-friendly game quest designer. Write 1 exciting, simple Scratch game quest objective.';
      }

      const res = await generateAiText(prompt, this.selectedProvider(), sys, char);
      this.responseText.set(res.text);
      this.lastLatency.set(res.latencyMs);
    } catch (err) {
      this.responseText.set(`Error reaching CDN: ${err instanceof Error ? err.message : 'Unknown'}`);
    } finally {
      this.loading.set(false);
    }
  }

  async runCostumeSpriteGeneration(): Promise<void> {
    const prompt = this.promptText().trim() || 'submarine creature';
    this.loading.set(true);
    try {
      const asset = await this.studio.generateAiCostumeForSelected(prompt, this.costumeStyle());
      this.costumePreview.set(asset.dataUrl);
      this.responseText.set(`Generated costume "${asset.name}" and added to current sprite!`);
    } catch (err) {
      this.responseText.set(`Costume error: ${err instanceof Error ? err.message : 'Unknown'}`);
    } finally {
      this.loading.set(false);
    }
  }

  async copyOutput(): Promise<void> {
    const text = this.responseText();
    if (!text || typeof navigator === 'undefined') return;
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      // ignore
    }
  }

  applyAsSayText(): void {
    const text = this.responseText();
    if (!text) return;
    const sprite = this.studio.selectedTarget();
    if (sprite) {
      this.studio.setSpriteSay(sprite.id, text, 4000);
    }
  }
}
