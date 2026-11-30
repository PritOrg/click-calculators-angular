import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { BmiCalculatorComponent } from './bmi-calculator.component';

describe('BmiCalculatorComponent', () => {
  let component: BmiCalculatorComponent;
  let fixture: ComponentFixture<BmiCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BmiCalculatorComponent],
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

    fixture = TestBed.createComponent(BmiCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate BMI correctly', () => {
    component.height = 175;
    component.weight = 72;
    component.heightUnit = 'cm';
    component.weightUnit = 'kg';
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.bmi).toBeCloseTo(23.51, 1);
  });

  it('should classify BMI as Normal (WHO)', () => {
    component.height = 175;
    component.weight = 70;
    component.bmiStandard = 'who';
    component.calculate(false);

    expect(component.bmiCategory).toBe('Normal');
  });

  it('should classify BMI as Overweight (Asian-Indian)', () => {
    component.height = 175;
    component.weight = 72;
    component.bmiStandard = 'asian-indian';
    component.calculate(false);

    expect(component.bmiCategory).toBe('Overweight');
  });

  it('should reject invalid inputs', () => {
    component.height = 0;
    component.weight = 70;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
