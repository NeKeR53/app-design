/**
 * SocleProvider (D-029) : placé une seule fois à la racine de l'app.
 * Il fixe quatre réglages par app : accent, densité par défaut, plateforme,
 * préfixe des données mémorisées. Une organisation peut y ajouter son thème (D-337, D-338). Les choix de l'utilisateur (mode, densité)
 * passent avant les défauts de l'app (D-005). Tout le reste est verrouillé.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { contrast, mixWithWhite, parseHex, toHex } from "../lib/color";
import { useLocale } from "react-aria-components/I18nProvider";
import { frenchMessages, type SocleMessages } from "../i18n/messages";
import { isSocleLocale, socleMessages, type SocleLocale } from "../i18n/locales";
import { ConfirmProvider } from "../components/Modal/useConfirm";
import { FormDialogProvider } from "../templates/FormDialog/FormDialog";
import type { Notifications, NotifyOptions } from "../components/Toast/notifications";
import { ToastRegion } from "../components/Toast/Toast";
import { ThemeIconsContext } from "../icons";
import { ACCENT_KEYS, themeAttributes, themeContrastIssues, themeVariables, type SocleTheme, type ThemeMode } from "./theme";

export type Platform = "web" | "macos" | "windows";
export type Density = "web" | "desktop";
/** Dosage de la couleur (D-464) : gris purs, ou surfaces et contenus teintés par l'accent. */
export type ColorMode = "neutral" | "tinted";
export type ColorScheme = "system" | "light" | "dark";

/** Bornes de la taille du texte (D-632) : de 90 % à 130 %, par pas de 5 %. */
export const TEXT_SCALE = { min: 0.9, max: 1.3, step: 0.05, default: 1 } as const;

/** Ramène une taille du texte dans les bornes, au pas le plus proche ; une valeur illisible rend 1. */
export function clampTextScale(value: number): number {
  if (!Number.isFinite(value)) return TEXT_SCALE.default;
  const stepped = Math.round(value / TEXT_SCALE.step) * TEXT_SCALE.step;
  return Math.round(Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, stepped)) * 100) / 100;
}

/**
 * Boutons de fenêtre dessinés par l'AppShell sous Windows (D-422) : réduire, agrandir ou restaurer, fermer.
 * L'app branche ces actions sur l'API de fenêtre de son environnement (Tauri…) ; Socle n'en dépend pas.
 */
export interface WindowControls {
  /** Réduit la fenêtre dans la barre des tâches. */
  onMinimize: () => void;
  /** Agrandit la fenêtre, ou la restaure si elle est agrandie. */
  onToggleMaximize: () => void;
  /** Ferme la fenêtre (l'app fait la même fermeture que pour Alt+F4). */
  onClose: () => void;
  /** La fenêtre est agrandie : le bouton du milieu devient « Restaurer ». Défaut : `false`. */
  isMaximized?: boolean;
}

export interface SocleProviderProps {
  /** Couleur d'accent de l'app, en hexadécimal (#rrggbb). Défaut : bleu T2 (D-012). */
  accent?: string;
  /**
   * Couleur (D-464 à D-469). `neutral` (défaut) : gris purs, accent réservé au sens. `tinted` : menu et barres teintés par
   * l'accent, bouton principal en accent, statuts et avatars teintés, icônes de section en couleur (`hue`).
   */
  color?: ColorMode;
  /** Densité par défaut. Défaut : `desktop` en Tauri, `web` sinon (D-004). */
  density?: Density;
  /** Plateforme. Défaut : détection automatique (D-020). */
  platform?: Platform;
  /**
   * La fenêtre est en plein écran (macOS) : l'AppShell ne réserve plus la place des boutons de fenêtre
   * et la barre du haut ne déplace plus la fenêtre (D-020). L'app le pilote ; défaut : `false`.
   */
  isFullscreen?: boolean;
  /**
   * Windows : actions des boutons de fenêtre (D-422). Avec elle, l'AppShell dessine réduire, agrandir ou restaurer
   * et fermer dans la place réservée en haut à droite (D-020) ; sans elle, la place reste vide. Ignorée hors Windows.
   */
  windowControls?: WindowControls;
  /** Préfixe des données mémorisées (sidebar, largeur du détail, dernière vue). Défaut : `socle`. */
  storageKey?: string;
  /**
   * Langue des libellés internes par défaut (D-636) : `fr` (défaut), `en`, `es`, `it`, `de` (`SOCLE_LOCALES`).
   * Le choix de l'utilisateur (`setLocale`) passe avant. Les dates et les nombres suivent la langue.
   */
  locale?: SocleLocale;
  /** Libellés internes traduits (D-089). Ils passent avant ceux de la langue, entrée par entrée. */
  messages?: Partial<SocleMessages>;
  /**
   * Taille du texte par défaut (D-632), de 0,9 à 1,3 par pas de 0,05. Défaut : 1. Le choix de l'utilisateur
   * (`setTextScale`) passe avant. Multiplie les tailles de texte et les hauteurs de ligne des contrôles.
   */
  textScale?: number;
  /** File de notifications de l'app (`createNotifications()`). Si elle est fournie, le provider affiche les toasts (Toast.spec.md). */
  notifications?: Notifications;
  /** Thème d'organisation (D-337) : tokens et variantes signature. Sans thème : rendu neutre. `accent` passe avant l'accent du thème. */
  theme?: SocleTheme;
  children: ReactNode;
}

