// Real questions sent to a running miner. Unless noted, the newest filing returned is also compared with its own EDGAR index page,
// which is a different SEC source from the submissions JSON the miner reads.
export type Res = { status: number; json: any };
export type Case = { id: string; title: string; body: unknown; rawBody?: string; expectStatus?: number; check: (j: any) => string | null };

const top = (j: any) => j.filings?.[0];
const want = (...tests: [unknown, string][]) => tests.find(([ok]) => !ok)?.[1] ?? null;
const pricesNull = (f: any) => f?.impact?.status === 'unavailable' && !!f.impact.reason && (f.impact.peers === undefined || (f.impact.peers.length <= 5 && f.impact.peers.every((p: any) => typeof p === 'string')));
const has105 = (j: any, acc: string) => { const f = j.filings?.find((x: any) => x.accession_number === acc); return want([f, `missing ${acc}`], [f?.cyber?.category === 'item_1_05' && f.cyber.confirmed, 'not flagged as Item 1.05'], [pricesNull(f), 'impact block wrong']); };

export const CASES: Case[] = [
  { id: 'F1', title: 'Catalogue example, sent whole: "Has Tesla filed its latest 10-Q…"', body: { entity: 'Has Tesla filed its latest 10-Q on SEC EDGAR, on what date was it accepted, and what did it disclose about margins?' }, check: (j) => want([j.entity === 'Tesla, Inc.', 'wrong company'], [j.filing_count === 1 && top(j).form === '10-Q' && top(j).accepted_at, 'no accepted 10-Q']) },
  { id: 'F2', title: 'Apple 10-K for fiscal 2024 (ticker)', body: { entity: 'AAPL', period: 'FY2024 10-K' }, check: (j) => want([top(j)?.accession_number === '0000320193-24-000123', 'wrong filing'], [j.filing_count === 1, 'wrong count']) },
  { id: 'F3', title: 'Apple 10-K filed in 2015 (older history file)', body: { entity: 'Apple Inc.', period: '10-K filed in 2015' }, check: (j) => want([top(j)?.filed === '2015-10-28', 'wrong filing']) },
  { id: 'F4', title: 'Nvidia 10-Q for fiscal Q2 2026 (year ends in January)', body: { entity: 'Nvidia', period: 'Q2 2026', form: '10-Q' }, check: (j) => want([top(j)?.report_date === '2025-07-27', 'wrong quarter']) },
  { id: 'F5', title: 'Berkshire Hathaway, latest 3 10-Ks', body: { entity: 'Berkshire Hathaway', period: 'latest 3', form: '10-K' }, check: (j) => want([j.filing_count === 3 && j.filings.every((f: any) => f.form === '10-K'), 'not three 10-Ks']) },
  { id: 'F6', title: 'Ford 8-Ks in the last 90 days ("Ford" is not ticker FORD)', body: { entity: 'Ford', period: 'last 90 days', form: '8-K' }, check: (j) => want([j.entity === 'FORD MOTOR CO', 'wrong company'], [j.filing_count > 0 && j.filings.every((f: any) => f.form.startsWith('8-K') && f.items.length), '8-K items missing']) },
  { id: 'F7', title: 'Boeing 8-Ks in November 2026, sent as a question', body: { entity: 'What 8-Ks did Boeing file in November 2026?' }, check: (j) => want([j.entity === 'BOEING CO', 'wrong company'], [j.filings !== null && j.filings.every((f: any) => f.form.startsWith('8-K') && f.filed.startsWith('2026-11')), 'wrong form or month']) },
  { id: 'F8', title: 'Microsoft proxy statement, latest', body: { entity: 'Microsoft', period: 'latest proxy statement' }, check: (j) => want([top(j)?.form === 'DEF 14A', 'not a DEF 14A']) },
  { id: 'F9', title: 'Toyota 10-K 2025: foreign issuer, none, says it files 20-F', body: { entity: 'Toyota', period: '2025', form: '10-K' }, check: (j) => want([j.filing_count === 0 && j.status === 'none_found' && j.reason, 'should be zero with a reason'], [/20-F/.test(j.notes.join()), 'no 20-F note']) },
  { id: 'F10', title: 'Change Healthcare 10-K 2021 (no longer listed: found by EDGAR search)', body: { entity: 'Change Healthcare', period: '2021', form: '10-K' }, check: (j) => want([j.entity === 'Change Healthcare Inc.', 'wrong company'], [j.filings?.some((f: any) => f.report_date === '2021-03-31'), 'FY2021 10-K missing']) },
  { id: 'F11', title: 'By CIK: latest 8-K of CIK 1318605', body: { entity: '1318605', period: 'latest 8-K' }, check: (j) => want([j.entity === 'Tesla, Inc.' && top(j).form.startsWith('8-K'), 'wrong answer']) },
  { id: 'C1', title: 'Cyber: Microsoft Item 1.05 filings in 2024 (8-K and 8-K/A)', body: { entity: 'Microsoft', period: '2024', form: 'cyber' }, check: (j) => has105(j, '0001193125-24-011295') ?? want([j.filing_count === 2, 'expected 2']) },
  { id: 'C2', title: 'Cyber: UnitedHealth, February 2024 (Change Healthcare attack)', body: { entity: 'UnitedHealth', period: 'cyber incident February 2024' }, check: (j) => has105(j, '0000731766-24-000045') },
  { id: 'C3', title: 'Cyber: Coinbase Item 1.05', body: { entity: 'COIN', period: 'Item 1.05' }, check: (j) => has105(j, '0001679788-25-000094') },
  { id: 'C4', title: 'Cyber: Nucor 2025 (8-K and 8-K/A)', body: { entity: 'Nucor', period: '2025 cybersecurity 8-K' }, check: (j) => has105(j, '0001193125-25-119311') },
  { id: 'C5', title: 'Cyber: Halliburton 2024, Item 1.05 plus an earlier Item 8.01 kept separate', body: { entity: 'Halliburton', period: '2024', form: 'cyber' }, check: (j) => has105(j, '0000045012-24-000052') ?? want([j.filing_count === 1, 'the 8.01 filing was counted'], [j.possible_cyber_filings?.some((f: any) => f.filed === '2024-08-23' && f.cyber.confirmed === false && f.cyber.matched_text), '8.01 filing not listed as unconfirmed']) },
  { id: 'C6', title: 'Cyber: Masimo 2025, only a possible Item 8.01 disclosure', body: { entity: 'Masimo', period: '2025', form: 'cyber' }, check: (j) => want([j.filing_count === 0 && j.possible_cyber_count === 1, 'expected 0 confirmed, 1 possible'], [pricesNull(j.possible_cyber_filings[0]), 'impact block wrong']) },
  { id: 'C7', title: 'Cyber: Tesla has none', body: { entity: 'Tesla', period: 'any cyber incident filings' }, check: (j) => want([j.filing_count === 0 && j.status === 'none_found' && j.reason, 'should be zero with a reason'], [j.possible_cyber_count === 0, 'false Item 8.01 match']) },
  { id: 'U1', title: 'Unknown company', body: { entity: 'Zorblatt Quantum Widgets Inc', period: '2024' }, check: (j) => want([j.entity === null && j.filing_count === null && j.filings === null && j.urls === null && j.reason, 'should be null with a reason']) },
  { id: 'U2', title: 'Unknown company inside a question (must not match another "Quantum")', body: { entity: 'Did Zorblatt Quantum Widgets file an 8-K?' }, check: (j) => want([j.status === 'company_not_found' && j.entity === null, 'matched something']) },
  { id: 'E1', title: 'Failure: entity missing', body: { period: '2024' }, expectStatus: 400, check: (j) => want([j.error === 'missing_field', 'wrong code']) },
  { id: 'E2', title: 'Failure: body is not valid JSON', body: null, rawBody: '{oops', expectStatus: 400, check: (j) => want([j.error === 'invalid_request', 'wrong code']) },
];
