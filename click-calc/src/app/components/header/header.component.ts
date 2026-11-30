import { Component, OnInit, Output, EventEmitter, HostListener } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Router, NavigationEnd } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { CalculatorCategory, CalculatorRegistryService } from '../../services/calculator-registry.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent implements OnInit {
  @Output() menuToggle = new EventEmitter<void>();
  @Output() searchOpen = new EventEmitter<void>();

  isMobile = false;
  isDarkMode = false;
  activeDropdown: string | null = null;
  isIndexPage = true;
  navCategories: CalculatorCategory[] = [];

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    private themeService: ThemeService,
    public registry: CalculatorRegistryService
  ) {}

  ngOnInit(): void {
    this.navCategories = this.registry.getCategories().slice(0, 4);

    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe((result) => {
      this.isMobile = result.matches;
    });

    this.themeService.isDarkMode$.subscribe((isDark) => {
      this.isDarkMode = isDark;
    });

    this.checkIfIndexPage(this.router.url);

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.checkIfIndexPage(event.urlAfterRedirects || event.url);
    });
  }

  private checkIfIndexPage(url: string): void {
    this.isIndexPage = url === '/';
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.nav-item-wrapper')) {
      this.activeDropdown = null;
    }
  }

  toggleSidenav(): void {
    this.menuToggle.emit();
  }

  openSearch(): void {
    this.searchOpen.emit();
  }

  navigateHome(): void {
    this.router.navigate(['/']);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleDropdown(dropdown: string): void {
    this.activeDropdown = this.activeDropdown === dropdown ? null : dropdown;
  }
}
