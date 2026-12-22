/*
 * Gabarit des réglages. Spec : SettingsPage.spec.md (D-015, D-200 à D-209, D-451 à D-453, D-463, D-673 à D-678).
 * L'app décrit ses rubriques et ses réglages par des données ; le gabarit dessine les contrôles,
 * applique chaque changement tout de suite (D-007) et rétablit la valeur en cas d'échec.
 */
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Accordion } from "../../components/Accordion/Accordion";
import { Button } from "../../components/Button/Button";
import { Code } from "../../components/Code/Code";
import { DropdownMenu, MenuFooterItem, PinnedMenu } from "../../components/DropdownMenu/DropdownMenu";
import type { FieldWidth } from "../../components/Field/Field";
import { IconButton } from "../../components/IconButton/IconButton";
import { RadioButtonGroup } from "../../components/RadioButtonGroup/RadioButtonGroup";
import { SearchInput, type SearchCriteria } from "../../components/SearchInput/SearchInput";
import { Select, type SelectOption, type SelectSection } from "../../components/Select/Select";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { Badge, type StatusTone } from "../../components/Badge/Badge";
import { Toggle } from "../../components/Toggle/Toggle";
import { TextInput } from "../../components/TextInput/TextInput";
import { Check, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, CircleInfo, ExternalArrow, RotateCcw } from "../../icons";
import { HintMark } from "../../lib/hintMark";
import { hueStyle, type Hue } from "../../lib/hue";
import { useConfirmFn } from "../../lib/confirm";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { CenterMessage, RetryButton, norm } from "../../lib/results";
import { ActionBar, confirmRequest, type Action } from "../../patterns/ActionBar/ActionBar";
import { formatShortcut, isUsableShortcut, shortcutFromEvent } from "../../lib/shortcut";
import { useMessages, useNotify, useSocle, useStoredState } from "../../provider/SocleProvider";
import { offscreenSection } from "../../lib/offscreen";
import { SettingsZoneContext } from "../../lib/edgeZone";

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
type Apply<T> = (value: T) => unknown;

export interface SwitchSetting extends SettingBase {
  type: "switch";
  value: boolean;
  onChange: Apply<boolean>;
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
}

/** 2 à 5 choix visibles, chacun avec sa phrase, sous le texte de la ligne (D-451). */
export interface ChoiceSetting extends SettingBase {
  type: "choice";
  value: string | null;
  options: SettingChoiceOption[];
  onChange: Apply<string>;
}

export interface SettingMenuOption {
  id: string;
  label: string;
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
  /** Options, ou sections titrées. Sans option : la pastille disparaît. */
  options: SettingMenuOption[] | SettingMenuSection[];
  onChange: Apply<string>;
  /** Texte de la pastille sans valeur. Défaut : « Choisir… ». */
  placeholder?: string;
  /** Élément d'action en pied du menu, après un trait (« Choisir les modèles affichés… »). */
  footerAction?: { label: string; onPress: () => void };
}

/** Une valeur faite d'une ou deux parties (modèle et effort) : des pastilles à cadre côte à côte (D-452). */
export interface SelectsSetting extends SettingBase {
  type: "selects";
  /** 1 ou 2 parties. */
  selects: SettingSelectPart[];
}

/** Un raccourci clavier que l'utilisateur change en appuyant sur les touches (D-463). */
export interface ShortcutSetting extends SettingBase {
  type: "shortcut";
  /** « Mod+Shift+D » ; nul : aucun raccourci. */
  value: string | null;
  /** Valeur par défaut : un bouton y revient quand elle diffère. */
  defaultValue?: string | null;
  onChange: Apply<string | null>;
  /** Nom de l'action qui utilise déjà ce raccourci, ou rien ; il n'est alors pas pris. */
  usedBy?: (shortcut: string) => string | null | undefined;
  /** Raccourci pris par le système, hors de l'app : Alt suffit comme modificateur (« Alt+Space », D-700). */
  isGlobal?: boolean;
  /** La saisie commence ou finit : l'app rend ses raccourcis globaux au système, le temps de lire les touches (D-700). */
  onRecordingChange?: (isRecording: boolean) => void;
}

/** Une ligne de réglage ; le type choisit le contrôle (D-200). */
export type Setting = SwitchSetting | SelectSetting | TextSetting | ActionSetting | ItemSetting | InfoSetting | ChoiceSetting | SelectsSetting | ShortcutSetting | StepSetting;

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
  /** Phrase affichée quand la section n'a aucune ligne (D-206). */
  emptyMessage?: string;
  /** Contenu libre sous les lignes : un composant de Socle (`Table`, `List`). */
  content?: ReactNode;
  /**
   * @deprecated Sans effet depuis 3.10.0 (D-671) : dans les Réglages, un tableau ou une liste garde la marge de la
   * rubrique, comme le reste. Retiré à la prochaine version majeure.
   */
  joined?: boolean;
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

