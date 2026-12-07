/*
 * Texte à chasse fixe. Spec : Code.spec.md. Décisions : D-168, D-520 (retour à la ligne), D-556 (sans fond).
 */
import type { ReactNode } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { cx, nativeFocusRing } from "../../lib/cx";

export interface CodeProps {
  children: ReactNode;
  /** Bloc préformaté : garde les retours à la ligne, défile à l'horizontale, joignable au clavier. */
  block?: boolean;
  /** Nom accessible du bloc. Défaut : « Extrait de code ». */
  label?: string;
  /** Passe à la ligne n'importe où au lieu de couper ou de défiler : nom ou valeur longue sans espace (D-520). */
  wrap?: boolean;
  /**
   * En ligne, sans fond ni marge : la chasse fixe seule, sur le fond et dans la couleur du texte qui l'entoure
   * (nom de branche dans l'en-tête d'une carte, qui prend la teinte de la carte sélectionnée) (D-556).
   */
  bare?: boolean;
}

/** En ligne : fond `--field`, rayon 4 px. En bloc : rayon 8 px, défilement (D-168). */
export function Code({ children, block = false, label, wrap = false, bare = false }: CodeProps) {
  const m = useMessages();
  if (!block)
    return (
      <code
        className={cx(
          "font-mono text-[0.92em]",
          bare ? "bg-transparent text-inherit" : "rounded-sm bg-field px-[5px] py-px text-fg",
          wrap && "[overflow-wrap:anywhere]",
        )}
      >
        {children}
      </code>
    );
  return (
    <pre
      role="region"
      aria-label={label ?? m.codeSample}
      tabIndex={0}
      className={cx("m-0 overflow-auto rounded-md bg-field px-3 py-2.5 font-mono text-sm text-fg", wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre", nativeFocusRing)}
    >
      <code>{children}</code>
    </pre>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Code.displayName = "Code";
