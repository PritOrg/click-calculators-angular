import { TestBed } from '@angular/core/testing';
import { TaxEngineService } from './tax-engine.service';

describe('TaxEngineService', () => {
  let service: TaxEngineService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaxEngineService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should calculate GST for intra-state supply', () => {
    const result = service.calculateGST(10000, 18, false, false);
    expect(result.taxableValue).toBe(10000);
    expect(result.cgst).toBe(900);
    expect(result.sgst).toBe(900);
    expect(result.igst).toBe(0);
    expect(result.totalTax).toBe(1800);
    expect(result.totalAmount).toBe(11800);
  });

  it('should calculate GST for inter-state supply (IGST)', () => {
    const result = service.calculateGST(10000, 18, false, true);
    expect(result.cgst).toBe(0);
    expect(result.sgst).toBe(0);
    expect(result.igst).toBe(1800);
    expect(result.totalTax).toBe(1800);
    expect(result.totalAmount).toBe(11800);
  });

  it('should calculate GST inclusive price', () => {
    const result = service.calculateGST(11800, 18, true, false);
    expect(result.taxableValue).toBeCloseTo(10000, 0);
    expect(result.totalAmount).toBe(11800);
  });

  it('should calculate VAT', () => {
    const result = service.calculateVAT(1000, 20, false);
    expect(result.vat).toBe(200);
    expect(result.totalTax).toBe(200);
    expect(result.totalAmount).toBe(1200);
  });

  it('should calculate Sales Tax', () => {
    const result = service.calculateSalesTax(1000, 10, false);
    expect(result.totalTax).toBe(100);
    expect(result.totalAmount).toBe(1100);
  });

  it('should calculate India income tax - Old Regime', () => {
    const { old } = service.calculateIndiaIncomeTax(1000000, 150000, 25000, 0, 0, 0);
    expect(old.totalTax).toBeGreaterThan(0);
    expect(old.effectiveTaxRate).toBeGreaterThan(0);
    expect(old.monthlyTax).toBe(old.totalTax / 12);
  });

  it('should calculate India income tax - New Regime', () => {
    const { new: newRegime } = service.calculateIndiaIncomeTax(1000000, 0, 0, 0, 0, 0);
    expect(newRegime.totalTax).toBeGreaterThan(0);
    expect(newRegime.effectiveTaxRate).toBeGreaterThan(0);
  });

  it('should recommend the regime with lower tax', () => {
    const { old, new: newRegime, recommended } = service.calculateIndiaIncomeTax(
      1000000,
      150000,
      25000,
      0,
      0,
      0,
    );
    expect(recommended).toBe(old.totalTax <= newRegime.totalTax ? 'old' : 'new');
  });

  it('should handle zero income', () => {
    const { old, new: newRegime } = service.calculateIndiaIncomeTax(0, 0, 0, 0, 0, 0);
    expect(old.totalTax).toBe(0);
    expect(newRegime.totalTax).toBe(0);
    expect(old.effectiveTaxRate).toBe(0);
  });

  it('should convert markup to margin', () => {
    const result = service.convertMarkupToMargin(50);
    expect(result.marginPercent).toBeCloseTo(33.33, 1);
    expect(result.cost).toBe(100);
    expect(result.price).toBe(150);
  });

  it('should convert margin to markup', () => {
    const result = service.convertMarginToMarkup(33.33);
    expect(result.markupPercent).toBeCloseTo(50, 1);
    expect(result.cost).toBeCloseTo(66.67, 1);
    expect(result.price).toBe(100);
  });

  it('should calculate break-even analysis', () => {
    const result = service.calculateBreakEven(50000, 20, 50, 5000);
    expect(result.breakEvenUnits).toBeCloseTo(1666.67, 1);
    expect(result.contributionMargin).toBe(30);
    expect(result.contributionMarginRatio).toBe(0.6);
  });

  it('should handle zero contribution margin', () => {
    const result = service.calculateBreakEven(50000, 50, 50, 1000);
    expect(result.breakEvenUnits).toBe(Infinity);
    expect(result.monthsToBreakEven).toBe(Infinity);
  });
});