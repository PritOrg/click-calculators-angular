import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';

/**
 * NumberTickerComponent — smoothly animates numeric transitions with tabular-nums
 * formatting so KPI results feel tactile and rewarding.
 */
@Component({
  selector: 'app-number-ticker',
  standalone: false,
  template: `<span class="mono-num tabular-nums">{{ prefix }}{{ formattedValue }}{{ suffix }}</span>`,
})
export class NumberTickerComponent implements OnChanges, OnDestroy {
  @Input() value = 0;
  @Input() decimals = 2;
  @Input() prefix = '';
  @Input() suffix = '';
  @Input() durationMs = 320;

  displayValue = 0;
  private rafId: number | null = null;

  get formattedValue(): string {
    const safeVal = Number.isFinite(this.displayValue) ? this.displayValue : 0;
    return safeVal.toLocaleString(undefined, {
      minimumFractionDigits: this.decimals,
      maximumFractionDigits: this.decimals,
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['value']) return;
    const target = Number.isFinite(this.value) ? this.value : 0;
    const start = Number.isFinite(this.displayValue) ? this.displayValue : 0;

    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      this.durationMs <= 0 ||
      start === target
    ) {
      this.displayValue = target;
      return;
    }

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / this.durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      this.displayValue = start + (target - start) * eased;
      if (t < 1) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.displayValue = target;
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }
}
