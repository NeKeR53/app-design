/* Pièces communes au cadre et au contenu des Réglages. Module interne de SettingsPage. */
import { memo, useLayoutEffect, useRef, useState, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { useMessages, useNotify } from "../../provider/SocleProvider";
import type { Apply, SettingsCategory, SettingsSection } from "./SettingsPage";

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

/** Une section qui porte le nom de sa rubrique n'écrit pas son titre une seconde fois (D-810). */
export const repeatsCategory = (section: SettingsSection, category: SettingsCategory) => !section.advanced && section.title === category.label;

interface IconTileProps {
  icon: ReactNode;
  hue?: Hue | undefined;
  /** `sm` : 20 px, dans la barre du haut. `md` : une ligne. */
  size: "sm" | "md";
}

/** Tuile d'icône (D-676) : neutre, ou pleine de la teinte en couleur `tinted`. */
function IconTileView({ icon, hue, size }: IconTileProps) {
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
