import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { MarkupMarginCalculatorComponent } from './markup-margin-calculator.component';

describe('MarkupMarginCalculatorComponent', () => {
  let component: MarkupMarginCalculatorComponent;
  let fixture: ComponentFixture<MarkupMarginCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MarkupMarginCalculatorComponent],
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

    fixture = TestBed.createComponent(MarkupMarginCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate markup from cost and markup percent', () => {
    component.cost = 100;
    component.markupPercent = 50;
    component.calculateFrom = 'cost-markup';
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.price).toBe(150);
    expect(component.profit).toBe(50);
    expect(component.marginPercent).toBeCloseTo(33.33, 1);
  });

  it('should calculate markup from cost and price', () => {
    component.cost = 100;
    component.price = 150;
    component.calculateFrom = 'cost-price';
    component.calculate(false);

    expect(component.profit).toBe(50);
    expect(component.markupPercent).toBe(50);
    expect(component.marginPercent).toBeCloseTo(33.33, 1);
  });

  it('should reject invalid cost', () => {
    component.cost = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });

  it('should reject price less than cost', () => {
    component.cost = 100;
    component.price = 50;
    component.calculateFrom = 'cost-price';
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('greater');
  });
});
