// Company name, ticker or CIK -> SEC CIK. Uses SEC's own ticker file first, then EDGAR company search (delisted / unlisted filers).
import { secJson, secText, unescapeXml } from './sec.js';
import { stripFilingWords } from './question.js';

const HOUR = 3_600_000;
export type Company = { cik: number; name: string; ticker: string | null };
export type Match = { company: Company; how: 'ticker' | 'cik' | 'name' | 'name_prefix' | 'edgar_search'; others: string[] };
export type Resolved = { match: Match; rest: string } | { match: null; reason: string; candidates: string[]; rest: string };

const LEGAL = new Set(['INC', 'INCORPORATED', 'CORP', 'CORPORATION', 'CO', 'COMPANY', 'COS', 'LTD', 'LIMITED', 'PLC', 'LLC', 'LP', 'NV', 'SA', 'AG', 'SE', 'THE', 'AND']);
/** Tokens of a company name without punctuation, legal suffixes or EDGAR's "/DE/" style endings. */
export function nameTokens(s: string): string[] {
  const t = s.toUpperCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\s*[/\\][A-Z]{2,3}[/\\]?\s*$/, '').replace(/['’`]S\b/g, 'S').replace(/['’`.]/g, (c) => (c === '.' ? ' ' : '')).split(/[^A-Z0-9]+/).filter(Boolean);
  const kept = t.filter((w) => !LEGAL.has(w));
  return kept.length ? kept : t;
}
// Everyday names that differ from the registered name.
const ALIAS: Record<string, string> = { GOOGLE: 'GOOGL', FACEBOOK: 'META' };

type Row = Company & { rank: number; tokens: string[]; compact: string };
export function buildIndex(file: any) {
  const rows: Row[] = []; const byTicker = new Map<string, Row>();
  Object.values<any>(file).forEach((c, rank) => {
    const tokens = nameTokens(c.title);
    const row = { cik: Number(c.cik_str), name: c.title, ticker: c.ticker, rank, tokens, compact: tokens.join('') };
    rows.push(row); if (!byTicker.has(c.ticker)) byTicker.set(c.ticker, row);
  });
  return { rows, byTicker };
}
let index: { text: string; rows: Row[]; byTicker: Map<string, Row> } | null = null;
export async function tickerIndex() {
  const text = await secText('https://www.sec.gov/files/company_tickers.json', 24 * HOUR);
  if (index?.text !== text) index = { text, ...buildIndex(JSON.parse(text)) };
  return index!;
}

/** Match a whole string against the ticker file. The file lists larger companies first, so the earliest row wins a tie. */
export function matchListed(input: string, idx: { rows: Row[]; byTicker: Map<string, Row> }): Match | null {
  const s = input.trim(); if (!s) return null;
  const sym = s.replace(/^\$/, '').toUpperCase().replace(/[./]/g, '-');
  const tick = /^[A-Z0-9-]{1,10}$/.test(sym) ? idx.byTicker.get(sym) : undefined;
  const asTicker = (r: Row): Match => ({ company: r, how: 'ticker', others: [] });
  if (tick && (s.startsWith('$') || /^[A-Z][A-Z0-9.\-/]*$/.test(s))) return asTicker(tick);
  const q = nameTokens(s); const compact = q.join('');
  const alias = ALIAS[compact] && idx.byTicker.get(ALIAS[compact]);
  if (alias) return { company: alias, how: 'name', others: [] };
  if (!compact) return null;
  const distinct = (rows: Row[]) => rows.filter((r, i) => rows.findIndex((x) => x.cik === r.cik) === i);
  const exact = distinct(idx.rows.filter((r) => r.compact === compact));
  if (exact.length) return { company: exact[0], how: 'name', others: exact.slice(1, 5).map((r) => r.name) };
  const prefix = distinct(idx.rows.filter((r) => q.every((w, i) => r.tokens[i] === w) || (compact.length >= 6 && r.compact.startsWith(compact))));
  if (tick && (!prefix.length || tick.rank < prefix[0].rank)) return asTicker(tick); // "tsla", but "Ford" stays Ford Motor
  if (prefix.length) return { company: prefix[0], how: 'name_prefix', others: prefix.slice(1, 5).map((r) => r.name) };
  return null;
}

/** EDGAR's company search: finds filers that no longer have a ticker, and former names. */
export function parseCompanySearch(xml: string): Company[] {
  const one = xml.match(/<conformed-name>([^<]*)</);
  if (one) return [{ cik: Number(xml.match(/<cik>(\d+)</)?.[1]), name: unescapeXml(one[1]), ticker: null }];
  return [...xml.matchAll(/<company-info>([\s\S]*?)<\/company-info>/g)].map(([, b]) => ({ cik: Number(b.match(/<cik>(\d+)</)?.[1]), name: unescapeXml(b.match(/<name>([^<]*)</)?.[1] ?? ''), ticker: null })).filter((c) => c.cik && c.name);
}
const CORE = /^(10-K|10-Q|8-K|20-F|40-F|6-K)/;
const lastCoreFiling = (r: any): string => r.filingDate[(r.form as string[]).findIndex((f) => CORE.test(f))] ?? '';
async function searchEdgar(name: string): Promise<{ match: Match | null; candidates: string[] }> {
  const q = nameTokens(name); if (!q.length || q.join('').length < 3) return { match: null, candidates: [] };
  const xml = await secText(`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&company=${encodeURIComponent(q.join(' '))}&owner=exclude&count=40&output=atom`, 6 * HOUR, 7_000, true);
  const found = parseCompanySearch(xml);
  const exact = found.filter((c) => nameTokens(c.name).join('') === q.join(''));
  const pool = exact.length ? exact : found;
  if (!pool.length) return { match: null, candidates: [] };
  if (pool.length === 1) return { match: { company: pool[0], how: 'edgar_search', others: [] }, candidates: [] };
  if (pool.length > 4) return { match: null, candidates: pool.slice(0, 5).map((c) => c.name) };
  // A few legal entities share the name: take the one with the newest periodic or current report, and name the others.
  const scored = await Promise.all(pool.map(async (c) => ({ c, last: lastCoreFiling((await submissions(c.cik)).filings.recent) })));
  scored.sort((a, b) => (a.last < b.last ? 1 : -1));
  if (!scored[0].last) return { match: null, candidates: pool.map((c) => c.name) };
  return { match: { company: scored[0].c, how: 'edgar_search', others: scored.slice(1).map((x) => x.c.name) }, candidates: [] };
}

export const submissions = (cik: number) => secJson(`https://data.sec.gov/submissions/CIK${String(cik).padStart(10, '0')}.json`, 5 * 60_000);

const ONE_COMPANY = 'Name one company, ticker or CIK. This miner does not search across all SEC filers at once.';
/** "Which US public companies filed …", but not "What did Williams Companies file?": only general words may stand before "companies". */
const MANY_COMPANIES = /^\s*(?:which|what|list|name|show)(?:\s+(?:me|all|the|any|some|of|other|u\.?s\.?a?\.?|american|public|publicly|listed|traded|large|big|major|new|tech|technology|sec))*\s+(?:companies|issuers|registrants|firms|filers)\b/i;
export const CIK_IN_TEXT = /\bCIK\s*(?:no\.?|number)?\s*[:#]?\s*0*(\d{1,10})\b/i;
/** Resolve the entity field. It may be a clean name, or a whole question such as "Has Tesla filed its latest 10-Q?".
 *  `rest` is the text left after the company name, so a form or period written there is still used. */
export async function resolveCompany(entity: string): Promise<Resolved> {
  const cik = entity.match(/^(?:CIK\s*[:#]?\s*)?0*(\d{4,10})$/i);
  if (cik) return { match: { company: { cik: Number(cik[1]), name: '', ticker: null }, how: 'cik', others: [] }, rest: '' };
  if (/^(?:the\s+)?(?:u\.?s\.?\s+)?(?:sec|edgar|securities and exchange commission)\.?$/i.test(entity.trim())) return { match: null, candidates: [], rest: '', reason: ONE_COMPANY };
  // A CIK written anywhere in the text is the exact filer: never guess from the words around it.
  const inside = entity.match(CIK_IN_TEXT);
  if (inside) return { match: { company: { cik: Number(inside[1]), name: '', ticker: null }, how: 'cik', others: [] }, rest: entity.replace(inside[0], ' ') };
  if (MANY_COMPANIES.test(entity)) return { match: null, candidates: [], rest: '', reason: ONE_COMPANY };
  const idx = await tickerIndex();
  const direct = matchListed(entity, idx);
  if (direct) return { match: direct, rest: '' };
  const parts = stripFilingWords(entity);
  for (const p of parts) { const m = matchListed(p, idx); if (m) return { match: m, rest: entity.replace(p, ' ') }; }
  let candidates: string[] = [];
  for (const p of parts.slice(0, 2)) {
    const r = await searchEdgar(p);
    if (r.match) return { match: r.match, rest: entity.replace(p, ' ') };
    if (!candidates.length) candidates = r.candidates;
  }
  return { match: null, candidates, rest: entity, reason: candidates.length
    ? `"${entity.slice(0, 80)}" matches several SEC filers. Use the full name, ticker or CIK.`
    : `No SEC filer found for "${entity.slice(0, 80)}". It may be private, foreign or misspelled.` };
}
