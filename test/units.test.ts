import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, matchListed, nameTokens, parseCompanySearch, resolveCompany } from '../src/companies.js';
import { cyberSentence, htmlToText } from '../src/cyber.js';
import { easternTime, filingUrl, fiscalOf, matches, type Row } from '../src/filings.js';
import { parseAsk, stripFilingWords } from '../src/question.js';

const T = '2026-12-23';
const ask = (form: string, period: string, rest = '') => parseAsk(form, period, rest, T);

test('forms and items are read from any field', () => {
  assert.deepEqual(ask('', 'latest 10-Q').forms, ['10-Q']);
  assert.deepEqual(ask('10K', '').forms, ['10-K']);
  assert.deepEqual(ask('', '', 'What 8-Ks did file in November 2026?').forms, ['8-K']);
  assert.deepEqual(ask('annual report', '2024').forms, ['10-K']);
  assert.deepEqual(ask('DEF 14A', '').forms, ['DEF 14A']);
  assert.deepEqual(ask('424B5', '').forms, ['424B5']);
  assert.equal(ask('', 'all filings 2024').forms, 'all');
  assert.equal(ask('', '2024').forms, null);
  const c = ask('Item 1.05', ''); assert.deepEqual([c.items, c.cyber, c.forms], [['1.05'], true, ['8-K']]);
  assert.equal(ask('cyber', '2024').cyber, true);
  assert.equal(ask('8-K', '2024').cyber, false);
});

test('periods', () => {
  assert.equal(ask('10-Q', 'latest').period.latest, 1);
  assert.equal(ask('10-K', 'last 3').period.latest, 3);
  assert.deepEqual(ask('10-K', 'FY2024').period.fiscal, { year: 2024, quarter: null });
  assert.deepEqual(ask('10-K', '2024').period.fiscal, { year: 2024, quarter: null });
  assert.deepEqual(ask('10-K', 'filed in 2024').period.filed, { from: '2024-01-01', to: '2024-12-31' });
  assert.deepEqual(ask('10-Q', 'Q3 2025').period.fiscal, { year: 2025, quarter: 3 });
  assert.deepEqual(ask('8-K', 'Q3 2025').period.filed, { from: '2025-07-01', to: '2025-09-30' });
  assert.deepEqual(ask('', '2024').period.filed, { from: '2024-01-01', to: '2024-12-31' });
  const q = ask('', 'Q3 2025'); assert.deepEqual([q.period.fiscal, q.forms], [{ year: 2025, quarter: 3 }, ['10-K', '10-Q', '20-F', '40-F']]);
  assert.deepEqual(ask('8-K', 'November 2025').period.filed, { from: '2025-11-01', to: '2025-11-30' });
  assert.deepEqual(ask('8-K', 'February 22, 2024').period.filed, { from: '2024-02-22', to: '2024-02-22' });
  assert.deepEqual(ask('8-K', '2024-01-01 to 2024-03-31').period.filed, { from: '2024-01-01', to: '2024-03-31' });
  assert.deepEqual(ask('8-K', 'Jan 2024 to Mar 2024').period.filed, { from: '2024-01-01', to: '2024-03-31' });
  assert.deepEqual(ask('8-K', 'since 2026-06-01').period.filed, { from: '2026-06-01', to: T });
  assert.deepEqual(ask('8-K', 'last 30 days').period.filed, { from: '2026-11-23', to: T });
  assert.deepEqual(ask('8-K', 'last quarter').period.filed, { from: '2026-07-01', to: '2026-09-30' });
  assert.equal(ask('8-K', 'purple').period.understood, false);
  assert.equal(ask('', 'any cyber filings').period.understood, true);
});

test('fiscal year and quarter from the report date', () => {
  assert.deepEqual(fiscalOf('2024-09-28', '0925'), { year: 2024, quarter: 4 });
  assert.deepEqual(fiscalOf('2024-06-29', '0928'), { year: 2024, quarter: 3 });
  assert.deepEqual(fiscalOf('2026-09-30', '1231'), { year: 2026, quarter: 3 });
  assert.deepEqual(fiscalOf('2025-07-27', '0131'), { year: 2026, quarter: 2 });
  assert.deepEqual(fiscalOf('2024-12-29', '0103'), { year: 2024, quarter: 4 });
  assert.deepEqual(fiscalOf('2025-03-30', '0103'), { year: 2025, quarter: 1 });
  assert.equal(fiscalOf('2024-12-31', null), null);
});

