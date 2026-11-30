import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { NumberSystemConverterComponent } from './number-system-converter.component';

describe('NumberSystemConverterComponent', () => {
  let component: NumberSystemConverterComponent;
  let fixture: ComponentFixture<NumberSystemConverterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NumberSystemConverterComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NumberSystemConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
