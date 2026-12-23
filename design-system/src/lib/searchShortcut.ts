/*
 * Mod+F va à la recherche affichée (D-083, D-826) : un seul écouteur pour toutes les barres. Quand plusieurs sont montées
 * (les Réglages posés sur une liste), c'est la dernière arrivée qui n'est pas couverte par une fenêtre.
 */
import { useEffect, type RefObject } from "react";

const fields: RefObject<HTMLInputElement | null>[] = [];
let isMacKeyboard = false;

function onKey(e: KeyboardEvent) {
  if (!(isMacKeyboard ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "f") return;
  // React Aria marque `inert` ou `aria-hidden` ce qui est sous une modale.
  const input = [...fields].reverse().map((f) => f.current).find((el) => el?.isConnected && !el.closest('[inert], [aria-hidden="true"]'));
  if (!input) return;
  e.preventDefault();
  input.focus();
  input.select();
}

export function useSearchShortcut(input: RefObject<HTMLInputElement | null>, isMac: boolean) {
  useEffect(() => {
    isMacKeyboard = isMac;
    if (fields.length === 0) window.addEventListener("keydown", onKey);
    fields.push(input);
    return () => {
      fields.splice(fields.indexOf(input), 1);
      if (fields.length === 0) window.removeEventListener("keydown", onKey);
    };
  }, [input, isMac]);
}
