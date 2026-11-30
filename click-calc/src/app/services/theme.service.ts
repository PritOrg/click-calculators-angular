import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { OverlayContainer } from '@angular/cdk/overlay';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private isDarkModeSubject = new BehaviorSubject<boolean>(false);
  public isDarkMode$ = this.isDarkModeSubject.asObservable();

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private overlayContainer: OverlayContainer
  ) {
    if (isPlatformBrowser(this.platformId)) {
      // Initialize theme from localStorage
      const savedTheme = localStorage.getItem('theme');
      const isDark = savedTheme === 'dark';
      this.isDarkModeSubject.next(isDark);
      this.applyTheme(isDark);
    }
  }

  toggleTheme(): void {
    const newTheme = !this.isDarkModeSubject.value;
    this.setTheme(newTheme);
  }

  setTheme(isDarkMode: boolean): void {
    this.isDarkModeSubject.next(isDarkMode);
    this.applyTheme(isDarkMode);
  }

  private applyTheme(isDarkMode: boolean): void {
    if (isPlatformBrowser(this.platformId)) {
      const htmlElement = document.documentElement;
      const bodyElement = document.body;
      const overlayElement = this.overlayContainer.getContainerElement();

      // Remove existing theme classes
      htmlElement.classList.remove('dark-mode', 'light-mode');
      bodyElement.classList.remove('dark-mode', 'light-mode');
      overlayElement.classList.remove('dark-mode', 'light-mode');

      if (isDarkMode) {
        // Apply dark mode
        htmlElement.classList.add('dark-mode');
        bodyElement.classList.add('dark-mode');
        overlayElement.classList.add('dark-mode');
        htmlElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      } else {
        // Apply light mode
        htmlElement.classList.add('light-mode');
        bodyElement.classList.add('light-mode');
        overlayElement.classList.add('light-mode');
        htmlElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
      }

      // Dispatch custom event for any components that need to listen
      const themeChangeEvent = new CustomEvent('themechange', {
        detail: { isDarkMode },
      });
      window.dispatchEvent(themeChangeEvent);
    }
  }

  get isDarkMode(): boolean {
    return this.isDarkModeSubject.value;
  }
}
