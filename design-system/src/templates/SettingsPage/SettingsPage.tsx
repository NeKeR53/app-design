/*
 * Gabarit des réglages. Spec : SettingsPage.spec.md (D-015, D-200 à D-209, D-451 à D-456, D-463, D-643, D-644, D-825 à D-827).
 * L'app décrit ses rubriques et ses réglages par des données ; le gabarit dessine les contrôles,
 * applique chaque changement tout de suite (D-007) et rétablit la valeur en cas d'échec.
 * Le menu et la barre du haut sont dans SettingsFrame.tsx, la recherche dans settingsSearch.ts.
 */
import { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MemoExoticComponent, type ReactNode, type RefObject } from "react";
import type { CheckTile } from "../../components/CheckTiles/CheckTiles";
import { Accordion } from "../../components/Accordion/Accordion";
import { Badge, type StatusTone } from "../../components/Badge/Badge";
import { Button } from "../../components/Button/Button";
import { Code } from "../../components/Code/Code";
import type { FieldWidth } from "../../components/Field/Field";
import { IconButton } from "../../components/IconButton/IconButton";
import type { Level } from "../../components/LevelScale/LevelScale";
import type { KeyboardLayout } from "../../components/Keyboard/layouts";
import { Select, type SelectOption, type SelectSection } from "../../components/Select/Select";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { useTabPanelProps } from "../../components/Tabs/Tabs";
import { TextInput } from "../../components/TextInput/TextInput";
import { Toggle } from "../../components/Toggle/Toggle";
import { Check, ChevronRight, CircleAlert } from "../../icons";
import { cx } from "../../lib/cx";
import { SettingsZoneContext } from "../../lib/edgeZone";
import { FilterField, useListFilter } from "../../lib/filterField";
import { HintMark } from "../../lib/hintMark";
import type { Hue } from "../../lib/hue";
import { useBlocksArrival } from "../../lib/listMotion";
import { offscreenSection } from "../../lib/offscreen";
import { CenterMessage, RetryButton, norm } from "../../lib/results";
import { ThingRow, type Thing } from "../../lib/thing";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { useMessages, useNotify, useStoredState } from "../../provider/SocleProvider";
import { ChecksRow, ChoiceRow, LevelRow, PlaceRow, SelectsRow, SliderRow } from "./choiceRows";
import { FieldRow, IconTile, Row, errorText, useApplied, useRunAction } from "./parts";
import { KeyboardRow, ShortcutLight, ShortcutRow } from "./shortcutRows";
import { SettingsBar, SettingsNav } from "./SettingsFrame";
import type { FoundSetting } from "./settingsSearch";

/* ---------- Modèle (D-200) ---------- */

interface SettingBase {
  /** Identifiant stable, unique dans la section. */
  id: string;
  /** Ce que règle la ligne ; nom accessible du contrôle. */
  label: string;
  /** Une phrase sous le libellé. */
  description?: string;
  /** Contrôle désactivé (sans effet pour `item` et `info`). */
  isDisabled?: boolean;
}

/** Ce que rend `onChange` : une promesse qui rejette rétablit la valeur précédente (D-204). */
export type Apply<T> = (value: T) => unknown;

export interface SwitchSetting extends SettingBase {
  type: "switch";
  value: boolean;
  onChange: Apply<boolean>;
  /** Icône avant le nom, 16 px. */
  icon?: ReactNode;
  /** À droite du nom, sur la même ligne : ce que l'interrupteur met en marche (l'onde du micro, sa langue) (D-840). */
  aside?: ReactNode;
}

export interface SelectSetting extends SettingBase {
  type: "select";
  value: string | null;
  options: SelectOption[] | SelectSection[];
  onChange: Apply<string>;
  /** Largeur du champ (D-133). Défaut : `md`. */
  width?: Exclude<FieldWidth, "full">;
}

export interface TextSetting extends SettingBase {
  type: "text";
  value: string;
  onChange: Apply<string>;
  /** `email` et `url` vérifient aussi le format. */
  inputType?: "text" | "email" | "url";
  isRequired?: boolean;
  /** Renvoie la phrase qui dit quoi corriger, ou rien (D-132). */
  validate?: (value: string) => string | null | undefined;
  /** Exemple de valeur. */
  placeholder?: string;
  /** Largeur du champ (D-133). Défaut : `md`. */
  width?: Exclude<FieldWidth, "full">;
}

export interface ActionSetting extends SettingBase {
  type: "action";
  /** L'action du bouton (D-110) ; `danger` ou `confirm` : confirmée (D-205). */
  action: Action;
}

export interface SettingTag {
  label: string;
  tone?: StatusTone;
}

export interface ItemSetting extends SettingBase {
  type: "item";
  /** Code court à côté du libellé. */
  code?: string;
  /**
   * Étiquettes d'état, sous la description. Dans une section à `statusColumn`, une seule :
   * à droite, dans la colonne d'état (D-454, D-456).
   */
  tags?: SettingTag[];
  /** Actions de la ligne : une icône, puis « … » (D-114, D-206). */
  actions?: Action[];
  /** Icône de l'élément, dans une tuile à gauche du texte (D-676). */
  icon?: ReactNode;
  /** Teinte de la tuile, en couleur `tinted` (D-466, D-676). Sans elle, la tuile reste neutre. */
  hue?: Hue;
  /** L'élément est un agent : son icône sans tuile (D-880). */
  isAgent?: boolean;
  /** Ce qui le distingue d'un autre du même nom, à sa suite, en plus pâle : « Personnel » (D-846). */
  detail?: string;
  /** Ce qui s'en sert, en petites tuiles après le nom : les modules d'un compte, les agents d'un skill (D-846). */
  usedBy?: Thing[];
  /** Un fait court, à droite, avant les boutons : « Vérifié ce matin » (coche), « Ne répond pas » (alerte), « Équipe » (D-846). */
  status?: { text: string; tone?: "success" | "danger" };
  /** Le mettre en marche ou à l'arrêt, avant son nom. À l'arrêt, la ligne pâlit (D-846). */
  toggle?: { value: boolean; onChange: Apply<boolean> };
  /** Pourquoi il ne marche plus, sous la ligne, au-dessus de `below` (D-846). */
  error?: string;
  /** Sous la ligne : ce qui le répare sur place, `KeyForm` ou un `Button` (D-846). */
  below?: ReactNode;
}

/** État d'une étape d'un parcours (D-677). */
export type SettingStepState = "done" | "current" | "todo" | "optional";

/**
 * Une étape d'un parcours (« Bien démarrer ») : une marque d'état à gauche, le libellé, une phrase et l'action qui
 * mène à l'étape (D-677). Faite : libellé atténué et chevron ; en cours : fond accentué et bouton principal sous le
 * texte ; à faire ou facultative : bouton secondaire à droite.
 */
