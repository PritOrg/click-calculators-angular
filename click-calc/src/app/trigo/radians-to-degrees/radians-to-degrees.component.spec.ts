import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { RadiansToDegreesComponent } from './radians-to-degrees.component';

describe('RadiansToDegreesComponent', () => {
  let component: RadiansToDegreesComponent;
  let fixture: ComponentFixture<RadiansToDegreesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RadiansToDegreesComponent],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadiansToDegreesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
