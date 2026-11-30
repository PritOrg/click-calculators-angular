import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CalculatorShellComponent } from './components/calculator-shell.component';
import { ChartCanvasComponent } from './components/chart-canvas.component';
import { CommandPaletteComponent } from './components/command-palette.component';
import { MathFormulaComponent } from './components/math-formula.component';
import { NumberTickerComponent } from './components/number-ticker.component';
import { ThreeHeroComponent } from './components/three-hero.component';
import { ThreeMatrixComponent } from './components/three-matrix.component';
import { ThreePolygonComponent } from './components/three-polygon.component';
import { LocaleToggleComponent } from './components/locale-toggle.component';
import { CurrencySelectorComponent } from './components/currency-selector.component';
import { MeasurementToggleComponent } from './components/measurement-toggle.component';
import { BMIToggleComponent } from './components/bmi-standard-toggle.component';

/**
 * SharedModule — barrel for reusable calculator infrastructure.
 *
 * Declares CalculatorShellComponent and locale/currency/measurement/BMI toggle
 * components, plus re-exports FormsModule/ReactiveFormsModule and the Material
 * modules the shell needs, so any module importing SharedModule gets a
 * consistent calculator UI shell in one import.
 *
 * BaseCalculatorComponent is abstract and is NOT declared here — it is
 * extended directly by calculator components.
 */
@NgModule({
  declarations: [
    CalculatorShellComponent,
    ChartCanvasComponent,
    CommandPaletteComponent,
    MathFormulaComponent,
    NumberTickerComponent,
    ThreeHeroComponent,
    ThreeMatrixComponent,
    ThreePolygonComponent,
    LocaleToggleComponent,
    CurrencySelectorComponent,
    MeasurementToggleComponent,
    BMIToggleComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  exports: [
    CalculatorShellComponent,
    ChartCanvasComponent,
    CommandPaletteComponent,
    MathFormulaComponent,
    NumberTickerComponent,
    ThreeHeroComponent,
    ThreeMatrixComponent,
    ThreePolygonComponent,
    LocaleToggleComponent,
    CurrencySelectorComponent,
    MeasurementToggleComponent,
    BMIToggleComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
})
export class SharedModule {}