export interface StepSetting extends SettingBase {
  type: "step";
  state: SettingStepState;
  /** Ce qui mène à l'étape ; son libellé est celui du bouton (ou du chevron d'une étape faite). */
  action?: Action;
}

export interface InfoSetting extends SettingBase {
  type: "info";
  value: string;
  /** Valeur en `Code`. */
  isCode?: boolean;
}

export interface SettingChoiceOption {
  id: string;
  label: string;
  /** Une phrase sous le libellé du choix. */
  description?: string;
  isDisabled?: boolean;
  /** Icône avant le libellé (`segments`, `tiles`, `pictures`). */
  icon?: ReactNode;
  /** Dessin du choix (`tiles`, `pictures`) : `ChoiceDrawing`, `ThemePreview`. */
  visual?: ReactNode;
  /** Bouton de ce choix (`tiles`, `pictures`) : « Modifier Mon atelier ». */
  action?: { label: string; icon: ReactNode; onPress: () => void };
}

/** Des choix visibles, sous le texte de la ligne (D-451, D-829). */
export interface ChoiceSetting extends SettingBase {
  type: "choice";
  value: string | null;
  options: SettingChoiceOption[];
  onChange: Apply<string>;
  /**
   * Forme des choix (D-829). `list` (défaut) : 2 à 5 boutons radio, chacun avec sa phrase. `segments` : 2 à 7 mots
   * courts sur une rangée. `tiles` : des tuiles dessinées. `pictures` : le dessin est la tuile (thèmes).
   */
  display?: "list" | "segments" | "tiles" | "pictures";
  /** Le nom avant les choix, sur la même ligne : une phrase que le choix finit (« Elle s'arrête après [30 s] ») (D-840). */
  labelPlacement?: "top" | "start";
  /** Icône avant le nom (`labelPlacement="start"`). */
  icon?: ReactNode;
  /** Le libellé ne s'écrit pas : les choix se comprennent seuls (« Clair », « Sombre »). Il reste le nom accessible. */
  hideLabel?: boolean;
  /** Tuiles par rangée au plus (`tiles`, `pictures`). */
  columns?: number;
  /** Dernière tuile, en tirets (`tiles`, `pictures`) : « Créer ». */
  create?: { label: string; onPress: () => void };
}

/** Plusieurs choix à la fois, en tuiles à cocher (D-845). */
export interface ChecksSetting extends SettingBase {
  type: "checks";
  /** Les choix cochés. */
  value: string[];
  options: CheckTile[];
  onChange: Apply<string[]>;
}

/** Une échelle de niveaux nommés, du plus bas au plus haut (D-831). */
export interface SettingLevels {
  /** Ce qu'on dose : « Réflexion ». */
  label: string;
  value: string | null;
  levels: Level[];
  onChange: Apply<string>;
  /** Texte à côté de l'échelle. Défaut : « Réflexion élevée ». */
  formatValue?: (level: Level) => string;
}

/** Une valeur approximative, sur une piste (D-835). */
export interface SliderSetting extends SettingBase {
  type: "slider";
  value: number;
  /** Au relâché, et à chaque touche. */
  onChange: Apply<number>;
  /** Pendant le geste : pour montrer l'effet tout de suite (taille du texte). */
  onPreview?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  /** « 100 % », « 3 h ». */
  formatValue?: (value: number) => string;
  /** Aux deux bouts de la piste : « Lente » et « Rapide ». */
  start?: ReactNode;
  end?: ReactNode;
  /** La valeur ne s'écrit pas : les deux bouts suffisent. */
  hideValue?: boolean;
  /** Le libellé ne s'écrit pas : les deux bouts le disent (un petit et un grand « A »). */
  hideLabel?: boolean;
}

export interface LevelSetting extends SettingBase, Omit<SettingLevels, "label"> {
  type: "level";
}

/** Ce qui suit la place d'un travail : son modèle, ce qu'il faut encore faire, ou ce qui se charge. */
export type SettingPlaceDetail =
  | { type: "menu"; menu: SettingSelectPart }
  | { type: "action"; action: Action }
  | { type: "progress"; value: number; max?: number; /** « 0,8 / 1,5 Go ». */ text: string };

/**
 * Un travail et l'endroit où il se fait (D-833) : « Transcrire votre voix », ici ou en ligne, puis avec quoi. Les
 * colonnes s'alignent d'une ligne à l'autre. `below` s'ouvre sous la ligne : `KeyForm`, quand il manque une clé.
 */
export interface PlaceSetting extends SettingBase {
  type: "place";
  icon: ReactNode;
  value: string;
  /** 2 ou 3 places. Une seule : elle s'écrit, sans choix (« Toujours ici »). */
  places: { id: string; label: string; icon: ReactNode }[];
  onChange?: Apply<string>;
  detail?: SettingPlaceDetail;
  below?: ReactNode;
}

export interface SettingMenuOption {
  id: string;
  label: string;
  /** Icône ou logo avant le libellé, aussi montré dans le bouton. */
  icon?: ReactNode;
  /** Précision courte au bout de la ligne : « 1,5 Go ». */
  meta?: string;
  isDisabled?: boolean;
  /** Inactif avec une raison, lue sous le libellé ; reste atteignable aux flèches (D-340). */
  disabledReason?: string;
}

export interface SettingMenuSection {
  title?: string;
  options: SettingMenuOption[];
}

/** Une pastille d'une ligne `selects` et son menu à choix coché (D-452). */
export interface SettingSelectPart {
  /** Identifiant stable, unique dans la ligne. */
  id: string;
  /** Nom du réglage, dans le nom accessible : « <valeur> : <label> ». */
  label: string;
  value: string | null;
  /** Options, ou sections titrées. Sans option ni `onOpen` : la pastille disparaît. */
  options: SettingMenuOption[] | SettingMenuSection[];
  onChange: Apply<string>;
  /**
   * À chaque ouverture du menu (D-852) : lire la liste à ce moment-là, jamais avant. `options` contient déjà la valeur
   * choisie ; le reste s'ajoute à son arrivée. Le menu a toujours son filtre.
   */
  onOpen?: () => void;
  /** La suite de la liste arrive (D-852) : « Chargement… » après les options connues, qui se choisissent déjà. */
  isLoading?: boolean;
  /** Texte de la pastille sans valeur. Défaut : « Choisir… ». */
  placeholder?: string;
  /** Élément d'action en pied du menu, après un trait (« Choisir les modèles affichés… »). */
  footerAction?: { label: string; onPress: () => void };
  /** Précision courte après la valeur, dans le bouton : « comme partout ». */
  meta?: string;
  /** Valeur imposée (D-834) : un cadenas à la place du menu, et qui l'a choisie en info-bulle (« Choisi par Courrier »). */
  lockedReason?: string;
}

