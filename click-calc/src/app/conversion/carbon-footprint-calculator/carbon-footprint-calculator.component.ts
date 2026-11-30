import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocaleService } from '../../services/locale.service';
import { NumberFormatterService } from '../../services/number-formatter.service';

@Component({
  selector: 'app-carbon-footprint-calculator',
  standalone: false,
  templateUrl: './carbon-footprint-calculator.component.html',
  styleUrl: './carbon-footprint-calculator.component.css',
})
export class CarbonFootprintCalculatorComponent implements OnInit {
  private localeService = inject(LocaleService);
  private numberFormatter = inject(NumberFormatterService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  locale = this.localeService.getLocale();
  currency = this.locale.currency;

  householdSize = 4;
  electricityKwh = 300;
  vehicleKm = 1000;
  flightsHours = 5;
  dietType: 'vegetarian' | 'non-vegetarian' | 'vegan' = 'non-vegetarian';

  totalEmissions = 0;
  perCapita = 0;
  homeEmissions = 0;
  transportEmissions = 0;
  travelEmissions = 0;
  foodEmissions = 0;
  hasResult = false;
  errorMessage?: string;

  copyText = '';
  shareUrl = '';
  readonly Math = Math;

  readonly formulaTex = '\\text{Emissions} = \\sum(\\text{Activity} \\times \\text{Emission Factor})';
  substitutedTex = '';
  methodName = 'Carbon Footprint Calculator';
  methodComplexity = 'O(1)';
  methodExplanation =
    'Carbon footprint calculates CO₂ equivalent emissions from home energy, transport, travel, and food. Uses country-specific emission factors.';

  commonMistake =
    'Carbon footprint includes CO₂, methane, and nitrous oxide (CO₂e), not just CO₂. Food emissions vary dramatically by diet type.';

  realWorldExample =
    'India: 4-person household, 300 kWh electricity, 1000 km driving, 5 hr flights, non-veg diet: ~4.2 tons CO₂e/year.';

  ngOnInit(): void {
    this.localeService.locale$.subscribe((loc) => {
      this.locale = loc;
      this.currency = loc.currency;
      this.calculate(false);
    });

    const params = this.route.snapshot.queryParams;
    if (params) {
      const hs = Number(params['hs']);
      const elec = Number(params['elec']);
      const km = Number(params['km']);
      if (hs > 0) this.householdSize = hs;
      if (elec > 0) this.electricityKwh = elec;
      if (km > 0) this.vehicleKm = km;
      this.calculate(false);
    } else {
      this.calculate(true);
    }
  }

  reset(): void {
    this.householdSize = 4;
    this.electricityKwh = 300;
    this.vehicleKm = 1000;
    this.flightsHours = 5;
    this.dietType = 'non-vegetarian';
    this.calculate(true);
  }

  onInputChange(): void {
    this.calculate(true);
  }

  calculate(syncUrl = true): void {
    if (!this.householdSize || this.householdSize <= 0) {
      this.totalEmissions = 0;
      this.hasResult = false;
      this.errorMessage = 'Please enter valid household size.';
      return;
    }

    this.errorMessage = undefined;

    // Emission factors (kg CO₂e per unit)
    const elecFactor = this.locale.code === 'en-IN' ? 0.82 : 0.4; // India grid is coal-heavy
    const vehicleFactor = 0.21; // kg CO₂e per km
    const flightFactor = 90; // kg CO₂e per hour
    const dietFactors: Record<string, number> = {
      vegan: 1.5,
      vegetarian: 2.5,
      'non-vegetarian': 6.0,
    };

    this.homeEmissions = (this.electricityKwh * elecFactor) / 1000; // tons
    this.transportEmissions = (this.vehicleKm * vehicleFactor) / 1000; // tons
    this.travelEmissions = (this.flightsHours * flightFactor) / 1000; // tons
    this.foodEmissions = (dietFactors[this.dietType] * this.householdSize) / 1000; // tons

    this.totalEmissions = this.homeEmissions + this.transportEmissions + this.travelEmissions + this.foodEmissions;
    this.perCapita = this.totalEmissions / this.householdSize;
    this.hasResult = true;

    this.substitutedTex = `\\text{Total} = \\frac{${this.electricityKwh} \\times 0.82 + ${this.vehicleKm} \\times 0.21 + ${this.flightsHours} \\times 90}{1000} + \\text{food} = ${this.totalEmissions.toFixed(2)} \\text{ tons CO}_2\\text{e}`;

    this.copyText = `Household: ${this.householdSize} | Electricity: ${this.electricityKwh} kWh | Driving: ${this.vehicleKm} km | Flights: ${this.flightsHours} hr | Diet: ${this.dietType} | Total: ${this.totalEmissions.toFixed(2)} tons CO₂e | Per Capita: ${this.perCapita.toFixed(2)} tons`;

    this.shareUrl = this.buildShareUrl();

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: {
          hs: this.householdSize,
          elec: this.electricityKwh,
          km: this.vehicleKm,
          locale: this.locale.code,
        },
        replaceUrl: true,
      });
    }
  }

  private buildShareUrl(): string {
    const base = window.location.origin + window.location.pathname;
    const searchParams = new URLSearchParams();
    searchParams.set('locale', this.locale.code);
    searchParams.set('hs', String(this.householdSize));
    searchParams.set('elec', String(this.electricityKwh));
    searchParams.set('km', String(this.vehicleKm));
    return `${base}?${searchParams.toString()}`;
  }

  formatNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatNumber(value, decimals);
  }

  formatLargeNumber(value: number, decimals: number = 2): string {
    return this.numberFormatter.formatLargeNumber(value, decimals);
  }

  numberSystemHint(): string {
    return this.locale.numberSystem === 'indian' ? '(lakhs/crores)' : '(millions/billions)';
  }

  getDietLabel(): string {
    const map: Record<string, string> = {
      vegan: 'Vegan',
      vegetarian: 'Vegetarian',
      'non-vegetarian': 'Non-Vegetarian',
    };
    return map[this.dietType] || this.dietType;
  }
}
