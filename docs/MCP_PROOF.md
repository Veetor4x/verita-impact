# Telegraph MCP run: 2026-12-24 (UTC)

**Outcome: two paid asks were billed ($0.06), but no answer reached the client.** Both calls hit the client's 60-second tool timeout. The account shows both as `ok` on the server.

**Did verita-impact answer? Not shown.** No miner names came back for either ask, so this run is not proof that it did. It was also not listed in the MCP miner directory at the time.

Only values the tools returned are recorded here. Anything missing is marked "not returned".

## Setup

| Item | Value |
|---|---|
| Client | Claude Code 2.1.358 (`claude --version`) |
| MCP package | `@telegraphprotocol/telegraph-protocol-mcp` 2.4.4 (pinned in `.mcp.json`, same version installed) |
| MCP server name | `telegraph` |
| Payment mode | "Anjoman account, through an API key" |
| Network | not returned |
| Client tool timeout | `MCP_TOOL_TIMEOUT=60000` (60 s) |

## Miner lookup

`telegraph_find_miners` with `intent: REGULATORY_FILING_MONITOR_GENERAL`, `limit: 100` returned 38 miners. **verita-impact (registration #7085) was not listed**, by slug or by id.

`telegraph_find_miners` with `search: verita-impact` returned `{"count": 0, "miners": []}`. With `search: verita` it returned one unrelated miner, `veritarach-ai-text-detector` (id 5314).

## Paid asks

Question, sent word for word both times with no `intent` or `params`:

> Which US public companies recently disclosed a material cybersecurity incident in an SEC 8-K Item 1.05 filing? Give the company, filing date and official SEC link.

| | Ask 1 | Ask 2 (the only retry) |
|---|---|---|
| `max_budget_usd` | 0.26 | 0.02 (lowered to try to finish within 60 s) |
| Sent (UTC, approximate) | 07:56:38 | 07:59:40 |
| Result the client received | `MCP server "telegraph" tool "telegraph_ask" timed out after 60s` | `MCP server "telegraph" tool "telegraph_ask" timed out after 60s` |
| Account record, time | 2026-12-24T07:59:04.486Z | 2026-12-24T08:00:43.259Z |
| Account record, status | `ok` | `ok` |
| Account record, cost | $0.04 | $0.02 |
| Answer | not returned | not returned |
| Miners that answered | not returned | not returned |
| Intents used | not returned | not returned |
| Signal hashes | not returned | not returned |
| Receipt | not returned | not returned |

The account records carry no question text. They are matched to the asks by order: the account had 0 asks before this run and 2 after.

## Balance

| `telegraph_account` | Before | After (08:02 UTC) |
|---|---|---|
| `spendable_usd` | 2 | 1.94 |
| `total_usd` | 2 | 2 |
| `not_yet_charged_usd` | 0 | 0.06 |
| `totals.asks` | 0 | 2 |
| `totals.cost_usd` | 0 | 0.06 |

**Total cost: $0.06**, recorded but still "not yet charged" at the last check.

## Errors

- `telegraph_ask` timed out after 60 s, twice. The first ask's account record is stamped about 2 min 26 s after it was sent.
- The MCP server offers no tool for fetching the answer to an earlier ask, so neither answer could be recovered in this session.