/** Une valeur faite d'une ou deux parties (modèle et effort) : des pastilles à cadre côte à côte (D-452). */
export interface SelectsSetting extends SettingBase {
  type: "selects";
  /** Le nom ne s'écrit pas, il reste lu : le menu est un bouton parmi ceux qui l'entourent (« Ranger maintenant ») (D-845). */
  hideLabel?: boolean;
  /** 1 ou 2 parties. */
  selects: SettingSelectPart[];
  /** Échelle après les menus, sur la même rangée : la réflexion du modèle choisi (D-831). */
  scale?: SettingLevels;
}

/** Un raccourci clavier que l'utilisateur change en appuyant sur les touches (D-463). */
export interface ShortcutSetting extends SettingBase {
  type: "shortcut";
  /** « Mod+Shift+D » ; nul : aucun raccourci. */
  value: string | null;
  /** Valeur par défaut : un bouton y revient quand elle diffère. */
  defaultValue?: string | null;
  /** Sans elle, le raccourci est fixe : il se lit, il ne se change pas (D-838). */
  onChange?: Apply<string | null>;
  /** Icône avant le nom, 16 px. */
  icon?: ReactNode;
  /** Nom de l'action qui utilise déjà ce raccourci, ou rien ; il n'est alors pas pris. */
  usedBy?: (shortcut: string) => string | null | undefined;
  /** Raccourci pris par le système, hors de l'app : Alt suffit comme modificateur (« Alt+Space », D-700). */
  isGlobal?: boolean;
  /** La saisie commence ou finit : l'app rend ses raccourcis globaux au système, le temps de lire les touches (D-700). */
  onRecordingChange?: (isRecording: boolean) => void;
}

/** Un clavier dessiné : les touches prises par les raccourcis de la rubrique, et celles de la ligne survolée ou en saisie (D-838). */
export interface KeyboardSetting extends SettingBase {
  type: "keyboard";
  /** Place des lettres. Défaut : celle de la langue de l'app. */
  layout?: KeyboardLayout;
}

/** Une ligne de réglage ; le type choisit le contrôle (D-200). */
export type Setting = SwitchSetting | SelectSetting | TextSetting | ActionSetting | ItemSetting | InfoSetting | ChoiceSetting | SelectsSetting | ShortcutSetting | StepSetting | LevelSetting | PlaceSetting | SliderSetting | KeyboardSetting | ChecksSetting;

export interface SettingsSection {
  id: string;
  title?: string;
  /** Une explication, dans l'info-bulle d'un « ? » après le titre (D-810). La plupart des titres n'en ont pas. */
  hint?: string;
  /** Un fait qui change, sous les lignes : un compte, une panne. Pas une explication : `hint` (D-810). */
  description?: string;
  /** Actions de la section, à droite du titre (D-113, D-206). */
  actions?: Action[];
  settings?: Setting[];
  /** Au-delà de 12 lignes, un champ les filtre sur place : « Trouver un compte » (D-846). */
  filterLabel?: string;
  /** Phrase affichée quand la section n'a aucune ligne (D-206). */
  emptyMessage?: string;
  /** Contenu libre sous les lignes : un composant de Socle (`Table`, `List`). */
  content?: ReactNode;
  /** `row` : les réglages à champ se suivent sur une rangée, s'ils tiennent (deux menus courts). Défaut : l'un sous l'autre. */
  layout?: "stack" | "row";
  /** Lignes de liste sur 2 ou 3 colonnes, sans trait : une suite courte qu'on lit (raccourcis fixes) (D-840). */
  columns?: 2 | 3;
  /** `half` : deux sections qui se suivent sont côte à côte. En étroit, l'une sous l'autre (D-840). */
  width?: "full" | "half";
  /** Onglet de la rubrique qui montre la section (D-825). Sans lui, elle est dans tous. */
  tab?: string;
  /** Squelettes à la place des lignes et du contenu ; le titre et les actions restent (D-453). */
  isLoading?: boolean;
  /**
   * L'étiquette d'état des lignes `item` passe à droite, avant leurs actions, dans une colonne
   * alignée d'une ligne à l'autre, comme la colonne État d'un tableau (D-456). Sous 640 px, elle
   * revient sous la description.
   */
  statusColumn?: boolean;
  /**
   * Section avancée : rangée, avec les autres sections avancées de la rubrique, sous un repli
   * « Avancé » en bas du contenu, replié par défaut (D-643). L'essentiel reste visible.
   */
  advanced?: boolean;
}

/** Un onglet d'une rubrique, dans la barre du haut (D-825). */
export interface SettingsTab {
  id: string;
  label: string;
}

/** Un réglage que la recherche doit trouver, même si sa rubrique n'est pas ouverte (D-826). */
export interface SettingsSearchEntry {
  /** Réglage ou section à entourer : son `id`. */
  id: string;
  /** Ce qui s'affiche dans le menu. */
  label: string;
  /** Mots de plus pour la recherche. */
  keywords?: string[];
  /** Onglet à ouvrir. */
  tab?: string;
  /** Ce que l'app fait en plus : ouvrir la page d'un module, déplier une ligne. */
  onSelect?: () => void;
}

/** Interrupteur de toute la rubrique, à droite de la barre du haut (D-825). */
export interface SettingsMainSwitch {
  /** Ce qu'il coupe ; nom accessible. */
  label: string;
  value: boolean;
  onChange: Apply<boolean>;
  /** État écrit à côté de lui, accordé avec son nom : « Activée », « Coupée ». Défaut : « Activé », « Coupé ». */
  onText?: string;
  offText?: string;
  isDisabled?: boolean;
}

/** Page d'un élément de la rubrique (un module) : son nom prend la place de celui de la rubrique (D-825). */
export interface SettingsSubPage {
  id: string;
  title: string;
  /** Icône de l'élément, dans une tuile. */
  icon?: ReactNode;
  hue?: Hue;
  /** Nom de la flèche de retour : « Tous les modules ». */
  backLabel: string;
  onBack: () => void;
  /** Boutons de la page, à la place de ceux de la rubrique. */
  actions?: Action[];
}

