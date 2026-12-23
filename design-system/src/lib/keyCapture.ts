/*
 * Prendre le clavier le temps d'une saisie de raccourci (D-463, D-700) : avant l'app et avant les fenêtres ouvertes.
 * `onKeyDown` rend `false` pour laisser passer la touche ; sinon personne d'autre ne la reçoit.
 */
export function captureKeys(onKeyDown: (event: KeyboardEvent) => boolean): () => void {
  const swallow = (e: KeyboardEvent) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const down = (e: KeyboardEvent) => {
    if (onKeyDown(e)) swallow(e);
  };
  window.addEventListener("keydown", down, true);
  window.addEventListener("keyup", swallow, true);
  return () => {
    window.removeEventListener("keydown", down, true);
    window.removeEventListener("keyup", swallow, true);
  };
}
