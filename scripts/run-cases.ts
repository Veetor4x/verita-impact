// Runs every case in cases.ts against a running miner and writes docs/TESTS.md. Needs SEC_CONTACT_EMAIL for the independent checks.
//   PORT=8099 npm start                                (in one terminal)
//   BASE_URL=http://localhost:8099 npm run cases       (in another)
import { writeFileSync } from 'node:fs';
import { CASES, type Case, type Res } from './cases.js';

const BASE = process.env.BASE_URL ?? 'http://localhost:8099';
const UA = `verita-impact-tests/0.1 (${process.env.SEC_CONTACT_EMAIL ?? ''})`;
const text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** Compare the newest returned filing with its EDGAR index page: form, filing date, acceptance time and 8-K items. */
async function verify(j: any): Promise<string> {
  const f = j.filings?.[0]; if (!f) return '';
  const url = `https://www.sec.gov/Archives/edgar/data/${Number(j.cik)}/${f.accession_number.replace(/-/g, '')}/${f.accession_number}-index.htm`;
  const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10_000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const page = text(await r.text());
  if (!page.includes(f.accession_number)) return `NOT CHECKED: SEC sent some other page (${page.length} characters: "${page.trim().slice(0, 120)}")`;
  const bad = [
    !page.includes(`Form ${f.form} `) && 'form', !page.includes(`Filing Date ${f.filed}`) && 'filing date',
    !page.includes(`Accepted ${f.accepted_at.slice(0, 19).replace('T', ' ')}`) && 'accepted time', ...f.items.map((i: any) => !page.includes(`Item ${i.item}`) && `item ${i.item}`),
  ].filter(Boolean);
  return `${url} → ${bad.length ? `DIFFERENT (${bad.join(', ')})` : `MATCH (form, filing date, acceptance time${f.items.length ? ', items' : ''})`}`;
}

async function run(c: Case) {
  const t = Date.now(); let res: Res; let verified = '';
  try {
    const r = await fetch(`${BASE}/filings`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: c.rawBody ?? JSON.stringify(c.body), signal: AbortSignal.timeout(15_000) });
    res = { status: r.status, json: await r.json().catch(() => null) };
  } catch (e) { res = { status: 0, json: { error: (e as Error).message } }; }
  const ms = Date.now() - t; const expected = c.expectStatus ?? 200;
  let failure: string | null;
  try { failure = res.status !== expected ? `HTTP ${res.status}, expected ${expected}` : c.check(res.json); } catch (e) { failure = `check failed: ${(e as Error).message}`; }
  if (!failure && ms > 10_000) failure = `too slow: ${ms}ms`;
  if (!failure && expected === 200) try { verified = await verify(res.json); if (verified.includes('DIFFERENT')) failure = `EDGAR index page: ${verified.split('→ ')[1]}`; } catch (e) { verified = `NOT CHECKED: index page failed (${(e as Error).message})`; }
  console.log(`${failure ? 'FAIL' : 'ok  '} ${c.id} ${ms}ms ${c.title}${failure ? ` → ${failure}` : ''}`);
  return { c, res, ms, failure, verified };
}

const results: Awaited<ReturnType<typeof run>>[] = [];
const queue = CASES.map((c, i) => ({ c, i }));
await Promise.all([1, 2, 3].map(async () => { for (let x; (x = queue.shift());) results[x.i] = await run(x.c); }));

const fail = results.filter((r) => r.failure).length; const pass = results.length - fail;
const checked = results.filter((r) => r.verified.includes('MATCH')).length;
/** Long lists are cut in the report only. */
const short = (j: any) => JSON.stringify(j, (k, v) => (['filings', 'urls', 'possible_cyber_filings'].includes(k) && Array.isArray(v) && v.length > 2 ? [...v.slice(0, 2), `… ${v.length - 2} more`] : v), 2);
writeFileSync(new URL('../docs/TESTS.md', import.meta.url), ['# Test results', '',
  `Run on ${new Date().toISOString()} against ${/localhost/.test(BASE) ? 'a local build' : BASE}, using live SEC EDGAR.`,
  `The newest filing in an answer is compared with its own EDGAR index page, a different SEC source from the JSON the miner reads: ${checked} compared and matching.`, '',
  `**${pass} passed, ${fail} failed, ${results.length} total.**`, '',
  '| # | Case | HTTP | Time | Index page | Result |', '|---|---|---|---|---|---|',
  ...results.map((r) => `| ${r.c.id} | ${r.c.title} | ${r.res.status} | ${r.ms} ms | ${r.verified.includes('MATCH') ? 'match' : r.verified ? 'not checked' : 'n/a'} | ${r.failure ? `❌ ${r.failure}` : '✅'} |`),
  '', '## Details', '',
  ...results.map((r) => [`### ${r.c.id}. ${r.c.title}`, '', '```', 'POST /filings', r.c.rawBody ?? JSON.stringify(r.c.body), '```', '', '```json', short(r.res.json), '```', ...(r.verified ? ['', `Index page: ${r.verified}`] : []), ''].join('\n')),
].join('\n'));
console.log(`\n${pass} passed, ${fail} failed, ${checked} matched the EDGAR index page`);
process.exit(fail ? 1 : 0);
