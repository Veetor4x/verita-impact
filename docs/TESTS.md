# Test results

> These answers were recorded before 24 Dec 2026. Since then the `impact` block is shorter: only status, reason, industry and peer names. The filings themselves are unchanged.

Run on 2026-12-23T14:09:56.361Z against a local build, using live SEC EDGAR.
The newest filing in an answer is compared with its own EDGAR index page, a different SEC source from the JSON the miner reads: 14 compared and matching.

**22 passed, 0 failed, 22 total.**

| # | Case | HTTP | Time | Index page | Result |
|---|---|---|---|---|---|
| F1 | Catalogue example, sent whole: "Has Tesla filed its latest 10-Q…" | 200 | 955 ms | match | ✅ |
| F2 | Apple 10-K for fiscal 2024 (ticker) | 200 | 1050 ms | match | ✅ |
| F3 | Apple 10-K filed in 2015 (older history file) | 200 | 1122 ms | match | ✅ |
| F4 | Nvidia 10-Q for fiscal Q2 2026 (year ends in January) | 200 | 63 ms | match | ✅ |
| F5 | Berkshire Hathaway, latest 3 10-Ks | 200 | 183 ms | match | ✅ |
| F6 | Ford 8-Ks in the last 90 days ("Ford" is not ticker FORD) | 200 | 1001 ms | match | ✅ |
| F7 | Boeing 8-Ks in November 2026, sent as a question | 200 | 238 ms | n/a | ✅ |
| F8 | Microsoft proxy statement, latest | 200 | 325 ms | match | ✅ |
| F9 | Toyota 10-K 2025: foreign issuer, none, says it files 20-F | 200 | 380 ms | n/a | ✅ |
| F10 | Change Healthcare 10-K 2021 (no longer listed: found by EDGAR search) | 200 | 1483 ms | match | ✅ |
| F11 | By CIK: latest 8-K of CIK 1318605 | 200 | 655 ms | match | ✅ |
| C1 | Cyber: Microsoft Item 1.05 filings in 2024 (8-K and 8-K/A) | 200 | 3630 ms | match | ✅ |
| C2 | Cyber: UnitedHealth, February 2024 (Change Healthcare attack) | 200 | 3989 ms | match | ✅ |
| C3 | Cyber: Coinbase Item 1.05 | 200 | 3779 ms | match | ✅ |
| C4 | Cyber: Nucor 2025 (8-K and 8-K/A) | 200 | 3576 ms | match | ✅ |
| C5 | Cyber: Halliburton 2024, Item 1.05 plus an earlier Item 8.01 kept separate | 200 | 4087 ms | match | ✅ |
| C6 | Cyber: Masimo 2025, only a possible Item 8.01 disclosure | 200 | 5428 ms | n/a | ✅ |
| C7 | Cyber: Tesla has none | 200 | 121 ms | n/a | ✅ |
| U1 | Unknown company | 200 | 1533 ms | n/a | ✅ |
| U2 | Unknown company inside a question (must not match another "Quantum") | 200 | 282 ms | n/a | ✅ |
| E1 | Failure: entity missing | 400 | 2 ms | n/a | ✅ |
| E2 | Failure: body is not valid JSON | 400 | 1 ms | n/a | ✅ |

## Details

### F1. Catalogue example, sent whole: "Has Tesla filed its latest 10-Q…"

```
POST /filings
{"entity":"Has Tesla filed its latest 10-Q on SEC EDGAR, on what date was it accepted, and what did it disclose about margins?"}
```

