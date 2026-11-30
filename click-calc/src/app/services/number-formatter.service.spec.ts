import { TestBed } from '@angular/core/testing';
import { NumberFormatterService } from './number-formatter.service';
import { LocaleService } from './locale.service';

describe('NumberFormatterService', () => {
  let service: NumberFormatterService;
  let localeService: LocaleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NumberFormatterService);
    localeService = TestBed.inject(LocaleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should format number with Indian digit grouping', () => {
    localeService.setLocale('en-IN');
    expect(service.formatNumber(100000, 0)).toBe('1,00,000');
    expect(service.formatNumber(10000000, 0)).toBe('1,00,00,000');
  });

  it('should format number with international digit grouping', () => {
    localeService.setLocale('en-US');
    expect(service.formatNumber(100000, 0)).toBe('100,000');
    expect(service.formatNumber(10000000, 0)).toBe('10,000,000');
  });

  it('should format currency with symbol', () => {
    localeService.setLocale('en-IN');
    expect(service.formatCurrency(100000)).toContain('₹');
    expect(service.formatCurrency(100000)).toContain('1,00,000');

    localeService.setLocale('en-US');
    expect(service.formatCurrency(100000)).toContain('$');
    expect(service.formatCurrency(100000)).toContain('100,000');
  });

  it('should format percentage', () => {
    localeService.setLocale('en-IN');
    expect(service.formatPercentage(12.5)).toBe('12.50%');
  });

  it('should format large numbers in lakhs/crores', () => {
    localeService.setLocale('en-IN');
    expect(service.formatLargeNumber(150000)).toContain('Lakh');
    expect(service.formatLargeNumber(15000000)).toContain('Cr');
  });

  it('should format large numbers in millions/billions', () => {
    localeService.setLocale('en-US');
    expect(service.formatLargeNumber(1500000)).toContain('M');
    expect(service.formatLargeNumber(1500000000)).toContain('B');
  });

  it('should parse formatted number string', () => {
    localeService.setLocale('en-IN');
    expect(service.parseNumber('1,00,000')).toBe(100000);
    expect(service.parseNumber('₹1,00,000')).toBe(100000);
  });
});