/** Une rubrique du menu. */
export interface SettingsCategory {
  id: string;
  label: string;
  /** Icône de l'app, 16 px (D-011). */
  icon: ReactNode;
  /** Mots de plus pour trouver la rubrique (D-826). */
  keywords?: string[];
  /** Réglages que la recherche trouve en plus de ceux de `sections` (D-826). */
  searchEntries?: SettingsSearchEntry[];
  /** Ce qui attend l'utilisateur dans la rubrique : « 2 à voir », en accent (D-766, D-825). Zéro ne s'affiche pas. */
  count?: number;
  /** Avancée d'un parcours, « 2/5 » à la place de `count` (D-677, D-825). */
  progress?: { done: number; total: number };
  /** Onglets de la rubrique, dans la barre du haut, à partir de deux (D-825). */
  tabs?: SettingsTab[];
  /** Onglet ouvert, si l'app le pilote. Défaut : le premier à chaque ouverture de la rubrique. */
  activeTab?: string;
  /** Aussi appelé quand la recherche ouvre un réglage d'un onglet. */
  onTabChange?: (id: string) => void;
  /** Boutons de la rubrique, dans la barre du haut : trois au plus, l'action principale au bout (D-825). */
  actions?: Action[];
  /** Coupe toute la rubrique ; coupée, son contenu est estompé mais reste réglable (D-825). */
  mainSwitch?: SettingsMainSwitch;
  /** Page d'un élément de la rubrique : `sections` et `content` sont alors les siens (D-825). */
  page?: SettingsSubPage;
  sections: SettingsSection[];
  /** Rubrique large (D-681), pour un tableau à plusieurs colonnes : `--settings-column-wide` au lieu de `--settings-column`. */
  wide?: boolean;
  /**
   * Rubrique pleine (D-644) : un contenu qui prend toute la hauteur, à la place des sections. Pour une liste qu'on
   * cherche et qui ouvre une fiche : `ListPage`, ou un `Workspace`. Il défile seul, avec la marge des autres rubriques
   * (D-671) ; il n'écrit pas de titre (D-824).
   */
  content?: ReactNode;
  /** Squelettes à la place des sections (D-209). */
  isLoading?: boolean;
  /** Message d'erreur à la place des sections (D-209). */
  hasError?: boolean;
  onRetry?: () => void;
}

export interface SettingsGroup {
  id: string;
  title?: string;
  categories: SettingsCategory[];
}

export interface SettingsPageProps {
  groups: SettingsGroup[];
  /** Rubrique courante, si l'app la pilote. Défaut : la dernière ouverte, sinon la première. */
  selectedId?: string;
  onSelectionChange?: (id: string) => void;
  /** Quitte les Réglages : flèche en haut du menu, et Échap (D-825). */
  onBack?: () => void;
  /** Nom de la flèche. Défaut : « Revenir ». */
  backLabel?: string;
  /** Bouton d'une recherche sans résultat : « Demander à l'assistant » reçoit le texte tapé (D-826). */
  searchFallback?: { label: string; icon?: ReactNode; onPress: (text: string) => void };
  /** Lien externe en pied de menu (nouvel onglet). */
  footerLink?: { label: string; href: string };
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/\S+$/;

/* ---------- Lignes (D-203, D-674) ---------- */

/** Largeur de la case d'un champ texte, celle que le champ annonce (D-682, D-133). */
const textControlWidths: Record<Exclude<FieldWidth, "full">, string> = {
  xs: "w-24",
  sm: "w-40",
  md: "w-60",
  lg: "w-90",
};

/** L'interrupteur est à gauche de son nom (D-827). */
function SwitchRow({ setting }: { setting: SwitchSetting }) {
  const [on, apply] = useApplied(setting.value, setting.onChange);
  return (
    <div data-setting={setting.id} className={cx("flex min-w-0", setting.aside !== undefined && "flex-wrap items-center gap-x-7 gap-y-3")}>
      <Toggle isSelected={on} onChange={(v) => void apply(v)} {...(setting.icon ? { icon: setting.icon } : {})} {...(setting.description ? { description: setting.description } : {})} {...(setting.isDisabled ? { isDisabled: true } : {})}>
        {setting.label}
      </Toggle>
      {setting.aside && <div className="flex min-w-60 flex-1 items-center">{setting.aside}</div>}
    </div>
  );
}

function SelectRow({ setting, narrow, untitled }: { setting: SelectSetting; narrow: boolean; untitled: boolean }) {
  const [value, apply] = useApplied<string | null>(setting.value, setting.onChange as Apply<string | null>);
  return (
    <FieldRow setting={setting} untitled={untitled}>
      <Select
        label={setting.label}
        hideLabel
        width={narrow ? "full" : (setting.width ?? "md")}
        options={setting.options}
        value={value}
        onChange={(id) => {
          if (id !== null && id !== value) void apply(id);
        }}
        {...(setting.isDisabled ? { isDisabled: true } : {})}
      />
    </FieldRow>
  );
}

function TextRow({ setting, narrow, untitled }: { setting: TextSetting; narrow: boolean; untitled: boolean }) {
  const m = useMessages();
  const [saved, apply] = useApplied(setting.value, setting.onChange);
  const [draft, setDraft] = useState(saved);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState(saved);
  if (saved !== source) {
    setSource(saved);
    setDraft(saved);
    setError(null);
  }

  const check = (text: string): string | null => {
    if (!text) return setting.isRequired ? m.requiredField : null;
    if (setting.inputType === "email" && !EMAIL.test(text)) return m.invalidEmail;
    if (setting.inputType === "url" && !URL_RE.test(text)) return m.invalidUrl;
    return setting.validate?.(text) ?? null;
  };
  const commit = () => {
    const text = draft.trim();
    if (text === saved) {
      setDraft(saved);
      setError(null);
      return;
    }
    const problem = check(text);
    setError(problem);
    if (!problem) void apply(text);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape" && (draft !== saved || error)) {
      // Premier Échap : rétablit la valeur ; le suivant quitte les Réglages.
      e.stopPropagation();
      e.preventDefault();
      setDraft(saved);
      setError(null);
    }
  };
  return (
    <FieldRow setting={setting} untitled={untitled}>
      {/* Le champ prend la largeur annoncée (D-682). */}
      <div onKeyDown={onKeyDown} className={cx("flex", narrow ? "w-full" : textControlWidths[setting.width ?? "md"])}>
        <TextInput
          label={setting.label}
          hideLabel
          width={narrow ? "full" : (setting.width ?? "md")}
          type={setting.inputType ?? "text"}
          value={draft}
          onChange={(v) => {
            setDraft(v);
            if (error) setError(null);
          }}
          onBlur={commit}
          {...(error ? { error } : {})}
          {...(setting.placeholder ? { placeholder: setting.placeholder } : {})}
          {...(setting.isDisabled ? { isDisabled: true } : {})}
        />
      </div>
    </FieldRow>
  );
}

function ActionRow({ setting, untitled }: { setting: ActionSetting; untitled: boolean }) {
  const { action } = setting;
  const [pending, run] = useRunAction(action);
  if (action.isHidden) return null;
  return (
    <FieldRow setting={setting} untitled={untitled}>
      <Button isPending={pending} isDisabled={Boolean(action.isDisabled || setting.isDisabled)} onPress={() => void run()} {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})} {...(action.icon ? { icon: action.icon } : {})}>
        {action.label}
      </Button>
    </FieldRow>
  );
}

/** L'interrupteur d'un élément, avant son nom (D-846). */
function ItemToggle({ label, toggle, isDisabled }: { label: string; toggle: NonNullable<ItemSetting["toggle"]>; isDisabled: boolean }) {
  const [shown, apply] = useApplied(toggle.value, toggle.onChange);
  return (
    <Toggle hideLabel isSelected={shown} isDisabled={isDisabled} onChange={(on) => void apply(on)}>
      {label}
    </Toggle>
  );
}

