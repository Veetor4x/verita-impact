// REGULATORY_FILING_MONITOR_GENERAL: entity + period -> matching SEC filings.
import { resolveCompany, submissions, type Match } from './companies.js';
import { ITEM_105, scan801, type Cyber } from './cyber.js';
import { findPeers, impactFor } from './impact.js';
import { addDays, parseAsk, todayET, type Ask, type Range } from './question.js';
import { secJson } from './sec.js';

export const ITEM_NAMES: Record<string, string> = {
  '1.01': 'Entry into a Material Definitive Agreement', '1.02': 'Termination of a Material Definitive Agreement', '1.03': 'Bankruptcy or Receivership', '1.04': 'Mine Safety', '1.05': 'Material Cybersecurity Incidents',
  '2.01': 'Completion of Acquisition or Disposition of Assets', '2.02': 'Results of Operations and Financial Condition', '2.03': 'Creation of a Direct Financial Obligation', '2.04': 'Triggering Events That Accelerate a Financial Obligation', '2.05': 'Costs Associated with Exit or Disposal Activities', '2.06': 'Material Impairments',
  '3.01': 'Notice of Delisting or Failure to Satisfy a Listing Rule', '3.02': 'Unregistered Sales of Equity Securities', '3.03': 'Material Modification to Rights of Security Holders',
  '4.01': "Changes in Registrant's Certifying Accountant", '4.02': 'Non-Reliance on Previously Issued Financial Statements',
  '5.01': 'Changes in Control of Registrant', '5.02': 'Departure or Election of Directors or Certain Officers', '5.03': 'Amendments to Articles or Bylaws; Change in Fiscal Year', '5.04': 'Temporary Suspension of Trading Under Employee Benefit Plans', '5.05': 'Amendments to or Waiver of the Code of Ethics', '5.06': 'Change in Shell Company Status', '5.07': 'Submission of Matters to a Vote of Security Holders', '5.08': 'Shareholder Director Nominations',
  '7.01': 'Regulation FD Disclosure', '8.01': 'Other Events', '9.01': 'Financial Statements and Exhibits',
};
const DEFAULT_FORMS = ['10-K', '10-Q', '8-K', '20-F', '40-F', '6-K'];
const MAX_LISTED = 25, MAX_OLD_PAGES = 5, MAX_SCAN = 15;
const ITEM_105_START = '2023-12-18'; // first day Item 1.05 applied

export type Row = { form: string; filed: string; report: string | null; accepted: string | null; items: string[]; acc: string; doc: string };
export const toRows = (r: any): Row[] => (r.form as string[]).map((form, i) => ({ form, filed: r.filingDate[i], report: r.reportDate[i] || null, accepted: r.acceptanceDateTime[i] || null, items: String(r.items[i] ?? '').split(',').map((x) => x.trim()).filter(Boolean), acc: r.accessionNumber[i], doc: r.primaryDocument[i] ?? '' }));
export const baseForm = (f: string) => f.replace(/\/A$/, '').replace(/^10-K(T|405|SB)$/, '10-K').replace(/^10-QT$/, '10-Q');
const isAmendment = (f: string) => f.endsWith('/A');

/** Fiscal year and quarter a report covers. Year N is the fiscal year that ends in calendar year N. */
export function fiscalOf(report: string, fye: string | null): { year: number; quarter: number } | null {
  const m = /^(\d{2})(\d{2})$/.exec(fye ?? ''); if (!m) return null;
  let mm = m[1], dd = m[2]; if (mm === '02' && dd === '29') dd = '28';
  if (mm === '01' && Number(dd) <= 10) { mm = '12'; dd = '31'; } // 52/53-week years that spill into early January
  for (let y = Number(report.slice(0, 4)); ; y++) {
    const days = (Date.parse(`${y}-${mm}-${dd}`) - Date.parse(report)) / 86_400_000;
    if (days >= -10) { const quarter = 4 - Math.round(days / 91.31); return quarter < 1 ? { year: y - 1, quarter: 4 } : { year: y, quarter }; }
  }
}
export const filingUrl = (cik: number, r: Row) => { const dir = `https://www.sec.gov/Archives/edgar/data/${cik}/${r.acc.replace(/-/g, '')}`; return r.doc ? `${dir}/${r.doc}` : `${dir}/${r.acc}-index.htm`; };

