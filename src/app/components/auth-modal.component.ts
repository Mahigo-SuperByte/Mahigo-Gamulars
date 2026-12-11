import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';
import {MatIconModule} from '@angular/material/icon';
import {formatStorageBytes} from '../engine/indexed-db';
import {PublishedProjectSummary, SavedProjectSummary} from '../engine/types';
import {AuthService} from '../services/auth.service';
import {ProjectSyncService} from '../services/project-sync.service';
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
      data-testid="auth-modal"
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div class="w-full max-w-4xl bg-white rounded-2xl border border-[var(--m-border-strong)] shadow-2xl flex flex-col overflow-hidden max-h-[92vh]">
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
                <span>Account &amp; Online Server</span>
                <span
                  [class]="
                    'px-2 py-0.5 rounded-md text-[11px] font-semibold border flex items-center gap-1.5 ' +
                    (sync.wsConnected()
                      ? 'bg-emerald-500/30 text-emerald-100 border-emerald-400/40'
                      : 'bg-amber-500/30 text-amber-100 border-amber-400/40')
                  "
                >
                  <span
                    [class]="
                      'w-2 h-2 rounded-full ' +
                      (sync.wsConnected() ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400')
                    "
                  ></span>
                  <span>{{ sync.wsConnected() ? 'WebSocket Connected' : 'Connecting WebSocket...' }}</span>
                </span>
              </h2>
              <p class="text-xs text-blue-100/85">
                @if (auth.currentUser(); as u) {
                  Logged in as <strong>{{ u.username }}</strong> · Real-time WebSocket sync &amp; online publishing active
                } @else {
                  Save games to IndexedDB, sync to your Account, or publish games to the Online Community Server.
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
            <!-- Community Showcase Tab -->
            <button
              type="button"
              (click)="auth.activeTab.set('community')"
              data-testid="tab-online-community"
              [class]="
                'px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap tabular-nums ' +
                (auth.activeTab() === 'community'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200/60')
              "
            >
              <mat-icon class="text-[15px] leading-none">public</mat-icon>
              <span>Online Showcase ({{ sync.publishedProjects().length }})</span>
            </button>

            <!-- Saved Projects Tab -->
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
              <span>My Projects ({{ auth.savedProjects().length }})</span>
            </button>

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
          </div>

          <div class="flex items-center gap-2">
            @if (sync.wsConnected()) {
              <span class="text-[11px] font-semibold text-slate-500 tabular-nums hidden sm:inline">
                {{ sync.onlineCount() }} {{ sync.onlineCount() === 1 ? 'creator' : 'creators' }} online
              </span>
            }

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
          <!-- 1. ONLINE COMMUNITY SHOWCASE TAB -->
          @if (auth.activeTab() === 'community') {
            <div class="space-y-4">
              <!-- Showcase Toolbar -->
              <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                  <div class="relative flex-1 min-w-[180px]">
                    <mat-icon class="text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 text-sm pointer-events-none">
                      search
                    </mat-icon>
                    <input
                      type="text"
                      [value]="communitySearch()"
                      (input)="communitySearch.set($any($event.target).value)"
                      placeholder="Search online games..."
                      class="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  <div class="flex items-center gap-1 text-xs">
                    @for (t of communityTags; track t) {
                      <button
                        type="button"
                        (click)="selectedTag.set(t)"
                        [class]="
                          'px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ' +
                          (selectedTag() === t
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100')
                        "
                      >
                        {{ t }}
                      </button>
                    }
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="publish-current-game-btn"
                  (click)="openPublishModal()"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <mat-icon class="text-sm">cloud_upload</mat-icon>
                  <span>Publish Current Game Online</span>
                </button>
              </div>

              <!-- Community Grid -->
              @if (filteredPublished().length === 0) {
                <div class="py-12 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 space-y-2">
                  <mat-icon class="text-3xl text-slate-400">cloud_off</mat-icon>
                  <p>No published projects match your search.</p>
                  <button
                    type="button"
                    (click)="openPublishModal()"
                    class="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Be the first to publish a game!</span>
                  </button>
                </div>
              } @else {
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  @for (item of filteredPublished(); track item.id) {
                    <div class="bg-white rounded-xl border border-slate-200 hover:border-[#2563EB] shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
                      <div class="w-full h-24 bg-slate-900 overflow-hidden relative group">
                        @if (item.thumbnailSvg) {
                          <div class="w-full h-full" [innerHTML]="sanitizeSvg(item.thumbnailSvg)"></div>
                        } @else {
                          <div class="w-full h-full flex items-center justify-center bg-slate-800 text-white font-bold text-xs">
                            {{ item.title }}
                          </div>
                        }

                        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button
                            type="button"
                            (click)="onPlayPublished(item)"
                            class="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold shadow-sm cursor-pointer flex items-center gap-1 hover:bg-[#1D4ED8]"
                          >
                            <mat-icon class="text-sm">play_arrow</mat-icon>
                            <span>Play</span>
                          </button>
                          <button
                            type="button"
                            (click)="onRemixPublished(item)"
                            class="px-3 py-1.5 rounded-lg bg-white text-slate-800 text-xs font-bold shadow-sm cursor-pointer flex items-center gap-1 hover:bg-slate-100"
                          >
                            <mat-icon class="text-sm">edit</mat-icon>
                            <span>Remix</span>
                          </button>
                        </div>
                      </div>

                      <div class="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                        <div class="space-y-1">
                          <div class="flex items-center justify-between gap-1.5">
                            <h4 class="font-display font-bold text-sm text-slate-900 truncate">
                              {{ item.title }}
                            </h4>
                            <span class="text-[10px] text-slate-400 tabular-nums">
                              {{ item.targetsCount }} sprites
                            </span>
                          </div>

                          <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {{ item.description }}
                          </p>
                        </div>

                        <div class="space-y-2 pt-2 border-t border-slate-100">
                          <div class="flex flex-wrap items-center gap-1">
                            @for (tag of item.tags; track tag) {
                              <span class="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium">
                                #{{ tag }}
                              </span>
                            }
                          </div>

                          <div class="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <div class="flex items-center gap-1.5 truncate">
                              <span>{{ item.authorAvatar || '👤' }}</span>
                              <span class="font-semibold text-slate-700 truncate">{{ item.author }}</span>
                            </div>

                            <div class="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                (click)="onLikePublished(item)"
                                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-rose-50 text-slate-600 hover:text-rose-600 cursor-pointer transition-colors tabular-nums"
                                title="Like this game"
                              >
                                <span>❤️</span>
                                <span class="font-bold">{{ item.likes || 0 }}</span>
                              </button>
                              <span class="tabular-nums text-slate-400">👁️ {{ item.views || 0 }}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- 2. SAVED PROJECTS TAB -->
          @if (auth.activeTab() === 'projects') {
            <div class="space-y-4">
              <!-- Storage Summary Bar -->
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div class="flex items-center gap-2">
                  <mat-icon class="text-blue-600">dns</mat-icon>
                  <div>
                    <span class="font-bold text-slate-800">IndexedDB Vault:</span>
                    <span class="text-slate-600 ml-1 tabular-nums font-semibold">{{ auth.formattedIndexedDbUsage() }} used</span>
                    <span class="text-slate-400 ml-1">({{ auth.savedProjects().length }} projects)</span>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="onSaveCurrentProject()"
                    data-testid="save-current-project-btn"
                    class="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold cursor-pointer flex items-center gap-1 shadow-xs"
                  >
                    <mat-icon class="text-sm">save</mat-icon>
                    <span>Save Active Project</span>
                  </button>

                  <button
                    type="button"
                    (click)="openPublishModal()"
                    data-testid="publish-from-saved-btn"
                    class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer flex items-center gap-1 shadow-xs"
                  >
                    <mat-icon class="text-sm">public</mat-icon>
                    <span>Publish Online</span>
                  </button>
                </div>
              </div>

              <!-- Projects List -->
              @if (auth.savedProjects().length === 0) {
                <div class="py-12 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 space-y-2">
                  <mat-icon class="text-3xl text-slate-400">folder_open</mat-icon>
                  <p>No saved projects yet. Click "Save Active Project" to keep your work!</p>
                </div>
              } @else {
                <div class="space-y-2.5">
                  @for (item of auth.savedProjects(); track item.id) {
                    <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                      <div class="flex items-center gap-3 min-w-0 flex-1">
                        <div class="w-20 h-12 bg-slate-900 rounded-lg overflow-hidden shrink-0">
                          @if (item.thumbnailSvg) {
                            <div class="w-full h-full" [innerHTML]="sanitizeSvg(item.thumbnailSvg)"></div>
                          } @else {
                            <div class="w-full h-full flex items-center justify-center text-white text-[10px] font-bold">
                              {{ item.title }}
                            </div>
                          }
                        </div>

                        <div class="min-w-0 space-y-0.5">
                          <h4 class="font-display font-bold text-sm text-slate-900 truncate">
                            {{ item.title }}
                          </h4>
                          <p class="text-xs text-slate-500 truncate max-w-md">
                            {{ item.description }}
                          </p>
                          <div class="flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                            <span>{{ formatDate(item.updatedAt) }}</span>
                            <span>·</span>
                            <span>{{ item.targetsCount }} sprites</span>
                            <span>·</span>
                            <span class="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                              {{ storageLabel(item) }}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div class="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          (click)="onLoadSavedProject(item)"
                          class="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold cursor-pointer"
                        >
                          Open
                        </button>

                        <button
                          type="button"
                          (click)="onPublishSpecificProject(item)"
                          class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                          title="Publish this project to the Online Community Server"
                        >
                          <mat-icon class="text-xs">public</mat-icon>
                          <span>Publish</span>
                        </button>

                        @if (auth.isAuthenticated() && !item.savedToAccount) {
                          <button
                            type="button"
                            (click)="onSyncToAccount(item)"
                            class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                            title="Upload to your Account"
                          >
                            Sync Account
                          </button>
                        }

                        <button
                          type="button"
                          (click)="onDeleteSavedProject(item)"
                          class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete project"
                        >
                          <mat-icon class="text-[16px]">delete</mat-icon>
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- 3. SIGN IN TAB -->
          @if (auth.activeTab() === 'signin' && !auth.isAuthenticated()) {
            <form (submit)="onSignIn($event)" class="space-y-4 max-w-md mx-auto py-4">
              <div class="space-y-1">
                <label for="signin-username" class="block text-xs font-bold text-slate-700">Username or Email</label>
                <input
                  id="signin-username"
                  type="text"
                  [value]="loginUsername()"
                  (input)="loginUsername.set($any($event.target).value)"
                  placeholder="e.g. MahigoMaker"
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

              <div class="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  [disabled]="auth.loading()"
                  data-testid="auth-submit-btn"
                  class="flex-1 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <mat-icon class="text-sm">login</mat-icon>
                  <span>{{ auth.loading() ? 'Signing In...' : 'Log In & Sync Account' }}</span>
                </button>

                <button
                  type="button"
                  (click)="onQuickDemo()"
                  class="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 cursor-pointer"
                  data-testid="demo-login-btn"
                >
                  Quick Demo
                </button>
              </div>
            </form>
          }

          <!-- 4. SIGN UP TAB -->
          @if (auth.activeTab() === 'signup' && !auth.isAuthenticated()) {
            <form (submit)="onSignUp($event)" class="space-y-4 max-w-md mx-auto py-4">
              <div class="space-y-1">
                <label for="signup-username" class="block text-xs font-bold text-slate-700">Choose Username</label>
                <input
                  id="signup-username"
                  type="text"
                  [value]="signupUsername()"
                  (input)="signupUsername.set($any($event.target).value)"
                  placeholder="e.g. StarGamer"
                  required
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                />
              </div>

              <div class="space-y-1">
                <label for="signup-email" class="block text-xs font-bold text-slate-700">Email Address (Optional)</label>
                <input
                  id="signup-email"
                  type="email"
                  [value]="signupEmail()"
                  (input)="signupEmail.set($any($event.target).value)"
                  placeholder="gamer@example.com"
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                />
              </div>

              <div class="space-y-1">
                <label for="signup-password" class="block text-xs font-bold text-slate-700">Password</label>
                <input
                  id="signup-password"
                  type="password"
                  [value]="signupPassword()"
                  (input)="signupPassword.set($any($event.target).value)"
                  placeholder="At least 4 characters"
                  required
                  class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-slate-50"
                />
              </div>

              <div class="space-y-1">
                <span class="block text-xs font-bold text-slate-700">Choose Avatar</span>
                <div class="flex items-center gap-2">
                  @for (av of avatarChoices; track av) {
                    <button
                      type="button"
                      (click)="selectedAvatar.set(av)"
                      [class]="
                        'w-8 h-8 rounded-lg flex items-center justify-center text-base cursor-pointer transition-transform ' +
                        (selectedAvatar() === av
                          ? 'bg-[#2563EB] text-white scale-110 shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200')
                      "
                    >
                      {{ av }}
                    </button>
                  }
                </div>
              </div>

              <button
                type="submit"
                [disabled]="auth.loading()"
                class="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <mat-icon class="text-sm">person_add</mat-icon>
                <span>{{ auth.loading() ? 'Creating...' : 'Create Account' }}</span>
              </button>
            </form>
          }
        </div>

        <!-- Footer -->
        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span class="text-[11px]">Mahigo Online WebSocket Server · Live Project Persistence Active</span>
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

    <!-- PUBLISH ONLINE DIALOG MODAL -->
    @if (publishDialogOpen()) {
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-dialog-title"
        class="fixed inset-0 z-60 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div class="w-full max-w-md bg-white rounded-2xl border border-slate-300 shadow-2xl p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h3 id="publish-dialog-title" class="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <mat-icon class="text-[#2563EB]">cloud_upload</mat-icon>
              <span>Publish to Online Server</span>
            </h3>
            <button
              type="button"
              (click)="publishDialogOpen.set(false)"
              class="p-1 rounded-lg text-slate-400 hover:text-slate-800 cursor-pointer"
            >
              <mat-icon>close</mat-icon>
            </button>
          </div>

          <p class="text-xs text-slate-600">
            Publish your game to the live community showcase so other players and creators can discover, play, and remix it!
          </p>

          <div class="space-y-3">
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700">Game Title</span>
              <input
                type="text"
                data-testid="publish-title-input"
                [value]="publishTitle()"
                (input)="publishTitle.set($any($event.target).value)"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </label>

            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700">Description / Instructions</span>
              <textarea
                data-testid="publish-desc-input"
                [value]="publishDesc()"
                (input)="publishDesc.set($any($event.target).value)"
                rows="2"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              ></textarea>
            </label>

            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700">Tags (comma-separated)</span>
              <input
                type="text"
                data-testid="publish-tags-input"
                [value]="publishTags()"
                (input)="publishTags.set($any($event.target).value)"
                placeholder="arcade, space, boss, glory"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </label>
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              (click)="publishDialogOpen.set(false)"
              class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              data-testid="confirm-publish-btn"
              (click)="onConfirmPublish()"
              [disabled]="publishing()"
              class="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <mat-icon class="text-sm">publish</mat-icon>
              <span>{{ publishing() ? 'Publishing...' : 'Publish Game Now' }}</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AuthModalComponent {
  readonly auth = inject(AuthService);
  readonly sync = inject(ProjectSyncService);
  readonly studio = inject(StudioService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly loginUsername = signal<string>('MahigoMaker');
  readonly loginPassword = signal<string>('mahigo123');

  readonly signupUsername = signal<string>('');
  readonly signupEmail = signal<string>('');
  readonly signupPassword = signal<string>('');
  readonly selectedAvatar = signal<string>('🐬');

  readonly communitySearch = signal<string>('');
  readonly selectedTag = signal<string>('All');
  readonly communityTags = ['All', 'ocean', 'arcade', 'dungeon', 'boss', 'cyber', 'starter'];

  readonly publishDialogOpen = signal<boolean>(false);
  readonly publishTitle = signal<string>('');
  readonly publishDesc = signal<string>('');
  readonly publishTags = signal<string>('glory, arcade, game');
  readonly publishing = signal<boolean>(false);
  private pendingPublishProject: import('../engine/types').MahigoProject | null = null;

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

  filteredPublished(): PublishedProjectSummary[] {
    const q = this.communitySearch().trim().toLowerCase();
    const tag = this.selectedTag();
    return this.sync.publishedProjects().filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      if (tag !== 'All' && !p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        return false;
      }
      return true;
    });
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

  openPublishModal(specificProject?: import('../engine/types').MahigoProject): void {
    const proj = specificProject || this.studio.project();
    this.pendingPublishProject = proj;
    this.publishTitle.set(proj.title || 'My Glory Game');
    this.publishDesc.set(proj.description || 'Built in Mahigo Glory Studio');
    this.publishTags.set('glory, game, arcade');
    this.publishDialogOpen.set(true);
  }

  async onPublishSpecificProject(summary: SavedProjectSummary): Promise<void> {
    const full = await this.auth.fetchProjectData(summary.id);
    if (full) {
      this.openPublishModal(full);
    }
  }

  async onConfirmPublish(): Promise<void> {
    const proj = this.pendingPublishProject || this.studio.project();
    const title = this.publishTitle().trim() || proj.title || 'My Glory Game';
    const desc = this.publishDesc().trim() || proj.description || '';
    const tags = this.publishTags()
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    this.publishing.set(true);
    const res = await this.sync.publishProjectOnline(proj, title, desc, tags);
    this.publishing.set(false);

    if (res.ok) {
      this.publishDialogOpen.set(false);
      this.auth.activeTab.set('community');
      this.studio.showNotice(`Game "${title}" successfully published to Online Server!`);
    } else {
      this.auth.errorMsg.set(res.error || 'Failed to publish game online');
    }
  }

  async onPlayPublished(item: PublishedProjectSummary): Promise<void> {
    const project = await this.sync.fetchPublishedProjectData(item.id);
    if (project) {
      this.studio.setLoadedProject(project);
      this.studio.enterStudio();
      this.auth.closeAuthModal();
      this.studio.openPlayMode();
      this.studio.showNotice(`Playing "${project.title}" from Online Server`);
    } else {
      this.auth.errorMsg.set(`Could not load "${item.title}".`);
    }
  }

  async onRemixPublished(item: PublishedProjectSummary): Promise<void> {
    const project = await this.sync.fetchPublishedProjectData(item.id);
    if (project) {
      const remixed: import('../engine/types').MahigoProject = {
        ...project,
        id: `remix_${Date.now()}`,
        title: `${project.title} (Remix)`,
        author: this.auth.currentUser()?.username || 'You',
      };
      this.studio.setLoadedProject(remixed);
      this.studio.enterStudio();
      this.auth.closeAuthModal();
      this.studio.showNotice(`Remixed "${project.title}" into Studio!`);
    } else {
      this.auth.errorMsg.set(`Could not remix "${item.title}".`);
    }
  }

  onLikePublished(item: PublishedProjectSummary): void {
    this.sync.likePublishedProject(item.id);
  }
}
