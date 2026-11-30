import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OverWeightCalculatorComponent } from './health/over-weight-calculator/over-weight-calculator.component';
import { IndexComponent } from './index/index.component';
import { PrimeFactorizationComponent } from './numbers/prime-factorization/prime-factorization.component';
import { LongDivisionComponent } from './numbers/long-division/long-division.component';
import { ScientificNotationCalculatorComponent } from './numbers/scientific-notation-calculator/scientific-notation-calculator.component';
import { LargeNumberCalcComponent } from './numbers/large-number-calc/large-number-calc.component';
import { AddComponent } from './percentage/add/add.component';
import { DiscountCalculatorComponent } from './percentage/discount-calculator/discount-calculator.component';
import { DecimalToRatioComponent } from './decimal-to-ratio/decimal-to-ratio.component';
import { SalaryCalculatorComponent } from './salary-calculator/salary-calculator.component';
import { TableGeneratorComponent } from './table-generator/table-generator.component';
import { RightTriangleComponent } from './trigo/right-triangle/right-triangle.component';
import { ComplementaryAngleComponent } from './trigo/complementary-angle/complementary-angle.component';
import { TrigCalculatorComponent } from './trigo/trig-calculator/trig-calculator.component';
import { TrigConverterComponent } from './trigo/trig-converter/trig-converter.component';
import { RadiansToDegreesComponent } from './trigo/radians-to-degrees/radians-to-degrees.component';
import { DegreesToRadiansComponent } from './trigo/degrees-to-radians/degrees-to-radians.component';
import { PolygonComponent } from './geometry/polygon/polygon.component';
import { IdealWeightCalculatorComponent } from './health/ideal-weight-calculator/ideal-weight-calculator.component';
import { MatricesCalcComponent } from './matrices-calc/matrices-calc.component';
import { SipCalcComponent } from './financial/sip-calc/sip-calc.component';
import { InterestCalculatorComponent } from './financial/interest-calculator/interest-calculator.component';
import { EmiCalculatorComponent } from './financial/emi-calculator/emi-calculator.component';
import { TaxGstCalculatorComponent } from './financial/tax-gst-calculator/tax-gst-calculator.component';
import { WeightConverterComponent } from './geometry/weight-converter/weight-converter.component';
import { LengthConverterComponent } from './geometry/length-converter/length-converter.component';
import { LcmGcdCalculatorComponent } from './numbers/lcm-gcd-calculator/lcm-gcd-calculator.component';
import { NumberSystemConverterComponent } from './numbers/number-system-converter/number-system-converter.component';
import { NumberSystemOperationsComponent } from './numbers/number-system-operations/number-system-operations.component';
import { PermutationCombinationCalcComponent } from './numbers/permutation-combination-calc/permutation-combination-calc.component';
import { FactorialCalculatorComponent } from './numbers/factorial-calculator/factorial-calculator.component';
import { PrimeNumberGeneratorComponent } from './numbers/prime-number-generator/prime-number-generator.component';
import { FibonacciSeriesGeneratorComponent } from './numbers/fibonacci-series-generator/fibonacci-series-generator.component';
import { PalindromeCheckerComponent } from './numbers/palindrome-checker/palindrome-checker.component';
import { ArmstrongNumberCheckerComponent } from './numbers/armstrong-number-checker/armstrong-number-checker.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found';

// New calculators
import { IncomeTaxCalculatorComponent } from './health/income-tax-calculator/income-tax-calculator.component';
import { GstCalculatorComponent } from './financial/gst-calculator/gst-calculator.component';
import { PpfEpfNpsCalculatorComponent } from './health/ppf-epf-nps-calculator/ppf-epf-nps-calculator.component';
import { GoldLoanCalculatorComponent } from './financial/gold-loan-calculator/gold-loan-calculator.component';
import { LandAreaConverterComponent } from './conversion/land-area-converter/land-area-converter.component';
import { BmiCalculatorComponent } from './health/bmi-calculator/bmi-calculator.component';
import { BmrTdeeCalculatorComponent } from './health/bmr-tdee-calculator/bmr-tdee-calculator.component';
import { RecipeScalingCalculatorComponent } from './conversion/recipe-scaling-calculator/recipe-scaling-calculator.component';
import { CoffeeTeaCalculatorComponent } from './conversion/coffee-tea-calculator/coffee-tea-calculator.component';
import { CreditCardPayoffCalculatorComponent } from './financial/credit-card-payoff-calculator/credit-card-payoff-calculator.component';
import { InflationCalculatorComponent } from './conversion/inflation-calculator/inflation-calculator.component';
import { DateFiscalCalculatorComponent } from './conversion/date-fiscal-calculator/date-fiscal-calculator.component';
import { CarbonFootprintCalculatorComponent } from './conversion/carbon-footprint-calculator/carbon-footprint-calculator.component';
import { OhmsLawCalculatorComponent } from './conversion/ohms-law-calculator/ohms-law-calculator.component';
import { ResistorColorCalculatorComponent } from './conversion/resistor-color-calculator/resistor-color-calculator.component';
import { MarkupMarginCalculatorComponent } from './conversion/markup-margin-calculator/markup-margin-calculator.component';
import { BreakEvenCalculatorComponent } from './conversion/break-even-calculator/break-even-calculator.component';
import { UnitPriceCalculatorComponent } from './conversion/unit-price-calculator/unit-price-calculator.component';

