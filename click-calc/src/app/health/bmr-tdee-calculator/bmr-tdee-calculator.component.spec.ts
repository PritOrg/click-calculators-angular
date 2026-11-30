import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { BmrTdeeCalculatorComponent } from './bmr-tdee-calculator.component';

describe('BmrTdeeCalculatorComponent', () => {
  let component: BmrTdeeCalculatorComponent;
  let fixture: ComponentFixture<BmrTdeeCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BmrTdeeCalculatorComponent],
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

    fixture = TestBed.createComponent(BmrTdeeCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate BMR correctly (Mifflin-St Jeor, male)', () => {
    component.age = 30;
    component.gender = 'male';
    component.height = 175;
    component.weight = 72;
    component.activityLevel = 'moderate';
    component.equation = 'mifflin';
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.bmr).toBeGreaterThan(0);
    expect(component.tdee).toBeGreaterThan(component.bmr);
  });

  it('should calculate BMR correctly (Mifflin-St Jeor, female)', () => {
    component.age = 25;
    component.gender = 'female';
    component.height = 160;
    component.weight = 55;
    component.activityLevel = 'sedentary';
    component.equation = 'mifflin';
    component.calculate(false);

    expect(component.bmr).toBeGreaterThan(0);
    expect(component.tdee).toBeGreaterThan(component.bmr);
  });

  it('should calculate weight loss calories', () => {
    component.age = 30;
    component.gender = 'male';
    component.height = 175;
    component.weight = 72;
    component.activityLevel = 'moderate';
    component.calculate(false);

    expect(component.weightLoss).toBe(component.tdee - 500);
    expect(component.weightGain).toBe(component.tdee + 500);
  });

  it('should reject invalid inputs', () => {
    component.age = 0;
    component.height = 175;
    component.weight = 70;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
