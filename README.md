# DealHound — Real Black Friday 2026 Deals, Checked Today

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zymphoto/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zymphoto/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site for Black Friday / Cyber Monday 2026: 17 real deals
from Amazon, Best Buy, Target and Walmart, every price checked on Nov 28, 2026
against the store or a deals roundup that names it, each with its store link,
sale price, usual price, discount, check time and source — plus an honest
verdict on whether it is really a deal.

## The site

`app/` is plain static files — no build step, no network requests:

- `index.html` — the page shell
- `app.js` — renders the board, search, filters, sort and deal detail pages
- `deals.js` — the 17 deals, with store, category, prices, links, check times,
  sources and verdicts
- `style.css` — the original midnight-sale design (dark, amber, phone-first)

Search by text, filter by category, store and minimum discount, sort by biggest
discount, biggest saving, lowest price or best verdict. Each deal has its own
page at `#/deal/<id>` with the full "is it really a deal?" reasoning.

## How a deal gets on the board

1. Found in a store's own Black Friday sale or a deals roundup that names the
   store (The Shortcut's Black Friday 2026 live list, TradingView / Benzinga,
   FINCHANNEL — all Nov 27, 2026).
2. Price read at the store and compared with the usual price it is sold against.
3. Judged honestly: 🔥 Lowest yet, ✅ Strong deal (30%+ off a real price),
   👍 Solid deal, ⚠️ Modest cut.
4. Every card shows its check time and its source.

## Run it

```sh
node main.ts            # writes the hand-in to /output (or $MAKEFUN_OUTPUT_DIR)
```

To look at the site in a browser, serve `app/` with any static server, e.g.
`python3 -m http.server -d app 8080`, then open http://localhost:8080.

## Entry

- Competition: [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01)
- `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
  to `/output` and writes `dossier.json` with the vendored
  `vendor/makefun-frontend.ts` (the kit's copy, unchanged).
- `screenshots/` holds 4 real renders of the site (desktop board, filtered
  view, deal detail, phone board).
- License: MIT.
