import {Injectable, PLATFORM_ID, inject, signal} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {
  MahigoProject,
  PublishedProjectSummary,
  SavedProjectSummary,
  WsClientMessage,
  WsServerMessage,
} from '../engine/types';
import {AuthService} from './auth.service';

@Injectable({providedIn: 'root'})
export class ProjectSyncService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly auth = inject(AuthService);

  readonly wsConnected = signal<boolean>(false);
  readonly connecting = signal<boolean>(false);
  readonly onlineCount = signal<number>(1);
  readonly publishedProjects = signal<PublishedProjectSummary[]>([]);
  readonly loadingPublished = signal<boolean>(false);
  readonly lastSyncTime = signal<number>(Date.now());

  private socket: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private pendingRequests = new Map<string, {resolve: (val: unknown) => void; reject: (err: unknown) => void; timer: ReturnType<typeof setTimeout>}>();

  constructor() {
    if (this.isBrowser) {
      this.initWebSocket();
      // Load initial published projects via REST immediately as well
      this.loadPublishedProjects();
    }
  }

  private getWsUrl(): string {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/api/ws/projects`;
  }

  private initWebSocket(): void {
    if (!this.isBrowser) return;
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.connecting.set(true);
    try {
      const url = this.getWsUrl();
      const ws = new WebSocket(url);
      this.socket = ws;

      ws.onopen = () => {
        this.connecting.set(false);
        this.wsConnected.set(true);
        this.reconnectAttempts = 0;
        this.lastSyncTime.set(Date.now());

        // Authenticate if token exists
        const token = this.auth.getToken();
        const user = this.auth.currentUser();
        if (token || user) {
          this.send({
            type: 'auth',
            token: token || undefined,
            username: user?.username || undefined,
          });
        }

        // Request shared published projects & user's account projects
        this.refreshPublishedOverWs();
        if (this.auth.isAuthenticated()) {
          this.send({type: 'list_projects'});
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as WsServerMessage;
          this.handleServerMessage(msg);
        } catch {
          // ignore invalid parse
        }
      };

      ws.onclose = () => {
        this.wsConnected.set(false);
        this.connecting.set(false);
        this.socket = null;
        this.scheduleReconnect();
      };

      ws.onerror = () => {
        this.wsConnected.set(false);
        this.connecting.set(false);
      };
    } catch {
      this.connecting.set(false);
      this.wsConnected.set(false);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = Math.min(10000, 1000 * Math.pow(1.5, this.reconnectAttempts));
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.initWebSocket();
    }, delay);
  }

  private handleServerMessage(msg: WsServerMessage): void {
    // 1. Resolve correlated request
    if (msg.replyTo && this.pendingRequests.has(msg.replyTo)) {
      const req = this.pendingRequests.get(msg.replyTo)!;
      clearTimeout(req.timer);
      this.pendingRequests.delete(msg.replyTo);
      req.resolve(msg);
    }

    // 2. Handle specific message types
    switch (msg.type) {
      case 'connected':
      case 'online_stats':
      case 'pong':
        if (typeof msg.onlineCount === 'number') {
          this.onlineCount.set(Math.max(1, msg.onlineCount));
        }
        break;

      case 'published_list':
        if (Array.isArray(msg.publishedProjects)) {
          this.publishedProjects.set(msg.publishedProjects);
          this.lastSyncTime.set(Date.now());
        }
        break;

      case 'project_published':
        if (msg.project) {
          const pub = msg.project as PublishedProjectSummary;
          this.publishedProjects.update((list) => {
            const filtered = list.filter((p) => p.id !== pub.id);
            return [pub, ...filtered];
          });
          this.lastSyncTime.set(Date.now());
        }
        break;

      case 'project_liked':
        if (msg.project && typeof msg.likes === 'number') {
          const targetId = msg.project.id;
          const nextLikes = msg.likes;
          this.publishedProjects.update((list) =>
            list.map((p) => (p.id === targetId ? {...p, likes: nextLikes} : p)),
          );
        }
        break;

      case 'projects_list':
        if (Array.isArray(msg.projects)) {
          // Merge with auth saved projects
          this.auth.savedProjects.update((existing) => {
            const map = new Map<string, SavedProjectSummary>();
            for (const item of existing) map.set(item.id, item);
            for (const item of msg.projects!) {
              const prev = map.get(item.id);
              map.set(item.id, {...(prev ?? item), ...item, savedToAccount: true});
            }
            return [...map.values()].sort((a, b) => b.updatedAt - a.updatedAt);
          });
        }
        break;
    }
  }

  send(msg: WsClientMessage): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }
    try {
      this.socket.send(JSON.stringify(msg));
      return true;
    } catch {
      return false;
    }
  }

  sendRequest<T = WsServerMessage>(msg: WsClientMessage, timeoutMs = 7000): Promise<T> {
    const id = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const fullMsg: WsClientMessage = {...msg, id};

    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error('WebSocket request timed out'));
      }, timeoutMs);

      this.pendingRequests.set(id, {
        resolve: (val: unknown) => resolve(val as T),
        reject: (err: unknown) => reject(err),
        timer,
      });
      const sent = this.send(fullMsg);
      if (!sent) {
        clearTimeout(timer);
        this.pendingRequests.delete(id);
        reject(new Error('WebSocket is not connected'));
      }
    });
  }

  private refreshPublishedOverWs(): void {
    this.send({type: 'list_published'});
  }

  async loadPublishedProjects(search?: string, tag?: string): Promise<PublishedProjectSummary[]> {
    this.loadingPublished.set(true);

    // Try WebSocket first
    if (this.wsConnected()) {
      try {
        const resp = await this.sendRequest<WsServerMessage>(
          {type: 'list_published', search, tag},
          4000,
        );
        if (resp.ok && Array.isArray(resp.publishedProjects)) {
          this.publishedProjects.set(resp.publishedProjects);
          this.loadingPublished.set(false);
          return resp.publishedProjects;
        }
      } catch {
        // Fallback to REST
      }
    }

    // Fallback to REST API
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      if (tag) params.set('tag', tag);
      const url = `/api/mahigo/published?${params.toString()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as {ok: boolean; publishedProjects?: PublishedProjectSummary[]};
        if (data.ok && Array.isArray(data.publishedProjects)) {
          this.publishedProjects.set(data.publishedProjects);
          this.lastSyncTime.set(Date.now());
          return data.publishedProjects;
        }
      }
    } catch {
      // offline
    } finally {
      this.loadingPublished.set(false);
    }

    return this.publishedProjects();
  }

  async publishProjectOnline(
    project: MahigoProject,
    title?: string,
    description?: string,
    tags: string[] = ['game', 'glory', 'arcade'],
  ): Promise<{ok: boolean; summary?: PublishedProjectSummary; error?: string}> {
    const activeTitle = (title?.trim() || project.title || 'My Glory Game').trim();
    const activeDesc = (description?.trim() || project.description || 'Published with Mahigo Glory Studio').trim();
    const user = this.auth.currentUser();
    const author = user?.username || 'Guest Maker';
    const authorAvatar = user?.avatar || '🚀';
    const thumbnailSvg = this.generateThumbnail(project, activeTitle);

    const payload = {
      id: project.id || `pub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: activeTitle,
      description: activeDesc,
      author,
      authorAvatar,
      tags: tags.length > 0 ? tags : ['glory', 'game'],
      targetsCount: project.targets.length,
      thumbnailSvg,
      projectJson: project,
    };

    // 1. Try WebSocket publication
    if (this.wsConnected()) {
      try {
        const resp = await this.sendRequest<WsServerMessage>(
          {
            type: 'publish_project',
            payload,
          },
          6000,
        );
        if (resp.ok && resp.project) {
          const pub = resp.project as PublishedProjectSummary;
          this.publishedProjects.update((list) => [pub, ...list.filter((p) => p.id !== pub.id)]);
          return {ok: true, summary: pub};
        }
      } catch {
        // Fallback to REST
      }
    }

    // 2. Fallback to HTTP REST
    try {
      const token = this.auth.getToken();
      const res = await fetch('/api/mahigo/published', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? {Authorization: `Bearer ${token}`} : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {ok: boolean; project?: PublishedProjectSummary; error?: string};
      if (data.ok && data.project) {
        this.publishedProjects.update((list) => [data.project!, ...list.filter((p) => p.id !== data.project!.id)]);
        return {ok: true, summary: data.project};
      }
      return {ok: false, error: data.error || 'Failed to publish project'};
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Publish request failed';
      return {ok: false, error: msg};
    }
  }

  async fetchPublishedProjectData(projectId: string): Promise<MahigoProject | null> {
    // 1. Try WebSocket
    if (this.wsConnected()) {
      try {
        const resp = await this.sendRequest<WsServerMessage>(
          {type: 'get_project', projectId, published: true},
          5000,
        );
        if (resp.ok && resp.projectJson) {
          return resp.projectJson;
        }
      } catch {
        // Fall through to REST
      }
    }

    // 2. Try REST
    try {
      const res = await fetch(`/api/mahigo/published/${projectId}`);
      if (res.ok) {
        const data = (await res.json()) as {
          ok: boolean;
          project?: PublishedProjectSummary & {projectJson: MahigoProject};
        };
        if (data.ok && data.project?.projectJson) {
          return data.project.projectJson;
        }
      }
    } catch {
      // offline
    }

    return null;
  }

  async likePublishedProject(projectId: string): Promise<number | null> {
    // Optimistic UI update
    let currentLikes = 0;
    this.publishedProjects.update((list) =>
      list.map((p) => {
        if (p.id === projectId) {
          currentLikes = (p.likes || 0) + 1;
          return {...p, likes: currentLikes};
        }
        return p;
      }),
    );

    // Send over WebSocket if available
    if (this.wsConnected()) {
      this.send({type: 'like_project', projectId});
      return currentLikes;
    }

    // Fallback to REST
    try {
      const res = await fetch(`/api/mahigo/published/${projectId}/like`, {method: 'POST'});
      if (res.ok) {
        const data = (await res.json()) as {ok: boolean; likes: number};
        if (data.ok) return data.likes;
      }
    } catch {
      // ignore
    }
    return currentLikes;
  }

  private generateThumbnail(project: MahigoProject, title: string): string {
    const cleanTitle = title.slice(0, 20).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const targetsCount = project.targets.length;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;background:#0F172A">
      <defs>
        <linearGradient id="pub_bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1E3A8A"/>
          <stop offset="100%" stop-color="#2563EB"/>
        </linearGradient>
      </defs>
      <rect width="240" height="80" fill="url(#pub_bg)"/>
      <circle cx="120" cy="34" r="18" fill="#38BDF8" opacity="0.35"/>
      <circle cx="120" cy="34" r="11" fill="#FFFFFF" opacity="0.95"/>
      <path d="M115 39 L120 27 L125 39 Z" fill="#1D4ED8"/>
      <text x="120" y="68" font-family="sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${cleanTitle}</text>
      <text x="230" y="16" font-family="sans-serif" font-size="9" font-weight="bold" fill="#BAE6FD" text-anchor="end">${targetsCount} sprites</text>
    </svg>`;
  }
}