export function matches(r: Row, ask: Ask, range: Range | null, fye: string | null): boolean {
  if (ask.forms !== 'all' && !(ask.forms ?? DEFAULT_FORMS).includes(baseForm(r.form))) return false;
  if (ask.amendmentsOnly && !isAmendment(r.form)) return false;
  // "Latest 10-K" means the report itself, not a later amendment to it.
  if (ask.period.latest && !ask.amendmentsOnly && isAmendment(r.form) && /^10-/.test(r.form)) return false;
  if (ask.items.length && !ask.items.some((i) => r.items.includes(i))) return false;
  if (range?.from && r.filed < range.from) return false;
  if (range?.to && r.filed > range.to) return false;
  const f = ask.period.fiscal;
  if (f) { const got = r.report && fiscalOf(r.report, fye); if (!got || (f.year && got.year !== f.year) || (f.quarter && got.quarter !== f.quarter)) return false; }
  return true;
}

const withoutName = (text: string, name: string) => { const i = text.toLowerCase().indexOf(name.toLowerCase()); return i < 0 ? text : `${text.slice(0, i)} ${text.slice(i + name.length)}`; };
/** SEC gives acceptance times in UTC; EDGAR pages show New York time, which can be the day before. Return New York time with its offset. */
export function easternTime(utc: string): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'longOffset' }).formatToParts(new Date(utc)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${p.timeZoneName.replace('GMT', '')}`;
}

export async function findFilings(q: { entity: string; period?: string; form?: string; question?: string }) {
  const started = Date.now();
  const as_of = new Date().toISOString(); const today = todayET();
  const res = await resolveCompany(q.entity);
  if (!res.match) return notFound(res.reason, res.candidates, as_of);
  const match: Match = res.match; const cik = match.company.cik;
  const ask = parseAsk(q.form ?? '', q.period ?? '', `${res.rest} ${withoutName(q.question ?? '', q.entity)}`, today);
  let sub: any;
  try { sub = await submissions(cik); } catch (e) { if (match.how === 'cik' && /HTTP 404/.test((e as Error).message)) return notFound(`SEC has no filer with CIK ${cik}.`, [], as_of); throw e; }

  const notes: string[] = [];
  if (match.others.length) notes.push(`Other SEC filers with a similar name: ${match.others.join('; ')}`);
  if (match.how === 'edgar_search' && !String(sub.name).toUpperCase().startsWith(q.entity.toUpperCase().slice(0, 3))) notes.push('Matched through EDGAR company search, possibly by a former name.');

  let range = ask.period.filed;
  let label = ask.period.label;
  if (!range && !ask.period.fiscal && !ask.period.latest) {
    if (!ask.period.understood) notes.push(`The period "${(q.period ?? '').slice(0, 60)}" was not understood; the default period was used.`);
    range = { from: ask.cyber ? ITEM_105_START : addDays(today, -365), to: today };
    label = ask.cyber ? `filed since ${ITEM_105_START}, when Item 1.05 took effect` : 'filed in the last 365 days';
  }
  if (ask.period.fiscal) notes.push(`Matched on the period the report covers. Fiscal year N means the fiscal year ending in calendar year N${sub.fiscalYearEnd ? ` (this company's year ends ${sub.fiscalYearEnd.slice(0, 2)}-${sub.fiscalYearEnd.slice(2)})` : ''}. Say "filed in" to match on filing date.`);

  // Recent filings come in one file; older ones are only fetched if the question reaches back that far.
  let rows = toRows(sub.filings.recent);
  const older: any[] = [...(sub.filings.files ?? [])].sort((a, b) => (a.filingTo < b.filingTo ? 1 : -1));
  const hit = () => rows.filter((r) => matches(r, ask, range, sub.fiscalYearEnd));
  const fy = ask.period.fiscal?.year;
  const lo = range ? range.from ?? '0000' : fy ? `${fy - 1}-01-01` : null;
  const hi = range?.to ?? (fy ? `${fy + 2}-12-31` : '9999');
  let read = 0; let incomplete = false;
  for (const f of older) {
    const need = ask.period.latest ? hit().length < ask.period.latest && (!lo || f.filingTo >= lo) : lo !== null && f.filingTo >= lo && f.filingFrom <= hi;
    if (!need) continue;
    if (read++ >= MAX_OLD_PAGES) { incomplete = true; break; }
    rows = rows.concat(toRows(await secJson(`https://data.sec.gov/submissions/${f.name}`, 3_600_000)));
  }
  rows = [...new Map(rows.map((r) => [r.acc, r])).values()].sort((a, b) => (`${a.filed}${a.accepted}` < `${b.filed}${b.accepted}` ? 1 : -1));
  if (incomplete) notes.push('This filer has a very long history; the oldest filings were not read, so the count may be low.');

  const found = hit();
  const take = (list: Row[]) => (ask.period.latest ? list.slice(0, ask.period.latest) : list);
  const cyberOnly = ask.cyber && !ask.items.length;
  const main = take(cyberOnly ? found.filter((r) => r.items.includes('1.05')) : found);
  const listed = main.slice(0, MAX_LISTED);
  if (main.length > listed.length) notes.push(`Only the newest ${listed.length} of ${main.length} filings are listed.`);

  // Item 8.01 text check. For a cyber question every 8.01 filing in the period is a candidate; otherwise only the ones being returned.
  const candidates = (cyberOnly ? found : listed).filter((r) => r.items.includes('8.01') && !r.items.includes('1.05') && baseForm(r.form) === '8-K');
  const labels = new Map<string, Cyber>(); let scanned = 0; let open = true;
  const scan = Promise.all(candidates.slice(0, MAX_SCAN).map(async (r) => { try { const c = await scan801(filingUrl(cik, r)); if (!open) return; scanned++; if (c) labels.set(r.acc, c); } catch { /* counted as not checked below */ } }));
  // A slow document must not sink the whole answer: whatever is unread at 6.5 s is reported as not checked.
  let timer: NodeJS.Timeout;
  await Promise.race([scan, new Promise((r) => { timer = setTimeout(r, Math.max(0, 6_500 - (Date.now() - started))); })]);
  clearTimeout(timer!); open = false;
  const possible = cyberOnly ? found.filter((r) => labels.has(r.acc)) : [];
  if (scanned < candidates.length) notes.push(`${candidates.length - scanned} of ${candidates.length} Item 8.01 filings were not checked for cyber wording.`);
  const cyberOf = (r: Row): Cyber | null => (r.items.includes('1.05') ? ITEM_105 : labels.get(r.acc) ?? null);

  const sic = sub.sic || null;
  const peers = [...listed, ...possible].some(cyberOf) ? await findPeers(sic, cik, Math.max(300, Math.min(3_500, 7_500 - (Date.now() - started)))) : null;
  const present = (r: Row) => {
    const cyber = cyberOf(r);
    return { title: filingTitle(r), form: r.form, filed: r.filed, accepted_at: r.accepted && easternTime(r.accepted), report_date: r.report, is_amendment: isAmendment(r.form), items: r.items.map((c) => ({ item: c, name: ITEM_NAMES[c] ?? null })), accession_number: r.acc, url: filingUrl(cik, r), cyber, ...(cyber && peers && { impact: impactFor(sic, sub.sicDescription || null, peers) }) };
  };

  const what = cyberOnly ? 'Item 1.05 cyber 8-K' : ask.items.length ? `8-K Item ${ask.items.join(' / ')}` : ask.forms === 'all' ? 'all forms' : (ask.forms ?? DEFAULT_FORMS).join(' / ');
  const count = main.length;
  const reason = count ? null : `${sub.name} has no ${ask.forms === 'all' ? '' : `${what} `}filing on SEC EDGAR for this period (${label}).`;
  // Nothing in the period: say when the last one was, if we have already seen it.
  const last = count ? null : rows.find((r) => matches(r, { ...ask, items: cyberOnly ? ['1.05'] : ask.items, period: { ...ask.period, fiscal: null } }, null, null));
  if (last) notes.push(`Most recent matching filing outside the period: ${last.form} filed ${last.filed}.`);
  else if (!count && Array.isArray(ask.forms) && ask.forms.some((f) => /^(10-|8-K)/.test(f)) && rows.some((r) => /^(20-F|40-F|6-K)/.test(r.form))) notes.push('This company is a foreign issuer that files 20-F / 40-F and 6-K instead.');
  const filings = listed.map(present); const possible_cyber_filings = possible.map(present);
  const amendments = main.filter((r) => isAmendment(r.form)).length;

  const show = filings.slice(0, 5).map((f) => `${f.form} filed ${f.filed}${f.accepted_at ? ` (accepted ${f.accepted_at.slice(0, 19).replace('T', ' ')} ET)` : ''}${f.report_date ? `, ${/^8-K/.test(f.form) ? 'event date' : 'period ending'} ${f.report_date}` : ''}${f.items.length ? `, items ${f.items.map((i) => i.item).join(', ')}` : ''}: ${f.url}`);
  // Say it up front: the list below stops at 5 filings and could leave the cyber filing out.
  const confirmed = cyberOnly ? [] : main.filter((r) => r.items.includes('1.05'));
  const cyberLine = confirmed.length ? `${confirmed.length} of them report${confirmed.length > 1 ? '' : 's'} a material cybersecurity incident (Item 1.05): ${confirmed.slice(0, 3).map((r) => `${r.form} filed ${r.filed}`).join(', ')}. ` : '';
  const summary = [
    count ? `${sub.name}: ${count} matching filing${count > 1 ? 's' : ''} on SEC EDGAR (${what}; ${label})${amendments ? `, including ${amendments} amendment${amendments > 1 ? 's' : ''}` : ''}. ${cyberLine}${show.join(' | ')}${count > show.length ? ` | and ${count - show.length} more` : ''}.` : reason!,
    ...(possible.length ? [`Also ${possible.length} possible cyber disclosure${possible.length > 1 ? 's' : ''} under Item 8.01 (unconfirmed keyword match).`] : []),
  ].join(' ');

  return {
    entity: sub.name as string | null, filing_count: count as number | null, filings: filings as typeof filings | null, urls: filings.map((f) => f.url) as string[] | null,
    status: count ? 'found' : 'none_found', reason, summary,
    cik: String(cik).padStart(10, '0') as string | null, tickers: (sub.tickers ?? []) as string[] | null, period: label as string | null,
    ...(cyberOnly && { possible_cyber_count: possible.length, possible_cyber_filings }),
    notes, source: 'SEC EDGAR (sec.gov)', as_of,
  };
}

/** One line per filing. Telegraph turns `filings` into a plain list of the `title` values it finds, so only a filing itself has one:
 *  item names are called `name`. The accession number keeps two filings of the same day apart. */
export function filingTitle(r: Pick<Row, 'form' | 'filed' | 'items' | 'acc'>): string {
  const what = r.items.map((c) => (ITEM_NAMES[c] ? `Item ${c} ${ITEM_NAMES[c]}` : `Item ${c}`)).join('; ');
  return `${r.form} filed ${r.filed}${what ? `: ${what}` : ''} (${r.acc})`;
}

function notFound(reason: string, candidates: string[], as_of: string) {
  return { entity: null, filing_count: null, filings: null, urls: null, status: candidates.length ? 'ambiguous_company' : 'company_not_found', reason, summary: reason, cik: null, tickers: null, period: null, ...(candidates.length && { candidates }), notes: [] as string[], source: 'SEC EDGAR (sec.gov)', as_of };
}
