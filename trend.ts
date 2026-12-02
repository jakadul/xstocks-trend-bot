// Per-symbol trend state: two EMAs of the one-minute closes and an on/off flag with hysteresis.
// Only + - * / on float64, so the same bars always give the same signal.

export const FAST_SPAN = 36;
export const SLOW_SPAN = 120;
/** Fast EMA must lead the slow one by this fraction to switch a symbol on. */
export const ENTER_BAND = 0.002;
/** It switches off once the lead falls under this (a third of the entry band, below zero). */
export const EXIT_BAND = -0.0006;

export class Trend {
  fast = 0;
  slow = 0;
  seen = 0;
  on = false;

  /** Fold one close in; returns true while the symbol should be held. */
  push(close: number): boolean {
    if (this.seen === 0) {
      this.fast = close;
      this.slow = close;
    } else {
      this.fast += (2 / (FAST_SPAN + 1)) * (close - this.fast);
      this.slow += (2 / (SLOW_SPAN + 1)) * (close - this.slow);
    }
    this.seen++;
    if (this.seen <= SLOW_SPAN) return false;
    const lead = (this.fast - this.slow) / this.slow;
    if (!this.on && lead > ENTER_BAND) this.on = true;
    else if (this.on && lead < EXIT_BAND) this.on = false;
    return this.on;
  }
}