/** Le fait court d'un élément : une coche ou une alerte, et son texte (D-846). */
function ItemStatus({ status }: { status: NonNullable<ItemSetting["status"]> }) {
  return (
    <span data-item-status={status.tone ?? "neutral"} role="status" className={cx("inline-flex items-center gap-1.5 text-sm font-normal tabular-nums", status.tone === "danger" ? "text-danger" : "text-fg-2")}>
      {status.tone === "success" && <Check size={15} strokeWidth={2.3} className="shrink-0 text-success" />}
      {status.tone === "danger" && <CircleAlert size={15} className="shrink-0" />}
      {status.text}
    </span>
  );
}

function ItemRow({ setting, narrow, statusColumn = false }: { setting: ItemSetting; narrow: boolean; statusColumn?: boolean }) {
  const m = useMessages();
  const notify = useNotify();
  const tagCount = setting.tags?.length ?? 0;
  useEffect(() => {
    if (statusColumn && tagCount > 1) console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${tagCount} étiquettes ; la colonne d'état en montre une, la plus grave, en premier (D-454, D-456).`);
  }, [statusColumn, tagCount, setting.label]);
  const first = setting.tags?.[0];
  // Colonne d'état (D-456) : une étiquette, à droite, avant les actions.
  const inColumn = statusColumn && !narrow;
  // L'action principale d'un élément est un bouton à texte, visible, avant ses icônes (D-679, assouplit D-114).
  const main = setting.actions?.find((a) => a.primary && !a.danger && !a.isHidden);
  const rest = setting.actions?.filter((a) => a !== main) ?? [];
  const [pending, run] = useRunAction(main);
  const bar = rest.some((a) => !a.isHidden) ? (
    <ActionBar
      actions={rest}
      zone="row"
      subject={setting.label}
      onError={(_a, error) => {
        const description = errorText(error);
        notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
      }}
    />
  ) : null;
  const { toggle, status, usedBy, detail, error, below } = setting;
  const faded = toggle && !toggle.value && "opacity-50";
  const tile = setting.icon && <IconTile icon={setting.icon} hue={setting.hue} isAgent={setting.isAgent} size="md" />;
  const buttons = main ? (
    <div className="flex items-center gap-1">
      <Button isPending={pending} isDisabled={Boolean(main.isDisabled || setting.isDisabled)} onPress={() => void run()} {...(main.disabledReason ? { disabledReason: main.disabledReason } : {})} {...(main.icon ? { icon: main.icon } : {})}>
        {main.label}
      </Button>
      {bar}
    </div>
  ) : (
    bar
  );
  return (
    <Row
      setting={setting}
      narrow={narrow}
      {...(tile || toggle
        ? {
            lead: (
              <>
                {toggle && <ItemToggle label={setting.label} toggle={toggle} isDisabled={setting.isDisabled ?? false} />}
                {tile}
              </>
            ),
          }
        : {})}
      {...(error || below
        ? {
            under: (
              // Aligné sur le nom, après la tuile.
              <div className={cx("flex min-w-0 flex-col items-start gap-2 pb-4", Boolean(tile) && !narrow && "pl-[calc(var(--tile-md)+12px)]")}>
                {error && (
                  <span role="alert" className="inline-flex items-center gap-1.5 text-md text-danger">
                    <CircleAlert size={15} className="shrink-0" />
                    {error}
                  </span>
                )}
                {below}
              </div>
            ),
          }
        : {})}
      {...(inColumn ? { status: first ? <Badge tone={first.tone ?? "neutral"}>{first.label}</Badge> : null } : {})}
      title={
        <>
          {/* Avec un interrupteur, les noms gardent une largeur : ce qui les suit s'aligne d'une ligne à l'autre. */}
          <span className={cx(faded, toggle && usedBy && !narrow && "min-w-52")}>{setting.label}</span>
          {setting.code && <Code>{setting.code}</Code>}
          {detail && <span className={cx("ml-1.5 text-sm font-normal text-fg-2", faded)}>{detail}</span>}
          {usedBy && usedBy.length > 0 && (
            <span className={cx("ml-1.5 inline-flex", faded)}>
              <ThingRow things={usedBy} size={20} describe={m.usedBy} />
            </span>
          )}
        </>
      }
      below={
        narrow && status ? (
          <ItemStatus status={status} />
        ) : !inColumn && setting.tags?.length ? (
          <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
            {setting.tags.map((t) => (
              <Badge key={t.label} tone={t.tone ?? "neutral"}>
                {t.label}
              </Badge>
            ))}
          </div>
        ) : undefined
      }
      control={
        status && !narrow ? (
          <div className="flex items-center gap-2.5">
            <span className={cx("inline-flex", faded)}>
              <ItemStatus status={status} />
            </span>
            {buttons}
          </div>
        ) : (
          buttons
        )
      }
    />
  );
}

function InfoRow({ setting, narrow }: { setting: InfoSetting; narrow: boolean }) {
  return <Row setting={setting} narrow={narrow} control={setting.isCode ? <Code>{setting.value}</Code> : <span className="text-fg-2">{setting.value}</span>} />;
}

/** Marque d'état d'une étape (D-677) : coche pleine, anneau à point, cercle vide, cercle en tirets. */
function StepMark({ state }: { state: SettingStepState }) {
  if (state === "done")
    return (
      <span aria-hidden className="inline-grid size-5.5 shrink-0 place-items-center rounded-full bg-success text-tile-fg">
        <Check size={14} strokeWidth={2.5} />
      </span>
    );
  return (
    <span
      aria-hidden
      className={cx(
        "inline-grid size-5.5 shrink-0 place-items-center rounded-full border-[1.5px]",
        state === "current" ? "border-accent" : "border-fg-3",
        state === "optional" && "border-dashed",
      )}
    >
      {state === "current" && <span className="size-2.5 rounded-full bg-accent" />}
    </span>
  );
}

function StepRow({ setting }: { setting: StepSetting }) {
  const m = useMessages();
  const { state, action } = setting;
  const [pending, run] = useRunAction(action);
  const said = { done: m.settingsStepDone, current: m.settingsStepCurrent, todo: m.settingsStepTodo, optional: m.settingsStepOptional }[state];
  const shown = action && !action.isHidden ? action : undefined;
  const disabled = Boolean(shown?.isDisabled || setting.isDisabled);
  const current = state === "current";
  return (
    <div
      data-setting={setting.id}
      data-step={state}
      className={cx(
        "relative flex gap-x-3 gap-y-2",
        current ? "items-start py-3.5" : "min-h-(--row2-h) items-center py-(--setting-py)",
      )}
    >
      <span className="flex shrink-0 justify-center">
        <StepMark state={state} />
      </span>
      <div className="min-w-0 flex-1">
        <div className={cx("[overflow-wrap:anywhere]", current ? "text-lg font-semibold text-fg" : state === "done" ? "text-md text-fg-2" : "text-md text-fg")}>
          <span className="sr-only">{said} : </span>
          {setting.label}
        </div>
        {state !== "done" && setting.description && <div className={cx("max-w-[72ch]", current ? "mt-0.5 text-md text-fg-2" : "text-sm text-fg-2")}>{setting.description}</div>}
        {current && shown && (
          <div className="mt-2.5">
            <Button variant="primary" isPending={pending} isDisabled={disabled} onPress={() => void run()} {...(shown.icon ? { icon: shown.icon } : {})}>
              {shown.label}
            </Button>
          </div>
        )}
      </div>
      {state === "done" && shown && <IconButton icon={<ChevronRight />} label={shown.label} isDisabled={disabled} onPress={() => void run()} />}
      {(state === "todo" || state === "optional") && shown && (
        <Button isPending={pending} isDisabled={disabled} onPress={() => void run()} {...(shown.icon ? { icon: shown.icon } : {})}>
          {shown.label}
        </Button>
      )}
    </div>
  );
}

