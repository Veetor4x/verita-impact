// The web page for people: pick a company, a time and a type, get the filings in plain words.
// It uses the same findFilings() as the miner. POST /filings is not touched by anything here.
import { FONT } from './font.js';
import type { findFilings } from './filings.js';

type Answer = Awaited<ReturnType<typeof findFilings>>;
export type Search = { company: string; when: string; what: string };

const WHEN: [string, string][] = [['last 12 months', 'Last 12 months'], ['last 30 days', 'Last 30 days'], ['latest', 'Latest one'], ['2026', '2026'], ['2025', '2025'], ['2024', '2024']];
const WHAT: [string, string][] = [['cyber', 'Cyber incidents'], ['8-K', 'Company news (8-K)'], ['10-Q', 'Quarterly report (10-Q)'], ['10-K', 'Yearly report (10-K)'], ['', 'All of these']];
const EXAMPLES: Search[] = [{ company: 'Microsoft', when: '2024', what: 'cyber' }, { company: 'Stryker', when: 'last 12 months', what: 'cyber' }, { company: 'Tesla', when: 'latest', what: '10-Q' }];

/** Only the choices on the page are accepted; anything else falls back to the first one. */
export const pick = (kind: 'when' | 'what', v: unknown): string => {
  const list = kind === 'when' ? WHEN : WHAT;
  return list.some(([x]) => x === v) ? String(v) : list[0][0];
};
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const label = (list: [string, string][], v: string) => list.find(([x]) => x === v)?.[1] ?? v;
/** Lower-case the first letter only, so form names like 10-Q stay as they are. */
const low = (list: [string, string][], v: string) => label(list, v).replace(/^./, (c) => c.toLowerCase());
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const link = (s: Search) => `/try?${new URLSearchParams(s as Record<string, string>)}`;
const secUrl = (u: string) => (u.startsWith('https://www.sec.gov/') ? u : 'https://www.sec.gov/');
const MEANING: Record<string, string> = { '8-K': 'Company news', '10-Q': 'Quarterly report', '10-K': 'Yearly report', '20-F': 'Yearly report (foreign company)', '40-F': 'Yearly report (Canadian company)', '6-K': 'Company news (foreign company)' };

const CABINET = `<svg viewBox="0 0 220 300" width="88" height="120" aria-hidden="true"><g stroke="#17162B" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M75 250v32M145 250v32" fill="none" stroke-width="12"/><ellipse cx="66" cy="286" rx="22" ry="9" fill="#17162B"/><ellipse cx="154" cy="286" rx="22" ry="9" fill="#17162B"/><rect x="18" y="8" width="184" height="246" rx="20" fill="#00B37A"/><rect x="38" y="122" width="144" height="50" rx="9" fill="#00805A"/><rect x="38" y="184" width="144" height="50" rx="9" fill="#00805A"/><rect x="86" y="138" width="48" height="16" rx="7" fill="#fff" stroke-width="5"/><rect x="86" y="200" width="48" height="16" rx="7" fill="#fff" stroke-width="5"/><circle cx="74" cy="66" r="29" fill="#fff"/><circle cx="146" cy="66" r="29" fill="#fff"/></g><circle cx="80" cy="70" r="13" fill="#17162B"/><circle cx="152" cy="70" r="13" fill="#17162B"/></svg>`;

const CSS = `@font-face{font-family:BF;src:url(data:font/woff2;base64,${FONT})}
*{box-sizing:border-box;margin:0}body{background:#FFC22E;color:#17162B;font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:28px 16px 56px}
main{max-width:720px;margin:0 auto}h1,h2,.big{font-family:BF,system-ui,sans-serif;font-weight:400;line-height:1.1}
header{display:flex;gap:18px;align-items:center;margin-bottom:22px}h1{font-size:clamp(34px,8vw,54px)}header p{margin-top:8px;max-width:34em}
.box{background:#fff;border:4px solid #17162B;border-radius:20px;padding:22px;box-shadow:7px 7px 0 rgba(23,22,43,.22)}
label{display:block;font-weight:700;margin-bottom:6px}.row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}@media(max-width:520px){.row{grid-template-columns:1fr}}
input,select{width:100%;font:inherit;color:inherit;background:#fff;border:3px solid #17162B;border-radius:12px;padding:12px 14px;min-height:52px}
button{margin-top:20px;width:100%;font:400 24px/1 BF,system-ui,sans-serif;color:#fff;background:#C92A1C;border:4px solid #17162B;border-radius:14px;min-height:60px;cursor:pointer}button:hover{background:#ad2115}
:focus-visible{outline:4px solid #3552C8;outline-offset:3px}a{color:#2A43AE}
.ex{margin-top:16px}.ex a{display:inline-block;margin:6px 8px 0 0;padding:8px 14px;background:#FFF3D1;border:2px solid #17162B;border-radius:99px;color:#17162B;text-decoration:none;font-size:16px}.ex a:hover{background:#FFE39A}
section{margin-top:28px}h2{font-size:clamp(28px,6vw,40px)}h2+p{margin:8px 0 18px}.card{margin-top:14px}.card h3{font-size:22px;line-height:1.25}.card p{margin-top:6px}
.tag{display:inline-block;color:#fff;font-weight:700;font-size:16px;padding:4px 14px;border-radius:99px;margin-bottom:10px;background:#C92A1C}.tag.maybe{background:#8F4E00}
.open{display:inline-block;margin-top:12px;font-weight:700}.foot{margin-top:34px;font-size:16px}.foot p+p{margin-top:10px}code{font-size:15px;overflow-wrap:anywhere}`;

