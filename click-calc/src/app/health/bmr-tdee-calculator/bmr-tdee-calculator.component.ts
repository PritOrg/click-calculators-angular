import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-bmr-tdee-calculator',
  standalone: false,
  templateUrl: './bmr-tdee-calculator.component.html',
  styleUrl: './bmr-tdee-calculator.component.css',
})
export class BmrTdeeCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  age = 30;
  gender: 'male' | 'female' = 'male';
  height = 175;
  weight = 72;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active' = 'moderate';
  equation: 'mifflin' | 'harris-benedict' = 'mifflin';

  bmr = 0;
  tdee = 0;
  weightLoss = 0;
  weightMaintenance = 0;
  weightGain = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = 'BMR = 10 \\times \\text{weight} + 6.25 \\times \\text{height} - 5 \\times \\text{age} + s';
  substitutedTex = '';
  methodName = 'BMR & TDEE Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'BMR (Basal Metabolic Rate) is calculated using the Mifflin-St Jeor equation. TDEE (Total Daily Energy Expenditure) = BMR × activity multiplier.';

  commonMistake =
    'TDEE is an estimate. Actual calorie needs vary by 10-20% based on individual metabolism, muscle mass, and daily activity.';

  realWorldExample =
    'Male, 30yo, 175cm, 72kg, moderate activity: BMR ≈ 1,686 kcal, TDEE ≈ 2,613 kcal. For weight loss: ~2,113 kcal/day.';

  activityLevels = [
    { id: 'sedentary', label: 'Sedentary (desk job)', multiplier: 1.2 },
    { id: 'light', label: 'Light exercise (1-3 days/week)', multiplier: 1.375 },
    { id: 'moderate', label: 'Moderate (3-5 days/week)', multiplier: 1.55 },
    { id: 'active', label: 'Active (6-7 days/week)', multiplier: 1.725 },
    { id: 'very-active', label: 'Very active (athlete)', multiplier: 1.9 },
  ];

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const h = Number(params['h']);
      const w = Number(params['w']);
      const a = Number(params['a']);
      if (h > 0) this.height = h;
      if (w > 0) this.weight = w;
      if (a > 0) this.age = a;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  onInputChange(): void {
    this.calculate(true);
  }

  get currentActivityMultiplier(): number {
    return this.activityLevels.find((a) => a.id === this.activityLevel)?.multiplier || 1.55;
  }

  calculate(syncUrl = true): void {
    if (!this.age || this.age <= 0 || !this.height || this.height <= 0 || !this.weight || this.weight <= 0) {
      this.bmr = 0;
      this.tdee = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid age, height, and weight.';
      return;
    }

    this.errorMessage = undefined;

    const activityMultiplier = this.activityLevels.find((a) => a.id === this.activityLevel)?.multiplier || 1.55;

    if (this.equation === 'mifflin') {
      const s = this.gender === 'male' ? 5 : -161;
      this.bmr = 10 * this.weight + 6.25 * this.height - 5 * this.age + s;
    } else {
      if (this.gender === 'male') {
        this.bmr = 66 + 13.7 * this.weight + 5 * this.height - 6.8 * this.age;
      } else {
        this.bmr = 655 + 9.6 * this.weight + 1.8 * this.height - 4.7 * this.age;
      }
    }

    this.tdee = this.bmr * activityMultiplier;
    this.weightMaintenance = this.tdee;
    this.weightLoss = this.tdee - 500;
    this.weightGain = this.tdee + 500;
    this.hasResult = true;

    const s = this.gender === 'male' ? 5 : -161;
    this.substitutedTex = `BMR = 10 \\times ${this.weight} + 6.25 \\times ${this.height} - 5 \\times ${this.age} + ${s} = ${this.bmr.toFixed(0)} \\quad
       TDEE = ${this.bmr.toFixed(0)} \\times ${activityMultiplier} = ${this.tdee.toFixed(0)}`;

    this.copyText = `Age: ${this.age} | Gender: ${this.gender} | Height: ${this.height}cm | Weight: ${this.weight}kg | Activity: ${this.activityLevel} | BMR: ${this.bmr.toFixed(0)} kcal | TDEE: ${this.tdee.toFixed(0)} kcal`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          h: this.height,
          w: this.weight,
          a: this.age,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  reset(): void {
    this.age = 30;
    this.height = 175;
    this.weight = 72;
    this.activityLevel = 'moderate';
    this.calculate(true);
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('h', String(this.height));
    searchParams.set('w', String(this.weight));
    searchParams.set('a', String(this.age));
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
}