interface SocleContextValue {
  platform: Platform;
  /** La fenêtre est en plein écran (option `isFullscreen` du provider, D-020). */
  isFullscreen: boolean;
  /** Actions des boutons de fenêtre Windows (option `windowControls` du provider, D-422), sinon `null`. */
  windowControls: WindowControls | null;
  /** Vrai sur macOS (web compris) : sert à l'affichage des raccourcis (D-006). */
  isMac: boolean;
  storageKey: string;
  density: Density;
  setDensity: (d: Density) => void;
  colorScheme: ColorScheme;
  setColorScheme: (c: ColorScheme) => void;
  /** Dosage de la couleur (option `color` du provider, D-464). */
  color: ColorMode;
  messages: SocleMessages;
  notifications: Notifications | null;
  /** Langue des libellés (D-636) : choix de l'utilisateur, sinon option `locale`, sinon `fr`. */
  locale: SocleLocale;
  /** Mémorise la langue de l'utilisateur ; `null` revient au défaut de l'app. */
  setLocale: (l: SocleLocale | null) => void;
  /** Taille du texte (D-632) : choix de l'utilisateur, sinon option `textScale`, sinon 1. */
  textScale: number;
  /** Mémorise la taille du texte de l'utilisateur (ramenée dans les bornes) ; `null` revient au défaut de l'app. */
  setTextScale: (v: number | null) => void;
  /**
   * Balise BCP 47 de la langue explicite (option `locale` ou choix de l'utilisateur), sinon `null` (D-636, D-637).
   * Les composants React Aria du socle qui formatent (dates, nombres, filtre) la reçoivent ; sans elle, ils gardent
   * la langue d'avant (navigateur ou `I18nProvider` de l'app).
   */
  localeTag: string | null;
}

const SocleContext = createContext<SocleContextValue | null>(null);

function detectIsMac(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac/i.test(nav.userAgentData?.platform ?? nav.platform ?? "");
}

function detectPlatform(): Platform {
  if (typeof window === "undefined") return "web";
  const isTauri = "__TAURI_INTERNALS__" in window || "__TAURI__" in window;
  if (!isTauri) return "web";
  return detectIsMac() ? "macos" : "windows";
}

function readStored<T extends string>(key: string, allowed: readonly T[]): T | null {
  try {
    const v = localStorage.getItem(key);
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : null;
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* stockage indisponible : le choix vaut pour la session */
  }
}

const LIGHT_SURFACE: [number, number, number] = [255, 255, 255];
const DARK_SURFACE: [number, number, number] = [24, 24, 24];
const DARK_FG: [number, number, number] = [17, 17, 17];

/**
 * Contrastes d'un accent (D-029, D-634) : texte blanc sur l'accent (et accent en texte sur fond clair), accent
 * éclairci en texte sur fond sombre, texte sur l'accent éclairci. `null` si la couleur n'est pas un #rrggbb.
 */
export function accentContrasts(accent: string): { whiteText: number; darkText: number; darkFg: number } | null {
  const rgb = parseHex(accent);
  if (!rgb) return null;
  const dark = mixWithWhite(rgb, 0.35);
  const darkFg = contrast(dark, DARK_FG) >= 4.5 ? DARK_FG : LIGHT_SURFACE;
  return { whiteText: contrast(rgb, LIGHT_SURFACE), darkText: contrast(dark, DARK_SURFACE), darkFg: contrast(dark, darkFg) };
}

