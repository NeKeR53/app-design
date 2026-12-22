/*
 * Action à texte d'une ligne (D-808, D-813) : proposition sous une ligne, décision à prendre. Le bouton montre son
 * attente tant que la promesse court. Usage interne : l'app donne un `TextAction`.
 */
import { useState } from "react";
import { Button } from "../components/Button/Button";

export interface TextAction {
  /** Verbe court : « Corriger », « Laisser ». */
  label: string;
  /** L'action attendue ; une seule. */
  primary?: boolean;
  /** Une promesse : le bouton montre son attente jusqu'à la réponse. */
  onPress: () => void | Promise<unknown>;
}

export function TextActionButton({ action, subject }: { action: TextAction; subject?: string | undefined }) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant={action.primary ? "primary" : "secondary"}
      isPending={pending}
      {...(subject ? { "aria-label": `${action.label} ${subject}` } : {})}
      onPress={() => {
        const result = action.onPress();
        if (!result || typeof (result as Promise<unknown>).then !== "function") return;
        setPending(true);
        const done = () => setPending(false);
        (result as Promise<unknown>).then(done, done);
      }}
    >
      {action.label}
    </Button>
  );
}
