export type AdminThemeMode = "light" | "sidebar-dark" | "dark";

export const ADMIN_THEME_STORAGE_KEY = "rare_admin_theme";
export const LEGACY_SIDEBAR_THEME_KEY = "rare_admin_sidebar_theme";
export const ADMIN_THEME_EVENT = "rare:admin-theme-changed";

export interface AdminThemeOption {
  id: AdminThemeMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const ADMIN_THEME_OPTIONS: AdminThemeOption[] = [
  {
    id: "light",
    label: "Light Theme",
    shortLabel: "Light",
    description: "White sidebar & white main",
  },
  {
    id: "sidebar-dark",
    label: "Dark Sidebar + Light",
    shortLabel: "Sidebar Dark",
    description: "Black sidebar & light main",
  },
  {
    id: "dark",
    label: "Full Dark Theme",
    shortLabel: "Dark",
    description: "Black sidebar & dark main",
  },
];

export function isValidAdminTheme(value: string | null): value is AdminThemeMode {
  return value === "light" || value === "sidebar-dark" || value === "dark";
}

export function readStoredAdminTheme(): AdminThemeMode {
  if (typeof window === "undefined") return "sidebar-dark";
  try {
    const saved = window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY);
    if (isValidAdminTheme(saved)) return saved;
    const legacy = window.localStorage.getItem(LEGACY_SIDEBAR_THEME_KEY);
    if (legacy === "light") return "light";
    if (legacy === "dark") return "sidebar-dark";
  } catch {
    // Ignored
  }
  return "sidebar-dark";
}

export function saveAndBroadcastAdminTheme(mode: AdminThemeMode) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_THEME_STORAGE_KEY, mode);
    window.dispatchEvent(
      new CustomEvent<{ mode: AdminThemeMode }>(ADMIN_THEME_EVENT, {
        detail: { mode },
      })
    );
  } catch {
    // Ignored
  }
}
