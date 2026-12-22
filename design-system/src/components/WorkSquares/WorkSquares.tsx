/*
 * Neuf carrés : un agent travaille. Spec : WorkSquares.spec.md. Décision : D-740.
 * Le mouvement dit ce qu'il fait : réfléchir, chercher, lire, écrire, lancer, regarder, confier.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";

export type WorkMove = "turn" | "sweep" | "lines" | "fill" | "rise" | "diagonal" | "columns";

export interface WorkSquaresProps {
  /**
   * Mouvement : `turn` réfléchir (défaut), `sweep` chercher, `lines` lire ou ranger, `fill` écrire, `rise` lancer,
   * `diagonal` regarder une image, `columns` confier à un autre agent.
   */
  move?: WorkMove;
  /** Travail suspendu : les carrés s'arrêtent où ils sont. */
  isPaused?: boolean;
  /** Ce qui se passe, lu par le lecteur d'écran. Sans lui, le dessin est décoratif : un texte à côté le dit déjà. */
  label?: string;
}

const CELLS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function WorkSquaresView({ move = "turn", isPaused = false, label }: WorkSquaresProps): ReactNode {
  const squares = (
    <span aria-hidden="true" data-work-squares="" data-move={move} data-paused={isPaused || undefined} className="socle-squares">
      {CELLS.map((cell) => (
        <i key={cell} />
      ))}
    </span>
  );
  if (!label) return squares;
  return (
    <span role="status" className="inline-flex shrink-0">
      {squares}
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Neuf carrés : un agent travaille, et le mouvement dit ce qu'il fait (D-740). */
export const WorkSquares: MemoExoticComponent<(props: WorkSquaresProps) => ReactNode> = memo(WorkSquaresView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
WorkSquares.displayName = "WorkSquares";
