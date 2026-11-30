import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';
import { MeasurementService } from '../../services/measurement.service';

@Component({
  selector: 'app-bmi-calculator',
  standalone: false,
  templateUrl: './bmi-calculator.component.html',
  styleUrl: './bmi-calculator.component.css',
})
export class BmiCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private measurementService = inject(MeasurementService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  height = 175;
  weight = 72;
  heightUnit: 'cm' | 'feet-inches' | 'inches' = 'cm';
  weightUnit: 'kg' | 'lbs' = 'kg';
  bmiStandard: 'who' | 'asian-indian' = 'asian-indian';

  bmi = 0;
  bmiCategory = '';
  healthyMin = 0;
  healthyMax = 0;
  weightToGain = 0;
  weightToLose = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'BMI = \\frac{\\text{weight (kg)}}{\\text{height (m)}^2}';
  substitutedTex = '';
  methodName = 'Body Mass Index Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'BMI is calculated as weight in kilograms divided by height in meters squared. Asian-Indian cutoffs are lower because Indians develop diabetes and cardiovascular risk at lower BMI levels.';

  commonMistake =
    'WHO cutoffs (25 = overweight) are not appropriate for Asian-Indians. Use Asian-Indian cutoffs (23 = overweight) for Indian populations.';

  realWorldExample =
    'Height 175cm, Weight 72kg: BMI = 72 ÷ (1.75²) = 23.5. WHO: Normal. Asian-Indian: Overweight (23–24.9).';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.bmiStandard = loc.bmiStandard;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const h = Number(params['h']);
      const w = Number(params['w']);
      if (h > 0) this.height = h;
      if (w > 0) this.weight = w;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  onInputChange(): void {
    this.calculate(true);
  }

  reset(): void {
    this.height = 175;
    this.weight = 70;
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.height || this.height <= 0 || !this.weight || this.weight <= 0) {
      this.bmi = 0;
      this.bmiCategory = '';
      this.hasResult = false;
      this.errorMessage = 'Please enter valid height and weight.';
      return;
    }

    this.errorMessage = undefined;

    // Convert height to meters
    let heightInMeters: number;
    if (this.heightUnit === 'cm') {
      heightInMeters = this.height / 100;
    } else if (this.heightUnit === 'inches') {
      heightInMeters = this.height * 0.0254;
    } else {
      // feet-inches format: e.g., 5.5 = 5'5"
      const feet = Math.floor(this.height);
      const inches = Math.round((this.height - feet) * 10);
      heightInMeters = feet * 0.3048 + inches * 0.0254;
    }

    // Convert weight to kg
    let weightInKg: number;
    if (this.weightUnit === 'kg') {
      weightInKg = this.weight;
    } else {
      weightInKg = this.weight * 0.453592;
    }

    this.bmi = weightInKg / (heightInMeters * heightInMeters);

    // BMI categories based on standard
    if (this.bmiStandard === 'asian-indian') {
      if (this.bmi < 18.5) this.bmiCategory = 'Underweight';
      else if (this.bmi < 23) this.bmiCategory = 'Normal';
      else if (this.bmi < 25) this.bmiCategory = 'Overweight';
      else this.bmiCategory = 'Obese';
      this.healthyMin = 18.5 * heightInMeters * heightInMeters;
      this.healthyMax = 22.9 * heightInMeters * heightInMeters;
    } else {
      if (this.bmi < 18.5) this.bmiCategory = 'Underweight';
      else if (this.bmi < 25) this.bmiCategory = 'Normal';
      else if (this.bmi < 30) this.bmiCategory = 'Overweight';
      else this.bmiCategory = 'Obese';
      this.healthyMin = 18.5 * heightInMeters * heightInMeters;
      this.healthyMax = 24.9 * heightInMeters * heightInMeters;
    }

    if (this.weightUnit === 'lbs') {
      this.healthyMin = this.measurementService.convertWeight(this.healthyMin, 'kg', 'lb').toValue;
      this.healthyMax = this.measurementService.convertWeight(this.healthyMax, 'kg', 'lb').toValue;
    }

    this.weightToGain = this.healthyMin - weightInKg;
    this.weightToLose = weightInKg - this.healthyMax;
    if (this.weightToGain < 0) this.weightToGain = 0;
    if (this.weightToLose < 0) this.weightToLose = 0;

    this.hasResult = true;

    const heightM = heightInMeters.toFixed(2);
    this.substitutedTex = `BMI = \\frac{${weightInKg.toFixed(1)}}{${heightM}^2} = ${this.bmi.toFixed(1)}`;

    this.copyText = `Height: ${this.height}${this.heightUnit} | Weight: ${this.weight}${this.weightUnit} | BMI: ${this.bmi.toFixed(1)} (${this.bmiCategory}) | Standard: ${this.bmiStandard === 'asian-indian' ? 'Asian-Indian' : 'WHO'}`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          h: this.height,
          w: this.weight,
          locale: this.locale.code,
          standard: this.bmiStandard,
        },
        replaceUrl: true,
      });
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('h', String(this.height));
    searchParams.set('w', String(this.weight));
    searchParams.set('standard', this.bmiStandard);
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 1): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }

  getBMICategoryColor(): string {
    const colors: Record<string, string> = {
      Underweight: 'text-blue-600 dark:text-blue-400',
      Normal: 'text-emerald-600 dark:text-emerald-400',
      Overweight: 'text-amber-600 dark:text-amber-400',
      Obese: 'text-rose-600 dark:text-rose-400',
    };
    return colors[this.bmiCategory] || 'text-slate-600';
  }

  getBMIStandardLabel(): string {
    return this.bmiStandard === 'asian-indian' ? 'Asian-Indian' : 'WHO';
  }
}
