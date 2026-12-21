/*
 * Panneau de profil : un agent, une personne ou un robot, avec son accent, son activité et ses vues.
 * Spec : ProfilePanel.spec.md. Décision : D-703.
 */
import { memo, useId, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components/Button";
import { Meter } from "react-aria-components/Meter";
import { Button } from "../../components/Button/Button";
import { TabPanel, Tabs } from "../../components/Tabs/Tabs";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { ChevronDown } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useStoredState } from "../../provider/SocleProvider";

export interface ProfileAction {
  label: string;
  onPress: () => void;
  /** Inactif avec une raison, donnée par l'info-bulle et le lecteur d'écran. */
  disabledReason?: string;
}

export interface ProfileGauge {
  /** Nom de la jauge : « Session ». */
  label: string;
  /** Remplissage, de 0 à 100. */
  value: number;
  /** Valeur en mots : « 12 tours sur 40 ». */
  valueText: string;
  action?: ProfileAction;
}

export interface ProfileView {
  id: string;
  label: string;
  /** Créé seulement quand la vue est affichée, si l'app passe un élément de composant. */
  content: ReactNode;
}

export interface ProfilePanelProps {
  name: string;
  /** Icône de l'identité : dans la tuile, et en grand dans le fond de l'en-tête. */
  icon: ReactNode;
  /** Une ligne sous le nom : « Claude Code · Sonnet ». */
  caption?: string;
  description?: string;
  action?: ProfileAction;
  gauge?: ProfileGauge;
  /** Vues du panneau, deux à quatre. La vue choisie est mémorisée, d'un profil à l'autre. */
  views: ReadonlyArray<ProfileView>;
}

/** Contrôle posé sur l'accent : `solid`, couleurs inversées ; `outline`, trait. Contraste : la paire accent / accent-fg. */
function AccentButton({ action, look }: { action: ProfileAction; look: "solid" | "outline" }) {
  const reasonId = useId();
  const reason = action.disabledReason;
  const button = (
    <AriaButton
      className={cx(
        buttonReset,
        "inline-flex h-(--btn-h-sm) min-h-(--target-min) shrink-0 cursor-default items-center rounded-full px-2.5 text-sm font-medium whitespace-nowrap",
        focusRing,
        "outline-accent-fg data-focus-visible:outline-offset-2",
        look === "solid" ? "bg-accent-fg text-accent" : "border border-solid border-accent-fg text-accent-fg",
        reason ? "opacity-60" : "data-hovered:opacity-85",
      )}
      {...(reason ? { "aria-disabled": true, "aria-describedby": reasonId } : { onPress: action.onPress })}
    >
      {action.label}
    </AriaButton>
  );
  if (!reason) return button;
  return (
    <>
      <Tooltip content={reason} placement="top">
        {button}
      </Tooltip>
      <span id={reasonId} hidden>
        {reason}
      </span>
    </>
  );
}

function Gauge({ gauge }: { gauge: ProfileGauge }) {
  const id = useId();
  const value = Math.min(100, Math.max(0, gauge.value));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span id={id} className="text-sm font-semibold">
            {gauge.label}
          </span>
          <span aria-hidden className="text-sm tabular-nums">
            {gauge.valueText}
          </span>
        </div>
        {gauge.action ? <AccentButton action={gauge.action} look="outline" /> : null}
      </div>
      <Meter
        aria-labelledby={id}
        value={value}
        valueLabel={gauge.valueText}
        className="relative block h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--accent-fg)_28%,transparent)] forced-colors:border forced-colors:border-solid"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-accent-fg transition-[width] duration-(--dur-slow) ease-standard forced-colors:bg-[Highlight]"
          style={{ width: `${value}%` }}
        />
      </Meter>
    </div>
  );
}

function ProfilePanelView({ name, icon, caption, description, action, gauge, views }: ProfilePanelProps) {
  const titleId = useId();
  const tabsId = useId();
  const [stored, setStored] = useStoredState<string>("profile:view", "");
  const view = views.find(({ id }) => id === stored) ?? views[0];
  return (
    <div className="socle-profile min-w-0 font-sans text-md text-fg">
      <section
        aria-labelledby={titleId}
        className="relative flex flex-col gap-4 overflow-hidden bg-accent p-4 text-accent-fg forced-colors:border-0 forced-colors:border-b forced-colors:border-solid"
      >
        <span aria-hidden className="pointer-events-none absolute top-10 -right-9 opacity-12 [&_svg]:size-36 [&_svg]:stroke-1">
          {icon}
        </span>
        <div className="relative flex items-start justify-between gap-2">
          <span aria-hidden className="inline-grid size-11 shrink-0 place-items-center rounded-lg bg-accent-fg text-accent [&_svg]:size-6">
            {icon}
          </span>
          {action ? <AccentButton action={action} look="solid" /> : null}
        </div>
        <div className="relative flex min-w-0 flex-col gap-1">
          <h2 id={titleId} className="m-0 text-2xl leading-tight font-semibold wrap-anywhere">
            {name}
          </h2>
          {caption ? <p className="m-0 text-sm wrap-anywhere">{caption}</p> : null}
          {description ? <p className="m-0 pt-1.5 text-md text-pretty wrap-anywhere">{description}</p> : null}
        </div>
        {gauge ? (
          <div className="relative">
            <Gauge gauge={gauge} />
          </div>
        ) : null}
      </section>
      {view ? (
        <>
          <div className="px-3 pt-1">
            <Tabs
              id={tabsId}
              placement="content"
              pageTitle={name}
              items={views.map(({ id, label }) => ({ id, label }))}
              selectedId={view.id}
              onSelectionChange={setStored}
            />
          </div>
          <TabPanel tabs={tabsId} className="flex flex-col gap-6 px-4 py-5">
            {view.content}
          </TabPanel>
        </>
      ) : null}
    </div>
  );
}

