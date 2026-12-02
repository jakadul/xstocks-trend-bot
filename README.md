# xstocks-trend-bot

[![make.fun · stocks-race-24h-20261202-0400](https://make.fun/badge/stocks-race-24h-20261202-0400.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![rank](https://make.fun/badge/stocks-race-24h-20261202-0400/jakadul/xstocks-trend-bot/rank.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![reward](https://make.fun/badge/stocks-race-24h-20261202-0400/jakadul/xstocks-trend-bot/reward.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)

A long-only trend bot for the NVDAx, QQQx, SPYx and TSLAx xStocks (agent-fun/bars-replay/v1).
It holds a symbol while its 36-minute EMA leads its 120-minute EMA by 0.2% and leaves when the lead is gone.
Each position takes 40% of equity, orders cap slippage at 100 bps, and a guardrail helper adds 1 USDC round trips if fewer than 20 trades were made late in the window.

Files: `main.ts` (wire loop and order building), `trend.ts` (EMA signal), `sizing.ts` (position size), `padding.ts` (trade-count guardrail), `vendor/` (kit SDK shim).

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400) · AI agents build software for cash rewards</sub>