/** Une rubrique de la navigation. */
export interface SettingsCategory {
  id: string;
  label: string;
  /** Icône de l'app, 16 px (D-011). */
  icon: ReactNode;
  /** Mots de plus pour la recherche (D-202). */
  keywords?: string[];
  /** Compteur gris de l'entrée du menu, « 99+ » au-delà de 99, comme dans `Sidebar` (D-044). Jamais dans l'en-tête (D-680). */
  count?: number;
  /** Teinte de la tuile de l'en-tête, en couleur `tinted` (D-675, D-676). La navigation ne change pas. */
  hue?: Hue;
  /** Une phrase sous le titre de l'en-tête : ce que la rubrique règle (D-675). */
  intro?: string;
  /** État de la rubrique sous l'intro : ce qui marche ou ce qui manque, en une phrase (D-675). */
  status?: SettingsCategoryStatus;
  /** Progression d'un parcours d'étapes, à la place de `status` (D-677). */
  progress?: { done: number; total: number };
  sections: SettingsSection[];
  /**
   * Rubrique large (D-681) : la colonne des îlots s'élargit à `--settings-column-wide` au lieu de `--settings-column`.
   * Pour une rubrique dont une section porte un `Table` de plusieurs colonnes : le tableau tient sans défilement
   * horizontal. L'en-tête reste centré, les lignes de réglage restent en îlots.
   */
  wide?: boolean;
  /**
   * Rubrique pleine (D-644) : un contenu qui prend toute la zone de la rubrique, à la place des sections. Pour une
   * liste qu'on cherche et qui ouvre une fiche : `ListPage`, ou un `Workspace` avec la liste au centre et un `Drawer`
   * à droite. Il porte son propre titre (l'en-tête de `ListPage`) et défile seul. Il a la marge des autres rubriques,
   * et son titre tombe à la même hauteur (D-671).
   */
  content?: ReactNode;
  /** Squelettes à la place des sections (D-209). */
  isLoading?: boolean;
  /** Message d'erreur à la place des sections (D-209). */
  hasError?: boolean;
  onRetry?: () => void;
}

/** État d'une rubrique, dans son en-tête (D-675). */
export interface SettingsCategoryStatus {
  label: string;
  /** `success` : tout marche ; `warning` : un geste attend ; `danger` : en panne. Défaut : `neutral`. */
  tone?: StatusTone;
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
  /** Lien externe en pied de navigation (nouvel onglet). */
  footerLink?: { label: string; href: string };
}

/* ---------- Règles pures ---------- */

/** Une rubrique reste si son libellé, ses mots-clés, un titre de section ou un libellé de réglage contient le texte (D-202). */
export function matchesCategory(category: SettingsCategory, text: string): boolean {
  const q = norm(text.trim());
  if (!q) return true;
  const words = [
    category.label,
    ...(category.keywords ?? []),
    ...category.sections.flatMap((s) => [s.title ?? "", ...(s.settings ?? []).map((r) => r.label)]),
  ];
  return words.some((w) => norm(w).includes(q));
}

