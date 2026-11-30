import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { InflationCalculatorComponent } from './inflation-calculator.component';

describe('InflationCalculatorComponent', () => {
  let component: InflationCalculatorComponent;
  let fixture: ComponentFixture<InflationCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InflationCalculatorComponent],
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

    fixture = TestBed.createComponent(InflationCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate inflation-adjusted amount', () => {
    component.amount = 100000;
    component.startYear = 2010;
    component.endYear = 2024;
    component.useCustomRate = false;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.inflatedAmount).toBeGreaterThan(component.amount);
    expect(component.totalInflationPercent).toBeGreaterThan(0);
  });

  it('should use custom inflation rate', () => {
    component.amount = 100000;
    component.startYear = 2010;
    component.endYear = 2020;
    component.useCustomRate = true;
    component.customInflationRate = 6;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    const expected = 100000 * Math.pow(1.06, 10);
    expect(component.inflatedAmount).toBeCloseTo(expected, 0);
  });

  it('should reject invalid inputs', () => {
    component.amount = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
