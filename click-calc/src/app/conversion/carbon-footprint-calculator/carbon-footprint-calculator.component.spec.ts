import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { CarbonFootprintCalculatorComponent } from './carbon-footprint-calculator.component';

describe('CarbonFootprintCalculatorComponent', () => {
  let component: CarbonFootprintCalculatorComponent;
  let fixture: ComponentFixture<CarbonFootprintCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CarbonFootprintCalculatorComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CarbonFootprintCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate carbon footprint correctly', () => {
    component.householdSize = 4;
    component.electricityKwh = 300;
    component.vehicleKm = 1000;
    component.flightsHours = 5;
    component.dietType = 'non-vegetarian';
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.totalEmissions).toBeGreaterThan(0);
    expect(component.perCapita).toBe(component.totalEmissions / component.householdSize);
  });

  it('should calculate per capita emissions', () => {
    component.householdSize = 2;
    component.electricityKwh = 200;
    component.calculate(false);

    expect(component.perCapita).toBe(component.totalEmissions / 2);
  });

  it('should reject invalid household size', () => {
    component.householdSize = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });

  it('should use different diet emission factors', () => {
    component.householdSize = 1;
    component.dietType = 'vegan';
    component.calculate(false);
    const veganEmissions = component.foodEmissions;

    component.dietType = 'non-vegetarian';
    component.calculate(false);
    const nonVegEmissions = component.foodEmissions;

    expect(nonVegEmissions).toBeGreaterThan(veganEmissions);
  });
});
