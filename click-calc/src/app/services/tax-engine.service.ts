import { Injectable } from '@angular/core';
import {
  TaxRegime,
  TaxSlab,
  TaxCalculationResult,
  TaxBreakdown,
  IndirectTaxResult,
} from '../shared/interfaces/locale.interfaces';
import { NumberFormatterService } from './number-formatter.service';

/**
 * TaxEngineService — handles:
 *   1. GST (India): CGST + SGST (intra-state), IGST (inter-state)
 *   2. VAT (UK/EU/Canada/Australia/UAE): single rate
 *   3. Sales Tax (US): state-level, no federal VAT
 *   4. Income Tax (India): Old Regime vs New Regime (FY 2024-25 slabs)
 *
 * All tax math uses Decimal-safe arithmetic (multiply by 100, integer math, divide back)
 * to avoid floating-point currency errors.
 */
@Injectable({
  providedIn: 'root',
})
export class TaxEngineService {
  constructor(private numberFormatter: NumberFormatterService) {}

  // ========================================================================
  // GST (India) — CGST + SGST (intra-state) or IGST (inter-state)
  // ========================================================================
  calculateGST(
    taxableValue: number,
    gstRate: number,
    isInclusive: boolean = false,
    isInterState: boolean = false
  ): IndirectTaxResult {
    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    let baseAmount: number;
    let totalTax: number;
    let totalAmount: number;
    const breakdown: string[] = [];

    const rateDecimal = gstRate / 100;

    if (isInclusive) {
      // Amount includes GST — extract base
      baseAmount = taxableValue / (1 + rateDecimal);
      totalTax = taxableValue - baseAmount;
    } else {
      baseAmount = taxableValue;
      totalTax = taxableValue * rateDecimal;
    }

    if (isInterState) {
      igst = totalTax;
      breakdown.push(`IGST @ ${gstRate}%: ₹${igst.toFixed(2)}`);
    } else {
      cgst = totalTax / 2;
      sgst = totalTax / 2;
      breakdown.push(`CGST @ ${gstRate / 2}%: ₹${cgst.toFixed(2)}`);
      breakdown.push(`SGST @ ${gstRate / 2}%: ₹${sgst.toFixed(2)}`);
    }

    totalAmount = baseAmount + totalTax;
    breakdown.push(`Taxable value: ₹${baseAmount.toFixed(2)}`);
    breakdown.push(`Total GST: ₹${totalTax.toFixed(2)}`);
    breakdown.push(`Total amount: ₹${totalAmount.toFixed(2)}`);

    return {
      taxableValue: baseAmount,
      taxRate: gstRate,
      cgst: isInterState ? 0 : cgst,
      sgst: isInterState ? 0 : sgst,
      igst: isInterState ? igst : 0,
      gst: totalTax,
      totalTax,
      totalAmount,
      breakdown,
    };
  }

  // ========================================================================
  // VAT (UK/EU/Canada/Australia/UAE)
  // ========================================================================
  calculateVAT(taxableValue: number, vatRate: number, isInclusive: boolean = false): IndirectTaxResult {
    const rateDecimal = vatRate / 100;
    let baseAmount: number;
    let totalTax: number;

    if (isInclusive) {
      baseAmount = taxableValue / (1 + rateDecimal);
      totalTax = taxableValue - baseAmount;
    } else {
      baseAmount = taxableValue;
      totalTax = taxableValue * rateDecimal;
    }

    const totalAmount = baseAmount + totalTax;
    const breakdown = [
      `Taxable value: ${this.numberFormatter.formatCurrency(baseAmount)}`,
      `VAT @ ${vatRate}%: ${this.numberFormatter.formatCurrency(totalTax)}`,
      `Total amount: ${this.numberFormatter.formatCurrency(totalAmount)}`,
    ];

    return {
      taxableValue: baseAmount,
      taxRate: vatRate,
      vat: totalTax,
      totalTax,
      totalAmount,
      breakdown,
    };
  }

  // ========================================================================
  // Sales Tax (US) — single rate, no federal VAT
  // ========================================================================
  calculateSalesTax(taxableValue: number, salesTaxRate: number, isInclusive: boolean = false): IndirectTaxResult {
    const rateDecimal = salesTaxRate / 100;
    let baseAmount: number;
    let totalTax: number;

    if (isInclusive) {
      baseAmount = taxableValue / (1 + rateDecimal);
      totalTax = taxableValue - baseAmount;
    } else {
      baseAmount = taxableValue;
      totalTax = taxableValue * rateDecimal;
    }

    const totalAmount = baseAmount + totalTax;
    const breakdown = [
      `Taxable value: ${this.numberFormatter.formatCurrency(baseAmount)}`,
      `Sales Tax @ ${salesTaxRate}%: ${this.numberFormatter.formatCurrency(totalTax)}`,
      `Total amount: ${this.numberFormatter.formatCurrency(totalAmount)}`,
    ];

    return {
      taxableValue: baseAmount,
      taxRate: salesTaxRate,
      totalTax,
      totalAmount,
      breakdown,
    };
  }

