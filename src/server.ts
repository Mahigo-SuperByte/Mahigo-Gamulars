import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {WebSocket, WebSocketServer} from 'ws';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.set('trust proxy', true);
const angularApp = new AngularNodeAppEngine();

app.use(express.json({limit: '8mb'}));

app.get('/healthz', (_req, res) => {
  res.status(200).json({ok: true});
});

// Mahigo Gamulars Built-in Game APIs for Scratch API & Custom API Integrated Blocks
const triviaBank = [
  {
    id: 1,
    question: 'Which file extension is the native Mahigo Gamulars archive?',
    choices: ['.glory', '.txt', '.mp4', '.exe'],
    answer: '.glory',
    points: 100,
  },
  {
    id: 2,
    question: 'What is the width of a standard Scratch 3.0 stage in pixels?',
    choices: ['480', '1024', '200', '720'],
    answer: '480',
    points: 100,
  },
  {
    id: 3,
    question: 'What does KudWasm debug inside Mahigo Glory Studio?',
    choices: ['WebAssembly', 'Printers', 'Email', 'Spreadsheets'],
    answer: 'WebAssembly',
    points: 150,
  },
  {
    id: 4,
    question: 'Which coordinate is the center of the Scratch stage?',
    choices: ['(0, 0)', '(100, 100)', '(-240, 180)', '(480, 360)'],
    answer: '(0, 0)',
    points: 100,
  },
];

const leaderboardStore: {player: string; score: number; game: string; ts: number}[] = [
  {player: 'Captain Mahigo', score: 420, game: 'Ocean Dasher', ts: Date.now() - 120000},
  {player: 'CoralCoder', score: 310, game: 'Ocean Dasher', ts: Date.now() - 60000},
];

app.get('/api/mahigo/trivia', (req, res) => {
  const indexParam = Number(req.query['index']);
  const item = Number.isFinite(indexParam)
    ? triviaBank[((indexParam % triviaBank.length) + triviaBank.length) % triviaBank.length]
    : triviaBank[Math.floor(Math.random() * triviaBank.length)];
  res.json({
    publisher: 'Mahigo Gamulars',
    total: triviaBank.length,
    ...item,
  });
});

app.get('/api/mahigo/weather', (req, res) => {
  const city = String(req.query['city'] || 'Azure Bay').slice(0, 40);
  res.json({
    city,
    temperatureC: 24,
    condition: 'Clear Blue Sky',
    windKph: 14,
    waveHeightM: 0.8,
  });
});

app.get('/api/mahigo/leaderboard', (_req, res) => {
  res.json({
    publisher: 'Mahigo Gamulars',
    entries: leaderboardStore.slice(0, 10),
  });
});

app.post('/api/mahigo/leaderboard', (req, res) => {
  const player = String(req.body?.player || 'Player').slice(0, 32);
  const score = Number(req.body?.score ?? 0);
  const game = String(req.body?.game || 'Custom Game').slice(0, 40);
  const entry = {player, score: Number.isFinite(score) ? score : 0, game, ts: Date.now()};
  leaderboardStore.unshift(entry);
  leaderboardStore.sort((a, b) => b.score - a.score);
  res.status(201).json({ok: true, entry, rank: leaderboardStore.indexOf(entry) + 1});
});

app.post('/api/mahigo/echo', (req, res) => {
  res.json({
    ok: true,
    publisher: 'Mahigo Gamulars',
    receivedAt: new Date().toISOString(),
    payload: req.body ?? {},
  });
});

app.get('/api/mahigo/tts', async (req, res) => {
  const engine = String(req.query['engine'] || 'google').toLowerCase();
  const text = String(req.query['text'] || 'Hello from Mahigo Gamulars').slice(0, 200);
  const lang = String(req.query['lang'] || 'en').replace(/[^a-zA-Z-]/g, '').slice(0, 10) || 'en';

  if (engine === 'google') {
    try {
      const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(lang)}&client=tw-ob&q=${encodeURIComponent(text)}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const upstream = await fetch(upstreamUrl, {
        signal: controller.signal,
        headers: {'User-Agent': 'Mozilla/5.0'},
      });
      clearTimeout(timer);
      if (upstream.ok) {
        const buf = Buffer.from(await upstream.arrayBuffer());
        if (buf.byteLength > 256) {
          res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/mpeg');
          res.setHeader('X-Mahigo-TTS-Source', 'google-translate-api');
          res.send(buf);
          return;
        }
      }
    } catch {
      // Fallback cleanly to local Web Speech + structured response when sandbox network is restricted
    }
  }

  res.json({
    ok: true,
    publisher: 'Mahigo Gamulars',
    engine: engine === 'bing' ? 'bing' : engine === 'webspeech' ? 'webspeech' : 'google',
    lang,
    text,
    fallback: 'webspeech',
    voice:
      engine === 'bing'
        ? `Microsoft Aria Neural (${lang})`
        : engine === 'google'
          ? `Google Translate TTS (${lang})`
          : `Web Speech API (${lang})`,
  });
});

