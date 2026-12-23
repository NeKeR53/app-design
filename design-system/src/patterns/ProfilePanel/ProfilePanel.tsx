/*
 * Fiche d'un agent, d'une personne ou d'un robot : elle se règle là où elle se lit. Elle s'ouvre par un bouton à côté du
 * nom (`pageSettings` d'AppShell, D-765). Spec : ProfilePanel.spec.md. Décision : D-785.
 */
import { memo, useId, useState, type KeyboardEvent, type MemoExoticComponent, type PointerEvent, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components/Button";
import { Meter } from "react-aria-components/Meter";
import { Button } from "../../components/Button/Button";
import { ColorPicker, type ColorOption } from "../../components/ColorPicker/ColorPicker";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { IconButton } from "../../components/IconButton/IconButton";
import { HuePicker } from "../../components/IconPicker/IconPicker";
import { InlineEdit } from "../../components/InlineEdit/InlineEdit";
import { Plus } from "../../icons";
import { buttonReset, cx, focusRing, nativeFocusRing } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { usePointerDrag } from "../../lib/pointerDrag";
import { useMessages } from "../../provider/SocleProvider";

export interface ProfileAction {
  label: string;
  onPress: () => void;
  /** Inactif avec une raison, donnée par l'info-bulle et le lecteur d'écran. */
  disabledReason?: string;
}

export interface ProfileGauge {
  /** Nom de la jauge, lu : « Session ». */
  label: string;
  /** Remplissage, de 0 à 100. */
  value: number;
  /** Valeur en mots, sous la barre : « 12 tours, pleine à 30 % ». */
  valueText: string;
  /** Action sur ce que mesure la jauge : « Repartir à neuf ». */
  action?: ProfileAction;
}

export interface ProfilePanelProps {
  name: string;
  /** Icône ou avatar, dans un carré de 44 px. Sans `hue`, `color` ni `logo` : à l'encre, comme `Sidebar.Mark`. */
  icon: ReactNode;
  /** L'icône est un logo ou un avatar : aucun fond. */
  logo?: boolean;
  /** État en mots, à l'accent : « Au travail ». */
  status?: string;
  /** Mission, sous l'identité. */
  description?: string;
  /** La mission se modifie sur place. Une promesse rejetée garde la saisie ouverte. */
  onDescriptionChange?: (description: string) => void | Promise<unknown>;
  /** Couleur de l'identité, en hexadécimal. */
  color?: string;
  /** Montre le nuancier sous la mission. */
  onColorChange?: (color: string) => void;
  /** Nuancier. Défaut : celui de `ColorPicker`. */
  colors?: ReadonlyArray<ColorOption>;
  /** Teinte de l'identité (`--hue-*`), la même que son entrée de la bande : à la place de `color`. */
  hue?: Hue;
  /** Montre les huit teintes sous la mission. */
  onHueChange?: (hue: Hue) => void;
  /** Barre fine en bas de la fiche. */
  gauge?: ProfileGauge;
  /** `ProfilePanel.Hours`, `ProfilePanel.Tags`, `ProfilePanel.Rules`, `ProfilePanel.Section`. */
  children?: ReactNode;
}

function Gauge({ gauge }: { gauge: ProfileGauge }) {
  const value = Math.min(100, Math.max(0, gauge.value));
  const { action } = gauge;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Meter aria-label={gauge.label} value={value} valueLabel={gauge.valueText} className="block h-1.5 overflow-hidden rounded-full bg-(--track)">
        <span
          className="block h-full rounded-full bg-accent transition-[width] duration-(--dur-slow) ease-standard forced-colors:bg-[Highlight]"
          style={{ width: `${value}%` }}
        />
      </Meter>
      <div className="flex min-w-0 items-center justify-between gap-3 text-sm text-fg-2">
        <span aria-hidden className="min-w-0 wrap-anywhere">
          {gauge.valueText}
        </span>
        {action ? (
          <Button size="sm" variant="subtle" onPress={action.onPress} {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})}>
            {action.label}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function ProfilePanelView({ name, icon, logo = false, status, description, onDescriptionChange, color, onColorChange, colors, hue, onHueChange, gauge, children }: ProfilePanelProps) {
  const m = useMessages();
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={cx("socle-profile flex min-w-0 flex-col gap-5 px-5 pt-5 pb-7 font-sans text-md text-fg in-data-zone-headed:pt-2")}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <span
          aria-hidden
          className={cx(
            "inline-grid size-11 shrink-0 place-items-center rounded-lg",
            hue ? "socle-tile [&_svg]:size-6" : color ? "text-[#fff] [&_svg]:size-6" : logo ? "[&>svg]:size-7" : "bg-fg text-surface [&_svg]:size-6",
          )}
          {...(hue ? { ...hueStyle(hue), "data-hue": hue } : color ? { style: { background: color } } : {})}
        >
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id={titleId} className="m-0 text-xl leading-tight font-semibold wrap-anywhere">
            {name}
          </h2>
          {status ? <p className="m-0 text-md font-medium text-accent-text wrap-anywhere">{status}</p> : null}
        </div>
      </div>
      {onDescriptionChange ? (
        <div className="min-w-0 leading-relaxed">
          <InlineEdit mode="multiline" label={m.profileMission} placeholder={m.profileMission} value={description ?? ""} onSave={onDescriptionChange} />
        </div>
      ) : description ? (
        <p className="m-0 leading-relaxed text-pretty wrap-anywhere">{description}</p>
      ) : null}
      {onColorChange ? (
        <ColorPicker label={m.profileColor} hideLabel onChange={onColorChange} {...(color ? { value: color } : {})} {...(colors ? { colors } : {})} />
      ) : null}
      {onHueChange ? <HuePicker label={m.profileColor} hideLabel size="sm" value={hue ?? null} onChange={onHueChange} /> : null}
      {children}
      {gauge ? <Gauge gauge={gauge} /> : null}
    </section>
  );
}

export interface ProfileSectionProps {
  title: string;
  children: ReactNode;
}

/** Contenu propre à l'app, sous un titre discret. */
function Section({ title, children }: ProfileSectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-2">
      <h3 id={id} className="m-0 text-sm font-medium text-fg-2">
        {title}
      </h3>
      {children}
    </section>
  );
}

