import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { LargeNumberCalcComponent } from './large-number-calc.component';

describe('LargeNumberCalcComponent', () => {
  let component: LargeNumberCalcComponent;
  let fixture: ComponentFixture<LargeNumberCalcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LargeNumberCalcComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LargeNumberCalcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
