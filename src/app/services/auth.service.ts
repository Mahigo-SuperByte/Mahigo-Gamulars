import {Injectable, PLATFORM_ID, computed, inject, signal} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {
  estimateProjectBytes,
  formatStorageBytes,
  idbDeleteProject,
  idbGetProject,
  idbListProjects,
  idbPutProject,
} from '../engine/indexed-db';
import {MahigoProject, SavedProjectSummary, UserAccount} from '../engine/types';

const TOKEN_KEY = 'mahigo_auth_token';
const USER_KEY = 'mahigo_auth_user';
const LOCAL_PROJECTS_KEY = 'mahigo_local_saved_projects';

export type SaveDestination = 'auto' | 'indexeddb' | 'account_and_indexeddb';

@Injectable({providedIn: 'root'})
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly currentUser = signal<UserAccount | null>(null);
  readonly isAuthenticated = computed(() => Boolean(this.currentUser()));

  readonly authModalOpen = signal<boolean>(false);
  readonly saveModalOpen = signal<boolean>(false);
  readonly activeTab = signal<'signin' | 'signup' | 'projects' | 'community'>('signin');

  readonly savedProjects = signal<SavedProjectSummary[]>([]);
  readonly totalIndexedDbBytes = computed(() =>
    this.savedProjects().reduce((sum, item) => sum + (item.savedToIndexedDb ? (item.sizeBytes ?? 0) : 0), 0),
  );
  readonly formattedIndexedDbUsage = computed(() => formatStorageBytes(this.totalIndexedDbBytes()));

  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly errorMsg = signal<string | null>(null);
  readonly successMsg = signal<string | null>(null);

  constructor() {
    if (this.isBrowser) {
      this.initStoredAuth();
    }
  }

  private async initStoredAuth(): Promise<void> {
    try {
      const storedUser = localStorage.getItem(USER_KEY);
      if (storedUser) {
        this.currentUser.set(JSON.parse(storedUser) as UserAccount);
      }
    } catch {
      // ignore JSON parse error
    }

    await this.migrateLegacyLocalStorageToIndexedDb();
    await this.loadSavedProjects();

    const token = this.getToken();
    if (token) {
      fetch('/api/mahigo/auth/me', {
        headers: {Authorization: `Bearer ${token}`},
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: {ok?: boolean; user?: UserAccount} | null) => {
          if (data?.user) {
            this.currentUser.set(data.user);
            localStorage.setItem(USER_KEY, JSON.stringify(data.user));
          }
        })
        .catch(() => {
          // offline support
        });
    }
  }

  private async migrateLegacyLocalStorageToIndexedDb(): Promise<void> {
    if (!this.isBrowser) return;
    try {
      const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
      if (!raw) return;
      const legacyList = JSON.parse(raw) as SavedProjectSummary[];
      if (!Array.isArray(legacyList) || legacyList.length === 0) return;

      for (const summary of legacyList) {
        const existingIdb = await idbGetProject(summary.id);
        if (existingIdb) continue;
        const projRaw = localStorage.getItem(`mahigo_project_data_${summary.id}`);
        if (!projRaw) continue;
        const parsedProj = JSON.parse(projRaw) as MahigoProject;
        await idbPutProject({...summary, savedToIndexedDb: true}, parsedProj);
      }
    } catch {
      // ignore legacy migration error
    }
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  setToken(token: string, user: UserAccount): void {
    if (this.isBrowser) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
    this.currentUser.set(user);
  }

  openAuthModal(tab: 'signin' | 'signup' | 'projects' | 'community' = 'signin'): void {
    this.activeTab.set(tab);
    this.errorMsg.set(null);
    this.successMsg.set(null);
    this.authModalOpen.set(true);
    this.loadSavedProjects();
  }

  closeAuthModal(): void {
    this.authModalOpen.set(false);
    this.errorMsg.set(null);
  }

  openSaveModal(): void {
    this.openAuthModal(this.isAuthenticated() ? 'projects' : 'projects');
  }

  closeSaveModal(): void {
    this.saveModalOpen.set(false);
  }

  async login(usernameOrEmail: string, password = ''): Promise<boolean> {
    const cleanUser = usernameOrEmail.trim();
    if (!cleanUser) {
      this.errorMsg.set('Please enter a username or email.');
      return false;
    }

    this.loading.set(true);
    this.errorMsg.set(null);

    try {
      const res = await fetch('/api/mahigo/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: cleanUser, password}),
      });

      const data = (await res.json()) as {ok: boolean; user?: UserAccount; token?: string; error?: string};
      if (data.ok && data.user && data.token) {
        this.setToken(data.token, data.user);
        this.successMsg.set(`Signed in as ${data.user.username}`);
        await this.loadSavedProjects();
        return true;
      }
      this.errorMsg.set(data.error || 'Login failed. Please check your credentials.');
      return false;
    } catch {
      const mockUser: UserAccount = {
        id: `local_${Date.now()}`,
        username: cleanUser.split('@')[0],
        email: cleanUser.includes('@') ? cleanUser : `${cleanUser}@mahigo.local`,
        avatar: '⭐',
        bio: 'Mahigo Game Creator',
        createdAt: Date.now(),
      };
      this.setToken('mock_token_offline', mockUser);
      this.successMsg.set(`Signed in as ${mockUser.username} (IndexedDB Offline Mode)`);
      await this.loadSavedProjects();
      return true;
    } finally {
      this.loading.set(false);
    }
  }

  async signUp(username: string, email: string, password = '', avatar = '🚀'): Promise<boolean> {
    const cleanName = username.trim();
    if (!cleanName || cleanName.length < 2) {
      this.errorMsg.set('Username must be at least 2 characters.');
      return false;
    }

    this.loading.set(true);
    this.errorMsg.set(null);

    try {
      const res = await fetch('/api/mahigo/auth/signup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: cleanName, email: email.trim(), password, avatar}),
      });

      const data = (await res.json()) as {ok: boolean; user?: UserAccount; token?: string; error?: string};
      if (data.ok && data.user && data.token) {
        this.setToken(data.token, data.user);
        this.successMsg.set(`Account created! Welcome, ${data.user.username}!`);
        await this.loadSavedProjects();
        return true;
      }
      this.errorMsg.set(data.error || 'Failed to create account.');
      return false;
    } catch {
      const localUser: UserAccount = {
        id: `usr_${Date.now()}`,
        username: cleanName,
        email: email || `${cleanName.toLowerCase()}@mahigo.game`,
        avatar,
        bio: 'Scratch & .glory game creator',
        createdAt: Date.now(),
      };
      this.setToken('local_token', localUser);
      this.successMsg.set(`Welcome ${cleanName}!`);
      await this.loadSavedProjects();
      return true;
    } finally {
      this.loading.set(false);
    }
  }

  loginAsDemo(username = 'MahigoMaker', avatar = '🐬'): void {
    const demoUser: UserAccount = {
      id: 'user_mahigo_maker',
      username,
      email: `${username.toLowerCase()}@mahigo.local`,
      avatar,
      bio: 'Junior Game Designer at Mahigo Gamulars',
      createdAt: Date.now() - 86400000 * 3,
    };
    this.setToken('token_demo_mahigo', demoUser);
    this.successMsg.set(`Welcome back, ${username}!`);
    this.loadSavedProjects();
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    this.currentUser.set(null);
    fetch('/api/mahigo/auth/logout', {method: 'POST'}).catch(() => {
      // ignore
    });
    this.loadSavedProjects();
  }

  async loadSavedProjects(): Promise<SavedProjectSummary[]> {
    const token = this.getToken();
    let idbProjects: SavedProjectSummary[] = [];
    try {
      idbProjects = await idbListProjects();
    } catch {
      idbProjects = [];
    }

    let accountProjects: SavedProjectSummary[] = [];
    if (this.isAuthenticated()) {
      try {
        const res = await fetch('/api/mahigo/projects', {
          headers: token ? {Authorization: `Bearer ${token}`} : {},
        });
        if (res.ok) {
          const data = (await res.json()) as {ok: boolean; projects?: SavedProjectSummary[]};
          if (data.ok && Array.isArray(data.projects)) {
            accountProjects = data.projects.map((p) => ({...p, savedToAccount: true}));
          }
        }
      } catch {
        accountProjects = [];
      }
    }

    const mergedMap = new Map<string, SavedProjectSummary>();

    for (const idbItem of idbProjects) {
      mergedMap.set(idbItem.id, {
        ...idbItem,
        savedToIndexedDb: true,
        savedToAccount: idbItem.savedToAccount ?? false,
      });
    }

    for (const accItem of accountProjects) {
      const existing = mergedMap.get(accItem.id);
      mergedMap.set(accItem.id, {
        ...(existing ?? accItem),
        ...accItem,
        savedToAccount: true,
        savedToIndexedDb: Boolean(existing?.savedToIndexedDb),
        sizeBytes: existing?.sizeBytes ?? accItem.sizeBytes,
      });
    }

    const merged = [...mergedMap.values()].sort((a, b) => b.updatedAt - a.updatedAt);
    this.savedProjects.set(merged);
    return merged;
  }

  async saveCurrentProject(
    project: MahigoProject,
    title?: string,
    description?: string,
    destination: SaveDestination = 'auto',
  ): Promise<{ok: boolean; summary?: SavedProjectSummary; error?: string}> {
    const activeTitle = title?.trim() || project.title || 'Untitled Game';
    const activeDesc = description?.trim() || project.description || 'Made with Mahigo Glory Studio';
    const token = this.getToken();
    const user = this.currentUser();

    const projectCopy: MahigoProject = {
      ...project,
      id: project.id || `proj_${Date.now()}`,
      title: activeTitle,
      description: activeDesc,
    };

    const targetsCount = projectCopy.targets.length;
    const thumbnailSvg = this.generateProjectThumbnail(projectCopy);
    const sizeBytes = estimateProjectBytes(projectCopy);
    const now = Date.now();

    this.saving.set(true);
    this.errorMsg.set(null);

    const baseSummary: SavedProjectSummary = {
      id: projectCopy.id,
      userId: user?.id || 'local_indexeddb',
      title: activeTitle,
      description: activeDesc,
      author: user?.username || 'Local Creator',
      targetsCount,
      updatedAt: now,
      createdAt: now,
      thumbnailSvg,
      savedToIndexedDb: true,
      savedToAccount: false,
      sizeBytes,
    };

    try {
      // 1. Always persist full project (including binary costumes & audio) into IndexedDB
      await idbPutProject(baseSummary, projectCopy);

      const shouldSyncAccount =
        destination === 'account_and_indexeddb' ||
        (destination === 'auto' && this.isAuthenticated());

      if (shouldSyncAccount && this.isAuthenticated()) {
        try {
          const payload = {
            id: projectCopy.id,
            title: activeTitle,
            description: activeDesc,
            targetsCount,
            thumbnailSvg,
            projectJson: projectCopy,
          };
          const res = await fetch('/api/mahigo/projects/save', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? {Authorization: `Bearer ${token}`} : {}),
            },
            body: JSON.stringify(payload),
          });
          const data = (await res.json()) as {ok: boolean; project?: SavedProjectSummary; error?: string};
          if (data.ok && data.project) {
            const combinedSummary: SavedProjectSummary = {
              ...data.project,
              savedToAccount: true,
              savedToIndexedDb: true,
              sizeBytes,
            };
            await idbPutProject(combinedSummary, projectCopy);
            this.successMsg.set(`Project "${activeTitle}" saved to Account & IndexedDB!`);
            await this.loadSavedProjects();
            return {ok: true, summary: combinedSummary};
          }
        } catch {
          // Account sync failed, IndexedDB still succeeded
        }
      }

      this.successMsg.set(`Project "${activeTitle}" saved to IndexedDB (${formatStorageBytes(sizeBytes)})!`);
      await this.loadSavedProjects();
      return {ok: true, summary: baseSummary};
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save project';
      this.errorMsg.set(msg);
      return {ok: false, error: msg};
    } finally {
      this.saving.set(false);
    }
  }

  async syncProjectToAccount(summary: SavedProjectSummary): Promise<boolean> {
    if (!this.isAuthenticated()) {
      this.errorMsg.set('Sign in first to sync this IndexedDB project to your Account.');
      return false;
    }
    const project = await this.fetchProjectData(summary.id);
    if (!project) {
      this.errorMsg.set(`Could not read "${summary.title}" from IndexedDB.`);
      return false;
    }
    const res = await this.saveCurrentProject(project, summary.title, summary.description, 'account_and_indexeddb');
    return res.ok;
  }

  async fetchProjectData(projectId: string): Promise<MahigoProject | null> {
    try {
      const idbRec = await idbGetProject(projectId);
      if (idbRec?.projectJson) {
        return idbRec.projectJson;
      }
    } catch {
      // continue to server lookup
    }

    try {
      const res = await fetch(`/api/mahigo/projects/${projectId}`);
      if (res.ok) {
        const data = (await res.json()) as {
          ok: boolean;
          project?: SavedProjectSummary & {projectJson: MahigoProject};
        };
        if (data.ok && data.project?.projectJson) {
          const full = data.project.projectJson;
          await idbPutProject(
            {
              id: data.project.id,
              userId: data.project.userId,
              title: data.project.title,
              description: data.project.description,
              author: data.project.author,
              targetsCount: data.project.targetsCount,
              updatedAt: data.project.updatedAt,
              createdAt: data.project.createdAt,
              thumbnailSvg: data.project.thumbnailSvg,
              savedToAccount: true,
              savedToIndexedDb: true,
              sizeBytes: estimateProjectBytes(full),
            },
            full,
          );
          return full;
        }
      }
    } catch {
      // offline
    }

    return null;
  }

  async deleteSavedProject(projectId: string): Promise<boolean> {
    try {
      await idbDeleteProject(projectId);
    } catch {
      // ignore
    }

    try {
      await fetch(`/api/mahigo/projects/${projectId}`, {method: 'DELETE'});
    } catch {
      // ignore
    }

    if (this.isBrowser) {
      localStorage.removeItem(`mahigo_project_data_${projectId}`);
    }

    await this.loadSavedProjects();
    return true;
  }

  private generateProjectThumbnail(project: MahigoProject): string {
    const count = project.targets.length;
    const title = (project.title || 'Game')
      .slice(0, 18)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;background:#1E3A8A">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1E3A8A"/>
          <stop offset="100%" stop-color="#0284C7"/>
        </linearGradient>
      </defs>
      <rect width="240" height="80" fill="url(#bg)"/>
      <circle cx="120" cy="34" r="18" fill="#38BDF8" opacity="0.3"/>
      <circle cx="120" cy="34" r="12" fill="#FFFFFF" opacity="0.95"/>
      <path d="M114 39 L120 26 L126 39 Z" fill="#0369A1"/>
      <text x="120" y="68" font-family="sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${title}</text>
      <text x="230" y="16" font-family="sans-serif" font-size="9" font-weight="bold" fill="#BAE6FD" text-anchor="end">${count} targets</text>
    </svg>`;
  }
}
