/*
 * Carte : conteneur neutre, variante chiffre clé, carte cliquable. Spec : Card.spec.md.
 * Validation : docs/validation/components/Nouveaux-P2-P3-v1.html (C1 et C2, options A).
 */
import { useState, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Link as RACLink } from "react-aria-components/Link";
import { buttonReset, cx } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { useMessages } from "../../provider/SocleProvider";
import { Sparkline } from "../Chart/Chart";
import { ArrowDown, ArrowUp, Minus } from "../../icons";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { ReloadBar } from "../../lib/results";
import { Skeleton } from "../Skeleton/Skeleton";

export type CardHeadingLevel = 2 | 3 | 4 | 5 | 6;
export type CardDeltaTone = "positive" | "negative" | "neutral";

/** Évolution d'un chiffre clé : texte et ton, jamais la couleur seule (icône et texte). */
export interface CardDelta {
  /** Texte complet : « +12 % sur 30 jours ». */
  text: string;
  /** Lecture de l'évolution : favorable, défavorable ou neutre. Défaut : `neutral`. */
  tone?: CardDeltaTone;
  /** Sens de la flèche. Défaut : selon le ton (favorable : haut, défavorable : bas, neutre : trait). */
  trend?: "up" | "down" | "flat";
}

interface CardCommonProps {
  /** Niveau du titre (`h2` à `h6`). Défaut : 3. */
  headingLevel?: CardHeadingLevel;
  /** Carte lien : toute la carte mène à cette adresse. Le nom du lien est le titre (ou le libellé). */
  href?: string;
  /** Carte bouton : toute la carte lance cette action. Avec `href`, appelée en plus de la navigation. */
  onPress?: () => void;
  /**
   * Actions de la carte. Carte simple : pied d'actions (zone `section`). Carte cliquable :
   * toutes dans « … », placé hors du lien.
   */
  actions?: ReadonlyArray<Action>;
  /**
   * Carte choisie (D-539) : son contenu est montré ailleurs, le plus souvent dans le panneau de détail. Trait de 2 px
   * `--accent` à l'intérieur du bord ; la cible porte `aria-current`. Défaut : `false`.
   */
  isSelected?: boolean;
}

export interface CardDefaultProps extends CardCommonProps {
  variant?: "default";
  /** Titre. Obligatoire pour une carte cliquable : c'est le nom de la cible. */
  title?: string;
  /** Icône de 16 px avant le titre, décorative (D-466). */
  icon?: ReactNode;
  /** Teinte de `icon`. Visible avec `SocleProvider color="tinted"`. */
  hue?: Hue;
  /** Contenu libre. */
  children?: ReactNode;
  /**
   * Coin haut droit, sur la ligne du titre (D-534) : une info courte qui se change sur place, par exemple le responsable
   * (`Avatar` dans un bouton qui ouvre un menu) ou une durée. Hors de la cible de la carte : un clic dessus ne
   * sélectionne pas la carte.
   */
  corner?: ReactNode;
  /**
   * Ligne d'informations sous le titre (D-540) : une ligne courte de faits sur l'objet (branche en `Code`, écarts en
   * `Badge`). Texte `--fs-sm`, `--fg-2`, éléments espacés de 8 px, sans retour à la ligne.
   */
  meta?: ReactNode;
  /**
   * `default` : coin bas droit, en face de la dernière ligne du contenu, hors de la cible de la carte : courtes
   * étiquettes (tags) (D-541).
   */
  bottomCorner?: ReactNode;
}

export interface CardMetricProps extends CardCommonProps {
  variant: "metric";
  /** Ce qui est compté : « Commandes ». Titre de la carte. */
  label: string;
  /** La valeur, déjà formatée (`FormattedValue` ou texte) ; chiffres à chasse fixe. */
  value: ReactNode;
  /** Évolution facultative. */
  delta?: CardDelta;
  /**
   * Valeur pas encore lue (D-426) : un squelette de la taille du chiffre remplace la valeur et l'évolution. Le libellé
   * et la cible restent. À la place d'un « … » ou d'un « — » écrit par l'app. Défaut : `false`.
   */
  isLoading?: boolean;
  /**
   * Relecture en fond (D-426) : la valeur reste affichée, une barre de 2 px défile sur le bord haut de la carte et la
   * carte porte `aria-busy`. Ignoré avec `isLoading`. Défaut : `false`.
   */
  isRefreshing?: boolean;
  /**
   * Petite courbe sous la valeur (D-428) : les valeurs de la période, dans l'ordre. Rendue par `Sparkline`, nommée
   * par `trendLabel`. Cachée pendant `isLoading`.
   */
  trend?: ReadonlyArray<number>;
  /** Nom accessible de la petite courbe : « Commandes sur 12 semaines, de 212 à 312 ». Obligatoire avec `trend`. */
  trendLabel?: string;
}