const idx = buildIndex(Object.fromEntries([['Apple Inc.', 'AAPL', 1], ['Tesla, Inc.', 'TSLA', 2], ['COCA COLA CO', 'KO', 3], ['FORD MOTOR CO', 'F', 4], ['UNITEDHEALTH GROUP INC', 'UNH', 5], ['Alphabet Inc.', 'GOOGL', 6], ['V F CORP', 'VFC', 7], ['AT&T INC.', 'T', 8], ['Quantum Corp /DE/', 'QMCO', 9], ['FORWARD INDUSTRIES', 'FORD', 10], ['MCDONALDS CORP', 'MCD', 11], ['BERKSHIRE HATHAWAY INC', 'BRK-B', 12]].map(([title, ticker, cik_str], i) => [i, { title, ticker, cik_str }])));
test('company names and tickers', () => {
  const t = (s: string) => matchListed(s, idx)?.company.ticker ?? null;
  for (const [q, want] of [['Apple', 'AAPL'], ['apple inc', 'AAPL'], ['tsla', 'TSLA'], ['$TSLA', 'TSLA'], ['Coca-Cola', 'KO'], ['Ford', 'F'], ['FORD', 'FORD'], ['UnitedHealth', 'UNH'], ['Google', 'GOOGL'], ['VF Corp', 'VFC'], ['AT&T', 'T'], ["McDonald's", 'MCD'], ['BRK.B', 'BRK-B'], ['Quantum', 'QMCO']]) assert.equal(t(q), want, q);
  for (const q of ['Zorblatt Quantum Widgets Inc', 'Has Tesla filed', '']) assert.equal(t(q), null, q);
  assert.deepEqual(nameTokens('TOYOTA MOTOR CORP/'), ['TOYOTA', 'MOTOR']);
});

test('the company is found inside a question, and an unknown name is never split up', () => {
  assert.equal(stripFilingWords('Has Tesla filed its latest 10-Q on SEC EDGAR, on what date was it accepted, and what did it disclose about margins?')[0], 'Tesla');
  assert.deepEqual(stripFilingWords('Did Zorblatt Quantum Widgets file an 8-K in March 2024?'), ['Zorblatt Quantum Widgets']);
  assert.equal(stripFilingWords("What is in Apple Inc.'s annual report?")[0], 'Apple Inc');
  assert.equal(stripFilingWords('Tesla (TSLA)')[0], 'Tesla');
});

test('EDGAR company search pages', () => {
  assert.deepEqual(parseCompanySearch('<company-info><cik>0000719739</cik><conformed-name>SVB FINANCIAL GROUP</conformed-name></company-info>'), [{ cik: 719739, name: 'SVB FINANCIAL GROUP', ticker: null }]);
  assert.equal(parseCompanySearch('<company-info><cik>01</cik><name>A &amp; B</name></company-info><company-info><cik>02</cik><name>C</name></company-info>')[0].name, 'A & B');
  assert.deepEqual(parseCompanySearch('<feed></feed>'), []);
});

const row = (form: string, filed: string, items: string[] = [], report: string | null = null): Row => ({ form, filed, report, accepted: null, items, acc: '0000000001-24-000001', doc: 'a.htm' });
test('filing filter', () => {
  const m = (r: Row, a: ReturnType<typeof ask>) => matches(r, a, a.period.filed, '1231');
  assert.equal(m(row('10-K/A', '2024-05-01'), ask('10-K', 'latest')), false);
  assert.equal(m(row('10-K/A', '2024-05-01'), ask('10-K/A', 'latest')), true);
  assert.equal(m(row('8-K/A', '2024-03-08', ['1.05']), ask('Item 1.05', '2024')), true);
  assert.equal(m(row('8-K', '2024-03-08', ['2.02']), ask('Item 1.05', '2024')), false);
  assert.equal(m(row('10-K', '2025-02-01', [], '2024-12-31'), ask('10-K', '2024')), true);
  assert.equal(m(row('10-K', '2024-02-01', [], '2023-12-31'), ask('10-K', '2024')), false);
  assert.equal(filingUrl(320193, row('8-K', '2024-01-01')), 'https://www.sec.gov/Archives/edgar/data/320193/000000000124000001/a.htm');
});