```json
{
  "entity": "Tesla, Inc.",
  "filing_count": 1,
  "filings": [
    {
      "form": "10-Q",
      "filed": "2026-10-22",
      "accepted_at": "2026-10-21T20:12:41-04:00",
      "report_date": "2026-09-30",
      "is_amendment": false,
      "items": [],
      "accession_number": "0001628280-26-066775",
      "url": "https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "Tesla, Inc.: 1 matching filing on SEC EDGAR (10-Q; most recent). 10-Q filed 2026-10-22 (accepted 2026-10-21 20:12:41 ET), period ending 2026-09-30: https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm.",
  "cik": "0001318605",
  "tickers": [
    "TSLA"
  ],
  "period": "most recent",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:43.314Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/0001628280-26-066775-index.htm → MATCH (form, filing date, acceptance time)

### F2. Apple 10-K for fiscal 2024 (ticker)

```
POST /filings
{"entity":"AAPL","period":"FY2024 10-K"}
```

```json
{
  "entity": "Apple Inc.",
  "filing_count": 1,
  "filings": [
    {
      "form": "10-K",
      "filed": "2024-11-01",
      "accepted_at": "2024-11-01T06:01:36-04:00",
      "report_date": "2024-09-28",
      "is_amendment": false,
      "items": [],
      "accession_number": "0000320193-24-000123",
      "url": "https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "Apple Inc.: 1 matching filing on SEC EDGAR (10-K; report period in fiscal year 2024). 10-K filed 2024-11-01 (accepted 2024-11-01 06:01:36 ET), period ending 2024-09-28: https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm.",
  "cik": "0000320193",
  "tickers": [
    "AAPL"
  ],
  "period": "report period in fiscal year 2024",
  "notes": [
    "Matched on the period the report covers. Fiscal year N means the fiscal year ending in calendar year N (this company's year ends 09-25). Say \"filed in\" to match on filing date."
  ],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:43.337Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/0000320193-24-000123-index.htm → MATCH (form, filing date, acceptance time)

### F3. Apple 10-K filed in 2015 (older history file)

```
POST /filings
{"entity":"Apple Inc.","period":"10-K filed in 2015"}
```

```json
{
  "entity": "Apple Inc.",
  "filing_count": 1,
  "filings": [
    {
      "form": "10-K",
      "filed": "2015-10-28",
      "accepted_at": "2015-10-28T16:31:09-04:00",
      "report_date": "2015-09-26",
      "is_amendment": false,
      "items": [],
      "accession_number": "0001193125-15-356351",
      "url": "https://www.sec.gov/Archives/edgar/data/320193/000119312515356351/d17062d10k.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/320193/000119312515356351/d17062d10k.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "Apple Inc.: 1 matching filing on SEC EDGAR (10-K; filed 2015-01-01 to 2015-12-31). 10-K filed 2015-10-28 (accepted 2015-10-28 16:31:09 ET), period ending 2015-09-26: https://www.sec.gov/Archives/edgar/data/320193/000119312515356351/d17062d10k.htm.",
  "cik": "0000320193",
  "tickers": [
    "AAPL"
  ],
  "period": "filed 2015-01-01 to 2015-12-31",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:43.338Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/320193/000119312515356351/0001193125-15-356351-index.htm → MATCH (form, filing date, acceptance time)

### F4. Nvidia 10-Q for fiscal Q2 2026 (year ends in January)

```
POST /filings
{"entity":"Nvidia","period":"Q2 2026","form":"10-Q"}
```

```json
{
  "entity": "NVIDIA CORP",
  "filing_count": 1,
  "filings": [
    {
      "form": "10-Q",
      "filed": "2025-08-27",
      "accepted_at": "2025-08-27T16:52:07-04:00",
      "report_date": "2025-07-27",
      "is_amendment": false,
      "items": [],
      "accession_number": "0001045810-25-000209",
      "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/nvda-20250727.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/nvda-20250727.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "NVIDIA CORP: 1 matching filing on SEC EDGAR (10-Q; report period = fiscal Q2 2026). 10-Q filed 2025-08-27 (accepted 2025-08-27 16:52:07 ET), period ending 2025-07-27: https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/nvda-20250727.htm.",
  "cik": "0001045810",
  "tickers": [
    "NVDA"
  ],
  "period": "report period = fiscal Q2 2026",
  "notes": [
    "Matched on the period the report covers. Fiscal year N means the fiscal year ending in calendar year N (this company's year ends 01-31). Say \"filed in\" to match on filing date."
  ],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:44.683Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/0001045810-25-000209-index.htm → MATCH (form, filing date, acceptance time)

### F5. Berkshire Hathaway, latest 3 10-Ks

```
POST /filings
{"entity":"Berkshire Hathaway","period":"latest 3","form":"10-K"}
```

```json
{
  "entity": "BERKSHIRE HATHAWAY INC",
  "filing_count": 3,
  "filings": [
    {
      "form": "10-K",
      "filed": "2026-03-02",
      "accepted_at": "2026-03-02T06:02:28-05:00",
      "report_date": "2025-12-31",
      "is_amendment": false,
      "items": [],
      "accession_number": "0001193125-26-083899",
      "url": "https://www.sec.gov/Archives/edgar/data/1067983/000119312526083899/brka-20251231.htm",
      "cyber": null
    },
    {
      "form": "10-K",
      "filed": "2025-02-24",
      "accepted_at": "2025-02-24T06:03:00-05:00",
      "report_date": "2024-12-31",
      "is_amendment": false,
      "items": [],
      "accession_number": "0000950170-25-025210",
      "url": "https://www.sec.gov/Archives/edgar/data/1067983/000095017025025210/brka-20241231.htm",
      "cyber": null
    },
    "… 1 more"
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/1067983/000119312526083899/brka-20251231.htm",
    "https://www.sec.gov/Archives/edgar/data/1067983/000095017025025210/brka-20241231.htm",
    "… 1 more"
  ],
  "status": "found",
  "reason": null,
  "summary": "BERKSHIRE HATHAWAY INC: 3 matching filings on SEC EDGAR (10-K; most recent 3). 10-K filed 2026-03-02 (accepted 2026-03-02 06:02:28 ET), period ending 2025-12-31: https://www.sec.gov/Archives/edgar/data/1067983/000119312526083899/brka-20251231.htm | 10-K filed 2025-02-24 (accepted 2025-02-24 06:03:00 ET), period ending 2024-12-31: https://www.sec.gov/Archives/edgar/data/1067983/000095017025025210/brka-20241231.htm | 10-K filed 2024-02-26 (accepted 2024-02-26 06:08:31 ET), period ending 2023-12-31: https://www.sec.gov/Archives/edgar/data/1067983/000095017024019719/brka-20231231.htm.",
  "cik": "0001067983",
  "tickers": [
    "BRK-B",
    "BRK-A"
  ],
  "period": "most recent 3",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:44.689Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/1067983/000119312526083899/0001193125-26-083899-index.htm → MATCH (form, filing date, acceptance time)

### F6. Ford 8-Ks in the last 90 days ("Ford" is not ticker FORD)

```
POST /filings
{"entity":"Ford","period":"last 90 days","form":"8-K"}
```

```json
{
  "entity": "FORD MOTOR CO",
  "filing_count": 5,
  "filings": [
    {
      "form": "8-K",
      "filed": "2026-12-15",
      "accepted_at": "2026-12-15T09:58:24-05:00",
      "report_date": "2026-12-15",
      "is_amendment": false,
      "items": [
        {
          "item": "1.01",
          "title": "Entry into a Material Definitive Agreement"
        },
        {
          "item": "2.03",
          "title": "Creation of a Direct Financial Obligation"
        },
        {
          "item": "9.01",
          "title": "Financial Statements and Exhibits"
        }
      ],
      "accession_number": "0000037996-26-000222",
      "url": "https://www.sec.gov/Archives/edgar/data/37996/000003799626000222/f-20261215.htm",
      "cyber": null
    },
    {
      "form": "8-K",
      "filed": "2026-12-01",
      "accepted_at": "2026-12-01T06:02:54-05:00",
      "report_date": "2026-11-30",
      "is_amendment": false,
      "items": [
        {
          "item": "2.05",
          "title": "Costs Associated with Exit or Disposal Activities"
        },
        {
          "item": "9.01",
          "title": "Financial Statements and Exhibits"
        }
      ],
      "accession_number": "0000037996-26-000197",
      "url": "https://www.sec.gov/Archives/edgar/data/37996/000003799626000197/f-20261130.htm",
      "cyber": null
    },
    "… 3 more"
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/37996/000003799626000222/f-20261215.htm",
    "https://www.sec.gov/Archives/edgar/data/37996/000003799626000197/f-20261130.htm",
    "… 3 more"
  ],
  "status": "found",
  "reason": null,
  "summary": "FORD MOTOR CO: 5 matching filings on SEC EDGAR (8-K; filed in the last 90 days). 8-K filed 2026-12-15 (accepted 2026-12-15 09:58:24 ET), event date 2026-12-15, items 1.01, 2.03, 9.01: https://www.sec.gov/Archives/edgar/data/37996/000003799626000222/f-20261215.htm | 8-K filed 2026-12-01 (accepted 2026-12-01 06:02:54 ET), event date 2026-11-30, items 2.05, 9.01: https://www.sec.gov/Archives/edgar/data/37996/000003799626000197/f-20261130.htm | 8-K filed 2026-11-17 (accepted 2026-11-17 09:17:48 ET), event date 2026-11-17, items 5.02, 7.01, 9.01: https://www.sec.gov/Archives/edgar/data/37996/000003799626000193/f-20261117.htm | 8-K filed 2026-10-28 (accepted 2026-10-28 16:07:18 ET), event date 2026-10-28, items 2.02, 9.01: https://www.sec.gov/Archives/edgar/data/37996/000003799626000190/f-20261028.htm | 8-K filed 2026-10-02 (accepted 2026-10-02 09:16:49 ET), event date 2026-10-02, items 7.01, 8.01, 9.01: https://www.sec.gov/Archives/edgar/data/37996/000003799626000184/f-20261002.htm.",
  "cik": "0000037996",
  "tickers": [
    "F",
    "F-PB",
    "F-PC",
    "F-PD"
  ],
  "period": "filed in the last 90 days",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:44.748Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/37996/000003799626000222/0000037996-26-000222-index.htm → MATCH (form, filing date, acceptance time, items)

### F7. Boeing 8-Ks in November 2026, sent as a question

```
POST /filings
{"entity":"What 8-Ks did Boeing file in November 2026?"}
```

```json
{
  "entity": "BOEING CO",
  "filing_count": 0,
  "filings": [],
  "urls": [],
  "status": "none_found",
  "reason": "BOEING CO has no 8-K filing on SEC EDGAR for this period (filed 2026-11-01 to 2026-11-30).",
  "summary": "BOEING CO has no 8-K filing on SEC EDGAR for this period (filed 2026-11-01 to 2026-11-30).",
  "cik": "0000012927",
  "tickers": [
    "BA",
    "BA-PA"
  ],
  "period": "filed 2026-11-01 to 2026-11-30",
  "notes": [
    "Most recent matching filing outside the period: 8-K filed 2026-10-27."
  ],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:44.883Z"
}
```

### F8. Microsoft proxy statement, latest

```
POST /filings
{"entity":"Microsoft","period":"latest proxy statement"}
```

```json
{
  "entity": "MICROSOFT CORP",
  "filing_count": 1,
  "filings": [
    {
      "form": "DEF 14A",
      "filed": "2026-10-21",
      "accepted_at": "2026-10-21T16:15:40-04:00",
      "report_date": "2026-12-08",
      "is_amendment": false,
      "items": [],
      "accession_number": "0001193125-26-427849",
      "url": "https://www.sec.gov/Archives/edgar/data/789019/000119312526427849/d61756ddef14a.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/789019/000119312526427849/d61756ddef14a.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "MICROSOFT CORP: 1 matching filing on SEC EDGAR (DEF 14A; most recent). DEF 14A filed 2026-10-21 (accepted 2026-10-21 16:15:40 ET), period ending 2026-12-08: https://www.sec.gov/Archives/edgar/data/789019/000119312526427849/d61756ddef14a.htm.",
  "cik": "0000789019",
  "tickers": [
    "MSFT"
  ],
  "period": "most recent",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:44.924Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/789019/000119312526427849/0001193125-26-427849-index.htm → MATCH (form, filing date, acceptance time)

### F9. Toyota 10-K 2025: foreign issuer, none, says it files 20-F

```
POST /filings
{"entity":"Toyota","period":"2025","form":"10-K"}
```

```json
{
  "entity": "TOYOTA MOTOR CORP/",
  "filing_count": 0,
  "filings": [],
  "urls": [],
  "status": "none_found",
  "reason": "TOYOTA MOTOR CORP/ has no 10-K filing on SEC EDGAR for this period (report period in fiscal year 2025).",
  "summary": "TOYOTA MOTOR CORP/ has no 10-K filing on SEC EDGAR for this period (report period in fiscal year 2025).",
  "cik": "0001094517",
  "tickers": [
    "TM",
    "TOYOF"
  ],
  "period": "report period in fiscal year 2025",
  "notes": [
    "Other SEC filers with a similar name: Toyota Tsusho Corporation/ADR",
    "Matched on the period the report covers. Fiscal year N means the fiscal year ending in calendar year N (this company's year ends 03-31). Say \"filed in\" to match on filing date.",
    "This company is a foreign issuer that files 20-F / 40-F and 6-K instead."
  ],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:45.123Z"
}
```

### F10. Change Healthcare 10-K 2021 (no longer listed: found by EDGAR search)

```
POST /filings
{"entity":"Change Healthcare","period":"2021","form":"10-K"}
```

```json
{
  "entity": "Change Healthcare Inc.",
  "filing_count": 2,
  "filings": [
    {
      "form": "10-K/A",
      "filed": "2021-07-29",
      "accepted_at": "2021-07-29T16:00:57-04:00",
      "report_date": "2021-03-31",
      "is_amendment": true,
      "items": [],
      "accession_number": "0001193125-21-229164",
      "url": "https://www.sec.gov/Archives/edgar/data/1756497/000119312521229164/d152297d10ka.htm",
      "cyber": null
    },
    {
      "form": "10-K",
      "filed": "2021-05-27",
      "accepted_at": "2021-05-27T16:27:24-04:00",
      "report_date": "2021-03-31",
      "is_amendment": false,
      "items": [],
      "accession_number": "0001193125-21-175345",
      "url": "https://www.sec.gov/Archives/edgar/data/1756497/000119312521175345/d156422d10k.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/1756497/000119312521229164/d152297d10ka.htm",
    "https://www.sec.gov/Archives/edgar/data/1756497/000119312521175345/d156422d10k.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "Change Healthcare Inc.: 2 matching filings on SEC EDGAR (10-K; report period in fiscal year 2021), including 1 amendment. 10-K/A filed 2021-07-29 (accepted 2021-07-29 16:00:57 ET), period ending 2021-03-31: https://www.sec.gov/Archives/edgar/data/1756497/000119312521229164/d152297d10ka.htm | 10-K filed 2021-05-27 (accepted 2021-05-27 16:27:24 ET), period ending 2021-03-31: https://www.sec.gov/Archives/edgar/data/1756497/000119312521175345/d156422d10k.htm.",
  "cik": "0001756497",
  "tickers": [],
  "period": "report period in fiscal year 2021",
  "notes": [
    "Other SEC filers with a similar name: Change Healthcare Corp",
    "Matched on the period the report covers. Fiscal year N means the fiscal year ending in calendar year N (this company's year ends 03-31). Say \"filed in\" to match on filing date."
  ],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:45.426Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/1756497/000119312521229164/0001193125-21-229164-index.htm → MATCH (form, filing date, acceptance time)

### F11. By CIK: latest 8-K of CIK 1318605

```
POST /filings
{"entity":"1318605","period":"latest 8-K"}
```

```json
{
  "entity": "Tesla, Inc.",
  "filing_count": 1,
  "filings": [
    {
      "form": "8-K",
      "filed": "2026-12-07",
      "accepted_at": "2026-12-07T06:45:20-05:00",
      "report_date": "2026-12-07",
      "is_amendment": false,
      "items": [
        {
          "item": "8.01",
          "title": "Other Events"
        }
      ],
      "accession_number": "0001628280-26-077532",
      "url": "https://www.sec.gov/Archives/edgar/data/1318605/000162828026077532/tsla-20261207.htm",
      "cyber": null
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/1318605/000162828026077532/tsla-20261207.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "Tesla, Inc.: 1 matching filing on SEC EDGAR (8-K; most recent). 8-K filed 2026-12-07 (accepted 2026-12-07 06:45:20 ET), event date 2026-12-07, items 8.01: https://www.sec.gov/Archives/edgar/data/1318605/000162828026077532/tsla-20261207.htm.",
  "cik": "0001318605",
  "tickers": [
    "TSLA"
  ],
  "period": "most recent",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:45.501Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/1318605/000162828026077532/0001628280-26-077532-index.htm → MATCH (form, filing date, acceptance time, items)

### C1. Cyber: Microsoft Item 1.05 filings in 2024 (8-K and 8-K/A)

```
POST /filings
{"entity":"Microsoft","period":"2024","form":"cyber"}
```

```json
{
  "entity": "MICROSOFT CORP",
  "filing_count": 2,
  "filings": [
    {
      "form": "8-K/A",
      "filed": "2024-03-08",
      "accepted_at": "2024-03-08T08:58:04-05:00",
      "report_date": "2024-01-17",
      "is_amendment": true,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        },
        {
          "item": "7.01",
          "title": "Regulation FD Disclosure"
        },
        {
          "item": "9.01",
          "title": "Financial Statements and Exhibits"
        }
      ],
      "accession_number": "0001193125-24-062997",
      "url": "https://www.sec.gov/Archives/edgar/data/789019/000119312524062997/d808756d8ka.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "7372",
        "sic_description": "Services-Prepackaged Software",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    },
    {
      "form": "8-K",
      "filed": "2024-01-19",
      "accepted_at": "2024-01-19T16:39:35-05:00",
      "report_date": "2024-01-17",
      "is_amendment": false,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        },
        {
          "item": "7.01",
          "title": "Regulation FD Disclosure"
        },
        {
          "item": "9.01",
          "title": "Financial Statements and Exhibits"
        }
      ],
      "accession_number": "0001193125-24-011295",
      "url": "https://www.sec.gov/Archives/edgar/data/789019/000119312524011295/d708866d8k.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "7372",
        "sic_description": "Services-Prepackaged Software",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/789019/000119312524062997/d808756d8ka.htm",
    "https://www.sec.gov/Archives/edgar/data/789019/000119312524011295/d708866d8k.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "MICROSOFT CORP: 2 matching filings on SEC EDGAR (Item 1.05 cyber 8-K; filed 2024-01-01 to 2024-12-31), including 1 amendment. 8-K/A filed 2024-03-08 (accepted 2024-03-08 08:58:04 ET), event date 2024-01-17, items 1.05, 7.01, 9.01: https://www.sec.gov/Archives/edgar/data/789019/000119312524062997/d808756d8ka.htm | 8-K filed 2024-01-19 (accepted 2024-01-19 16:39:35 ET), event date 2024-01-17, items 1.05, 7.01, 9.01: https://www.sec.gov/Archives/edgar/data/789019/000119312524011295/d708866d8k.htm.",
  "cik": "0000789019",
  "tickers": [
    "MSFT"
  ],
  "period": "filed 2024-01-01 to 2024-12-31",
  "possible_cyber_count": 0,
  "possible_cyber_filings": [],
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:45.890Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/789019/000119312524062997/0001193125-24-062997-index.htm → MATCH (form, filing date, acceptance time, items)

### C2. Cyber: UnitedHealth, February 2024 (Change Healthcare attack)

```
POST /filings
{"entity":"UnitedHealth","period":"cyber incident February 2024"}
```

```json
{
  "entity": "UNITEDHEALTH GROUP INC",
  "filing_count": 1,
  "filings": [
    {
      "form": "8-K",
      "filed": "2024-02-22",
      "accepted_at": "2024-02-22T16:08:47-05:00",
      "report_date": "2024-02-21",
      "is_amendment": false,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        }
      ],
      "accession_number": "0000731766-24-000045",
      "url": "https://www.sec.gov/Archives/edgar/data/731766/000073176624000045/unh-20240221.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "6324",
        "sic_description": "Hospital & Medical Service Plans",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/731766/000073176624000045/unh-20240221.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "UNITEDHEALTH GROUP INC: 1 matching filing on SEC EDGAR (Item 1.05 cyber 8-K; filed 2024-02-01 to 2024-02-29). 8-K filed 2024-02-22 (accepted 2024-02-22 16:08:47 ET), event date 2024-02-21, items 1.05: https://www.sec.gov/Archives/edgar/data/731766/000073176624000045/unh-20240221.htm.",
  "cik": "0000731766",
  "tickers": [
    "UNH"
  ],
  "period": "filed 2024-02-01 to 2024-02-29",
  "possible_cyber_count": 0,
  "possible_cyber_filings": [],
  "notes": [
    "Other SEC filers with a similar name: United Health Products, Inc."
  ],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:46.471Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/731766/000073176624000045/0000731766-24-000045-index.htm → MATCH (form, filing date, acceptance time, items)

### C3. Cyber: Coinbase Item 1.05

```
POST /filings
{"entity":"COIN","period":"Item 1.05"}
```

```json
{
  "entity": "Coinbase Global, Inc.",
  "filing_count": 1,
  "filings": [
    {
      "form": "8-K",
      "filed": "2025-05-15",
      "accepted_at": "2025-05-15T06:52:12-04:00",
      "report_date": "2025-05-14",
      "is_amendment": false,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        },
        {
          "item": "9.01",
          "title": "Financial Statements and Exhibits"
        }
      ],
      "accession_number": "0001679788-25-000094",
      "url": "https://www.sec.gov/Archives/edgar/data/1679788/000167978825000094/coin-20250514.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "6199",
        "sic_description": "Finance Services",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/1679788/000167978825000094/coin-20250514.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "Coinbase Global, Inc.: 1 matching filing on SEC EDGAR (8-K Item 1.05; filed since 2023-12-18, when Item 1.05 took effect). 8-K filed 2025-05-15 (accepted 2025-05-15 06:52:12 ET), event date 2025-05-14, items 1.05, 9.01: https://www.sec.gov/Archives/edgar/data/1679788/000167978825000094/coin-20250514.htm.",
  "cik": "0001679788",
  "tickers": [
    "COIN"
  ],
  "period": "filed since 2023-12-18, when Item 1.05 took effect",
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:47.026Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/1679788/000167978825000094/0001679788-25-000094-index.htm → MATCH (form, filing date, acceptance time, items)

### C4. Cyber: Nucor 2025 (8-K and 8-K/A)

```
POST /filings
{"entity":"Nucor","period":"2025 cybersecurity 8-K"}
```

```json
{
  "entity": "NUCOR CORP",
  "filing_count": 2,
  "filings": [
    {
      "form": "8-K/A",
      "filed": "2025-06-20",
      "accepted_at": "2025-06-20T06:06:02-04:00",
      "report_date": "2025-05-13",
      "is_amendment": true,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        }
      ],
      "accession_number": "0001193125-25-143135",
      "url": "https://www.sec.gov/Archives/edgar/data/73309/000119312525143135/d926586d8ka.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "3312",
        "sic_description": "Steel Works, Blast Furnaces & Rolling Mills (Coke Ovens)",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    },
    {
      "form": "8-K",
      "filed": "2025-05-14",
      "accepted_at": "2025-05-14T06:05:37-04:00",
      "report_date": "2025-05-13",
      "is_amendment": false,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        }
      ],
      "accession_number": "0001193125-25-119311",
      "url": "https://www.sec.gov/Archives/edgar/data/73309/000119312525119311/d795264d8k.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "3312",
        "sic_description": "Steel Works, Blast Furnaces & Rolling Mills (Coke Ovens)",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/73309/000119312525143135/d926586d8ka.htm",
    "https://www.sec.gov/Archives/edgar/data/73309/000119312525119311/d795264d8k.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "NUCOR CORP: 2 matching filings on SEC EDGAR (Item 1.05 cyber 8-K; filed 2025-01-01 to 2025-12-31), including 1 amendment. 8-K/A filed 2025-06-20 (accepted 2025-06-20 06:06:02 ET), event date 2025-05-13, items 1.05: https://www.sec.gov/Archives/edgar/data/73309/000119312525143135/d926586d8ka.htm | 8-K filed 2025-05-14 (accepted 2025-05-14 06:05:37 ET), event date 2025-05-13, items 1.05: https://www.sec.gov/Archives/edgar/data/73309/000119312525119311/d795264d8k.htm.",
  "cik": "0000073309",
  "tickers": [
    "NUE"
  ],
  "period": "filed 2025-01-01 to 2025-12-31",
  "possible_cyber_count": 0,
  "possible_cyber_filings": [],
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:49.666Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/73309/000119312525143135/0001193125-25-143135-index.htm → MATCH (form, filing date, acceptance time, items)

### C5. Cyber: Halliburton 2024, Item 1.05 plus an earlier Item 8.01 kept separate

```
POST /filings
{"entity":"Halliburton","period":"2024","form":"cyber"}
```

```json
{
  "entity": "HALLIBURTON CO",
  "filing_count": 1,
  "filings": [
    {
      "form": "8-K",
      "filed": "2024-09-03",
      "accepted_at": "2024-09-03T06:01:25-04:00",
      "report_date": "2024-08-30",
      "is_amendment": false,
      "items": [
        {
          "item": "1.05",
          "title": "Material Cybersecurity Incidents"
        }
      ],
      "accession_number": "0000045012-24-000052",
      "url": "https://www.sec.gov/Archives/edgar/data/45012/000004501224000052/hal-20240830.htm",
      "cyber": {
        "category": "item_1_05",
        "confirmed": true,
        "label": "Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)",
        "matched_text": null
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "1389",
        "sic_description": "Oil & Gas Field Services, NEC",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "urls": [
    "https://www.sec.gov/Archives/edgar/data/45012/000004501224000052/hal-20240830.htm"
  ],
  "status": "found",
  "reason": null,
  "summary": "HALLIBURTON CO: 1 matching filing on SEC EDGAR (Item 1.05 cyber 8-K; filed 2024-01-01 to 2024-12-31). 8-K filed 2024-09-03 (accepted 2024-09-03 06:01:25 ET), event date 2024-08-30, items 1.05: https://www.sec.gov/Archives/edgar/data/45012/000004501224000052/hal-20240830.htm. Also 1 possible cyber disclosure under Item 8.01 (unconfirmed keyword match).",
  "cik": "0000045012",
  "tickers": [
    "HAL"
  ],
  "period": "filed 2024-01-01 to 2024-12-31",
  "possible_cyber_count": 1,
  "possible_cyber_filings": [
    {
      "form": "8-K",
      "filed": "2024-08-23",
      "accepted_at": "2024-08-22T18:57:32-04:00",
      "report_date": "2024-08-21",
      "is_amendment": false,
      "items": [
        {
          "item": "8.01",
          "title": "Other Events"
        }
      ],
      "accession_number": "0000045012-24-000049",
      "url": "https://www.sec.gov/Archives/edgar/data/45012/000004501224000049/hal-20240821.htm",
      "cyber": {
        "category": "possible_item_8_01",
        "confirmed": false,
        "label": "Possible cyber disclosure under Item 8.01: unconfirmed keyword match",
        "matched_text": "On August 21, 2024, Halliburton Company (the “Company”) became aware that an unauthorized third party gained access to certain of its systems."
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "1389",
        "sic_description": "Oil & Gas Field Services, NEC",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:50.572Z"
}
```

Index page: https://www.sec.gov/Archives/edgar/data/45012/000004501224000052/0000045012-24-000052-index.htm → MATCH (form, filing date, acceptance time, items)

### C6. Cyber: Masimo 2025, only a possible Item 8.01 disclosure

```
POST /filings
{"entity":"Masimo","period":"2025","form":"cyber"}
```

```json
{
  "entity": "MASIMO CORP",
  "filing_count": 0,
  "filings": [],
  "urls": [],
  "status": "none_found",
  "reason": "MASIMO CORP has no Item 1.05 cyber 8-K filing on SEC EDGAR for this period (filed 2025-01-01 to 2025-12-31).",
  "summary": "MASIMO CORP has no Item 1.05 cyber 8-K filing on SEC EDGAR for this period (filed 2025-01-01 to 2025-12-31). Also 1 possible cyber disclosure under Item 8.01 (unconfirmed keyword match).",
  "cik": "0000937556",
  "tickers": [],
  "period": "filed 2025-01-01 to 2025-12-31",
  "possible_cyber_count": 1,
  "possible_cyber_filings": [
    {
      "form": "8-K",
      "filed": "2025-05-06",
      "accepted_at": "2025-05-06T16:10:12-04:00",
      "report_date": "2025-05-06",
      "is_amendment": false,
      "items": [
        {
          "item": "8.01",
          "title": "Other Events"
        }
      ],
      "accession_number": "0001104659-25-045035",
      "url": "https://www.sec.gov/Archives/edgar/data/937556/000110465925045035/tm2514064d1_8k.htm",
      "cyber": {
        "category": "possible_item_8_01",
        "confirmed": false,
        "label": "Possible cyber disclosure under Item 8.01: unconfirmed keyword match",
        "matched_text": "On April 27, 2025, Masimo Corporation (the “Company” or “we”) identified unauthorized activity on the Company's on-premise network."
      },
      "impact": {
        "label": "price move after filing",
        "status": "unavailable",
        "reason": "No share price source with terms that allow this use is configured, so price moves are not available.",
        "trading_days": [
          1,
          5,
          20
        ],
        "price_change_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "price_change_minus_sp500_pct": {
          "day_1": null,
          "day_5": null,
          "day_20": null
        },
        "sic": "3845",
        "sic_description": "Electromedical & Electrotherapeutic Apparatus",
        "peers": null,
        "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
        "note": "Describes timing only. Other news and market moves in the same days are not separated out."
      }
    }
  ],
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:50.934Z"
}
```

### C7. Cyber: Tesla has none

```
POST /filings
{"entity":"Tesla","period":"any cyber incident filings"}
```

```json
{
  "entity": "Tesla, Inc.",
  "filing_count": 0,
  "filings": [],
  "urls": [],
  "status": "none_found",
  "reason": "Tesla, Inc. has no Item 1.05 cyber 8-K filing on SEC EDGAR for this period (filed since 2023-12-18, when Item 1.05 took effect).",
  "summary": "Tesla, Inc. has no Item 1.05 cyber 8-K filing on SEC EDGAR for this period (filed since 2023-12-18, when Item 1.05 took effect).",
  "cik": "0001318605",
  "tickers": [
    "TSLA"
  ],
  "period": "filed since 2023-12-18, when Item 1.05 took effect",
  "possible_cyber_count": 0,
  "possible_cyber_filings": [],
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:53.360Z"
}
```

### U1. Unknown company

```
POST /filings
{"entity":"Zorblatt Quantum Widgets Inc","period":"2024"}
```

```json
{
  "entity": null,
  "filing_count": null,
  "filings": null,
  "urls": null,
  "status": "company_not_found",
  "reason": "No SEC filer found for \"Zorblatt Quantum Widgets Inc\". It may be private, foreign or misspelled.",
  "summary": "No SEC filer found for \"Zorblatt Quantum Widgets Inc\". It may be private, foreign or misspelled.",
  "cik": null,
  "tickers": null,
  "period": null,
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:53.479Z"
}
```

### U2. Unknown company inside a question (must not match another "Quantum")

```
POST /filings
{"entity":"Did Zorblatt Quantum Widgets file an 8-K?"}
```

```json
{
  "entity": null,
  "filing_count": null,
  "filings": null,
  "urls": null,
  "status": "company_not_found",
  "reason": "No SEC filer found for \"Did Zorblatt Quantum Widgets file an 8-K?\". It may be private, foreign or misspelled.",
  "summary": "No SEC filer found for \"Did Zorblatt Quantum Widgets file an 8-K?\". It may be private, foreign or misspelled.",
  "cik": null,
  "tickers": null,
  "period": null,
  "notes": [],
  "source": "SEC EDGAR (sec.gov)",
  "as_of": "2026-12-23T14:09:54.732Z"
}
```

### E1. Failure: entity missing

```
POST /filings
{"period":"2024"}
```

```json
{
  "error": "missing_field",
  "message": "\"entity\" is required."
}
```

### E2. Failure: body is not valid JSON

```
POST /filings
{oops
```

```json
{
  "error": "invalid_request",
  "message": "Send a small JSON body, e.g. {\"entity\":\"Tesla\",\"period\":\"latest 10-Q\"}."
}
```