const select = (id: string, list: [string, string][], v: string) => `<select id="${id}" name="${id}">${list.map(([x, t]) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;

type Filing = { form: string; filed: string; items: { item: string; title: string | null }[]; url: string; cyber: { confirmed: boolean } | null };
function card(f: Filing): string {
  const tag = f.cyber ? (f.cyber.confirmed ? '<span class="tag">Confirmed cyber filing</span>' : '<span class="tag maybe">Possible cyber filing</span>') : '';
  const base = f.form.replace(/\/A$/, ''), titles = f.items.filter((i) => i.item !== '9.01').map((i) => i.title ?? `Item ${i.item}`).join(', ');
  return `<article class="box card">${tag}<h3>${esc(day(f.filed))}</h3><p>${esc(MEANING[base] ?? 'Filing')}, form ${esc(f.form)}${f.form.endsWith('/A') ? ' (an update to an earlier one)' : ''}${titles ? `<br>${esc(titles)}` : ''}</p><a class="open" href="${esc(secUrl(f.url))}" target="_blank" rel="noopener">Open the official document</a></article>`;
}

/** The answer part of the page, in plain words. */
export function results(s: Search, a: Answer): string {
  const sure = (a.filings ?? []) as Filing[], maybe = ((a as { possible_cyber_filings?: Filing[] }).possible_cyber_filings ?? []) as Filing[];
  const n = a.filing_count ?? 0, all = [...sure, ...maybe], cyber = s.what === 'cyber';
  if (a.status === 'company_not_found' || a.status === 'ambiguous_company') return `<section id="answer"><h2>Company not found</h2><p>${esc(a.reason)}</p></section>`;
  const what = cyber ? 'confirmed cyber filing' : 'filing';
  const head = n ? `${n} ${what}${n === 1 ? '' : 's'} found` : maybe.length ? `${maybe.length} possible cyber filing${maybe.length === 1 ? '' : 's'} found` : 'None found';
  const also = n && maybe.length ? ` There ${maybe.length === 1 ? 'is' : 'are'} also ${maybe.length} possible one${maybe.length === 1 ? '' : 's'}.` : '';
  const more = n > sure.length ? ` Showing the newest ${sure.length}.` : '';
  return `<section id="answer"><h2>${head}</h2><p>${esc(a.entity)}, ${esc(low(WHEN, s.when))}, ${esc(low(WHAT, s.what))}.${also}${more}${all.length ? '' : ' That means no matching filing. It does not prove nothing happened.'}</p>${all.map(card).join('')}</section>`;
}
export const problem = (msg: string) => `<section id="answer"><h2>That did not work</h2><p>${esc(msg)}</p></section>`;

export function page(s: Search, answer: string, nonce: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${s.company ? `${esc(s.company)}: ` : ''}Has this company been hacked? verita-impact</title><meta name="description" content="Type a US company and see its official SEC filings, with cyber incidents flagged."><style>${CSS}</style></head><body><main>
<header>${CABINET}<div><h1>Has this company been hacked?</h1><p>Type a company listed in the US. We look through its official filings and flag the cyber incidents.</p></div></header>
<form class="box" action="/try" method="get"><label for="company">Company name or ticker</label><input id="company" name="company" value="${esc(s.company)}" maxlength="120" required autocomplete="off" placeholder="Microsoft">
<div class="row"><div><label for="when">When</label>${select('when', WHEN, s.when)}</div><div><label for="what">What to look for</label>${select('what', WHAT, s.what)}</div></div>
<button id="go">Look it up</button>${answer ? '' : `<div class="ex">Or try one of these:<br>${EXAMPLES.map((e) => `<a href="${esc(link(e))}">${esc(e.company)}, ${esc(low(WHEN, e.when))}, ${esc(low(WHAT, e.what))}</a>`).join('')}</div>`}</form>
${answer}
<div class="foot"><p>Every answer is read live from <a href="https://www.sec.gov/search-filings">SEC EDGAR</a>, the US government's filing records. Not financial advice.</p><p>Building something? Send the same question to <code>POST /filings</code>. <a href="https://github.com/Veetor4x/verita-impact">See how on GitHub</a>.</p></div>
</main><script nonce="${nonce}">document.querySelector('form').addEventListener('submit',function(){document.getElementById('go').textContent='Looking…'});addEventListener('pageshow',function(){document.getElementById('go').textContent='Look it up'})</script></body></html>`;
}
