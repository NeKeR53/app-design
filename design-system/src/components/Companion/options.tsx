/*
 * Des réponses qui ne tiennent pas sur une ligne (D-897) : une liste où chaque ligne est le bouton, avec sa lettre et
 * son texte entier. Le même dessin sur la carte et au centre.
 */
import { type KeyboardEvent, memo, useCallback, useId, useRef } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { useWatched } from "../../lib/scrollFit";
import { useMessages } from "../../provider/SocleProvider";
import { Tooltip } from "../Tooltip/Tooltip";

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export interface Option {
  id: string;
  label: string;
  detail?: string | undefined;
  status?: string | undefined;
  /** L'effet du choix, dit par l'info-bulle après son texte. */
  hint?: string | undefined;
  isPrimary?: boolean | undefined;
  isDisabled?: boolean | undefined;
}

/** Une ligne par choix, et la ligne est le bouton. Son nom accessible commence par sa lettre : « Option A : … ». */
export const OptionList = memo(function OptionList({ options, onPress }: { options: readonly Option[]; onPress: (id: string) => void }) {
  const m = useMessages();
  const described = useId();
  return (
    <ul className="socle-options" data-stacked="">
      {options.map((option, rank) => (
        <li key={option.id}>
          <Tooltip content={option.hint && option.hint !== option.label ? `${option.label} — ${option.hint}` : option.label} isBesideFrame>
            <RACButton
              className="socle-option"
              aria-label={m.companionOption(LETTERS.charAt(rank), option.label)}
              {...(option.detail ? { "aria-describedby": `${described}-${rank}` } : {})}
              data-letter={LETTERS.charAt(rank)}
              data-primary={option.isPrimary || undefined}
              isDisabled={option.isDisabled ?? false}
              onPress={() => onPress(option.id)}
            >
              <b>{LETTERS.charAt(rank)}</b>
              <span>
                {option.label}
                {option.detail && <small id={`${described}-${rank}`}>{option.detail}</small>}
              </span>
              {option.status && <i>{option.status}</i>}
            </RACButton>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
});
OptionList.displayName = "OptionList";

/** Le double prend le dessin du bouton qu'il mesure. */
const PROBED = { card: "socle-cp-reply", ask: "socle-probe-button" } as const;

/** Ces libellés tiennent-ils en boutons sur une ligne ? Mesuré sur un double invisible, à chaque changement de largeur. */
export const Probe = memo(function Probe({ labels, of, onFit }: { labels: readonly string[]; of: keyof typeof PROBED; onFit: (overflows: boolean) => void }) {
  const node = useRef<HTMLDivElement>(null);
  const measure = useCallback((element: HTMLElement) => onFit(element.scrollWidth > element.clientWidth + 1), [onFit]);
  useWatched(node, measure, labels.join("\n"));
  return (
    <div ref={node} aria-hidden="true" className="socle-probe">
      {labels.map((label, rank) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: deux libellés peuvent être égaux, la liste ne se réordonne pas.
        <span key={rank} className={PROBED[of]}>
          {label}
        </span>
      ))}
    </div>
  );
});
Probe.displayName = "Probe";

/** Le rang, à partir de 0, que désigne une touche : « a » ou « 1 ». -1 : ce n'est pas un choix. */
export const letterRank = (key: string): number => (/^[1-9]$/.test(key) ? Number(key) - 1 : key.length === 1 ? LETTERS.indexOf(key.toUpperCase()) : -1);

/** La touche presse son bouton à lettre, s'il y en a un dans `scope`. `true` : la touche est prise. */
export function pressLetter(scope: Element | null | undefined, key: string): boolean {
  const letter = LETTERS.charAt(letterRank(key));
  const button = letter ? scope?.querySelector<HTMLButtonElement>(`[data-letter="${letter}"]`) : null;
  button?.click();
  return Boolean(button);
}

/** La même chose depuis un champ d'écoute React : pas avec un modificateur, et dans une saisie la touche s'écrit. */
export function pressLetterKey(scope: Element | null, event: KeyboardEvent<Element>): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing) return false;
  if ((event.target as Element).closest("input, textarea, [contenteditable]")) return false;
  return pressLetter(scope, event.key);
}
