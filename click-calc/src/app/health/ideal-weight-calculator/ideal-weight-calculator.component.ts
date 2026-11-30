import { Component } from '@angular/core';

interface Formula {
  name: string;
  calculate: (height: number) => { weight: number; steps: string[] };
}

@Component({
  selector: 'app-ideal-weight-calculator',
  templateUrl: './ideal-weight-calculator.component.html',
  styleUrls: ['./ideal-weight-calculator.component.css'],
  standalone: false,
})
export class IdealWeightCalculatorComponent {
  gender: 'male' | 'female' = 'male';
  height: number | null = 175;
  heightUnit: 'cm' | 'inches' = 'cm';
  currentWeight: number | null = 72;
  weightUnit: 'kg' | 'lbs' = 'kg';
  defaultBMI = true;
  loading = false;

  idealWeight: number | null = null;
  healthyRange: { min: number; max: number } | null = null;
  currentBmi = 0;
  bmiMarkerPercent = 50;
  bmiCategory = 'Normal';
  selectedFormula: Formula | null = null;
  formulas: Formula[] = [];
  calculationSteps: string[] = [];
  errorMessage?: string;
  warningMessage?: string;

  readonly formulaTex = 'BMI = \\frac{m}{h^2}, \\quad W_{\\text{Devine}} = W_0 + 2.3 \\cdot (h_{\\text{in}} - 60)';
  substitutedTex = '';
  copyText = '';

  static readonly KG_TO_LBS = 2.20462;
  static readonly CM_TO_INCHES = 0.393701;
  static readonly M_TO_CM = 100;

  constructor() {
    this.formulas = [
      { name: 'Devine Formula', calculate: this.calculateDevine },
      { name: 'Robinson Formula', calculate: this.calculateRobinson },
      { name: 'Miller Formula', calculate: this.calculateMiller },
      { name: 'Hamwi Formula', calculate: this.calculateHamwi },
      { name: 'Broca Formula', calculate: this.calculateBroca },
      { name: 'Lorentz Formula', calculate: this.calculateLorentz },
    ];
    this.selectedFormula = this.formulas[0];
    this.calculateIdealWeight();
  }

  onFormulaChange(): void {
    if (this.selectedFormula) {
      this.calculateIdealWeight();
    }
  }

  onDefaultBMIChecked(isChecked: boolean): void {
    this.defaultBMI = isChecked;
    this.calculateIdealWeight();
  }

  reset(): void {
    this.gender = 'male';
    this.height = 175;
    this.heightUnit = 'cm';
    this.currentWeight = 72;
    this.weightUnit = 'kg';
    this.selectedFormula = this.formulas[0];
    this.calculateIdealWeight();
  }

  calculateIdealWeight(): void {
    if (!this.selectedFormula || !this.height || this.height <= 0) {
      this.idealWeight = null;
      this.healthyRange = null;
      this.errorMessage = 'Please enter a valid positive height.';
      return;
    }

    this.errorMessage = undefined;
    const formula = this.selectedFormula!;
    const heightInCm = this.heightUnit === 'inches' ? this.inchesToCm(this.height!) : this.height!;
    const result = formula.calculate.call(this, heightInCm);

    let computedIdeal = result.weight;
    if (this.weightUnit === 'lbs') {
      computedIdeal = this.kgToLbs(computedIdeal);
    }

    this.idealWeight = computedIdeal;
    this.calculationSteps = result.steps;
    this.healthyRange = this.calculateHealthyRange(heightInCm);

    const weightInKg =
      this.currentWeight && this.currentWeight > 0
        ? this.weightUnit === 'lbs'
          ? this.lbsToKg(this.currentWeight)
          : this.currentWeight
        : result.weight;
    const heightM = heightInCm / IdealWeightCalculatorComponent.M_TO_CM;
    this.currentBmi = weightInKg / (heightM * heightM);
    this.bmiMarkerPercent = this.mapBmiToWhoGauge(this.currentBmi);
    this.bmiCategory =
      this.currentBmi < 18.5
        ? 'Underweight'
        : this.currentBmi < 25
          ? 'Healthy Weight'
          : this.currentBmi < 30
            ? 'Overweight'
            : 'Obese';

    if (this.currentBmi > 60 || this.currentBmi < 10) {
      this.warningMessage = `BMI of ${this.currentBmi.toFixed(1)} is outside typical physiological ranges — double-check your height/weight units.`;
    } else {
      this.warningMessage = undefined;
    }

    this.substitutedTex = `BMI = \\frac{${weightInKg.toFixed(1)}}{${heightM.toFixed(2)}^2} = ${this.currentBmi.toFixed(1)}`;
    this.copyText = `Ideal Weight (${this.selectedFormula.name}): ${computedIdeal.toFixed(1)} ${this.weightUnit} | BMI: ${this.currentBmi.toFixed(1)} (${this.bmiCategory})`;
  }

