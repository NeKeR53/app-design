/*
 * Variables d'un aperçu de thème : ThemeEditor (D-635) et ThemePreview (D-830). Un `var()` posé sur `<html>` ne
 * suivrait pas l'aperçu ; ses valeurs sont donc résolues ici.
 */
import type { SocleTheme, ThemeMode, ThemeToken } from "./theme";

/* Valeurs neutres de base.css, pour un aperçu complet dans les deux modes, quel que soit le mode de l'app. */
export const THEME_BASE: Record<ThemeMode, Partial<Record<ThemeToken, string>>> = {
  light: {
    surface: "#ffffff",
    "surface-side": "#f3f3f3",
    "surface-raised": "#ffffff",
    field: "#f2f2f2",
    hover: "#ececec",
    selected: "#dedede",
    line: "#e4e4e4",
    "line-strong": "#cfcfcf",
    fg: "#1a1a1a",
    "fg-2": "#5c5c5c",
    "fg-3": "#6b6b6b",
    accent: "#1d4ed8",
    "accent-fg": "#ffffff",
    "accent-text": "#1d4ed8",
    success: "#13743a",
  },
  dark: {
    surface: "#181818",
    "surface-side": "#222222",
    "surface-raised": "#262626",
    field: "#2a2a2a",
    hover: "#303030",
    selected: "#3d3d3d",
    line: "#333333",
    "line-strong": "#4a4a4a",
    fg: "#ececec",
    "fg-2": "#ababab",
    "fg-3": "#9c9c9c",
    accent: "#5b8def",
    "accent-fg": "#0b1630",
    "accent-text": "#7da4f2",
    success: "#5cc98a",
  },
};

/**
 * Variables complètes de l'aperçu pour un mode : base neutre, valeurs du thème, puis rôles dérivés
 * (sidebar, bouton principal, focus) résolus ici, car un `var()` posé sur `<html>` ne suivrait pas l'aperçu.
 */
export function themePreviewVariables(theme: SocleTheme, mode: ThemeMode): Record<string, string> {
  const t: Partial<Record<ThemeToken, string>> = { ...THEME_BASE[mode], ...theme[mode] };
  const get = (k: ThemeToken, fallback: string) => t[k] ?? fallback;
  const fg = get("fg", "#1a1a1a");
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(t)) if (v) vars[`--${k}`] = v;
  const sideFg = get("side-fg", fg);
  Object.assign(vars, {
    "--side-bg": get("side-bg", get("surface-side", "#f3f3f3")),
    "--side-fg": sideFg,
    "--side-fg-2": get("side-fg-2", get("fg-2", fg)),
    "--side-selected": get("side-selected", get("selected", "#dedede")),
    "--side-selected-fg": get("side-selected-fg", sideFg),
    "--side-indicator": get("side-indicator", get("accent", "#1d4ed8")),
    "--side-line": get("side-line", get("line", "#e4e4e4")),
    "--primary": get("primary", fg),
    "--primary-fg": get("primary-fg", get("surface", "#ffffff")),
    "--focus": get("focus", get("accent", "#1d4ed8")),
    "--table-head-bg": get("table-head-bg", "transparent"),
    "color-scheme": mode,
  });
  if (theme.fonts?.sans) vars["--font-sans"] = theme.fonts.sans;
  if (theme.typography?.headingWeight) vars["--fw-heading"] = theme.typography.headingWeight;
  return vars;
}

/* Couleur teintée (tokens/tinted.css) : les surfaces de l'aperçu suivent son propre accent. */
const mix = (part: number, base: string) => `color-mix(in oklab, var(--accent) ${part}%, ${base})`;
const TINTED: Record<ThemeMode, Partial<Record<ThemeToken, string>>> = {
  light: { "surface-side": mix(9, "#f1f3f6"), field: mix(5, "#f1f3f6"), line: mix(9, "#e1e4e9"), "line-strong": mix(14, "#cfd4db"), fg: "#1a1c20" },
  dark: { surface: mix(3, "#1d1f23"), "surface-side": mix(7, "#16181c"), field: mix(9, "#22252a"), line: mix(7, "#2d3036"), "line-strong": mix(12, "#42464e"), fg: "#eceef1" },
};

/** Variables d'une miniature (D-830) : le thème, sur les surfaces teintées de l'app si elle l'est, avec l'accent choisi. */
export function miniatureVariables(theme: SocleTheme | undefined, mode: ThemeMode, isTinted: boolean, accent: string | undefined): Record<string, string> {
  const own: SocleTheme = theme ?? { name: "" };
  const vars = themePreviewVariables(isTinted ? { ...own, [mode]: { ...TINTED[mode], ...own[mode] } } : own, mode);
  if (accent) vars["--accent"] = accent;
  return vars;
}
