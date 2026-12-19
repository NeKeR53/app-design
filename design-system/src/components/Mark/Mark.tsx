/*
 * Passage repris d'une source, surligné dans un texte (D-686). Spec : Mark.spec.md.
 * Pas pour une recherche : Highlight met les termes trouvés en gras, sans fond (D-518).
 */
import { type MemoExoticComponent, type ReactNode, memo } from "react";
import { useMessages } from "../../provider/SocleProvider";

export interface MarkProps {
  /** Le passage. */
  children: string;
  /** D'où vient le passage : lu par les lecteurs d'écran après le passage (« repris de : compte rendu du 17 déc. »). */
  source?: string;
}

function MarkView({ children, source }: MarkProps) {
  const m = useMessages();
  return (
    <mark className="rounded-sm bg-mark-bg px-0.5 text-mark-fg [box-decoration-break:clone] forced-colors:bg-[Mark] forced-colors:text-[MarkText]">
      {children}
      {source && <span className="sr-only"> ({m.markSource(source)})</span>}
    </mark>
  );
}

/** Passage repris d'une source, surligné (D-686). */
export const Mark: MemoExoticComponent<(props: MarkProps) => ReactNode> = memo(MarkView);
Mark.displayName = "Mark";