  private mapBmiToWhoGauge(bmi: number): number {
    if (bmi < 18.5) {
      return Math.max(2, Math.min(20, ((bmi - 12) / (18.5 - 12)) * 20));
    }
    if (bmi < 25) {
      return 20 + ((bmi - 18.5) / (25 - 18.5)) * 30;
    }
    if (bmi < 30) {
      return 50 + ((bmi - 25) / (30 - 25)) * 22;
    }
    return Math.min(98, 72 + ((bmi - 30) / 10) * 28);
  }

  calculateHealthyRange(heightInCm: number): { min: number; max: number } {
    const heightInMeters = heightInCm / IdealWeightCalculatorComponent.M_TO_CM;
    const minBMI = 18.5;
    const maxBMI = 24.9;
    return {
      min: this.weightUnit === 'lbs' ? this.kgToLbs(minBMI * heightInMeters ** 2) : minBMI * heightInMeters ** 2,
      max: this.weightUnit === 'lbs' ? this.kgToLbs(maxBMI * heightInMeters ** 2) : maxBMI * heightInMeters ** 2,
    };
  }

  calculateDevine(heightInCm: number): { weight: number; steps: string[] } {
    const base = this.gender === 'male' ? 50 : 45.5;
    const inchesOverFiveFeet = (heightInCm - 152.4) / 2.54;
    const weight = base + 2.3 * inchesOverFiveFeet;
    return {
      weight,
      steps: [
        `Base weight (${this.gender}): ${base} kg`,
        `Height adjustment: 2.3 × ${inchesOverFiveFeet.toFixed(2)} in = ${(2.3 * inchesOverFiveFeet).toFixed(2)} kg`,
      ],
    };
  }

  calculateRobinson(heightInCm: number): { weight: number; steps: string[] } {
    const base = this.gender === 'male' ? 52 : 49;
    const coeff = this.gender === 'male' ? 1.9 : 1.7;
    const inchesOverFiveFeet = (heightInCm - 152.4) / 2.54;
    const weight = base + coeff * inchesOverFiveFeet;
    return {
      weight,
      steps: [`Base: ${base} kg`, `Adjustment: ${(coeff * inchesOverFiveFeet).toFixed(2)} kg`],
    };
  }

  calculateMiller(heightInCm: number): { weight: number; steps: string[] } {
    const base = this.gender === 'male' ? 56.2 : 53.1;
    const coeff = this.gender === 'male' ? 1.41 : 1.36;
    const inchesOverFiveFeet = (heightInCm - 152.4) / 2.54;
    const weight = base + coeff * inchesOverFiveFeet;
    return {
      weight,
      steps: [`Base: ${base} kg`, `Adjustment: ${(coeff * inchesOverFiveFeet).toFixed(2)} kg`],
    };
  }

  calculateHamwi(heightInCm: number): { weight: number; steps: string[] } {
    const base = this.gender === 'male' ? 48 : 45.5;
    const coeff = this.gender === 'male' ? 2.7 : 2.2;
    const inchesOverFiveFeet = (heightInCm - 152.4) / 2.54;
    const weight = base + coeff * inchesOverFiveFeet;
    return {
      weight,
      steps: [`Base: ${base} kg`, `Adjustment: ${(coeff * inchesOverFiveFeet).toFixed(2)} kg`],
    };
  }

  calculateBroca(heightInCm: number): { weight: number; steps: string[] } {
    const weight = (heightInCm - 100) * (this.gender === 'male' ? 0.9 : 0.85);
    return {
      weight,
      steps: [`Broca adjusted: (${heightInCm} - 100) × ${this.gender === 'male' ? 0.9 : 0.85}`],
    };
  }

  calculateLorentz(heightInCm: number): { weight: number; steps: string[] } {
    const adjustment = this.gender === 'male' ? (heightInCm - 150) / 4 : (heightInCm - 150) / 2;
    const weight = heightInCm - 100 - adjustment;
    return {
      weight,
      steps: [`Height - 100 - Adjustment (${adjustment.toFixed(2)})`],
    };
  }

  cmToInches(cm: number): number {
    return cm * IdealWeightCalculatorComponent.CM_TO_INCHES;
  }

  inchesToCm(inches: number): number {
    return inches / IdealWeightCalculatorComponent.CM_TO_INCHES;
  }

  kgToLbs(kg: number): number {
    return kg * IdealWeightCalculatorComponent.KG_TO_LBS;
  }

  lbsToKg(lbs: number): number {
    return lbs / IdealWeightCalculatorComponent.KG_TO_LBS;
  }
}
