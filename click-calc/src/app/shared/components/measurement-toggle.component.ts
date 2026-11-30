import { Component, Output, EventEmitter } from '@angular/core';
import { UnitSystem } from '../../shared/interfaces/locale.interfaces';
import { LocaleService } from '../../services/locale.service';

/**
 * MeasurementToggleComponent — switches between metric, imperial, dual,
 * and Indian-regional measurement systems.
 */
@Component({
  selector: 'app-measurement-toggle',
  standalone: false,
  templateUrl: './measurement-toggle.component.html',
  styleUrl: './measurement-toggle.component.css',
})
export class MeasurementToggleComponent {
  @Output() systemChange = new EventEmitter<UnitSystem>();

  systems: { id: UnitSystem; label: string }[] = [
    { id: 'metric', label: 'Metric' },
    { id: 'imperial', label: 'Imperial' },
    { id: 'dual', label: 'Dual' },
    { id: 'indian-regional', label: 'India' },
  ];

  activeSystem: UnitSystem = 'metric';

  constructor(private localeService: LocaleService) {
    this.activeSystem = this.localeService.getLocale().measurementSystem ?? 'metric';
  }

  get activeSystemLabel(): string {
    const sys = this.systems.find((s) => s.id === this.activeSystem);
    return sys ? sys.label : String(this.activeSystem);
  }

  selectSystem(id: UnitSystem): void {
    this.activeSystem = id;
    this.systemChange.emit(id);
  }
}
