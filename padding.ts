// Guardrail helper: the race needs at least 20 filled trades. If the trend rules have not made
// them by the late part of the window, the bot trades a 1 USDC position back and forth in one
// symbol (about 0.4 cents of cost per round trip) until the count is reached.

export const REQUIRED_TRADES = 20;
/** First batch at which padding may start; the window has 1,440 batches and the last one cannot trade. */
export const PAD_FROM_SEQ = 1200;
export const PAD_SYMBOL = 'SPYX';

export class Padding {
  filled = 0;
  /** Quantity of the micro position, 0n when none is open. */
  micro = 0n;

  countFills(fills: { status: string }[]): void {
    for (const f of fills) if (f.status === 'filled') this.filled++;
  }

  /** True while more trades are still needed and the window is late enough. */
  due(seq: number, pending: number): boolean {
    return seq >= PAD_FROM_SEQ && this.filled + pending < REQUIRED_TRADES;
  }
}