test('acceptance time is New York time, including the day change', () => {
  assert.equal(easternTime('2026-10-22T00:12:41.000Z'), '2026-10-21T20:12:41-04:00');
  assert.equal(easternTime('2026-12-22T21:22:05.000Z'), '2026-12-22T16:22:05-05:00');
});

test('Item 8.01 cyber wording: events match, risk language and other items do not', () => {
  assert.match(cyberSentence(htmlToText('<p>Item 8.01 Other Events.</p><p>On August 21, 2024, the Company became aware that an unauthorized third party gained access to certain of its systems.</p><p>SIGNATURE</p>'))!, /unauthorized third party/);
  assert.equal(cyberSentence('Item 8.01 Other Events. We may experience cybersecurity incidents that could disrupt our operations. SIGNATURE'), null);
  assert.equal(cyberSentence('Item 8.01 Other Events. The Board declared a dividend. Item 9.01 Exhibits. The Company detected a data breach.'), null);
});

// Shapes of real public questions that used to get a wrong answer (names and dates changed).
test('a year written once covers both dates, and half years are understood', () => {
  const filed = (p: string) => ask('8-K', p).period.filed;
  assert.deepEqual(filed('between 1 April and 30 June 2025'), { from: '2025-04-01', to: '2025-06-30' });
  assert.deepEqual(filed('April 1 to June 30, 2025'), { from: '2025-04-01', to: '2025-06-30' });
  assert.deepEqual(filed('April to June 2025'), { from: '2025-04-01', to: '2025-06-30' });
  assert.deepEqual(filed('November to January 2026'), { from: '2025-11-01', to: '2026-01-31' });
  assert.deepEqual(filed('1 April 2024 to 30 June 2025'), { from: '2024-04-01', to: '2025-06-30' });
  assert.deepEqual(filed('second half of 2025 (1 July to 31 December 2025)'), { from: '2025-07-01', to: '2025-12-31' });
  assert.deepEqual(filed('H1 2025'), { from: '2025-01-01', to: '2025-06-30' });
});

test('"on <day>, the most recent 10-K" means as of that day, but "filed on <day>" stays the filing date', () => {
  const p = ask('', 'Filing monitor on 2026-12-01: what is the date of the most recent Form 10-K?').period;
  assert.deepEqual([p.latest, p.filed], [1, { from: null, to: '2026-12-01' }]);
  assert.deepEqual(ask('', 'latest 8-K filed on 2026-11-30').period.filed, { from: '2026-11-30', to: '2026-11-30' });
});

test('Form D, "including any Item 1.05", and company names next to "made" / "make" / "will"', () => {
  assert.deepEqual(ask('', '', 'form D').forms, ['D']);
  const c = ask('', '', 'Which 8-K filings were made, including any Item 1.05 cybersecurity incident filing?');
  assert.deepEqual([c.forms, c.items, c.cyber], [['8-K'], [], false]);
  assert.deepEqual(stripFilingWords('How many filings has Tesla made with the SEC in the last 12 months?'), ['Tesla']);
  assert.deepEqual(stripFilingWords('Which SEC filings did Clorox make about its 2023 cybersecurity incident?'), ['Clorox']);
});

test('a CIK inside the text decides the filer, and a question about many companies is not matched to one', async () => {
  for (const [q, cik] of [['CIK 0001234567 form D', 1234567], ['Monitor Example Holdings Inc. (CIK 2345678): latest SCHEDULE 13G?', 2345678], ['Example, Inc., CIK: 345678, latest 10-Q', 345678]] as const) {
    const r = await resolveCompany(q); assert.equal(r.match?.company.cik, cik, q); assert.doesNotMatch(r.rest, /CIK/);
  }
  assert.equal((await resolveCompany('Which US public companies recently filed an Item 1.05 8-K? Give the official SEC link.')).match, null);
});