const routes: Routes = [
  {
    path: '',
    component: IndexComponent,
  },
  {
    path: 'trigo/degrees-to-radians',
    component: DegreesToRadiansComponent,
  },
  {
    path: 'trigo/radians-to-degrees',
    component: RadiansToDegreesComponent,
  },
  {
    path: 'trigo/convertor',
    component: TrigConverterComponent,
  },
  {
    path: 'trigo/calculator',
    component: TrigCalculatorComponent,
  },
  {
    path: 'trigo/complementary-angle',
    component: ComplementaryAngleComponent,
  },
  {
    path: 'trigo/right-triangle',
    component: RightTriangleComponent,
  },
  {
    path: 'geometry/polygon-calculator',
    component: PolygonComponent,
  },
  {
    path: 'geometry/weight-converter',
    component: WeightConverterComponent,
  },
  {
    path: 'geometry/length-converter',
    component: LengthConverterComponent,
  },
  {
    path: 'percentage/add',
    component: AddComponent,
  },
  {
    path: 'percentage/discount-calc',
    component: DiscountCalculatorComponent,
  },
  {
    path: 'number/ratio-calculator',
    component: DecimalToRatioComponent,
  },
  {
    path: 'number/large-number-calculator',
    component: LargeNumberCalcComponent,
  },
  {
    path: 'number/scientific-notation-calculator',
    component: ScientificNotationCalculatorComponent,
  },
  {
    path: 'number/long-number-division-calculator',
    component: LongDivisionComponent,
  },
  {
    path: 'number/prime-factorization',
    component: PrimeFactorizationComponent,
  },
  {
    path: 'number/lcm-gcd-calculator',
    component: LcmGcdCalculatorComponent,
  },
  {
    path: 'number/number-system-convertor',
    component: NumberSystemConverterComponent,
  },
  {
    path: 'number/number-system-operations',
    component: NumberSystemOperationsComponent,
  },
  {
    path: 'number/permutation-combination-calc',
    component: PermutationCombinationCalcComponent,
  },
  {
    path: 'number/factorial-calculator',
    component: FactorialCalculatorComponent,
  },
  {
    path: 'number/prime-number-generator',
    component: PrimeNumberGeneratorComponent,
  },
  {
    path: 'number/fibonacci-series-generator',
    component: FibonacciSeriesGeneratorComponent,
  },
  {
    path: 'number/palindrome-checker',
    component: PalindromeCheckerComponent,
  },
  {
    path: 'number/armstrong-number-checker',
    component: ArmstrongNumberCheckerComponent,
  },
  {
    path: 'matrices-calculator',
    component: MatricesCalcComponent,
  },
  {
    path: 'health/ideal-weight-calculator',
    component: IdealWeightCalculatorComponent,
  },
  {
    path: 'health/over-weight-calculator',
    component: OverWeightCalculatorComponent,
  },
  {
    path: 'health/income-tax-calculator',
    component: IncomeTaxCalculatorComponent,
  },
  {
    path: 'health/bmi-calculator',
    component: BmiCalculatorComponent,
  },
  {
    path: 'health/bmr-tdee-calculator',
    component: BmrTdeeCalculatorComponent,
  },
  {
    path: 'health/ppf-epf-nps-calculator',
    component: PpfEpfNpsCalculatorComponent,
  },
  {
    path: 'financial/sip-calculator',
    component: SipCalcComponent,
  },
  {
    path: 'financial/interest-calculator',
    component: InterestCalculatorComponent,
  },
  {
    path: 'financial/emi-calculator',
    component: EmiCalculatorComponent,
  },
  {
    path: 'financial/tax-gst-calculator',
    component: TaxGstCalculatorComponent,
  },
  {
    path: 'financial/gst-calculator',
    component: GstCalculatorComponent,
  },
  {
    path: 'financial/gold-loan-calculator',
    component: GoldLoanCalculatorComponent,
  },
  {
    path: 'financial/credit-card-payoff-calculator',
    component: CreditCardPayoffCalculatorComponent,
  },
  {
    path: 'conversion/land-area-converter',
    component: LandAreaConverterComponent,
  },
  {
    path: 'conversion/recipe-scaling-calculator',
    component: RecipeScalingCalculatorComponent,
  },
  {
    path: 'conversion/coffee-tea-calculator',
    component: CoffeeTeaCalculatorComponent,
  },
  {
    path: 'conversion/inflation-calculator',
    component: InflationCalculatorComponent,
  },
  {
    path: 'conversion/date-fiscal-calculator',
    component: DateFiscalCalculatorComponent,
  },
  {
    path: 'conversion/carbon-footprint-calculator',
    component: CarbonFootprintCalculatorComponent,
  },
  {
    path: 'conversion/ohms-law-calculator',
    component: OhmsLawCalculatorComponent,
  },
  {
    path: 'conversion/resistor-color-calculator',
    component: ResistorColorCalculatorComponent,
  },
  {
    path: 'conversion/markup-margin-calculator',
    component: MarkupMarginCalculatorComponent,
  },
  {
    path: 'conversion/break-even-calculator',
    component: BreakEvenCalculatorComponent,
  },
  {
    path: 'conversion/unit-price-calculator',
    component: UnitPriceCalculatorComponent,
  },
  {
    path: 'table-generator',
    component: TableGeneratorComponent,
  },
  {
    path: 'salary-calculator',
    component: SalaryCalculatorComponent,
  },
  {
    path: '**',
    component: PageNotFoundComponent,
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
