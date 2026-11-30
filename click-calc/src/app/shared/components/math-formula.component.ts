import { AfterViewInit, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import katex from 'katex';

/**
 * MathFormulaComponent — renders LaTeX mathematical expressions using KaTeX.
 * Supports inline and display modes with zero-layout-shift rendering.
 */
@Component({
  selector: 'app-math-formula',
  standalone: false,
  template: `<span #formulaHost class="math-formula-host" [class.block]="displayMode"></span>`,
  styles: [
    `
      .math-formula-host {
        display: inline-flex;
        align-items: center;
        overflow-x: auto;
        max-width: 100%;
        color: var(--cc-text-primary);
      }
      .math-formula-host.block {
        display: block;
        padding: 0.5rem 0;
      }
    `,
  ],
})
export class MathFormulaComponent implements AfterViewInit, OnChanges {
  @Input() tex = '';
  @Input() displayMode = false;

  @ViewChild('formulaHost', { static: true }) formulaHost!: ElementRef<HTMLElement>;

  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.render();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.viewReady) {
      this.render();
    }
  }

  private render(): void {
    if (!this.formulaHost?.nativeElement) return;
    katex.render(this.tex || '', this.formulaHost.nativeElement, {
      displayMode: this.displayMode,
      throwOnError: false,
      strict: false,
    });
  }
}