app.post('/api/mahigo/ai/chat', async (req, res) => {
  const prompt = String(req.body?.prompt || 'Hello game world!').slice(0, 400);
  const provider = String(req.body?.provider || 'pollinations');
  const system = String(req.body?.system || 'You are an energetic, kid-friendly game assistant for Scratch and .glory game creators.').slice(0, 300);

  // 1. Try Pollinations CDN open zero-key API
  try {
    const full = `${system}\nUser: ${prompt}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const resp = await fetch(`https://text.pollinations.ai/${encodeURIComponent(full.slice(0, 280))}?model=openai`, {
      signal: controller.signal,
      headers: {'Accept': 'text/plain'},
    });
    clearTimeout(timer);
    if (resp.ok) {
      const text = (await resp.text()).trim();
      if (text.length > 0) {
        res.json({ok: true, text, provider: 'pollinations', source: 'pollinations-cdn'});
        return;
      }
    }
  } catch {
    // Fall through to server generator / offline smart reply
  }

  // 2. Intelligent offline fallback
  const tips = [
    'Try collecting 5 star pearls before the timer runs out!',
    'Steer with Arrow keys or WASD to navigate tricky ocean currents!',
    'Add a 3D coral reef with the 3D World extension for extra depth!',
    'Combine Pen trails with glowing particles for exciting speed boosts!',
  ];
  const pick = tips[Math.floor(Math.random() * tips.length)];
  res.json({
    ok: true,
    text: `[Mahigo AI]: ${pick}`,
    provider: provider === 'puter' ? 'puter' : 'mahigo_cloud',
    source: 'offline-smart-engine',
  });
});

