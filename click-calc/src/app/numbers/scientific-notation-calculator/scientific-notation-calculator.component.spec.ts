import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { ScientificNotationCalculatorComponent } from './scientific-notation-calculator.component';

describe('ScientificNotationCalculatorComponent', () => {
  let component: ScientificNotationCalculatorComponent;
  let fixture: ComponentFixture<ScientificNotationCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ScientificNotationCalculatorComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScientificNotationCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
