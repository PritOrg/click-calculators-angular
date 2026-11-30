import { Component, OnInit, HostListener, ViewChild } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CalculatorCategory, CalculatorItem, CalculatorRegistryService } from './services/calculator-registry.service';
import { CommandPaletteComponent } from './shared/components/command-palette.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  @ViewChild('cmdPalette') cmdPalette?: CommandPaletteComponent;

  title = 'calc';
  sidenavOpen = false;
  isMobile = false;
  showSidebar = true;
  searchQuery = '';
  filteredCalculators: CalculatorItem[] = [];
  categories: CalculatorCategory[] = [];
  featuredCalculators: CalculatorItem[] = [];

  constructor(
    private router: Router,
    public registry: CalculatorRegistryService
  ) {}

  ngOnInit(): void {
    this.categories = this.registry.getCategories();
    this.featuredCalculators = this.registry.getFeatured();
    this.checkScreenSize();

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.checkSidebarVisibility(event.urlAfterRedirects || event.url);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    this.checkSidebarVisibility(this.router.url);
  }

  private checkSidebarVisibility(url: string): void {
    this.showSidebar = url !== '/';
    if (!this.isMobile && this.showSidebar) {
      this.sidenavOpen = true;
    }
  }

  private checkScreenSize(): void {
    this.isMobile = window.innerWidth <= 768;
    if (!this.isMobile && this.showSidebar) {
      this.sidenavOpen = true;
    } else if (this.isMobile) {
      this.sidenavOpen = false;
    }
  }

  toggleSidenav(): void {
    this.sidenavOpen = !this.sidenavOpen;
  }

  closeSidenavOnMobile(): void {
    if (this.isMobile) {
      this.sidenavOpen = false;
    }
  }

  openCommandPalette(): void {
    this.cmdPalette?.open();
  }

  filterCalculators(): void {
    this.filteredCalculators = this.registry.search(this.searchQuery);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.filteredCalculators = [];
  }

  isActiveRoute(route: string): boolean {
    return this.router.url === route;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }
}
