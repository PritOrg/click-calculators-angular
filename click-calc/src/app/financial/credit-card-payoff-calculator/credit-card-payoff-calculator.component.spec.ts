import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { CreditCardPayoffCalculatorComponent } from './credit-card-payoff-calculator.component';

describe('CreditCardPayoffCalculatorComponent', () => {
  let component: CreditCardPayoffCalculatorComponent;
  let fixture: ComponentFixture<CreditCardPayoffCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreditCardPayoffCalculatorComponent],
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

    fixture = TestBed.createComponent(CreditCardPayoffCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate payoff time correctly', () => {
    component.balance = 50000;
    component.apr = 36;
    component.monthlyPayment = 2000;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.monthsToPayoff).toBeGreaterThan(0);
    expect(component.totalInterest).toBeGreaterThan(0);
  });

  it('should reject payment less than monthly interest', () => {
    component.balance = 50000;
    component.apr = 36;
    component.monthlyPayment = 100; // Less than monthly interest of 1500
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('exceed');
  });

  it('should reject invalid inputs', () => {
    component.balance = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
