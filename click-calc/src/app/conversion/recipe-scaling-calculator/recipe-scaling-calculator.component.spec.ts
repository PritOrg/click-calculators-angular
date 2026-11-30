import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { RecipeScalingCalculatorComponent } from './recipe-scaling-calculator.component';

describe('RecipeScalingCalculatorComponent', () => {
  let component: RecipeScalingCalculatorComponent;
  let fixture: ComponentFixture<RecipeScalingCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RecipeScalingCalculatorComponent],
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

    fixture = TestBed.createComponent(RecipeScalingCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should scale recipe correctly', () => {
    component.originalAmount = 500;
    component.originalServings = 4;
    component.targetServings = 8;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.scaleFactor).toBe(2);
    expect(component.scaledAmount).toBe(1000);
  });

  it('should scale down correctly', () => {
    component.originalAmount = 1000;
    component.originalServings = 8;
    component.targetServings = 4;
    component.calculate(false);

    expect(component.scaleFactor).toBe(0.5);
    expect(component.scaledAmount).toBe(500);
  });

  it('should reject invalid inputs', () => {
    component.originalAmount = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
