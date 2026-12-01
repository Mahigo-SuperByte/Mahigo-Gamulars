import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({limit: '2mb'}));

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

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
