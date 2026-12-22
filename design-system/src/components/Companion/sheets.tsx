/* Les objets d'une demande : une lettre, une valeur, un rendez-vous, un dossier, des étapes, un papier (D-731). */
import { type CSSProperties, type MemoExoticComponent, type ReactNode, memo } from "react";

/** L'objet d'une demande. Son genre est le geste joué quand l'utilisateur dit oui. */
export type CompanionSheet =
  | {
      /** Envoyer : la lettre s'envole. */
      kind: "send";
      /** « À Claire Fournier ». */
      caption: string;
      body: string;
      /** Icône du service, sur le timbre. */
      icon?: ReactNode;
    }
  | {
      /** Changer : la nouvelle valeur part vers le document. */
      kind: "change";
      caption: string;
      before?: string;
      after: string;
    }
  | {
      /** Poser : l'étiquette tombe dans sa case. */
      kind: "place";
      /** « Février ». */
      caption: string;
      /** Cinq cases au plus : « L 15 », « M 16 ». */
      days: readonly string[];
      /** La case choisie, à partir de 0. */
      at: number;
      /** « 9 h ». */
      slot: string;
      /** Cases déjà prises. */
      busy?: readonly number[];
    }
  | {
      /** Ranger : les feuilles entrent dans le dossier. */
      kind: "file";
      title: string;
    }
  | {
      /** Lancer : les étapes s'allument. Trois au plus. */
      kind: "launch";
      caption: string;
      steps: readonly string[];
    }
  | {
      /** Valider : la case se coche. Pour tout le reste. */
      kind: "confirm";
      caption: string;
      title: string;
    };

/** Les chiffres roulent de l'ancienne valeur à la nouvelle. */
function Rolling({ from, to }: { from: string; to: string }) {
  return (
    <>
      {[...to].map((c, i) =>
        /\d/.test(c) ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: chiffres d'un nombre, sans identité propre.
          <span key={i} className="socle-cp-digit">
            <i style={{ "--v": /\d/.test(from[i] ?? "") ? from[i] : 0, "--n": c } as CSSProperties}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <u key={n}>{n}</u>
              ))}
            </i>
          </span>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: idem.
          <span key={i}>{c === " " ? "\u00a0" : c}</span>
        ),
      )}
    </>
  );
}

const isAmount = (text: string) => /^[^\p{L}]*\d[\d\s.,]*[^\p{L}\d]{0,3}$/u.test(text);

function SheetView({ sheet }: { sheet: CompanionSheet }) {
  switch (sheet.kind) {
    case "send":
      return (
        <span className="socle-cp-paper" data-kind="send">
          {sheet.icon && (
            <span aria-hidden="true" className="socle-cp-stamp">
              <i>{sheet.icon}</i>
            </span>
          )}
          <small>{sheet.caption}</small>
          <span className="socle-cp-letter" data-stamped={sheet.icon ? "" : undefined}>
            {sheet.body}
          </span>
        </span>
      );
    case "change": {
      const longest = Math.max(sheet.after.length, sheet.before?.length ?? 0);
      const size = longest <= 10 ? undefined : longest <= 14 ? "md" : "sm";
      return (
        <span className="socle-cp-paper" data-kind="change">
          <small>{sheet.caption}</small>
          <span className="socle-cp-change" data-size={size}>
            {sheet.before && <s>{sheet.before}</s>}
            <b>
              <span aria-label={sheet.after} role="img">
                {isAmount(sheet.after) && sheet.before ? <Rolling from={sheet.before} to={sheet.after} /> : sheet.after}
              </span>
              {!size && (
                <svg viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 5C30 1 60 7 118 3" />
                </svg>
              )}
              <span aria-hidden="true" className="socle-cp-fly">
                {sheet.after}
              </span>
            </b>
          </span>
        </span>
      );
    }
    case "place":
      return (
        <span className="socle-cp-paper" data-kind="place">
          <small>{sheet.caption}</small>
          <span className="socle-cp-days">
            {sheet.days.slice(0, 5).map((day, i) => (
              <span key={day}>
                {day}
                <i data-free={i === sheet.at || undefined} data-busy={sheet.busy?.includes(i) || undefined}>
                  {i === sheet.at && <span className="socle-cp-slot">{sheet.slot}</span>}
                </i>
              </span>
            ))}
          </span>
        </span>
      );
    case "file":
      return (
        <span className="socle-cp-folder">
          <span className="socle-cp-folder-back" />
          <span className="socle-cp-folder-page" />
          <span className="socle-cp-folder-page" />
          <span className="socle-cp-folder-page">
            <u />
            <u />
          </span>
          <span className="socle-cp-folder-front">{sheet.title}</span>
        </span>
      );
    case "launch":
      return (
        <span className="socle-cp-paper" data-kind="launch">
          <small>{sheet.caption}</small>
          <span className="socle-cp-steps">
            <span className="socle-cp-thread">
              <i />
            </span>
            {sheet.steps.slice(0, 3).map((step) => (
              <span key={step}>
                <u>
                  <i />
                </u>
                {step}
              </span>
            ))}
          </span>
        </span>
      );
    case "confirm":
      return (
        <span className="socle-cp-paper" data-kind="confirm">
          <small>{sheet.caption}</small>
          <span className="socle-cp-title">{sheet.title}</span>
          <svg className="socle-cp-check" viewBox="0 0 40 40" aria-hidden="true">
            <rect x="4" y="8" width="26" height="26" rx="6" />
            <path d="M10 21 17 28 35 5" />
          </svg>
        </span>
      );
  }
}
SheetView.displayName = "Companion.Sheet";
export const Sheet: MemoExoticComponent<(props: { sheet: CompanionSheet }) => ReactNode> = memo(SheetView);
Sheet.displayName = "Companion.Sheet";
