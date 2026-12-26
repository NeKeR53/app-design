/* Pièces communes au cadre et au contenu des Réglages. Module interne de SettingsPage. */
import { memo, useLayoutEffect, useRef, useState, type MemoExoticComponent, type ReactNode } from "react";
import { useConfirmFn } from "../../lib/confirm";
import { agentFace } from "../../lib/agentFace";
import { cx } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { confirmRequest, type Action } from "../../patterns/ActionBar/ActionBar";
import { useMessages, useNotify } from "../../provider/SocleProvider";
import type { Apply, Setting, SettingsCategory, SettingsSection } from "./SettingsPage";

export function errorText(error: unknown): string | undefined {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return undefined;
}

/* ---------- Application immédiate (D-204) ---------- */

/** Valeur affichée : suit la valeur de l'app, change tout de suite, revient si l'enregistrement échoue. */
export function useApplied<T>(value: T, onChange: Apply<T>) {
  const m = useMessages();
  const notify = useNotify();
  const [shown, setShown] = useState(value);
  const [source, setSource] = useState(value);
  // Le dernier envoi attend sa réponse : la valeur affichée reste celle que l'utilisateur a choisie.
  const [isSending, setIsSending] = useState(false);
  if (!Object.is(value, source)) {
    setSource(value);
    if (!isSending) setShown(value);
  }
  // Dernière valeur enregistrée, et numéro du dernier envoi : les réponses peuvent
  // arriver dans le désordre quand l'utilisateur change vite plusieurs fois.
  const saved = useRef(value);
  const sent = useRef(0);
  useLayoutEffect(() => {
    saved.current = value;
  }, [value]);
  const apply = async (next: T): Promise<boolean> => {
    const id = ++sent.current;
    setShown(next);
    setIsSending(true);
    const outcome = await settle(() => onChange(next));
    // Seule la réponse du dernier envoi compte : un ancien échec ne rétablit pas une valeur dépassée.
    if (id === sent.current) {
      setIsSending(false);
      if (outcome.ok) saved.current = next;
      else setShown(saved.current);
    }
    if (outcome.ok) return true;
    const description = errorText(outcome.error);
    notify({ tone: "danger", title: m.settingNotSaved, ...(description ? { description } : {}) });
    return false;
  };
  return [shown, apply] as const;
}

