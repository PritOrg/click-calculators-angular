# Click Calc - Comprehensive Calculator Suite

A feature-rich **Angular 19** web application providing 30+ calculators for various mathematical, financial, health, and geometric computations. Built with **Angular Material Design** for a modern, responsive user interface.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Installation & Setup](#installation--setup)
- [Available Calculators](#available-calculators)
- [Project Structure](#project-structure)
- [Development Guide](#development-guide)
- [Build & Deployment](#build--deployment)
- [Contributing](#contributing)

---

## 🎯 Project Overview

**Click Calc** is a comprehensive calculator web application designed to perform calculations across multiple domains:

- **Mathematical Calculations**: Prime factorization, permutations, combinations, LCM/GCD, number system conversions
- **Financial Calculations**: EMI calculator, SIP calculator, interest calculator, tax/GST calculator
- **Health & Fitness**: Ideal weight calculator, overweight calculator
- **Geometric Conversions**: Length converter, weight converter, polygon calculator
- **Trigonometric Functions**: Degree-to-radian conversion, trig calculator, complementary angles, right triangles
- **General Utilities**: Salary calculator, table generator, percentage calculator, decimal-to-ratio converter

The application prioritizes **usability**, **accuracy**, and **beautiful design** with:
- Responsive Material Design UI
- Real-time calculations
- Step-by-step solution guides
- Data export capabilities (CSV, clipboard)
- Mobile-friendly navigation

---

## 🛠️ Tech Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| **Angular** | 19.1.x | Core framework |
| **Angular Material** | 19.1.x | UI components & theming |
| **Angular CDK** | 19.1.x | Component development tools |
| **TypeScript** | 5.7.x | Programming language |
| **RxJS** | 7.8.x | Reactive programming |
| **Math.js** | 14.2.x | Advanced mathematical functions |
| **Chart.js** | 4.4.x | Data visualization |
| **Fuse.js** | 7.1.x | Fuzzy search |
| **SCSS** | Latest | Styling |

---

## ✨ Features

✅ **30+ Built-in Calculators**
✅ **Real-time Calculations** - Results update as you type
✅ **Multiple Formula Support** - Ideal weight calculator supports 6 different formulas
✅ **Step-by-Step Solutions** - Expansion panels with detailed calculation steps
✅ **Export Capabilities** - Download results as CSV, copy to clipboard
✅ **Unit Conversions** - Built-in conversion between metric and imperial units
✅ **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
✅ **Material Design Theme** - Modern, professional UI
✅ **Dark Mode Support** - Custom theme colors
✅ **Input Validation** - Real-time error detection and helpful hints
✅ **Mobile Navigation** - Sidenav menu for easy access on small screens

---

## 📦 Installation & Setup

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **Angular CLI** (v19.1.x)

### Step 1: Clone the Repository

```bash
git clone https://github.com/PritOrg/click-calculators-angular.git
cd click-calculators-angular/click-calc
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Start Development Server

```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload when you modify any source files.

### Step 4: Build for Production

```bash
npm run build
```

Build artifacts will be stored in the `dist/` directory.

---

## 🧮 Available Calculators

### **Numbers & Mathematics** (12 calculators)

| Calculator | Route | Description |
|------------|-------|-------------|
| **Prime Factorization** | `/number/prime-factorization` | Decompose numbers into prime factors with exponential form and factorization tree |
| **LCM & GCD Calculator** | `/number/lcm-gcd-calculator` | Find Least Common Multiple and Greatest Common Divisor |
| **Factorial Calculator** | `/number/factorial-calculator` | Calculate factorial (n!) for any positive integer |
| **Permutation & Combination** | `/number/permutation-combination-calc` | Calculate P(n,r) and C(n,r) |
| **Number System Converter** | `/number/number-system-convertor` | Convert between binary, octal, decimal, hexadecimal |
| **Number System Operations** | `/number/number-system-operations` | Perform arithmetic in different number systems |
| **Large Number Calculator** | `/number/large-number-calculator` | Handle arithmetic with very large numbers |
| **Scientific Notation Calculator** | `/number/scientific-notation-calculator` | Convert and calculate in scientific notation |
| **Long Division** | `/number/long-number-division-calculator` | Visualize long division step-by-step |
| **Decimal to Ratio** | `/number/ratio-calculator` | Convert decimals to fractions/ratios |

### **Percentage & Finance** (6 calculators)

| Calculator | Route | Description |
|------------|-------|-------------|
| **Add Percentage** | `/percentage/add` | Add a percentage to a value |
| **Discount Calculator** | `/percentage/discount-calc` | Calculate discounts and final prices |
| **EMI Calculator** | `/financial/emi-calculator` | Calculate Equated Monthly Installments for loans |
| **SIP Calculator** | `/financial/sip-calculator` | Systematic Investment Plan calculator with projection charts |
| **Interest Calculator** | `/financial/interest-calculator` | Calculate simple & compound interest |
| **Tax & GST Calculator** | `/financial/tax-gst-calculator` | Calculate taxes and GST amounts |

### **Trigonometry** (6 calculators)

| Calculator | Route | Description |
|------------|-------|-------------|
| **Degrees to Radians** | `/trigo/degrees-to-radians` | Convert angle measurements |
| **Radians to Degrees** | `/trigo/radians-to-degrees` | Convert radians to degrees |
| **Trig Calculator** | `/trigo/calculator` | Calculate sin, cos, tan, cot, sec, csc |
| **Trig Converter** | `/trigo/convertor` | Convert trigonometric values |
| **Complementary Angle** | `/trigo/complementary-angle` | Find complementary and supplementary angles |
| **Right Triangle Calculator** | `/trigo/right-triangle` | Solve right triangles using Pythagorean theorem |

### **Geometry & Conversions** (4 calculators)

| Calculator | Route | Description |
|------------|-------|-------------|
| **Polygon Calculator** | `/geometry/polygon-calculator` | Calculate area, perimeter, and properties of polygons |
| **Length Converter** | `/geometry/length-converter` | Convert between meters, kilometers, miles, feet, inches, etc. |
| **Weight Converter** | `/geometry/weight-converter` | Convert between kg, grams, pounds, ounces, etc. |

### **Health & Fitness** (2 calculators)

| Calculator | Route | Description |
|------------|-------|-------------|
| **Ideal Weight Calculator** | `/health/ideal-weight-calculator` | Calculate ideal weight using 6 different formulas (Devine, Robinson, Miller, Hamwi, Broca, Lorentz) |
| **Overweight Calculator** | `/health/over-weight-calculator` | Determine BMI and overweight percentage |

### **Utility Calculators** (3 calculators)

| Calculator | Route | Description |
|------------|-------|-------------|
| **Salary Calculator** | `/salary-calculator` | Calculate monthly, weekly, daily, and hourly wages from annual salary |
| **Table Generator** | `/table-generator` | Generate multiplication tables or data tables |
| **Matrices Calculator** | `/matrices-calculator` | Matrix operations (addition, multiplication, determinant, inverse) |

---

## 📂 Project Structure

```
click-calc/
├── src/
│   ├── app/
│   │   ├── app-routing.module.ts           # All routes defined here
│   │   ├── app.component.ts/html/css       # Main app component with sidenav
│   │   ├── app.module.ts                   # Module declarations
│   │   ├── components/
│   │   │   ├── header/                     # Header component
│   │   │   └── footer/                     # Footer component
│   │   ├── numbers/                        # Number-related calculators
│   │   ├── percentage/                     # Percentage calculators
│   │   ├── financial/                      # Financial calculators
│   │   ├── trigo/                          # Trigonometry calculators
│   │   ├── geometry/                       # Geometry & converter calculators
│   │   ├── health/                         # Health & fitness calculators
│   │   ├── index/                          # Landing/home page
│   │   ├── matrices-calc/                  # Matrix operations
│   │   ├── salary-calculator/              # Salary calculator
│   │   ├── table-generator/                # Table generator
│   │   └── decimal-to-ratio/               # Decimal to ratio converter
│   ├── assets/                             # Images, icons
│   ├── styles.css                          # Global styles
│   ├── _theme-colors.scss                  # Material theme colors
│   ├── custom-theme.scss                   # Custom theme overrides
│   ├── matStyles.css                       # Material-specific styles
│   └── main.ts                             # Application entry point
├── angular.json                            # Angular CLI configuration
├── package.json                            # Dependencies & scripts
├── tsconfig.json                           # TypeScript configuration
└── README.md                               # Original README (this file is enhanced)
```

---

## 🚀 Development Guide

### Adding a New Calculator

#### 1. Generate Component

```bash
ng generate component path/to/your-calculator
```

#### 2. Add Routing

In `src/app/app-routing.module.ts`:

```typescript
import { YourCalculatorComponent } from './path/to/your-calculator/your-calculator.component';

const routes: Routes = [
  // ... existing routes
  {
    path: 'path/to/your-calculator',
    component: YourCalculatorComponent,
  },
];
```

#### 3. Component Template Pattern

Each calculator follows this structure:

```typescript
export class YourCalculatorComponent {
  // Input properties
  input1: number = 10;
  input2: number = 20;
  
  // Result properties
  result: number = 0;
  error: string = '';
  
  constructor() {
    this.calculate();
  }
  
  calculate(): void {
    // Validation
    if (!this.validate()) {
      this.error = 'Invalid input';
      return;
    }
    // Calculation logic
    this.result = this.input1 + this.input2;
  }
  
  validate(): boolean {
    return this.input1 > 0 && this.input2 > 0;
  }
}
```

#### 4. HTML Template Pattern

```html
<div class="converter-container">
  <header class="calculator-header">
    <h1>Your Calculator Name</h1>
    <p class="description">Description here</p>
  </header>
  
  <section class="input-section">
    <mat-form-field appearance="outline">
      <mat-label>Input 1</mat-label>
      <input matInput [(ngModel)]="input1" (change)="calculate()" />
      <mat-hint *ngIf="error" class="error-message">{{ error }}</mat-hint>
    </mat-form-field>
    <button mat-raised-button color="primary" (click)="calculate()">
      Calculate
    </button>
  </section>
  
  <section class="result-section" *ngIf="result">
    <mat-card class="result-card">
      <mat-card-content>
        <p><strong>Result:</strong> {{ result }}</p>
      </mat-card-content>
    </mat-card>
  </section>
</div>
```

### Using Material Components

Import required Material modules in `app.module.ts`:

```typescript
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@NgModule({
  imports: [
    // ...
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
  ],
})
export class AppModule { }
```

---

## 🔧 Build & Deployment

### Running Tests

```bash
npm run test
```

### Linting (if configured)

```bash
ng lint
```

### Building for Production

```bash
npm run build
```

The build will optimize the application for performance and create production-ready files in the `dist/` directory.

### Deployment Options

**Option 1: GitHub Pages**
```bash
ng build --configuration production
# Upload dist/ contents to GitHub Pages
```

**Option 2: Firebase Hosting**
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

**Option 3: Traditional Web Server**
- Upload `dist/` folder to your web hosting provider
- Ensure server redirects to `index.html` for SPA routing

---

## 🎨 Customization

### Changing Theme Colors

Edit `src/_theme-colors.scss`:

```scss
// Define your color palette
$primary: mat-palette($mat-blue, 500);
$accent: mat-palette($mat-pink, A200);
$warn: mat-palette($mat-red);

// Create theme
$theme: mat-light-theme($primary, $accent, $warn);

// Include theme
@include angular-material-theme($theme);
```

### Adding Custom Styles

Global styles are in `src/styles.css`. Component-specific styles are in each component's `.css` file.

---

## 📋 Common Patterns Used

### Input Validation Pattern
All calculators validate user input before calculation:

```typescript
if (!this.validate()) {
  this.error = 'Invalid input message';
  return;
}
```

### Result Display Pattern
Results are wrapped in Material cards with conditional rendering:

```html
<mat-card *ngIf="result !== null">
  <mat-card-content>
    {{ result }}
  </mat-card-content>
</mat-card>
```

### Two-way Binding
Calculator inputs use `[(ngModel)]` for reactive updates:

```html
<input [(ngModel)]="inputValue" (change)="calculate()" />
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-calculator`)
3. Commit changes (`git commit -m 'Add amazing calculator'`)
4. Push to branch (`git push origin feature/amazing-calculator`)
5. Open a Pull Request

---

## 📜 License

This project is open source and available under the MIT License.

---

## 🙋 Support

For issues, feature requests, or questions:
- Open an issue on GitHub
- Check existing documentation
- Review calculator implementations as examples

---

## 📈 Roadmap

- [ ] Advanced chart visualizations for financial calculators
- [ ] Dark mode theme toggle
- [ ] Calculator history/saved calculations
- [ ] Mobile app version (React Native)
- [ ] API backend for advanced calculations
- [ ] Unit tests coverage improvement
- [ ] Accessibility improvements (WCAG)
- [ ] Internationalization (i18n) support

---

**Happy Calculating! 🎉**
