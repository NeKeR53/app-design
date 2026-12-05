/*
 * Texte à chasse fixe. Spec : Code.spec.md. Décisions : D-168, D-520 (retour à la ligne).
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
}

/** En ligne : fond `--field`, rayon 4 px. En bloc : rayon 8 px, défilement (D-168). */
export function Code({ children, block = false, label, wrap = false }: CodeProps) {
  const m = useMessages();
  if (!block) return <code className={cx("rounded-sm bg-field px-[5px] py-px font-mono text-[0.92em] text-fg", wrap && "[overflow-wrap:anywhere]")}>{children}</code>;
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
