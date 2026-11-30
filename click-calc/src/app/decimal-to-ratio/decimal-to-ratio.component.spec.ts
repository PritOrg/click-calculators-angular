import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { DecimalToRatioComponent } from './decimal-to-ratio.component';

describe('DecimalToRatioComponent', () => {
  let component: DecimalToRatioComponent;
  let fixture: ComponentFixture<DecimalToRatioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DecimalToRatioComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DecimalToRatioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