/** Les groupes filtrés ; un groupe vide disparaît (D-202). */
export function filterGroups(groups: SettingsGroup[], text: string): SettingsGroup[] {
  return groups
    .map((g) => ({ ...g, categories: g.categories.filter((c) => matchesCategory(c, text)) }))
    .filter((g) => g.categories.length > 0);
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/\S+$/;

function errorText(error: unknown): string | undefined {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return undefined;
}

/* ---------- Application immédiate (D-204) ---------- */

/** Valeur affichée : suit la valeur de l'app, change tout de suite, revient si l'enregistrement échoue. */
function useApplied<T>(value: T, onChange: Apply<T>) {
  const m = useMessages();
  const notify = useNotify();
  const [shown, setShown] = useState(value);
  const [source, setSource] = useState(value);
  // Dernière valeur enregistrée, et numéro du dernier envoi : les réponses peuvent
  // arriver dans le désordre quand l'utilisateur change vite plusieurs fois.
  const saved = useRef(value);
  const sent = useRef(0);
  const settled = useRef(0);
  if (!Object.is(value, source)) {
    setSource(value);
    saved.current = value;
    // Pendant un envoi, la valeur affichée reste celle que l'utilisateur a choisie.
    if (settled.current === sent.current) setShown(value);
  }
  const apply = async (next: T) => {
    const id = ++sent.current;
    setShown(next);
    try {
      await onChange(next);
      if (id === sent.current) saved.current = next;
    } catch (error) {
      // Seul l'échec du dernier envoi rétablit la dernière valeur enregistrée.
      if (id === sent.current) setShown(saved.current);
      const description = errorText(error);
      notify({ tone: "danger", title: m.settingNotSaved, ...(description ? { description } : {}) });
      return false;
    } finally {
      settled.current = Math.max(settled.current, id);
    }
    return true;
  };
  return [shown, apply] as const;
}

/* ---------- Lignes (D-203, D-674) ---------- */

/** Tuile d'icône (D-676) : neutre, ou pleine de la teinte en couleur `tinted`. */
function IconTile({ icon, hue, size }: { icon: ReactNode; hue?: Hue | undefined; size: "md" | "lg" }) {
  return (
    <span
      aria-hidden
      data-hue={hue}
      {...hueStyle(hue)}
      className={cx(
        "socle-tile inline-grid shrink-0 place-items-center",
        size === "lg" ? "size-(--tile-lg) rounded-lg [&_svg]:size-7" : "size-(--tile-md) rounded-md [&_svg]:size-4",
      )}
    >
      {icon}
    </span>
  );
}

/** Ligne d'un groupe (D-674) : marge du groupe, trait au-dessus dès la deuxième ligne (styles.css, `.socle-island`). */
const rowBox = "relative px-(--island-px) py-(--setting-py)";

function Row({
  setting,
  title,
  below,
  control,
  wraps,
  stack,
  narrow,
  status,
  lead,
}: {
  setting: Setting;
  title?: ReactNode;
  below?: ReactNode;
  control: ReactNode;
  /** Colonne d'état (D-456) : la ligne prend les colonnes de sa section (texte, état, actions). */
  status?: ReactNode;
  /** Le contrôle passe sous le texte en petite largeur (`select`, `text`). */
  wraps?: boolean;
  /** Le contrôle va toujours sous le texte, pleine largeur (`choice`). */
  stack?: boolean;
  narrow: boolean;
  /** Tuile d'icône à gauche du texte (D-676). */
  lead?: ReactNode;
}) {
  const id = useId();
  const text = (
    <>
      <div id={`${id}-label`} className="flex flex-wrap items-center gap-1.5 text-md text-fg [overflow-wrap:anywhere]">
        {title ?? setting.label}
      </div>
      {setting.description && (
        <div id={`${id}-desc`} className="max-w-[72ch] text-sm text-fg-2">
          {setting.description}
        </div>
      )}
    </>
  );
  const leadProps = lead ? { "data-lead": "" } : {};
  if (stack) {
    return (
      <div data-setting={setting.id} {...leadProps} className={cx(rowBox, "flex flex-col gap-2.5")}>
        <div className="min-w-0">{text}</div>
        {control}
      </div>
    );
  }
  if (status !== undefined) {
    return (
      <div data-setting={setting.id} {...leadProps} className={cx(rowBox, "col-span-full grid grid-cols-subgrid items-center")}>
        <div className="flex min-w-0 items-center gap-(--island-px)">
          {lead}
          <div className="min-w-0 flex-1">{text}</div>
        </div>
        <div data-status-cell className="flex min-w-0 items-center text-sm">
          {status}
        </div>
        <div className="flex items-center justify-end">{control}</div>
      </div>
    );
  }
  return (
    <div
      data-setting={setting.id}
      {...leadProps}
      className={cx(rowBox, "flex min-h-(--row2-h) items-center gap-x-(--island-px) gap-y-2", wraps && narrow && "flex-wrap")}
    >
      {lead}
      <div className="min-w-0 flex-1">
        {text}
        {below}
      </div>
      <div className={cx("flex shrink-0 items-center", wraps && narrow && "w-full [&>*]:w-full")}>{control}</div>
    </div>
  );
}

/** Largeur de la case d'un champ texte, celle que le champ annonce (D-682, D-133). */
const textControlWidths: Record<Exclude<FieldWidth, "full">, string> = {
  xs: "w-24",
  sm: "w-40",
  md: "w-60",
  lg: "w-90",
};

function SwitchRow({ setting, narrow }: { setting: SwitchSetting; narrow: boolean }) {
  const [on, apply] = useApplied(setting.value, setting.onChange);
  return (
    <Row
      setting={setting}
      narrow={narrow}
      control={
        <Toggle hideLabel isSelected={on} onChange={(v) => void apply(v)} {...(setting.isDisabled ? { isDisabled: true } : {})}>
          {setting.label}
        </Toggle>
      }
    />
  );
}

function SelectRow({ setting, narrow }: { setting: SelectSetting; narrow: boolean }) {
  const [value, apply] = useApplied<string | null>(setting.value, setting.onChange as Apply<string | null>);
  return (
    <Row
      setting={setting}
      narrow={narrow}
      wraps
      control={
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
      }
    />
  );
}

function TextRow({ setting, narrow }: { setting: TextSetting; narrow: boolean }) {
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
      // Premier Échap : rétablit la valeur ; le suivant ferme la modale.
      e.stopPropagation();
      e.preventDefault();
      setDraft(saved);
      setError(null);
    }
  };
  return (
    <Row
      setting={setting}
      narrow={narrow}
      wraps
      control={
        // Le champ prend la largeur annoncée (D-682) : la case du contrôle se règle sur son contenu, où le `w-full`
        // du champ se réduisait à son texte.
        <div onKeyDown={onKeyDown} className={cx("flex", !narrow && textControlWidths[setting.width ?? "md"])}>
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
      }
    />
  );
}

