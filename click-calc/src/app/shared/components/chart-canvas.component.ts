import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import Chart, { ChartConfiguration } from 'chart.js/auto';

/**
 * ChartCanvasComponent — reusable Chart.js wrapper for financial, statistical,
 * and mathematical visualizations with automatic cleanup and dark-mode awareness.
 */
@Component({
  selector: 'app-chart-canvas',
  standalone: false,
  template: `
    <div class="relative w-full" [style.height.px]="height">
      <canvas #chartCanvas></canvas>
    </div>
  `,
})
export class ChartCanvasComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() config?: ChartConfiguration;
  @Input() height = 260;

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.viewReady) {
      this.renderChart();
    }
  }

  private renderChart(): void {
    if (!this.config || !this.chartCanvas?.nativeElement) return;
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.chart) {
      this.chart.destroy();
    }

    try {
      this.chart = new Chart(ctx, this.config);
    } catch {
      // Gracefully ignore canvas errors in headless environments without 2D context
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
