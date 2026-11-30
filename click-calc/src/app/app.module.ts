import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';

import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { IndexComponent } from './index/index.component';
import { PrimeFactorizationComponent } from './numbers/prime-factorization/prime-factorization.component';
import { LongDivisionComponent } from './numbers/long-division/long-division.component';
import { LargeNumberCalcComponent } from './numbers/large-number-calc/large-number-calc.component';
import { ScientificNotationCalculatorComponent } from './numbers/scientific-notation-calculator/scientific-notation-calculator.component';
import { DiscountCalculatorComponent } from './percentage/discount-calculator/discount-calculator.component';
import { AddComponent } from './percentage/add/add.component';
import { SalaryCalculatorComponent } from './salary-calculator/salary-calculator.component';
import { DecimalToRatioComponent } from './decimal-to-ratio/decimal-to-ratio.component';
import { RightTriangleComponent } from './trigo/right-triangle/right-triangle.component';
import { TrigCalculatorComponent } from './trigo/trig-calculator/trig-calculator.component';
import { TrigConverterComponent } from './trigo/trig-converter/trig-converter.component';
import { ComplementaryAngleComponent } from './trigo/complementary-angle/complementary-angle.component';
import { DegreesToRadiansComponent } from './trigo/degrees-to-radians/degrees-to-radians.component';
import { RadiansToDegreesComponent } from './trigo/radians-to-degrees/radians-to-degrees.component';
import { TableGeneratorComponent } from './table-generator/table-generator.component';
import { IdealWeightCalculatorComponent } from './health/ideal-weight-calculator/ideal-weight-calculator.component';
import { PolygonComponent } from './geometry/polygon/polygon.component';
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
import { SharedModule } from './shared/shared.module';
import { OverWeightCalculatorComponent } from './health/over-weight-calculator/over-weight-calculator.component';

// New calculator imports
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

@NgModule({
  declarations: [
    AppComponent,
    AddComponent,
    OverWeightCalculatorComponent,
    IdealWeightCalculatorComponent,
    PolygonComponent,
    MatricesCalcComponent,
    HeaderComponent,
    FooterComponent,
    IndexComponent,
    LargeNumberCalcComponent,
    PrimeFactorizationComponent,
    LongDivisionComponent,
    ScientificNotationCalculatorComponent,
    DiscountCalculatorComponent,
    SalaryCalculatorComponent,
    DecimalToRatioComponent,
    TrigConverterComponent,
    TrigCalculatorComponent,
    RightTriangleComponent,
    ComplementaryAngleComponent,
    DegreesToRadiansComponent,
    RadiansToDegreesComponent,
    TableGeneratorComponent,
    SipCalcComponent,
    InterestCalculatorComponent,
    EmiCalculatorComponent,
    TaxGstCalculatorComponent,
    WeightConverterComponent,
    LengthConverterComponent,
    LcmGcdCalculatorComponent,
    NumberSystemConverterComponent,
    NumberSystemOperationsComponent,
    PermutationCombinationCalcComponent,
    FactorialCalculatorComponent,
    PrimeNumberGeneratorComponent,
    FibonacciSeriesGeneratorComponent,
    PalindromeCheckerComponent,
    ArmstrongNumberCheckerComponent,
    PageNotFoundComponent,
    // New calculators
    IncomeTaxCalculatorComponent,
    GstCalculatorComponent,
    PpfEpfNpsCalculatorComponent,
    GoldLoanCalculatorComponent,
    LandAreaConverterComponent,
    BmiCalculatorComponent,
    BmrTdeeCalculatorComponent,
    RecipeScalingCalculatorComponent,
    CoffeeTeaCalculatorComponent,
    CreditCardPayoffCalculatorComponent,
    InflationCalculatorComponent,
    DateFiscalCalculatorComponent,
    CarbonFootprintCalculatorComponent,
    OhmsLawCalculatorComponent,
    ResistorColorCalculatorComponent,
    MarkupMarginCalculatorComponent,
    BreakEvenCalculatorComponent,
    UnitPriceCalculatorComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    BrowserModule,
    AppRoutingModule,
    MatButtonModule,
    MatToolbarModule,
    MatMenuModule,
    MatIconModule,
    MatSidenavModule,
    MatInputModule,
    MatListModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTabsModule,
    MatTableModule,
    MatCheckboxModule,
    MatExpansionModule,
    MatStepperModule,
    MatCardModule,
    MatRadioModule,
    MatSlideToggleModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    SharedModule,
    MatChipsModule,
  ],
  providers: [provideAnimationsAsync()],
  bootstrap: [AppComponent],
})
export class AppModule {}
