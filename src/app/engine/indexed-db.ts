import {MahigoProject, SavedProjectSummary} from './types';

export const MAHIGO_IDB_NAME = 'mahigo_gamulars_db';
export const MAHIGO_IDB_VERSION = 1;
export const MAHIGO_IDB_STORE = 'projects';

export interface IndexedDbProjectRecord {
  id: string;
  summary: SavedProjectSummary;
  projectJson: MahigoProject;
  updatedAt: number;
  sizeBytes: number;
}

// Node / SSR fallback store so unit tests and SSR stay deterministic
const memoryFallbackStore = new Map<string, IndexedDbProjectRecord>();

export function estimateProjectBytes(project: MahigoProject): number {
  try {
    const json = JSON.stringify(project);
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(json).byteLength;
    }
    return json.length;
  } catch {
    return 0;
  }
}

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function hasBrowserIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && typeof window !== 'undefined';
}

function openMahigoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(MAHIGO_IDB_NAME, MAHIGO_IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MAHIGO_IDB_STORE)) {
        const store = db.createObjectStore(MAHIGO_IDB_STORE, {keyPath: 'id'});
        store.createIndex('updatedAt', 'updatedAt', {unique: false});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function idbPutProject(
  summary: SavedProjectSummary,
  projectJson: MahigoProject,
): Promise<IndexedDbProjectRecord> {
  const sizeBytes = summary.sizeBytes ?? estimateProjectBytes(projectJson);
  const enrichedSummary: SavedProjectSummary = {
    ...summary,
    savedToIndexedDb: true,
    sizeBytes,
  };
  const record: IndexedDbProjectRecord = {
    id: summary.id,
    summary: enrichedSummary,
    projectJson,
    updatedAt: summary.updatedAt || Date.now(),
    sizeBytes,
  };

  if (!hasBrowserIndexedDb()) {
    memoryFallbackStore.set(record.id, record);
    return record;
  }

  const db = await openMahigoDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MAHIGO_IDB_STORE, 'readwrite');
      const store = tx.objectStore(MAHIGO_IDB_STORE);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB write aborted'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function idbGetProject(id: string): Promise<IndexedDbProjectRecord | null> {
  if (!hasBrowserIndexedDb()) {
    return memoryFallbackStore.get(id) ?? null;
  }

  const db = await openMahigoDb();
  try {
    return await new Promise<IndexedDbProjectRecord | null>((resolve, reject) => {
      const tx = db.transaction(MAHIGO_IDB_STORE, 'readonly');
      const store = tx.objectStore(MAHIGO_IDB_STORE);
      const req = store.get(id);
      req.onsuccess = () => resolve((req.result as IndexedDbProjectRecord | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
    });
  } finally {
    db.close();
  }
}

export async function idbListProjects(): Promise<SavedProjectSummary[]> {
  if (!hasBrowserIndexedDb()) {
    return [...memoryFallbackStore.values()]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((r) => ({...r.summary, savedToIndexedDb: true, sizeBytes: r.sizeBytes}));
  }

  const db = await openMahigoDb();
  try {
    const records = await new Promise<IndexedDbProjectRecord[]>((resolve, reject) => {
      const tx = db.transaction(MAHIGO_IDB_STORE, 'readonly');
      const store = tx.objectStore(MAHIGO_IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as IndexedDbProjectRecord[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB list failed'));
    });
    return records
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((r) => ({
        ...r.summary,
        savedToIndexedDb: true,
        sizeBytes: r.sizeBytes,
      }));
  } finally {
    db.close();
  }
}

export async function idbDeleteProject(id: string): Promise<boolean> {
  if (!hasBrowserIndexedDb()) {
    return memoryFallbackStore.delete(id);
  }

  const db = await openMahigoDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MAHIGO_IDB_STORE, 'readwrite');
      const store = tx.objectStore(MAHIGO_IDB_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
    });
    return true;
  } finally {
    db.close();
  }
}

export async function idbClearProjects(): Promise<void> {
  if (!hasBrowserIndexedDb()) {
    memoryFallbackStore.clear();
    return;
  }

  const db = await openMahigoDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MAHIGO_IDB_STORE, 'readwrite');
      tx.objectStore(MAHIGO_IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB clear failed'));
    });
  } finally {
    db.close();
  }
}
