import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { EmiCalculatorComponent } from './emi-calculator.component';

describe('EmiCalculatorComponent', () => {
  let component: EmiCalculatorComponent;
  let fixture: ComponentFixture<EmiCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EmiCalculatorComponent],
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
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(EmiCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate EMI correctly', () => {
    component.loanAmount = 500000;
    component.annualInterestRate = 7.5;
    component.loanTenure = 5;
    component.calculateEMI();

    expect(component.hasResult).toBeTrue();
    expect(component.emi).toBeGreaterThan(0);
    expect(component.totalPayment).toBeGreaterThan(component.loanAmount);
    expect(component.totalInterest).toBeGreaterThan(0);
    expect(component.totalMonths).toBe(60);
  });

  it('should handle zero interest rate', () => {
    component.loanAmount = 100000;
    component.annualInterestRate = 0;
    component.loanTenure = 5;
    component.calculateEMI();

    expect(component.hasResult).toBeTrue();
    expect(component.emi).toBe(100000 / 60);
    expect(component.totalInterest).toBe(0);
  });

  it('should reject invalid inputs', () => {
    component.loanAmount = 0;
    component.annualInterestRate = 7.5;
    component.loanTenure = 5;
    component.calculateEMI();

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('positive');
  });
});
