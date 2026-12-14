/*
 * OnboardingPage : écran d'accueil ou de mise en route, panneau centré sur la surface secondaire, comme LoginPage.
 * Spec : OnboardingPage.spec.md. Décision : D-581.
 */
import { X } from "../../icons";
import { type ReactNode, useId, memo, type MemoExoticComponent } from "react";
import { IconButton } from "../../components/IconButton/IconButton";
import { useMessages } from "../../provider/SocleProvider";

export interface OnboardingPageProps {
  /** Titre de l'étape (`h1`). */
  title: string;
  /** Phrase d'introduction, sous le titre. */
  intro?: ReactNode;
  /** Avancement, au-dessus du titre : un `ProgressIndicator`. */
  progress?: ReactNode;
  /** Fermer l'accueil : bouton en haut à droite. */
  onClose?: () => void;
  /** Libellé du bouton de fermeture. Défaut : `messages.close` (« Fermer »). */
  closeLabel?: string;
  /** Contenu de l'étape : champs, choix, explications. */
  children?: ReactNode;
  /** Boutons secondaires, en bas à gauche (« Retour », « Passer »). */
  secondaryActions?: ReactNode;
  /** Le bouton principal, en bas à droite. */
  primaryAction?: ReactNode;
}

/** Panneau de 600 px au plus, 24 px de marge intérieure, 16 px entre les blocs. */
function OnboardingPageView({ title, intro, progress, onClose, closeLabel, children, secondaryActions, primaryAction }: OnboardingPageProps) {
  const m = useMessages();
  const titleId = useId();
  return (
    <main className="grid min-h-screen place-items-center overflow-y-auto bg-surface-side px-4 py-8 text-fg">
      <section aria-labelledby={titleId} className="box-border flex w-full max-w-[600px] flex-col gap-4 rounded-lg border border-line bg-surface p-6 shadow-md">
        {onClose ? (
          <div className="flex justify-end">
            <IconButton icon={<X />} label={closeLabel ?? m.close} onPress={onClose} />
          </div>
        ) : null}
        {progress}
        <h1 id={titleId} className="m-0 font-heading text-2xl">
          {title}
        </h1>
        {intro ? <p className="m-0 text-md text-fg-2">{intro}</p> : null}
        {children}
        {secondaryActions || primaryAction ? (
          <div className="flex items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-1">{secondaryActions}</div>
            {primaryAction}
          </div>
        ) : null}
      </section>
    </main>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const OnboardingPage: MemoExoticComponent<(props: OnboardingPageProps) => ReactNode> = memo(OnboardingPageView);
OnboardingPage.displayName = "OnboardingPage";
