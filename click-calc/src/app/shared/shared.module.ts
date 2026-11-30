import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BaseCalculatorComponent } from './components/base-calculator.component';

/**
 * SharedModule — barrel for reusable calculator infrastructure.
 *
 * Declares BaseCalculatorComponent and re-exports FormsModule/ReactiveFormsModule
 * so any feature module (or AppModule) can import SharedModule and get
 * calculator base class + reactive forms in one import.
 */
@NgModule({
  declarations: [BaseCalculatorComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  exports: [BaseCalculatorComponent, CommonModule, FormsModule, ReactiveFormsModule],
})
export class SharedModule {}