export type CardProps = CardDefaultProps | CardMetricProps;

const TONE: Record<CardDeltaTone, string> = {
  positive: "text-success",
  negative: "text-danger",
  neutral: "text-fg-3",
};
const TREND_OF_TONE = { positive: "up", negative: "down", neutral: "flat" } as const;
const TREND_ICON = { up: ArrowUp, down: ArrowDown, flat: Minus } as const;

/**
 * Surface, trait fin, rayon 12 px, sans ombre (D-001, D-040). Cliquable : survol `--hover`, anneau `--focus` autour de la carte.
 * Le fondu ne vaut que pendant le survol (D-424) : au repos, un changement de thème passe le fond d'un coup, en même
 * temps que les textes ; un fond en fondu sous des textes déjà changés passait sous le contraste minimal.
 */
const ROOT = cx(
  // Grille d'une colonne `minmax(0, 1fr)` : le contenu n'impose jamais sa largeur au parent (D-652).
  "socle-box relative grid min-w-0 grid-cols-1 content-start gap-2 rounded-lg border border-line bg-surface p-(--pad) font-sans text-md text-fg",
  // État de la cible relevé sur la carte (`data-hovered`, `data-pressed`), sans sélecteur `:has()` (D-569).
  "data-hovered:transition-colors data-hovered:duration-[var(--dur-fast)] data-hovered:ease-standard",
  "data-hovered:bg-hover",
  "data-pressed:bg-selected",
  // Choisie : bord `--accent` doublé vers l'intérieur (2 px en tout), jamais rogné par une zone qui défile (D-539).
  "data-selected:border-accent data-selected:shadow-[inset_0_0_0_1px_var(--accent)]",
  "forced-colors:data-selected:outline-2 forced-colors:data-selected:outline-solid forced-colors:data-selected:outline-[color:Highlight] forced-colors:data-selected:-outline-offset-2",
);

/**
 * Texte en face d'un coin (D-652) : il garde au moins la largeur de son mot le plus long ; sinon le coin passe à la ligne.
 * Un mot plus long que la carte se coupe.
 */
const BESIDE_CORNER = "w-min min-w-0 flex-auto wrap-break-word";

/** La cible couvre toute la carte par un pseudo-élément ; le texte garde l'aspect d'un titre. */
const TARGET = cx(
  buttonReset,
  "cursor-pointer text-left text-inherit no-underline outline-none",
  "after:absolute after:inset-0 after:rounded-lg after:content-['']",
  // Anneau de focus sur le pseudo-élément qui couvre la carte : il suit son bord, sans `:has()` (D-569).
  "data-focus-visible:after:outline-1 data-focus-visible:after:outline-solid data-focus-visible:after:outline-focus data-focus-visible:after:-outline-offset-1",
);

/** Action sans icône ni rôle principal : en zone `row`, elle va dans « … ». */
function menuOnly(action: Action): Action {
  const copy = { ...action };
  delete copy.icon;
  delete copy.primary;
  return copy;
}

function Delta({ delta }: { delta: CardDelta }) {
  const m = useMessages();
  const tone = delta.tone ?? "neutral";
  const Icon = TREND_ICON[delta.trend ?? TREND_OF_TONE[tone]];
  return (
    <span data-tone={tone} className={cx("inline-flex items-center gap-1 text-sm", TONE[tone])}>
      <Icon size={14} />
      <span>{delta.text}</span>
      {tone !== "neutral" && <span className="sr-only"> ({m.cardDeltaTone(tone)})</span>}
    </span>
  );
}

