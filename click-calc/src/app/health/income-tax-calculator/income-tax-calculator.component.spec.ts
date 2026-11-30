import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TaxEngineService } from '../../services/tax-engine.service';

import { IncomeTaxCalculatorComponent } from './income-tax-calculator.component';

describe('IncomeTaxCalculatorComponent', () => {
  let component: IncomeTaxCalculatorComponent;
  let fixture: ComponentFixture<IncomeTaxCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IncomeTaxCalculatorComponent],
      providers: [
        TaxEngineService,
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

    fixture = TestBed.createComponent(IncomeTaxCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate old regime tax correctly', () => {
    component.grossIncome = 1000000;
    component.deductions80C = 150000;
    component.deductions80D = 25000;
    component.calculateTax(false);

    expect(component.hasResult).toBeTrue();
    expect(component.oldTax).toBeGreaterThan(0);
    expect(component.newTax).toBeGreaterThan(0);
  });

  it('should recommend lower tax regime', () => {
    component.grossIncome = 1000000;
    component.deductions80C = 150000;
    component.deductions80D = 25000;
    component.calculateTax(false);

    expect(['old', 'new']).toContain(component.recommended);
    expect(component.savings).toBeGreaterThanOrEqual(0);
  });

  it('should handle zero income', () => {
    component.grossIncome = 0;
    component.calculateTax(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });

  it('should reject negative income', () => {
    component.grossIncome = -1000;
    component.calculateTax(false);

    expect(component.hasResult).toBeFalse();
  });
});
