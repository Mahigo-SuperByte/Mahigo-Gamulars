import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.set('trust proxy', true);
const angularApp = new AngularNodeAppEngine();

app.use(express.json({limit: '2mb'}));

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
// MAHIGO USER AUTH & CLOUD PROJECT STORAGE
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

const memoryUsers = new Map<string, UserAccount>();
const memoryPasswords = new Map<string, string>(); // userId -> password
const memoryTokens = new Map<string, string>(); // token -> userId
const memoryProjects = new Map<string, SavedProjectRecord>();

// Seed default demo user
const defaultUser: UserAccount = {
  id: 'user_mahigo_maker',
  username: 'MahigoMaker',
  email: 'maker@mahigo.local',
  avatar: '🐬',
  bio: 'Mahigo Gamulars Senior Game Creator',
  createdAt: Date.now() - 86400000 * 7,
};
memoryUsers.set(defaultUser.id, defaultUser);
memoryPasswords.set(defaultUser.id, 'mahigo123');
memoryTokens.set('token_demo_mahigo', defaultUser.id);

function getAuthUserId(req: express.Request): string | null {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (memoryTokens.has(token)) return memoryTokens.get(token) || null;
  }
  return null;
}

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

  // Check existing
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

  // If user not found, support seamless quick creation if password is valid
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
    // Return null user if not authenticated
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

  // Sort newest first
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
    res.json({ok: true, message: 'Project deleted successfully'});
  } else {
    res.status(404).json({ok: false, error: 'Project not found'});
  }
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
  app.listen(port, '0.0.0.0', (error?: Error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://0.0.0.0:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
