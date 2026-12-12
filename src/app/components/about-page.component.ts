import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {TOTAL_TEMPLATE_COUNT} from '../engine/template-catalog';
import {AuthService} from '../services/auth.service';
import {StudioService} from '../services/studio.service';
import {AuthModalComponent} from './auth-modal.component';
import {EsrbBadgeComponent} from './esrb-badge.component';
import {TemplateBrowserModalComponent} from './template-browser-modal.component';

interface CapabilityItem {
  num: string;
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-about-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    EsrbBadgeComponent,
    AuthModalComponent,
    TemplateBrowserModalComponent,
  ],
  template: `
    <div class="min-h-screen bg-[var(--m-bg)] text-[var(--m-ink)] flex flex-col">
      <!-- Top Navigation Bar (3-Zone Editorial Header) -->
      <header class="sticky top-0 z-30 bg-[var(--m-surface)]/95 backdrop-blur border-b border-[var(--m-border)]">
        <div class="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            (click)="studio.returnToTitle()"
            data-testid="about-brand-home-btn"
            class="flex items-center gap-2.5 sm:gap-3 text-left hover:opacity-90 transition-opacity cursor-pointer shrink-0"
          >
            <svg viewBox="0 0 40 40" class="w-8 h-8 sm:w-9 sm:h-9 shrink-0" aria-hidden="true">
              <rect x="2" y="2" width="36" height="36" rx="10" [attr.fill]="studio.currentTheme().accentHex" />
              <path
                d="M10 26 L15.5 13 L20 21 L24.5 13 L30 26"
                fill="none"
                stroke="#FFFFFF"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="20" cy="10" r="2.2" fill="#FFFFFF" opacity="0.9" />
            </svg>
            <div>
              <div class="font-display font-bold text-sm sm:text-base tracking-tight text-[var(--m-ink)] whitespace-nowrap">
                Mahigo Gamulars
              </div>
              <div class="hidden sm:block text-[11px] text-[var(--m-muted)] whitespace-nowrap">
                About Us &amp; Community
              </div>
            </div>
          </button>

          <nav aria-label="About page sections" class="hidden md:flex items-center gap-6">
            <button
              type="button"
              (click)="scrollToSection('about-story')"
              class="text-sm font-medium text-[var(--m-muted)] hover:text-[var(--m-ink)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Our Story
            </button>
            <button
              type="button"
              (click)="scrollToSection('about-capabilities')"
              class="text-sm font-medium text-[var(--m-muted)] hover:text-[var(--m-ink)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Capabilities
            </button>
            <button
              type="button"
              (click)="scrollToSection('about-social')"
              class="text-sm font-medium text-[var(--m-muted)] hover:text-[var(--m-ink)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Social Media
            </button>
            <button
              type="button"
              (click)="scrollToSection('about-contact')"
              class="text-sm font-medium text-[var(--m-muted)] hover:text-[var(--m-ink)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Contact Us
            </button>
          </nav>

          <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              (click)="studio.returnToTitle()"
              data-testid="about-back-home-btn"
              class="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-[var(--m-ink)] bg-[var(--m-surface)] border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <mat-icon class="!text-[16px] !w-[16px] !h-[16px] sm:!text-[18px] sm:!w-[18px] sm:!h-[18px]">home</mat-icon>
              <span>Home</span>
            </button>

            @if (studio.aboutReturnTarget() === 'studio') {
              <button
                type="button"
                (click)="studio.closeAboutUs()"
                data-testid="about-back-studio-btn"
                class="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] sm:!text-[18px] sm:!w-[18px] sm:!h-[18px]">arrow_back</mat-icon>
                <span>Back to Studio</span>
              </button>
            } @else {
              <button
                type="button"
                (click)="studio.enterStudio('ocean')"
                data-testid="about-open-studio-btn"
                class="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] sm:!text-[18px] sm:!w-[18px] sm:!h-[18px]">play_arrow</mat-icon>
                <span>Open Studio</span>
              </button>
            }
          </div>
        </div>
      </header>

      <main class="flex-1">
        <!-- Hero Section -->
        <section id="about-story" class="w-full max-w-[1320px] mx-auto px-6 lg:px-10 pt-10 pb-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div class="lg:col-span-6 space-y-6">
              <div class="flex items-center gap-3">
                <p class="text-xs font-bold uppercase tracking-widest text-[var(--m-primary-hover)]">
                  About Mahigo Gamulars
                </p>
                <app-esrb-badge [compact]="true" />
              </div>

              <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight text-[var(--m-ink)] [text-wrap:balance]">
                A Playful Studio Built for Creators of Interactive Games
              </h1>

              <p class="text-base leading-relaxed text-[var(--m-muted)] max-w-[54ch]">
                Mahigo Gamulars brings together Scratch-compatible <strong class="text-[var(--m-ink)]">.SB3</strong> archives, extended <strong class="text-[var(--m-ink)]">.GLORY</strong> game bundles, node workflows, and direct JavaScript &amp; Python scripting inside a fast, kid-friendly workshop.
              </p>

              <p class="text-sm leading-relaxed text-[var(--m-muted)] max-w-[56ch]">
                Whether you are snapping together your very first jumping hero, building an Easy 3D scene, composing synth melodies, or sharing playable builds on the live community showcase, everything runs directly in your browser with zero setup barriers.
              </p>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  (click)="studio.enterStudio('ocean')"
                  class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">rocket_launch</mat-icon>
                  <span>Start Building</span>
                </button>

                <button
                  type="button"
                  (click)="scrollToSection('about-contact')"
                  class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--m-primary-hover)] bg-[var(--m-surface)] border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">mail</mat-icon>
                  <span>Contact Us</span>
                </button>

                <a
                  href="https://fluxer.gg/yjqeSH0f"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[var(--m-ink)] bg-[var(--m-soft)] border border-[var(--m-border)] hover:bg-[var(--m-tint)] rounded-xl transition-colors whitespace-nowrap"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[var(--m-primary)]">forum</mat-icon>
                  <span>Fluxer Community</span>
                </a>
              </div>
            </div>

            <div class="lg:col-span-6">
              <div class="relative rounded-2xl overflow-hidden border border-[var(--m-border-strong)] bg-gradient-to-br from-[var(--m-hero-bg)] via-[var(--m-tint)] to-[var(--m-surface)] shadow-sm aspect-[16/11]">
                <img
                  src="/src/assets/images/mahigo_title_art_1796114134512.jpg"
                  alt="Mahigo Gamulars studio showcase artwork"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover object-right scale-[1.9] origin-right"
                />
              </div>
            </div>
          </div>

          <!-- 4-Column Stat Bar -->
          <div class="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[var(--m-border)] rounded-2xl bg-[var(--m-surface)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--m-border)] overflow-hidden">
            <div class="p-5 sm:p-6">
              <div class="font-display font-extrabold text-2xl sm:text-3xl text-[var(--m-ink)] tabular-nums">
                {{ totalTemplates }}+
              </div>
              <div class="mt-1 text-xs sm:text-sm font-medium text-[var(--m-muted)]">
                Playable SB3 &amp; .glory Templates
              </div>
            </div>
            <div class="p-5 sm:p-6">
              <div class="font-display font-extrabold text-2xl sm:text-3xl text-[var(--m-ink)] tabular-nums">
                3 Styles
              </div>
              <div class="mt-1 text-xs sm:text-sm font-medium text-[var(--m-muted)]">
                Scratch, Microsoft PXT &amp; Blockly
              </div>
            </div>
            <div class="p-5 sm:p-6">
              <div class="font-display font-extrabold text-2xl sm:text-3xl text-[var(--m-ink)] tabular-nums">
                4 Engines
              </div>
              <div class="mt-1 text-xs sm:text-sm font-medium text-[var(--m-muted)]">
                LiteGraph, Rete, CodeMirror &amp; Monaco
              </div>
            </div>
            <div class="p-5 sm:p-6">
              <div class="font-display font-extrabold text-2xl sm:text-3xl text-[var(--m-ink)] tabular-nums">
                WebGL + 2D
              </div>
              <div class="mt-1 text-xs sm:text-sm font-medium text-[var(--m-muted)]">
                Hybrid Stage, 3D Worlds &amp; KudWasm
              </div>
            </div>
          </div>
        </section>

        <!-- Numbered Capabilities Section -->
        <section id="about-capabilities" class="border-y border-[var(--m-border)] bg-[var(--m-surface)]">
          <div class="w-full max-w-[1320px] mx-auto px-6 lg:px-10 py-14">
            <div class="max-w-[60ch] mb-10">
              <p class="text-xs font-bold uppercase tracking-widest text-[var(--m-primary-hover)] mb-2">
                Inside the Engine
              </p>
              <h2 class="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[var(--m-ink)]">
                Designed to grow from first block to full-stack game archive
              </h2>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              @for (item of capabilities; track item.num) {
                <article class="p-6 rounded-xl border border-[var(--m-border)] bg-[var(--m-soft)] flex flex-col gap-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs font-bold text-[var(--m-primary-hover)] tabular-nums">
                      {{ item.num }}
                    </span>
                    <mat-icon class="!text-[20px] !w-[20px] !h-[20px] text-[var(--m-primary)]">
                      {{ item.icon }}
                    </mat-icon>
                  </div>
                  <h3 class="font-display font-bold text-base text-[var(--m-ink)]">
                    {{ item.title }}
                  </h3>
                  <p class="text-sm leading-relaxed text-[var(--m-muted)]">
                    {{ item.description }}
                  </p>
                </article>
              }
            </div>
          </div>
        </section>

        <!-- Two-Column Social Media & Contact Us Section -->
        <section class="w-full max-w-[1320px] mx-auto px-6 lg:px-10 py-14">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Left Column: Social Medias (Fluxer Alternative Discord + Community Links) -->
            <div id="about-social" class="lg:col-span-5 space-y-6">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-[var(--m-primary-hover)] mb-2">
                  Social Medias
                </p>
                <h2 class="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[var(--m-ink)]">
                  Connect with Mahigo Gamulars
                </h2>
                <p class="mt-2 text-sm leading-relaxed text-[var(--m-muted)]">
                  Share your .GLORY and .SB3 games, suggest new sprite collections, and hang out with fellow creators on our official community channel.
                </p>
              </div>

              <!-- Fluxer (Alternative Discord) Primary Social Card -->
              <div
                data-testid="about-fluxer-card"
                class="p-6 rounded-2xl border border-[var(--m-border-strong)] bg-[var(--m-surface)] shadow-xs space-y-4"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-xl bg-[var(--m-tint)] border border-[var(--m-border-strong)] flex items-center justify-center shrink-0">
                      <mat-icon class="!text-[22px] !w-[22px] !h-[22px] text-[var(--m-primary)]">forum</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-display font-bold text-lg text-[var(--m-ink)]">
                        Fluxer (Alternative Discord)
                      </h3>
                      <p class="text-xs text-[var(--m-muted)]">
                        Official Mahigo Gamulars Community Server
                      </p>
                    </div>
                  </div>
                </div>

                <p class="text-sm leading-relaxed text-[var(--m-muted)]">
                  Join our Fluxer server to swap game templates, get help with Blockly or Python scripts, report bugs, and showcase new Glory builds.
                </p>

                <div class="p-3 rounded-lg bg-[var(--m-soft)] border border-[var(--m-border)] font-mono text-xs text-[var(--m-ink)] break-all">
                  https://fluxer.gg/yjqeSH0f
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://fluxer.gg/yjqeSH0f"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="about-fluxer-link"
                    class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] rounded-xl transition-colors whitespace-nowrap"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">open_in_new</mat-icon>
                    <span>Join on Fluxer</span>
                  </a>

                  <button
                    type="button"
                    (click)="copyText('https://fluxer.gg/yjqeSH0f', 'fluxer')"
                    data-testid="about-copy-fluxer-btn"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-[var(--m-primary-hover)] bg-[var(--m-surface)] border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">
                      {{ copiedKey() === 'fluxer' ? 'check' : 'content_copy' }}
                    </mat-icon>
                    <span>{{ copiedKey() === 'fluxer' ? 'Copied Link' : 'Copy Invite' }}</span>
                  </button>
                </div>
              </div>

              <!-- Lemmy (Reddit Alternative) Community Card -->
              <div
                data-testid="about-lemmy-card"
                class="p-6 rounded-2xl border border-[var(--m-border-strong)] bg-[var(--m-surface)] shadow-xs space-y-4"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center shrink-0">
                      <mat-icon class="!text-[22px] !w-[22px] !h-[22px] text-orange-600">hub</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-display font-bold text-lg text-[var(--m-ink)]">
                        Lemmy (Reddit Alternative)
                      </h3>
                      <p class="text-xs text-[var(--m-muted)]">
                        Mahigo Gamulars Community
                      </p>
                    </div>
                  </div>
                </div>

                <p class="text-sm leading-relaxed text-[var(--m-muted)]">
                  Subscribe to our Lemmy community to discuss game design ideas, share custom sprite packages, and vote on upcoming features.
                </p>

                <div class="p-3 rounded-lg bg-[var(--m-soft)] border border-[var(--m-border)] font-mono text-xs text-[var(--m-ink)] break-all">
                  https://lemmy.world/c/MahigoGamulars
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://lemmy.world/c/MahigoGamulars"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="about-lemmy-link"
                    class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors whitespace-nowrap shadow-xs"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">open_in_new</mat-icon>
                    <span>Visit on Lemmy</span>
                  </a>

                  <button
                    type="button"
                    (click)="copyText('https://lemmy.world/c/MahigoGamulars', 'lemmy')"
                    data-testid="about-copy-lemmy-btn"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-[var(--m-primary-hover)] bg-[var(--m-surface)] border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">
                      {{ copiedKey() === 'lemmy' ? 'check' : 'content_copy' }}
                    </mat-icon>
                    <span>{{ copiedKey() === 'lemmy' ? 'Copied Community Link' : 'Copy Community URL' }}</span>
                  </button>
                </div>
              </div>

              <!-- Quick Community & Template Links -->
              <div class="p-5 rounded-2xl border border-[var(--m-border)] bg-[var(--m-soft)] space-y-3">
                <h3 class="font-display font-bold text-sm text-[var(--m-ink)]">
                  Explore Community Projects
                </h3>
                <div class="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    (click)="auth.openAuthModal('community')"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--m-primary-hover)] bg-[var(--m-surface)] border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">public</mat-icon>
                    <span>Online Server Showcase</span>
                  </button>
                  <button
                    type="button"
                    (click)="studio.templatesModalOpen.set(true)"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--m-primary-hover)] bg-[var(--m-surface)] border border-[var(--m-border-strong)] hover:bg-[var(--m-tint)] rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">grid_view</mat-icon>
                    <span>Browse {{ totalTemplates }} Templates</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Right Column: Contact Us (Direct Email + Inquiry Form) -->
            <div id="about-contact" class="lg:col-span-7">
              <div class="p-6 sm:p-8 rounded-2xl border border-[var(--m-border-strong)] bg-[var(--m-surface)] shadow-xs space-y-6">
                <div class="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--m-border)]">
                  <div>
                    <p class="text-xs font-bold uppercase tracking-widest text-[var(--m-primary-hover)] mb-1.5">
                      Contact Us
                    </p>
                    <h2 class="font-display font-extrabold text-2xl tracking-tight text-[var(--m-ink)]">
                      Get in Touch with the Creator Team
                    </h2>
                    <p class="mt-1.5 text-sm text-[var(--m-muted)]">
                      Questions, school workshop inquiries, bug reports, or collaboration ideas are always welcome.
                    </p>
                  </div>

                  <div class="flex flex-col items-start sm:items-end gap-2 shrink-0">
                    <a
                      href="mailto:fossguru7@gmail.com"
                      data-testid="about-email-link"
                      class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--m-tint)] hover:bg-[var(--m-tint-strong)] border border-[var(--m-border-strong)] text-sm font-bold text-[var(--m-primary-hover)] transition-colors whitespace-nowrap"
                    >
                      <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">mail</mat-icon>
                      <span>fossguru7@gmail.com</span>
                    </a>

                    <button
                      type="button"
                      (click)="copyText('fossguru7@gmail.com', 'email')"
                      data-testid="about-copy-email-btn"
                      class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--m-muted)] hover:text-[var(--m-ink)] cursor-pointer"
                    >
                      <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">
                        {{ copiedKey() === 'email' ? 'check' : 'content_copy' }}
                      </mat-icon>
                      <span>{{ copiedKey() === 'email' ? 'Email copied' : 'Copy email address' }}</span>
                    </button>
                  </div>
                </div>

                <form [formGroup]="contactForm" (ngSubmit)="submitContactForm()" class="space-y-4" novalidate>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="contact-name" class="block text-xs font-bold text-[var(--m-ink)] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        formControlName="name"
                        data-testid="contact-name-input"
                        placeholder="Alex Creator"
                        class="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[var(--m-soft)] border border-[var(--m-border-strong)] text-[var(--m-ink)] placeholder-[var(--m-muted)]/60 focus:outline-none focus:border-[var(--m-primary)] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label for="contact-email" class="block text-xs font-bold text-[var(--m-ink)] mb-1.5">
                        Your Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        formControlName="email"
                        data-testid="contact-email-input"
                        placeholder="you@example.com"
                        class="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[var(--m-soft)] border border-[var(--m-border-strong)] text-[var(--m-ink)] placeholder-[var(--m-muted)]/60 focus:outline-none focus:border-[var(--m-primary)] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label for="contact-topic" class="block text-xs font-bold text-[var(--m-ink)] mb-1.5">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      formControlName="topic"
                      data-testid="contact-topic-select"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[var(--m-soft)] border border-[var(--m-border-strong)] text-[var(--m-ink)] focus:outline-none focus:border-[var(--m-primary)] focus:bg-white"
                    >
                      <option value="General Question">General Question</option>
                      <option value="Bug Report or Fix Request">Bug Report or Fix Request</option>
                      <option value="Sprite & Template Suggestion">Sprite &amp; Template Suggestion</option>
                      <option value="Classroom or Workshop Use">Classroom or Workshop Use</option>
                      <option value="Collaboration">Collaboration</option>
                    </select>
                  </div>

                  <div>
                    <label for="contact-message" class="block text-xs font-bold text-[var(--m-ink)] mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows="4"
                      formControlName="message"
                      data-testid="contact-message-input"
                      placeholder="Tell us what you are building in Mahigo Gamulars or how we can help..."
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[var(--m-soft)] border border-[var(--m-border-strong)] text-[var(--m-ink)] placeholder-[var(--m-muted)]/60 focus:outline-none focus:border-[var(--m-primary)] focus:bg-white resize-y"
                    ></textarea>
                  </div>

                  @if (submitFeedback(); as feedback) {
                    <div
                      role="status"
                      data-testid="contact-form-status"
                      [class]="
                        'px-4 py-3 rounded-xl text-sm font-medium border flex items-start gap-2.5 ' +
                        (feedback.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900')
                      "
                    >
                      <mat-icon class="!text-[18px] !w-[18px] !h-[18px] mt-0.5 shrink-0">
                        {{ feedback.ok ? 'check_circle' : 'error_outline' }}
                      </mat-icon>
                      <span>{{ feedback.text }}</span>
                    </div>
                  }

                  <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      [disabled]="submitting()"
                      data-testid="contact-submit-btn"
                      class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] disabled:opacity-60 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">send</mat-icon>
                      <span>{{ submitting() ? 'Sending...' : 'Send Message' }}</span>
                    </button>

                    <a
                      [href]="buildMailtoHref()"
                      class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--m-primary-hover)] hover:underline"
                    >
                      <mat-icon class="!text-[16px] !w-[16px] !h-[16px] shrink-0">open_in_new</mat-icon>
                      <span>Send directly via email app (fossguru7@gmail.com)</span>
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- Clean Footer -->
      <footer class="border-t border-[var(--m-border)] bg-[var(--m-surface)]">
        <div class="w-full max-w-[1320px] mx-auto px-6 lg:px-10 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--m-muted)]">
          <div class="flex items-center gap-2 font-semibold text-[var(--m-ink)]">
            <span>Mahigo Gamulars</span>
            <span aria-hidden="true">·</span>
            <span class="font-normal text-[var(--m-muted)]">Mahigo Glory Studio</span>
          </div>

          <div class="flex flex-wrap items-center gap-5">
            <a
              href="https://fluxer.gg/yjqeSH0f"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-[var(--m-ink)] font-medium transition-colors"
            >
              Fluxer: https://fluxer.gg/yjqeSH0f
            </a>
            <a
              href="https://lemmy.world/c/MahigoGamulars"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-[var(--m-ink)] font-medium transition-colors"
            >
              Lemmy: https://lemmy.world/c/MahigoGamulars
            </a>
            <a
              href="mailto:fossguru7@gmail.com"
              class="hover:text-[var(--m-ink)] font-medium transition-colors"
            >
              fossguru7@gmail.com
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
    </div>
  `,
})
export class AboutPageComponent {
  readonly studio = inject(StudioService);
  readonly auth = inject(AuthService);
  readonly totalTemplates = TOTAL_TEMPLATE_COUNT;

