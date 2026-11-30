import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { MatricesCalcComponent } from './matrices-calc.component';

describe('MatricesCalcComponent', () => {
  let component: MatricesCalcComponent;
  let fixture: ComponentFixture<MatricesCalcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MatricesCalcComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatricesCalcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