export interface ProfileHour {
  id: string;
  title: string;
  /** Heure du jour, sur 24 heures : « 08:00 ». Sans heure, la ligne n'a pas de repère. */
  time?: string;
  /** À la place de l'heure, ou pour préciser le rythme : « À l'arrivée », « lundi ». */
  meta?: string;
  /** Le dernier passage a échoué : la raison, en mots. */
  error?: string;
  /** L'heure ne se règle pas ici (un rythme plus riche qu'une heure par jour). */
  isFixed?: boolean;
  /** Ouvre l'automatisation : son titre devient un bouton. */
  onOpen?: () => void;
}

export interface ProfileHoursProps {
  /** Nom de la liste, lu : « Automatisations ». */
  label: string;
  items: ReadonlyArray<ProfileHour>;
  /** Heure réglée sur l'échelle, au quart d'heure : « 08:15 ». Appelée au relâché, ou à chaque touche. */
  onTimeChange?: (id: string, time: string) => void;
}

const DAY = 24 * 60;
const STEP = 15;
const LAST = DAY - STEP;
const clamp = (minutes: number) => Math.min(LAST, Math.max(0, Math.round(minutes / STEP) * STEP));

/** « 08:15 » en minutes ; null si ce n'est pas une heure. */
function parseTime(time: string | undefined): number | null {
  const match = time?.match(/^(\d{1,2}):(\d{2})$/);
  const minutes = match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
  return minutes < DAY ? minutes : null;
}
const toTime = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
/** Heure affichée, dans la langue : « 8:15 », « 8:15 AM ». Un jour fixe, sans changement d'heure. */
const showTime = (minutes: number, locale: string) =>
  new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(minutes * 60_000));

const KEYS: Record<string, (minutes: number) => number> = {
  ArrowRight: (t) => t + STEP,
  ArrowUp: (t) => t + STEP,
  ArrowLeft: (t) => t - STEP,
  ArrowDown: (t) => t - STEP,
  PageUp: (t) => t + 60,
  PageDown: (t) => t - 60,
  Home: () => 0,
  End: () => LAST,
};

const markClass = "absolute top-1/2 size-3 -translate-1/2 rounded-sm bg-accent shadow-[0_0_0_2.5px_var(--surface)] forced-colors:bg-[Highlight]";

