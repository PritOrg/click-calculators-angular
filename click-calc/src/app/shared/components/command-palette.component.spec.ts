import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { CommandPaletteComponent } from './command-palette.component';

describe('CommandPaletteComponent', () => {
  let component: CommandPaletteComponent;
  let fixture: ComponentFixture<CommandPaletteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommandPaletteComponent],
      imports: [RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CommandPaletteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should toggle open on Ctrl+K and close on Escape', () => {
    expect(component.isOpen).toBeFalse();

    const ctrlK = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true });
    component.onKeydown(ctrlK);
    expect(component.isOpen).toBeTrue();

    const esc = new KeyboardEvent('keydown', { key: 'Escape' });
    component.onKeydown(esc);
    expect(component.isOpen).toBeFalse();
  });

  it('should filter calculators when query changes', () => {
    component.query = 'emi';
    component.onQueryChange();
    expect(component.results.some((r) => r.name.toLowerCase().includes('emi'))).toBeTrue();
  });
});
