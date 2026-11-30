import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { ResistorColorCalculatorComponent } from './resistor-color-calculator.component';

describe('ResistorColorCalculatorComponent', () => {
  let component: ResistorColorCalculatorComponent;
  let fixture: ComponentFixture<ResistorColorCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResistorColorCalculatorComponent],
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

    fixture = TestBed.createComponent(ResistorColorCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate 4-band resistor value', () => {
    component.band1 = '1'; // Brown = 1
    component.band2 = '0'; // Black = 0
    component.band3 = '1'; // Brown = 10 multiplier
    component.band4 = '5'; // Gold = 5% tolerance
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.resistance).toBe(100);
    expect(component.tolerance).toBe(5);
    expect(component.minValue).toBe(95);
    expect(component.maxValue).toBe(105);
  });

  it('should format resistance in kilo-ohms', () => {
    component.band1 = '1';
    component.band2 = '0';
    component.band3 = '2'; // Red = 100 multiplier
    component.band4 = '5';
    component.calculate(false);

    expect(component.resistance).toBe(1000);
    expect(component.formatResistance()).toContain('kΩ');
  });

  it('should format resistance in mega-ohms', () => {
    component.band1 = '1';
    component.band2 = '0';
    component.band3 = '4'; // Yellow = 10000 multiplier
    component.band4 = '5';
    component.calculate(false);

    expect(component.resistance).toBe(100000);
    expect(component.formatResistance()).toContain('kΩ');
  });
});