  // ========================================================================
  // Income Tax (India) — Old vs New Regime (FY 2024-25 / AY 2025-26)
  // ========================================================================

  private readonly OLD_REGIME_SLABS: TaxSlab[] = [
    { min: 0, max: 250000, rate: 0 },
    { min: 250000, max: 500000, rate: 5 },
    { min: 500000, max: 1000000, rate: 20 },
    { min: 1000000, max: Infinity, rate: 30 },
  ];

  private readonly NEW_REGIME_SLABS: TaxSlab[] = [
    { min: 0, max: 300000, rate: 0 },
    { min: 300000, max: 600000, rate: 5 },
    { min: 600000, max: 900000, rate: 10 },
    { min: 900000, max: 1200000, rate: 15 },
    { min: 1200000, max: 1500000, rate: 20 },
    { min: 1500000, max: Infinity, rate: 30 },
  ];

  private readonly CESS_RATE = 4; // Health & Education Cess
  private readonly SURCHARGE_THRESHOLDS: { min: number; rate: number }[] = [
    { min: 5000000, rate: 10 }, // ₹50L - ₹1Cr
    { min: 10000000, rate: 15 }, // ₹1Cr - ₹2Cr
    { min: 20000000, rate: 25 }, // ₹2Cr - ₹5Cr
    { min: 50000000, rate: 37 }, // ₹5Cr+
  ];

  private readonly REBATE_87A_NEW_REGIME = 25000; // If income ≤ ₹7L
  private readonly STANDARD_DEDUCTION_NEW = 50000;

  /**
   * Calculate income tax for India — Old vs New regime comparison.
   * Uses integer math (multiply by 100) to avoid floating-point errors.
   */
  calculateIndiaIncomeTax(
    grossIncome: number,
    deductions80C: number = 0,
    deductions80D: number = 0,
    hra: number = 0,
    lta: number = 0,
    professionalTax: number = 0
  ): { old: TaxCalculationResult; new: TaxCalculationResult; recommended: 'old' | 'new' } {
    const oldResult = this.computeIndiaRegime(
      grossIncome,
      deductions80C,
      deductions80D,
      hra,
      lta,
      professionalTax,
      this.OLD_REGIME_SLABS,
      'old-india',
      true // allow 80C/80D/HRA/LTA
    );

    const newResult = this.computeIndiaRegime(
      grossIncome,
      0, // no 80C in new regime
      0, // no 80D in new regime
      0, // no HRA in new regime
      0, // no LTA in new regime
      professionalTax,
      this.NEW_REGIME_SLABS,
      'new-india',
      false // no deductions except standard
    );

    const recommended = oldResult.totalTax <= newResult.totalTax ? 'old' : 'new';

    return { old: oldResult, new: newResult, recommended };
  }

