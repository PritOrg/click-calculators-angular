import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-ohms-law-calculator',
  standalone: false,
  templateUrl: './ohms-law-calculator.component.html',
  styleUrl: './ohms-law-calculator.component.css',
})
export class OhmsLawCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  voltage = 0;
  current = 0;
  resistance = 0;
  power = 0;
  knownValues = 'voltage-resistance';

  calculatedVoltage = 0;
  calculatedCurrent = 0;
  calculatedResistance = 0;
  calculatedPower = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'V = I \\times R \\quad P = V \\times I = I^2 \\times R = \\frac{V^2}{R}';
  substitutedTex = '';
  methodName = "Ohm's Law & Power Calculator";
  methodComplexity = 'O(1)';
  methodExplanation =
    "Ohm's Law states V = I × R. Power P = V × I = I² × R = V²/R. Any two known values can solve for the other two.";

  commonMistake =
    'Power P = V × I uses the voltage across the component, not necessarily the source voltage in complex circuits.';

  realWorldExample = 'V = 12V, R = 4Ω: I = 12/4 = 3A, P = 12 × 3 = 36W.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const v = Number(params['v']);
      const r = Number(params['r']);
      if (!isNaN(v)) this.voltage = v;
      if (!isNaN(r)) this.resistance = r;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.voltage = 12;
    this.current = 0;
    this.resistance = 4;
    this.power = 0;
    this.knownValues = 'voltage-resistance';
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    this.errorMessage = undefined;
    this.calculatedVoltage = 0;
    this.calculatedCurrent = 0;
    this.calculatedResistance = 0;
    this.calculatedPower = 0;

    if (this.knownValues === 'voltage-resistance') {
      if (!this.voltage || this.voltage <= 0 || !this.resistance || this.resistance <= 0) {
        this.hasResult = false;
        this.errorMessage = 'Please enter voltage and resistance.';
        return;
      }
      this.calculatedVoltage = this.voltage;
      this.calculatedResistance = this.resistance;
      this.calculatedCurrent = this.voltage / this.resistance;
      this.calculatedPower = this.voltage * this.calculatedCurrent;
    } else if (this.knownValues === 'voltage-current') {
      if (!this.voltage || this.voltage <= 0 || !this.current || this.current <= 0) {
        this.hasResult = false;
        this.errorMessage = 'Please enter voltage and current.';
        return;
      }
      this.calculatedVoltage = this.voltage;
      this.calculatedCurrent = this.current;
      this.calculatedResistance = this.voltage / this.current;
      this.calculatedPower = this.voltage * this.current;
    } else if (this.knownValues === 'current-resistance') {
      if (!this.current || this.current <= 0 || !this.resistance || this.resistance <= 0) {
        this.hasResult = false;
        this.errorMessage = 'Please enter current and resistance.';
        return;
      }
      this.calculatedCurrent = this.current;
      this.calculatedResistance = this.resistance;
      this.calculatedVoltage = this.current * this.resistance;
      this.calculatedPower = this.current * this.current * this.resistance;
    } else if (this.knownValues === 'voltage-power') {
      if (!this.voltage || this.voltage <= 0 || !this.power || this.power <= 0) {
        this.hasResult = false;
        this.errorMessage = 'Please enter voltage and power.';
        return;
      }
      this.calculatedVoltage = this.voltage;
      this.calculatedPower = this.power;
      this.calculatedCurrent = this.power / this.voltage;
      this.calculatedResistance = this.voltage / this.calculatedCurrent;
    }

    this.hasResult = true;

    this.substitutedTex = `V = I × R \\quad P = V × I \\quad
       V = ${this.calculatedVoltage.toFixed(2)}V \\quad I = ${this.calculatedCurrent.toFixed(3)}A \\quad R = ${this.calculatedResistance.toFixed(2)}Ω \\quad P = ${this.calculatedPower.toFixed(2)}W`;

    this.copyText = `Voltage: ${this.calculatedVoltage.toFixed(2)}V | Current: ${this.calculatedCurrent.toFixed(3)}A | Resistance: ${this.calculatedResistance.toFixed(2)}Ω | Power: ${this.calculatedPower.toFixed(2)}W`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          v: this.voltage,
          r: this.resistance,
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
    searchParams.set('v', String(this.voltage));
    searchParams.set('r', String(this.resistance));
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 3): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }
}
