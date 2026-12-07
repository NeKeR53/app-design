import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * SocleProvider (D-029) : placé une seule fois à la racine de l'app.
 * Il fixe quatre réglages par app : accent, densité par défaut, plateforme,
 * préfixe des données mémorisées. Une organisation peut y ajouter son thème (D-337, D-338). Les choix de l'utilisateur (mode, densité)
 * passent avant les défauts de l'app (D-005). Tout le reste est verrouillé.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { contrast, mixWithWhite, parseHex, toHex } from "../lib/color";
import { frenchMessages } from "../i18n/messages";
import { ConfirmProvider } from "../components/Modal/useConfirm";
import { FormDialogProvider } from "../templates/FormDialog/FormDialog";
import { ToastRegion } from "../components/Toast/Toast";
import { ThemeIconsContext } from "../icons";
import { ACCENT_KEYS, themeAttributes, themeContrastIssues, themeVariables } from "./theme";
const SocleContext = createContext(null);
function detectIsMac() {
    if (typeof navigator === "undefined")
        return false;
    const nav = navigator;
    return /mac/i.test(nav.userAgentData?.platform ?? nav.platform ?? "");
}
function detectPlatform() {
    if (typeof window === "undefined")
        return "web";
    const isTauri = "__TAURI_INTERNALS__" in window || "__TAURI__" in window;
    if (!isTauri)
        return "web";
    return detectIsMac() ? "macos" : "windows";
}
function readStored(key, allowed) {
    try {
        const v = localStorage.getItem(key);
        return v && allowed.includes(v) ? v : null;
    }
    catch {
        return null;
    }
}
function writeStored(key, value) {
    try {
        if (value === null)
            localStorage.removeItem(key);
        else
            localStorage.setItem(key, value);
    }
    catch {
        /* stockage indisponible : le choix vaut pour la session */
    }
}
const LIGHT_SURFACE = [255, 255, 255];
const DARK_SURFACE = [24, 24, 24];
const DARK_FG = [17, 17, 17];
/** Calcule les variables d'accent ; renvoie null si un contraste ne passe pas AA. */
export function accentVariables(accent) {
    const rgb = parseHex(accent);
    if (!rgb)
        return null;
    const dark = mixWithWhite(rgb, 0.35);
    const darkFg = contrast(dark, DARK_FG) >= 4.5 ? DARK_FG : LIGHT_SURFACE;
    const ok = contrast(rgb, LIGHT_SURFACE) >= 4.5 && // texte blanc sur l'accent, et accent en texte sur fond clair
        contrast(dark, DARK_SURFACE) >= 4.5 && // accent en texte sur fond sombre
        contrast(dark, darkFg) >= 4.5;
    if (!ok)
        return null;
    return {
        light: { "--accent": toHex(rgb), "--accent-fg": "#ffffff", "--accent-text": toHex(rgb), "--info": toHex(rgb) },
        dark: { "--accent": toHex(dark), "--accent-fg": toHex(darkFg), "--accent-text": toHex(dark), "--info": toHex(dark) },
    };
}
function accentCss(vars) {
    const block = (o) => Object.entries(o).map(([k, v]) => `${k}:${v};`).join("");
    return (`:root{${block(vars.light)}}` +
        `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${block(vars.dark)}}}` +
        `:root[data-theme="dark"]{${block(vars.dark)}}`);
}
export function SocleProvider({ accent, color = "neutral", density, platform, isFullscreen = false, windowControls, storageKey = "socle", messages, notifications, theme, children }) {
    const resolvedPlatform = useMemo(() => platform ?? detectPlatform(), [platform]);
    const isMac = resolvedPlatform === "macos" || (resolvedPlatform === "web" && detectIsMac());
    const defaultDensity = density ?? (resolvedPlatform === "web" ? "web" : "desktop");
    const [userDensity, setUserDensity] = useState(() => readStored(`${storageKey}:density`, ["web", "desktop"]));
    const [userScheme, setUserScheme] = useState(() => readStored(`${storageKey}:color-scheme`, ["light", "dark"]) ?? "system");
    const currentDensity = userDensity ?? defaultDensity;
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
        }
        else if (root.dataset.socleScheme) {
            delete root.dataset.theme;
            delete root.dataset.socleScheme;
        }
    }, [userScheme]);
    // Accent : variables clair et sombre ; défaut conservé si un contraste échoue.
    useEffect(() => {
        if (!accent)
            return;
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
        if (color !== "tinted")
            return;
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
        if (!themeKey)
            return;
        const t = JSON.parse(themeKey);
        const root = document.documentElement;
        // Contrastes vérifiés comme pour l'accent (D-029), mais le thème est gardé :
        // ses couleurs relèvent de l'organisation qui le publie.
        const issues = themeContrastIssues(t);
        if (issues.length)
            console.warn(`[socle-ui] Thème « ${t.name} » : contraste insuffisant (AA) — ${issues.join(" ; ")}. Le thème est appliqué tel quel.`);
        const attrs = themeAttributes(t);
        for (const [k, v] of Object.entries(attrs))
            root.setAttribute(k, v);
        const omit = accentWins ? ACCENT_KEYS : [];
        const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
        let applied = [];
        const apply = () => {
            const forced = root.dataset.theme;
            const mode = forced === "light" || forced === "dark" ? forced : media?.matches ? "dark" : "light";
            const vars = themeVariables(t, mode, omit);
            for (const k of applied)
                if (!(k in vars))
                    root.style.removeProperty(k);
            for (const [k, v] of Object.entries(vars))
                root.style.setProperty(k, v);
            applied = Object.keys(vars);
        };
        apply();
        const observer = new MutationObserver(apply);
        observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        media?.addEventListener("change", apply);
        return () => {
            observer.disconnect();
            media?.removeEventListener("change", apply);
            for (const k of applied)
                root.style.removeProperty(k);
            for (const k of Object.keys(attrs))
                root.removeAttribute(k);
            if (root.getAttribute("style") === "")
                root.removeAttribute("style");
        };
    }, [themeKey, accentWins]);
    const setDensity = useCallback((d) => {
        setUserDensity(d);
        writeStored(`${storageKey}:density`, d);
    }, [storageKey]);
    const setColorScheme = useCallback((c) => {
        setUserScheme(c);
        writeStored(`${storageKey}:color-scheme`, c === "system" ? null : c);
    }, [storageKey]);
    // Jeu d'icônes du thème (D-338) : passé par contexte aux icônes internes, sans état global.
    const iconSet = useMemo(() => (themeKey ? (JSON.parse(themeKey).icons ?? null) : null), [themeKey]);
    const merged = useMemo(() => ({ ...frenchMessages, ...messages }), [messages]);
    const value = useMemo(() => ({
        platform: resolvedPlatform,
        isFullscreen,
        windowControls: windowControls ?? null,
        isMac,
        storageKey,
        density: currentDensity,
        setDensity,
        colorScheme: userScheme,
        setColorScheme,
        messages: merged,
        notifications: notifications ?? null,
    }), [resolvedPlatform, isFullscreen, windowControls, isMac, storageKey, currentDensity, setDensity, userScheme, setColorScheme, merged, notifications]);
    // La confirmation (D-127) et la région des toasts (D-154) sont affichées ici, une seule fois pour toute l'app.
    return (_jsx(SocleContext.Provider, { value: value, children: _jsxs(ThemeIconsContext.Provider, { value: iconSet, children: [_jsx(ConfirmProvider, { children: _jsx(FormDialogProvider, { children: children }) }), notifications ? _jsx(ToastRegion, { notifications: notifications }) : null] }) }));
}
const FALLBACK = {
    platform: "web",
    isFullscreen: false,
    windowControls: null,
    isMac: false,
    storageKey: "socle",
    density: "web",
    setDensity: () => { },
    colorScheme: "system",
    setColorScheme: () => { },
    messages: frenchMessages,
    notifications: null,
};
/** Réglages de l'app et choix de l'utilisateur. Sans provider : valeurs par défaut. */
export function useSocle() {
    return useContext(SocleContext) ?? { ...FALLBACK, isMac: detectIsMac() };
}
/** Libellés internes (D-089). */
export function useMessages() {
    return useSocle().messages;
}
/** File de notifications du provider, ou null sans `notifications`. */
export function useNotifications() {
    return useSocle().notifications;
}
/** Fonction `notify` de la file du provider (Toast.spec.md). Sans file : avertit et ne fait rien. */
export function useNotify() {
    const notifications = useNotifications();
    return useCallback((options) => {
        if (notifications)
            return notifications.notify(options);
        console.warn("[socle-ui] notify() sans file : passez createNotifications() à SocleProvider (option notifications).");
        return "";
    }, [notifications]);
}
/** État mémorisé, préfixé par `storageKey` (D-007, règle 3). */
export function useStoredState(name, initial) {
    const { storageKey } = useSocle();
    const key = `${storageKey}:${name}`;
    const [value, setValue] = useState(() => {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? initial : JSON.parse(raw);
        }
        catch {
            return initial;
        }
    });
    const set = useCallback((v) => {
        setValue(v);
        try {
            localStorage.setItem(key, JSON.stringify(v));
        }
        catch {
            /* stockage indisponible */
        }
    }, [key]);
    return [value, set];
}
