/*
 * Visuel d'une action de l'agent, sous sa ligne. Spec : ActivityVisual.spec.md. Décision : D-743.
 * Ce que l'action a donné, dessiné : lignes lues, trouvées, écrites, pages consultées, essais passés. Fixe, sans animation.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";

/** Résultat trouvé ou page consultée : un nom, puis ce qu'on y lit. */
export interface ActivityFinding {
  title: string;
  text?: string;
}

/** Ligne écrite par l'agent : ajoutée, retirée, ou gardée autour. */
export interface ActivityChange {
  kind: "add" | "remove" | "same";
  text: string;
}

export type ActivityVisualProps =
  /** Recherche : où, et la ligne trouvée ; `mark` est surligné dans chaque ligne. */
  | { type: "results"; items: readonly ActivityFinding[]; mark?: string }
  /** Texte lu ou sortie d'une commande ; avec `from`, les lignes sont numérotées. */
  | { type: "lines"; text: string; from?: number; label?: string }
  /** Texte écrit par l'agent, ligne par ligne. */
  | { type: "changes"; lines: readonly ActivityChange[]; label?: string }
  /** Essais : un carré par essai ; `message` dit ce qui a échoué. */
  | { type: "checks"; passed: number; failed: number; message?: string }
  /** Pages du Web consultées. */
  | { type: "pages"; items: readonly ActivityFinding[] };

/** Carrés dessinés au plus : au-delà, un carré vaut plusieurs essais. */
const MAX_CHECKS = 240;

const scroller = cx("m-0 max-h-60 overflow-auto rounded-sm font-mono text-sm leading-5", nativeFocusRing);

function Marked({ text, mark }: { text: string; mark: string | undefined }) {
  const at = mark ? text.toLowerCase().indexOf(mark.toLowerCase()) : -1;
  if (!mark || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[3px] bg-[color-mix(in_oklab,var(--accent)_24%,transparent)] px-[3px] text-fg">{text.slice(at, at + mark.length)}</mark>
      {text.slice(at + mark.length)}
    </>
  );
}

function Checks({ passed, failed, message }: { passed: number; failed: number; message: string | undefined }) {
  const m = useMessages();
  const total = passed + failed;
  const share = Math.max(1, total / MAX_CHECKS);
  const red = failed ? Math.max(1, Math.round(failed / share)) : 0;
  const green = Math.round(passed / share);
  return (
    <>
      <div role="img" aria-label={m.activityChecks(passed, failed)} className="grid grid-cols-[repeat(auto-fill,11px)] gap-[3px]">
        {Array.from({ length: red + green }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: carrés tous pareils, sans identité.
          <i key={i} className={cx("h-[11px] rounded-[3px]", i < red ? "bg-danger" : "bg-success")} />
        ))}
      </div>
      {message && <p className="m-0 mt-2 text-danger">{message}</p>}
    </>
  );
}

function ActivityVisualView(props: ActivityVisualProps): ReactNode {
  const m = useMessages();
  if (props.type === "checks") return <Checks passed={props.passed} failed={props.failed} message={props.message} />;
  if (props.type === "results")
    return (
      <ul className="m-0 grid max-h-60 list-none gap-[3px] overflow-auto p-0">
        {props.items.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: résultats figés, dans l'ordre reçu.
          <li key={i} className="flex min-w-0 gap-4">
            <b className="w-32 shrink-0 truncate font-medium" title={item.title}>
              {item.title}
            </b>
            {item.text && (
              <span className="min-w-0 flex-1 truncate text-fg-2" title={item.text}>
                <Marked text={item.text} mark={props.mark} />
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  if (props.type === "pages")
    return (
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5 p-0">
        {props.items.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: pages figées, dans l'ordre reçu.
          <li key={i} className="min-w-0 rounded-[6px] border border-line border-t-4 border-t-accent bg-surface px-3 py-2">
            <b className="block truncate font-medium" title={item.title}>
              {item.title}
            </b>
            {item.text && <span className="line-clamp-3 text-fg-2">{item.text}</span>}
          </li>
        ))}
      </ul>
    );
  if (props.type === "changes")
    return (
      // biome-ignore lint/a11y/noNoninteractiveTabindex: zone qui défile, atteinte au clavier.
      <section aria-label={props.label ?? m.activityWritten} tabIndex={0} className={cx(scroller, "-mx-3")}>
        {props.lines.map((l, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: lignes figées, dans l'ordre reçu.
            key={i}
            data-change={l.kind}
            className={cx(
              "flex min-w-fit px-3",
              l.kind === "add" && "bg-[color-mix(in_oklab,var(--success)_14%,transparent)]",
              l.kind === "remove" && "bg-[color-mix(in_oklab,var(--danger)_12%,transparent)] text-fg-2",
            )}
          >
            <span className="w-[18px] shrink-0 text-fg-2">{l.kind === "add" ? "+" : l.kind === "remove" ? "−" : ""}</span>
            <span className="whitespace-pre">{l.text}</span>
          </div>
        ))}
      </section>
    );
  const lines = props.text.replace(/\n$/, "").split("\n");
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: zone qui défile, atteinte au clavier.
    <section aria-label={props.label ?? m.activityOutput} tabIndex={0} className={scroller}>
      {props.from === undefined ? (
        <pre className="m-0 font-mono whitespace-pre-wrap [overflow-wrap:anywhere]">{lines.join("\n")}</pre>
      ) : (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
          <pre aria-hidden="true" className="m-0 text-end font-mono text-fg-3 select-none">
            {lines.map((_, i) => (props.from ?? 1) + i).join("\n")}
          </pre>
          <pre className="m-0 overflow-x-auto font-mono">{lines.join("\n")}</pre>
        </div>
      )}
    </section>
  );
}

/** Visuel d'une action : ce qu'elle a donné, dessiné sous sa ligne (D-743). */
export const ActivityVisual: MemoExoticComponent<(props: ActivityVisualProps) => ReactNode> = memo(ActivityVisualView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ActivityVisual.displayName = "ActivityVisual";