/** Attend une réponse de l'app sans jamais lever : l'échec est une valeur. */
async function settle(run: () => unknown): Promise<{ ok: true } | { ok: false; error: unknown }> {
  try {
    await run();
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

/** Lance une action de ligne : confirmation si `danger` ou `confirm` (D-205), bouton en attente, toast en cas d'échec. */
export function useRunAction(action: Action | undefined) {
  const m = useMessages();
  const confirm = useConfirmFn();
  const notify = useNotify();
  const [pending, setPending] = useState(false);
  const run = async () => {
    if (!action || pending || action.isDisabled) return;
    const request = confirmRequest(action, m.confirmQuestion);
    if (request && !(await confirm(request))) return;
    setPending(true);
    try {
      await action.onPress?.();
    } catch (error) {
      const description = errorText(error);
      notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
    } finally {
      setPending(false);
    }
  };
  return [pending, run] as const;
}

/** Une section qui porte le nom de sa rubrique n'écrit pas son titre une seconde fois (D-810). */
export const repeatsCategory = (section: SettingsSection, category: SettingsCategory) => !section.advanced && section.title === category.label;

interface IconTileProps {
  icon: ReactNode;
  hue?: Hue | undefined;
  /** `sm` : 20 px, dans la barre du haut. `md` : une ligne. */
  size: "sm" | "md";
  isAgent?: boolean | undefined;
}

/** Tuile d'icône (D-676) : neutre, ou pleine de la teinte en couleur `tinted`. */
function IconTileView({ icon, hue, size, isAgent }: IconTileProps) {
  if (isAgent) return agentFace({ icon, hue, size: size === "sm" ? 20 : "var(--tile-md)" });
  return (
    <span
      aria-hidden
      data-hue={hue}
      {...hueStyle(hue)}
      className={cx("socle-tile inline-grid shrink-0 place-items-center", size === "sm" ? "size-5 rounded-sm [&_svg]:size-3" : "size-(--tile-md) rounded-md [&_svg]:size-4")}
    >
      {icon}
    </span>
  );
}

export const IconTile: MemoExoticComponent<(props: IconTileProps) => ReactNode> = memo(IconTileView);
IconTile.displayName = "IconTile";

interface FieldRowProps {
  setting: Setting;
  /** Le nom est déjà écrit au-dessus (D-810). */
  untitled: boolean;
  children: ReactNode;
}

/** Réglage à champ (`select`, `text`, `choice`, `selects`, `action`) : le nom, puis le contrôle dessous (D-827). */
function FieldRowView({ setting, untitled, children }: FieldRowProps) {
  return (
    <div data-setting={setting.id} className="flex min-w-0 flex-col items-start gap-2">
      {(!untitled || setting.description) && (
        <div className="min-w-0">
          {!untitled && <div className="text-md font-medium text-fg [overflow-wrap:anywhere]">{setting.label}</div>}
          {setting.description && <div className="max-w-[72ch] text-sm text-fg-2">{setting.description}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export const FieldRow: MemoExoticComponent<(props: FieldRowProps) => ReactNode> = memo(FieldRowView);
FieldRow.displayName = "FieldRow";

/* ---------- Lignes de liste (D-203, D-674, D-827) ---------- */

/** Une ligne de liste : trait au-dessus dès la deuxième, sans marge de côté ni fond. */
const listRow = "relative min-h-(--row2-h) items-center gap-x-3 gap-y-2 py-(--setting-py)";

/** Texte d'une ligne : son nom, puis sa phrase s'il en a une. */
function RowText({ setting, title }: { setting: Setting; title?: ReactNode }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5 text-md font-medium text-fg [overflow-wrap:anywhere]">{title ?? setting.label}</div>
      {setting.description && <div className="max-w-[72ch] text-sm text-fg-2">{setting.description}</div>}
    </>
  );
}

interface RowProps {
  setting: Setting;
  title?: ReactNode;
  below?: ReactNode;
  control: ReactNode;
  /** Colonne d'état (D-456) : la ligne prend les colonnes de sa section (texte, état, actions). */
  status?: ReactNode;
  /** Le contrôle passe sous le texte en petite largeur. */
  wraps?: boolean;
  narrow: boolean;
  /** Tuile d'icône à gauche du texte (D-676). */
  lead?: ReactNode;
  /** Sous la ligne, sur toute sa largeur : ce qui répare l'élément (D-846). */
  under?: ReactNode;
}

/** Ligne d'une liste (`item`, `info`, `shortcut`) : le nom à gauche, ce qu'on en fait au bout (D-827). */
function RowView({
  setting,
  title,
  below,
  control,
  wraps,
  narrow,
  status,
  lead,
  under,
}: RowProps) {
  const text = <RowText setting={setting} title={title} />;
  if (status !== undefined) {
    return (
      <div data-setting={setting.id} className={cx(listRow, "col-span-full grid grid-cols-subgrid")}>
        <div className="flex min-w-0 items-center gap-3">
          {lead}
          <div className="min-w-0 flex-1">{text}</div>
        </div>
        <div data-status-cell className="flex min-w-0 items-center text-sm">
          {status}
        </div>
        <div className="flex items-center justify-end">{control}</div>
        {under && <div className="col-span-full min-w-0">{under}</div>}
      </div>
    );
  }
  const row = (setting: string | undefined) => (
    <div data-setting={setting} className={cx(listRow, "flex", wraps && narrow && "flex-wrap")}>
      {lead}
      <div className="min-w-0 flex-1">
        {text}
        {below}
      </div>
      <div className={cx("flex shrink-0 items-center", wraps && narrow && "w-full [&>*]:w-full")}>{control}</div>
    </div>
  );
  if (!under) return row(setting.id);
  return (
    <div data-setting={setting.id} className="min-w-0">
      {row(undefined)}
      {under}
    </div>
  );
}

export const Row: MemoExoticComponent<(props: RowProps) => ReactNode> = memo(RowView);
Row.displayName = "Row";
