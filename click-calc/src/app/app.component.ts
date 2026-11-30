import { Component, OnInit, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CalculatorRegistryService, CalculatorItem } from './services/calculator-registry.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'calc';
  sidenavOpen = false;
  isMobile = false;
  showSidebar = true;
  searchQuery = '';
  filteredCalculators: CalculatorItem[] = [];

  constructor(private router: Router, public registry: CalculatorRegistryService) {}

  ngOnInit() {
    this.checkScreenSize();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.checkSidebarVisibility(event.url);
        window.scrollTo(0, 0);
      });

    this.checkSidebarVisibility(this.router.url);
  }

  private checkSidebarVisibility(url: string) {
    this.showSidebar = url !== '/';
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
    this.filteredCalculators = this.registry.search(this.searchQuery);
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredCalculators = [];
  }

  isActiveRoute(route: string): boolean {
    return this.router.url === route;
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }
}