/** Calcule les variables d'accent ; renvoie null si un contraste ne passe pas AA. */
export function accentVariables(accent: string): { light: Record<string, string>; dark: Record<string, string> } | null {
  const rgb = parseHex(accent);
  const c = accentContrasts(accent);
  if (!rgb || !c) return null;
  const dark = mixWithWhite(rgb, 0.35);
  const darkFg = contrast(dark, DARK_FG) >= 4.5 ? DARK_FG : LIGHT_SURFACE;
  const ok = c.whiteText >= 4.5 && c.darkText >= 4.5 && c.darkFg >= 4.5;
  if (!ok) return null;
  return {
    light: { "--accent": toHex(rgb), "--accent-fg": "#ffffff", "--accent-text": toHex(rgb), "--info": toHex(rgb) },
    dark: { "--accent": toHex(dark), "--accent-fg": toHex(darkFg), "--accent-text": toHex(dark), "--info": toHex(dark) },
  };
}

function accentCss(vars: NonNullable<ReturnType<typeof accentVariables>>): string {
  const block = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}:${v};`).join("");
  return (
    `:root{${block(vars.light)}}` +
    `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${block(vars.dark)}}}` +
    // Portée sombre (D-683) : la pastille flottante garde l'accent de l'app, dans sa valeur sombre.
    `:root[data-theme="dark"],[data-socle-scheme="dark"]{${block(vars.dark)}}`
  );
}

function readStoredScale(key: string): number | null {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? clampTextScale(n) : null;
  } catch {
    return null;
  }
}

function readStoredLocale(key: string): SocleLocale | null {
  try {
    const v = localStorage.getItem(key);
    return isSocleLocale(v) ? v : null;
  } catch {
    return null;
  }
}

export function SocleProvider({
  accent,
  color = "neutral",
  density,
  platform,
  isFullscreen = false,
  windowControls,
  storageKey = "socle",
  locale,
  messages,
  textScale,
  notifications,
  theme,
  children,
}: SocleProviderProps) {
  const resolvedPlatform = useMemo(() => platform ?? detectPlatform(), [platform]);
  const isMac = resolvedPlatform === "macos" || (resolvedPlatform === "web" && detectIsMac());
  const defaultDensity: Density = density ?? (resolvedPlatform === "web" ? "web" : "desktop");

  const [userDensity, setUserDensity] = useState<Density | null>(() => readStored(`${storageKey}:density`, ["web", "desktop"] as const));
  const [userScheme, setUserScheme] = useState<ColorScheme>(
    () => readStored(`${storageKey}:color-scheme`, ["light", "dark"] as const) ?? "system",
  );
  const currentDensity = userDensity ?? defaultDensity;
  const [userScale, setUserScale] = useState<number | null>(() => readStoredScale(`${storageKey}:text-scale`));
  const currentScale = userScale ?? clampTextScale(textScale ?? TEXT_SCALE.default);
  const [userLocale, setUserLocale] = useState<SocleLocale | null>(() => readStoredLocale(`${storageKey}:locale`));
  const currentLocale: SocleLocale = userLocale ?? locale ?? "fr";
  // Langue explicite (option ou choix) : dates, nombres et attribut lang la suivent. Sans elle, rien ne change.
  const explicitLocale = userLocale !== null || locale !== undefined;

  // Taille du texte (D-632) : --text-scale sur <html>, posé seulement s'il diffère de 1.
  useEffect(() => {
    if (currentScale === TEXT_SCALE.default) return;
    const root = document.documentElement;
    root.style.setProperty("--text-scale", String(currentScale));
    return () => {
      root.style.removeProperty("--text-scale");
      if (root.getAttribute("style") === "") root.removeAttribute("style");
    };
  }, [currentScale]);

  // Densité : le choix de l'utilisateur passe avant le défaut de l'app.
  useEffect(() => {
    document.documentElement.dataset.density = currentDensity;
  }, [currentDensity]);

  // Mode : n'écrit data-theme que si l'utilisateur a fait un choix (sinon : système).
  useEffect(() => {
    const root = document.documentElement;
    if (userScheme !== "system") {
      root.dataset.theme = userScheme;
      root.dataset.socleScheme = "user";
    } else if (root.dataset.socleScheme) {
      delete root.dataset.theme;
      delete root.dataset.socleScheme;
    }
  }, [userScheme]);

  // Accent : variables clair et sombre ; défaut conservé si un contraste échoue.
  useEffect(() => {
    if (!accent) return;
    const vars = accentVariables(accent);
    if (!vars) {
      console.warn(`[socle-ui] Accent « ${accent} » refusé : contraste insuffisant (AA). L'accent par défaut est conservé.`);
      return;
    }
    const style = document.createElement("style");
    style.dataset.socleAccent = "";
    style.textContent = accentCss(vars);
    document.head.appendChild(style);
    return () => style.remove();
  }, [accent]);

  // Couleur teintée (D-464) : attribut lu par tokens/tinted.css et styles.css. Rien en neutre.
  useEffect(() => {
    if (color !== "tinted") return;
    const root = document.documentElement;
    root.dataset.socleColor = "tinted";
    return () => {
      delete root.dataset.socleColor;
    };
  }, [color]);

  // Thème d'organisation (D-337) : variables en style en ligne sur <html> pour le mode actif,
  // réécrites quand le mode change ; attributs des variantes signature. Rien sans thème.
  const themeKey = theme ? JSON.stringify(theme) : "";
  const accentWins = Boolean(accent && accentVariables(accent));
  useEffect(() => {
    if (!themeKey) return;
    const t = JSON.parse(themeKey) as SocleTheme;
    const root = document.documentElement;
    // Contrastes vérifiés comme pour l'accent (D-029), mais le thème est gardé :
    // ses couleurs relèvent de l'organisation qui le publie.
    const issues = themeContrastIssues(t);
    if (issues.length)
      console.warn(`[socle-ui] Thème « ${t.name} » : contraste insuffisant (AA) — ${issues.join(" ; ")}. Le thème est appliqué tel quel.`);
    const attrs = themeAttributes(t);
    for (const [k, v] of Object.entries(attrs)) root.setAttribute(k, v);
    const omit = accentWins ? ACCENT_KEYS : [];
    const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    let applied: string[] = [];
    const apply = () => {
      const forced = root.dataset.theme;
      const mode: ThemeMode = forced === "light" || forced === "dark" ? forced : media?.matches ? "dark" : "light";
      const vars = themeVariables(t, mode, omit);
      for (const k of applied) if (!(k in vars)) root.style.removeProperty(k);
      for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
      applied = Object.keys(vars);
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    media?.addEventListener("change", apply);
    return () => {
      observer.disconnect();
      media?.removeEventListener("change", apply);
      for (const k of applied) root.style.removeProperty(k);
      for (const k of Object.keys(attrs)) root.removeAttribute(k);
      if (root.getAttribute("style") === "") root.removeAttribute("style");
    };
  }, [themeKey, accentWins]);

  const setDensity = useCallback(
    (d: Density) => {
      setUserDensity(d);
      writeStored(`${storageKey}:density`, d);
    },
    [storageKey],
  );
  const setTextScale = useCallback(
    (v: number | null) => {
      const next = v === null ? null : clampTextScale(v);
      setUserScale(next);
      writeStored(`${storageKey}:text-scale`, next === null ? null : String(next));
    },
    [storageKey],
  );
  const setLocale = useCallback(
    (l: SocleLocale | null) => {
      const next = l !== null && isSocleLocale(l) ? l : null;
      setUserLocale(next);
      writeStored(`${storageKey}:locale`, next);
    },
    [storageKey],
  );
  const setColorScheme = useCallback(
    (c: ColorScheme) => {
      setUserScheme(c);
      writeStored(`${storageKey}:color-scheme`, c === "system" ? null : c);
    },
    [storageKey],
  );

  // Jeu d'icônes du thème (D-338) : passé par contexte aux icônes internes, sans état global.
  const iconSet = useMemo(() => (themeKey ? ((JSON.parse(themeKey) as SocleTheme).icons ?? null) : null), [themeKey]);

  const merged = useMemo<SocleMessages>(() => ({ ...frenchMessages, ...socleMessages(currentLocale), ...messages }), [currentLocale, messages]);

  // Attribut lang de <html> (D-636) : posé seulement pour une langue explicite, rendu à sa valeur ensuite.
  const langTag = explicitLocale ? merged.locale : null;
  useEffect(() => {
    if (!langTag) return;
    const root = document.documentElement;
    const previous = root.getAttribute("lang");
    root.setAttribute("lang", langTag);
    return () => {
      if (previous === null) root.removeAttribute("lang");
      else root.setAttribute("lang", previous);
    };
  }, [langTag]);
  const value = useMemo<SocleContextValue>(
    () => ({
      platform: resolvedPlatform,
      isFullscreen,
      windowControls: windowControls ?? null,
      isMac,
      storageKey,
      density: currentDensity,
      setDensity,
      colorScheme: userScheme,
      setColorScheme,
      color,
      messages: merged,
      notifications: notifications ?? null,
      locale: currentLocale,
      setLocale,
      textScale: currentScale,
      setTextScale,
      localeTag: langTag,
    }),
    [resolvedPlatform, isFullscreen, windowControls, isMac, storageKey, currentDensity, setDensity, userScheme, setColorScheme, color, merged, notifications, currentLocale, setLocale, currentScale, setTextScale, langTag],
  );
  // La confirmation (D-127) et la région des toasts (D-154) sont affichées ici, une seule fois pour toute l'app.
  // Pas d'I18nProvider ici (D-637) : il ajoutait deux composants à chaque app. La langue passe par le contexte
  // (`localeTag`) ; les composants du socle qui formatent posent leur I18nProvider eux-mêmes.
  return (
    <SocleContext.Provider value={value}>
      <ThemeIconsContext.Provider value={iconSet}>
        <ConfirmProvider>
          <FormDialogProvider>{children}</FormDialogProvider>
        </ConfirmProvider>
        {notifications ? <ToastRegion notifications={notifications} /> : null}
      </ThemeIconsContext.Provider>
    </SocleContext.Provider>
  );
}

