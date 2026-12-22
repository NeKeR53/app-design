/*
 * Ce qui attend une décision : une ligne par élément, ses boutons à texte dedans. Spec : DecisionList.spec.md. Décision : D-813.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { TONE_COLOR, TONE_ICON } from "../../lib/statusTone";
import { TextActionButton, type TextAction } from "../../lib/textAction";
import { Check } from "../../icons";
import type { StatusTone } from "../Badge/Badge";
import { useFormatValue, type ValueFormat } from "../FormattedValue/FormattedValue";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";

export interface DecisionListItem {
  id: string;
  /** De qui, de quoi il s'agit : « Claire Fournier ». */
  title: string;
  /** L'objet, en gris, sur la même ligne. */
  detail?: string;
  tone?: StatusTone;
  /** Icône de 16 px. Défaut : celle du ton. */
  icon?: ReactNode;
  /** Ce qui est en jeu : un montant, une durée. Écrit selon `type`. */
  value?: unknown;
  /** Une ou deux actions à texte ; `primary` : la réponse attendue. */
  actions: ReadonlyArray<TextAction>;
  /** Réponse donnée : « Accepté ». Elle remplace l'objet et les boutons ; la ligne reste à sa place. */
  done?: string;
}

export interface DecisionListProps extends ValueFormat {
  /** Nom de la liste : « Devis en attente ». */
  label: string;
  items: ReadonlyArray<DecisionListItem>;
}

function DecisionListView({ label, items, ...format }: DecisionListProps) {
  const text = useFormatValue();
  if (items.length === 0) return null;
  return (
    <ul aria-label={label} className="socle-decision-list m-0 list-none overflow-hidden rounded-lg border border-line p-0 font-sans text-md text-fg">
      {items.map((it) => {
        const done = it.done !== undefined;
        const tone = done ? "success" : (it.tone ?? "info");
        return (
          <li key={it.id} data-done={done || undefined} className="box-border flex min-h-10 flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-line px-3 py-1.5 last:border-b-0">
            <span aria-hidden className="inline-grid size-4 shrink-0 place-items-center [&>svg]:size-4" style={{ color: TONE_COLOR[tone] }}>
              {done ? <Check /> : (it.icon ?? TONE_ICON[tone])}
            </span>
            <span className="flex min-w-0 flex-[1_1_160px] items-baseline gap-2.5">
              <span className="max-w-full shrink-0 truncate font-semibold">{it.title}</span>
              {/* La réponse est annoncée : la ligne ne disparaît pas sous le lecteur d'écran. */}
              <span role="status" className="flex min-w-0">
                {done ? <span className="truncate text-fg-2">{it.done}</span> : it.detail ? <OverflowTooltip text={it.detail} textClass="block min-w-0 truncate text-fg-2" /> : null}
              </span>
            </span>
            {it.value !== undefined && it.value !== null && <span className={done ? "shrink-0 text-fg-2 tabular-nums" : "shrink-0 font-semibold tabular-nums"}>{text(it.value, { type: "number", ...format })}</span>}
            {!done && (
              <span className="flex shrink-0 gap-1.5">
                {it.actions.map((a) => (
                  <TextActionButton key={a.label} action={a} subject={it.title} />
                ))}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Éléments qui attendent une réponse, à donner sur place (D-813). */
export const DecisionList: MemoExoticComponent<(props: DecisionListProps) => ReactNode> = memo(DecisionListView);
DecisionList.displayName = "DecisionList";
