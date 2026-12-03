import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';
import {MatIconModule} from '@angular/material/icon';
import {formatStorageBytes} from '../engine/indexed-db';
import {SavedProjectSummary} from '../engine/types';
import {AuthService} from '../services/auth.service';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-auth-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
      class="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div class="w-full max-w-2xl bg-white rounded-2xl border border-[var(--m-border-strong)] shadow-2xl flex flex-col overflow-hidden max-h-[92vh]">
        <!-- Header -->
        <div class="px-6 py-4 bg-gradient-to-r from-[#0F294D] via-[#1E3A8A] to-[#2563EB] text-white flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-xl">
              @if (auth.currentUser(); as u) {
                <span>{{ u.avatar || '⭐' }}</span>
              } @else {
                <mat-icon class="text-white">account_circle</mat-icon>
              }
            </div>
            <div>
              <h2 id="auth-dialog-title" class="font-display font-bold text-lg text-white flex items-center gap-2">
                <span>Account &amp; IndexedDB Vault</span>
                @if (auth.isAuthenticated()) {
                  <span class="px-2 py-0.5 rounded-md text-[11px] bg-emerald-500/30 text-emerald-100 border border-emerald-400/30">
                    Account Connected
                  </span>
                }
              </h2>
              <p class="text-xs text-blue-100/85">
                @if (auth.currentUser(); as u) {
                  Logged in as <strong>{{ u.username }}</strong> · {{ u.email }} · IndexedDB + Account Sync Active
                } @else {
                  Save projects to browser IndexedDB immediately, or sign in to sync with your Account.
                }
              </p>
            </div>
          </div>

          <button
            type="button"
            (click)="auth.closeAuthModal()"
            class="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close Account Dialog"
          >
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <!-- Tabs -->
        <div class="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto">
          <div class="flex items-center gap-1.5">
            @if (!auth.isAuthenticated()) {
              <button
                type="button"
                (click)="auth.activeTab.set('signin')"
                [class]="
                  'px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ' +
                  (auth.activeTab() === 'signin'
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/60')
                "
              >
                Sign In
              </button>
              <button
                type="button"
                (click)="auth.activeTab.set('signup')"
                [class]="
                  'px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ' +
                  (auth.activeTab() === 'signup'
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/60')
                "
              >
                Sign Up
              </button>
            }

            <button
              type="button"
              (click)="auth.activeTab.set('projects')"
              data-testid="saved-projects-tab-btn"
              [class]="
                'px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap tabular-nums ' +
                (auth.activeTab() === 'projects'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200/60')
              "
            >
              <mat-icon class="text-[15px] leading-none">storage</mat-icon>
              <span>Saved Projects ({{ auth.savedProjects().length }})</span>
            </button>
          </div>

          @if (auth.isAuthenticated()) {
            <button
              type="button"
              (click)="auth.logout()"
              class="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer whitespace-nowrap"
            >
              Sign Out
            </button>
          }
        </div>

        <!-- Notifications -->
        @if (auth.errorMsg(); as err) {
          <div class="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <mat-icon class="text-rose-500 text-sm">error</mat-icon>
            <span>{{ err }}</span>
          </div>
        }
        @if (auth.successMsg(); as msg) {
          <div class="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <mat-icon class="text-emerald-600 text-sm">check_circle</mat-icon>
            <span>{{ msg }}</span>
          </div>
        }

        <!-- Tab Body -->
        <div class="p-6 overflow-y-auto flex-1 space-y-4">
          <!-- SIGN IN TAB -->
          @if (auth.activeTab() === 'signin' && !auth.isAuthenticated()) {
            <form (submit)="onSignIn($event)" class="space-y-4">
              <div class="space-y-1">
                <label for="signin-username" class="block text-xs font-bold text-slate-700">Username or Email</label>
                <input
                  id="signin-username"
                  type="text"
                  [value]="loginUsername()"
                  (input)="loginUsername.set($any($event.target).value)"
                  placeholder="e.g. MahigoMaker or your@email.com"
                  required
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                  data-testid="signin-username-input"
                />
              </div>

              <div class="space-y-1">
                <label for="signin-password" class="block text-xs font-bold text-slate-700">Password</label>
                <input
                  id="signin-password"
                  type="password"
                  [value]="loginPassword()"
                  (input)="loginPassword.set($any($event.target).value)"
                  placeholder="••••••••"
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                  data-testid="signin-password-input"
                />
              </div>

              <div class="flex flex-col sm:flex-row items-center gap-2 pt-2">
                <button
                  type="submit"
                  [disabled]="auth.loading()"
                  data-testid="auth-submit-btn"
                  class="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <mat-icon class="text-sm">login</mat-icon>
                  <span>{{ auth.loading() ? 'Signing In...' : 'Log In & Sync Account' }}</span>
                </button>

                <button
                  type="button"
                  (click)="onQuickDemo()"
                  class="w-full sm:w-auto py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 cursor-pointer flex items-center justify-center gap-1"
                  data-testid="demo-login-btn"
                  title="One-click demo sign in without typing"
                >
                  <mat-icon class="text-sm text-amber-500">bolt</mat-icon>
                  <span>Quick Demo Account</span>
                </button>
              </div>

              <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Don't have an account?
                  <button
                    type="button"
                    (click)="auth.activeTab.set('signup')"
                    class="font-bold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Create one here
                  </button>
                </span>
                <button
                  type="button"
                  (click)="onSaveToIndexedDbOnly()"
                  data-testid="quick-save-indexeddb-btn"
                  class="font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Save to IndexedDB without Account →
                </button>
              </div>
            </form>
          }

          <!-- SIGN UP TAB -->
          @if (auth.activeTab() === 'signup' && !auth.isAuthenticated()) {
            <form (submit)="onSignUp($event)" class="space-y-4">
              <div class="space-y-1">
                <label for="signup-username" class="block text-xs font-bold text-slate-700">Choose Username</label>
                <input
                  id="signup-username"
                  type="text"
                  [value]="signupUsername()"
                  (input)="signupUsername.set($any($event.target).value)"
                  placeholder="e.g. PixelHero99"
                  required
                  minlength="2"
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                  data-testid="signup-username-input"
                />
              </div>

              <div class="space-y-1">
                <label for="signup-email" class="block text-xs font-bold text-slate-700">Email Address (Optional)</label>
                <input
                  id="signup-email"
                  type="email"
                  [value]="signupEmail()"
                  (input)="signupEmail.set($any($event.target).value)"
                  placeholder="e.g. hero@mahigo.game"
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                  data-testid="signup-email-input"
                />
              </div>

              <div class="space-y-1">
                <label for="signup-password" class="block text-xs font-bold text-slate-700">Password</label>
                <input
                  id="signup-password"
                  type="password"
                  [value]="signupPassword()"
                  (input)="signupPassword.set($any($event.target).value)"
                  placeholder="Minimum 4 characters"
                  required
                  minlength="4"
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                  data-testid="signup-password-input"
                />
              </div>

              <div class="space-y-1">
                <span class="block text-xs font-bold text-slate-700">Pick Avatar</span>
                <div class="flex items-center gap-2">
                  @for (av of avatarChoices; track av) {
                    <button
                      type="button"
                      (click)="selectedAvatar.set(av)"
                      [class]="
                        'w-9 h-9 rounded-xl flex items-center justify-center text-lg border cursor-pointer transition-all ' +
                        (selectedAvatar() === av
                          ? 'bg-blue-100 border-[#2563EB] ring-2 ring-[#2563EB]'
                          : 'bg-white border-slate-200 hover:bg-slate-50')
                      "
                    >
                      {{ av }}
                    </button>
                  }
                </div>
              </div>

              <div class="pt-2">
                <button
                  type="submit"
                  [disabled]="auth.loading()"
                  data-testid="signup-submit-btn"
                  class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] disabled:opacity-50 text-white font-bold text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <mat-icon class="text-sm">person_add</mat-icon>
                  <span>{{ auth.loading() ? 'Creating Account...' : 'Sign Up & Save Projects' }}</span>
                </button>
              </div>

              <div class="pt-2 text-center">
                <p class="text-xs text-slate-500">
                  Already have an account?
                  <button
                    type="button"
                    (click)="auth.activeTab.set('signin')"
                    class="font-bold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </form>
          }

          <!-- SAVED PROJECTS LIST TAB (IndexedDB + Account) -->
          @if (auth.activeTab() === 'projects' || auth.isAuthenticated()) {
            <div class="space-y-4">
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 class="font-bold text-xs text-[#0F294D]">Current Project: {{ studio.project().title }}</h4>
                  <p class="text-[11px] text-[#47648E] tabular-nums">
                    {{ studio.project().targets.length }} sprites · {{ studio.project().variables.length }} variables · IndexedDB usage: {{ auth.formattedIndexedDbUsage() }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    (click)="onSaveToIndexedDbOnly()"
                    [disabled]="auth.saving()"
                    data-testid="save-indexeddb-btn"
                    class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-50 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <mat-icon class="text-sm text-emerald-600">save</mat-icon>
                    <span>Save to IndexedDB</span>
                  </button>

                  @if (auth.isAuthenticated()) {
                    <button
                      type="button"
                      (click)="onSaveCurrentProject()"
                      [disabled]="auth.saving()"
                      data-testid="save-current-project-btn"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-xs"
                    >
                      <mat-icon class="text-sm">cloud_upload</mat-icon>
                      <span>{{ auth.saving() ? 'Saving...' : 'Save to Account & IndexedDB' }}</span>
                    </button>
                  } @else {
                    <button
                      type="button"
                      (click)="auth.activeTab.set('signin')"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                    >
                      <mat-icon class="text-sm">login</mat-icon>
                      <span>Sign In for Account Sync</span>
                    </button>
                  }
                </div>
              </div>

              <div>
                <h4 class="text-xs font-bold text-slate-700 mb-2 tabular-nums">
                  Saved Projects ({{ auth.savedProjects().length }})
                </h4>

                @if (auth.savedProjects().length === 0) {
                  <div class="p-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-300 space-y-2">
                    <mat-icon class="text-3xl text-slate-400">cloud_off</mat-icon>
                    <p class="text-xs text-slate-600 font-medium">No saved projects yet!</p>
                    <p class="text-[11px] text-slate-500">Save your current project to browser IndexedDB or your Mahigo Account.</p>
                  </div>
                } @else {
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    @for (item of auth.savedProjects(); track item.id) {
                      <div class="p-3 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors flex flex-col justify-between gap-2">
                        <div>
                          @if (item.thumbnailSvg) {
                            <div class="w-full h-20 rounded-lg overflow-hidden bg-slate-100 mb-2 flex items-center justify-center border border-slate-100" [innerHTML]="sanitizeSvg(item.thumbnailSvg)"></div>
                          }
                          <h5 class="font-bold text-xs text-[#0F294D] truncate">{{ item.title }}</h5>
                          <p class="text-[11px] text-slate-500 line-clamp-1">{{ item.description }}</p>
                          <div class="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                            <span>{{ storageLabel(item) }}</span>
                            <span>{{ formatSize(item.sizeBytes) }} · {{ formatDate(item.updatedAt) }}</span>
                          </div>
                        </div>

                        <div class="flex items-center justify-between gap-1 pt-2 border-t border-slate-100">
                          <div class="flex items-center gap-1.5">
                            <button
                              type="button"
                              (click)="onLoadSavedProject(item)"
                              class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold cursor-pointer"
                            >
                              Open
                            </button>

                            @if (auth.isAuthenticated() && !item.savedToAccount) {
                              <button
                                type="button"
                                (click)="onSyncToAccount(item)"
                                class="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold cursor-pointer"
                                title="Upload this IndexedDB project to your Account"
                              >
                                Sync Account
                              </button>
                            }
                          </div>

                          <button
                            type="button"
                            (click)="onDeleteSavedProject(item)"
                            class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete project"
                          >
                            <mat-icon class="text-[15px]">delete</mat-icon>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>

        <!-- Footer -->
        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span class="text-[11px]">Mahigo Account &amp; IndexedDB Storage · Supports .glory &amp; SB3</span>
          <button
            type="button"
            (click)="auth.closeAuthModal()"
            class="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AuthModalComponent {
  readonly auth = inject(AuthService);
  readonly studio = inject(StudioService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly loginUsername = signal<string>('MahigoMaker');
  readonly loginPassword = signal<string>('mahigo123');

  readonly signupUsername = signal<string>('');
  readonly signupEmail = signal<string>('');
  readonly signupPassword = signal<string>('');
  readonly selectedAvatar = signal<string>('🐬');

  readonly avatarChoices = ['🐬', '🚀', '🎮', '👾', '🌟', '🐱', '🤖', '⚡'];

  sanitizeSvg(svg: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }

  formatDate(timestamp: number): string {
    const d = new Date(timestamp);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`;
  }

  formatSize(bytes?: number): string {
    return formatStorageBytes(bytes ?? 0);
  }

  storageLabel(item: SavedProjectSummary): string {
    if (item.savedToAccount && item.savedToIndexedDb) return 'Account · IndexedDB';
    if (item.savedToAccount) return 'Account';
    return 'IndexedDB';
  }

  async onSignIn(e: Event): Promise<void> {
    e.preventDefault();
    const ok = await this.auth.login(this.loginUsername(), this.loginPassword());
    if (ok) {
      this.auth.activeTab.set('projects');
    }
  }

  async onSignUp(e: Event): Promise<void> {
    e.preventDefault();
    const ok = await this.auth.signUp(
      this.signupUsername(),
      this.signupEmail(),
      this.signupPassword(),
      this.selectedAvatar(),
    );
    if (ok) {
      this.auth.activeTab.set('projects');
    }
  }

  onQuickDemo(): void {
    this.auth.loginAsDemo('MahigoMaker', '🐬');
    this.auth.activeTab.set('projects');
  }

  async onSaveCurrentProject(): Promise<void> {
    const project = this.studio.project();
    const res = await this.auth.saveCurrentProject(project, undefined, undefined, 'account_and_indexeddb');
    if (res.ok) {
      this.studio.showNotice(`Project "${project.title}" saved to Account & IndexedDB!`);
    }
  }

  async onSaveToIndexedDbOnly(): Promise<void> {
    const project = this.studio.project();
    const res = await this.auth.saveCurrentProject(project, undefined, undefined, 'indexeddb');
    if (res.ok) {
      this.auth.activeTab.set('projects');
      this.studio.showNotice(`Project "${project.title}" saved to IndexedDB!`);
    }
  }

  async onSyncToAccount(summary: SavedProjectSummary): Promise<void> {
    const ok = await this.auth.syncProjectToAccount(summary);
    if (ok) {
      this.studio.showNotice(`Synced "${summary.title}" to your Account!`);
    }
  }

  async onLoadSavedProject(summary: SavedProjectSummary): Promise<void> {
    const fullProject = await this.auth.fetchProjectData(summary.id);
    if (fullProject) {
      this.studio.setLoadedProject(fullProject);
      this.studio.enterStudio();
      this.studio.redrawStageNow();
      this.studio.showNotice(`Loaded project "${fullProject.title}"`);
      this.auth.closeAuthModal();
    } else {
      this.auth.errorMsg.set(`Could not load project "${summary.title}".`);
    }
  }

  async onDeleteSavedProject(summary: SavedProjectSummary): Promise<void> {
    await this.auth.deleteSavedProject(summary.id);
    this.studio.showNotice(`Deleted "${summary.title}"`);
  }
}
