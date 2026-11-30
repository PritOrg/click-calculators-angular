import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { LongDivisionComponent } from './long-division.component';

describe('LongDivisionComponent', () => {
  let component: LongDivisionComponent;
  let fixture: ComponentFixture<LongDivisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LongDivisionComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LongDivisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