/** Une ligne de liste (trait), un interrupteur, un champ ou un bouton seul : chaque sorte a son écart (D-827). */
type LineKind = "list" | "switch" | "button" | "field";

/** Un bouton dont le nom est celui de la ligne s'écrit une seule fois ; plusieurs se suivent sur une rangée. */
const isBareAction = (s: Setting) => s.type === "action" && !s.description && norm(s.label) === norm(s.action.label);

function kindOf(setting: Setting): LineKind {
  if (setting.type === "switch") return "switch";
  if (setting.type === "item" || setting.type === "info" || setting.type === "shortcut" || setting.type === "step" || setting.type === "place") return "list";
  return isBareAction(setting) || (setting.type === "selects" && setting.hideLabel && !setting.scale) ? "button" : "field";
}

/** Les lignes qui se suivent et sont de la même sorte. */
function runsOf(settings: readonly Setting[]): { kind: LineKind; items: Setting[] }[] {
  const runs: { kind: LineKind; items: Setting[] }[] = [];
  for (const setting of settings) {
    const kind = kindOf(setting);
    const last = runs.at(-1);
    if (last?.kind === kind) last.items.push(setting);
    else runs.push({ kind, items: [setting] });
  }
  return runs;
}

const runClass: Record<LineKind, string> = {
  list: "flex flex-col [&>*+*]:border-t [&>*+*]:border-line",
  switch: "flex flex-col gap-2.5",
  button: "flex flex-wrap items-center gap-2",
  field: "flex flex-col gap-6",
};

/** Rangée ou colonnes demandées par la section (D-833, D-840). */
function layoutClass({ layout, columns }: SettingsSection, kind: LineKind, narrow: boolean): string | undefined {
  if (kind === "field" && layout === "row") return "flex flex-wrap gap-x-14 gap-y-6";
  if (kind === "list" && columns && !narrow) return cx("grid gap-x-9 gap-y-1", columns === 2 ? "grid-cols-2" : "grid-cols-3");
  return undefined;
}

/** Le clavier dessiné est illisible en étroit : sa section ne laisse pas de vide. */
const isKeyboardOnly = (section: SettingsSection) => !section.content && section.settings?.length === 1 && section.settings[0]?.type === "keyboard";

/** Les demi-sections qui se suivent vont par deux. */
function pairsOf(sections: readonly SettingsSection[]): SettingsSection[][] {
  const groups: SettingsSection[][] = [];
  for (const section of sections) {
    const last = groups.at(-1);
    if (section.width === "half" && last?.length === 1 && last[0]?.width === "half") last.push(section);
    else groups.push([section]);
  }
  return groups;
}

function SettingLine({ setting, narrow, statusColumn, said }: { setting: Setting; narrow: boolean; statusColumn?: boolean; said: readonly string[] }) {
  // Le nom de la section ou de la rubrique, repris par sa ligne, s'écrit une seule fois (D-810).
  const untitled = said.includes(norm(setting.label)) || isBareAction(setting);
  switch (setting.type) {
    case "switch":
      return <SwitchRow setting={setting} />;
    case "select":
      return <SelectRow setting={setting} narrow={narrow} untitled={untitled} />;
    case "text":
      return <TextRow setting={setting} narrow={narrow} untitled={untitled} />;
    case "action":
      return <ActionRow setting={setting} untitled={untitled} />;
    case "item":
      return <ItemRow setting={setting} narrow={narrow} statusColumn={statusColumn ?? false} />;
    case "info":
      return <InfoRow setting={setting} narrow={narrow} />;
    case "choice":
      return <ChoiceRow setting={setting} untitled={untitled} />;
    case "checks":
      return <ChecksRow setting={setting} untitled={untitled} />;
    case "selects":
      return <SelectsRow setting={setting} untitled={untitled} />;
    case "shortcut":
      return <ShortcutRow setting={setting} narrow={narrow} />;
    case "step":
      return <StepRow setting={setting} />;
    case "level":
      return <LevelRow setting={setting} untitled={untitled} />;
    case "slider":
      return <SliderRow setting={setting} untitled={untitled} />;
    case "keyboard":
      return narrow ? null : <KeyboardRow setting={setting} />;
    case "place":
      return <PlaceRow setting={setting} narrow={narrow} />;
  }
}

/* ---------- Contenu (D-207, D-209, D-827) ---------- */