test('whole answer: "CIK … form D" returns that filer\'s Form D filings (SEC faked, no network)', async () => {
  const { findFilings } = await import('../src/filings.js');
  const realFetch = globalThis.fetch; const realContact = process.env.SEC_CONTACT_EMAIL;
  process.env.SEC_CONTACT_EMAIL = 'test@example.com';
  const recent = { form: ['D/A', '8-K', 'D'], filingDate: ['2026-07-27', '2026-05-01', '2020-01-02'], reportDate: ['', '', ''], acceptanceDateTime: ['', '', ''], items: ['', '', ''], accessionNumber: ['1-26-2', '1-26-1', '1-20-1'], primaryDocument: ['d.xml', 'k.htm', 'd.xml'] };
  globalThis.fetch = (async (url: any) => { assert.match(String(url), /CIK0001234567\.json$/); return new Response(JSON.stringify({ name: 'Example Fund Ltd.', filings: { recent, files: [] } })); }) as any;
  try {
    const a = await findFilings({ entity: 'CIK 0001234567 form D', period: '2026-01-01 to 2026-12-31' });
    assert.deepEqual([a.entity, a.filing_count, a.filings?.[0].form], ['Example Fund Ltd.', 1, 'D/A']);
  } finally { globalThis.fetch = realFetch; if (realContact === undefined) delete process.env.SEC_CONTACT_EMAIL; else process.env.SEC_CONTACT_EMAIL = realContact; }
});

test('a company with "Companies" in its name is still one company', async () => {
  const { findFilings } = await import('../src/filings.js');
  const realFetch = globalThis.fetch; const realContact = process.env.SEC_CONTACT_EMAIL; process.env.SEC_CONTACT_EMAIL = 'test@example.com';
  globalThis.fetch = (async (url: any) => new Response(JSON.stringify(String(url).includes('company_tickers') ? { 0: { cik_str: 107263, ticker: 'WMB', title: 'WILLIAMS COMPANIES, INC.' } } : { name: 'WILLIAMS COMPANIES, INC.', filings: { recent: { form: ['10-K'], filingDate: ['2026-02-20'], reportDate: ['2025-12-31'], acceptanceDateTime: [''], items: [''], accessionNumber: ['1-26-1'], primaryDocument: ['k.htm'] }, files: [] } }))) as any;
  try { assert.equal((await findFilings({ entity: 'What is the latest 10-K of The Williams Companies?' })).entity, 'WILLIAMS COMPANIES, INC.'); }
  finally { globalThis.fetch = realFetch; if (realContact === undefined) delete process.env.SEC_CONTACT_EMAIL; else process.env.SEC_CONTACT_EMAIL = realContact; }
});

test('each filing has its own title, item names are not called title, and the summary names an older cyber filing', async () => {
  const { findFilings } = await import('../src/filings.js');
  const realFetch = globalThis.fetch; const realContact = process.env.SEC_CONTACT_EMAIL; process.env.SEC_CONTACT_EMAIL = 'test@example.com';
  const n = 7, fill = (v: string) => Array(n).fill(v);
  const recent = { form: ['8-K', '8-K', '8-K', '8-K', '8-K', '8-K', '8-K/A'], filingDate: ['2026-09-01', '2026-09-01', '2026-08-01', '2026-07-01', '2026-06-01', '2026-05-01', '2026-04-09'], reportDate: fill(''), acceptanceDateTime: fill(''), items: [...Array(6).fill('2.02,9.01'), '1.05,7.01'], accessionNumber: Array.from({ length: n }, (_, i) => `1-26-${i}`), primaryDocument: fill('k.htm') };
  globalThis.fetch = (async (url: any) => (String(url).includes('/submissions/') ? new Response(JSON.stringify({ name: 'Example Corp', filings: { recent, files: [] } })) : new Response('', { status: 404 }))) as any;
  try {
    const a = await findFilings({ entity: 'CIK 7654321', period: '2026-01-01 to 2026-12-01', form: '8-K' });
    const titles: string[] = []; // every "title" at any depth, the way the network collects them
    JSON.stringify(a.filings, (k, v) => { if (k === 'title') titles.push(v); return v; });
    assert.equal(titles.length, n); assert.equal(new Set(titles).size, n);
    assert.equal(titles[6], '8-K/A filed 2026-04-09: Item 1.05 Material Cybersecurity Incidents; Item 7.01 Regulation FD Disclosure (1-26-6)');
    assert.match(a.summary, /1 of them reports a material cybersecurity incident \(Item 1\.05\): 8-K\/A filed 2026-04-09\./);
  } finally { globalThis.fetch = realFetch; if (realContact === undefined) delete process.env.SEC_CONTACT_EMAIL; else process.env.SEC_CONTACT_EMAIL = realContact; }
});