const FALLBACK: SocleContextValue = {
  platform: "web",
  isFullscreen: false,
  windowControls: null,
  isMac: false,
  storageKey: "socle",
  density: "web",
  setDensity: () => {},
  colorScheme: "system",
  setColorScheme: () => {},
  color: "neutral",
  messages: frenchMessages,
  notifications: null,
  locale: "fr",
  setLocale: () => {},
  textScale: TEXT_SCALE.default,
  setTextScale: () => {},
  localeTag: null,
};

/** Réglages de l'app et choix de l'utilisateur. Sans provider : valeurs par défaut. */
export function useSocle(): SocleContextValue {
  return useContext(SocleContext) ?? { ...FALLBACK, isMac: detectIsMac() };
}

/**
 * Langue de formatage d'un composant React Aria du socle (D-637) : la langue explicite du provider, sinon celle
 * d'un `I18nProvider` de l'app, sinon celle du navigateur. Interne : non exporté par le paquet.
 */
export function useFormatLocale(): string {
  const tag = useSocle().localeTag;
  const outer = useLocale().locale;
  return tag ?? outer;
}

/** Libellés internes (D-089). */
export function useMessages(): SocleMessages {
  return useSocle().messages;
}

/** File de notifications du provider, ou null sans `notifications`. */
export function useNotifications(): Notifications | null {
  return useSocle().notifications;
}

