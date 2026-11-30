import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { RightTriangleComponent } from './right-triangle.component';

describe('RightTriangleComponent', () => {
  let component: RightTriangleComponent;
  let fixture: ComponentFixture<RightTriangleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RightTriangleComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RightTriangleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
