import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CalculatorItem, CalculatorRegistryService } from '../../services/calculator-registry.service';

/**
 * CommandPaletteComponent — global Cmd/Ctrl+K quick-jump modal
 * powered by Fuse.js via CalculatorRegistryService.
 */
@Component({
  selector: 'app-command-palette',
  standalone: false,
  template: `
    <div
      *ngIf="isOpen"
      class="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-20 backdrop-blur-sm"
      (click)="close()"
      role="dialog"
      aria-modal="true"
      aria-label="Calculator Command Palette"
    >
      <div class="studio-card w-full max-w-xl overflow-hidden shadow-2xl" (click)="$event.stopPropagation()">
        <div class="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <mat-icon class="text-slate-400" aria-hidden="true">search</mat-icon>
          <input
            #searchBox
            type="text"
            [(ngModel)]="query"
            (ngModelChange)="onQueryChange()"
            placeholder="Jump to any calculator (e.g. EMI, Prime, Triangle, BMI)..."
            class="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            aria-label="Search calculators"
          />
          <kbd class="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] text-slate-500 dark:border-slate-600">
            ESC
          </kbd>
        </div>

        <div class="max-h-80 overflow-y-auto p-2">
          <div *ngIf="results.length === 0" class="py-8 text-center text-sm text-slate-500">
            No calculators match "{{ query }}".
          </div>

          <button
            *ngFor="let item of results; let i = index"
            type="button"
            (click)="navigate(item.route)"
            [class.bg-sky-50]="i === activeIndex"
            [class.dark:bg-sky-950/40]="i === activeIndex"
            class="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70"
          >
            <div class="flex items-center gap-3">
              <div
                class="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]" aria-hidden="true">{{ item.icon }}</mat-icon>
              </div>
              <div>
                <div class="text-sm font-medium">{{ item.name }}</div>
                <div class="text-xs text-slate-500 dark:text-slate-400">{{ item.description }}</div>
              </div>
            </div>
            <span
              class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {{ item.category }}
            </span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CommandPaletteComponent {
  @Input() isOpen = false;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('searchBox') searchBox?: ElementRef<HTMLInputElement>;

  query = '';
  results: CalculatorItem[] = [];
  activeIndex = 0;

  constructor(
    private registry: CalculatorRegistryService,
    private router: Router
  ) {
    this.results = this.registry.getFeatured();
  }

  open(): void {
    this.isOpen = true;
    this.query = '';
    this.results = this.registry.getFeatured();
    this.activeIndex = 0;
    setTimeout(() => this.searchBox?.nativeElement.focus(), 20);
  }

  close(): void {
    this.isOpen = false;
    this.closed.emit();
  }

  onQueryChange(): void {
    this.results = this.query.trim() ? this.registry.search(this.query) : this.registry.getFeatured();
    this.activeIndex = 0;
  }

  navigate(route: string): void {
    this.router.navigate([route]);
    this.close();
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
      return;
    }

    if (!this.isOpen) return;

    if (event.key === 'Escape') {
      this.close();
    } else if (event.key === 'ArrowDown' && this.results.length > 0) {
      event.preventDefault();
      this.activeIndex = (this.activeIndex + 1) % this.results.length;
    } else if (event.key === 'ArrowUp' && this.results.length > 0) {
      event.preventDefault();
      this.activeIndex = (this.activeIndex - 1 + this.results.length) % this.results.length;
    } else if (event.key === 'Enter' && this.results[this.activeIndex]) {
      event.preventDefault();
      this.navigate(this.results[this.activeIndex].route);
    }
  }
}
