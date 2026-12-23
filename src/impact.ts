// "Price move after filing" for cyber filings. No free share-price source we checked allows a public service to show its data
// (see README), so every price number is null with a reason. The peer list (same SIC code) is SEC data and is real.
import { waitUntil } from '@vercel/functions';
import { tickerIndex } from './companies.js';
import { secText } from './sec.js';

export const NO_PRICES = 'No share price source with terms that allow this use is configured, so price moves are not available.';
const none = () => ({ day_1: null, day_5: null, day_20: null });
type Peer = { name: string; ticker: string | null; cik: number };
export type Peers = { list: Peer[] | null; reason: string | null };

const PAGE = 100, MAX_PAGES = 40;
const DAY = 86_400_000;
const lists = new Map<string, { at: number; done: Promise<Set<number>> }>();
// SIC pages are slow and only fill in peers, so all lists together get three requests at a time.
let busy = 0; const waiting: (() => void)[] = [];
async function sicPage(url: string): Promise<string> {
  if (busy >= 3) await new Promise<void>((r) => waiting.push(r)); else busy++;
  try { return await secText(url, 60_000, 15_000); } finally { const next = waiting.shift(); if (next) next(); else busy--; }
}
async function loadSic(sic: string): Promise<Set<number>> {
  const ciks = new Set<number>();
  for (let p = 0; p < MAX_PAGES; p += 3) {
    const pages = await Promise.all([0, 1, 2].map((k) => sicPage(`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&SIC=${sic}&owner=exclude&count=${PAGE}&start=${(p + k) * PAGE}&output=atom`)));
    const found = pages.map((x) => [...x.matchAll(/<cik>(\d+)<\/cik>/g)].map((m) => Number(m[1])));
    found.flat().forEach((c) => ciks.add(c));
    if (found.some((f) => f.length < PAGE)) return ciks;
  }
  return ciks;
}
/** Up to 5 listed companies with the same SIC code, in the order of SEC's ticker file. Large industries take a while the first
 *  time: then we answer without them and keep loading for the next question. */
export async function findPeers(sic: string | null, self: number, waitMs: number): Promise<Peers> {
  if (!sic || !/^\d{3,4}$/.test(sic) || Number(sic) === 0) return { list: null, reason: 'SEC lists no SIC code for this company.' };
  let hit = lists.get(sic);
  if (!hit || Date.now() - hit.at > 7 * DAY) {
    hit = { at: Date.now(), done: loadSic(sic) }; const mine = hit; lists.set(sic, hit);
    hit.done.catch(() => { if (lists.get(sic) === mine) lists.delete(sic); });
    waitUntil(hit.done.catch(() => {})); // Vercel pauses the process after an answer: keep it alive until this list has loaded. Does nothing elsewhere.
  }
  let t: NodeJS.Timeout;
  const late = new Promise<null>((r) => { t = setTimeout(() => r(null), waitMs); });
  let ciks: Set<number> | null;
  try { ciks = await Promise.race([hit.done, late]); } catch { return { list: null, reason: 'The SEC list of companies with this SIC code could not be read.' }; } finally { clearTimeout(t!); }
  if (!ciks) return { list: null, reason: 'The SEC list for this SIC code is still loading. Ask again in a few seconds.' };
  const out = new Map<number, Peer>();
  for (const r of (await tickerIndex()).rows) { if (r.cik !== self && ciks.has(r.cik) && !out.has(r.cik)) out.set(r.cik, { name: r.name, ticker: r.ticker, cik: r.cik }); if (out.size === 5) break; }
  return out.size ? { list: [...out.values()], reason: null } : { list: [], reason: 'No other listed company has this SIC code.' };
}

export const impactFor = (sic: string | null, sicName: string | null, peers: Peers) => ({
  label: 'price move after filing', status: 'unavailable' as const, reason: NO_PRICES,
  trading_days: [1, 5, 20], price_change_pct: none(), price_change_minus_sp500_pct: none(),
  sic, sic_description: sicName,
  peers: peers.list?.map((p) => ({ ...p, price_change_pct: none(), price_change_minus_sp500_pct: none() })) ?? null, peers_reason: peers.reason,
  note: 'Describes timing only. Other news and market moves in the same days are not separated out.',
});
