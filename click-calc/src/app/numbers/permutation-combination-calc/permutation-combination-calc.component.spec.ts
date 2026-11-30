import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { PermutationCombinationCalcComponent } from './permutation-combination-calc.component';

describe('PermutationCombinationCalcComponent', () => {
  let component: PermutationCombinationCalcComponent;
  let fixture: ComponentFixture<PermutationCombinationCalcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PermutationCombinationCalcComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PermutationCombinationCalcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
