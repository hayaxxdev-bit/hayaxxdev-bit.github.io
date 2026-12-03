export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

const THEME_COLORS: Record<Theme, string> = {
  dark: "#030208",
  light: "#f0f8ff",
};

const isTheme = (value: string | null): value is Theme =>
  value === "light" || value === "dark";

export class ThemeController {
  private readonly root = document.documentElement;
  private readonly button = document.querySelector<HTMLButtonElement>(
    "[data-theme-toggle]",
  );
  private readonly themeColorMeta =
    document.querySelector<HTMLMetaElement>("#theme-color");

  private initialized = false;

  private readonly handleToggle = (): void => {
    const next: Theme = this.root.dataset.theme === "dark" ? "light" : "dark";

    this.switchTheme(next);
    this.persistTheme(next);
  };

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    this.applyTheme(this.resolveInitialTheme());

    this.button?.addEventListener("click", this.handleToggle);
  }

  destroy(): void {
    if (!this.initialized) return;

    this.button?.removeEventListener("click", this.handleToggle);

    this.initialized = false;
  }

  private resolveInitialTheme(): Theme {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY);

      if (isTheme(savedTheme)) {
        return savedTheme;
      }
    } catch {
      // Storage tidak tersedia; gunakan preferensi sistem.
    }

    try {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    } catch {
      return "dark";
    }
  }

  /**
   * Ganti tema dengan crossfade dari browser (View Transitions API):
   * satu snapshot dianimasikan di compositor, bukan ratusan elemen satu per satu.
   * Tanpa dukungan browser, atau saat pengguna memilih reduce motion,
   * tema langsung diganti.
   */
  private switchTheme(theme: Theme): void {
    const apply = (): void => { this.applyTheme(theme); };

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const startViewTransition: unknown = Reflect.get(
      document,
      "startViewTransition",
    );

    if (!prefersReducedMotion && typeof startViewTransition === "function") {
      startViewTransition.call(document, apply);
      return;
    }

    apply();
  }

  private applyTheme(theme: Theme): void {
    this.root.dataset.theme = theme;
    this.root.style.colorScheme = theme;

    if (this.themeColorMeta) {
      this.themeColorMeta.content = THEME_COLORS[theme];
    }

    // Label tombol statis di HTML ("Mode gelap"); statusnya dibawa aria-pressed.
    // Mengubah label sekaligus aria-pressed membuat pembaca layar membacakan
    // status yang saling bertolak belakang.
    this.button?.setAttribute("aria-pressed", String(theme === "dark"));
  }

  private persistTheme(theme: Theme): void {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage tidak tersedia; tema tetap berlaku untuk sesi ini.
    }
  }
}