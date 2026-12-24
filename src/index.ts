// Verità Impact miner: SEC filings for Telegraph + /health + the miner.yaml file. No LLM, no API keys, no database.
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError, withDeadline } from './errors.js';
import { findFilings } from './filings.js';
import { field } from './input.js';
import { contactConfigured } from './sec.js';

const PORT = Number(process.env.PORT ?? 8080);
const DEADLINE_MS = 9_000; // every answer comes back in under 10s
// miner.yaml sits one level above this file; on Vercel it can also be in the working directory.
const YAML = [path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'miner.yaml'), path.resolve('miner.yaml')].find((p) => existsSync(p)) ?? path.resolve('miner.yaml');
const started = Date.now();

export const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy: use the real client IP for rate limiting
app.disable('x-powered-by');
app.use(express.json({ limit: '4kb' }));

// Log method, path, status and time. Never headers. Question fields are logged separately as "Q ..." / "A ..." lines.
app.use((req, res, next) => {
  const t = Date.now();
  res.on('finish', () => { if (req.path !== '/health') console.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - t}ms`); });
  next();
});

app.get('/health', (_req, res) => { res.json({ status: 'ok', service: 'verita-impact', sec_contact_configured: contactConfigured(), share_prices: false, uptime_s: Math.round((Date.now() - started) / 1000) }); });
app.get('/', (_req, res) => { res.json({ service: 'verita-impact', intents: ['REGULATORY_FILING_MONITOR_GENERAL'], endpoints: ['POST /filings', 'GET /health', 'GET /miner.yaml'] }); });
// The exact bytes of miner.yaml: the on-chain sha256 is computed over this file.
app.get('/miner.yaml', (_req, res) => { res.type('text/yaml; charset=utf-8').sendFile(YAML); });

const limiter = rateLimit({
  windowMs: 60_000, limit: Number(process.env.RATE_LIMIT_PER_MIN ?? 120), standardHeaders: 'draft-7', legacyHeaders: false,
  handler: (_req, res) => { res.status(429).json({ error: 'rate_limited', message: 'Too many requests. Slow down.' }); },
});

app.post('/filings', limiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const b = req.body;
    const question = field(b, ['question', 'query', 'q'], { max: 1000 });
    const entity = field(b, ['entity', 'company', 'ticker', 'issuer', 'name', 'cik'], { max: 1000 }) ?? question;
    if (!entity) throw new HttpError(400, 'missing_field', '"entity" is required.');
    const period = field(b, ['period', 'date', 'date_range', 'timeframe']), form = field(b, ['form', 'form_type', 'filing_type']);
    console.log(`Q filings ${JSON.stringify({ entity, period, form, question }).slice(0, 300)}`); // public question fields only
    const a = await withDeadline(findFilings({ entity, period, form, question }), DEADLINE_MS);
    console.log(`A filings ${a.status} ${JSON.stringify(a.entity)} count=${a.filing_count} newest=${a.filings?.[0]?.accession_number ?? null}`);
    res.json(a);
  } catch (e) { next(e); }
});

app.use((_req, res) => { res.status(404).json({ error: 'not_found', message: 'Use POST /filings, GET /health or GET /miner.yaml.' }); });

// Last stop for errors: known errors keep their status; bad JSON is a 400; anything unexpected is a 500 with no details.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) { res.status(err.status).json({ error: err.code, message: err.message }); return; }
  const status = (err as { status?: number })?.status;
  if (status && status >= 400 && status < 500) { res.status(400).json({ error: 'invalid_request', message: 'Send a small JSON body, e.g. {"entity":"Tesla","period":"latest 10-Q"}.' }); return; }
  console.error('unexpected error:', (err as Error)?.message);
  res.status(500).json({ error: 'internal_error', message: 'Something went wrong on our side.' });
});

// Vercel runs the exported app itself; everywhere else we listen on PORT.
if (process.env.NO_LISTEN !== '1' && !process.env.VERCEL) app.listen(PORT, () => console.log(`verita-impact listening on :${PORT}`));
export default app;
