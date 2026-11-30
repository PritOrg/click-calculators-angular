import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { ComplementaryAngleComponent } from './complementary-angle.component';

describe('ComplementaryAngleComponent', () => {
  let component: ComplementaryAngleComponent;
  let fixture: ComponentFixture<ComplementaryAngleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ComplementaryAngleComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplementaryAngleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