export function Card(props: CardProps) {
  const m = useMessages();
  const { headingLevel = 3, href, onPress, actions, isSelected = false } = props;
  const metric = props.variant === "metric";
  const icon = props.variant === "metric" ? undefined : props.icon;
  const corner = props.variant === "metric" ? undefined : props.corner;
  const bottomCorner = props.variant === "metric" ? undefined : props.bottomCorner;
  const hue = props.variant === "metric" ? undefined : props.hue;
  const meta = props.variant === "metric" ? undefined : props.meta;
  const name = metric ? props.label : props.title;
  const clickable = Boolean(href || onPress) && Boolean(name);
  const Heading = `h${headingLevel}` as const;
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const relay = { onHoverChange: setHovered, onPressChange: setPressed };

  const target = !clickable ? (
    name
  ) : href ? (
    <RACLink href={href} {...relay} {...(onPress ? { onPress } : {})} {...(isSelected ? { "aria-current": true } : {})} data-card-target="" className={TARGET}>
      {name}
    </RACLink>
  ) : (
    <RACButton {...relay} {...(onPress ? { onPress } : {})} {...(isSelected ? { "aria-current": true } : {})} data-card-target="" className={TARGET}>
      {name}
    </RACButton>
  );

  const heading = name ? (
    <Heading className={cx("m-0 leading-snug", icon ? "min-w-0 wrap-break-word" : BESIDE_CORNER, metric ? "text-sm font-normal text-fg-3" : "text-md font-heading text-fg")}>{target}</Heading>
  ) : null;

  // Carte cliquable : les actions passent toutes dans « … », hors du lien (icônes retirées : zone `row`, aucune icône visible).
  const menu =
    clickable && actions && actions.length > 0 ? (
      <div className="relative z-10 -my-1 -mr-1 shrink-0">
        <ActionBar zone="row" actions={actions.map(menuOnly)} {...(name ? { subject: name } : {})} />
      </div>
    ) : null;

  const loading = metric && props.isLoading === true;
  const refreshing = metric && !loading && props.isRefreshing === true;

  return (
    <div
      className={ROOT}
      {...(clickable ? { "data-clickable": "" } : {})}
      {...(isSelected ? { "data-selected": "" } : {})}
      {...(clickable && hovered ? { "data-hovered": "" } : {})}
      {...(clickable && pressed ? { "data-pressed": "" } : {})}
      {...(loading || refreshing ? { "aria-busy": true } : {})}>
      {refreshing && <ReloadBar placement="overlay" label={m.refreshing} />}
      {(heading || menu || corner) && (
        <div className="flex min-w-0 flex-wrap items-start gap-2">
          {icon && heading ? (
            <div className={cx("flex items-center gap-2", BESIDE_CORNER)}>
              <span aria-hidden {...hueStyle(hue)} className={cx("inline-grid size-4 shrink-0 place-items-center [&>svg]:size-4", hue && "socle-hue")}>
                {icon}
              </span>
              {heading}
            </div>
          ) : (
            heading
          )}
          {corner || menu ? (
            <div className="relative z-10 -my-1 ml-auto flex max-w-full shrink-0 items-center gap-1">
              {corner}
              {menu}
            </div>
          ) : null}
        </div>
      )}
      {meta !== undefined && meta !== null && (
        <div data-card-meta="" className="flex min-h-[22px] min-w-0 items-center gap-2 overflow-hidden text-sm whitespace-nowrap text-fg-2 [&>svg]:shrink-0 [&>svg]:text-fg-3">
          {meta}
        </div>
      )}
      {metric ? (
        loading ? (
          // Squelette de la hauteur du chiffre (`--fs-2xl`, interligne serré) : la carte ne change pas de taille (D-426).
          <div role="status" aria-label={m.loading} data-card-value-loading="" className="flex h-[1.25em] items-center text-2xl">
            <Skeleton width="45%" height="0.8em" />
          </div>
        ) : (
          <>
            <div className="text-2xl leading-tight font-semibold text-fg tabular-nums">{props.value}</div>
            {props.delta && <Delta delta={props.delta} />}
            {props.trend && props.trend.length > 1 && <Sparkline values={props.trend} label={props.trendLabel ?? props.label} />}
          </>
        )
      ) : (
        (props.children !== undefined || bottomCorner) &&
        (bottomCorner ? (
          // Coin bas droit (D-541) : le contenu à gauche, les étiquettes en face de sa dernière ligne, ou dessous sans la place (D-652).
          <div className="flex min-w-0 flex-wrap items-end gap-2">
            <div className={BESIDE_CORNER}>{props.children}</div>
            <div className="relative z-10 ml-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-1">{bottomCorner}</div>
          </div>
        ) : (
          <div className="min-w-0">{props.children}</div>
        ))
      )}
      {!clickable && actions && actions.length > 0 && (
        <div className="mt-1 flex justify-end">
          <ActionBar zone="section" actions={actions} {...(name ? { subject: name } : {})} />
        </div>
      )}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Card.displayName = "Card";
