# verita-impact

A [Telegraph](https://anjoman.ai) **miner** for one intent, `REGULATORY_FILING_MONITOR_GENERAL`. It finds a company's SEC filings, flags cyber incident filings, and has a place for the share price move after them. **Prices are not available yet**, see [Share prices](#share-prices).

No LLM, no API keys, no database. Everything returned is read live from SEC EDGAR. If something is missing you get `null` and a reason.

**Demo video (3 min 37 s):** https://youtu.be/UNLr-7YVi7E

## Try it (no code)

Open **https://verita-impact.vercel.app**, type a company, pick a time, press **Look it up**. Each result links to the official SEC document. The page runs the same search as the miner.

## Endpoints

| Endpoint | What it does |
|---|---|
| `POST /filings` | Company + period → `entity, filing_count, filings, urls` |
| `GET /` | The web page in a browser; a short JSON description for programs |
| `GET /try?company=&when=&what=` | The web page with an answer, a link you can share |
| `GET /health` | Status. Makes no SEC call. |
| `GET /miner.yaml` | The exact file whose sha256 is registered on-chain |

```bash
curl -s -XPOST $URL/filings -H 'content-type: application/json' -d '{"entity":"Tesla","period":"latest 10-Q"}'
curl -s -XPOST $URL/filings -H 'content-type: application/json' -d '{"entity":"Microsoft","period":"2024","form":"cyber"}'
```

**`entity`** (required): company name, ticker or CIK. A whole question also works.

**`period`** (optional): plain words, and the form type can be in here too. `latest`, `latest 3`, `2024`, `FY2024`, `Q3 2025`, `November 2025`, `since 2025-01-01`, `2025-01-01 to 2025-03-31`, `last 30 days`. Empty means the last 365 days (for cyber questions, since 2023-12-18, when Item 1.05 took effect).

**`form`** (optional): any EDGAR form, an 8-K item (`Item 1.05`) or `cyber`. Empty means 10-K, 10-Q, 8-K, 20-F, 40-F and 6-K.

Each filing has `title` (one line: form, date, items), `form, filed, accepted_at` (New York time, as on EDGAR), `report_date, is_amendment, items, accession_number, url, cyber`. The answer also has `status` (`found`, `none_found`, `company_not_found`, `ambiguous_company`), `reason`, `summary` and `notes`.

**How periods are matched.** A year or quarter with a 10-K / 10-Q means the period the report *covers*; year N is the fiscal year ending in calendar year N. For 8-Ks, and whenever you write "filed in", it means the filing date. The answer's `period` says which was used.

### Cyber filings
- **Item 1.05** (Material Cybersecurity Incidents): `cyber.category = item_1_05`, `confirmed: true`. These are what `filing_count` counts for a cyber question.
- **Item 8.01** with cyber wording: listed apart in `possible_cyber_filings`, `confirmed: false`, with the sentence that matched. This is a keyword match and can be wrong.

### Impact
Cyber filings carry a short `impact` block. There is no share price source yet, so it says `status: unavailable` with the reason, plus the company's industry and up to 5 listed peers with the same SIC code (real SEC data).

### Errors
`{ "error": "<code>", "message": "…" }`: `400` bad input, `429` rate limit (120/min/IP), `502/504` SEC failed or was too slow, `503` no contact email configured. An unknown company is a normal `200` with `null` fields and a reason.

## Run
```bash
npm install
export SEC_CONTACT_EMAIL=...     # required: SEC refuses clients that give no contact email
npm run dev                      # http://localhost:8080
npm test                         # unit tests, no network
BASE_URL=http://localhost:8080 npm run cases   # live questions -> docs/TESTS.md
npm run check                    # validates miner.yaml, prints its sha256
```
Hosted on Vercel: import the repo (it detects Express in `src/index.ts`; `vercel.json` ships `miner.yaml` with it) and set `SEC_CONTACT_EMAIL`. If the service gets a URL other than the `base_url` in `miner.yaml`, change it there **before** registering: that changes the sha256.

## Data sources and licences

| Source | Used for | Terms |
|---|---|---|
| `data.sec.gov` submissions, `www.sec.gov` ticker file, company / SIC search and filing documents | Everything | [SEC](https://www.sec.gov/about/privacy-information): information on sec.gov "is considered public information and may be copied or further distributed by users of the web site without the SEC's permission". Limit: 10 requests/second and a declared User-Agent. |

The miner sends `verita-impact/0.1 (<SEC_CONTACT_EMAIL>)`, stays at 8 requests/second for the whole process, caches answers, and stops for a minute if SEC answers 429. Run one instance per IP, because the limit is per user.

### Share prices
No source we checked (23 December 2026) allows a free, public API to return figures built from its prices, so none is used:

| Source | What its terms say |
|---|---|
| [Tiingo](https://www.tiingo.com/documentation/general/overview) | Basic, Power and Commercial: "You may not redistribute the data in any form." Redistribution needs a licence from sales. |
| [Twelve Data](https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data) | Free plan is internal use only. Showing scores or ratios to outsiders needs Venture or Enterprise; feeding another system needs Enterprise+. |
| [Alpha Vantage](https://www.alphavantage.co/terms_of_service/) | "Personal, non-commercial use"; letting others access the information directly or indirectly in a commercial activity is commercial use. |
| [EODHD](https://eodhd.com/financial-apis/terms-conditions) | Personal users may not redistribute or display the data "in its original or repackaged form". |
| [FRED, S&P 500 series](https://fred.stlouisfed.org/series/SP500) | "Reproduction of S&P 500 in any form is prohibited except with the prior written permission" of S&P. |

Yahoo Finance, Stooq, Nasdaq, Polygon/Massive and Financial Modeling Prep were **not** checked. To add prices, get a licence that covers a public API, for the S&P 500 (or an index fund standing in for it) as well as for stocks. The calculation is not written yet.

## Test results
**22 / 22 live questions pass**, plus 9 unit tests. They cover four companies with a real Item 1.05 filing plus Halliburton, which has both an Item 1.05 and an earlier Item 8.01 filing; Masimo (Item 8.01 only); Tesla (none); and an unknown company. In the 14 answers that list a filing, the newest one was also compared with its own EDGAR index page and matched. Full output: [docs/TESTS.md](docs/TESTS.md).

## Limits
- US SEC filings only, one company at a time. It cannot answer "which companies filed an 8-K today".
- It returns the filing, not what the filing says. For "what did it disclose about margins" you get the document link.
- The Item 8.01 check reads the main 8-K document, not its exhibits, and at most 15 filings per answer. `notes` says when some were not checked.
- A name shared by several companies goes to the one SEC lists first (usually the largest). Others are named in `notes`.
- Some retailers name a fiscal year after the year it starts. Here it is always the year it ends.
- At most 25 filings are listed; `filing_count` is the full count.
- SEC's company search page is sometimes very slow. It is only used for names missing from SEC's ticker file (delisted or private companies); a backup request covers most stalls, but such a question can still end in a `504`.
- For large industries the first cyber answer after a restart may have `peers: null` while the SIC list loads. Asking again works. Peers are the first 5 in SEC's ticker file, not a hand-picked comparison.
