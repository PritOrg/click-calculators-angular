import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-trig-calculator',
  templateUrl: './trig-calculator.component.html',
  styleUrls: ['./trig-calculator.component.css'],
  standalone: false,
})
export class TrigCalculatorComponent implements OnInit {
  angle = 30;
  mode: 'degree' | 'radian' = 'degree';
  trigFunction = 'sin';
  result: number | null = null;
  sinVal = 0.5;
  cosVal = 0.866;
  tanVal = 0.577;

  // Unit circle SVG coordinates (center 130,130, radius 90)
  pointX = 130 + 90 * Math.cos(Math.PI / 6);
  pointY = 130 - 90 * Math.sin(Math.PI / 6);

  readonly formulaTex = '\\sin^2\\theta + \\cos^2\\theta = 1, \\quad \\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}';
  substitutedTex = '';
  copyText = '';

  ngOnInit(): void {
    this.calculateTrig();
  }

  reset(): void {
    this.angle = 30;
    this.mode = 'degree';
    this.trigFunction = 'sin';
    this.calculateTrig();
  }

  calculateTrig(): void {
    const rad = this.mode === 'degree' ? this.angle * (Math.PI / 180) : this.angle;
    this.sinVal = Math.sin(rad);
    this.cosVal = Math.cos(rad);
    this.tanVal = Math.tan(rad);

    switch (this.trigFunction) {
      case 'sin':
        this.result = this.sinVal;
        break;
      case 'cos':
        this.result = this.cosVal;
        break;
      case 'tan':
        this.result = Math.abs(this.cosVal) < 1e-12 ? null : this.tanVal;
        break;
      case 'cot':
        this.result = Math.abs(this.sinVal) < 1e-12 ? null : 1 / this.tanVal;
        break;
      case 'sec':
        this.result = Math.abs(this.cosVal) < 1e-12 ? null : 1 / this.cosVal;
        break;
      case 'cosec':
        this.result = Math.abs(this.sinVal) < 1e-12 ? null : 1 / this.sinVal;
        break;
    }

    this.pointX = 130 + 90 * this.cosVal;
    this.pointY = 130 - 90 * this.sinVal;

    const angleLabel = this.mode === 'degree' ? `${this.angle}^\\circ` : `${this.angle}\\text{ rad}`;
    this.substitutedTex = `\\${this.trigFunction}(${angleLabel}) = ${(this.result ?? 0).toFixed(5)}`;
    this.copyText = `${this.trigFunction}(${this.angle} ${this.mode}) = ${(this.result ?? 0).toFixed(6)}`;
  }

  onAngleChange(): void {
    this.calculateTrig();
  }

  onModeChange(): void {
    this.calculateTrig();
  }

  onFunctionChange(): void {
    this.calculateTrig();
  }

  generateTrigTable(): Record<string, string | number>[] {
    const angles = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
    return angles.map((deg) => {
      const radian = (deg * Math.PI) / 180;
      const sin = Math.sin(radian);
      const cos = Math.cos(radian);
      const tan = Math.tan(radian);
      return {
        degree: deg,
        radian: radian.toFixed(4),
        sin: sin.toFixed(4),
        cos: cos.toFixed(4),
        tan: Math.abs(tan) < 1e12 ? tan.toFixed(4) : '∞',
        cot: Math.abs(sin) < 1e-12 ? '∞' : (1 / tan).toFixed(4),
        sec: Math.abs(cos) < 1e-12 ? '∞' : (1 / cos).toFixed(4),
        cosec: Math.abs(sin) < 1e-12 ? '∞' : (1 / sin).toFixed(4),
      };
    });
  }
}
