import type * as MonacoNs from 'monaco-editor';

const loadedScripts = new Map<string, Promise<void>>();
let monacoLoadPromise: Promise<typeof MonacoNs> | null = null;

/**
 * Loads a classic browser UMD/script asset once and caches the promise.
 * Safe to invoke from Angular browser lifecycle hooks; rejects if called outside a browser.
 */
export function loadBrowserScript(src: string, verifyLoaded?: () => boolean): Promise<void> {
  if (typeof document === 'undefined') {
    return Promise.reject(new Error(`Cannot load browser script on server: ${src}`));
  }

  if (verifyLoaded?.()) {
    return Promise.resolve();
  }

  const existing = loadedScripts.get(src);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve, reject) => {
    const existingEl = document.querySelector<HTMLScriptElement>(`script[data-vendor-src="${src}"]`);
    if (existingEl?.dataset['loaded'] === 'true' && (!verifyLoaded || verifyLoaded())) {
      resolve();
      return;
    }
    if (existingEl && existingEl.dataset['loaded'] === 'true') {
      existingEl.remove();
    }

    const script =
      existingEl && existingEl.isConnected && existingEl.dataset['loaded'] !== 'true'
        ? existingEl
        : document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset['vendorSrc'] = src;

    const failAndEvict = (reason: string) => {
      loadedScripts.delete(src);
      script.remove();
      cleanup();
      reject(new Error(reason));
    };

    const onLoad = () => {
      if (verifyLoaded && !verifyLoaded()) {
        failAndEvict(`Vendor script loaded without registering expected globals: ${src}`);
        return;
      }
      script.dataset['loaded'] = 'true';
      cleanup();
      resolve();
    };
    const onError = () => {
      failAndEvict(`Failed to load vendor script: ${src}`);
    };
    const cleanup = () => {
      script.removeEventListener('load', onLoad);
      script.removeEventListener('error', onError);
    };

    script.addEventListener('load', onLoad);
    script.addEventListener('error', onError);

    if (!script.isConnected) {
      document.head.appendChild(script);
    }
  });

  loadedScripts.set(src, promise);
  return promise;
}

interface AmdRequire {
  (deps: string[], callback: () => void, errback?: (err: unknown) => void): void;
  config: (cfg: {paths: Record<string, string>}) => void;
}

interface WindowWithMonacoAmd extends Window {
  require?: AmdRequire;
  monaco?: typeof MonacoNs;
  MonacoEnvironment?: {
    getWorker: () => Worker;
  };
}

/**
 * Loads Monaco Editor via its static AMD vendor bundle (`/vendor/monaco/vs/loader.js`),
 * avoiding Vite dynamic-chunk CSS/worker bundling issues and SSR crashes.
 */
export function loadMonacoFromVendor(): Promise<typeof MonacoNs> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Monaco can only load in the browser'));
  }

  const win = window as unknown as WindowWithMonacoAmd;
  if (win.monaco) {
    return Promise.resolve(win.monaco);
  }
  if (monacoLoadPromise) {
    return monacoLoadPromise;
  }

  monacoLoadPromise = (async () => {
    if (!win.MonacoEnvironment) {
      win.MonacoEnvironment = {
        getWorker: () => {
          const blob = new Blob(['self.onmessage = () => {};'], {type: 'text/javascript'});
          return new Worker(URL.createObjectURL(blob));
        },
      };
    }

    await loadBrowserScript('/vendor/monaco/vs/loader.js');
    const amdRequire = win.require;
    if (!amdRequire) {
      throw new Error('Monaco AMD loader missing after script load');
    }

    amdRequire.config({
      paths: {vs: '/vendor/monaco/vs'},
    });

    return await new Promise<typeof MonacoNs>((resolve, reject) => {
      amdRequire(
        ['vs/editor/editor.main'],
        () => {
          if (win.monaco) {
            resolve(win.monaco);
          } else {
            reject(new Error('Monaco global missing after editor.main loaded'));
          }
        },
        (err) => {
          monacoLoadPromise = null;
          reject(err);
        },
      );
    });
  })().catch((err) => {
    monacoLoadPromise = null;
    throw err;
  });

  return monacoLoadPromise;
}

/**
 * Safe dynamic import helper with automatic retry and backoff.
 */
export async function retryDynamicImport<T>(
  loader: () => Promise<T>,
  retries = 3,
  initialDelayMs = 300,
): Promise<T> {
  let attempt = 0;
  let delay = initialDelayMs;

  while (true) {
    try {
      return await loader();
    } catch (err) {
      attempt++;
      if (attempt >= retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2;
    }
  }
}
