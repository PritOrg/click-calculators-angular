import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { GstCalculatorComponent } from './gst-calculator.component';

describe('GstCalculatorComponent', () => {
  let component: GstCalculatorComponent;
  let fixture: ComponentFixture<GstCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GstCalculatorComponent],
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

    fixture = TestBed.createComponent(GstCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate GST exclusive correctly', () => {
    component.amount = 10000;
    component.gstRate = 18;
    component.isInclusive = false;
    component.calculateGST(false);

    expect(component.hasResult).toBeTrue();
    expect(component.baseAmount).toBe(10000);
    expect(component.totalTax).toBe(1800);
    expect(component.cgst).toBe(900);
    expect(component.sgst).toBe(900);
    expect(component.igst).toBe(0);
    expect(component.result).toBe(11800);
  });

  it('should calculate GST inclusive correctly', () => {
    component.amount = 11800;
    component.gstRate = 18;
    component.isInclusive = true;
    component.calculateGST(false);

    expect(component.hasResult).toBeTrue();
    expect(component.baseAmount).toBeCloseTo(10000, 0);
    expect(component.totalTax).toBeCloseTo(1800, 0);
  });

  it('should calculate IGST for inter-state', () => {
    component.amount = 10000;
    component.gstRate = 18;
    component.isInterState = true;
    component.calculateGST(false);

    expect(component.igst).toBe(1800);
    expect(component.cgst).toBe(0);
    expect(component.sgst).toBe(0);
  });

  it('should reject invalid amount', () => {
    component.amount = 0;
    component.calculateGST(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('positive');
  });
});
