/**
 * Thèmes de l'utilisateur (D-634) : lecture et écriture d'un thème en JSON, et vérification d'un accent libre.
 * Fonctions pures : aucun accès au DOM. Une valeur n'est acceptée que si elle est sûre à poser comme variable CSS :
 * couleur hexadécimale, rgb() ou hsl() à valeurs numériques, longueur simple, pile de polices de noms simples.
 */
import { frenchMessages, type SocleMessages } from "../i18n/messages";
import { accentContrasts } from "./SocleProvider";
import { THEME_TOKENS, type SocleTheme, type ThemeToken } from "./theme";

type Messages = Pick<
  SocleMessages,
  | "themeParseNotObject"
  | "themeParseNoName"
  | "themeParseUnknown"
  | "themeParseRejected"
  | "themeAccentInvalid"
  | "themeAccentWhiteText"
  | "themeAccentDarkText"
  | "themeAccentDarkFg"
  | "locale"
>;

const NUM = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)`;
const PCT = String.raw`${NUM}%`;
const ALPHA = String.raw`(?:${NUM}%?)`;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB = new RegExp(
  String.raw`^rgba?\(\s*(?:${NUM}%?\s*,\s*${NUM}%?\s*,\s*${NUM}%?(?:\s*,\s*${ALPHA})?|${NUM}%?\s+${NUM}%?\s+${NUM}%?(?:\s*/\s*${ALPHA})?)\s*\)$`,
  "i",
);
const HSL = new RegExp(
  String.raw`^hsla?\(\s*(?:${NUM}(?:deg)?\s*,\s*${PCT}\s*,\s*${PCT}(?:\s*,\s*${ALPHA})?|${NUM}(?:deg)?\s+${PCT}\s+${PCT}(?:\s*/\s*${ALPHA})?)\s*\)$`,
  "i",
);
const LENGTH = /^(?:0|\d{1,3}(?:\.\d+)?(?:px|rem|em))$/;
const SHADOW_LAYER = new RegExp(String.raw`^(?:inset\s+)?(?:${NUM}(?:px)?\s+){2,4}(\S.*)$`, "i");
const FONT_NAME = /^(?:"[A-Za-z0-9 \-]{1,40}"|'[A-Za-z0-9 \-]{1,40}'|-?[A-Za-z][A-Za-z0-9\-]{0,39}(?: [A-Za-z][A-Za-z0-9\-]{0,39}){0,3})$/;
const WEIGHTS = ["400", "500", "600", "700", "800"] as const;
const PATH_D = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s\-eE]{1,4000}$/;
const VIEWBOX = new RegExp(String.raw`^${NUM}(?:[\s,]+${NUM}){3}$`);

/** Couleur sûre : hexadécimal, rgb()/rgba(), hsl()/hsla() à valeurs numériques, ou `transparent`. */
export function isSafeColor(value: string): boolean {
  const v = value.trim();
  return v === "transparent" || HEX.test(v) || RGB.test(v) || HSL.test(v);
}

/** Longueur sûre : `0`, ou un nombre en px, rem ou em (rayons). */
export function isSafeLength(value: string): boolean {
  return LENGTH.test(value.trim());
}

/** Pile de polices sûre : noms simples ou entre guillemets, séparés par des virgules ; au plus 8 noms. */
export function isSafeFontStack(value: string): boolean {
  const parts = value.split(",").map((p) => p.trim());
  return value.length <= 300 && parts.length <= 8 && parts.every((p) => FONT_NAME.test(p));
}

/** Ombre sûre : `none`, ou des couches « [inset] x y [flou] [étalement] couleur » séparées par des virgules. */
function isSafeShadow(value: string): boolean {
  const v = value.trim();
  if (v === "none") return true;
  // Les virgules des fonctions de couleur ne séparent pas les couches.
  const layers = v.split(/,(?![^(]*\))/).map((l) => l.trim());
  return layers.length <= 4 && layers.every((l) => {
    const m = SHADOW_LAYER.exec(l);
    return Boolean(m?.[1] && isSafeColor(m[1]));
  });
}

const isToken = (k: string): k is ThemeToken => (THEME_TOKENS as readonly string[]).includes(k);
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function pickEnum<T extends string>(raw: Record<string, unknown>, key: string, allowed: readonly T[], path: string, issues: string[], m: Messages): T | undefined {
  const v = raw[key];
  if (v === undefined) return undefined;
  if (typeof v === "string" && (allowed as readonly string[]).includes(v)) return v as T;
  issues.push(m.themeParseRejected(`${path}.${key}`));
  return undefined;
}

/**
 * Lit un thème venu de l'extérieur (fichier JSON importé, stockage). Garde ce qui est sûr, ignore les clés
 * inconnues et refuse les valeurs CSS dangereuses ; chaque écart est décrit dans `issues`, en langue des messages.
 * `theme` est `null` si l'entrée n'est pas un objet ou n'a pas de nom.
 */
export function parseTheme(json: unknown, messages: Messages = frenchMessages): { theme: SocleTheme | null; issues: string[] } {
  const m = messages;
  const issues: string[] = [];
  const raw = typeof json === "string" ? safeJson(json) : json;
  if (!isObject(raw)) return { theme: null, issues: [m.themeParseNotObject] };
  const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 64) : "";
  if (!name) return { theme: null, issues: [m.themeParseNoName] };
  const theme: SocleTheme = { name };
  const known = new Set(["name", "label", "light", "dark", "fonts", "radius", "signature", "typography", "icons", "format"]);
  for (const k of Object.keys(raw)) if (!known.has(k)) issues.push(m.themeParseUnknown(k));
  if (typeof raw.label === "string" && raw.label.trim()) theme.label = raw.label.trim().slice(0, 64);

  for (const mode of ["light", "dark"] as const) {
    const values = raw[mode];
    if (values === undefined) continue;
    if (!isObject(values)) {
      issues.push(m.themeParseRejected(mode));
      continue;
    }
    const out: Partial<Record<ThemeToken, string>> = {};
    for (const [k, v] of Object.entries(values)) {
      if (!isToken(k)) {
        issues.push(m.themeParseUnknown(`${mode}.${k}`));
        continue;
      }
      const ok = typeof v === "string" && (k.startsWith("shadow-") ? isSafeShadow(v) : isSafeColor(v));
      if (ok) out[k] = v.trim();
      else issues.push(m.themeParseRejected(`${mode}.${k}`));
    }
    if (Object.keys(out).length) theme[mode] = out;
  }

  if (isObject(raw.fonts)) {
    const fonts: NonNullable<SocleTheme["fonts"]> = {};
    for (const k of ["sans", "mono"] as const) {
      const v = raw.fonts[k];
      if (v === undefined) continue;
      if (typeof v === "string" && isSafeFontStack(v)) fonts[k] = v.trim();
      else issues.push(m.themeParseRejected(`fonts.${k}`));
    }
    if (Object.keys(fonts).length) theme.fonts = fonts;
  } else if (raw.fonts !== undefined) issues.push(m.themeParseRejected("fonts"));

  if (isObject(raw.radius)) {
    const radius: NonNullable<SocleTheme["radius"]> = {};
    for (const k of ["sm", "md", "lg"] as const) {
      const v = raw.radius[k];
      if (v === undefined) continue;
      if (typeof v === "string" && isSafeLength(v)) radius[k] = v.trim();
      else issues.push(m.themeParseRejected(`radius.${k}`));
    }
    if (Object.keys(radius).length) theme.radius = radius;
  } else if (raw.radius !== undefined) issues.push(m.themeParseRejected("radius"));

  if (isObject(raw.signature)) {
    const sig: NonNullable<SocleTheme["signature"]> = {};
    const r = raw.signature;
    const navIndicator = pickEnum(r, "navIndicator", ["fill", "bar"] as const, "signature", issues, m);
    const tabs = pickEnum(r, "tabs", ["pill", "underline"] as const, "signature", issues, m);
    const tableHeader = pickEnum(r, "tableHeader", ["plain", "tinted"] as const, "signature", issues, m);
    const buttonSecondary = pickEnum(r, "buttonSecondary", ["fill", "outline"] as const, "signature", issues, m);
    const focusRing = pickEnum(r, "focusRing", ["thin", "thick"] as const, "signature", issues, m);
    if (navIndicator) sig.navIndicator = navIndicator;
    if (tabs) sig.tabs = tabs;
    if (tableHeader) sig.tableHeader = tableHeader;
    if (buttonSecondary) sig.buttonSecondary = buttonSecondary;
    if (focusRing) sig.focusRing = focusRing;
    for (const k of Object.keys(r))
      if (!["navIndicator", "tabs", "tableHeader", "buttonSecondary", "focusRing"].includes(k)) issues.push(m.themeParseUnknown(`signature.${k}`));
    if (Object.keys(sig).length) theme.signature = sig;
  } else if (raw.signature !== undefined) issues.push(m.themeParseRejected("signature"));

  if (isObject(raw.typography)) {
    const w = raw.typography.headingWeight;
    const weight = typeof w === "number" ? String(w) : w;
    if (typeof weight === "string" && (WEIGHTS as readonly string[]).includes(weight)) theme.typography = { headingWeight: weight };
    else if (w !== undefined) issues.push(m.themeParseRejected("typography.headingWeight"));
  } else if (raw.typography !== undefined) issues.push(m.themeParseRejected("typography"));

  if (isObject(raw.icons)) {
    const { viewBox, paths } = raw.icons;
    if (typeof viewBox === "string" && VIEWBOX.test(viewBox.trim()) && isObject(paths)) {
      const safe: Record<string, string> = {};
      for (const [k, d] of Object.entries(paths)) {
        if (typeof d === "string" && /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(k) && PATH_D.test(d)) safe[k] = d;
        else issues.push(m.themeParseRejected(`icons.paths.${k}`));
      }
      if (Object.keys(safe).length) theme.icons = { viewBox: viewBox.trim(), paths: safe as NonNullable<SocleTheme["icons"]>["paths"] };
    } else issues.push(m.themeParseRejected("icons"));
  } else if (raw.icons !== undefined) issues.push(m.themeParseRejected("icons"));

  return { theme, issues };
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Format écrit par `serializeTheme`, relu par `parseTheme`. */
export const THEME_FORMAT = "socle-theme/1";

/**
 * Écrit un thème en JSON lisible (indentation de 2), clés dans un ordre stable, sans valeur vide. Relu tel quel
 * par `parseTheme`. Les tokens suivent l'ordre de `THEME_TOKENS`.
 */
export function serializeTheme(theme: SocleTheme): string {
  const ordered = (values: Partial<Record<ThemeToken, string>> | undefined) => {
    if (!values) return undefined;
    const out: Partial<Record<ThemeToken, string>> = {};
    for (const k of THEME_TOKENS) if (values[k]) out[k] = values[k];
    return Object.keys(out).length ? out : undefined;
  };
  const clean = <T extends object>(o: T | undefined) => (o && Object.values(o).some((v) => v !== undefined && v !== "") ? o : undefined);
  const data = {
    format: THEME_FORMAT,
    name: theme.name,
    label: theme.label,
    light: ordered(theme.light),
    dark: ordered(theme.dark),
    fonts: clean(theme.fonts),
    radius: clean(theme.radius),
    signature: clean(theme.signature),
    typography: clean(theme.typography),
    icons: theme.icons,
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Raisons pour lesquelles un accent libre est refusé (D-634) : les mêmes contrôles que l'accent de l'app
 * (`accentVariables`, AA 4,5:1). Liste vide : l'accent est accepté. Phrases dans la langue des messages.
 */
export function accentIssues(hex: string, messages: Messages = frenchMessages): string[] {
  const c = accentContrasts(hex);
  if (!c) return [messages.themeAccentInvalid];
  const fmt = (r: number) => r.toLocaleString(messages.locale, { maximumFractionDigits: 2, minimumFractionDigits: 1 });
  const out: string[] = [];
  if (c.whiteText < 4.5) out.push(messages.themeAccentWhiteText(fmt(c.whiteText)));
  if (c.darkText < 4.5) out.push(messages.themeAccentDarkText(fmt(c.darkText)));
  if (c.darkFg < 4.5) out.push(messages.themeAccentDarkFg(fmt(c.darkFg)));
  return out;
}