/** Fonction `notify` de la file du provider (Toast.spec.md). Sans file : avertit et ne fait rien. */
export function useNotify(): (options: NotifyOptions) => string {
  const notifications = useNotifications();
  return useCallback(
    (options: NotifyOptions) => {
      if (notifications) return notifications.notify(options);
      console.warn("[socle-ui] notify() sans file : passez createNotifications() à SocleProvider (option notifications).");
      return "";
    },
    [notifications],
  );
}

function readJson<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? initial : (JSON.parse(raw) as T);
  } catch {
    return initial;
  }
}

/**
 * État mémorisé, préfixé par `storageKey` (D-007, règle 3). Quand le nom change (un `Workspace` qui passe d'une page à
 * l'autre sans être remonté, D-611), la valeur est relue sous le nouveau nom au même rendu, et chaque écriture va au nom
 * courant.
 */
export function useStoredState<T>(name: string, initial: T): [T, (v: T) => void] {
  const { storageKey } = useSocle();
  const key = `${storageKey}:${name}`;
  const [state, setState] = useState<{ key: string; value: T }>(() => ({ key, value: readJson(key, initial) }));
  let current = state;
  if (state.key !== key) {
    current = { key, value: readJson(key, initial) };
    setState(current);
  }
  const set = useCallback(
    (v: T) => {
      setState({ key, value: v });
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {
        /* stockage indisponible */
      }
    },
    [key],
  );
  return [current.value, set];
}
