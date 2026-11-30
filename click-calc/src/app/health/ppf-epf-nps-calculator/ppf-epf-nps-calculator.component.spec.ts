import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { PpfEpfNpsCalculatorComponent } from './ppf-epf-nps-calculator.component';

describe('PpfEpfNpsCalculatorComponent', () => {
  let component: PpfEpfNpsCalculatorComponent;
  let fixture: ComponentFixture<PpfEpfNpsCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PpfEpfNpsCalculatorComponent],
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

    fixture = TestBed.createComponent(PpfEpfNpsCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate PPF maturity correctly', () => {
    component.annualContribution = 150000;
    component.years = 15;
    component.interestRate = 7.1;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.maturityValue).toBeGreaterThan(component.totalInvested);
    expect(component.interestEarned).toBeGreaterThan(0);
  });

  it('should handle zero interest rate', () => {
    component.annualContribution = 100000;
    component.years = 10;
    component.interestRate = 0;
    component.calculate(false);

    expect(component.maturityValue).toBe(component.annualContribution * component.years);
    expect(component.interestEarned).toBe(0);
  });

  it('should reject invalid inputs', () => {
    component.annualContribution = 0;
    component.years = 15;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('positive');
  });

  it('should switch scheme correctly', () => {
    component.selectScheme('epf');
    expect(component.scheme).toBe('epf');
    expect(component.interestRate).toBe(8.25);
  });
});
