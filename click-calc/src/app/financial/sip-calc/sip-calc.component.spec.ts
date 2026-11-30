import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { SipCalcComponent } from './sip-calc.component';

describe('SipCalcComponent', () => {
  let component: SipCalcComponent;
  let fixture: ComponentFixture<SipCalcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SipCalcComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SipCalcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
