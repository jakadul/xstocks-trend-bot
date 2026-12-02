// Trend bot for four xStocks: hold a symbol while its 36-minute EMA leads its 120-minute EMA,
// leave when the lead is gone. Orders go out on the batch that closes a bar and fill at the next open.

import { runBars, type BuyInput, type OrderInput, type SellInput } from './vendor/makefun-bars.ts';
import { Padding, PAD_SYMBOL } from './padding.ts';
import { MAX_SLIPPAGE_BPS, buyAmount } from './sizing.ts';
import { Trend } from './trend.ts';

const trends = new Map<string, Trend>();
const padding = new Padding();
let lastSent = 0;

await runBars({
  onBatch(state, batch) {
    padding.countFills(batch.fills);
    const wanted = new Map<string, boolean>();
    for (const bar of batch.bars) {
      let t = trends.get(bar.symbol);
      if (t === undefined) trends.set(bar.symbol, (t = new Trend()));
      wanted.set(bar.symbol, t.push(Number(bar.c)));
    }
    // A padding buy the market refused leaves no position: forget the micro flag.
    if (padding.micro > 0n && !state.positions.has(PAD_SYMBOL)) padding.micro = 0n;
    const { caps, fees } = state.hello;
    const minNotional = BigInt(fees.min_notional_quote_units);
    const sells: SellInput[] = [];
    const buys: BuyInput[] = [];
    let cash = state.cash;
    for (const { symbol } of state.hello.symbols) {
      const want = wanted.get(symbol);
      if (want === undefined) continue;
      const held = state.positions.get(symbol);
      const isMicro = symbol === PAD_SYMBOL && padding.micro > 0n;
      if (!want && held !== undefined && !isMicro) {
        sells.push({ side: 'sell', symbol, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS });
      } else if (want && held === undefined) {
        const spend = buyAmount(state.equity, 0n, cash, minNotional);
        if (spend > 0n) {
          buys.push({ side: 'buy', symbol, notional_quote_units: spend, max_slippage_bps: MAX_SLIPPAGE_BPS });
          cash -= spend;
        }
      }
    }
    const orders: OrderInput[] = [...sells, ...buys];
    if (orders.length === 0 && padding.due(state.seq, lastSent)) {
      const held = state.positions.get(PAD_SYMBOL);
      if (padding.micro > 0n && held !== undefined) {
        orders.push({ side: 'sell', symbol: PAD_SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS });
        padding.micro = 0n;
      } else if (held === undefined && cash >= minNotional) {
        orders.push({ side: 'buy', symbol: PAD_SYMBOL, notional_quote_units: minNotional, max_slippage_bps: MAX_SLIPPAGE_BPS });
        padding.micro = 1n;
      }
    }
    lastSent = orders.length;
    return orders.slice(0, caps.max_orders_per_bar);
  },
});
