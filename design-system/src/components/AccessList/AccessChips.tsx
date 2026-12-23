/*
 * Ce qu'une chose peut toucher : dossiers, comptes, micro. Spec : AccessList.spec.md. Décision : D-850.
 */
import { memo, useRef, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Check, CircleAlert, X } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { IconButton } from "../IconButton/IconButton";

export interface Access {
  id: string;
  label: string;
  /** Dossier, clé, module, micro. */
  icon: ReactNode;
  /** Jusqu'où il va : « lit », « lit et écrit ». Avec `onPress`, un clic passe à l'autre. */
  mode?: { label: string; onPress?: () => void };
  /** Tout va bien (une coche), ou ce qui ne va pas (« À refaire »). */
  status?: { tone: "success" } | { tone: "danger"; text: string };
  /** Ouvre ce qu'il nomme. */
  onPress?: () => void;
  /** Retirer cet accès ; l'app propose de l'annuler. */
  onRemove?: () => void;
}

export interface AccessChipsProps {
  /** À qui sont ces accès : « Courrier ». Nom de la liste ; il ne s'écrit pas. */
  label: string;
  accesses: readonly Access[];
  /** Un bouton après les accès : « Changer ». */
  children?: ReactNode;
}

const chip = "inline-flex h-(--row-h) max-w-full min-w-0 items-center gap-2 rounded-md bg-soft px-2.5 text-md text-fg shadow-[inset_0_0_0_1px_var(--line)] [&>svg]:shrink-0";
const link = "cursor-default rounded-sm text-sm text-fg-2 underline decoration-line-strong underline-offset-[3px] data-hovered:text-fg";

function Inside({ access: a }: { access: Access }) {
  return (
    <>
      <span aria-hidden className="inline-flex shrink-0 text-fg-2 [&_svg]:size-[15px]">
        {a.icon}
      </span>
      <span className="min-w-0 truncate">{a.label}</span>
      {a.status?.tone === "success" && <Check size={14} strokeWidth={2.4} className="text-fg-2" />}
      {a.status?.tone === "danger" && (
        <span className="inline-flex shrink-0 items-center gap-1 text-sm text-danger">
          <CircleAlert size={14} />
          {a.status.text}
        </span>
      )}
    </>
  );
}

function AccessChipsView({ label, accesses, children }: AccessChipsProps) {
  const m = useMessages();
  const list = useRef<HTMLUListElement>(null);
  /** L'accès parti, le focus va au bouton qui prend sa place : au clavier, on peut continuer. */
  const remove = (access: Access, index: number) => {
    access.onRemove?.();
    requestAnimationFrame(() => {
      const root = list.current;
      if (!root || (document.activeElement && document.activeElement !== document.body)) return;
      const buttons = root.querySelectorAll<HTMLElement>("[data-remove] button");
      buttons[Math.min(index, buttons.length - 1)]?.focus({ preventScroll: true });
    });
  };
  return (
    <ul ref={list} aria-label={label} className="socle-box m-0 flex min-w-0 list-none flex-wrap items-center gap-2 p-0 font-sans">
      {accesses.map((a, i) => (
        <li key={a.id} data-access={a.id} className="flex max-w-full min-w-0">
          {a.onPress ? (
            <RACButton onPress={a.onPress} className={cx(buttonReset, chip, "cursor-default font-sans data-hovered:shadow-[inset_0_0_0_1px_var(--line-strong)]", focusRing)}>
              <Inside access={a} />
            </RACButton>
          ) : (
            <span className={cx(chip, a.onRemove && "pr-0.5")}>
              <Inside access={a} />
              {a.mode &&
                (a.mode.onPress ? (
                  <RACButton onPress={a.mode.onPress} aria-label={`${a.label}, ${a.mode.label}`} className={cx(buttonReset, link, "shrink-0", focusRing)}>
                    {a.mode.label}
                  </RACButton>
                ) : (
                  <span className="shrink-0 text-sm text-fg-2">{a.mode.label}</span>
                ))}
              {a.onRemove && (
                <span data-remove className="-ml-1 inline-flex shrink-0">
                  <IconButton icon={<X size={14} />} label={m.accessRemove(a.label, label)} onPress={() => remove(a, i)} />
                </span>
              )}
            </span>
          )}
        </li>
      ))}
      {children && <li className="flex">{children}</li>}
    </ul>
  );
}

export const AccessChips: MemoExoticComponent<(props: AccessChipsProps) => ReactNode> = memo(AccessChipsView);
AccessChips.displayName = "AccessChips";