/** Repère d'une heure. Il se glisse sur l'échelle ; l'heure suit au quart d'heure, enregistrée au relâché. */
function HourMark({ title, minutes, onDraft, onCommit }: { title: string; minutes: number; onDraft: (minutes: number | null) => void; onCommit: (minutes: number) => void }) {
  const m = useMessages();
  const { start } = usePointerDrag();
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    const scale = e.currentTarget.parentElement!.getBoundingClientRect();
    let next = minutes;
    e.currentTarget.focus();
    start(
      e,
      (ev) => {
        next = clamp(((ev.clientX - scale.left) / scale.width) * DAY);
        onDraft(next);
      },
      () => {
        onDraft(null);
        onCommit(next);
      },
    );
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const next = KEYS[e.key];
    if (!next || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const value = clamp(next(minutes));
    if (value !== minutes) onCommit(value);
  };
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={m.profileHour(title)}
      aria-valuemin={0}
      aria-valuemax={LAST}
      aria-valuenow={minutes}
      aria-valuetext={showTime(minutes, m.locale)}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      // Prise de 28 px autour d'un repère de 12 px.
      className={cx(markClass, "cursor-ew-resize touch-none before:absolute before:-inset-2 before:content-[''] hover:z-[1] focus:z-[1]", nativeFocusRing)}
      style={{ left: `${(minutes / DAY) * 100}%` }}
    />
  );
}

