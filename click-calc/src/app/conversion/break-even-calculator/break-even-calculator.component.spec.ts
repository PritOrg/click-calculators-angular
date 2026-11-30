import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { BreakEvenCalculatorComponent } from './break-even-calculator.component';

describe('BreakEvenCalculatorComponent', () => {
  let component: BreakEvenCalculatorComponent;
  let fixture: ComponentFixture<BreakEvenCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BreakEvenCalculatorComponent],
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

    fixture = TestBed.createComponent(BreakEvenCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate break-even point correctly', () => {
    component.fixedCosts = 50000;
    component.variableCostPerUnit = 20;
    component.pricePerUnit = 50;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.contributionMargin).toBe(30);
    expect(component.breakEvenUnits).toBe(1667);
    expect(component.breakEvenRevenue).toBe(83350);
  });

  it('should calculate margin of safety', () => {
    component.fixedCosts = 50000;
    component.variableCostPerUnit = 20;
    component.pricePerUnit = 50;
    component.expectedMonthlySales = 5000;
    component.calculate(false);

    expect(component.marginOfSafety).toBeCloseTo(3333, 1);
    expect(component.marginOfSafetyPercent).toBeCloseTo(66.67, 1);
  });

  it('should reject price less than variable cost', () => {
    component.fixedCosts = 50000;
    component.variableCostPerUnit = 60;
    component.pricePerUnit = 50;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('greater');
  });

  it('should reject invalid inputs', () => {
    component.fixedCosts = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
