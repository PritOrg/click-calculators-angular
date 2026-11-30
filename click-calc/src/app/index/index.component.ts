import { Component, OnInit } from '@angular/core';
import { evaluate } from 'mathjs';
import { CalculatorCategory, CalculatorItem, CalculatorRegistryService } from '../services/calculator-registry.service';

interface IndustryPersona {
  id: string;
  label: string;
  icon: string;
  tagline: string;
  categories: string[];
  sampleRoute: string;
  sampleName: string;
}

@Component({
  selector: 'app-index',
  templateUrl: './index.component.html',
  standalone: false,
  styleUrl: './index.component.css',
})
export class IndexComponent implements OnInit {
  searchQuery = '';
  searchResults: CalculatorItem[] = [];
  activeCategoryKey: string | null = null;
  activePersonaId: string | null = null;

  quickExpr = 'sqrt(144) + 2^5';
  quickResult = '44';
  readonly quickChips = ['sqrt(144) + 2^5', '15% * 240', 'sin(30 deg)', 'factorial(7)'];

  readonly personas: IndustryPersona[] = [
    {
      id: 'stem',
      label: 'Engineers & STEM',
      icon: 'engineering',
      tagline: '3D geometry, unit circles, matrices & scientific notation',
      categories: ['Geometry', 'Trigonometry', 'Utilities'],
      sampleRoute: '/matrices-calculator',
      sampleName: 'Matrix 3D Studio',
    },
    {
      id: 'finance',
      label: 'Finance & Wealth',
      icon: 'account_balance',
      tagline: 'EMI amortization, SIP compounding, GST & payroll',
      categories: ['Finance', 'Percentage'],
      sampleRoute: '/financial/emi-calculator',
      sampleName: 'EMI Studio',
    },
    {
      id: 'education',
      label: 'Students & Educators',
      icon: 'school',
      tagline: 'Sieve of Eratosthenes, Fibonacci spirals & long division',
      categories: ['Math'],
      sampleRoute: '/number/prime-number-generator',
      sampleName: 'Prime Sieve',
    },
    {
      id: 'health',
      label: 'Health & Fitness',
      icon: 'monitor_weight',
      tagline: 'WHO BMI spectrum, Ponderal Index & clinical weight targets',
      categories: ['Health'],
      sampleRoute: '/health/ideal-weight-calculator',
      sampleName: 'BMI Studio',
    },
  ];

  categories: CalculatorCategory[] = [];
  featuredCalculators: CalculatorItem[] = [];
  totalCalculators = 0;

  constructor(public registry: CalculatorRegistryService) {}

  ngOnInit(): void {
    this.categories = this.registry.getCategories();
    this.featuredCalculators = this.registry.getFeatured();
    this.totalCalculators = this.registry.getAll().length;
    this.evaluateQuickExpr(this.quickExpr);
  }

  evaluateQuickExpr(expr: string): void {
    this.quickExpr = expr;
    if (!expr.trim()) {
      this.quickResult = '';
      return;
    }
    try {
      const val = evaluate(expr);
      this.quickResult = typeof val === 'number' ? Number(val.toFixed(6)).toString() : String(val);
    } catch {
      this.quickResult = '—';
    }
  }

  onSearchInput(query: string): void {
    this.searchQuery = query;
    this.searchResults = this.registry.search(query);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
  }

  selectCategory(key: string | null): void {
    this.activePersonaId = null;
    this.activeCategoryKey = this.activeCategoryKey === key ? null : key;
  }

  selectPersona(persona: IndustryPersona): void {
    this.activeCategoryKey = null;
    this.activePersonaId = this.activePersonaId === persona.id ? null : persona.id;
  }

  get visibleCategories(): CalculatorCategory[] {
    if (this.activePersonaId) {
      const persona = this.personas.find((p) => p.id === this.activePersonaId);
      if (persona) {
        return this.categories.filter((c) => persona.categories.includes(c.key));
      }
    }
    if (!this.activeCategoryKey) return this.categories;
    return this.categories.filter((c) => c.key === this.activeCategoryKey);
  }
}
