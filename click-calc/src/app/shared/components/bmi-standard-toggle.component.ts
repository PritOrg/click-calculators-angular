import { Component, Output, EventEmitter } from '@angular/core';
import { LocaleService } from '../../services/locale.service';

/**
 * BMIToggleComponent — switches between WHO standard BMI cutoffs and
 * Asian-Indian BMI cutoffs (lower thresholds for Indian phenotype).
 */
@Component({
  selector: 'app-bmi-standard-toggle',
  standalone: false,
  template: `
    <div
      class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/60 dark:bg-slate-800/60 p-1 backdrop-blur dark:border-slate-700/40"
    >
      <button
        *ngFor="let std of standards"
        type="button"
        (click)="selectStandard(std.id)"
        [class.active]="std.id === activeStandard"
        class="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors
               active:bg-sky-600 active:text-white active:shadow-sm
               hover:bg-slate-100 dark:hover:bg-slate-700/50"
        [attr.aria-label]="std.label"
        [attr.aria-pressed]="std.id === activeStandard"
      >
        <span class="font-bold">{{ std.short }}</span>
      </button>
    </div>

    <div class="mt-1 flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
      <span>{{ activeStandardLabel }}</span>
      <span class="text-slate-400">•</span>
      <span>{{ activeStandardNormal }}</span>
    </div>
  `,
})
export class BMIToggleComponent {
  @Output() standardChange = new EventEmitter<'who' | 'asian-indian'>();

  standards: { id: 'who' | 'asian-indian'; label: string; short: string; normal: string }[] = [
    { id: 'who', label: 'WHO Standard', short: 'WHO', normal: '18.5–24.9' },
    { id: 'asian-indian', label: 'Asian-Indian', short: 'IN', normal: '18.5–22.9' },
  ];

  activeStandard: 'who' | 'asian-indian' = 'who';

  constructor(private localeService: LocaleService) {
    this.activeStandard = this.localeService.getLocale().bmiStandard;
  }

  get activeStandardLabel(): string {
    const found = this.standards.find((s) => s.id === this.activeStandard);
    return found ? found.label : String(this.activeStandard);
  }

  get activeStandardNormal(): string {
    const found = this.standards.find((s) => s.id === this.activeStandard);
    return found ? found.normal : '';
  }

  selectStandard(id: 'who' | 'asian-indian'): void {
    this.activeStandard = id;
    this.standardChange.emit(id);
  }
}
