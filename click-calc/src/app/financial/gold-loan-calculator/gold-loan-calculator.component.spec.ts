import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { GoldLoanCalculatorComponent } from './gold-loan-calculator.component';

describe('GoldLoanCalculatorComponent', () => {
  let component: GoldLoanCalculatorComponent;
  let fixture: ComponentFixture<GoldLoanCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GoldLoanCalculatorComponent],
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

    fixture = TestBed.createComponent(GoldLoanCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate gold loan eligibility correctly', () => {
    component.weight = 100;
    component.weightUnit = 'grams';
    component.purity = '22K';
    component.goldRatePerGram = 5500;
    component.ltvPercent = 75;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.pureGoldWeight).toBeCloseTo(91.6, 1);
    expect(component.goldValue).toBeCloseTo(503800, 0);
    expect(component.loanEligible).toBeCloseTo(377850, 0);
  });

  it('should calculate EMI correctly', () => {
    component.weight = 100;
    component.weightUnit = 'grams';
    component.purity = '22K';
    component.goldRatePerGram = 5500;
    component.ltvPercent = 75;
    component.interestRate = 9;
    component.tenureMonths = 12;
    component.calculate(false);

    expect(component.emi).toBeGreaterThan(0);
    expect(component.totalInterest).toBeGreaterThan(0);
    expect(component.totalRepayment).toBeGreaterThan(component.loanEligible);
  });

  it('should reject invalid inputs', () => {
    component.weight = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });

  it('should convert tola to grams', () => {
    component.weight = 1;
    component.weightUnit = 'tola';
    component.purity = '24K';
    component.goldRatePerGram = 5500;
    component.calculate(false);

    expect(component.pureGoldWeight).toBeCloseTo(11.6638 * 0.999, 2);
  });
});
