import { Component } from '@angular/core';

@Component({
  selector: 'app-right-triangle',
  templateUrl: './right-triangle.component.html',
  styleUrls: ['./right-triangle.component.css'],
  standalone: false,
})
export class RightTriangleComponent {
  sideA: number | null = 3;
  sideB: number | null = 4;
  hypotenuseC: number | null = null;

  calculatedHypotenuse = 0;
  angleA = 0;
  angleB = 0;
  area = 0;
  perimeter = 0;
  effectiveA = 3;
  effectiveB = 4;

  isCalculated = false;
  isRightTriangle: boolean | null = null;
  errorMessage?: string;

  readonly formulaTex = 'a^2 + b^2 = c^2, \\quad \\text{Area} = \\frac{1}{2}ab';
  substitutedTex = '';
  copyText = '';

  // Live-scaled SVG coordinates (viewBox 0 0 320 260)
  svgPoints = '50,210 50,50 260,210';
  svgTopY = 50;
  svgRightX = 260;

  constructor() {
    this.calculate();
  }

  applyPreset(a: number, b: number): void {
    this.sideA = a;
    this.sideB = b;
    this.hypotenuseC = null;
    this.calculate();
  }

  reset(): void {
    this.applyPreset(3, 4);
  }

  calculate(): void {
    this.resetCalculations();

    const a = this.sideA || 0;
    const b = this.sideB || 0;
    const c = this.hypotenuseC || 0;

    if (a && b && c) {
      if (Math.abs(c ** 2 - (a ** 2 + b ** 2)) < 1e-6) {
        this.isRightTriangle = true;
        this.performCalculations(a, b, c);
      } else {
        this.isRightTriangle = false;
        this.errorMessage = `Sides ${a}, ${b}, ${c} do not satisfy a² + b² = c². Clear one side to solve for it.`;
      }
      return;
    }

    if (a > 0 && b > 0) {
      this.calculatedHypotenuse = Math.sqrt(a ** 2 + b ** 2);
      this.performCalculations(a, b, this.calculatedHypotenuse);
    } else if (a > 0 && c > 0) {
      if (c > a) {
        const computedB = Math.sqrt(c ** 2 - a ** 2);
        this.performCalculations(a, computedB, c);
      } else {
        this.errorMessage = 'Hypotenuse c must be strictly greater than leg a.';
      }
    } else if (b > 0 && c > 0) {
      if (c > b) {
        const computedA = Math.sqrt(c ** 2 - b ** 2);
        this.performCalculations(computedA, b, c);
      } else {
        this.errorMessage = 'Hypotenuse c must be strictly greater than leg b.';
      }
    }
  }

  private performCalculations(a: number, b: number, c: number): void {
    this.errorMessage = undefined;
    this.effectiveA = a;
    this.effectiveB = b;
    this.calculatedHypotenuse = c;
    this.angleA = this.toDegrees(Math.atan(a / b));
    this.angleB = this.toDegrees(Math.atan(b / a));
    this.area = (a * b) / 2;
    this.perimeter = a + b + c;
    this.isCalculated = true;
    this.isRightTriangle = true;

    this.substitutedTex = `${a.toFixed(2)}^2 + ${b.toFixed(2)}^2 = ${c.toFixed(2)}^2 \\implies \\text{Area} = ${this.area.toFixed(2)}`;
    this.copyText = `a=${a.toFixed(2)}, b=${b.toFixed(2)}, c=${c.toFixed(2)} | ∠A=${this.angleA.toFixed(1)}°, ∠B=${this.angleB.toFixed(1)}° | Area=${this.area.toFixed(2)}`;

    // Scale SVG proportionally inside 210x160 box anchored at (55, 210)
    const maxDim = Math.max(a, b, 1);
    const scale = 155 / maxDim;
    const pxA = Math.max(24, a * scale);
    const pxB = Math.max(24, b * scale);
    this.svgTopY = Math.round(210 - pxA);
    this.svgRightX = Math.round(55 + pxB);
    this.svgPoints = `55,210 55,${this.svgTopY} ${this.svgRightX},210`;
  }

  private resetCalculations(): void {
    this.calculatedHypotenuse = 0;
    this.angleA = 0;
    this.angleB = 0;
    this.area = 0;
    this.perimeter = 0;
    this.isCalculated = false;
    this.isRightTriangle = null;
    this.errorMessage = undefined;
  }

  private toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
  }
}
