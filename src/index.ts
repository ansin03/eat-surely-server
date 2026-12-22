import express, { Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import analyzeRoutes from './routes/analyze.js';
import allergensRoutes from './routes/allergens.js';
import historyRoutes from './routes/history.js';
import { errorHandler } from './middleware/errors.js';

// Env vars are loaded before this module graph evaluates, via node's
// --env-file flag (see package.json scripts) — NOT dotenv.config() here,
// since ESM import hoisting would run the route files' `new PrismaClient()`
// before a same-file dotenv.config() call ever executes.

// Fail fast if critical env vars are missing
const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET', 'OPENAI_API_KEY'];
const missing = REQUIRED_ENV.filter(k => !process.env[k]);
if (missing.length > 0) {
  console.error(`[startup] Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 4000;
// Use the visitor's own address, not the web server's, for rate limits. The default
// trusts a web server (e.g. Nginx) on this same machine. With another proxy in
// front, such as Cloudflare, set TRUST_PROXY to the number of proxies.
const proxy = process.env.TRUST_PROXY?.trim() ?? '';
if (proxy && !/^\d+$/.test(proxy)) console.warn('[startup] TRUST_PROXY must be a number. Using the default.');
app.set('trust proxy', /^\d+$/.test(proxy) ? Number(proxy) : 'loopback');
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '15mb' }));

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, ts: Date.now() });
});

app.use('/api/auth',      authRoutes);
app.use('/api/analyze',   analyzeRoutes);
app.use('/api/allergens', allergensRoutes);
app.use('/api/history',   historyRoutes);

app.use(errorHandler);

// ── Log unhandled promise rejections so they appear in PM2 logs ────────────────
process.on('unhandledRejection', (reason) => {
  console.error(`[${new Date().toISOString()}] UNHANDLED REJECTION:`, reason);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
