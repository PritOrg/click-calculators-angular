import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  MatButtonModule,
} from '@angular/material/button';
import {
  MatCardModule,
} from '@angular/material/card';
import {
  MatExpansionModule,
} from '@angular/material/expansion';
import {
  MatIconModule,
} from '@angular/material/icon';
import {
  MatProgressSpinnerModule,
} from '@angular/material/progress-spinner';
import { CalculatorShellComponent } from './components/calculator-shell.component';

/**
 * SharedModule — barrel for reusable calculator infrastructure.
 *
 * Declares CalculatorShellComponent and re-exports FormsModule/ReactiveFormsModule
 * plus the Material modules the shell needs, so any module importing
 * SharedModule gets a consistent calculator UI shell in one import.
 *
 * BaseCalculatorComponent is abstract and is NOT declared here — it is
 * extended directly by calculator components.
 */
@NgModule({
  declarations: [CalculatorShellComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  exports: [
    CalculatorShellComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
})
export class SharedModule {}