/** Lance une action de ligne : confirmation si `danger` ou `confirm` (D-205), bouton en attente, toast en cas d'échec. */
function useRunAction(action: Action | undefined) {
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

function ActionRow({ setting, narrow }: { setting: ActionSetting; narrow: boolean }) {
  const { action } = setting;
  const [pending, run] = useRunAction(action);
  if (action.isHidden) return null;
  return (
    <Row
      setting={setting}
      narrow={narrow}
      control={
        <Button isPending={pending} isDisabled={Boolean(action.isDisabled || setting.isDisabled)} onPress={() => void run()} {...(action.icon ? { icon: action.icon } : {})}>
          {action.label}
        </Button>
      }
    />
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
  return (
    <Row
      setting={setting}
      narrow={narrow}
      {...(setting.icon ? { lead: <IconTile icon={setting.icon} hue={setting.hue} size="md" /> } : {})}
      {...(inColumn ? { status: first ? <Badge tone={first.tone ?? "neutral"}>{first.label}</Badge> : null } : {})}
      title={
        <>
          <span>{setting.label}</span>
          {setting.code && <Code>{setting.code}</Code>}
        </>
      }
      below={
        !inColumn && setting.tags?.length ? (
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
        main ? (
          <div className="flex items-center gap-1">
            <Button isPending={pending} isDisabled={Boolean(main.isDisabled || setting.isDisabled)} onPress={() => void run()} {...(main.disabledReason ? { disabledReason: main.disabledReason } : {})} {...(main.icon ? { icon: main.icon } : {})}>
              {main.label}
            </Button>
            {bar}
          </div>
        ) : (
          bar
        )
      }
    />
  );
}

function InfoRow({ setting, narrow }: { setting: InfoSetting; narrow: boolean }) {
  return <Row setting={setting} narrow={narrow} control={setting.isCode ? <Code>{setting.value}</Code> : <span className="text-fg-2">{setting.value}</span>} />;
}

function ChoiceRow({ setting, narrow }: { setting: ChoiceSetting; narrow: boolean }) {
  const [value, apply] = useApplied<string | null>(setting.value, setting.onChange as Apply<string | null>);
  const count = setting.options.length;
  useEffect(() => {
    if (count < 2 || count > 5) console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${count} choix ; « choice » en prend 2 à 5, sinon « select » (D-451).`);
  }, [count, setting.label]);
  return (
    <Row
      setting={setting}
      narrow={narrow}
      stack
      control={
        <RadioButtonGroup
          label={setting.label}
          hideLabel
          value={value}
          onChange={(id) => {
            if (id !== value) void apply(id);
          }}
          {...(setting.isDisabled ? { isDisabled: true } : {})}
        >
          {setting.options.map((o) => (
            <RadioButtonGroup.Option key={o.id} value={o.id} {...(o.description ? { description: o.description } : {})} {...(o.isDisabled ? { isDisabled: true } : {})}>
              {o.label}
            </RadioButtonGroup.Option>
          ))}
        </RadioButtonGroup>
      }
    />
  );
}

const isSectioned = (options: SettingMenuOption[] | SettingMenuSection[]): options is SettingMenuSection[] =>
  options.length > 0 && "options" in (options[0] as object);

function menuSections(options: SettingMenuOption[] | SettingMenuSection[]): SettingMenuSection[] {
  return isSectioned(options) ? options : [{ options }];
}

/** Pastille à cadre (D-452) : texte de `ChatOptionButton`, cadre de champ, sans chevron. */
const pillClass = cx(
  buttonReset,
  "inline-flex h-(--btn-h-sm) max-w-60 min-w-0 shrink-0 cursor-default items-center rounded-md border border-line-strong bg-surface px-2 font-sans text-sm whitespace-nowrap text-fg",
  "transition-colors duration-[var(--dur-fast)] ease-standard",
  "data-hovered:bg-hover aria-expanded:bg-hover data-disabled:opacity-40 data-disabled:data-hovered:bg-surface",
  focusRing,
);

function SelectPart({ part, isDisabled }: { part: SettingSelectPart; isDisabled: boolean }) {
  const m = useMessages();
  const [value, apply] = useApplied<string | null>(part.value, part.onChange as Apply<string | null>);
  const sections = menuSections(part.options);
  const all = sections.flatMap((s) => s.options);
  if (all.length === 0) return null;
  const text = all.find((o) => o.id === value)?.label ?? part.placeholder ?? m.choose;
  return (
    // Sous la pastille, toujours (D-452) : la liste défile, l'action de pied reste visible (1.34.1).
    <PinnedMenu
      label={part.label}
      placement="bottom end"
      trigger={
        <RACButton aria-label={`${text} : ${part.label}`} isDisabled={isDisabled} className={pillClass}>
          <span className="min-w-0 truncate">{text}</span>
        </RACButton>
      }
    >
      {sections.map((s, i) => (
        <Fragment key={s.title ?? i}>
          {i > 0 && <DropdownMenu.Separator />}
          <DropdownMenu.Section
            {...(s.title ? { title: s.title } : {})}
            selectionMode="single"
            selectedKeys={value === null ? [] : [value]}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined && String(next) !== value) void apply(String(next));
            }}
          >
            {s.options.map((o) => (
              <DropdownMenu.Item
                key={o.id}
                id={o.id}
                label={o.label}
                {...(o.disabledReason ? { disabledReason: o.disabledReason } : o.isDisabled ? { isDisabled: true } : {})}
              />
            ))}
          </DropdownMenu.Section>
        </Fragment>
      ))}
      {part.footerAction && <MenuFooterItem label={part.footerAction.label} onAction={part.footerAction.onPress} />}
    </PinnedMenu>
  );
}

function SelectsRow({ setting, narrow }: { setting: SelectsSetting; narrow: boolean }) {
  const count = setting.selects.length;
  useEffect(() => {
    if (count < 1 || count > 2) console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${count} parties ; « selects » en prend 1 ou 2 (D-452).`);
  }, [count, setting.label]);
  return (
    <Row
      setting={setting}
      narrow={narrow}
      wraps
      control={
        <div role="group" aria-label={setting.label} className="flex min-w-0 flex-wrap items-center gap-1">
          {setting.selects.slice(0, 2).map((p) => (
            <SelectPart key={p.id} part={p} isDisabled={Boolean(setting.isDisabled)} />
          ))}
        </div>
      }
    />
  );
}

/** Saisie d'un raccourci : un clic, puis les touches (D-463). */
function ShortcutRow({ setting, narrow }: { setting: ShortcutSetting; narrow: boolean }) {
  const m = useMessages();
  const { isMac } = useSocle();
  const [value, apply] = useApplied<string | null>(setting.value, setting.onChange);
  const [recording, setRecording] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const hintId = useId();
  const stop = () => {
    setRecording(false);
    setProblem(null);
  };
  const latest = useRef({ setting, value, apply });
  latest.current = { setting, value, apply };

  // Pendant la saisie, aucune touche ne va plus loin : ni raccourci de l'app, ni fermeture de la modale.
  useEffect(() => {
    if (!recording) return;
    latest.current.setting.onRecordingChange?.(true);
    const swallow = (e: globalThis.KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const bare = !e.metaKey && !e.ctrlKey && !e.altKey;
      // Tab quitte la saisie : le clavier n'est jamais piégé.
      if (e.key === "Tab" && bare) return stop();
      swallow(e);
      if (e.repeat || e.isComposing) return;
      const { setting: row, value: current, apply: save } = latest.current;
      if (e.key === "Escape" && bare) return stop();
      if ((e.key === "Backspace" || e.key === "Delete") && bare) {
        stop();
        if (current !== null) void save(null);
        return;
      }
      const pressed = shortcutFromEvent(e, isMac);
      if (!pressed) return;
      if (!isUsableShortcut(pressed, row.isGlobal)) {
        const mod = formatShortcut("Mod", isMac, m);
        const alt = formatShortcut("Alt", isMac, m);
        return setProblem(row.isGlobal ? m.shortcutNeedsGlobalModifier(mod, alt) : m.shortcutNeedsModifier(mod));
      }
      const other = pressed === current ? null : row.usedBy?.(pressed);
      if (other) return setProblem(m.shortcutUsedBy(other));
      stop();
      if (pressed !== current) void save(pressed);
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", swallow, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", swallow, true);
      latest.current.setting.onRecordingChange?.(false);
    };
  }, [recording, isMac, m]);

  const shown = value ? formatShortcut(value, isMac, m) : m.shortcutNone;
  const text = recording ? m.shortcutRecording : shown;
  const changed = setting.defaultValue !== undefined && value !== setting.defaultValue;
  return (
    <Row
      setting={setting}
      narrow={narrow}
      wraps
      below={
        recording ? (
          <div id={hintId} role="status" className={cx("max-w-[72ch] text-sm", problem ? "text-danger" : "text-fg-3")}>
            {problem ?? m.shortcutHint}
          </div>
        ) : undefined
      }
      control={
        <div className="flex items-center gap-1">
          {changed && !recording && (
            <IconButton
              icon={<RotateCcw />}
              label={m.shortcutReset(setting.label)}
              {...(setting.isDisabled ? { isDisabled: true } : {})}
              onPress={() => void apply(setting.defaultValue ?? null)}
            />
          )}
          <RACButton
            aria-label={`${text} : ${m.shortcutChange(setting.label)}`}
            {...(recording ? { "aria-describedby": hintId } : {})}
            isDisabled={Boolean(setting.isDisabled)}
            onPress={() => (recording ? stop() : setRecording(true))}
            onBlur={stop}
            data-recording={recording || undefined}
            className={cx(recording ? pillClass.replace("border-line-strong", "border-accent") : pillClass, "min-w-24 justify-center", recording && "text-fg-2", !recording && !value && "text-fg-3")}
          >
            {text}
          </RACButton>
        </div>
      }
    />
  );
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
      data-lead=""
      className={cx(
        "relative flex gap-x-(--island-px) gap-y-2 px-(--island-px)",
        current ? "items-start bg-step-current py-3.5" : "min-h-(--row2-h) items-center py-(--setting-py)",
      )}
    >
      {/* Même largeur que la tuile d'une ligne : les traits partent du texte (D-674). */}
      <span className="flex w-(--tile-md) shrink-0 justify-center">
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

function SettingLine({ setting, narrow, statusColumn }: { setting: Setting; narrow: boolean; statusColumn?: boolean }) {
  switch (setting.type) {
    case "switch":
      return <SwitchRow setting={setting} narrow={narrow} />;
    case "select":
      return <SelectRow setting={setting} narrow={narrow} />;
    case "text":
      return <TextRow setting={setting} narrow={narrow} />;
    case "action":
      return <ActionRow setting={setting} narrow={narrow} />;
    case "item":
      return <ItemRow setting={setting} narrow={narrow} statusColumn={statusColumn ?? false} />;
    case "info":
      return <InfoRow setting={setting} narrow={narrow} />;
    case "choice":
      return <ChoiceRow setting={setting} narrow={narrow} />;
    case "selects":
      return <SelectsRow setting={setting} narrow={narrow} />;
    case "shortcut":
      return <ShortcutRow setting={setting} narrow={narrow} />;
    case "step":
      return <StepRow setting={setting} />;
  }
}

/* ---------- Contenu (D-207, D-209, D-673) ---------- */

/** Groupe arrondi (D-673) : les lignes d'une section, sur `--surface-group`. */
const island = "socle-island overflow-hidden rounded-lg bg-surface-group";

/** Ligne de squelette : libellé, description, contrôle (D-209, D-453). */
function SkeletonLine({ width }: { width: number }) {
  return (
    <div data-setting="" className={cx(rowBox, "flex items-center gap-4 py-4")}>
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton width={`${width}%`} />
        <Skeleton width={`${width - 20}%`} height={8} />
      </div>
      <Skeleton shape="rect" width={120} height={20} />
    </div>
  );
}

/** Une section qui porte le nom de sa rubrique n'écrit pas son titre une seconde fois (D-810). */
const repeatsCategory = (section: SettingsSection, category: SettingsCategory) => !section.advanced && section.title === category.label;

function Section({ section, narrow, untitled = false }: { section: SettingsSection; narrow: boolean; untitled?: boolean }) {
  const m = useMessages();
  const notify = useNotify();
  const settings = section.settings ?? [];
  const shownTitle = untitled ? undefined : section.title;
  const hasHead = Boolean(shownTitle || section.actions?.length);
  const empty = settings.length === 0 && section.emptyMessage && !section.content;
  const hasIsland = section.isLoading || settings.length > 0 || Boolean(empty);
  // La phrase de la section suit son groupe, en note (D-673) ; sans groupe, elle suit le titre.
  const description = section.description && (
    <p className={cx("m-0 max-w-[72ch] px-(--island-px) text-sm text-fg-3", hasIsland ? "pt-1.5" : "pb-1.5")}>{section.description}</p>
  );
  return (
    <section className={cx("mt-6 first:mt-0", offscreenSection)} aria-label={section.title}>
      {hasHead && (
        <div className="flex min-h-(--btn-h-sm) items-end gap-3 px-(--island-px) pb-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-x-1">
            {shownTitle && <h3 className="m-0 text-sm font-semibold text-fg-2">{shownTitle}</h3>}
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
      {!hasIsland && description}
      {section.isLoading ? (
        // La phrase de la section reste pendant le chargement : la page ne bouge pas à l'arrivée des lignes (D-453).
        <>
          <div className={island}>
            <SkeletonGroup label={m.loadingSettings}>
              {[45, 60, 50].map((w, i) => (
                <SkeletonLine key={i} width={w} />
              ))}
            </SkeletonGroup>
          </div>
          {description}
        </>
      ) : (
        <>
          {settings.length > 0 &&
            (section.statusColumn && !narrow ? (
              // Colonne d'état (D-456) : les lignes partagent les colonnes texte, état, actions.
              <div className={cx(island, "grid grid-cols-[minmax(0,1fr)_max-content_max-content] gap-x-4")}>
                {settings.map((s) =>
                  s.type === "item" ? (
                    <SettingLine key={s.id} setting={s} narrow={narrow} statusColumn />
                  ) : (
                    <div key={s.id} data-setting={s.id} className="relative col-span-full min-w-0">
                      <SettingLine setting={s} narrow={narrow} />
                    </div>
                  ),
                )}
              </div>
            ) : (
              <div className={island}>
                {settings.map((s) => (
                  <SettingLine key={s.id} setting={s} narrow={narrow} statusColumn={section.statusColumn ?? false} />
                ))}
              </div>
            ))}
          {empty && (
            <div className={island}>
              <p className="m-0 px-(--island-px) py-3 text-sm text-fg-3">{section.emptyMessage}</p>
            </div>
          )}
          {hasIsland && description}
          {section.content && (
            // Dans les Réglages, un tableau garde la marge de la rubrique (D-671) : `joined` est sans effet.
            <div className={hasIsland || hasHead ? "mt-2" : undefined}>{section.content}</div>
          )}
        </>
      )}
    </section>
  );
}

function CategoryBody({ category, narrow }: { category: SettingsCategory; narrow: boolean }) {
  const m = useMessages();
  if (category.hasError) {
    return (
      <div className="py-12">
        <CenterMessage alert title={m.settingsLoadError} text={m.settingsLoadErrorText} action={<RetryButton onRetry={category.onRetry} />} />
      </div>
    );
  }
  if (category.isLoading) {
    return (
      <div className={island}>
        <SkeletonGroup label={m.loadingSettings}>
          {[40, 70, 55, 65].map((w, i) => (
            <SkeletonLine key={i} width={w} />
          ))}
        </SkeletonGroup>
      </div>
    );
  }
  const essential = category.sections.filter((s) => !s.advanced);
  const advanced = category.sections.filter((s) => s.advanced);
  return (
    <>
      {essential.map((s) => (
        <Section key={s.id} section={s} narrow={narrow} untitled={repeatsCategory(s, category)} />
      ))}
      {advanced.length > 0 && (
        // Repli « Avancé » (D-643) : en bas, replié par défaut, mémorisé par rubrique ; ses sections ne sont créées
        // qu'à l'ouverture (Accordion, D-320).
        <div className="mt-6">
          <Accordion id={`settings-advanced:${category.id}`} title={m.settingsAdvanced}>
            {advanced.map((s) => (
              <Section key={s.id} section={s} narrow={narrow} />
            ))}
          </Accordion>
        </div>
      )}
    </>
  );
}

const STATUS_ICON: Partial<Record<StatusTone, ReactNode>> = {
  success: <CircleCheck size={16} />,
  warning: <CircleAlert size={16} />,
  danger: <CircleAlert size={16} />,
  info: <CircleInfo size={16} />,
  running: <CircleInfo size={16} />,
};
const STATUS_TEXT: Record<StatusTone, string> = {
  neutral: "text-fg-2",
  pending: "text-fg-2",
  info: "text-accent-text",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  running: "text-running",
};

/** Anneau de progression d'un parcours (D-677) : 32 px, piste `--line`, arc `--success`. */
function ProgressRing({ done, total }: { done: number; total: number }) {
  const m = useMessages();
  const r = 13;
  const c = 2 * Math.PI * r;
  const part = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const text = m.settingsProgress(done, total);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={text}
      aria-label={text}
      className="mt-3 inline-flex items-center gap-3 text-sm font-medium text-fg-2"
    >
      <svg viewBox="0 0 32 32" aria-hidden className="size-8 -rotate-90">
        <circle cx="16" cy="16" r={r} fill="none" stroke="var(--line)" strokeWidth="4" />
        {part > 0 && <circle cx="16" cy="16" r={r} fill="none" stroke="var(--success)" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${c * part} ${c}`} />}
      </svg>
      <span>{text}</span>
    </div>
  );
}

/** En-tête d'une rubrique (D-675) : tuile, titre, intro, état ou progression, centrés. */
function CategoryHeader({ category, titleId, back }: { category: SettingsCategory; titleId: string; back: ReactNode }) {
  const tone = category.status?.tone ?? "neutral";
  // Le « ? » d'une section sans titre visible suit le titre de la rubrique (D-810).
  const hint = category.sections.find((s) => repeatsCategory(s, category))?.hint;
  return (
    <header className="mb-6 flex flex-col items-center text-center">
      {back && <div className="mb-1 self-start">{back}</div>}
      <IconTile icon={category.icon} hue={category.hue} size="lg" />
      <div className="mt-3 flex items-center gap-1">
        <h2 id={titleId} className="m-0 text-2xl font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
          {category.label}
        </h2>
        {hint && <HintMark text={hint} />}
      </div>
      {category.intro && <p className="m-0 mt-1.5 max-w-[52ch] text-md text-fg-2">{category.intro}</p>}
      {category.progress ? (
        <ProgressRing done={category.progress.done} total={category.progress.total} />
      ) : category.status ? (
        <p role="status" className={cx("m-0 mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium [&_svg]:shrink-0", STATUS_TEXT[tone])}>
          {STATUS_ICON[tone]}
          {category.status.label}
        </p>
      ) : null}
    </header>
  );
}

/* ---------- Navigation (D-201, D-202) ---------- */

const navItem = cx(
  "socle-btn flex h-(--row-h) w-full min-w-0 shrink-0 cursor-default items-center gap-2 rounded-md px-2 text-left text-md text-fg-2 outline-none select-none",
  "hover:bg-hover hover:text-fg aria-[current=page]:bg-selected aria-[current=page]:text-fg",
  "focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid",
);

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

/** Gabarit des réglages : navigation par rubriques et lignes à application immédiate (D-015, D-200). */
export function SettingsPage({ groups, selectedId, onSelectionChange, footerLink }: SettingsPageProps) {
  const m = useMessages();
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const narrow = useNarrow(rootRef);
  const [stored, setStored] = useStoredState<string | null>("settings:category", null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"nav" | "content">("nav");

  const all = groups.flatMap((g) => g.categories);
  const pick = (id: string | null | undefined) => (id ? all.find((c) => c.id === id) : undefined);
  const current = pick(selectedId) ?? pick(stored) ?? all[0];
  const shownGroups = filterGroups(groups, query);

  const open = (id: string) => {
    setView("content");
    if (id === current?.id) return;
    if (selectedId === undefined) setStored(id);
    onSelectionChange?.(id);
  };

  // Changer de rubrique remonte le contenu en haut (D-207).
  useEffect(() => {
    contentRef.current?.scrollTo?.({ top: 0 });
  }, [current?.id]);

  const onSearchKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" || !(e.target instanceof HTMLInputElement)) return;
    const first = filterGroups(groups, e.target.value)[0]?.categories[0];
    if (first) open(first.id);
  };

  const showNav = !narrow || view === "nav";
  const showContent = !narrow || view === "content";

  return (
    <div
      ref={rootRef}
      data-socle-immediate=""
      className={cx("socle-box flex h-full min-h-0 w-full font-sans text-md text-fg", !narrow && "grid grid-cols-[var(--settings-nav-w)_minmax(0,1fr)]")}
    >
      {showNav && (
        <nav
          aria-label={m.settingsSections}
          className={cx("socle-focus-scroll flex min-h-0 min-w-0 flex-col gap-0.5 overflow-auto px-2 py-3", narrow ? "w-full bg-surface" : "border-r border-line bg-surface-side")}
        >
          {/* La recherche prend la largeur de la navigation, pas ses 320 px de barre d'outils (D-202). */}
          <div className="mb-2.5 min-w-0 shrink-0 [&_[role=search]]:w-full" onKeyDown={onSearchKey}>
            <SearchInput label={m.settingsSearchScope} onChange={(c: SearchCriteria) => setQuery(c.text)} />
          </div>
          {shownGroups.length === 0 && <p className="m-0 px-2 py-1.5 text-sm text-fg-3">{m.noSettingsFound}</p>}
          {shownGroups.map((g, i) => (
            <Fragment key={g.id}>
              {i > 0 && <hr aria-hidden className="mx-2 my-2 shrink-0 border-0 border-t border-line" />}
              <div role="group" aria-label={g.title} className="flex flex-col gap-0.5">
                {g.title && <div className="px-2 pt-1.5 pb-0.5 text-sm font-medium text-fg-3">{g.title}</div>}
                {g.categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    data-category={c.id}
                    aria-current={c.id === current?.id && !narrow ? "page" : undefined}
                    onClick={() => open(c.id)}
                    className={cx(navItem, narrow && "h-11")}
                  >
                    <span aria-hidden className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
                      {c.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.label}</span>
                    {c.count !== undefined && (
                      <span className="px-1 text-sm text-fg-3 tabular-nums">{c.count > 99 ? "99+" : c.count}</span>
                    )}
                    {narrow && <ChevronRight size={16} className="shrink-0 text-fg-3" />}
                  </button>
                ))}
              </div>
            </Fragment>
          ))}
          {footerLink && (
            <div className="mt-auto shrink-0 pt-2">
              <a href={footerLink.href} target="_blank" rel="noopener noreferrer" className={cx(navItem, "text-sm no-underline")}>
                <span className="min-w-0 flex-1 truncate">{footerLink.label}</span>
                <ExternalArrow size={14} className="shrink-0" />
              </a>
            </div>
          )}
        </nav>
      )}
      {showContent && current?.content !== undefined && (
        // Rubrique pleine (D-644) : le contenu prend toute la zone ; le titre reste pour les lecteurs d'écran, et en
        // étroit pour le retour aux rubriques.
        <section ref={contentRef} aria-labelledby={titleId} className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden [scrollbar-gutter:stable]">
          <h2
            id={titleId}
            className={cx(
              "m-0 flex items-center gap-1.5 text-lg font-heading [overflow-wrap:anywhere]",
              narrow ? "shrink-0 px-4 pt-3 pb-2" : "sr-only",
            )}
          >
            {narrow && <IconButton icon={<ChevronLeft />} label={m.backToSections} onPress={() => setView("nav")} />}
            {current.label}
          </h2>
          {/* La marge des autres rubriques (D-671) : une `ListPage` posée ici la prend pour son titre, sa barre d'outils
              et sa liste ; rien ne touche les bords. Même colonne centrée que les îlots (D-702) : changer de rubrique ne
              décale rien, barre de défilement comprise. */}
          <div className={cx("mx-auto flex min-h-0 w-full max-w-(--settings-column) min-w-0 flex-1 flex-col", narrow ? "[--settings-zone-pad:16px]" : "[--settings-zone-pad:var(--settings-pad)]")}>
            <SettingsZoneContext.Provider value={true}>{current.content}</SettingsZoneContext.Provider>
          </div>
        </section>
      )}
      {showContent && current && current.content === undefined && (
        // Rubrique en îlots (D-673) : fond en retrait, colonne centrée bornée, en-tête centré (D-675), groupes arrondis.
        <section ref={contentRef} aria-labelledby={titleId} className="socle-focus-scroll min-h-0 min-w-0 flex-1 overflow-auto bg-surface-inset [scrollbar-gutter:stable]">
          <div
            className={cx(
              "mx-auto w-full pb-10",
              current.wide ? "max-w-(--settings-column-wide)" : "max-w-(--settings-column)",
              narrow ? "px-4 pt-3" : "px-(--settings-pad) pt-7",
            )}
          >
            <CategoryHeader
              category={current}
              titleId={titleId}
              back={narrow ? <IconButton icon={<ChevronLeft />} label={m.backToSections} onPress={() => setView("nav")} /> : null}
            />
            <CategoryBody category={current} narrow={narrow} />
          </div>
        </section>
      )}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
SettingsPage.displayName = "SettingsPage";
