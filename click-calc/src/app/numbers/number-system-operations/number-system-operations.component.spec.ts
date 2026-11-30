import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { NumberSystemOperationsComponent } from './number-system-operations.component';

describe('NumberSystemOperationsComponent', () => {
  let component: NumberSystemOperationsComponent;
  let fixture: ComponentFixture<NumberSystemOperationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NumberSystemOperationsComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NumberSystemOperationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
