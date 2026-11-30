import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { LandAreaConverterComponent } from './land-area-converter.component';

describe('LandAreaConverterComponent', () => {
  let component: LandAreaConverterComponent;
  let fixture: ComponentFixture<LandAreaConverterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LandAreaConverterComponent],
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

    fixture = TestBed.createComponent(LandAreaConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should convert sq ft to sq meters', () => {
    component.value = 1000;
    component.fromUnit = 'sq-ft';
    component.toUnit = 'sq-m';
    component.calculate(false);

    expect(component.hasResult).toBeTrue();
    expect(component.result).toBeCloseTo(92.903, 2);
  });

  it('should convert acre to sq ft', () => {
    component.value = 1;
    component.fromUnit = 'acre';
    component.toUnit = 'sq-ft';
    component.calculate(false);

    expect(component.result).toBeCloseTo(43560, 0);
  });

  it('should convert bigha UP to sq ft', () => {
    component.value = 1;
    component.fromUnit = 'bigha-up';
    component.toUnit = 'sq-ft';
    component.calculate(false);

    expect(component.result).toBeCloseTo(27000, 0);
  });

  it('should reject invalid inputs', () => {
    component.value = 0;
    component.calculate(false);

    expect(component.hasResult).toBeFalse();
    expect(component.errorMessage).toContain('valid');
  });
});
