import { Component, OnInit, HostListener, AfterViewInit, ElementRef, NgZone, QueryList, ViewChildren, OnDestroy } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import Fuse, { IFuseOptions } from 'fuse.js';

@Component({
  selector: 'app-index',
  templateUrl: './index.component.html',
  standalone: false,
  styleUrls: ['./index.component.css']
})
export class IndexComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('sectionRef')
  sectionRefs!: QueryList<ElementRef<HTMLElement>>;
  
  searchQuery: string = '';
  searchResults: CalculatorItem[] = [];
  showScrollToTop: boolean = false;
  activeCategory: string | null = null;
  
  // Statistics
  totalCalculators: number = 0;
  featuredCalculators: CalculatorItem[] = [];
  
  private fuse!: Fuse<CalculatorItem>;

  constructor(private viewportScroller: ViewportScroller, private zone: NgZone) {}

  // Listen to window scroll events
  @HostListener('window:scroll', ['$event'])
  onWindowScroll() {
    this.updateScrollState();
  }
  
  calculatorSections: CalculatorSection[] = [
    {
      id: 'percentage',
      title: 'Percentage Calculations',
      icon: 'percent',
      color: '#4CAF50',
      description: 'Master percentage calculations for everyday use',
      items: [
        { 
          title: 'Percentage Calculator',
          description: 'Calculate percentages instantly with multiple formats and real-time results',
          link: '/percentage/add',
          icon: 'calculate',
          tags: ['Popular', 'Basic'],
          features: ['Instant calculation', 'Multiple formats', 'Step-by-step guide'],
          previewImage: 'assets/images/percentage-add.png',
          isFeatured: true
        },
        { 
          title: 'Discount Calculator',
          description: 'Calculate discounts, sale prices, and savings with precision',
          link: '/percentage/discount-calc',
          icon: 'local_offer',
          tags: ['Shopping', 'Finance'],
          features: ['Price comparison', 'Bulk calculations', 'Savings analysis'],
          previewImage: 'assets/images/discount-calc.png',
          isFeatured: true
        }
      ]
    },
    {
      id: 'trigonometry',
      title: 'Trigonometry Tools',
      icon: 'functions',
      color: '#2196F3',
      description: 'Advanced trigonometric calculations and conversions',
      items: [
        { 
          title: 'Degrees to Radians',
          description: 'Convert angle measurements between degrees and radians seamlessly',
          link: '/trigo/degrees-to-radians',
          icon: 'transform',
          tags: ['Conversion', 'Angles'],
          features: ['Precise conversion', 'Multiple decimal places', 'Formula display'],
          previewImage: 'assets/images/deg-to-rad.png'
        },
        { 
          title: 'Radians to Degrees',
          description: 'Reverse angle conversions with step-by-step explanations',
          link: '/trigo/radians-to-degrees',
          icon: 'change_circle',
          tags: ['Conversion', 'Angles'],
          features: ['Reverse conversion', 'Visual representation', 'Quick reference'],
          previewImage: 'assets/images/rad-to-deg.png'
        },
        { 
          title: 'Trigonometry Converter',
          description: 'Multi-functional angle transformation tool with formula display',
          link: '/trigo/convertor',
          icon: 'alt_route',
          tags: ['Advanced', 'Multi-function'],
          features: ['Multiple conversions', 'Formula display', 'History tracking'],
          previewImage: 'assets/images/trigo-convert.png'
        },
        { 
          title: 'Trigonometry Calculator',
          description: 'Complete trigonometric calculator with all functions and custom angles',
          link: '/trigo/calculator',
          icon: 'calculate',
          tags: ['Advanced', 'Scientific'],
          features: ['All trig functions', 'Custom angles', 'Graph visualization'],
          previewImage: 'assets/images/trigo-calc.png',
          isFeatured: true
        },
        { 
          title: 'Complementary Angle',
          description: 'Calculate complementary angles with visual representation',
          link: '/trigo/complementary-angle',
          icon: 'architecture',
          tags: ['Geometry', 'Basic'],
          features: ['Visual representation', 'Quick calculation', 'Educational mode'],
          previewImage: 'assets/images/comp-angle.png'
        },
        { 
          title: 'Right Triangle Calculator',
          description: 'Solve right triangle problems with comprehensive side and angle calculations',
          link: '/trigo/right-triangle',
          icon: 'change_history',
          tags: ['Geometry', 'Practical'],
          features: ['Side calculations', 'Angle calculations', 'Interactive diagram'],
          previewImage: 'assets/images/right-triangle.png'
        }
      ]
    },
    {
      id: 'geometry',
      title: 'Geometry Calculators',
      icon: 'square_foot',
      color: '#9C27B0',
      description: 'Shape calculations and unit conversions',
      items: [
        { 
          title: 'Polygon Calculator',
          description: 'Compute polygon properties including area, perimeter, and angles',
          link: '/geometry/polygon-calculator',
          icon: 'category',
          tags: ['Geometry', 'Shapes'],
          features: ['Area calculation', 'Perimeter calculation', 'Interior angles'],
          previewImage: 'assets/images/polygon-calc.png'
        },
        { 
          title: 'Weight Converter',
          description: 'Convert between different weight units with instant results',
          link: '/geometry/weight-converter',
          icon: 'scale',
          tags: ['Conversion', 'Utility'],
          features: ['Multiple units', 'Instant results', 'Metric & Imperial'],
          previewImage: 'assets/images/weight-conv.png'
        },
        { 
          title: 'Length Converter',
          description: 'Convert between different length units effortlessly',
          link: '/geometry/length-converter',
          icon: 'straighten',
          tags: ['Conversion', 'Utility'],
          features: ['Multiple units', 'Instant results', 'Common conversions'],
          previewImage: 'assets/images/length-conv.png'
        }
      ]
    },
    {
      id: 'numbers',
      title: 'Number Calculators',
      icon: 'tag',
      color: '#FF5722',
      description: 'Advanced number operations and conversions',
      items: [
        { 
          title: 'Large Number Calculator',
          description: 'Handle and calculate with extremely large numbers using scientific notation',
          link: '/number/large-number-calculator',
          icon: 'exposure_plus_2',
          tags: ['Advanced', 'Scientific'],
          features: ['Big number support', 'Scientific notation', 'Precision control'],
          previewImage: 'assets/images/large-num.png'
        },
        { 
          title: 'Scientific Notation Calculator',
          description: 'Convert numbers to and from scientific notation with decimal precision',
          link: '/number/scientific-notation-calculator',
          icon: 'functions',
          tags: ['Scientific', 'Conversion'],
          features: ['Bi-directional conversion', 'Decimal precision', 'Exponent display'],
          previewImage: 'assets/images/sci-notation.png'
        },
        { 
          title: 'Long Division Calculator',
          description: 'Perform long division with step-by-step solution and remainder display',
          link: '/number/long-number-division-calculator',
          icon: 'format_list_numbered',
          tags: ['Basic Math', 'Education'],
          features: ['Step-by-step solution', 'Remainder display', 'Educational mode'],
          previewImage: 'assets/images/long-division.png'
        },
        { 
          title: 'Prime Factorization',
          description: 'Find prime factors with factorization tree and exponential form',
          link: '/number/prime-factorization',
          icon: 'filter_none',
          tags: ['Mathematics', 'Prime Numbers'],
          features: ['Factorization tree', 'Exponential form', 'Prime detection'],
          previewImage: 'assets/images/prime-factor.png'
        },
        { 
          title: 'Decimal to Ratio Converter',
          description: 'Convert decimal numbers to simplified ratios and fractions',
          link: '/number/ratio-calculator',
          icon: 'compare_arrows',
          tags: ['Conversion', 'Mathematics'],
          features: ['Simplification', 'Fraction conversion', 'Decimal precision'],
          previewImage: 'assets/images/ratio-conv.png'
        },
        { 
          title: 'LCM and GCD Calculator',
          description: 'Calculate LCM and GCD with step-by-step solution for multiple numbers',
          link: '/number/lcm-gcd-calculator',
          icon: 'calculate',
          tags: ['Mathematics', 'Number Theory'],
          features: ['Multiple numbers', 'Step-by-step', 'Prime factorization'],
          previewImage: 'assets/images/lcm-gcd.png'
        },
        { 
          title: 'Number System Converter',
          description: 'Convert between Binary, Octal, Decimal, and Hexadecimal systems',
          link: '/number/number-system-convertor',
          icon: 'swap_horiz',
          tags: ['Conversion', 'Programming'],
          features: ['Binary, Octal, Decimal, Hex', 'Instant results', 'Bit representation'],
          previewImage: 'assets/images/number-system.png'
        },
        { 
          title: 'Number System Operations',
          description: 'Perform arithmetic operations in different number systems',
          link: '/number/number-system-operations',
          icon: 'functions',
          tags: ['Mathematics', 'Advanced'],
          features: ['Add, Subtract, Multiply, Divide', 'Multiple bases', 'Step-by-step'],
          previewImage: 'assets/images/number-ops.png'
        },
        { 
          title: 'Permutation & Combination',
          description: 'Calculate permutations and combinations with step-by-step solutions',
          link: '/number/permutation-combination-calc',
          icon: 'shuffle',
          tags: ['Mathematics', 'Probability'],
          features: ['Step-by-step solution', 'Multiple inputs', 'Formula display'],
          previewImage: 'assets/images/perm-comb.png'
        },
        { 
          title: 'Factorial Calculator',
          description: 'Calculate factorial of numbers with large number support',
          link: '/number/factorial-calculator',
          icon: 'format_list_numbered',
          tags: ['Mathematics', 'Basic'],
          features: ['Large number support', 'Step-by-step', 'Scientific notation'],
          previewImage: 'assets/images/factorial.png'
        },
        { 
          title: 'Prime Number Generator',
          description: 'Generate prime numbers using Sieve of Eratosthenes algorithm',
          link: '/number/prime-number-generator',
          icon: 'filter_list',
          tags: ['Mathematics', 'Number Theory'],
          features: ['Sieve algorithm', 'Prime gap analysis', 'Export options'],
          previewImage: 'assets/images/prime-generator.png',
          isFeatured: true
        },
        { 
          title: 'Fibonacci Series Generator',
          description: 'Generate Fibonacci sequences with golden ratio analysis',
          link: '/number/fibonacci-series-generator',
          icon: 'trending_up',
          tags: ['Mathematics', 'Sequences'],
          features: ['Golden ratio', 'Custom starting values', 'Visual analysis'],
          previewImage: 'assets/images/fibonacci-generator.png'
        },
        { 
          title: 'Palindrome Checker',
          description: 'Check numbers and text for palindrome properties with bulk processing',
          link: '/number/palindrome-checker',
          icon: 'compare_arrows',
          tags: ['Mathematics', 'Text Processing'],
          features: ['Number & text support', 'Bulk processing', 'Custom filtering'],
          previewImage: 'assets/images/palindrome-checker.png'
        },
        { 
          title: 'Armstrong Number Checker',
          description: 'Check and generate Armstrong numbers with educational steps',
          link: '/number/armstrong-number-checker',
          icon: 'auto_awesome',
          tags: ['Mathematics', 'Number Theory'],
          features: ['Check numbers', 'Generate in ranges', 'Educational mode'],
          previewImage: 'assets/images/armstrong-checker.png'
        }
      ]
    },
    {
      id: 'health',
      title: 'Health Calculators',
      icon: 'favorite',
      color: '#E91E63',
      description: 'Health and fitness calculation tools',
      items: [
        { 
          title: 'Ideal Weight Calculator',
          description: 'Find your ideal weight range based on BMI and body metrics',
          link: '/health/ideal-weight-calculator',
          icon: 'accessibility_new',
          tags: ['Health', 'Fitness'],
          features: ['BMI-based', 'Age-adjusted', 'Multiple formulas'],
          previewImage: 'assets/images/ideal-weight.png'
        },
        { 
          title: 'Overweight Calculator',
          description: 'Assess your weight status with BMI check and recommendations',
          link: '/health/over-weight-calculator',
          icon: 'fitness_center',
          tags: ['Health', 'Wellness'],
          features: ['BMI check', 'Weight suggestions', 'Health tips'],
          previewImage: 'assets/images/overweight-calc.png'
        }
      ]
    },
    {
      id: 'financial',
      title: 'Financial Calculators',
      icon: 'account_balance',
      color: '#00BCD4',
      description: 'Investment and financial planning tools',
      items: [
        { 
          title: 'SIP Calculator',
          description: 'Calculate Systematic Investment Plan returns with future value projections',
          link: '/financial/sip-calculator',
          icon: 'trending_up',
          tags: ['Finance', 'Investment'],
          features: ['Future value', 'Customizable inputs', 'Return analysis'],
          previewImage: 'assets/images/sip-calc.png',
          isFeatured: true
        },
        { 
          title: 'Interest Calculator',
          description: 'Calculate simple and compound interest with detailed breakdown',
          link: '/financial/interest-calculator',
          icon: 'monetization_on',
          tags: ['Finance', 'Savings'],
          features: ['Simple & compound', 'Detailed breakdown', 'Comparison mode'],
          previewImage: 'assets/images/interest-calc.png'
        },
        { 
          title: 'EMI Calculator',
          description: 'Calculate Equated Monthly Installments with interest rate analysis',
          link: '/financial/emi-calculator',
          icon: 'credit_card',
          tags: ['Finance', 'Loans'],
          features: ['Loan amount', 'Interest analysis', 'Amortization schedule'],
          previewImage: 'assets/images/emi-calc.png'
        },
        { 
          title: 'Tax and GST Calculator',
          description: 'Calculate taxes and GST with comprehensive breakdown',
          link: '/financial/tax-gst-calculator',
          icon: 'receipt',
          tags: ['Finance', 'Tax'],
          features: ['Tax calculation', 'GST breakdown', 'Multiple rates'],
          previewImage: 'assets/images/tax-gst.png'
        }
      ]
    },
    {
      id: 'utility',
      title: 'Utility Calculators',
      icon: 'build_circle',
      color: '#FF9800',
      description: 'Practical tools for everyday calculations',
      items: [
        { 
          title: 'Multiplication Table Generator',
          description: 'Create custom multiplication tables with printable format',
          link: '/table-generator',
          icon: 'grid_on',
          tags: ['Education', 'Basic Math'],
          features: ['Customizable range', 'Printable format', 'Export options'],
          previewImage: 'assets/images/table-gen.png'
        },
        { 
          title: 'Salary Calculator',
          description: 'Compute precise salary details with tax calculation',
          link: '/salary-calculator',
          icon: 'payments',
          tags: ['Finance', 'Professional'],
          features: ['Tax calculation', 'Multiple currencies', 'Deductions'],
          previewImage: 'assets/images/salary-calc.png'
        },
        { 
          title: 'Matrix Calculator',
          description: 'Perform matrix calculations including determinant and multiplication',
          link: '/matrices-calculator',
          icon: 'table_chart',
          tags: ['Linear Algebra', 'Advanced'],
          features: ['Determinant', 'Multiplication', 'Inverse matrix'],
          previewImage: 'assets/images/matrix-calc.png'
        }
      ]
    }
  ];
  private allCalculators: CalculatorItem[];
  private fuse: Fuse<CalculatorItem>;
  private sectionElements: HTMLElement[] = [];
  private scrollContainer: HTMLElement | null = null;
  private readonly headerOffset = 130;
  private useWindowScroll: boolean = true;
  private containerScrollListener?: () => void;

  constructor(private readonly zone: NgZone) {
    this.allCalculators = this.flattenCalculators(this.calculatorSections);
    this.totalCalculators = this.allCalculators.length;
    this.featuredCalculators = this.allCalculators.filter(calc => calc.isFeatured);

    const fuseOptions: IFuseOptions<CalculatorItem> = {
      keys: [
        { name: 'title', weight: 0.4 },
        { name: 'description', weight: 0.3 },
        { name: 'tags', weight: 0.2 },
        { name: 'features', weight: 0.1 }
      ],
      threshold: 0.4,
      includeScore: true,
      minMatchCharLength: 2
    };

    this.fuse = new Fuse(this.allCalculators, fuseOptions);
  }

  ngOnInit(): void {
    // Initialize component
  }

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        this.updateSectionElements();
        this.scrollContainer = this.detectScrollContainer();

        if (this.scrollContainer) {
          this.containerScrollListener = () => {
            const scrollTop = this.getScrollPosition();
            this.zone.run(() => this.applyScrollState(scrollTop));
          };

          this.scrollContainer.addEventListener('scroll', this.containerScrollListener, { passive: true });
        }

        this.zone.run(() => this.applyScrollState(this.getScrollPosition()));
      });
    });
  }

  ngOnDestroy(): void {
    if (this.scrollContainer && this.containerScrollListener) {
      this.scrollContainer.removeEventListener('scroll', this.containerScrollListener);
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    if (this.useWindowScroll) {
      this.applyScrollState(this.getScrollPosition());
    }
  }

  private flattenCalculators(sections: CalculatorSection[]): CalculatorItem[] {
    return sections.flatMap(section => section.items);
  }

  scrollToTop(): void {
    const scrollContainer = this.detectScrollContainer();
    
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
      console.log('✓ Scrolled to top via container');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      console.log('✓ Scrolled to top via window');
    }

    this.activeCategory = null;
    this.showScrollToTop = false;
  }

  searchCalculators(event: any): void {
    const query = event.target.value.trim();
    this.searchQuery = query;
    
    if (query) {
      const results = this.fuse.search(query);
      this.searchResults = results.map(result => result.item);
    } else {
      this.searchResults = [];
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (!element) {
      console.warn(`Section with id '${sectionId}' not found.`);
      return;
    }

    const scrollContainer = this.detectScrollContainer();
    
    if (scrollContainer) {
      // Calculate position relative to scroll container
      const containerTop = scrollContainer.getBoundingClientRect().top;
      const targetTop = element.getBoundingClientRect().top;
      const currentScroll = scrollContainer.scrollTop;
      
      const scrollToPosition = currentScroll + (targetTop - containerTop) - 20;
      
      scrollContainer.scrollTo({
        top: Math.max(scrollToPosition, 0),
        behavior: 'smooth'
      });
      
      console.log('✓ Scrolled to section:', sectionId, { scrollToPosition });
    } else {
      // Fallback to window scroll
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - 80;
      
      window.scrollTo({
        top: Math.max(offsetPosition, 0),
        behavior: 'smooth'
      });
    }

    this.activeCategory = sectionId;
  }

  getCategoryCalculatorCount(categoryId: string): number {
    const section = this.calculatorSections.find(s => s.id === categoryId);
    return section ? section.items.length : 0;
  }
  getRandomGradient(): string {
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'
    ];
    return gradients[Math.floor(Math.random() * gradients.length)];
  }

  quickAccessTags = [
    { label: 'Percentage', query: 'percentage', icon: 'percent' },
    { label: 'Finance', query: 'finance', icon: 'attach_money' },
    { label: 'Geometry', query: 'geometry', icon: 'square_foot' },
    { label: 'Conversion', query: 'conversion', icon: 'swap_horiz' }
  ];
  
  private updateSectionElements(): void {
    if (!this.sectionRefs) {
      this.sectionElements = [];
      return;
    }

    this.sectionElements = this.sectionRefs.toArray().map(ref => ref.nativeElement);
  }

  private detectScrollContainer(): HTMLElement | null {
    // Always use .page-content as the scroll container for this app architecture
    const pageContent = document.querySelector('.page-content') as HTMLElement | null;
    
    if (pageContent) {
      console.log('✓ Using .page-content as scroll container');
      this.useWindowScroll = false;
      return pageContent;
    }
    
    // Fallback to window if .page-content doesn't exist
    console.warn('⚠ .page-content not found. Using window scroll.');
    this.useWindowScroll = true;
    return null;
  }

  private getScrollPosition(): number {
    if (!this.useWindowScroll && this.scrollContainer) {
      return this.scrollContainer.scrollTop;
    }

    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  private applyScrollState(scrollTop: number): void {
    // Show scroll-to-top button when scrolled down 200px
    this.showScrollToTop = scrollTop > 200;

    // Update active section based on scroll position
    const activeSection = this.computeActiveSection(scrollTop);
    if (this.activeCategory !== activeSection) {
      this.activeCategory = activeSection;
    }
  }

  private computeActiveSection(scrollTop: number): string | null {
    if (!this.sectionElements.length) {
      return null;
    }

    let current: string | null = null;
    const activationOffset = this.headerOffset + 40;

    for (const element of this.sectionElements) {
      const elementTop = this.getElementOffsetTop(element);
      if (scrollTop >= elementTop - activationOffset) {
        current = element.id;
      }
    }

    return current;
  }

  private getElementOffsetTop(element: HTMLElement): number {
    if (!this.useWindowScroll && this.scrollContainer) {
      const containerRect = this.scrollContainer.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      return elementRect.top - containerRect.top + this.scrollContainer.scrollTop;
    }

    return element.getBoundingClientRect().top + window.pageYOffset;
  }
}

// Interface Definitions
interface CalculatorItem {
  title: string;
  description: string;
  link: string;
  icon: string;
  tags?: string[];
  features?: string[];
  previewImage?: string;
  isFeatured?: boolean;
}

interface CalculatorSection {
  id: string;
  title: string;
  icon: string;
  color: string;
  description: string;
  items: CalculatorItem[];
}