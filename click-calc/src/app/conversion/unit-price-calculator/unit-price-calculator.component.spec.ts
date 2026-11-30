import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { UnitPriceCalculatorComponent } from './unit-price-calculator.component';

describe('UnitPriceCalculatorComponent', () => {
  let component: UnitPriceCalculatorComponent;
  let fixture: ComponentFixture<UnitPriceCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UnitPriceCalculatorComponent],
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

    fixture = TestBed.createComponent(UnitPriceCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate unit price for multiple products', () => {
    component.products = [
      { name: 'Product A', price: 100, quantity: 500, unit: 'g', unitPrice: 0, bestValue: false },
      { name: 'Product B', price: 180, quantity: 1000, unit: 'g', unitPrice: 0, bestValue: false },
    ];
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.products[0].unitPrice).toBe(0.2);
    expect(component.products[1].unitPrice).toBe(0.18);
    expect(component.products[1].bestValue).toBeTrue();
  });

  it('should add and remove products', () => {
    expect(component.products.length).toBe(3);
    component.addProduct();
    expect(component.products.length).toBe(4);
    component.removeProduct(0);
    expect(component.products.length).toBe(3);
  });

  it('should identify best value product', () => {
    component.products = [
      { name: 'A', price: 200, quantity: 1000, unit: 'g', unitPrice: 0, bestValue: false },
      { name: 'B', price: 150, quantity: 500, unit: 'g', unitPrice: 0, bestValue: false },
    ];
    component.calculate(false);

    expect(component.products[0].unitPrice).toBe(0.2);
    expect(component.products[1].unitPrice).toBe(0.3);
    expect(component.products[0].bestValue).toBeTrue();
    expect(component.products[1].bestValue).toBeFalse();
  });

  it('should handle invalid product inputs gracefully', () => {
    component.products = [
      { name: 'A', price: 0, quantity: 500, unit: 'g', unitPrice: 0, bestValue: false },
    ];
    component.calculate(false);

    expect(component.products[0].unitPrice).toBe(0);
    expect(component.products[0].bestValue).toBeFalse();
  });
});