/** Une journée de 24 heures : un repère par heure, puis les titres. */
function Hours({ label, items, onTimeChange }: ProfileHoursProps) {
  const m = useMessages();
  const [draft, setDraft] = useState<{ id: string; minutes: number } | null>(null);
  const rows = items.map((item) => ({ item, saved: parseTime(item.time) })).sort((a, b) => (a.saved ?? DAY) - (b.saved ?? DAY));
  const at = (id: string, saved: number) => (draft?.id === id ? draft.minutes : saved);
  if (!rows.length) return null;
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-2">
      {rows.some((row) => row.saved !== null) ? (
        <div className="relative mx-1.5 my-[3px] h-1.5 rounded-full bg-(--track)">
          {rows.map(({ item, saved }) =>
            saved === null ? null : onTimeChange && !item.isFixed ? (
              <HourMark
                key={item.id}
                title={item.title}
                minutes={at(item.id, saved)}
                onDraft={(minutes) => setDraft(minutes === null ? null : { id: item.id, minutes })}
                onCommit={(minutes) => minutes !== saved && onTimeChange(item.id, toTime(minutes))}
              />
            ) : (
              <span key={item.id} aria-hidden className={markClass} style={{ left: `${(saved / DAY) * 100}%` }} />
            ),
          )}
        </div>
      ) : null}
      <ul className="m-0 flex min-w-0 list-none flex-col p-0">
        {rows.map(({ item, saved }) => (
          <li key={item.id} className="flex min-h-[29px] min-w-0 items-baseline gap-x-3 leading-[29px]">
            {saved === null ? null : (
              <span className="min-w-[42px] shrink-0 font-semibold text-accent-text tabular-nums">{showTime(at(item.id, saved), m.locale)}</span>
            )}
            {item.onOpen ? (
              <AriaButton onPress={item.onOpen} className={cx(buttonReset, "min-w-0 truncate rounded-sm text-start text-md text-fg data-hovered:text-accent-text", focusRing)}>
                {item.title}
              </AriaButton>
            ) : (
              <span className="min-w-0 truncate">{item.title}</span>
            )}
            {item.error || item.meta ? (
              <span className={cx("min-w-0 flex-1 truncate text-sm", item.error ? "text-danger" : "text-fg-2")}>{item.error ?? item.meta}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ProfileTag {
  id: string;
  label: string;
  /** Icône de 14 px. */
  icon?: ReactNode;
  /** Éléments du menu de l'étiquette (`DropdownMenu.Item`) : « Retirer », ou les autres choix. Sans menu, un texte. */
  menu?: ReactNode;
}

export interface ProfileTagsProps {
  /** Nom du groupe, lu : « Modules et skills », « Accès et modèle ». */
  label: string;
  items: ReadonlyArray<ProfileTag>;
  /** Éléments du menu « + » : ce qui peut s'ajouter. Sans lui, pas de bouton. */
  addMenu?: ReactNode;
  /** Nom du bouton « + » : « Ajouter un dossier ». Défaut : « Ajouter ». */
  addLabel?: string;
}

const chipClass = "box-border inline-flex h-[27px] max-w-full min-w-0 items-center gap-1.5 rounded-sm border border-solid border-line px-2 text-md whitespace-nowrap text-fg [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-fg-2";
const chipButton = cx(buttonReset, "cursor-default transition-colors duration-(--dur-fast) ease-standard data-hovered:border-line-strong data-pressed:bg-selected", focusRing);

/** Étiquettes : chacune ouvre son menu, un « + » en ajoute. */
function Tags({ label, items, addMenu, addLabel }: ProfileTagsProps) {
  const m = useMessages();
  const add = addLabel ?? m.profileAdd;
  return (
    <ul aria-label={label} className="m-0 flex min-w-0 list-none flex-wrap gap-1.5 p-0">
      {items.map((tag) => {
        const content = (
          <>
            {tag.icon ? <span aria-hidden className="inline-flex">{tag.icon}</span> : null}
            <span className="min-w-0 truncate">{tag.label}</span>
          </>
        );
        return (
          <li key={tag.id} className="flex max-w-full min-w-0">
            {tag.menu ? (
              <DropdownMenu label={tag.label} trigger={<AriaButton className={cx(chipButton, chipClass, "bg-soft")}>{content}</AriaButton>}>
                {tag.menu}
              </DropdownMenu>
            ) : (
              <span className={cx(chipClass, "bg-soft")}>{content}</span>
            )}
          </li>
        );
      })}
      {addMenu ? (
        <li className="flex">
          <DropdownMenu
            label={add}
            trigger={
              <AriaButton aria-label={add} className={cx(chipButton, chipClass, "w-[27px] justify-center px-0")}>
                <Plus />
              </AriaButton>
            }
          >
            {addMenu}
          </DropdownMenu>
        </li>
      ) : null}
    </ul>
  );
}

export interface ProfileRulesProps {
  /** Nom de la liste, lu : « Règles ». */
  label: string;
  rules: readonly string[];
  /** La liste entière, après une règle modifiée, vidée (elle est retirée) ou ajoutée. Sans elle, un texte. */
  onChange?: (rules: string[]) => void | Promise<unknown>;
}

/** Règles, une par ligne, le long d'un trait. Elles se modifient sur place. */
function Rules({ label, rules, onChange }: ProfileRulesProps) {
  const m = useMessages();
  const [isAdding, setAdding] = useState(false);
  const save = (rank: number, text: string) => {
    const next = [...rules];
    const rule = text.trim();
    if (rule) next[rank] = rule;
    else next.splice(rank, 1);
    return onChange?.(next);
  };
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      {rules.length || isAdding ? (
        <ul aria-label={label} className="m-0 flex w-full min-w-0 list-none flex-col border-0 border-s-2 border-solid border-(--track) p-0">
          {rules.map((rule, rank) => (
            // Deux règles peuvent avoir le même texte : le rang est leur seule identité.
            <li key={rank} className="min-w-0 py-1 ps-3 wrap-anywhere">
              {onChange ? <InlineEdit mode="multiline" label={m.profileRule(rank + 1)} value={rule} onSave={(text) => save(rank, text)} /> : rule}
            </li>
          ))}
          {isAdding ? (
            <li className="min-w-0 py-1 ps-3">
              <InlineEdit mode="multiline" label={m.profileRule(rules.length + 1)} value="" onSave={(text) => save(rules.length, text)} isEditing onEditingChange={setAdding} />
            </li>
          ) : null}
        </ul>
      ) : null}
      {onChange && !isAdding ? <IconButton icon={<Plus size={14} />} label={m.profileAddRule} onPress={() => setAdding(true)} /> : null}
    </div>
  );
}

const ProfilePanelMemo: MemoExoticComponent<(props: ProfilePanelProps) => ReactNode> = memo(ProfilePanelView);

/** Sous React.memo (D-572), avec ses blocs. */
export const ProfilePanel = Object.assign(ProfilePanelMemo, { Section, Hours, Tags, Rules });

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ProfilePanel.displayName = "ProfilePanel";
Section.displayName = "ProfilePanel.Section";
Hours.displayName = "ProfilePanel.Hours";
HourMark.displayName = "ProfilePanel.HourMark";
Tags.displayName = "ProfilePanel.Tags";
Rules.displayName = "ProfilePanel.Rules";
