import {ChangeDetectionStrategy, Component, HostListener, inject} from '@angular/core';
import {STARTER_PROJECTS} from '../engine/starter-projects';
import {TOTAL_TEMPLATE_COUNT} from '../engine/template-catalog';
import {AuthModalComponent} from './auth-modal.component';
import {EsrbBadgeComponent} from './esrb-badge.component';
import {SpriteCollectionModalComponent} from './sprite-collection-modal.component';
import {TemplateBrowserModalComponent} from './template-browser-modal.component';
import {AuthService} from '../services/auth.service';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-title-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EsrbBadgeComponent, AuthModalComponent, TemplateBrowserModalComponent, SpriteCollectionModalComponent],
  template: `
    <main class="min-h-screen bg-[var(--m-bg)] text-[var(--m-ink)] flex flex-col justify-between">
      <!-- Clean Top Publisher Bar -->
      <div class="w-full max-w-[1360px] mx-auto px-6 lg:px-10 pt-6 flex flex-wrap items-center justify-between gap-6">
        <div class="flex items-center gap-3">
          <svg
            viewBox="0 0 44 44"
            class="w-10 h-10 shrink-0"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="40" height="40" rx="11" [attr.fill]="studio.currentTheme().accentHex" />
            <path d="M11 29 L17 14 L22 23 L27 14 L33 29" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="22" cy="11" r="2.5" fill="#FFFFFF" opacity="0.85" />
          </svg>
          <div>
            <div class="font-display font-bold text-lg tracking-tight text-[var(--m-ink)] whitespace-nowrap">
              Mahigo Gamulars
            </div>
            <div class="text-xs text-[var(--m-muted)]">
              Mahigo Glory Studio · SB3 &amp; .glory Engine
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <app-esrb-badge />

          @if (auth.currentUser(); as user) {
            <button
              type="button"
              (click)="auth.openAuthModal('projects')"
              data-testid="title-account-btn"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--m-ink)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{{ user.avatar || '⭐' }}</span>
              <span>{{ user.username }} (My Projects)</span>
            </button>
          } @else {
            <button
              type="button"
              (click)="auth.openAuthModal('signin')"
              data-testid="title-signin-btn"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span class="material-icons text-[18px]" aria-hidden="true">account_circle</span>
              <span>Sign In / Sign Up</span>
            </button>
          }

          <button
            type="button"
            (click)="auth.openAuthModal('community')"
            data-testid="title-community-showcase-btn"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span class="material-icons text-[18px]" aria-hidden="true">public</span>
            <span>Online Server Showcase</span>
          </button>

          <button
            type="button"
            (click)="studio.openAboutUs()"
            data-testid="title-about-btn"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span class="material-icons text-[18px]" aria-hidden="true">info</span>
            <span>About Us</span>
          </button>

          <button
            type="button"
            (click)="studio.openAboutUs()"
            data-testid="title-about-btn"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span class="material-icons text-[18px]" aria-hidden="true">info</span>
            <span>About Us</span>
          </button>

          <button
            type="button"
            (click)="studio.openAboutUs()"
            data-testid="title-about-btn"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span class="material-icons text-[18px]" aria-hidden="true">info</span>
            <span>About Us</span>
          </button>

          <label
            class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] rounded-lg hover:bg-[var(--m-tint)] transition-colors whitespace-nowrap shrink-0"
          >
            <span class="material-icons text-[18px]" aria-hidden="true">folder_open</span>
            <span>Open .SB3 / .GLORY</span>
            <input
              type="file"
              accept=".sb3,.glory,.zip"
              class="sr-only"
              (change)="onFileSelected($event)"
            />
          </label>
          <button
            type="button"
            (click)="startDefault()"
            class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span class="material-icons text-[18px]" aria-hidden="true">play_arrow</span>
            <span>Open Game Studio</span>
          </button>
        </div>
      </div>

      <!-- Hero Showcase Banner -->
      <section class="w-full max-w-[1360px] mx-auto px-6 lg:px-10 py-6">
        <div class="relative rounded-2xl overflow-hidden border border-[var(--m-border-strong)] bg-[var(--m-hero-bg)] shadow-sm min-h-[380px] flex items-center">
          <img
            src="/src/assets/images/mahigo_title_art_1796114134512.jpg"
            alt="Mahigo Gamulars blue and white game workshop illustration"
            referrerpolicy="no-referrer"
            class="hidden lg:block absolute inset-0 w-full h-full object-cover object-right"
          />

          <div class="relative z-10 w-full lg:w-[52%] p-8 lg:p-12 flex flex-col justify-center gap-6 bg-[var(--m-hero-bg)]/90 lg:bg-transparent">
            <div class="space-y-3">
              <p class="text-sm font-semibold text-[var(--m-primary-hover)] tracking-tight">
                Mahigo Gamulars · Kids Game Creation Suite
              </p>
              <h1 class="font-display font-extrabold text-3xl lg:text-5xl leading-[1.08] tracking-tight text-[var(--m-ink)] [text-wrap:balance]">
                Build Scratch SB3 &amp; .glory Games with Living Blocks
              </h1>
              <p class="text-sm lg:text-base leading-relaxed text-[var(--m-ink)]/85 max-w-[46ch]">
                Snap together Blockly Scratch blocks, drag sprites directly onto the Stage, build Easy 3D Worlds, speak with TTS, and inspect WebAssembly in Kusum Debug.
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-start="true"
                (click)="startDefault()"
                class="inline-flex items-center gap-2 px-6 py-3 text-base font-bold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-xl shadow-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <span class="material-icons text-[20px]" aria-hidden="true">rocket_launch</span>
                <span>Launch Ocean Dasher</span>
              </button>

              <button
                type="button"
                (click)="startBlank()"
                class="inline-flex items-center gap-2 px-5 py-3 text-base font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <span class="material-icons text-[20px]" aria-hidden="true">add_box</span>
                <span>Blank .GLORY Project</span>
              </button>

              <button
                type="button"
                data-testid="title-sprite-collections-btn"
                (click)="studio.spriteCollectionModalOpen.set(true)"
                class="inline-flex items-center gap-2 px-5 py-3 text-base font-semibold text-[var(--m-primary-hover)] bg-white border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <span class="material-icons text-[20px]" aria-hidden="true">auto_fix_high</span>
                <span>Sprite Collections · Make Glory Game</span>
              </button>
            </div>

            <p class="text-xs font-medium text-[var(--m-muted)]">
              Press Enter or Space to open studio · Rated E for Everyone · Supports .sb3 &amp; .glory archives
            </p>
          </div>
        </div>
      </section>

      <!-- Starter SB3 & .GLORY Projects Row -->
      <section class="w-full max-w-[1360px] mx-auto px-6 lg:px-10 pb-8">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-baseline gap-3">
            <h2 class="font-display font-bold text-lg text-[var(--m-ink)]">
              Featured Templates
            </h2>
            <span class="text-xs text-[var(--m-muted)] tabular-nums">
              {{ totalTemplates }} playable Scratch &amp; .glory projects ready to remix
            </span>
          </div>

          <button
            type="button"
            (click)="studio.templatesModalOpen.set(true)"
            data-testid="browse-500-templates-btn"
            class="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <span class="material-icons text-[16px]" aria-hidden="true">grid_view</span>
            <span>Browse All {{ totalTemplates }} Templates</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          @for (starter of starters; track starter.id) {
            <button
              type="button"
              (click)="startTemplate(starter.id)"
              class="text-left bg-white hover:bg-[var(--m-tint)] border border-[var(--m-border)] hover:border-[var(--m-primary)] rounded-xl p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-display font-bold text-base text-[var(--m-ink)]">
                    {{ starter.label }}
                  </span>
                  <span class="material-icons text-[var(--m-primary)] text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </div>
                <p class="text-xs leading-relaxed text-[var(--m-muted)]">
                  {{ starter.description }}
                </p>
              </div>
              <div class="text-[11px] font-medium text-[var(--m-primary-hover)] pt-2 border-t border-[var(--m-tint)]">
                {{ starter.extensionsText }}
              </div>
            </button>
          }
        </div>
      </section>

      <!-- Quiet Footer with About Us, Fluxer & Contact Email -->
      <footer class="w-full border-t border-[var(--m-border)] bg-[var(--m-surface)]/70">
        <div class="w-full max-w-[1360px] mx-auto px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--m-muted)]">
          <div class="flex items-center gap-3">
            <span class="font-semibold text-[var(--m-ink)]">Mahigo Gamulars</span>
            <button
              type="button"
              (click)="studio.openAboutUs()"
              data-testid="footer-about-btn"
              class="text-[var(--m-primary-hover)] font-semibold hover:underline cursor-pointer"
            >
              About Mahigo Gamulars
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-5">
            <a
              href="https://fluxer.gg/yjqeSH0f"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-[var(--m-ink)] font-medium transition-colors"
            >
              Fluxer (Alternative Discord): https://fluxer.gg/yjqeSH0f
            </a>
            <a
              href="mailto:fossguru7@gmail.com"
              class="hover:text-[var(--m-ink)] font-medium transition-colors"
            >
              Contact: fossguru7@gmail.com
            </a>
          </div>
        </div>
      </footer>

      @if (auth.authModalOpen()) {
        <app-auth-modal />
      }
      @if (studio.templatesModalOpen()) {
        <app-template-browser-modal />
      }
      @if (studio.spriteCollectionModalOpen()) {
        <app-sprite-collection-modal />
      }
    </main>
  `,
})
export class TitleScreenComponent {
  readonly studio = inject(StudioService);
  readonly auth = inject(AuthService);
  readonly totalTemplates = TOTAL_TEMPLATE_COUNT;

  readonly starters = STARTER_PROJECTS.map((s) => {
    const sample = s.create();
    return {
      id: s.id,
      label: s.label,
      description: sample.description,
      extensionsText:
        sample.activeExtensions.length > 0
          ? `Extensions: ${sample.activeExtensions.join(' · ')}`
          : 'Core Scratch Blocks',
    };
  });

  @HostListener('window:keydown', ['$event'])
  onKeyDown(ev: KeyboardEvent): void {
    if (this.studio.screenMode() !== 'title') return;
    if (ev.key === 'Enter' || ev.key === ' ') {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'button' || activeTag === 'label' || activeTag === 'a') return;
      ev.preventDefault();
      this.startDefault();
    }
  }

  startDefault(): void {
    this.studio.enterStudio('ocean');
  }

  startBlank(): void {
    this.studio.createBlankProject();
    this.studio.enterStudio();
  }

  startTemplate(id: string): void {
    this.studio.enterStudio(id);
  }

  onFileSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.studio.importProjectFile(file);
    }
    input.value = '';
  }
}
