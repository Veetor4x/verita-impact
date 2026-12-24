import { test } from 'node:test';
import assert from 'node:assert/strict';
process.env.NO_LISTEN = '1';
const { page, pick, results } = await import('../src/page.js');
const { default: app } = await import('../src/index.js');

const s = { company: 'Microsoft', when: '2024', what: 'cyber' };
const filing = (cyber: unknown, over = {}) => ({ form: '8-K/A', filed: '2024-03-08', items: [{ item: '1.05', title: 'Material Cybersecurity Incidents' }], url: 'https://www.sec.gov/Archives/edgar/data/789019/x.htm', cyber, ...over });
const answer = (o: object) => ({ entity: 'MICROSOFT CORP', filing_count: 0, filings: [], status: 'none_found', reason: null, ...o }) as never;

test('page: results in plain words', () => {
  const one = results(s, answer({ filing_count: 1, status: 'found', filings: [filing({ confirmed: true })] }));
  assert.match(one, /1 confirmed cyber filing found/); assert.match(one, /8 March 2024/); assert.match(one, /update to an earlier one/);
  assert.match(results(s, answer({ possible_cyber_filings: [filing({ confirmed: false })] })), /1 possible cyber filing found/);
  assert.match(results(s, answer({})), /None found/);
  assert.match(results(s, answer({ status: 'company_not_found', reason: 'No SEC filer found.' })), /Company not found/);
});

test('page: input is escaped, unknown choices fall back, links stay on sec.gov', () => {
  assert.ok(!page({ ...s, company: '"><script>x</script>' }, '', 'n').includes('<script>x'));
  assert.equal(pick('when', 'rm -rf'), 'last 12 months'); assert.equal(pick('what', ['cyber']), 'cyber');
  assert.ok(!results(s, answer({ filing_count: 1, filings: [filing(null, { url: 'javascript:alert(1)' })] })).includes('javascript:'));
});

test('/ is a page for browsers and the same JSON as before for programs', async () => {
  const srv = app.listen(0); const url = `http://127.0.0.1:${(srv.address() as { port: number }).port}`;
  try {
    const html = await fetch(url, { headers: { accept: 'text/html' } }); assert.match(html.headers.get('content-type')!, /html/); assert.match(await html.text(), /Look it up/);
    for (const accept of ['*/*', 'application/json']) assert.equal((await (await fetch(url, { headers: { accept } })).json()).service, 'verita-impact');
    assert.equal((await fetch(`${url}/try`)).status, 200);
    assert.equal((await fetch(`${url}/filings`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 400);
  } finally { srv.close(); }
});
