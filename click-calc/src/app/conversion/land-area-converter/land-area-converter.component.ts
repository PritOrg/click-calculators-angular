import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';
import { MeasurementService } from '../../services/measurement.service';
import { AreaUnit } from '../../shared/interfaces/locale.interfaces';

@Component({
  selector: 'app-land-area-converter',
  standalone: false,
  templateUrl: './land-area-converter.component.html',
  styleUrl: './land-area-converter.component.css',
})
export class LandAreaConverterComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private measurementService = inject(MeasurementService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  value = 1;
  fromUnit: AreaUnit = 'sq-ft';
  toUnit: AreaUnit = 'sq-m';

  result = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  fromUnits = this.measurementService.getAvailableAreaUnits();
  toUnits = this.measurementService.getAvailableAreaUnits();

  readonly formulaTex = '\\text{Value}_\\text{target} = \\text{Value}_\\text{source} \\times \\text{Conversion Factor}';
  substitutedTex = '';
  methodName = 'Land Area Converter';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Converts land area between metric, imperial, and Indian regional units. Indian bigha sizes vary by state (UP: 27,000 sq ft, Bihar: 27,225 sq ft, West Bengal/Assam: 14,400 sq ft, Punjab: 9,000 sq ft).';

  commonMistake =
    "Bigha size is not standardized across India. Always check which state's bigha you are using before converting.";

  realWorldExample =
    '1 Acre = 100 Guntha (Maharashtra/Karnataka) = 43,560 sq ft = 4,046.86 sq m. 1 Bigha (UP) = 27,000 sq ft = 0.62 Acre.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.fromUnits = this.measurementService.getAvailableAreaUnits();
      this.toUnits = this.measurementService.getAvailableAreaUnits();
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const v = Number(params['v']);
      if (v > 0) this.value = v;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.value = 1;
    this.fromUnit = 'sq-ft';
    this.toUnit = 'sq-m';
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.value || this.value < 0 || !this.fromUnit || !this.toUnit) {
      this.result = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter a valid value and select units.';
      return;
    }

    this.errorMessage = undefined;
    const conversion = this.measurementService.convertArea(this.value, this.fromUnit, this.toUnit);
    this.result = conversion.toValue;
    this.hasResult = true;

    this.substitutedTex = `1 ${this.fromUnit} = ${((1 / this.value) * this.result).toFixed(6)} ${this.toUnit} \\quad
       \\therefore ${this.value} ${this.fromUnit} = ${this.result.toFixed(4)} ${this.toUnit}`;

    this.copyText = `${this.value} ${this.fromUnit} = ${this.result.toFixed(4)} ${this.toUnit}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          v: this.value,
          from: this.fromUnit,
          to: this.toUnit,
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
    searchParams.set('v', String(this.value));
    searchParams.set('from', String(this.fromUnit));
    searchParams.set('to', String(this.toUnit));
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 4): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }

  getBighaLabel(unit: string): string {
    const state = unit.replace('bigha-', '') as 'up' | 'bihar' | 'west-bengal' | 'assam' | 'punjab';
    return this.measurementService.getBighaLabel(state);
  }
}
