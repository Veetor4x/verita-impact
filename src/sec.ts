// The only place that talks to SEC. Declares a User-Agent with a contact email, stays under SEC's limit
// of 10 requests/second (we space requests 125 ms apart = 8/s for the whole process) and caches answers.
import { HttpError, upstream } from './errors.js';

const GAP_MS = 125;
const COOLDOWN_MS = 60_000; // after a 429 we stop calling SEC for a minute instead of pushing on
const MAX_CACHE = 500;

const cache = new Map<string, { at: number; ttl: number; value: Promise<string> }>();
let nextSlot = 0;
let blockedUntil = 0;

export const contactConfigured = () => /^[^\s@()]+@[^\s@()]+\.[^\s@()]+$/.test(process.env.SEC_CONTACT_EMAIL?.trim() ?? '');

async function slot() {
  const now = Date.now();
  const at = Math.max(now, nextSlot);
  nextSlot = at + GAP_MS;
  if (at > now) await new Promise((r) => setTimeout(r, at - now));
}

async function request(url: string, timeoutMs: number): Promise<string> {
  if (!contactConfigured()) throw new HttpError(503, 'not_configured', 'This miner has no SEC contact email configured (SEC_CONTACT_EMAIL), so it cannot query SEC EDGAR.');
  for (let attempt = 0; ; attempt++) {
    if (Date.now() < blockedUntil) throw upstream('SEC EDGAR asked us to slow down. Try again in a minute.');
    await slot();
    let res: Response; let limited = false;
    try {
      res = await fetch(url, { headers: { 'user-agent': `verita-impact/0.1 (${process.env.SEC_CONTACT_EMAIL!.trim()})`, 'accept-encoding': 'gzip, deflate' }, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) { const body = await res.text(); limited = /Request Rate Threshold Exceeded|Undeclared Automated Tool/i.test(body.slice(0, 5_000)); if (!limited) return body; }
    } catch {
      if (attempt === 0) continue;
      throw upstream('SEC EDGAR could not be reached.');
    }
    if (!res.bodyUsed) await res.body?.cancel();
    if (res.status === 429 || limited) { blockedUntil = Date.now() + COOLDOWN_MS; throw upstream('SEC EDGAR asked us to slow down. Try again in a minute.'); }
    if (res.status >= 500 && attempt === 0) continue;
    throw upstream(`SEC EDGAR answered HTTP ${res.status}.`);
  }
}

/** SEC's company search stalls at random (0.1 s to 10 s for the same page). Send a backup after 1.8 s and 3.6 s, first answer wins. */
function hedged(url: string, timeoutMs: number): Promise<string> {
  let done = false;
  const first = request(url, timeoutMs).finally(() => { done = true; });
  const backup = (ms: number) => new Promise((r) => setTimeout(r, ms)).then(() => (done ? first : request(url, timeoutMs).finally(() => { done = true; })));
  return Promise.any([first, backup(1_800), backup(3_600)]).catch((e: AggregateError) => { throw e.errors[0]; });
}

/** GET with cache. Concurrent callers share one request; failures are not cached. A request that stalls is retried once,
 *  so the default timeout leaves room for both tries inside the 9 s answer deadline. */
export function secText(url: string, ttlMs: number, timeoutMs = 3_500, hedge = false): Promise<string> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.value;
  const value = (hedge ? hedged : request)(url, timeoutMs);
  cache.delete(url);
  cache.set(url, { at: Date.now(), ttl: ttlMs, value });
  value.catch(() => { if (cache.get(url)?.value === value) cache.delete(url); });
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value!);
  return value;
}
export async function secJson(url: string, ttlMs: number): Promise<any> {
  const text = await secText(url, ttlMs);
  try { return JSON.parse(text); } catch { cache.delete(url); throw upstream('SEC EDGAR sent an unreadable answer. Try again.'); }
}

export const unescapeXml = (s: string) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&(apos|rsquo|lsquo);/g, "'").replace(/&[lr]dquo;/g, '"').replace(/&amp;/g, '&');
