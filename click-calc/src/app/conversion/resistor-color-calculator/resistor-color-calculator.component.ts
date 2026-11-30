import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-resistor-color-calculator',
  standalone: false,
  templateUrl: './resistor-color-calculator.component.html',
  styleUrl: './resistor-color-calculator.component.css',
})
export class ResistorColorCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  band1 = '1';
  band2 = '0';
  band3 = '1';
  band4 = '5';
  bandCount = 4;

  resistance = 0;
  tolerance = 0;
  minValue = 0;
  maxValue = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'R = (digit1 \\times 10 + digit2) \\times multiplier \\pm tolerance';
  substitutedTex = '';
  methodName = 'Resistor Color Code Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Resistor color codes use colored bands to indicate resistance value and tolerance. 4-band: digit1, digit2, multiplier, tolerance.';

  commonMistake =
    'The third band is the multiplier (power of 10), not a digit. Gold/silver in 4th position indicate tolerance, not a digit.';

  realWorldExample = 'Brown-Black-Red-Gold: 10 × 100 = 1000Ω ± 5% = 1kΩ ± 5%.';

  colors = [
    { value: '0', label: 'Black', digit: 0, multiplier: 1, tolerance: null, color: '#000000' },
    { value: '1', label: 'Brown', digit: 1, multiplier: 10, tolerance: 1, color: '#8B4513' },
    { value: '2', label: 'Red', digit: 2, multiplier: 100, tolerance: 2, color: '#FF0000' },
    { value: '3', label: 'Orange', digit: 3, multiplier: 1000, tolerance: null, color: '#FFA500' },
    { value: '4', label: 'Yellow', digit: 4, multiplier: 10000, tolerance: null, color: '#FFD700' },
    { value: '5', label: 'Green', digit: 5, multiplier: 100000, tolerance: 0.5, color: '#008000' },
    { value: '6', label: 'Blue', digit: 6, multiplier: 1000000, tolerance: 0.25, color: '#0000FF' },
    { value: '7', label: 'Violet', digit: 7, multiplier: 10000000, tolerance: 0.1, color: '#8A2BE2' },
    { value: '8', label: 'Grey', digit: 8, multiplier: 100000000, tolerance: 0.05, color: '#808080' },
    { value: '9', label: 'White', digit: 9, multiplier: 1000000000, tolerance: null, color: '#FFFFFF' },
  ];

  toleranceOptions = [
    { value: '5', label: 'Gold ±5%', tolerance: 5 },
    { value: '10', label: 'Silver ±10%', tolerance: 10 },
    { value: '20', label: 'None ±20%', tolerance: 20 },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const b1 = params['b1'];
      const b2 = params['b2'];
      const b3 = params['b3'];
      if (b1) this.band1 = b1;
      if (b2) this.band2 = b2;
      if (b3) this.band3 = b3;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.band1 = '1';
    this.band2 = '0';
    this.band3 = '1';
    this.band4 = '5';
    this.bandCount = 4;
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    const d1 = this.colors.find((c) => c.value === this.band1)?.digit ?? 0;
    const d2 = this.colors.find((c) => c.value === this.band2)?.digit ?? 0;
    const mult = this.colors.find((c) => c.value === this.band3)?.multiplier ?? 1;
    const tolOpt = this.toleranceOptions.find((t) => t.value === this.band4);
    const tol = tolOpt?.tolerance ?? 20;

    this.resistance = (d1 * 10 + d2) * mult;
    this.tolerance = tol;
    this.minValue = this.resistance * (1 - tol / 100);
    this.maxValue = this.resistance * (1 + tol / 100);
    this.hasResult = true;

    this.substitutedTex = `R = (${d1} \\times 10 + ${d2}) \\times ${mult} \\pm ${tol}\\% = ${this.resistance.toLocaleString()} Ω \\pm ${this.tolerance}%`;

    this.copyText = `Resistor: ${this.resistance.toLocaleString()} Ω ± ${this.tolerance}% (${this.minValue.toLocaleString()}-${this.maxValue.toLocaleString()} Ω)`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          b1: this.band1,
          b2: this.band2,
          b3: this.band3,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('b1', this.band1);
    searchParams.set('b2', this.band2);
    searchParams.set('b3', this.band3);
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 0): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }

  formatResistance(): string {
    if (this.resistance >= 1000000) return (this.resistance / 1000000).toFixed(2) + ' MΩ';
    if (this.resistance >= 1000) return (this.resistance / 1000).toFixed(2) + ' kΩ';
    return this.resistance.toLocaleString() + ' Ω';
  }
}
