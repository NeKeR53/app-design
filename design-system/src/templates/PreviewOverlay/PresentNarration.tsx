/* Les mots du récit, sous l'élément montré (D-877) : ils s'éclairent au rythme de la voix, même quand elle est coupée. */
import { type CSSProperties, type MemoExoticComponent, memo, type ReactNode } from "react";
import { Pause, VolumeX } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { narrationPassages } from "./narrationText";

/** Ce que l'app raconte devant l'élément montré. */
export interface SheetNarration {
  /** Les mots, sans mise en forme. Vide : rien à dire ici, la place reste. */
  text: string;
  /** Caractères déjà dits avant une reprise, au début d'une phrase. */
  said?: number;
  /** Durée de ce qui reste à dire, en secondes. */
  lasts?: number;
  /** `waiting` : la voix arrive. `speaking` : les mots avancent. `paused` : ils s'arrêtent où ils en sont. `done` : tout est dit. */
  state: "waiting" | "speaking" | "paused" | "done";
  /** Le son est coupé : les mots avancent seuls. */
  isMuted?: boolean;
}

const seconds = (value: number) => `${value.toFixed(2)}s`;

function PresentNarrationView({ text, said, lasts = 0, state, isMuted = false }: SheetNarration) {
  const m = useMessages();
  const passages = narrationPassages(text, said);
  return (
    <div className="socle-tale" data-state={state} style={{ "--tale-lasts": seconds(lasts) } as CSSProperties}>
      <p aria-live={isMuted ? "polite" : "off"} className="sr-only">
        {text}
      </p>
      {text && (
        <div className="socle-tale-card">
          {isMuted && (
            <span role="img" aria-label={m.narrationMuted} className="socle-tale-icon">
              <VolumeX aria-hidden="true" />
            </span>
          )}
          {state === "paused" && (
            <span role="img" aria-label={m.narrationPaused} className="socle-tale-icon">
              <Pause aria-hidden="true" />
            </span>
          )}
          <div aria-hidden className="socle-tale-passages">
            {passages.map(({ words, from, to }, index) => (
              <p
                // Un passage n'a que sa place : le texte change, tout repart (la clé du récit).
                key={index}
                data-first={index === 0 || undefined}
                data-last={index === passages.length - 1 || undefined}
                className="socle-tale-passage"
                style={{ "--from": seconds(from * lasts), "--to": seconds(to * lasts) } as CSSProperties}
              >
                {words.map((word, rank) => (
                  <span key={rank} data-said={word.at < 0 || undefined} className="socle-tale-word" style={word.at < 0 ? undefined : { animationDelay: seconds(word.at * lasts) }}>
                    {word.text}{" "}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** La carte des mots d'un récit (D-877). */
export const PresentNarration: MemoExoticComponent<(props: SheetNarration) => ReactNode> = memo(PresentNarrationView);
PresentNarration.displayName = "PresentNarration";
