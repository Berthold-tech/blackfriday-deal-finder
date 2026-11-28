# The Friday Cut — Black Friday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Berthold-tech/blackfriday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Berthold-tech/blackfriday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday deal finder with **58 real deals, checked on 28 Nov 2026**,
across 10 categories and 6 stores (Amazon, Best Buy, Walmart, Target, Costco,
Dell). Every deal shows the store, the sale price, the usual price, the
discount, when the price was checked and where it was read — plus an honest
verdict:

- **NEW LOW** (16) — half price or better, or the lowest price for the same
  product at any store we checked
- **STRONG** (24) — 30–49% off
- **ROUTINE** (16) — under 30% off
- **TRAP** (2) — a cut so small we flag it instead of hyping it

Total savings across the board: **$9,410.01**.

## Features

- Live search, category chips, store dropdown, discount chips, verdict
  filter, and sorting (Best deal first / Biggest % off / Biggest $ saved)
- A detail page per deal with the evidence behind its verdict
- Cross-store compare for the same product at two stores
  (Bose QuietComfort Headphones: $169.99 at Target vs $199 at Amazon)
- Responsive single-column layout on phones; system fonts only, no network
  requests, no framework — first load is about 13 KiB gzipped

## Run it

```sh
node serve.ts        # http://localhost:8080
```

## Build the dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json`. Running it twice produces
byte-identical output.

## Sources

Prices were read on 28 Nov 2026 from store pages and Black Friday live blogs
(The Verge, Tom's Guide, Bob Vila, DealNews, ComicBook and others). The source
is named on every deal, and each deal links to its store page so the price
can be confirmed before buying.