  readonly copiedKey = signal<'fluxer' | 'lemmy' | 'email' | null>(null);
  readonly submitting = signal<boolean>(false);
  readonly submitFeedback = signal<{ok: boolean; text: string} | null>(null);

  readonly contactForm = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(2)]}),
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    topic: new FormControl('General Question', {nonNullable: true}),
    message: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(5)]}),
  });

  readonly capabilities: CapabilityItem[] = [
    {
      num: '01.',
      title: 'Scratch .SB3 & .GLORY Archives',
      description: 'Open standard Scratch projects or export enhanced .glory packages with custom themes, synth audio, and workflow graphs intact.',
      icon: 'archive',
    },
    {
      num: '02.',
      title: 'Blocks, Workflows & Coding',
      description: 'Switch seamlessly between Scratch/PXT/Blockly blocks, LiteGraph or Rete node graphs, and CodeMirror or Monaco JavaScript & Python.',
      icon: 'extension',
    },
    {
      num: '03.',
      title: '3D Worlds, Synth & KudWasm',
      description: 'Build interactive sprites on a WebGL + 2D hybrid stage with built-in Web Audio synthesis, text-to-speech, and live WebAssembly inspection.',
      icon: 'view_in_ar',
    },
    {
      num: '04.',
      title: 'Online WebSocket Showcase',
      description: 'Save projects locally in IndexedDB, sync to your creator account, and publish playable builds to the online community showcase.',
      icon: 'public',
    },
  ];

  scrollToSection(sectionId: string): void {
    if (!this.studio.isBrowser) return;
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }

  async copyText(value: string, key: 'fluxer' | 'lemmy' | 'email'): Promise<void> {
    if (!this.studio.isBrowser) return;
    try {
      await navigator.clipboard.writeText(value);
      this.copiedKey.set(key);
      setTimeout(() => {
        if (this.copiedKey() === key) {
          this.copiedKey.set(null);
        }
      }, 2200);
    } catch {
      this.submitFeedback.set({
        ok: false,
        text: `Copy unavailable in this browser. You can select ${value} directly.`,
      });
    }
  }

  buildMailtoHref(): string {
    const raw = this.contactForm.getRawValue();
    const subject = encodeURIComponent(`[Mahigo Gamulars] ${raw.topic || 'General Question'}`);
    const bodyText = raw.message
      ? `Name: ${raw.name || 'Creator'}\nReply Email: ${raw.email || ''}\n\n${raw.message}`
      : 'Hello Mahigo Gamulars team,';
    return `mailto:fossguru7@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
  }

  async submitContactForm(): Promise<void> {
    this.contactForm.markAllAsTouched();
    const raw = this.contactForm.getRawValue();
    const name = raw.name.trim();
    const email = raw.email.trim();
    const topic = raw.topic.trim() || 'General Question';
    const message = raw.message.trim();

    if (name.length < 2) {
      this.submitFeedback.set({ok: false, text: 'Please enter your name (at least 2 characters).'});
      return;
    }
    if (this.contactForm.controls.email.invalid || !email.includes('@')) {
      this.submitFeedback.set({ok: false, text: 'Please provide a valid email address.'});
      return;
    }
    if (message.length < 5) {
      this.submitFeedback.set({ok: false, text: 'Please write a brief message before sending.'});
      return;
    }

    this.submitting.set(true);
    this.submitFeedback.set(null);

    try {
      const resp = await fetch('/api/mahigo/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, topic, message}),
      });
      const data = (await resp.json().catch(() => ({}))) as {ok?: boolean; message?: string; error?: string};
      if (resp.ok && data.ok) {
        this.submitFeedback.set({
          ok: true,
          text: data.message || 'Your message has been sent to Mahigo Gamulars (fossguru7@gmail.com).',
        });
        this.contactForm.reset({
          name: '',
          email: '',
          topic: 'General Question',
          message: '',
        });
      } else {
        this.submitFeedback.set({
          ok: false,
          text: data.error || 'Could not send your message. Please email fossguru7@gmail.com directly.',
        });
      }
    } catch {
      this.submitFeedback.set({
        ok: false,
        text: 'Network error sending your message. You can reach us directly at fossguru7@gmail.com.',
      });
    } finally {
      this.submitting.set(false);
    }
  }
}
