import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { OhmsLawCalculatorComponent } from './ohms-law-calculator.component';

describe('OhmsLawCalculatorComponent', () => {
  let component: OhmsLawCalculatorComponent;
  let fixture: ComponentFixture<OhmsLawCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OhmsLawCalculatorComponent],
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

    fixture = TestBed.createComponent(OhmsLawCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate voltage from current and resistance', () => {
    component.knownValues = 'current-resistance';
    component.current = 2;
    component.resistance = 10;
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.calculatedVoltage).toBe(20);
    expect(component.calculatedPower).toBe(40);
  });

  it('should calculate current from voltage and resistance', () => {
    component.knownValues = 'voltage-resistance';
    component.voltage = 12;
    component.resistance = 4;
    component.calculate(false);

    expect(component.calculatedCurrent).toBe(3);
    expect(component.calculatedPower).toBe(36);
  });

  it('should calculate resistance from voltage and current', () => {
    component.knownValues = 'voltage-current';
    component.voltage = 12;
    component.current = 3;
    component.calculate(false);

    expect(component.calculatedResistance).toBe(4);
  });

  it('should calculate power from voltage and power', () => {
    component.knownValues = 'voltage-power';
    component.voltage = 12;
    component.power = 36;
    component.calculate(false);

    expect(component.calculatedCurrent).toBe(3);
    expect(component.calculatedResistance).toBe(4);
  });

  it('should reject invalid inputs', () => {
    component.knownValues = 'voltage-resistance';
    component.voltage = 0;
    component.resistance = 4;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('voltage');
  });
});
