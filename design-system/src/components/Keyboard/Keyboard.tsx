/*
 * Un clavier dessiné, où l'on voit les touches prises et celles d'un raccourci. Spec : Keyboard.spec.md. Décision : D-838.
 * Décoratif : la liste des raccourcis dit la même chose.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import type { SocleMessages } from "../../i18n/messages";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { digitRow, letterRows, type KeyboardLayout } from "./layouts";

export interface KeyboardProps {
  /** Raccourcis qui servent déjà : leurs touches sont marquées. « Mod+Shift+D ». */
  used?: readonly string[];
  /** Raccourci montré : ses touches sont pleines d'accent. */
  active?: string | null;
  /** Place des lettres. Défaut : celle de la langue de l'app (français : azerty, allemand : qwertz, autres : qwerty). */
  layout?: KeyboardLayout;
}

interface Key {
  text: string;
  /** Noms de la touche dans un raccourci. */
  names: readonly string[];
  /** Largeur, en touches. */
  width?: number;
}

const key = (text: string, names: string | readonly string[] = text, width?: number): Key => ({ text, names: typeof names === "string" ? [names] : names, ...(width ? { width } : {}) });

const LAYOUTS: Record<string, KeyboardLayout> = { fr: "azerty", de: "qwertz" };

function rowsOf(layout: KeyboardLayout, isMac: boolean, m: SocleMessages): Key[][] {
  const [top, home, bottom] = letterRows(layout, isMac);
  const shift = isMac ? "⇧" : m.keyShift;
  const ctrl = key(isMac ? "⌃" : "Ctrl", isMac ? "Ctrl" : ["Mod", "Ctrl"], isMac ? 1.1 : 1.4);
  const alt = key(isMac ? "⌥" : "Alt", "Alt", 1.1);
  const command = key("⌘", "Mod", 1.4);
  const arrows = [key("◀", "ArrowLeft"), key("▲▼", ["ArrowUp", "ArrowDown"]), key("▶", "ArrowRight")];
  return [
    [key(m.keyEscape, "Escape", 1.4), ...Array.from({ length: 12 }, (_, i) => key(`F${i + 1}`)), key(isMac ? "⌦" : m.keyDelete, "Delete", 1.4)],
    [...digitRow(layout, isMac).map(([text, digit]) => key(text, digit ? [digit, text] : text)), key("⌫", "Backspace", 1.8)],
    [key(isMac ? "⇥" : "Tab", "Tab", 1.5), ...top.map((k) => key(k)), key(isMac ? "↩" : m.keyEnter, "Enter", 1.3)],
    [key(isMac ? "⇪" : m.keyCaps, "CapsLock", 1.8), ...home.map((k) => key(k))],
    [key(shift, "Shift", 1.3), ...bottom.map((k) => key(k)), key(shift, "Shift", 2.5)],
    isMac
      ? [key("fn", "Fn"), ctrl, alt, command, key(m.keySpace, "Space", 5.6), command, alt, ...arrows]
      : [ctrl, key("fn", "Fn"), key("⊞", "Meta", 1.1), alt, key(m.keySpace, "Space", 5.8), alt, { ...ctrl, width: 1.3 }, ...arrows],
  ];
}

const keysOf = (shortcut: string) => shortcut.split("+").map((k) => (k.length === 1 ? k.toUpperCase() : k));

function KeyboardView({ used = [], active, layout }: KeyboardProps) {
  const m = useMessages();
  const { isMac } = useSocle();
  const rows = rowsOf(layout ?? LAYOUTS[m.locale.slice(0, 2)] ?? "qwerty", isMac, m);
  const taken = new Set(used.flatMap(keysOf));
  const lit = new Set(active ? keysOf(active) : []);
  return (
    <div aria-hidden data-keyboard className="socle-box flex w-full min-w-0 flex-col gap-[5px] rounded-lg bg-surface-side p-3 font-sans text-xs text-fg-2 shadow-[0_0_0_1px_var(--line)] select-none">
      {rows.map((row, r) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: les rangées d'un clavier ne bougent pas.
        <div key={r} className="flex gap-[5px]">
          {row.map((k, i) => {
            const isLit = k.names.some((n) => lit.has(n));
            const isUsed = k.names.some((n) => taken.has(n));
            return (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: les touches d'une rangée ne bougent pas.
                key={i}
                data-key={k.names[0]}
                data-lit={isLit || undefined}
                data-used={isUsed || undefined}
                style={{ flex: `${k.width ?? 1} 1 0` }}
                className={cx(
                  "grid min-w-0 place-items-center overflow-hidden rounded-[5px] whitespace-nowrap shadow-[0_1px_0_1px_var(--line)] transition-[background-color,color,translate] duration-[var(--dur-fast)] ease-standard motion-reduce:transition-none",
                  r === 0 ? "h-[26px]" : "h-9",
                  isLit ? "translate-y-px bg-accent font-semibold text-accent-fg" : isUsed ? "bg-track font-semibold text-fg" : "bg-surface",
                )}
              >
                {k.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export const Keyboard: MemoExoticComponent<(props: KeyboardProps) => ReactNode> = memo(KeyboardView);
Keyboard.displayName = "Keyboard";
