export type Theme = "light" | "dark" | "system";

export type UserSettings = {
  highlightConflicts: boolean;
  highlightRowColBox: boolean;
  theme: Theme;
  haptics: boolean;
};

const SETTINGS_KEY = "sudoku.settings.v1";

export const DEFAULT_SETTINGS: UserSettings = {
  highlightConflicts: true,
  highlightRowColBox: true,
  theme: "system",
  haptics: true
};

export function loadSettings(): UserSettings {
  if (typeof localStorage === "undefined") {
    return DEFAULT_SETTINGS;
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      highlightConflicts: parsed.highlightConflicts ?? DEFAULT_SETTINGS.highlightConflicts,
      highlightRowColBox: parsed.highlightRowColBox ?? DEFAULT_SETTINGS.highlightRowColBox,
      theme: parsed.theme ?? DEFAULT_SETTINGS.theme,
      haptics: parsed.haptics ?? DEFAULT_SETTINGS.haptics
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof localStorage === "undefined") {
    return;
  }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function applyTheme(theme: Theme): void {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  if (theme === "system") {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    root.setAttribute("data-theme", prefersDark ? "dark" : "light");
    return;
  }
  root.setAttribute("data-theme", theme);
}
