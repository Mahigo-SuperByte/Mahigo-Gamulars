import {AiProviderId} from './types';

export interface AiTextResult {
  text: string;
  provider: AiProviderId;
  latencyMs: number;
}

export interface AiImageResult {
  dataUrl: string;
  provider: AiProviderId;
  prompt: string;
}

/**
 * Deterministic offline AI fallback responses for Scratch game NPC dialogues and smart decisions
 */
const OFFLINE_SMART_REPLIES: Record<string, string[]> = {
  greeting: [
    'Greetings adventurer! Welcome to the depths of Mahigo!',
    'Ahoy! The waters are sparkling today. Ready for a quest?',
    'Hello explorer! Watch out for the wave jellies ahead!',
  ],
  quest: [
    'Collect 5 glowing Star Pearls before the tide rises!',
    'Find the hidden underwater treasure cave to the east!',
    'Dodge the giant kraken tentacle and reach the coral reef!',
  ],
  advice: [
    'Keep your submarine headlights on in deep trenches!',
    'Use your turbo booster when escaping swift currents!',
    'Watch the sonar scanner for surprise obstacle pings!',
  ],
};

function getOfflineFallbackReply(prompt: string, character = ''): string {
  const lower = prompt.toLowerCase();
  const pool = lower.includes('quest') || lower.includes('mission')
    ? OFFLINE_SMART_REPLIES['quest']
    : lower.includes('help') || lower.includes('tip') || lower.includes('advice')
      ? OFFLINE_SMART_REPLIES['advice']
      : OFFLINE_SMART_REPLIES['greeting'];
  const pick = pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
  return character ? `[${character}]: "${pick}"` : pick;
}

/**
 * Call Puter.js browser CDN AI without an API key
 */
async function callPuterJsChat(prompt: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const puterObj = (window as unknown as {puter?: typeof puter}).puter;
  if (!puterObj || !puterObj.ai || typeof puterObj.ai.chat !== 'function') {
    return null;
  }
  try {
    const res = await Promise.race([
      puterObj.ai.chat(prompt, {model: 'gpt-4o-mini'}),
      new Promise<null>((_, reject) => setTimeout(() => reject(new Error('Puter timeout')), 6000)),
    ]);
    if (typeof res === 'string') return res.trim();
    if (res && typeof res === 'object') {
      const msg = (res as {message?: {content?: string}}).message?.content;
      if (typeof msg === 'string') return msg.trim();
      const txt = (res as {text?: string}).text;
      if (typeof txt === 'string') return txt.trim();
    }
    return String(res || '').trim() || null;
  } catch {
    return null;
  }
}

/**
 * Call Pollinations.AI CDN open zero-API-key endpoint
 */
