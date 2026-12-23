/**
 * Raccourcis « Mod » (D-006) : ⌘ sur macOS, Ctrl ailleurs.
 * Les raccourcis sont déclarés une fois, par exemple "Mod+K" ou "Mod+Shift+P".
 */
const MAC_KEYS: Record<string, string> = { Mod: "⌘", Shift: "⇧", Alt: "⌥", Ctrl: "⌃", Backspace: "⌫", Delete: "⌦", Enter: "↩" };
/** Noms des touches hors macOS : ils dépendent de la langue (D-089). */
export interface KeyNames {
  keyShift: string;
  keyBackspace: string;
  keyDelete: string;
  keyEnter: string;
  keyEscape: string;
  keySpace: string;
}

/** Les touches affichées, une par une : « Ctrl », « Maj », « D ». */
export function shortcutParts(shortcut: string, isMac: boolean, names: KeyNames): string[] {
  const win: Record<string, string> = { Mod: "Ctrl", Shift: names.keyShift, Alt: "Alt", Ctrl: "Ctrl", Backspace: names.keyBackspace, Delete: names.keyDelete, Enter: names.keyEnter };
  // Échap et Espace s'écrivent en toutes lettres, sur macOS comme ailleurs (libellés traduits).
  const words: Record<string, string> = { Escape: names.keyEscape, Space: names.keySpace };
  return shortcut.split("+").map((k) => words[k] ?? (isMac ? MAC_KEYS[k] : win[k]) ?? k.toUpperCase());
}

/** Texte affiché : « ⌘K » sur macOS, « Ctrl+K » ailleurs. */
export function formatShortcut(shortcut: string, isMac: boolean, names: KeyNames): string {
  const parts = shortcutParts(shortcut, isMac, names);
  return isMac ? parts.join("") : parts.join("+");
}

/** Ce qu'un raccourci lit d'un événement clavier (celui du DOM ou de React). */
export type ShortcutKeys = Pick<KeyboardEvent, "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;

const MODIFIERS = new Set(["Meta", "Control", "Alt", "Shift", "AltGraph", "CapsLock", "Dead", "Process", "Unidentified"]);

/** La touche sans ses modificateurs : une lettre en majuscule, un chiffre, « F2 », « Enter »… */
function keyName({ key, code, altKey }: ShortcutKeys): string | null {
  if (MODIFIERS.has(key)) return null;
  if (/^[a-z]$/i.test(key)) return key.toUpperCase();
  // Option+Espace donne une espace insécable sur macOS (D-700).
  if (code === "Space") return "Space";
  // Option change la lettre sur macOS, et Maj le chiffre ou le signe : la touche elle-même.
  const physical = /^(?:Key([A-Z])|Digit(\d))$/.exec(code);
  if (physical?.[2]) return physical[2];
  if (altKey && physical?.[1]) return physical[1];
  if (key === " ") return "Space";
  // « + » sépare les parties d'un raccourci.
  return key === "+" ? "Plus" : key;
}

/**
 * Le raccourci d'un événement clavier, « Mod+Shift+D » ; nul tant que seuls des modificateurs sont enfoncés (D-463).
 * « Mod » est ⌘ sur macOS et Ctrl ailleurs (D-006) ; Ctrl sur macOS s'écrit « Ctrl ».
 */
export function shortcutFromEvent(event: ShortcutKeys, isMac: boolean): string | null {
  const key = keyName(event);
  if (!key) return null;
  const mod = isMac ? event.metaKey : event.ctrlKey;
  const ctrl = isMac && event.ctrlKey;
  return [mod && "Mod", ctrl && "Ctrl", event.altKey && "Alt", event.shiftKey && "Shift", key].filter(Boolean).join("+");
}

/** L'événement clavier est-il ce raccourci ? Les modificateurs doivent être les mêmes, ni plus ni moins. */
export function matchesShortcut(event: ShortcutKeys, shortcut: string | null, isMac: boolean): boolean {
  if (!shortcut || (!isMac && event.metaKey)) return false;
  const pressed = shortcutFromEvent(event, isMac);
  return pressed !== null && pressed === normalizeShortcut(shortcut);
}

/** Les modificateurs dans l'ordre de `shortcutFromEvent`, la lettre en majuscule. */
function normalizeShortcut(shortcut: string): string {
  const parts = shortcut.split("+");
  const key = parts.pop() ?? "";
  return [...["Mod", "Ctrl", "Alt", "Shift"].filter((m) => parts.includes(m)), key.length === 1 ? key.toUpperCase() : key].join("+");
}

/**
 * Un raccourci qui ne gêne pas la frappe : avec Mod ou Ctrl, ou une touche de fonction. `isGlobal` : pris par le
 * système hors de l'app (D-700), Alt suffit aussi (« Alt+Space »).
 */
export function isUsableShortcut(shortcut: string, isGlobal = false): boolean {
  const parts = shortcut.split("+");
  return (isGlobal && parts.includes("Alt")) || parts.includes("Mod") || parts.includes("Ctrl") || /^F\d{1,2}$/.test(parts.at(-1) ?? "");
}

/** Valeur de l'attribut aria-keyshortcuts : « Meta+K » ou « Control+K ». */
export function ariaShortcut(shortcut: string, isMac: boolean): string {
  return shortcut
    .split("+")
    .map((k) => (k === "Mod" ? (isMac ? "Meta" : "Control") : k === "Ctrl" ? "Control" : k))
    .join("+");
}