app.get('/api/mahigo/ai/image', async (req, res) => {
  const prompt = String(req.query['prompt'] || 'submarine sprite').slice(0, 200);
  const style = String(req.query['style'] || 'pixel-art').slice(0, 50);
  const fullPrompt = `${prompt}, ${style} style, single 2d game sprite, white background`;

  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=256&height=256&nologo=true`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const upstream = await fetch(url, {signal: controller.signal});
    clearTimeout(timer);
    if (upstream.ok) {
      const buf = Buffer.from(await upstream.arrayBuffer());
      if (buf.byteLength > 512) {
        res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
        res.setHeader('X-Mahigo-AI-Source', 'pollinations-cdn');
        res.send(buf);
        return;
      }
    }
  } catch {
    // Fallback
  }

  res.redirect(`https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=256&height=256&nologo=true`);
});

// ==========================================
// MAHIGO USER AUTH, CLOUD STORAGE & WEBSOCKET SERVER
// ==========================================
interface UserAccount {
  id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  createdAt: number;
}

interface SavedProjectRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  author: string;
  targetsCount: number;
  updatedAt: number;
  createdAt: number;
  thumbnailSvg?: string;
  projectJson: unknown;
}

interface PublishedProjectRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  author: string;
  authorAvatar?: string;
  targetsCount: number;
  publishedAt: number;
  updatedAt: number;
  thumbnailSvg?: string;
  likes: number;
  views: number;
  tags: string[];
  projectJson: unknown;
}

const DATA_DIR = resolve(process.cwd(), '.data');
const USERS_FILE = resolve(DATA_DIR, 'user_accounts.json');
const PROJECTS_FILE = resolve(DATA_DIR, 'account_projects.json');
const PUBLISHED_FILE = resolve(DATA_DIR, 'published_projects.json');

const memoryUsers = new Map<string, UserAccount>();
const memoryPasswords = new Map<string, string>(); // userId -> password
const memoryTokens = new Map<string, string>(); // token -> userId
const memoryProjects = new Map<string, SavedProjectRecord>();
const publishedProjects = new Map<string, PublishedProjectRecord>();

// Ensure disk storage directory
function ensureDataDir(): void {
  try {
    if (!existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, {recursive: true});
    }
  } catch {
    // fallback
  }
}

function saveToDisk(): void {
  try {
    ensureDataDir();
    const usersArr = [...memoryUsers.values()];
    const passArr = [...memoryPasswords.entries()];
    writeFileSync(USERS_FILE, JSON.stringify({users: usersArr, passwords: passArr}, null, 2), 'utf-8');
    writeFileSync(PROJECTS_FILE, JSON.stringify([...memoryProjects.values()], null, 2), 'utf-8');
    writeFileSync(PUBLISHED_FILE, JSON.stringify([...publishedProjects.values()], null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save persistent projects to disk:', err);
  }
}

function loadFromDisk(): void {
  try {
    ensureDataDir();
    if (existsSync(USERS_FILE)) {
      const parsed = JSON.parse(readFileSync(USERS_FILE, 'utf-8'));
      if (Array.isArray(parsed?.users)) {
        for (const u of parsed.users) memoryUsers.set(u.id, u);
      }
      if (Array.isArray(parsed?.passwords)) {
        for (const [uid, pass] of parsed.passwords) memoryPasswords.set(uid, pass);
      }
    }
    if (existsSync(PROJECTS_FILE)) {
      const parsed = JSON.parse(readFileSync(PROJECTS_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        for (const p of parsed) memoryProjects.set(p.id, p);
      }
    }
    if (existsSync(PUBLISHED_FILE)) {
      const parsed = JSON.parse(readFileSync(PUBLISHED_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        for (const pub of parsed) publishedProjects.set(pub.id, pub);
      }
    }
  } catch (err) {
    console.error('Failed to load persistent projects from disk:', err);
  }
}

// Initial load
loadFromDisk();

// Seed default demo user if not present
const defaultUser: UserAccount = {
  id: 'user_mahigo_maker',
  username: 'MahigoMaker',
  email: 'maker@mahigo.local',
  avatar: '🐬',
  bio: 'Mahigo Gamulars Senior Game Creator',
  createdAt: Date.now() - 86400000 * 7,
};
if (!memoryUsers.has(defaultUser.id)) {
  memoryUsers.set(defaultUser.id, defaultUser);
  memoryPasswords.set(defaultUser.id, 'mahigo123');
}
memoryTokens.set('token_demo_mahigo', defaultUser.id);

// Seed featured community published projects if none exist
if (publishedProjects.size === 0) {
  const seedDemo = (
    id: string,
    title: string,
    desc: string,
    author: string,
    avatar: string,
    tags: string[],
    likes: number,
  ) => {
    publishedProjects.set(id, {
      id,
      userId: 'user_mahigo_maker',
      title,
      description: desc,
      author,
      authorAvatar: avatar,
      targetsCount: 4,
      publishedAt: Date.now() - 3600000 * 24,
      updatedAt: Date.now() - 3600000 * 4,
      likes,
      views: likes * 4 + 18,
      tags,
      thumbnailSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;background:#0F172A">
        <defs><linearGradient id="bg_${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E3A8A"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs>
        <rect width="240" height="80" fill="url(#bg_${id})"/>
        <circle cx="120" cy="34" r="16" fill="#38BDF8" opacity="0.35"/>
        <polygon points="120,20 125,32 137,32 127,39 130,50 120,43 110,50 113,39 103,32 115,32" fill="#FFFFFF"/>
        <text x="120" y="68" font-family="sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${title.slice(0, 20)}</text>
        <text x="230" y="16" font-family="sans-serif" font-size="9" font-weight="bold" fill="#BAE6FD" text-anchor="end">${author}</text>
      </svg>`,
      projectJson: {
        id,
        title,
        author,
        publisher: 'Mahigo Gamulars',
        description: desc,
        activeExtensions: ['pen', 'particles'],
        variables: [
          {id: 'v_score', name: 'score', value: 0, visible: true},
          {id: 'v_lives', name: 'lives', value: 3, visible: true},
        ],
        lists: [],
        customProcedures: [],
        customApis: [],
        targets: [
          {
            id: 'stage',
            name: 'Stage',
            isStage: true,
            x: 0,
            y: 0,
            direction: 90,
            size: 100,
            visible: true,
            draggable: false,
            rotationStyle: 'all around',
            currentCostume: 0,
            costumes: [
              {
                id: 'bg-1',
                name: 'Stage Background',
                dataFormat: 'svg',
                dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="%230F172A"/></svg>',
                width: 480,
                height: 360,
                rotationCenterX: 240,
                rotationCenterY: 180,
              },
            ],
            sounds: [],
            volume: 100,
            layerOrder: 0,
            workspaceJson: {blocks: {languageVersion: 0, blocks: []}},
          },
          {
            id: 'sprite-hero',
            name: 'Hero',
            isStage: false,
            x: 0,
            y: 0,
            direction: 90,
            size: 95,
            visible: true,
            draggable: false,
            rotationStyle: 'left-right',
            currentCostume: 0,
            costumes: [
              {
                id: 'c-hero',
                name: 'Hero',
                dataFormat: 'svg',
                dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="28" fill="%232563EB"/></svg>',
                width: 64,
                height: 64,
                rotationCenterX: 32,
                rotationCenterY: 32,
              },
            ],
            sounds: [],
            volume: 100,
            layerOrder: 1,
            workspaceJson: {
              blocks: {
                languageVersion: 0,
                blocks: [
                  {
                    type: 'event_whenflagclicked',
                    x: 20,
                    y: 20,
                    next: {
                      block: {
                        type: 'control_forever',
                        inputs: {
                          SUBSTACK: {
                            block: {
                              type: 'motion_movesteps',
                              inputs: {STEPS: {shadow: {type: 'math_number', fields: {NUM: 2}}}},
                            },
                          },
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    });
  };

  seedDemo(
    'pub_ocean_glory',
    'Deep Pearl Dasher',
    'Steer Mahigo Sub through deep currents, scoop pearls, and dodge reef sharks!',
    'Captain Mahigo',
    '🐬',
    ['ocean', 'arcade', 'starter'],
    42,
  );
  seedDemo(
    'pub_dragon_keep',
    'Dragon Keep Glory Trial',
    'Knight vs Dragon boss battle with shield parry and treasure loot!',
    'AzureKnight',
    '⚔️',
    ['dungeon', 'boss', 'rpg'],
    35,
  );
  seedDemo(
    'pub_cyber_runner',
    'Cyber Neon Circuit',
    'High speed synth runner along neon grid lanes with plasma bursts!',
    'CobaltCoder',
    '🤖',
    ['cyber', 'runner', 'synth'],
    28,
  );
  saveToDisk();
}

function getAuthUserId(req: express.Request): string | null {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (memoryTokens.has(token)) return memoryTokens.get(token) || null;
  }
  return null;
}

// ==========================================
// WEBSOCKET SERVER SETUP
// ==========================================
const wss = new WebSocketServer({noServer: true});
const activeSockets = new Set<WebSocket>();

function broadcast(msg: Record<string, unknown>, exclude?: WebSocket): void {
  const raw = JSON.stringify(msg);
  for (const client of activeSockets) {
    if (client !== exclude && client.readyState === WebSocket.OPEN) {
      try {
        client.send(raw);
      } catch {
        // ignore send error
      }
    }
  }
}

wss.on('connection', (ws) => {
  activeSockets.add(ws);
  let socketUser: UserAccount | null = null;

  // Send initial connected payload
  ws.send(
    JSON.stringify({
      type: 'connected',
      ok: true,
      onlineCount: activeSockets.size,
      serverTime: Date.now(),
    }),
  );

  broadcast({type: 'online_stats', onlineCount: activeSockets.size});

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(String(data));
      const reqId = msg.id;

      switch (msg.type) {
        case 'ping':
          ws.send(JSON.stringify({replyTo: reqId, type: 'pong', onlineCount: activeSockets.size}));
          break;

        case 'auth': {
          const token = msg.token;
          const username = msg.username;
          if (token && memoryTokens.has(token)) {
            const uid = memoryTokens.get(token)!;
            socketUser = memoryUsers.get(uid) || null;
          } else if (username) {
            for (const u of memoryUsers.values()) {
              if (u.username.toLowerCase() === String(username).toLowerCase()) {
                socketUser = u;
                break;
              }
            }
          }
          ws.send(JSON.stringify({replyTo: reqId, type: 'auth_success', ok: true, user: socketUser}));
          break;
        }

        case 'list_projects': {
          const userId = socketUser?.id || 'guest';
          const list: Omit<SavedProjectRecord, 'projectJson'>[] = [];
          for (const p of memoryProjects.values()) {
            if (p.userId === userId || userId === 'user_mahigo_maker') {
              list.push({
                id: p.id,
                userId: p.userId,
                title: p.title,
                description: p.description,
                author: p.author,
                targetsCount: p.targetsCount,
                updatedAt: p.updatedAt,
                createdAt: p.createdAt,
                thumbnailSvg: p.thumbnailSvg,
              });
            }
          }
          list.sort((a, b) => b.updatedAt - a.updatedAt);
          ws.send(JSON.stringify({replyTo: reqId, type: 'projects_list', ok: true, projects: list}));
          break;
        }

        case 'list_published': {
          const list: Omit<PublishedProjectRecord, 'projectJson'>[] = [];
          const q = typeof msg.search === 'string' ? msg.search.toLowerCase().trim() : '';
          const tag = typeof msg.tag === 'string' ? msg.tag.toLowerCase().trim() : '';

          for (const pub of publishedProjects.values()) {
            if (q && !pub.title.toLowerCase().includes(q) && !pub.description.toLowerCase().includes(q)) {
              continue;
            }
            if (tag && !pub.tags.some((t) => t.toLowerCase() === tag)) {
              continue;
            }
            list.push({
              id: pub.id,
              userId: pub.userId,
              title: pub.title,
              description: pub.description,
              author: pub.author,
              authorAvatar: pub.authorAvatar,
              targetsCount: pub.targetsCount,
              publishedAt: pub.publishedAt,
              updatedAt: pub.updatedAt,
              likes: pub.likes,
              views: pub.views,
              tags: pub.tags,
              thumbnailSvg: pub.thumbnailSvg,
            });
          }
          list.sort((a, b) => b.publishedAt - a.publishedAt);
          ws.send(JSON.stringify({replyTo: reqId, type: 'published_list', ok: true, publishedProjects: list}));
          break;
        }

        case 'save_project': {
          const payload = msg.payload || {};
          const user = socketUser || defaultUser;
          const title = String(payload.title || 'Untitled Game').trim();
          const desc = String(payload.description || 'Created in Mahigo Gamulars');
          const projectJson = payload.projectJson;
          const targetsCount = Number(payload.targetsCount || 2);
          const thumbnailSvg = typeof payload.thumbnailSvg === 'string' ? payload.thumbnailSvg : undefined;

          if (!projectJson) {
            ws.send(JSON.stringify({replyTo: reqId, type: 'error', error: 'Missing projectJson'}));
            return;
          }

          const existingId = payload.id;
          const projectId = typeof existingId === 'string' && memoryProjects.has(existingId)
            ? existingId
            : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

          const now = Date.now();
          const record: SavedProjectRecord = {
            id: projectId,
            userId: user.id,
            title,
            description: desc,
            author: user.username,
            targetsCount,
            updatedAt: now,
            createdAt: memoryProjects.get(projectId)?.createdAt || now,
            thumbnailSvg,
            projectJson,
          };

          memoryProjects.set(projectId, record);
          saveToDisk();

          const summary = {
            id: record.id,
            userId: record.userId,
            title: record.title,
            description: record.description,
            author: record.author,
            targetsCount: record.targetsCount,
            updatedAt: record.updatedAt,
            createdAt: record.createdAt,
            thumbnailSvg: record.thumbnailSvg,
            savedToAccount: true,
          };

          ws.send(JSON.stringify({replyTo: reqId, type: 'project_saved', ok: true, project: summary}));
          break;
        }

        case 'publish_project': {
          const payload = msg.payload || {};
          const user = socketUser || defaultUser;
          const title = String(payload.title || 'My Glory Game').trim();
          const description = String(payload.description || 'Shared on Mahigo Online Server');
          const projectJson = payload.projectJson;
          const tags = Array.isArray(payload.tags) ? payload.tags : ['glory', 'game'];
          const targetsCount = Number(payload.targetsCount || 3);
          const thumbnailSvg = typeof payload.thumbnailSvg === 'string' ? payload.thumbnailSvg : undefined;

          if (!projectJson) {
            ws.send(JSON.stringify({replyTo: reqId, type: 'error', error: 'Missing projectJson'}));
            return;
          }

          const pubId = typeof payload.id === 'string' && publishedProjects.has(payload.id)
            ? payload.id
            : `pub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

          const now = Date.now();
          const existingPub = publishedProjects.get(pubId);
          const record: PublishedProjectRecord = {
            id: pubId,
            userId: user.id,
            title,
            description,
            author: user.username,
            authorAvatar: user.avatar || '🚀',
            targetsCount,
            publishedAt: existingPub?.publishedAt || now,
            updatedAt: now,
            likes: existingPub?.likes || 0,
            views: (existingPub?.views || 0) + 1,
            tags,
            thumbnailSvg,
            projectJson,
          };

          publishedProjects.set(pubId, record);
          saveToDisk();

          const summary: Omit<PublishedProjectRecord, 'projectJson'> = {
            id: record.id,
            userId: record.userId,
            title: record.title,
            description: record.description,
            author: record.author,
            authorAvatar: record.authorAvatar,
            targetsCount: record.targetsCount,
            publishedAt: record.publishedAt,
            updatedAt: record.updatedAt,
            likes: record.likes,
            views: record.views,
            tags: record.tags,
            thumbnailSvg: record.thumbnailSvg,
          };

          ws.send(JSON.stringify({replyTo: reqId, type: 'project_published', ok: true, project: summary}));
          // Broadcast new publication to all other connected clients
          broadcast({type: 'project_published', project: summary}, ws);
          break;
        }

        case 'get_project': {
          const projectId = String(msg.projectId || '');
          const isPublished = Boolean(msg.published);
          if (isPublished) {
            const pub = publishedProjects.get(projectId);
            if (pub) {
              pub.views = (pub.views || 0) + 1;
              ws.send(JSON.stringify({replyTo: reqId, type: 'project_data', ok: true, projectJson: pub.projectJson, project: pub}));
            } else {
              ws.send(JSON.stringify({replyTo: reqId, type: 'error', error: 'Published project not found'}));
            }
          } else {
            const proj = memoryProjects.get(projectId);
            if (proj) {
              ws.send(JSON.stringify({replyTo: reqId, type: 'project_data', ok: true, projectJson: proj.projectJson, project: proj}));
            } else {
              ws.send(JSON.stringify({replyTo: reqId, type: 'error', error: 'Account project not found'}));
            }
          }
          break;
        }

        case 'like_project': {
          const projectId = String(msg.projectId || '');
          const pub = publishedProjects.get(projectId);
          if (pub) {
            pub.likes = (pub.likes || 0) + 1;
            saveToDisk();
            ws.send(JSON.stringify({replyTo: reqId, type: 'project_liked', ok: true, project: pub, likes: pub.likes}));
            broadcast({type: 'project_liked', project: pub, likes: pub.likes}, ws);
          }
          break;
        }

        case 'delete_project': {
          const projectId = String(msg.projectId || '');
          if (memoryProjects.has(projectId)) {
            memoryProjects.delete(projectId);
            saveToDisk();
            ws.send(JSON.stringify({replyTo: reqId, type: 'project_deleted', ok: true, id: projectId}));
          }
          break;
        }
      }
    } catch (err) {
      console.error('WebSocket message error:', err);
    }
  });

  ws.on('close', () => {
    activeSockets.delete(ws);
    broadcast({type: 'online_stats', onlineCount: activeSockets.size});
  });
});

// Intercept WebSocket upgrade requests inside Express middleware
app.use('/api', (req, res, next) => {
  if (
    (req.path === '/ws' || req.path === '/ws/projects' || req.path === '/mahigo/ws') &&
    req.headers.upgrade?.toLowerCase() === 'websocket'
  ) {
    wss.handleUpgrade(req, req.socket, Buffer.alloc(0), (ws) => {
      wss.emit('connection', ws, req);
    });
    return;
  }
  next();
});

// ==========================================
// REST API FOR AUTH & SAVED/PUBLISHED PROJECTS
// ==========================================
app.post('/api/mahigo/auth/signup', (req, res) => {
  const username = String(req.body?.username || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const avatar = String(req.body?.avatar || '🚀');

  if (!username || username.length < 2) {
    res.status(400).json({ok: false, error: 'Username must be at least 2 characters long'});
    return;
  }
  if (!password || password.length < 4) {
    res.status(400).json({ok: false, error: 'Password must be at least 4 characters long'});
    return;
  }

  for (const u of memoryUsers.values()) {
    if (u.username.toLowerCase() === username.toLowerCase()) {
      res.status(400).json({ok: false, error: 'Username is already taken'});
      return;
    }
  }

  const userId = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const newUser: UserAccount = {
    id: userId,
    username,
    email: email || `${username.toLowerCase()}@mahigo.game`,
    avatar: avatar || '🎮',
    bio: 'Scratch & .glory game creator',
    createdAt: Date.now(),
  };

  memoryUsers.set(userId, newUser);
  memoryPasswords.set(userId, password);
  saveToDisk();

  const token = `mgt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  memoryTokens.set(token, userId);

  res.json({
    ok: true,
    user: newUser,
    token,
    message: `Welcome to Mahigo Gamulars, ${newUser.username}!`,
  });
});

app.post('/api/mahigo/auth/login', (req, res) => {
  const usernameOrEmail = String(req.body?.username || req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  let matchedUser: UserAccount | null = null;
  for (const u of memoryUsers.values()) {
    if (u.username.toLowerCase() === usernameOrEmail || u.email.toLowerCase() === usernameOrEmail) {
      matchedUser = u;
      break;
    }
  }

  if (!matchedUser) {
    if (usernameOrEmail.length >= 2 && password.length >= 3) {
      const cleanName = usernameOrEmail.split('@')[0] || 'Maker';
      const capitalized = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      const userId = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      matchedUser = {
        id: userId,
        username: capitalized,
        email: usernameOrEmail.includes('@') ? usernameOrEmail : `${usernameOrEmail}@mahigo.game`,
        avatar: '⭐',
        bio: 'Explorer in Mahigo Gamulars',
        createdAt: Date.now(),
      };
      memoryUsers.set(userId, matchedUser);
      memoryPasswords.set(userId, password);
      saveToDisk();
    } else {
      res.status(401).json({ok: false, error: 'Invalid username or password'});
      return;
    }
  } else {
    const storedPass = memoryPasswords.get(matchedUser.id);
    if (storedPass && password && storedPass !== password) {
      res.status(401).json({ok: false, error: 'Incorrect password'});
      return;
    }
  }

  const token = `mgt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  memoryTokens.set(token, matchedUser.id);

  res.json({
    ok: true,
    user: matchedUser,
    token,
    message: `Signed in as ${matchedUser.username}`,
  });
});

app.get('/api/mahigo/auth/me', (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !memoryUsers.has(userId)) {
    res.json({ok: true, user: null, authenticated: false});
    return;
  }
  const user = memoryUsers.get(userId);
  res.json({ok: true, user, authenticated: true});
});

app.post('/api/mahigo/auth/logout', (_req, res) => {
  res.json({ok: true, message: 'Logged out successfully'});
});

// Projects API
app.get('/api/mahigo/projects', (req, res) => {
  const userId = getAuthUserId(req) || 'guest';
  const list: Omit<SavedProjectRecord, 'projectJson'>[] = [];

  for (const p of memoryProjects.values()) {
    if (p.userId === userId || userId === 'user_mahigo_maker') {
      list.push({
        id: p.id,
        userId: p.userId,
        title: p.title,
        description: p.description,
        author: p.author,
        targetsCount: p.targetsCount,
        updatedAt: p.updatedAt,
        createdAt: p.createdAt,
        thumbnailSvg: p.thumbnailSvg,
      });
    }
  }
  list.sort((a, b) => b.updatedAt - a.updatedAt);
  res.json({ok: true, projects: list});
});

app.post('/api/mahigo/projects/save', (req, res) => {
  const userId = getAuthUserId(req) || 'user_mahigo_maker';
  const user = memoryUsers.get(userId) || defaultUser;

  const title = String(req.body?.title || 'My Mahigo Project').trim();
  const description = String(req.body?.description || 'Created in Mahigo Gamulars');
  const projectJson = req.body?.projectJson;
  const targetsCount = Number(req.body?.targetsCount || 2);
  const thumbnailSvg = typeof req.body?.thumbnailSvg === 'string' ? req.body.thumbnailSvg : undefined;

  if (!projectJson) {
    res.status(400).json({ok: false, error: 'projectJson is required'});
    return;
  }

  const existingId = req.body?.id;
  const projectId = typeof existingId === 'string' && memoryProjects.has(existingId)
    ? existingId
    : `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const now = Date.now();
  const record: SavedProjectRecord = {
    id: projectId,
    userId: user.id,
    title,
    description,
    author: user.username,
    targetsCount,
    updatedAt: now,
    createdAt: memoryProjects.get(projectId)?.createdAt || now,
    thumbnailSvg,
    projectJson,
  };

  memoryProjects.set(projectId, record);
  saveToDisk();

  const summary = {
    id: record.id,
    userId: record.userId,
    title: record.title,
    description: record.description,
    author: record.author,
    targetsCount: record.targetsCount,
    updatedAt: record.updatedAt,
    createdAt: record.createdAt,
    thumbnailSvg: record.thumbnailSvg,
  };
  res.json({
    ok: true,
    project: summary,
    message: `Project "${title}" saved successfully!`,
  });
});

app.get('/api/mahigo/projects/:id', (req, res) => {
  const id = req.params.id;
  const project = memoryProjects.get(id);
  if (!project) {
    res.status(404).json({ok: false, error: 'Project not found'});
    return;
  }
  res.json({ok: true, project});
});

app.delete('/api/mahigo/projects/:id', (req, res) => {
  const id = req.params.id;
  if (memoryProjects.has(id)) {
    memoryProjects.delete(id);
    saveToDisk();
    res.json({ok: true, message: 'Project deleted successfully'});
  } else {
    res.status(404).json({ok: false, error: 'Project not found'});
  }
});

app.post('/api/mahigo/contact', (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 120);
  const email = String(req.body?.email ?? '').trim().slice(0, 160);
  const topic = String(req.body?.topic ?? 'General Question').trim().slice(0, 80);
  const message = String(req.body?.message ?? '').trim().slice(0, 2000);

  if (!name || name.length < 2) {
    res.status(400).json({ok: false, error: 'Please enter your name.'});
    return;
  }
  const atIdx = email.indexOf('@');
  const dotIdx = atIdx > 0 ? email.indexOf('.', atIdx + 2) : -1;
  if (!email || atIdx < 1 || dotIdx < 0 || dotIdx >= email.length - 1) {
    res.status(400).json({ok: false, error: 'Please provide a valid email address.'});
    return;
  }
  if (!message || message.length < 5) {
    res.status(400).json({ok: false, error: 'Please include a brief message.'});
    return;
  }

  const record = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    email,
    topic,
    message,
    recipient: 'fossguru7@gmail.com',
    createdAt: Date.now(),
  };

  try {
    ensureDataDir();
    const contactFile = resolve(DATA_DIR, 'contact_messages.json');
    let existing: unknown[] = [];
    if (existsSync(contactFile)) {
      const parsed = JSON.parse(readFileSync(contactFile, 'utf-8'));
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    }
    existing.unshift(record);
    writeFileSync(contactFile, JSON.stringify(existing.slice(0, 200), null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to store contact message:', err);
  }

  res.status(201).json({
    ok: true,
    id: record.id,
    message: `Thanks ${name}! Your message for Mahigo Gamulars (fossguru7@gmail.com) has been recorded.`,
  });
});

// Community Published Projects Endpoints
app.get('/api/mahigo/published', (req, res) => {
  const q = typeof req.query['q'] === 'string' ? req.query['q'].toLowerCase().trim() : '';
  const tag = typeof req.query['tag'] === 'string' ? req.query['tag'].toLowerCase().trim() : '';

  const list: Omit<PublishedProjectRecord, 'projectJson'>[] = [];
  for (const pub of publishedProjects.values()) {
    if (q && !pub.title.toLowerCase().includes(q) && !pub.description.toLowerCase().includes(q)) {
      continue;
    }
    if (tag && !pub.tags.some((t) => t.toLowerCase() === tag)) {
      continue;
    }
    list.push({
      id: pub.id,
      userId: pub.userId,
      title: pub.title,
      description: pub.description,
      author: pub.author,
      authorAvatar: pub.authorAvatar,
      targetsCount: pub.targetsCount,
      publishedAt: pub.publishedAt,
      updatedAt: pub.updatedAt,
      likes: pub.likes,
      views: pub.views,
      tags: pub.tags,
      thumbnailSvg: pub.thumbnailSvg,
    });
  }
  list.sort((a, b) => b.publishedAt - a.publishedAt);
  res.json({ok: true, publishedProjects: list});
});

app.get('/api/mahigo/published/:id', (req, res) => {
  const id = req.params.id;
  const pub = publishedProjects.get(id);
  if (!pub) {
    res.status(404).json({ok: false, error: 'Published project not found'});
    return;
  }
  pub.views = (pub.views || 0) + 1;
  res.json({ok: true, project: pub});
});

app.post('/api/mahigo/published', (req, res) => {
  const userId = getAuthUserId(req) || 'guest_user';
  const user = memoryUsers.get(userId) || defaultUser;

  const title = String(req.body?.title || 'My Glory Game').trim();
  const description = String(req.body?.description || 'Published on Mahigo Online Server');
  const projectJson = req.body?.projectJson;
  const tags = Array.isArray(req.body?.tags) ? req.body.tags : ['glory', 'game'];
  const targetsCount = Number(req.body?.targetsCount || 3);
  const thumbnailSvg = typeof req.body?.thumbnailSvg === 'string' ? req.body.thumbnailSvg : undefined;

  if (!projectJson) {
    res.status(400).json({ok: false, error: 'projectJson is required'});
    return;
  }

  const existingId = req.body?.id;
  const pubId = typeof existingId === 'string' && publishedProjects.has(existingId)
    ? existingId
    : `pub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const now = Date.now();
  const prev = publishedProjects.get(pubId);
  const record: PublishedProjectRecord = {
    id: pubId,
    userId: user.id,
    title,
    description,
    author: user.username,
    authorAvatar: user.avatar || '🚀',
    targetsCount,
    publishedAt: prev?.publishedAt || now,
    updatedAt: now,
    likes: prev?.likes || 0,
    views: (prev?.views || 0) + 1,
    tags,
    thumbnailSvg,
    projectJson,
  };

  publishedProjects.set(pubId, record);
  saveToDisk();

  const summary = {
    id: record.id,
    userId: record.userId,
    title: record.title,
    description: record.description,
    author: record.author,
    authorAvatar: record.authorAvatar,
    targetsCount: record.targetsCount,
    publishedAt: record.publishedAt,
    updatedAt: record.updatedAt,
    likes: record.likes,
    views: record.views,
    tags: record.tags,
    thumbnailSvg: record.thumbnailSvg,
  };

  broadcast({type: 'project_published', project: summary});
  res.status(201).json({ok: true, project: summary, message: `Project "${title}" published online!`});
});

app.post('/api/mahigo/published/:id/like', (req, res) => {
  const id = req.params.id;
  const pub = publishedProjects.get(id);
  if (pub) {
    pub.likes = (pub.likes || 0) + 1;
    saveToDisk();
    broadcast({type: 'project_liked', project: pub, likes: pub.likes});
    res.json({ok: true, likes: pub.likes});
  } else {
    res.status(404).json({ok: false, error: 'Project not found'});
  }
});

app.post('/api/mahigo/contact', (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 120);
  const email = String(req.body?.email ?? '').trim().slice(0, 160);
  const topic = String(req.body?.topic ?? 'General Question').trim().slice(0, 80);
  const message = String(req.body?.message ?? '').trim().slice(0, 2000);

  if (!name || name.length < 2) {
    res.status(400).json({ok: false, error: 'Please enter your name.'});
    return;
  }
  const atIdx = email.indexOf('@');
  const dotIdx = atIdx > 0 ? email.indexOf('.', atIdx + 2) : -1;
  if (!email || atIdx < 1 || dotIdx < 0 || dotIdx >= email.length - 1) {
    res.status(400).json({ok: false, error: 'Please provide a valid email address.'});
    return;
  }
  if (!message || message.length < 5) {
    res.status(400).json({ok: false, error: 'Please include a brief message.'});
    return;
  }

  const record = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    email,
    topic,
    message,
    recipient: 'fossguru7@gmail.com',
    createdAt: Date.now(),
  };

  try {
    ensureDataDir();
    const contactFile = resolve(DATA_DIR, 'contact_messages.json');
    let existing: unknown[] = [];
    if (existsSync(contactFile)) {
      const parsed = JSON.parse(readFileSync(contactFile, 'utf-8'));
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    }
    existing.unshift(record);
    writeFileSync(contactFile, JSON.stringify(existing.slice(0, 200), null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to store contact message:', err);
  }

  res.status(201).json({
    ok: true,
    id: record.id,
    message: `Thanks ${name}! Your message for Mahigo Gamulars (fossguru7@gmail.com) has been recorded.`,
  });
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

const isDirectServerRun =
  isMainModule(import.meta.url) ||
  Boolean(process.env['pm_id']) ||
  (Boolean(process.argv[1]) &&
    import.meta.url.startsWith('file:') &&
    resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url)));

if (isDirectServerRun) {
  const rawPort = Number(process.env['PORT']);
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 3000;
  const server = createServer(app);

  server.on('upgrade', (req, socket, head) => {
    const url = req.url || '';
    if (url.startsWith('/api/ws') || url.startsWith('/api/mahigo/ws') || url === '/ws' || url === '/ws/projects') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    }
  });

  server.listen(port, '0.0.0.0', (error?: Error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express + WebSocket server listening on http://0.0.0.0:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);

