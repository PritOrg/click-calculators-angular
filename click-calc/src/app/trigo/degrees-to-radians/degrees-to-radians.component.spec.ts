import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { DegreesToRadiansComponent } from './degrees-to-radians.component';

describe('DegreesToRadiansComponent', () => {
  let component: DegreesToRadiansComponent;
  let fixture: ComponentFixture<DegreesToRadiansComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DegreesToRadiansComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DegreesToRadiansComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
