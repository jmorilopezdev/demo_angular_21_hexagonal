import { Injectable, signal, effect, afterNextRender, Injector } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme';
  private effectCreated = false;

  currentTheme = signal<Theme>(this.getSavedTheme());

  constructor(private injector: Injector) {
    // Aplicar tema cuando cambia (solo en cliente)
    afterNextRender(() => {
      // Crear el effect dentro del contexto de inyección
      if (!this.effectCreated) {
        effect(() => {
          const theme = this.currentTheme();
          this.applyTheme(theme);
          this.saveTheme(theme);
        }, { injector: this.injector });

        this.effectCreated = true;
      }

      // Aplicar tema inicial
      this.applyTheme(this.currentTheme());
    });
  }

  private getSavedTheme(): Theme {
    try {
      const saved = localStorage.getItem(this.THEME_KEY) as Theme | null;
      if (saved) return saved;

      // Detectar preferencia del sistema
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  private saveTheme(theme: Theme): void {
    try {
      localStorage.setItem(this.THEME_KEY, theme);
    } catch {
      // En SSR o sin acceso a localStorage
    }
  }

  private applyTheme(theme: Theme): void {
    try {
      const body = document.body;

      if (theme === 'dark') {
        body.classList.add('dark-theme');
        body.classList.remove('light-theme');
      } else {
        body.classList.add('light-theme');
        body.classList.remove('dark-theme');
      }
    } catch {
      // En SSR, document.body no existe
    }
  }

  toggleTheme(): void {
    const newTheme = this.currentTheme() === 'light' ? 'dark' : 'light';
    this.currentTheme.set(newTheme);
  }

  isDarkTheme(): boolean {
    return this.currentTheme() === 'dark';
  }
}
