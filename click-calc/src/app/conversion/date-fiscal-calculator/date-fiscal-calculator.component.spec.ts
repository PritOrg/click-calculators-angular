import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { DateFiscalCalculatorComponent } from './date-fiscal-calculator.component';

describe('DateFiscalCalculatorComponent', () => {
  let component: DateFiscalCalculatorComponent;
  let fixture: ComponentFixture<DateFiscalCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DateFiscalCalculatorComponent],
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

    fixture = TestBed.createComponent(DateFiscalCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate date difference correctly', () => {
    component.startDate = '2024-01-01';
    component.endDate = '2024-01-10';
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.daysDiff).toBe(9);
  });

  it('should calculate fiscal year for India (Apr-Mar)', () => {
    component.startDate = '2024-06-01';
    component.endDate = '2024-06-15';
    component.calculate(false);

    expect(component.fiscalYear).toBe('FY 2024-25');
  });

  it('should reject end date before start date', () => {
    component.startDate = '2024-01-10';
    component.endDate = '2024-01-01';
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('after');
  });

  it('should reject missing dates', () => {
    component.startDate = '';
    component.endDate = '2024-01-10';
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('both');
  });
});
