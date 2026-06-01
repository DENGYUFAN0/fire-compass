# FIRE Compass · 财务自由罗盘 ✦

![fire-compass — inflation-aware FIRE & Coast FIRE calculator](docs/hero.svg)

A **privacy-first, inflation-aware** calculator for **FIRE** (Financial Independence, Retire Early) and **Coast FIRE**. It runs entirely in your browser — no accounts, no tracking, no server. Your numbers never leave your device.

> 一个**隐私优先、考虑通胀**的财务自由(FIRE)计算器。纯前端、零依赖、数据不出本地。在「今天的购买力」下告诉你:还要多少年退休、需要多少钱、以及哪个动作最能提前自由。

![no dependencies](https://img.shields.io/badge/dependencies-0-2f7d4f) ![tests](https://img.shields.io/badge/tests-node%3Atest-1f6f63) ![license](https://img.shields.io/badge/license-MIT-b4541f)

<!-- Tip: drop a screenshot at docs/screenshot.png and uncomment the next line -->
<!-- ![screenshot](docs/screenshot.png) -->

## Why this one is different

Most FIRE calculators quietly mislead you. This one is built around three ideas:

- **Everything in today's money.** Growth uses a **real return** = `(1 + nominal) / (1 + inflation) − 1`. Inflation is the silent FIRE killer; here you never get fooled by big nominal numbers.
- **Coast FIRE, not just FIRE.** It shows the net worth that — if you stopped contributing *today* — would still compound to your FI number by traditional retirement age. Often a far nearer, more motivating milestone.
- **The "shockingly simple math" curve.** A chart of *savings rate → years to retire*. Assuming you retire on your current spending, your savings rate almost single-handedly decides your timeline — far more than how much you earn.

Plus a **"biggest lever"** readout: for the same effort, should you save more, earn more, or chase returns? It tells you which buys the most time.

## Features

- 📈 Net-worth trajectory chart with your FI line and the exact crossing point
- 🪙 Coast FIRE number + "have I reached it?" status
- 📊 Savings-rate → years-to-FI curve, with a "you are here" marker
- 🎚️ Biggest-lever sensitivity (save 5% more vs. earn 10% more vs. +1% return)
- 🌏 Bilingual UI (中文 / English) and currency switch (¥ / $ / € / £)
- 🔒 100% client-side, state saved to `localStorage` only — works offline
- 🧮 Zero runtime dependencies; charts are hand-drawn SVG

## Try it

- **Hosted:** enable GitHub Pages for this repo → it deploys automatically (see below).
- **Locally:** just open `index.html` in a browser. No build step.

## Trust the math

The engine (`assets/fire.js`) is pure, framework-free, and unit-tested. Tests cross-validate the **iterative** projection against the **closed-form** solution, and check against the canonical *shockingly simple math* figures (starting from $0, 5% real return, 4% withdrawal):

| Savings rate | Years to FI (canonical) |
|---|---|
| 10% | ~51 |
| 25% | ~32 |
| 50% | ~17 |
| 75% | ~7 |

```bash
node --test        # runs test/fire.test.js — no dependencies needed (Node 18+)
```

## How it works

- **FI number** = `annual retirement spending ÷ safe withdrawal rate`. A 4% SWR ≈ 25× spending (the Trinity study); use 3.5% (≈28.6×) to be safer.
- **Time to FI**: monthly compounding, end-of-month contributions, stepped forward until net worth ≥ FI number.
- **Coast FIRE** = `FI ÷ (1 + real return)^(traditional age − current age)`.
- **Savings-rate curve**: holds income constant, sets retirement spend = current spend, so a higher savings rate both saves more *and* lowers the target.

**It deliberately ignores** taxes, pensions/social security, lumpy expenses, and sequence-of-returns risk. It's a planning *compass*, not an actuary — and not investment advice.

## Project structure

```
fire-compass/
├── index.html          # UI
├── assets/
│   ├── fire.js         # pure math engine (browser + Node, UMD)
│   ├── app.js          # UI, i18n, SVG charts, localStorage
│   └── style.css
├── test/fire.test.js   # node:test unit tests
└── .github/workflows/  # CI (tests) + auto-deploy to GitHub Pages
```

## Deploy on GitHub Pages

The included workflow runs the tests and then publishes the site on every push to `main`. To turn it on: **repo → Settings → Pages → Build and deployment → Source: GitHub Actions**. Done — it's live at `https://<you>.github.io/fire-compass/`.

## Contributing

Issues and PRs welcome. Ideas: Barista FIRE, Monte Carlo / sequence-of-returns simulation, savings-growth over time, CSV export, more locales.

## License

[MIT](LICENSE) — do anything, no warranty. Not financial advice.
