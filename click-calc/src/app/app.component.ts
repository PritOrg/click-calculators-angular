import { Component, OnInit, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { ThemeService } from './services/theme.service';
import { filter } from 'rxjs/operators';

interface Calculator {
  name: string;
  route: string;
  icon: string;
  category: string;
  tags: string[];
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'calc';
  sidenavOpen = false;
  isMobile = false;
  showSidebar = true;
  searchQuery = '';
  filteredCalculators: Calculator[] = [];
  
  allCalculators: Calculator[] = [
    // Math & Numbers
    { name: 'Prime Generator', route: '/number/prime-number-generator', icon: '🔢', category: 'Math', tags: ['prime', 'number', 'generator', 'math'] },
    { name: 'Fibonacci Generator', route: '/number/fibonacci-series-generator', icon: '🌀', category: 'Math', tags: ['fibonacci', 'sequence', 'series', 'math'] },
    { name: 'Palindrome Checker', route: '/number/palindrome-checker', icon: '🔄', category: 'Math', tags: ['palindrome', 'checker', 'number', 'math'] },
    { name: 'Armstrong Checker', route: '/number/armstrong-number-checker', icon: '💎', category: 'Math', tags: ['armstrong', 'number', 'checker', 'math'] },
    { name: 'Factorial', route: '/number/factorial-calculator', icon: '❗', category: 'Math', tags: ['factorial', 'math', 'calculator'] },
    { name: 'LCM & GCD', route: '/number/lcm-gcd-calculator', icon: '🔢', category: 'Math', tags: ['lcm', 'gcd', 'math', 'greatest', 'common', 'divisor'] },
    { name: 'Permutation & Combination', route: '/number/permutation-combination-calc', icon: '🔀', category: 'Math', tags: ['permutation', 'combination', 'math', 'probability'] },
    { name: 'Prime Factorization', route: '/number/prime-factorization', icon: '🎯', category: 'Math', tags: ['prime', 'factorization', 'factors', 'math'] },
    { name: 'Number System Converter', route: '/number/number-system-convertor', icon: '🔄', category: 'Math', tags: ['binary', 'decimal', 'hex', 'octal', 'converter'] },
    { name: 'Number System Operations', route: '/number/number-system-operations', icon: '➕', category: 'Math', tags: ['binary', 'operations', 'math'] },
    { name: 'Large Number Calculator', route: '/number/large-number-calculator', icon: '🔢', category: 'Math', tags: ['large', 'number', 'calculator', 'big'] },
    { name: 'Scientific Notation', route: '/number/scientific-notation-calculator', icon: '🔬', category: 'Math', tags: ['scientific', 'notation', 'exponential'] },
    { name: 'Long Division', route: '/number/long-number-division-calculator', icon: '➗', category: 'Math', tags: ['division', 'long', 'math'] },
    { name: 'Decimal to Ratio', route: '/number/ratio-calculator', icon: '⚖️', category: 'Math', tags: ['decimal', 'ratio', 'fraction', 'converter'] },
    
    // Financial
    { name: 'SIP Calculator', route: '/financial/sip-calculator', icon: '📈', category: 'Finance', tags: ['sip', 'investment', 'mutual', 'fund', 'finance'] },
    { name: 'EMI Calculator', route: '/financial/emi-calculator', icon: '🏦', category: 'Finance', tags: ['emi', 'loan', 'mortgage', 'finance'] },
    { name: 'Interest Calculator', route: '/financial/interest-calculator', icon: '💰', category: 'Finance', tags: ['interest', 'simple', 'compound', 'finance'] },
    { name: 'Tax & GST Calculator', route: '/financial/tax-gst-calculator', icon: '🧾', category: 'Finance', tags: ['tax', 'gst', 'finance', 'vat'] },
    { name: 'Salary Calculator', route: '/salary-calculator', icon: '💵', category: 'Finance', tags: ['salary', 'income', 'finance', 'wages'] },
    
    // Percentage
    { name: 'Add Percentage', route: '/percentage/add', icon: '➕', category: 'Percentage', tags: ['percentage', 'percent', 'add', 'increase'] },
    { name: 'Discount Calculator', route: '/percentage/discount-calc', icon: '🏷️', category: 'Percentage', tags: ['discount', 'percentage', 'sale', 'price'] },
    
    // Geometry
    { name: 'Polygon Calculator', route: '/geometry/polygon-calculator', icon: '🔷', category: 'Geometry', tags: ['polygon', 'area', 'perimeter', 'geometry'] },
    { name: 'Length Converter', route: '/geometry/length-converter', icon: '📏', category: 'Geometry', tags: ['length', 'distance', 'converter', 'unit'] },
    { name: 'Weight Converter', route: '/geometry/weight-converter', icon: '⚖️', category: 'Geometry', tags: ['weight', 'mass', 'converter', 'unit'] },
    
    // Trigonometry
    { name: 'Trig Calculator', route: '/trigo/calculator', icon: '📐', category: 'Trigonometry', tags: ['trigonometry', 'sin', 'cos', 'tan', 'trig'] },
    { name: 'Trig Converter', route: '/trigo/convertor', icon: '🔄', category: 'Trigonometry', tags: ['trigonometry', 'converter', 'trig'] },
    { name: 'Right Triangle', route: '/trigo/right-triangle', icon: '📐', category: 'Trigonometry', tags: ['triangle', 'right', 'trigonometry'] },
    { name: 'Complementary Angle', route: '/trigo/complementary-angle', icon: '🔄', category: 'Trigonometry', tags: ['angle', 'complementary', 'trigonometry'] },
    { name: 'Degrees to Radians', route: '/trigo/degrees-to-radians', icon: '🔄', category: 'Trigonometry', tags: ['degrees', 'radians', 'converter', 'trig'] },
    { name: 'Radians to Degrees', route: '/trigo/radians-to-degrees', icon: '🔄', category: 'Trigonometry', tags: ['radians', 'degrees', 'converter', 'trig'] },
    
    // Health & Utilities
    { name: 'BMI Calculator', route: '/health/ideal-weight-calculator', icon: '🏃', category: 'Health', tags: ['bmi', 'health', 'weight', 'body', 'mass', 'index'] },
    { name: 'Overweight Calculator', route: '/health/over-weight-calculator', icon: '⚖️', category: 'Health', tags: ['overweight', 'health', 'weight'] },
    { name: 'Matrix Calculator', route: '/matrices-calculator', icon: '🔢', category: 'Utilities', tags: ['matrix', 'matrices', 'linear', 'algebra'] },
    { name: 'Table Generator', route: '/table-generator', icon: '📊', category: 'Utilities', tags: ['table', 'multiplication', 'generator'] },
  ];

  constructor(
    private themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit() {
    // Theme service automatically handles initialization
    this.checkScreenSize();
    
    // Listen to route changes to determine if sidebar should be shown
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.checkSidebarVisibility(event.url);
    });
    
    // Check initial route
    this.checkSidebarVisibility(this.router.url);
  }

  private checkSidebarVisibility(url: string) {
    // Show sidebar on all routes except root
    this.showSidebar = url !== '/';
    
    // If we're on desktop and sidebar should be shown, keep it open
    if (!this.isMobile && this.showSidebar) {
      this.sidenavOpen = true;
    }
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
    if (!this.isMobile && this.showSidebar) {
      this.sidenavOpen = true;
    } else if (this.isMobile) {
      this.sidenavOpen = false;
    }
  }

  toggleSidenav() {
    this.sidenavOpen = !this.sidenavOpen;
  }

  closeSidenavOnMobile() {
    if (this.isMobile) {
      this.sidenavOpen = false;
    }
  }
  
  filterCalculators() {
    if (!this.searchQuery.trim()) {
      this.filteredCalculators = [];
      return;
    }
    
    const query = this.searchQuery.toLowerCase().trim();
    this.filteredCalculators = this.allCalculators.filter(calc => 
      calc.name.toLowerCase().includes(query) ||
      calc.category.toLowerCase().includes(query) ||
      calc.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }
  
  clearSearch() {
    this.searchQuery = '';
    this.filteredCalculators = [];
  }
  
  isActiveRoute(route: string): boolean {
    return this.router.url === route;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenSize();
  }
}