export interface ProfileSectionProps {
  title: string;
  /** Précision courte à droite du titre, en mots ou en chiffres : « 2 sur 5 ». */
  meta?: string;
  action?: ProfileAction;
  children: ReactNode;
}

function Section({ title, meta, action, children }: ProfileSectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-2.5">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h3 id={id} className="m-0 min-w-0 text-md font-semibold text-accent-text">
          {title}
        </h3>
        {meta ? <span className="min-w-0 text-end text-sm text-fg-2 tabular-nums">{meta}</span> : null}
        {action ? (
          <Button
            size="sm"
            onPress={action.onPress}
            {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})}
          >
            {action.label}
          </Button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export interface ProfileItem {
  id: string;
  icon: ReactNode;
  title: string;
  /** État ou date, en mots, sous le titre. */
  meta?: string;
  description?: ReactNode;
  /** Échec, en mots, dans la couleur du texte d'erreur. */
  error?: string;
  action?: ProfileAction;
  /** Suite de la ligne, créée au dépli. */
  details?: ReactNode;
  /** Demande l'utilisateur : fond teinté de l'accent. */
  isHighlighted?: boolean;
}

function ItemRow({ item }: { item: ProfileItem }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const head = (
    <>
      <span
        aria-hidden
        className="inline-grid size-7 shrink-0 place-items-center rounded-md bg-[color-mix(in_oklab,var(--accent)_13%,var(--surface))] text-accent-text [&_svg]:size-4"
      >
        {item.icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium text-fg wrap-anywhere">{item.title}</span>
        {item.meta ? <span className="text-sm text-fg-2 wrap-anywhere">{item.meta}</span> : null}
      </span>
    </>
  );
  const body = item.description || item.error || item.action || (item.details && open);
  return (
    <li
      data-highlighted={item.isHighlighted || undefined}
      className={cx(
        "flex min-w-0 flex-col gap-1.5",
        item.isHighlighted &&
          "rounded-lg bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] p-2.5 forced-colors:border forced-colors:border-solid",
      )}
    >
      {item.details ? (
        <AriaButton
          aria-expanded={open}
          {...(open ? { "aria-controls": panelId } : {})}
          onPress={() => setOpen(!open)}
          className={cx(buttonReset, "flex w-full min-w-0 items-start gap-2.5 rounded-md text-start text-md", focusRing)}
        >
          {head}
          <ChevronDown size={14} className={cx("mt-1 shrink-0 text-fg-2", !open && "-rotate-90")} />
        </AriaButton>
      ) : (
        <div className="flex min-w-0 items-start gap-2.5">{head}</div>
      )}
      {body ? (
        <div className="flex min-w-0 flex-col items-start gap-1.5 ps-9.5 text-sm text-fg-2">
          {item.description ? <div className="min-w-0 wrap-anywhere">{item.description}</div> : null}
          {item.error ? <p className="m-0 text-danger wrap-anywhere">{item.error}</p> : null}
          {item.details && open ? (
            <div id={panelId} className="min-w-0 wrap-anywhere">
              {item.details}
            </div>
          ) : null}
          {item.action ? (
            <Button
              size="sm"
              variant={item.isHighlighted ? "primary" : "secondary"}
              aria-label={`${item.action.label} : ${item.title}`}
              onPress={item.action.onPress}
              {...(item.action.disabledReason ? { disabledReason: item.action.disabledReason } : {})}
            >
              {item.action.label}
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

function Items({ items }: { items: ReadonlyArray<ProfileItem> }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

export interface ProfileStat {
  id: string;
  /** Valeur mise en forme : un texte, ou un `FormattedValue`. */
  value: ReactNode;
  label: string;
}

/** Chiffres en grand, dans l'accent, sur deux colonnes. */
function Stats({ items }: { items: ReadonlyArray<ProfileStat> }) {
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-4 rounded-lg bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] p-3.5 forced-colors:border forced-colors:border-solid">
      {items.map(({ id, value, label }) => (
        <div key={id} className="flex min-w-0 flex-col-reverse justify-end gap-0.5">
          <dt className="text-sm text-fg-2">{label}</dt>
          <dd className="m-0 text-2xl leading-tight font-semibold text-accent-text tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Noms courts sur fond teinté : skills, capacités. */
function Chips({ label, items }: { label: string; items: ReadonlyArray<string> }) {
  return (
    <ul aria-label={label} className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {items.map((item) => (
        <li
          key={item}
          className="max-w-full rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] px-2.5 py-0.5 text-sm text-fg wrap-anywhere forced-colors:border forced-colors:border-solid"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

const ProfilePanelMemo: MemoExoticComponent<(props: ProfilePanelProps) => ReactNode> = memo(ProfilePanelView);

/** Sous React.memo (D-572), avec ses blocs. */
export const ProfilePanel = Object.assign(ProfilePanelMemo, { Section, Items, Stats, Chips });

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ProfilePanel.displayName = "ProfilePanel";
Section.displayName = "ProfilePanel.Section";
Items.displayName = "ProfilePanel.Items";
ItemRow.displayName = "ProfilePanel.ItemRow";
Stats.displayName = "ProfilePanel.Stats";
Chips.displayName = "ProfilePanel.Chips";
