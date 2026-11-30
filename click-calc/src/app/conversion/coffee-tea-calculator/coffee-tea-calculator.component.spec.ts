import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { CoffeeTeaCalculatorComponent } from './coffee-tea-calculator.component';

describe('CoffeeTeaCalculatorComponent', () => {
  let component: CoffeeTeaCalculatorComponent;
  let fixture: ComponentFixture<CoffeeTeaCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CoffeeTeaCalculatorComponent],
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

    fixture = TestBed.createComponent(CoffeeTeaCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate coffee brew ratio correctly', () => {
    component.dose = 15;
    component.ratio = 16;
    component.cups = 1;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.coffeeDose).toBe(15);
    expect(component.waterAmount).toBe(240);
    expect(component.yieldAmount).toBe(255);
  });

  it('should scale by cups', () => {
    component.dose = 18;
    component.ratio = 2;
    component.cups = 2;
    component.calculate(false);

    expect(component.coffeeDose).toBe(36);
    expect(component.waterAmount).toBe(72);
  });

  it('should switch beverage type', () => {
    component.selectBeverage('tea');
    expect(component.beverage).toBe('tea');
    expect(component.ratio).toBe(50);
  });

  it('should reject invalid inputs', () => {
    component.dose = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