/** Ligne de squelette : un nom, sa phrase (D-209, D-453). */
function SkeletonLines({ widths }: { widths: number[] }) {
  const m = useMessages();
  return (
    <SkeletonGroup label={m.loadingSettings}>
      <div className="flex flex-col gap-6">
        {widths.map((w, i) => (
          <div key={i} className="flex flex-col gap-2.5">
            <Skeleton width={`${w}%`} />
            <Skeleton width={`${w - 20}%`} height={8} />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}

/** Ce que le filtre d'une section lit d'une ligne : son nom, et ce qui la distingue. */
const filterText = (s: Setting) => (s.type === "item" ? [s.label, s.detail, s.code].filter(Boolean).join(" ") : s.label);

function Section({ section, narrow, name }: { section: SettingsSection; narrow: boolean; name: string }) {
  const m = useMessages();
  const notify = useNotify();
  const all = section.settings ?? [];
  const filter = useListFilter(all, section.filterLabel, filterText);
  const settings = filter.shown;
  // Le nom de la rubrique est déjà dans la barre : la section qui le reprend ne l'écrit pas (D-810).
  const shownTitle = section.title === name ? undefined : section.title;
  const said = [norm(name), ...(section.title ? [norm(section.title)] : [])];
  const hasHead = Boolean(shownTitle || section.actions?.length);
  const isEmpty = all.length === 0 && section.emptyMessage && !section.content;
  return (
    <section data-section={section.id} aria-label={section.title} className={cx("flex min-w-0 flex-col gap-3.5", offscreenSection)}>
      {hasHead && (
        <div className="flex min-h-(--btn-h-sm) items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-x-1">
            {shownTitle && <h2 className="m-0 text-md font-heading [overflow-wrap:anywhere]">{shownTitle}</h2>}
            {shownTitle && section.hint && <HintMark text={section.hint} />}
          </div>
          {section.actions?.length ? (
            <ActionBar
              actions={section.actions}
              zone="section"
              {...(section.title ? { subject: section.title } : {})}
              onError={(_a, error) => {
                const description = errorText(error);
                notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
              }}
            />
          ) : null}
        </div>
      )}
      {section.isLoading ? (
        <SkeletonLines widths={[45, 60, 50]} />
      ) : (
        <>
          {filter.field && <FilterField {...filter.field} />}
          {filter.isEmpty && (
            <p role="status" className="m-0 text-md text-fg-2">
              {m.noResults}
            </p>
          )}
          {runsOf(settings).map((run, i, runs) => {
            // Colonne d'état (D-456) : les lignes partagent les colonnes texte, état, actions.
            const inColumns = run.kind === "list" && section.statusColumn && !narrow;
            return (
              // Une ligne ajoutée en tête ne remonte pas les autres : la clé est le rang du groupe parmi ceux de son genre (D-856).
              <div key={`${run.kind}${runs.slice(0, i).filter((before) => before.kind === run.kind).length}`} className={inColumns ? "grid grid-cols-[minmax(0,1fr)_max-content_max-content] gap-x-4 [&>*+*]:border-t [&>*+*]:border-line" : (layoutClass(section, run.kind, narrow) ?? runClass[run.kind])}>
                {run.items.map((s) =>
                  inColumns && s.type !== "item" ? (
                    <div key={s.id} className="col-span-full min-w-0">
                      <SettingLine setting={s} narrow={narrow} said={said} />
                    </div>
                  ) : (
                    <SettingLine key={s.id} setting={s} narrow={narrow} said={said} statusColumn={section.statusColumn ?? false} />
                  ),
                )}
              </div>
            );
          })}
          {isEmpty && <p className="m-0 text-md text-fg-2">{section.emptyMessage}</p>}
          {section.content && <div className="min-w-0">{section.content}</div>}
        </>
      )}
      {/* La phrase reste pendant le chargement : la page ne bouge pas à l'arrivée des lignes (D-453). */}
      {section.description && <p className="m-0 max-w-[72ch] text-sm text-fg-2">{section.description}</p>}
    </section>
  );
}

/** Repli « Avancé » (D-643) : en bas, replié par défaut, mémorisé par rubrique ; la recherche l'ouvre si elle y mène. */
function Advanced({ category, sections, narrow, name, isSought }: { category: SettingsCategory; sections: SettingsSection[]; narrow: boolean; name: string; isSought: boolean }) {
  const m = useMessages();
  return (
    <Accordion key={String(isSought)} title={m.settingsAdvanced} {...(isSought ? { defaultExpanded: true } : { id: `settings-advanced:${category.id}` })}>
      <div className="flex flex-col gap-10 pt-3">
        {sections.map((s) => (
          <Section key={s.id} section={s} narrow={narrow} name={name} />
        ))}
      </div>
    </Accordion>
  );
}

/** Largeur du gabarit : la requête de conteneur de D-208. */
function useNarrow(ref: React.RefObject<HTMLElement | null>, limit = 640) {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      setNarrow(w > 0 && w < limit);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, limit]);
  return narrow;
}

const FOUND_MS = 1900;
/** Attente d'un réglage que l'app charge encore. */
const FOUND_WAIT = 5000;

/** Amène au centre le réglage trouvé et l'entoure (D-826). Il peut arriver après le clic : sa rubrique charge encore. */
function useFoundSetting(root: RefObject<HTMLElement | null>, sought: FoundSetting | null) {
  useEffect(() => {
    const box = root.current;
    if (!box || !sought) return;
    const id = CSS.escape(sought.id);
    const place = sought.section === undefined ? "" : `[data-section="${CSS.escape(sought.section)}"]`;
    const query = `${place} [data-setting="${id}"], [data-section="${id}"]`;
    let marked: HTMLElement | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      marked = box.querySelector<HTMLElement>(query);
      if (!marked) return false;
      marked.scrollIntoView({ block: "center" });
      marked.dataset.found = "";
      clearTimeout(timer);
      timer = setTimeout(() => marked?.removeAttribute("data-found"), FOUND_MS);
      return true;
    };
    let late: MutationObserver | undefined;
    if (!show()) {
      late = new MutationObserver(() => show() && late?.disconnect());
      late.observe(box, { childList: true, subtree: true });
      timer = setTimeout(() => late?.disconnect(), FOUND_WAIT);
    }
    return () => {
      late?.disconnect();
      clearTimeout(timer);
      marked?.removeAttribute("data-found");
    };
  }, [root, sought]);
}

/** Contenu d'une vue : remonté à chaque rubrique, onglet ou page d'élément ; ses blocs se posent l'un après l'autre. */
function View({ category, sections, name, narrow, sought }: { category: SettingsCategory; sections: SettingsSection[]; name: string; narrow: boolean; sought: FoundSetting | null }) {
  const m = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  const isWaiting = Boolean(category.hasError || category.isLoading);
  useBlocksArrival(ref, String(isWaiting), sought !== null);
  const isOff = category.mainSwitch?.value === false && !category.page;
  const advanced = sections.filter((s) => s.advanced);
  return (
    <div
      ref={ref}
      className={cx(
        "mx-auto grid w-full grid-cols-2 content-start gap-x-12 gap-y-10",
        category.wide ? "max-w-(--settings-column-wide)" : "max-w-(--settings-column)",
        narrow ? "px-4 pt-5 pb-10" : "px-(--settings-pad) pt-10 pb-18",
        isOff && "[&>*]:opacity-45 [&>*]:transition-opacity [&>*]:focus-within:opacity-100 [&>*]:hover:opacity-100",
      )}
    >
      {category.hasError ? (
        <div className="col-span-2 py-12">
          <CenterMessage alert title={m.settingsLoadError} text={m.settingsLoadErrorText} action={<RetryButton onRetry={category.onRetry} />} />
        </div>
      ) : category.isLoading ? (
        <div className="col-span-2">
          <SkeletonLines widths={[40, 70, 55, 65]} />
        </div>
      ) : (
        <>
          {/* Toutes les sections sont sœurs : une qui arrive ou se met en paire ne remonte pas les autres (D-856). */}
          {pairsOf(sections.filter((s) => !s.advanced && !(narrow && isKeyboardOnly(s)))).flatMap((group) =>
            group.map((s) => (
              <div key={s.id} className={group.length === 2 && !narrow ? undefined : "col-span-2"}>
                <Section section={s} narrow={narrow} name={name} />
              </div>
            )),
          )}
          {advanced.length > 0 && (
            <div className="col-span-2">
              <Advanced category={category} sections={advanced} narrow={narrow} name={name} isSought={sought !== null && advanced.some((s) => s.id === (sought.section ?? sought.id) || s.settings?.some((r) => r.id === sought.id))} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

const NO_TABS: SettingsTab[] = [];

/** Une fonction qui ne change pas, et qui appelle toujours la dernière reçue (D-841). */
function useStable<Args extends unknown[]>(run: (...args: Args) => void): (...args: Args) => void {
  const latest = useRef(run);
  useLayoutEffect(() => {
    latest.current = run;
  });
  return useCallback((...args: Args) => latest.current(...args), []);
}

interface PanelProps {
  tabs: string | undefined;
  titleId: string;
  panelRef: RefObject<HTMLElement | null>;
  isFull: boolean;
  children: ReactNode;
}

/** Zone du contenu : elle seule suit l'arrivée de l'onglet ; ce qu'elle contient n'est pas redessiné (D-841). */
function PanelView({ tabs, titleId, panelRef, isFull, children }: PanelProps) {
  return (
    <section
      ref={panelRef}
      aria-labelledby={titleId}
      {...useTabPanelProps(tabs)}
      className={cx("min-h-0 min-w-0 flex-1 outline-none [scrollbar-gutter:stable]", isFull ? "flex flex-col overflow-hidden" : "socle-focus-scroll overflow-auto")}
    >
      {children}
    </section>
  );
}

const Panel: MemoExoticComponent<(props: PanelProps) => ReactNode> = memo(PanelView);
Panel.displayName = "SettingsPage.Panel";

/** Gabarit des Réglages : toute la fenêtre, menu à gauche, nom et boutons de la rubrique dans la barre du haut (D-825). */
export function SettingsPage({ groups, selectedId, onSelectionChange, onBack, backLabel, searchFallback, footerLink }: SettingsPageProps) {
  const titleId = useId();
  const tabsId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const narrow = useNarrow(rootRef);
  const [stored, setStored] = useStoredState<string | null>("settings:category", null);
  const [view, setView] = useState<"nav" | "content">("nav");
  const [ownTab, setOwnTab] = useState<string | undefined>();
  const [isSearching, setSearching] = useState(false);
  const [sought, setSought] = useState<FoundSetting | null>(null);

  const all = groups.flatMap((g) => g.categories);
  const pick = (id: string | null | undefined) => (id ? all.find((c) => c.id === id) : undefined);
  const current = pick(selectedId) ?? pick(stored) ?? all[0];
  const page = current?.page;
  const name = page?.title ?? current?.label ?? "";

  const tabs = !page && current?.tabs && current.tabs.length > 1 ? current.tabs : NO_TABS;
  const asked = current?.activeTab ?? ownTab;
  const tab = tabs.find((t) => t.id === asked)?.id ?? tabs[0]?.id;
  const sections = current?.sections.filter((s) => page || !s.tab || s.tab === tab) ?? [];
  const viewKey = [current?.id, page?.id, tab].join("/");

  // L'app qui pilote l'onglet (`activeTab`) le garde seule : le retenir ici redessinerait la page une fois de trop (D-841).
  // Reposer la même valeur ferait aussi rappeler la page pour rien.
  const keepTab = (category: SettingsCategory, id: string | undefined) => {
    const next = category.activeTab === undefined ? id : undefined;
    if (next !== ownTab) setOwnTab(next);
  };
  const openTab = useStable((id: string) => {
    if (sought) setSought(null);
    if (current) keepTab(current, id);
    current?.onTabChange?.(id);
  });
  const open = useStable((categoryId: string, entry?: FoundSetting) => {
    const category = pick(categoryId);
    if (!category) return;
    setView("content");
    setSought(entry ? { ...entry } : null);
    if (category.id !== current?.id) {
      if (selectedId === undefined) setStored(category.id);
      keepTab(category, entry?.tab);
      onSelectionChange?.(category.id);
    } else {
      // Sa propre entrée ramène de la page d'un élément à la rubrique.
      if (page && !entry?.onSelect) page.onBack();
      if (entry?.tab) keepTab(category, entry.tab);
    }
    if (entry?.tab) category.onTabChange?.(entry.tab);
    entry?.onSelect?.();
  });
  const goBack = useStable(() => onBack?.());
  const showMenu = useStable(() => setView("nav"));

  // Changer de vue remonte le contenu en haut (D-207).
  useLayoutEffect(() => {
    contentRef.current?.scrollTo?.({ top: 0 });
  }, [viewKey]);
  useFoundSetting(contentRef, sought);

  // Échap quitte les Réglages, sauf depuis un menu ou une fenêtre ouverts par-dessus, hors de cet élément.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape" || e.defaultPrevented || !onBack || !(e.target instanceof Node) || !e.currentTarget.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    onBack();
  };

  const showNav = !narrow || view === "nav";
  const showContent = !narrow || view === "content";
  return (
    <div
      ref={rootRef}
      data-socle-immediate=""
      onKeyDown={onKeyDown}
      className={cx("socle-box flex h-full min-h-0 w-full bg-surface font-sans text-md text-fg", !narrow && "grid grid-cols-[var(--settings-nav-w)_minmax(0,1fr)]")}
    >
      {showNav && (
        <SettingsNav
          groups={groups}
          currentId={current?.id}
          narrow={narrow}
          onOpen={open}
          isSearching={isSearching}
          onSearching={setSearching}
          {...(onBack ? { onBack: goBack } : {})}
          {...(backLabel ? { backLabel } : {})}
          {...(searchFallback ? { searchFallback } : {})}
          {...(footerLink ? { footerLink } : {})}
        />
      )}
      {showContent && current && (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <SettingsBar category={current} titleId={titleId} tabs={tabs} tab={tab} tabsId={tabsId} onTab={openTab} narrow={narrow} onMenu={showMenu} />
          {current.content !== undefined ? (
            // Rubrique pleine (D-644) : le contenu prend la hauteur et défile seul, dans la colonne des autres rubriques.
            <Panel panelRef={contentRef} titleId={titleId} tabs={tab === undefined ? undefined : tabsId} isFull>
              <div
                className={cx(
                  "mx-auto flex min-h-0 w-full min-w-0 flex-1 flex-col pt-5",
                  current.wide ? "max-w-(--settings-column-wide)" : "max-w-(--settings-column)",
                  narrow ? "[--settings-zone-pad:16px]" : "[--settings-zone-pad:var(--settings-pad)]",
                )}
              >
                <SettingsZoneContext.Provider value={true}>{current.content}</SettingsZoneContext.Provider>
              </div>
            </Panel>
          ) : (
            <Panel panelRef={contentRef} titleId={titleId} tabs={tab === undefined ? undefined : tabsId} isFull={false}>
              <ShortcutLight sections={sections}>
                <View key={viewKey} category={current} sections={sections} name={name} narrow={narrow} sought={sought} />
              </ShortcutLight>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
SettingsPage.displayName = "SettingsPage";
