// Order sizing: how much of the account a trend position may take, and what a buy may spend.

/** Share of equity per symbol; the harness itself caps one position at 50%. */
export const WEIGHT_BPS = 4000n;
export const MAX_SLIPPAGE_BPS = 100;
const BPS = 10_000n;

/** Quote units to spend on a buy so the position reaches its target weight, within the cash left. */
export function buyAmount(equity: bigint, held: bigint, cash: bigint, minNotional: bigint): bigint {
  const want = (WEIGHT_BPS * equity) / BPS - held;
  const spend = want < cash ? want : cash;
  return spend >= minNotional ? spend : 0n;
}
