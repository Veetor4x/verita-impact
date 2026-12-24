# One question, two answers: 2026-12-24 (UTC)

The same question put to verita-impact and to the miner that answered it through Telegraph, both checked against SEC data.

**verita-impact was called directly at its own URL, not through Telegraph.** It was not routed, paid for or given a receipt by the network. The other answer came through a paid Telegraph MCP ask, recorded in [MCP_PROOF.md](MCP_PROOF.md).

**This covers one question, asked once of each.** It says nothing about how either miner does on other questions.

## Question

```json
{"entity":"Stryker Corporation","period":"8-K filings, last 12 months"}
```

Both got these fields. The Telegraph ask also carried the question in plain words; what the network passed on to the miner was not returned.

## Side by side

| | verita-impact | `bc-s2p2-sec-edgar` (id 6623) |
|---|---|---|
| How it was called | Direct `POST https://verita-impact.vercel.app/filings` | Telegraph MCP, `telegraph_ask` |
| Sent (UTC, approximate) | 08:10:53 | 08:06:24 |
| Result | HTTP 200 | Answer returned, account status `ok` |
| Time | 4.42 s, measured by curl | About 5 s, from clock readings around the call, including network routing |
| Cost | None (direct call) | $0.01 |
| `entity` | STRYKER CORP | Stryker Corporation |
| `filing_count` | 13 | 1691 (described by the miner as full-text search matches) |
| Filings listed | 13 | 5 |
| Listed filings that are Stryker's | 13 of 13 | 4 of 5 (one is Synergetics USA) |
| Listed filings from the last 12 months | 13 of 13 | 0 of 5 (dated 2012 to 2019) |
| Item 1.05 8-K/A filed 2026-04-09 | Listed, flagged as a confirmed cyber filing | Not listed |
| Item 8.01 8-K filed 2026-03-11, first report of the incident | Listed, flagged as possible (unconfirmed) | Not listed |

## What SEC data shows

Source: the SEC submissions API (`data.sec.gov`) for CIK 0000310764, read on 2026-12-24. It lists 13 Stryker 8-K or 8-K/A filings between 2025-12-24 and 2026-12-24. verita-impact returned those 13, with none missing and none extra.

Filing date, form, items, event date, acceptance time and link were compared for each one:

| Filed | Form | Items | Accession number | verita-impact cyber flag | Against SEC |
|---|---|---|---|---|---|
| 2026-11-09 | 8-K | 5.02, 7.01, 9.01 | 0001193125-26-453635 | none | Match |
| 2026-10-29 | 8-K | 2.02, 9.01 | 0000310764-26-000059 | none | Match |
| 2026-10-06 | 8-K | 5.02, 7.01, 9.01 | 0001193125-26-414956 | none | Match |
| 2026-07-30 | 8-K | 2.02, 9.01 | 0000310764-26-000048 | none | Match |
| 2026-06-26 | 8-K | 8.01, 9.01 | 0000310764-26-000041 | none | Match |
| 2026-05-20 | 8-K | 5.02, 9.01 | 0001193125-26-232643 | none | Match |
| 2026-05-08 | 8-K | 5.07 | 0000310764-26-000029 | none | Match |
| 2026-04-30 | 8-K | 2.02, 9.01 | 0000310764-26-000025 | none | Match |
| 2026-04-09 | 8-K/A | 1.05, 7.01 | 0001193125-26-149607 | Confirmed, Item 1.05 | Match |
| 2026-03-23 | 8-K | 7.01, 9.01 | 0001193125-26-118634 | none | Match |
| 2026-03-12 | 8-K | 7.01 | 0001193125-26-104431 | none | Match |
| 2026-03-11 | 8-K | 8.01 | 0001193125-26-102460 | Possible, Item 8.01 (unconfirmed) | Match |
| 2026-01-29 | 8-K | 2.02, 9.01 | 0000310764-26-000006 | none | Match |

"Match" for a link means it equals the address built from SEC's accession number and document name. The `www.sec.gov` pages themselves were not opened, because that site had refused automated requests from this environment (HTTP 403).

