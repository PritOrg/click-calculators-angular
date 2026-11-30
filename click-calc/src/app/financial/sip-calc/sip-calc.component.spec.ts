import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { SipCalcComponent } from './sip-calc.component';

describe('SipCalcComponent', () => {
  let component: SipCalcComponent;
  let fixture: ComponentFixture<SipCalcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SipCalcComponent],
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

    fixture = TestBed.createComponent(SipCalcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate SIP future value correctly', () => {
    component.amount = 5000;
    component.rate = 12;
    component.years = 10;
    component.annuityDue = true;
    component.calculateSIP();

    expect(component.hasResult).toBeTrue();
    expect(component.totalInvested).toBe(5000 * 120); // 5000 * 120 months
    expect(component.wealthGained).toBeGreaterThan(0);
    expect(component.result).toBeGreaterThan(component.totalInvested);
  });

  it('should handle zero interest rate', () => {
    component.amount = 1000;
    component.rate = 0;
    component.years = 5;
    component.annuityDue = true;
    component.calculateSIP();

    expect(component.hasResult).toBeTrue();
    expect(component.result).toBe(1000 * 60); // 1000 * 60 months
    expect(component.wealthGained).toBe(0);
  });

  it('should reject invalid inputs', () => {
    component.amount = 0;
    component.rate = 12;
    component.years = 10;
    component.calculateSIP();

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('positive');
  });
});