  private computeIndiaRegime(
    grossIncome: number,
    d80C: number,
    d80D: number,
    hra: number,
    lta: number,
    profTax: number,
    slabs: TaxSlab[],
    regimeId: string,
    allowDeductions: boolean
  ): TaxCalculationResult {
    // Use integer math (paise) to avoid floating-point errors
    const incomePaise = Math.round(grossIncome * 100);
    const stdDedPaise = Math.round(this.STANDARD_DEDUCTION_NEW * 100);

    let totalDeductionsPaise = stdDedPaise;
    if (allowDeductions) {
      totalDeductionsPaise += Math.round((d80C + d80D + hra + lta + profTax) * 100);
      // Cap 80C at ₹1.5L
      const d80CCapped = Math.min(d80C, 150000);
      totalDeductionsPaise = stdDedPaise + Math.round((d80CCapped + d80D + hra + lta + profTax) * 100);
    }

    let taxableIncomePaise = incomePaise - totalDeductionsPaise;
    if (taxableIncomePaise < 0) taxableIncomePaise = 0;

    const taxableIncome = taxableIncomePaise / 100;

    // Compute tax by slab (integer math)
    let taxBeforeCessPaise = 0;
    const breakdown: TaxBreakdown[] = [];

    for (const slab of slabs) {
      const slabMinPaise = Math.round(slab.min * 100);
      const slabMaxPaise = slab.max === Infinity ? Infinity : Math.round(slab.max * 100);

      if (taxableIncomePaise <= slabMinPaise) continue;

      const taxableInSlabPaise = Math.min(taxableIncomePaise, slabMaxPaise) - slabMinPaise;
      if (taxableInSlabPaise <= 0) continue;

      const slabTaxPaise = Math.round((taxableInSlabPaise / 100) * slab.rate);
      taxBeforeCessPaise += slabTaxPaise;

      breakdown.push({
        slab: `₹${slab.min.toLocaleString()} – ₹${slab.max === Infinity ? '∞' : slab.max.toLocaleString()}`,
        amount: taxableInSlabPaise / 100,
        rate: slab.rate,
        tax: slabTaxPaise / 100,
      });
    }

    const taxBeforeCess = taxBeforeCessPaise / 100;

    // Rebate 87A (new regime only, income ≤ ₹7L)
    let rebateAmount = 0;
    if (regimeId === 'new-india' && grossIncome <= 700000) {
      rebateAmount = Math.min(taxBeforeCess, this.REBATE_87A_NEW_REGIME);
    }

    let taxAfterRebate = taxBeforeCess - rebateAmount;
    if (taxAfterRebate < 0) taxAfterRebate = 0;

    // Cess 4%
    const cessAmount = Math.round(taxAfterRebate * this.CESS_RATE) / 100;

    // Surcharge
    let surchargeAmount = 0;
    for (const thresh of this.SURCHARGE_THRESHOLDS) {
      if (grossIncome > thresh.min) {
        surchargeAmount = Math.round(taxAfterRebate * thresh.rate) / 100;
      }
    }

    const totalTax = taxAfterRebate + cessAmount + surchargeAmount;
    const effectiveTaxRate = grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0;
    const monthlyTax = totalTax / 12;
    const netIncome = grossIncome - totalTax;

    const regime: TaxRegime = {
      id: regimeId,
      name: regimeId === 'old-india' ? 'Old Regime (with deductions)' : 'New Regime (lower rates, no deductions)',
      country: 'India',
      slabs,
      cess: this.CESS_RATE,
      standardDeduction: this.STANDARD_DEDUCTION_NEW,
      rebates:
        regimeId === 'new-india'
          ? [
              {
                id: '87A',
                name: 'Section 87A Rebate',
                maxAmount: this.REBATE_87A_NEW_REGIME,
                condition: 'Income ≤ ₹7,00,000',
              },
            ]
          : [],
      fiscalYearStart: 4,
    };

    return {
      regime,
      taxableIncome,
      taxBeforeCess,
      cessAmount,
      surchargeAmount,
      totalTax,
      effectiveTaxRate,
      monthlyTax,
      netIncome,
      breakdown,
    };
  }

  // ========================================================================
  // Helper: Markup vs Margin conversion
  // ========================================================================
  convertMarkupToMargin(markupPercent: number): { marginPercent: number; profit: number; price: number; cost: number } {
    const cost = 100; // base
    const profit = cost * (markupPercent / 100);
    const price = cost + profit;
    const marginPercent = (profit / price) * 100;
    return { marginPercent, profit, price, cost };
  }

  convertMarginToMarkup(marginPercent: number): { markupPercent: number; profit: number; price: number; cost: number } {
    const price = 100; // base
    const profit = price * (marginPercent / 100);
    const cost = price - profit;
    const markupPercent = (profit / cost) * 100;
    return { markupPercent, profit, price, cost };
  }

  // ========================================================================
  // Break-Even Analysis
  // ========================================================================
  calculateBreakEven(
    fixedCosts: number,
    variableCostPerUnit: number,
    pricePerUnit: number,
    expectedMonthlySales: number = 0
  ): {
    breakEvenUnits: number;
    breakEvenRevenue: number;
    contributionMargin: number;
    contributionMarginRatio: number;
    marginOfSafety: number;
    marginOfSafetyPercent: number;
    operatingLeverage: number;
    monthsToBreakEven: number;
    profitAtExpectedSales: number;
  } {
    const contributionMargin = pricePerUnit - variableCostPerUnit;
    const contributionMarginRatio = contributionMargin / pricePerUnit;

    if (contributionMargin <= 0) {
      return {
        breakEvenUnits: Infinity,
        breakEvenRevenue: Infinity,
        contributionMargin,
        contributionMarginRatio,
        marginOfSafety: 0,
        marginOfSafetyPercent: 0,
        operatingLeverage: 0,
        monthsToBreakEven: Infinity,
        profitAtExpectedSales: -fixedCosts,
      };
    }

    const breakEvenUnits = fixedCosts / contributionMargin;
    const breakEvenRevenue = breakEvenUnits * pricePerUnit;
    const marginOfSafety = expectedMonthlySales - breakEvenUnits;
    const marginOfSafetyPercent = expectedMonthlySales > 0 ? (marginOfSafety / expectedMonthlySales) * 100 : 0;
    const monthsToBreakEven = expectedMonthlySales > 0 ? breakEvenUnits / expectedMonthlySales : 0;
    const profitAtExpectedSales = expectedMonthlySales * contributionMargin - fixedCosts;
    const operatingLeverage =
      expectedMonthlySales > 0 ? (expectedMonthlySales * contributionMargin) / profitAtExpectedSales : 0;

    return {
      breakEvenUnits,
      breakEvenRevenue,
      contributionMargin,
      contributionMarginRatio,
      marginOfSafety,
      marginOfSafetyPercent,
      operatingLeverage,
      monthsToBreakEven,
      profitAtExpectedSales,
    };
  }
}
