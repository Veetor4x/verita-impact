// Reads form types, 8-K items, the cyber flag and the period out of plain text. Fixed rules only, no LLM.
export type Range = { from: string | null; to: string | null };
export type Period = { latest: number | null; filed: Range | null; fiscal: { year: number | null; quarter: number | null } | null; label: string; understood: boolean };
export type Ask = { forms: string[] | 'all' | null; items: string[]; cyber: boolean; amendmentsOnly: boolean; period: Period };

const FORM_PATTERNS: [RegExp, string[]][] = [
  [/\b10[-\s]?K(?:\/A|T|405|'?s)?\b|\bannual (?:report|filing)s?\b/gi, ['10-K']],
  [/\b10[-\s]?Q(?:\/A|'?s)?\b|\bquarterly (?:report|filing)s?\b/gi, ['10-Q']],
  [/\b8[-\s]?K(?:\/A|'?s)?\b|\bcurrent reports?\b/gi, ['8-K']],
  [/\b20[-\s]?F(?:\/A|'?s)?\b/gi, ['20-F']], [/\b40[-\s]?F(?:\/A|'?s)?\b/gi, ['40-F']], [/\b6[-\s]?K(?:\/A|'?s)?\b/gi, ['6-K']],
  [/\bDEFA?\s?14A\b|\bproxy (?:statement|filing)s?\b/gi, ['DEF 14A']],
  [/\bS-1(?:\/A)?\b/gi, ['S-1']], [/\bS-3(?:\/A)?\b/gi, ['S-3', 'S-3ASR']], [/\bS-4(?:\/A)?\b/gi, ['S-4']],
  [/\b(?:SC(?:HEDULE)?\s*)?13D(?:\/A)?\b/gi, ['SC 13D', 'SCHEDULE 13D']], [/\b(?:SC(?:HEDULE)?\s*)?13G(?:\/A)?\b/gi, ['SC 13G', 'SCHEDULE 13G']],
  [/\b13F(?:-HR)?\b/gi, ['13F-HR']], [/\bform 4s?\b|\binsider (?:trade|transaction|filing)s?\b/gi, ['4']], [/\bform 3\b/gi, ['3']], [/\bform 5\b/gi, ['5']], [/\bform 144\b/gi, ['144']], [/\bform D(?:\/A)?\b/gi, ['D']],
];
const PERIODIC = ['10-K', '10-Q', '20-F', '40-F'];
const ITEM = /\b([1-9]\.\d{2})\b/g;
const CYBER = /\b(cyber[\w-]*|ransomware|data breach(?:es)?|security (?:incident|breach)(?:e?s)?|hack(?:ed|s|ing)?|breach(?:es|ed)?)\b/gi;
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const YEAR = '((?:19|20)\\d{2})';

const DAY = 86_400_000;
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => iso(new Date(Date.parse(day) + n * DAY));
/** Today's date in New York, the calendar SEC filing dates use. */
export const todayET = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
const p2 = (n: number) => String(n).padStart(2, '0');
const monthRange = (y: number, m: number): Range => ({ from: `${y}-${p2(m)}-01`, to: iso(new Date(Date.UTC(y, m, 0))) });
const quarterRange = (y: number, q: number): Range => ({ from: monthRange(y, q * 3 - 2).from, to: monthRange(y, q * 3).to });
const realDay = (s: string) => { const t = Date.parse(s); return !Number.isNaN(t) && iso(new Date(t)) === s; };
const WORDNUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const num = (s: string) => WORDNUM[s.toLowerCase()] ?? Number(s);
const NUM = '(\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten)';

/** "1 July to 30 September 2026", "July to September 2026": the year is written once, so give it to the first date too. */
function sharedYear(text: string): string {
  const point = `(?:\\d{1,2}(?:st|nd|rd|th)?\\s+${MON}|${MON}(?:\\s+\\d{1,2}(?:st|nd|rd|th)?)?)`;
  return text.replace(new RegExp(`\\b(${point})(\\s*(?:to|and|through|until|-|–)\\s*)(${point}),?\\s+${YEAR}\\b`, 'gi'), (...a) => {
    const [, first, , , link, second] = a as string[]; const year = Number(a[8]);
    const month = (s: string) => MONTHS.findIndex((x) => x.startsWith(s.match(/[a-z]{3,}/i)![0].toLowerCase().slice(0, 3)));
    return `${first} ${month(first) > month(second) ? year - 1 : year}${link}${second} ${year}`; // "November to January 2026" starts the year before
  });
}

/** Every absolute date expression in the text, in order. */
function absolute(text: string): { range: Range; at: number }[] {
  const out: { range: Range; at: number }[] = [];
  let t = sharedYear(text);
  const take = (re: RegExp, f: (m: RegExpMatchArray) => Range | null) => {
    t = t.replace(re, (...a) => { const m = a as unknown as RegExpMatchArray; const at = a.find((x, i) => i > 0 && typeof x === 'number') as number; const r = f(m); if (!r) return m[0]; out.push({ range: r, at }); return ' '.repeat(m[0].length); });
  };
  const day = (s: string): Range | null => (realDay(s) ? { from: s, to: s } : null);
  const mon = (s: string) => MONTHS.findIndex((x) => x.startsWith(s.toLowerCase().slice(0, 3))) + 1;
  take(/\b((?:19|20)\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/g, (m) => day(`${m[1]}-${p2(+m[2])}-${p2(+m[3])}`));
  take(new RegExp(`\\b${MON}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+${YEAR}\\b`, 'gi'), (m) => day(`${m[3]}-${p2(mon(m[1]))}-${p2(+m[2])}`));
  take(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MON},?\\s+${YEAR}\\b`, 'gi'), (m) => day(`${m[3]}-${p2(mon(m[2]))}-${p2(+m[1])}`));
  take(new RegExp(`\\b${MON},?\\s+(?:of\\s+)?${YEAR}\\b`, 'gi'), (m) => monthRange(+m[2], mon(m[1])));
  take(/\b((?:19|20)\d{2})-(0[1-9]|1[0-2])\b/g, (m) => monthRange(+m[1], +m[2]));
  take(new RegExp(`\\b${YEAR}\\b`, 'g'), (m) => ({ from: `${m[1]}-01-01`, to: `${m[1]}-12-31` }));
  return out.sort((a, b) => a.at - b.at);
}

/** `periodic`: only annual / quarterly reports are asked for. `noForm`: no form was named at all. */
export function parsePeriod(raw: string, periodic: boolean, noForm = false, today = todayET()): Period {
  const text = raw.replace(/\s+/g, ' ').trim();
  const p: Period = { latest: null, filed: null, fiscal: null, label: '', understood: true };
  const [ty, tm] = today.split('-').map(Number); const tq = Math.ceil(tm / 3);
  const byFiling = /\bfiled\s+(?:in|on|during|between|since|after|before|from)\b|\bfiling date\b|\bcalendar\b/i.test(text);
  const set = (r: Range, label: string) => { p.filed = r; p.label = label; return p; };

  const n = text.match(new RegExp(`\\b(?:latest|last|most recent|newest)\\s+${NUM}\\b(?!\\s*(?:day|week|month|quarter|year))`, 'i'));
  if (n) p.latest = Math.min(50, Math.max(1, num(n[1])));
  else if (/\b(latest|most recent|newest|mostrecent)\b|\blast\b(?!\s+(?:\w+\s+)?(?:day|week|month|quarter|year)s?\b)/i.test(text)) p.latest = 1;

  // Relative windows, by filing date.
  const rel = text.match(new RegExp(`\\b(?:last|past|previous|trailing|within)\\s+(?:the\\s+)?(?:(?:last|past)\\s+)?${NUM}\\s+(day|week|month|quarter|year)s?\\b`, 'i'));
  if (rel) { const k = num(rel[1]); const d = { day: 1, week: 7, month: 30.44, quarter: 91.31, year: 365.25 }[rel[2].toLowerCase()]!; return set({ from: addDays(today, -Math.round(k * d)), to: today }, `filed in the last ${k} ${rel[2].toLowerCase()}${k > 1 ? 's' : ''}`); }
  if (/\btoday\b/i.test(text)) return set({ from: today, to: today }, `filed on ${today}`);
  if (/\byesterday\b/i.test(text)) return set({ from: addDays(today, -1), to: addDays(today, -1) }, `filed on ${addDays(today, -1)}`);
  if (/\b(year to date|ytd|this year|current year)\b/i.test(text)) return set({ from: `${ty}-01-01`, to: today }, `filed in ${ty} so far`);
  if (/\bthis quarter\b|\bcurrent quarter\b/i.test(text)) return set({ ...quarterRange(ty, tq), to: today }, `filed in calendar Q${tq} ${ty} so far`);
  if (/\b(last|previous) quarter\b/i.test(text)) { const [y, q] = tq === 1 ? [ty - 1, 4] : [ty, tq - 1]; return set(quarterRange(y, q), `filed in calendar Q${q} ${y}`); }
  if (/\bthis month\b/i.test(text)) return set({ ...monthRange(ty, tm), to: today }, `filed in ${ty}-${p2(tm)} so far`);
  if (/\b(last|previous) month\b/i.test(text)) { const [y, m] = tm === 1 ? [ty - 1, 12] : [ty, tm - 1]; return set(monthRange(y, m), `filed in ${y}-${p2(m)}`); }
  if (/\b(last|previous) year\b/i.test(text)) return set({ from: `${ty - 1}-01-01`, to: `${ty - 1}-12-31` }, `filed in ${ty - 1}`);
  const roll = text.match(/\b(?:this|past|last|previous) (week|year|month)\b/i);
  if (roll) { const d = { week: 7, month: 30, year: 365 }[roll[1].toLowerCase()]!; return set({ from: addDays(today, -d), to: today }, `filed in the last ${d} days`); }

  // Quarters: fiscal for periodic reports, calendar filing dates for everything else.
  const names: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4 };
  const qm = text.match(/\bQ([1-4])\b|\b([1-4])Q(?=\d|\b)|\b(first|second|third|fourth) (?:fiscal )?quarter\b/i);
  const fy = text.match(/\b(?:FY|fiscal(?:\s+year)?)\s*'?(\d{4}|\d{2})\b/i);
  const short = text.match(/\bQ[1-4]\s*'?(\d{2})\b(?!\d)|\b[1-4]Q'?(\d{2})\b/i);
  const plain = text.match(/((?:19|20)\d{2})/);
  const year = fy ? Number(fy[1].length === 2 ? `20${fy[1]}` : fy[1]) : plain ? Number(plain[1]) : short ? Number(`20${short[1] ?? short[2]}`) : null;
  if (qm) {
    const q = Number(qm[1] ?? qm[2] ?? names[qm[3]?.toLowerCase()]);
    if ((periodic || noForm) && !byFiling) { p.fiscal = { year, quarter: q }; if (!year) p.latest ??= 1; p.label = `report period = fiscal Q${q}${year ? ` ${year}` : ''}`; return p; }
    const y = year ?? (q <= tq ? ty : ty - 1);
    return set(quarterRange(y, q), `filed in calendar Q${q} ${y}`);
  }
  if (fy && year) { if ((periodic || noForm) && !byFiling) { p.fiscal = { year, quarter: null }; p.label = `report period in fiscal year ${year}`; return p; } return set({ from: `${year}-01-01`, to: `${year}-12-31` }, `filed in ${year}`); }

  const half = text.match(new RegExp(`\\b(?:(first|second) half(?: of)?|H([12]))\\s+${YEAR}\\b`, 'i'));
  if (half) { const y = half[3], first = half[1] ? /first/i.test(half[1]) : half[2] === '1'; return set(first ? { from: `${y}-01-01`, to: `${y}-06-30` } : { from: `${y}-07-01`, to: `${y}-12-31` }, `filed in the ${first ? 'first' : 'second'} half of ${y}`); }

  const abs = absolute(text);
  // "On 2026-12-20, what is the most recent 10-K?": the day is when the question is asked, not the filing date.
  if (p.latest && abs.length === 1 && abs[0].range.from === abs[0].range.to && !byFiling) { const day = abs[0].range.to; return set({ from: null, to: day }, `${p.latest === 1 ? 'most recent' : `most recent ${p.latest}`} as of ${day}`); }
  if (abs.length) {
    const a = abs[0].range, b = abs[abs.length - 1].range;
    if (abs.length > 1) { const from = a.from! < b.from! ? a.from : b.from; const to = a.to! > b.to! ? a.to : b.to; return set({ from, to }, `filed ${from} to ${to}`); }
    if (/\b(since|after|from|starting)\b/i.test(text)) return set({ from: a.from, to: today }, `filed since ${a.from}`);
    if (/\b(before|until|prior to|up to)\b/i.test(text)) { const to = addDays(a.from!, -1); return set({ from: null, to }, `filed up to ${to}`); }
    if (periodic && !byFiling && a.from!.endsWith('-01-01') && a.to!.endsWith('-12-31')) { const y = Number(a.from!.slice(0, 4)); p.fiscal = { year: y, quarter: null }; p.label = `report period in fiscal year ${y}`; return p; }
    return set(a, a.from === a.to ? `filed on ${a.from}` : `filed ${a.from} to ${a.to}`);
  }
  if (p.latest) { p.label = p.latest === 1 ? 'most recent' : `most recent ${p.latest}`; return p; }
  p.understood = !text.split(/[^\w-]+/).some((w) => w && !STOP.has(w.toLowerCase()));
  return p;
}

/** `rest` = whatever surrounds the company name in the question; it is only used for what the form / period fields leave open. */
export function parseAsk(formText: string, periodText: string, rest: string, today = todayET()): Ask {
  let text = `${formText} ${periodText} ${rest}`; let periodOnly = periodText; let restOnly = rest;
  const forms = new Set<string>(); const items = new Set<string>();
  const amendmentsOnly = /\b(?:10-?K|10-?Q|8-?K|20-?F|6-?K)\/A\b|\bamend(?:ment|ed)s?\b/i.test(text);
  for (const [re, f] of FORM_PATTERNS) { if (text.match(re)) f.forEach((x) => forms.add(x)); text = text.replace(re, ' '); periodOnly = periodOnly.replace(re, ' '); restOnly = restOnly.replace(re, ' '); }
  for (const m of text.matchAll(ITEM)) items.add(m[1]);
  const cyber = (text.match(CYBER) !== null) || (items.size === 1 && items.has('1.05'));
  const all = /\b(?:all|any|every|total)\s+(?:sec\s+|edgar\s+)?(?:forms?|filings?)\b/i.test(text);
  // "Which 8-Ks, including any Item 1.05 filing": all 8-Ks are asked for, the item is only an example.
  const including = forms.has('8-K') && /\bincluding\s+(?:any\s+|all\s+|an?\s+)?item\b/i.test(text);
  if (including) items.clear();
  else if (items.size || cyber) { forms.clear(); forms.add('8-K'); }
  // An unusual code in the form field (for example "424B5") is matched literally.
  const literal = formText.trim().toUpperCase().replace(/^FORM\s+/, '');
  if (!forms.size && /^(?=.*\d)[A-Z0-9][A-Z0-9 \-/]{0,14}$/.test(literal)) forms.add(literal.replace(/\/A$/, ''));
  const list = [...forms];
  const periodic = list.length > 0 && list.every((f) => PERIODIC.includes(f));
  const noForm = !list.length && !all;
  const clean = (s: string) => s.replace(ITEM, ' ').replace(CYBER, ' ').replace(/\b(?:form|item|filings?|reports?|sec|edgar)\b/gi, ' ').replace(/\s+/g, ' ').trim();
  let period = parsePeriod(clean(periodOnly), periodic, noForm, today);
  // The question text can carry the period (or the "filed in" hint) when the period field does not.
  const fromRest = parsePeriod(clean(restOnly), periodic, noForm, today);
  const empty = (p: Period) => !p.filed && !p.fiscal && !p.latest;
  if (empty(period) && !empty(fromRest)) period = fromRest;
  else if (empty(period) && !clean(periodOnly)) period = { ...period, understood: true };
  // "Q3 2024" or "FY2024" without a form means the annual / quarterly report for that period.
  if (noForm && period.fiscal) list.push(...PERIODIC);
  return { forms: list.length ? list : all ? 'all' : null, items: [...items], cyber: cyber && !including, amendmentsOnly, period };
}

const STOP = new Set(`a an the has have had did does do is was were are be been its it their his her this that these those what when where which who how many much any all every some
file files filed filing filings report reports reported submit submitted disclose disclosed disclosure disclosures accepted appear appeared publish published release released announce announced make makes made contain contains say said show list find get give me tell
on in at of for from to by with about under since before after until between during and or not no yes will please latest last recent most newest new first current past previous next year years month months week weeks quarter quarters quarterly annual day days date today yesterday
sec edgar form forms item items statement statements proxy cyber cybersecurity cyberattack incident incidents attack breach breaches hack hacked ransomware data security material exchange commission fiscal fy calendar q1 q2 q3 q4 amendment amended insider
i you we us my there if than then can could would should margins revenue risk one two three four five six seven eight nine ten`.split(/\s+/));
const DATEWORD = new RegExp(`^(?:${MON}|\\d{1,2}(?:st|nd|rd|th)?|(?:19|20)\\d{2}(?:-\\d{1,2}){0,2}|FY\\d{2,4}|[1-9]\\.\\d{2})$`, 'i');
/** The pieces of a question that could be a company name: runs of words that are not filing vocabulary. Never splits a run further,
 *  so "Zorblatt Quantum Widgets" is looked up whole and does not turn into some other company called Quantum. */
export function stripFilingWords(s: string): string[] {
  let t = s; for (const [re] of FORM_PATTERNS) t = t.replace(re, ' | ');
  const runs: string[][] = [[]];
  for (const raw of t.split(/\s+/)) {
    const w = raw.replace(/^[("'“\[]+/, '').replace(/['’]s(?=\W*$)/, '').replace(/[)"'”\]?!,;:]+$/, '').replace(/\.$/, '');
    const may = /^may$/.test(w);
    if (!w || w === '|' || STOP.has(w.toLowerCase()) || may || DATEWORD.test(w)) { runs.push([]); continue; }
    if (/^[("“\[]/.test(raw)) runs.push([]);
    runs[runs.length - 1].push(w);
    if (/[)"”\]?!,;:]$/.test(raw)) runs.push([]);
  }
  const out = runs.filter((r) => r.length).map((r) => r.join(' '));
  const proper = out.filter((r) => /[A-Z0-9]/.test(r));
  return proper.length ? proper : out;
}
