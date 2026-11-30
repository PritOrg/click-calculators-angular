import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { TrigConverterComponent } from './trig-converter.component';

describe('TrigConverterComponent', () => {
  let component: TrigConverterComponent;
  let fixture: ComponentFixture<TrigConverterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TrigConverterComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrigConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
