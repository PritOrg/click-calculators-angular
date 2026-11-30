import { TestBed } from '@angular/core/testing';
import { LocaleService } from './locale.service';

describe('LocaleService', () => {
  let service: LocaleService;

  beforeEach(() => {
    // Reset localStorage to ensure clean state
    localStorage.removeItem('cc_locale_prefs');
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocaleService);
  });

  afterEach(() => {
    localStorage.removeItem('cc_locale_prefs');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to en-IN locale', () => {
    const locale = service.getLocale();
    expect(locale.code).toBe('en-IN');
    expect(locale.currency.code).toBe('INR');
    expect(locale.currency.symbol).toBe('₹');
  });

  it('should switch locale to en-US', () => {
    service.setLocale('en-US');
    const locale = service.getLocale();
    expect(locale.code).toBe('en-US');
    expect(locale.currency.code).toBe('USD');
    expect(locale.currency.symbol).toBe('$');
  });

  it('should identify Indian number system', () => {
    service.setLocale('en-IN');
    expect(service.isIndianNumberSystem()).toBeTrue();
    service.setLocale('en-US');
    expect(service.isIndianNumberSystem()).toBeFalse();
  });

  it('should identify Asian-Indian BMI standard', () => {
    service.setLocale('en-IN');
    expect(service.isAsianIndianBMI()).toBeTrue();
    service.setLocale('en-US');
    expect(service.isAsianIndianBMI()).toBeFalse();
  });

  it('should get all available locales', () => {
    const locales = service.getAvailableLocales();
    expect(locales.length).toBeGreaterThan(1);
    expect(locales.some((l) => l.code === 'en-IN')).toBeTrue();
    expect(locales.some((l) => l.code === 'en-US')).toBeTrue();
  });

  it('should persist locale to localStorage', () => {
    spyOn(localStorage, 'setItem');
    service.setLocale('en-GB');
    expect(localStorage.setItem).toHaveBeenCalledWith('cc_locale_prefs', JSON.stringify('en-GB'));
  });
});
