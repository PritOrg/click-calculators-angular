import { Component } from '@angular/core';

@Component({
  selector: 'app-trig-converter',
  templateUrl: './trig-converter.component.html',
  styleUrl: './trig-converter.component.css',
  standalone: false,
})
export class TrigConverterComponent {
  angle = 30;
  angleUnit = 'degrees';
  initialFunction = 'sin';
  targetFunction = 'cos';
  conversionResult: number | null = null;
  errorMessage?: string;

  private convertToRadians(angle: number, unit: string): number {
    return unit === 'degrees' ? angle * (Math.PI / 180) : angle;
  }

  /**
   * Evaluates initialFunction(theta) and converts to targetFunction(theta)
   * using exact trigonometric relationships with quadrant awareness.
   */
  calculateConversion(): void {
    this.errorMessage = undefined;
    const rad = this.convertToRadians(this.angle, this.angleUnit);

    let initialValue: number;
    switch (this.initialFunction) {
      case 'sin':
        initialValue = Math.sin(rad);
        break;
      case 'cos':
        initialValue = Math.cos(rad);
        break;
      case 'tan':
        if (Math.abs(Math.cos(rad)) < 1e-12) {
          this.conversionResult = null;
          this.errorMessage = 'tan(θ) is undefined at odd multiples of 90° (π/2).';
          return;
        }
        initialValue = Math.tan(rad);
        break;
      default:
        this.conversionResult = null;
        return;
    }

    // Convert initial value to target function at the same quadrant-aware angle θ
    switch (this.targetFunction) {
      case 'sin':
        this.conversionResult = this.initialFunction === 'sin' ? initialValue : Math.sin(rad);
        break;
      case 'cos':
        this.conversionResult = this.initialFunction === 'cos' ? initialValue : Math.cos(rad);
        break;
      case 'tan':
        if (Math.abs(Math.cos(rad)) < 1e-12) {
          this.conversionResult = null;
          this.errorMessage = 'tan(θ) is undefined at odd multiples of 90° (π/2).';
          return;
        }
        this.conversionResult = this.initialFunction === 'tan' ? initialValue : Math.tan(rad);
        break;
      default:
        this.conversionResult = null;
    }
  }
}
