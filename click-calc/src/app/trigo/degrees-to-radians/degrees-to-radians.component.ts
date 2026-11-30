import { Component } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-degrees-to-radians',
  templateUrl: './degrees-to-radians.component.html',
  styleUrls: ['./degrees-to-radians.component.css'],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [style({ opacity: 0 }), animate('300ms', style({ opacity: 1 }))]),
      transition(':leave', [animate('300ms', style({ opacity: 0 }))]),
    ]),
  ],
  standalone: false,
})
export class DegreesToRadiansComponent {
  readonly Math = Math;
  angle: number = 180;
  radians: string = 'π';
  decimalRadians: number = Math.PI;

  calculateRadians(): void {
    const scale = 10000;
    const scaledAngle = Math.round(this.angle * scale);
    const scaled180 = 180 * scale;
    const gcd = this.greatestCommonDivisor(Math.abs(scaledAngle), scaled180);
    const numerator = scaledAngle / gcd;
    const denominator = scaled180 / gcd;

    if (numerator === 0) {
      this.radians = '0';
    } else if (denominator === 1) {
      this.radians = `${numerator}π`;
    } else if (numerator === 1) {
      this.radians = `π/${denominator}`;
    } else if (numerator === -1) {
      this.radians = `-π/${denominator}`;
    } else {
      this.radians = `${numerator}π/${denominator}`;
    }
    this.decimalRadians = (this.angle * Math.PI) / 180;
  }

  greatestCommonDivisor(a: number, b: number): number {
    if (!b) {
      return a;
    }
    return this.greatestCommonDivisor(b, a % b);
  }
}