async function callPollinationsChat(prompt: string, systemPrompt?: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);

    const fullPrompt = systemPrompt ? `System: ${systemPrompt}\nUser: ${prompt}` : prompt;
    const url = `https://text.pollinations.ai/${encodeURIComponent(fullPrompt.slice(0, 300))}?model=openai&seed=${Math.floor(Math.random() * 9999)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {'Accept': 'text/plain'},
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const text = (await res.text()).trim();
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

/**
 * Call local server proxy route /api/mahigo/ai/chat (Zero-API-key fallback coordinator)
 */
async function callServerAiChat(prompt: string, provider: AiProviderId, system?: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch('/api/mahigo/ai/chat', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({prompt, provider, system}),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as {text?: string};
    return json.text?.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Generate AI text with zero API key using Puter.js CDN, Pollinations AI CDN, or Server Fallback
 */
export async function generateAiText(
  prompt: string,
  preferredProvider: AiProviderId = 'pollinations',
  systemPrompt?: string,
  character = '',
): Promise<AiTextResult> {
  const t0 = Date.now();
  const cleanPrompt = prompt.trim() || 'Tell a fun game tip!';

  // 1. If Puter preferred, try Puter.js CDN first
  if (preferredProvider === 'puter') {
    const puterRes = await callPuterJsChat(cleanPrompt);
    if (puterRes) {
      return {text: puterRes, provider: 'puter', latencyMs: Date.now() - t0};
    }
  }

  // 2. Try Pollinations.ai CDN (fast, zero key, open CORS)
  const pollRes = await callPollinationsChat(cleanPrompt, systemPrompt);
  if (pollRes) {
    return {text: pollRes, provider: 'pollinations', latencyMs: Date.now() - t0};
  }

  // 3. Try Puter.js CDN only if signed in (to avoid unexpected login popups)
  if (preferredProvider !== 'puter' && typeof window !== 'undefined') {
    const puterObj = (window as unknown as {puter?: {auth?: {isSignedIn?: () => boolean}}}).puter;
    if (puterObj?.auth?.isSignedIn?.()) {
      const puterRes = await callPuterJsChat(cleanPrompt);
      if (puterRes) {
        return {text: puterRes, provider: 'puter', latencyMs: Date.now() - t0};
      }
    }
  }

  // 4. Try local server-side proxy
  const srvRes = await callServerAiChat(cleanPrompt, preferredProvider, systemPrompt);
  if (srvRes) {
    return {text: srvRes, provider: 'mahigo_cloud', latencyMs: Date.now() - t0};
  }

  // 5. High quality offline deterministic fallback (never fails game loop)
  const fallback = getOfflineFallbackReply(cleanPrompt, character);
  return {text: fallback, provider: 'mahigo_cloud', latencyMs: Date.now() - t0};
}

/**
 * Generate AI costume image with zero API key using Pollinations.ai CDN or Puter.js txt2img
 */
export async function generateAiCostumeImage(
  prompt: string,
  style = 'pixel-art',
): Promise<AiImageResult> {
  const cleanPrompt = prompt.trim() || 'game character sprite';
  const styledPrompt = `${cleanPrompt}, ${style} style, white background, single sprite, 2d game asset`;

  // 1. Try Puter.js txt2img in browser
  if (typeof window !== 'undefined') {
    const puterObj = (window as unknown as {puter?: typeof puter}).puter;
    if (puterObj?.ai && typeof puterObj.ai.txt2img === 'function') {
      try {
        const img = await Promise.race([
          puterObj.ai.txt2img(styledPrompt),
          new Promise<null>((_, reject) => setTimeout(() => reject(new Error('Puter txt2img timeout')), 7000)),
        ]);
        if (img) {
          if (typeof img === 'string' && img.startsWith('data:image')) {
            return {dataUrl: img, provider: 'puter', prompt: cleanPrompt};
          }
          if (img instanceof HTMLImageElement && img.src) {
            return {dataUrl: img.src, provider: 'puter', prompt: cleanPrompt};
          }
        }
      } catch {
        // Fall through to Pollinations CDN
      }
    }
  }

  // 2. Pollinations AI Image CDN (Zero API key open URL)
  const encoded = encodeURIComponent(styledPrompt);
  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encoded}?width=256&height=256&nologo=true&seed=${Math.floor(Math.random() * 99999)}`;

  // Test loading as dataUrl or direct image URL
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const resp = await fetch(pollinationsUrl, {signal: controller.signal});
    clearTimeout(timer);
    if (resp.ok) {
      const blob = await resp.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      if (dataUrl.startsWith('data:image')) {
        return {dataUrl, provider: 'pollinations', prompt: cleanPrompt};
      }
    }
  } catch {
    // Fall through to vector placeholder
  }

  // 3. Fallback: Return a theme-styled SVG sprite dataUrl
  const hue = Math.abs(cleanPrompt.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)) % 360;
  const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="28" fill="hsl(${hue}, 75%, 92%)" stroke="hsl(${hue}, 70%, 50%)" stroke-width="4"/>
    <circle cx="64" cy="56" r="32" fill="hsl(${hue}, 80%, 60%)" stroke="hsl(${hue}, 80%, 30%)" stroke-width="3"/>
    <circle cx="52" cy="50" r="5" fill="#FFFFFF"/>
    <circle cx="76" cy="50" r="5" fill="#FFFFFF"/>
    <circle cx="53" cy="50" r="2.5" fill="#0F294D"/>
    <circle cx="77" cy="50" r="2.5" fill="#0F294D"/>
    <path d="M52 68 Q64 78 76 68" fill="none" stroke="#0F294D" stroke-width="3" stroke-linecap="round"/>
    <rect x="36" y="94" width="56" height="18" rx="9" fill="hsl(${hue}, 70%, 45%)"/>
    <text x="64" y="106" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF" text-anchor="middle">AI SPRITE</text>
  </svg>`;
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fallbackSvg)}`;
  return {dataUrl, provider: 'mahigo_cloud', prompt: cleanPrompt};
}
