import { TestBed } from '@angular/core/testing';
import { MeasurementService } from './measurement.service';
import { LocaleService } from './locale.service';

describe('MeasurementService', () => {
  let service: MeasurementService;
  let localeService: LocaleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MeasurementService);
    localeService = TestBed.inject(LocaleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should convert length units', () => {
    // 1 meter = 3.28084 feet
    const result = service.convertLength(1, 'm', 'ft');
    expect(result.toValue).toBeCloseTo(3.28084, 4);
  });

  it('should convert weight units', () => {
    // 1 kg = 2.20462 lbs
    const result = service.convertWeight(1, 'kg', 'lb');
    expect(result.toValue).toBeCloseTo(2.20462, 4);
  });

  it('should convert area units', () => {
    // 1 acre = 43,560 sq ft
    const result = service.convertArea(1, 'acre', 'sq-ft');
    expect(result.toValue).toBeCloseTo(43560, 0);
  });

  it('should convert temperature', () => {
    // 0°C = 32°F
    const result = service.convertTemperature(0, 'celsius', 'fahrenheit');
    expect(result.toValue).toBe(32);
  });

  it('should convert tola to grams', () => {
    // 1 tola ≈ 11.6638 g
    const result = service.convertWeight(1, 'tola', 'g');
    expect(result.toValue).toBeCloseTo(11.6638, 3);
  });

  it('should convert bigha to sq ft (UP)', () => {
    // 1 Bigha UP = 27,000 sq ft
    const result = service.convertArea(1, 'bigha-up', 'sq-ft');
    expect(result.toValue).toBeCloseTo(27000, 0);
  });

  it('should get available area units including Indian regional', () => {
    localeService.setLocale('en-IN');
    const units = service.getAvailableAreaUnits();
    expect(units).toContain('bigha-up');
    expect(units).toContain('guntha');
    expect(units).toContain('cent');
    expect(units).toContain('ground');
  });
});