The five filings from the other miner are real SEC filings with correct dates, but none falls in the period asked for. Details are in [MCP_PROOF.md](MCP_PROOF.md#sec-check).

## Filings about the same incident

SEC full-text search finds "cybersecurity incident" in four Stryker 8-K main documents in this period. verita-impact returned all four but flagged only two:

| Filed | Item | Flag |
|---|---|---|
| 2026-03-11 | 8.01 | Possible (unconfirmed) |
| 2026-03-12 | 7.01 | None |
| 2026-03-23 | 7.01, 9.01 | None |
| 2026-04-09 (8-K/A) | 1.05, 7.01 | Confirmed |

**Known limit:** verita-impact checks only Items 1.05 and 8.01 for cyber filings, as its README and `miner.yaml` say. `"cyber": null` on an Item 7.01 filing therefore does not mean the filing has no cyber content. This was left as is, because flagging Item 7.01 would go beyond the description in the registered `miner.yaml`.

The same phrase also appears in the earnings exhibits filed on 2026-04-30, 2026-07-30 and 2026-10-29. Exhibits are not checked either.

The two `impact` blocks in the response have no prices (no price source is configured) and no peers (the SEC list was still loading). Both are stated in the response.

## Full verita-impact response

<details>
<summary>HTTP 200, 9343 bytes, <code>as_of</code> 2026-12-24T08:10:53.883Z</summary>

```json
{
 "entity": "STRYKER CORP",
 "filing_count": 13,
 "filings": [
  {
   "form": "8-K",
   "filed": "2026-11-09",
   "accepted_at": "2026-11-09T16:16:37-05:00",
   "report_date": "2026-11-03",
   "is_amendment": false,
   "items": [
    {
     "item": "5.02",
     "title": "Departure or Election of Directors or Certain Officers"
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
   "accession_number": "0001193125-26-453635",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526453635/d101928d8k.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-10-29",
   "accepted_at": "2026-10-29T16:11:16-04:00",
   "report_date": "2026-10-29",
   "is_amendment": false,
   "items": [
    {
     "item": "2.02",
     "title": "Results of Operations and Financial Condition"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0000310764-26-000059",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000031076426000059/syk-20261029.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-10-06",
   "accepted_at": "2026-10-06T08:08:46-04:00",
   "report_date": "2026-10-06",
   "is_amendment": false,
   "items": [
    {
     "item": "5.02",
     "title": "Departure or Election of Directors or Certain Officers"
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
   "accession_number": "0001193125-26-414956",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526414956/d84795d8k.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-07-30",
   "accepted_at": "2026-07-30T16:09:48-04:00",
   "report_date": "2026-07-30",
   "is_amendment": false,
   "items": [
    {
     "item": "2.02",
     "title": "Results of Operations and Financial Condition"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0000310764-26-000048",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000031076426000048/syk-20260730.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-06-26",
   "accepted_at": "2026-06-26T15:45:42-04:00",
   "report_date": "2026-06-26",
   "is_amendment": false,
   "items": [
    {
     "item": "8.01",
     "title": "Other Events"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0000310764-26-000041",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000031076426000041/syk-20260626.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-05-20",
   "accepted_at": "2026-05-20T16:21:47-04:00",
   "report_date": "2026-05-15",
   "is_amendment": false,
   "items": [
    {
     "item": "5.02",
     "title": "Departure or Election of Directors or Certain Officers"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0001193125-26-232643",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526232643/d51680d8k.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-05-08",
   "accepted_at": "2026-05-08T13:02:58-04:00",
   "report_date": "2026-05-06",
   "is_amendment": false,
   "items": [
    {
     "item": "5.07",
     "title": "Submission of Matters to a Vote of Security Holders"
    }
   ],
   "accession_number": "0000310764-26-000029",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000031076426000029/syk-20260506.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-04-30",
   "accepted_at": "2026-04-30T16:07:43-04:00",
   "report_date": "2026-04-30",
   "is_amendment": false,
   "items": [
    {
     "item": "2.02",
     "title": "Results of Operations and Financial Condition"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0000310764-26-000025",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000031076426000025/syk-20260430.htm",
   "cyber": null
  },
  {
   "form": "8-K/A",
   "filed": "2026-04-09",
   "accepted_at": "2026-04-09T16:05:32-04:00",
   "report_date": "2026-03-11",
   "is_amendment": true,
   "items": [
    {
     "item": "1.05",
     "title": "Material Cybersecurity Incidents"
    },
    {
     "item": "7.01",
     "title": "Regulation FD Disclosure"
    }
   ],
   "accession_number": "0001193125-26-149607",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526149607/d112875d8ka.htm",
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
    "sic": "3841",
    "sic_description": "Surgical & Medical Instruments & Apparatus",
    "peers": null,
    "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
    "note": "Describes timing only. Other news and market moves in the same days are not separated out."
   }
  },
  {
   "form": "8-K",
   "filed": "2026-03-23",
   "accepted_at": "2026-03-23T08:30:10-04:00",
   "report_date": "2026-03-23",
   "is_amendment": false,
   "items": [
    {
     "item": "7.01",
     "title": "Regulation FD Disclosure"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0001193125-26-118634",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526118634/d94012d8k.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-03-12",
   "accepted_at": "2026-03-12T17:09:00-04:00",
   "report_date": "2026-03-12",
   "is_amendment": false,
   "items": [
    {
     "item": "7.01",
     "title": "Regulation FD Disclosure"
    }
   ],
   "accession_number": "0001193125-26-104431",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526104431/d101097d8k.htm",
   "cyber": null
  },
  {
   "form": "8-K",
   "filed": "2026-03-11",
   "accepted_at": "2026-03-11T17:24:57-04:00",
   "report_date": "2026-03-11",
   "is_amendment": false,
   "items": [
    {
     "item": "8.01",
     "title": "Other Events"
    }
   ],
   "accession_number": "0001193125-26-102460",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000119312526102460/d76279d8k.htm",
   "cyber": {
    "category": "possible_item_8_01",
    "confirmed": false,
    "label": "Possible cyber disclosure under Item 8.01: unconfirmed keyword match",
    "matched_text": "On March 11, 2026, Stryker Corporation (“we” or the “Company”) identified a cybersecurity incident affecting certain information technology systems of the Company that has resulted in a global disruption to the Company's Microsoft environment."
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
    "sic": "3841",
    "sic_description": "Surgical & Medical Instruments & Apparatus",
    "peers": null,
    "peers_reason": "The SEC list for this SIC code is still loading. Ask again in a few seconds.",
    "note": "Describes timing only. Other news and market moves in the same days are not separated out."
   }
  },
  {
   "form": "8-K",
   "filed": "2026-01-29",
   "accepted_at": "2026-01-29T16:11:00-05:00",
   "report_date": "2026-01-29",
   "is_amendment": false,
   "items": [
    {
     "item": "2.02",
     "title": "Results of Operations and Financial Condition"
    },
    {
     "item": "9.01",
     "title": "Financial Statements and Exhibits"
    }
   ],
   "accession_number": "0000310764-26-000006",
   "url": "https://www.sec.gov/Archives/edgar/data/310764/000031076426000006/syk-20260129.htm",
   "cyber": null
  }
 ],
 "urls": [
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526453635/d101928d8k.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000031076426000059/syk-20261029.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526414956/d84795d8k.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000031076426000048/syk-20260730.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000031076426000041/syk-20260626.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526232643/d51680d8k.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000031076426000029/syk-20260506.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000031076426000025/syk-20260430.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526149607/d112875d8ka.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526118634/d94012d8k.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526104431/d101097d8k.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000119312526102460/d76279d8k.htm",
  "https://www.sec.gov/Archives/edgar/data/310764/000031076426000006/syk-20260129.htm"
 ],
 "status": "found",
 "reason": null,
 "summary": "STRYKER CORP: 13 matching filings on SEC EDGAR (8-K; filed in the last 12 months), including 1 amendment. 8-K filed 2026-11-09 (accepted 2026-11-09 16:16:37 ET), event date 2026-11-03, items 5.02, 7.01, 9.01: https://www.sec.gov/Archives/edgar/data/310764/000119312526453635/d101928d8k.htm | 8-K filed 2026-10-29 (accepted 2026-10-29 16:11:16 ET), event date 2026-10-29, items 2.02, 9.01: https://www.sec.gov/Archives/edgar/data/310764/000031076426000059/syk-20261029.htm | 8-K filed 2026-10-06 (accepted 2026-10-06 08:08:46 ET), event date 2026-10-06, items 5.02, 7.01, 9.01: https://www.sec.gov/Archives/edgar/data/310764/000119312526414956/d84795d8k.htm | 8-K filed 2026-07-30 (accepted 2026-07-30 16:09:48 ET), event date 2026-07-30, items 2.02, 9.01: https://www.sec.gov/Archives/edgar/data/310764/000031076426000048/syk-20260730.htm | 8-K filed 2026-06-26 (accepted 2026-06-26 15:45:42 ET), event date 2026-06-26, items 8.01, 9.01: https://www.sec.gov/Archives/edgar/data/310764/000031076426000041/syk-20260626.htm | and 8 more.",
 "cik": "0000310764",
 "tickers": [
  "SYK"
 ],
 "period": "filed in the last 12 months",
 "notes": [],
 "source": "SEC EDGAR (sec.gov)",
 "as_of": "2026-12-24T08:10:53.883Z"
}
```

</details>

The other miner's full response is in [MCP_PROOF.md](MCP_PROOF.md#full-result).
