/*
 * Panneau de profil : le condensé d'un agent, d'une personne ou d'un robot. Sobre, ponctué d'accent.
 * Spec : ProfilePanel.spec.md. Décisions : D-703, D-706.
 */
import { memo, useId, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components/Button";
import { Meter } from "react-aria-components/Meter";
import { Button } from "../../components/Button/Button";
import { ChevronRight } from "../../icons";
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
  /** Valeur en mots, lue et montrée en info-bulle : « 12 tours, pleine à 30 % ». */
  valueText: string;
}

export interface ProfilePanelProps {
  name: string;
  /** Icône de l'identité, au centre de l'anneau. */
  icon: ReactNode;
  /** État en mots, à l'accent : « Au travail ». */
  status?: string;
  /** Suite de la ligne d'état, neutre : « Claude Code · Sonnet ». */
  caption?: string;
  /** Mission, sous l'identité. */
  description?: string;
  /** Anneau autour de l'icône. Sans jauge, l'anneau reste neutre. */
  gauge?: ProfileGauge;
  action?: ProfileAction;
  /** Blocs du condensé : `ProfilePanel.Section`, puis `ProfilePanel.More`. */
  children?: ReactNode;
}

const RADIUS = 25;
const LENGTH = 2 * Math.PI * RADIUS;

/** Anneau de 56 px : piste neutre, arc à l'accent, icône au centre. */
function Ring({ icon, gauge }: { icon: ReactNode; gauge: ProfileGauge | undefined }) {
  const value = Math.min(100, Math.max(0, gauge?.value ?? 0));
  const drawing = (
    <>
      <svg aria-hidden viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90 fill-none">
        <circle cx="28" cy="28" r={RADIUS} strokeWidth="3" className="stroke-line" />
        {value > 0 ? (
          <circle
            cx="28"
            cy="28"
            r={RADIUS}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${(LENGTH * value) / 100} ${LENGTH}`}
            className="stroke-accent transition-[stroke-dasharray] duration-(--dur-slow) ease-standard forced-colors:stroke-[Highlight]"
          />
        ) : null}
      </svg>
      <span aria-hidden className="relative inline-grid place-items-center text-accent-text [&_svg]:size-6">
        {icon}
      </span>
    </>
  );
  const box = "relative inline-grid size-14 shrink-0 place-items-center";
  if (!gauge) return <span className={box}>{drawing}</span>;
  return (
    <span title={`${gauge.label} : ${gauge.valueText}`} className="inline-flex shrink-0">
      <Meter aria-label={gauge.label} value={value} valueLabel={gauge.valueText} className={box}>
        {drawing}
      </Meter>
    </span>
  );
}

function ProfilePanelView({ name, icon, status, caption, description, gauge, action, children }: ProfilePanelProps) {
  const titleId = useId();
  return (
    <div className="socle-profile flex min-w-0 flex-col gap-7 px-5 pt-6 pb-5 font-sans text-md text-fg">
      <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <Ring icon={icon} gauge={gauge} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id={titleId} className="m-0 text-xl leading-tight font-semibold wrap-anywhere">
              {name}
            </h2>
            {status || caption ? (
              <p className="m-0 text-sm text-fg-2 wrap-anywhere">
                {status ? <span className="font-medium text-accent-text">{status}</span> : null}
                {status && caption ? " · " : null}
                {caption}
              </p>
            ) : null}
          </div>
          {action ? <Act action={action} variant="subtle" /> : null}
        </div>
        {description ? <p className="m-0 text-md leading-relaxed text-pretty wrap-anywhere">{description}</p> : null}
      </section>
      {children}
    </div>
  );
}

function Act({ action, variant, subject }: { action: ProfileAction; variant: "primary" | "secondary" | "subtle"; subject?: string }) {
  return (
    <Button
      size="sm"
      variant={variant}
      onPress={action.onPress}
      {...(subject ? { "aria-label": `${action.label} : ${subject}` } : {})}
      {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})}
    >
      {action.label}
    </Button>
  );
}

export interface ProfileSectionProps {
  title: string;
  children: ReactNode;
}

function Section({ title, children }: ProfileSectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3">
      <h3 id={id} className="m-0 text-md font-semibold">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Bouton qui déplie une ligne : tout le contenu de la ligne, puis un chevron. */
function Disclosure({ isOpen, onToggle, panelId, children }: { isOpen: boolean; onToggle: () => void; panelId: string; children: ReactNode }) {
  return (
    <AriaButton
      aria-expanded={isOpen}
      {...(isOpen ? { "aria-controls": panelId } : {})}
      onPress={onToggle}
      className={cx(buttonReset, "group flex w-full min-w-0 items-start gap-2 rounded-sm text-start text-md text-fg", focusRing)}
    >
      {children}
      <ChevronRight
        size={14}
        className={cx(
          "mt-0.5 shrink-0 text-fg-3 transition-transform duration-(--dur-fast) ease-standard group-data-hovered:text-accent-text",
          isOpen && "rotate-90",
        )}
      />
    </AriaButton>
  );
}

export interface ProfileItem {
  id: string;
  title: string;
  /** Précision ou état, en mots, sous le titre. */
  meta?: string;
  description?: ReactNode;
  /** Échec, en mots, dans la couleur du texte d'erreur. */
  error?: string;
  /** Avancement, de 0 à 100 : trait fin à l'accent sous la ligne ; `meta` le dit en mots. */
  progress?: number;
  action?: ProfileAction;
  /** Demande l'utilisateur : son action est la principale. */
  isPending?: boolean;
  /** Suite de la ligne, créée au dépli. */
  details?: ReactNode;
}

function ItemRow({ item }: { item: ProfileItem }) {
  const [isOpen, setOpen] = useState(false);
  const panelId = useId();
  const head = (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="font-medium wrap-anywhere">{item.title}</span>
      {item.meta ? <span className="text-sm text-fg-2 wrap-anywhere">{item.meta}</span> : null}
    </span>
  );
  return (
    <li className="flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 items-start gap-3">
        {item.details ? (
          <div className="min-w-0 flex-1">
            <Disclosure isOpen={isOpen} onToggle={() => setOpen(!isOpen)} panelId={panelId}>
              {head}
            </Disclosure>
          </div>
        ) : (
          head
        )}
        {item.action ? (
          <Act action={item.action} variant={item.isPending ? "primary" : "secondary"} subject={item.title} />
        ) : null}
      </div>
      {item.progress === undefined ? null : (
        <span aria-hidden className="block h-0.5 overflow-hidden rounded-full bg-line">
          <span
            className="block h-full rounded-full bg-accent transition-[width] duration-(--dur-slow) ease-standard"
            style={{ width: `${Math.min(100, Math.max(0, item.progress))}%` }}
          />
        </span>
      )}
      {item.description ? <div className="min-w-0 text-sm text-fg-2 wrap-anywhere">{item.description}</div> : null}
      {item.error ? <p className="m-0 text-sm text-danger wrap-anywhere">{item.error}</p> : null}
      {item.details && isOpen ? (
        <div id={panelId} className="min-w-0 pt-1">
          {item.details}
        </div>
      ) : null}
    </li>
  );
}

function Items({ items }: { items: ReadonlyArray<ProfileItem> }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

export interface ProfileScheduleItem {
  id: string;
  /** Heure du prochain passage : « 18:00 ». Sans heure, un tiret. */
  time?: string;
  title: string;
  /** Jour, rythme ou état, en mots, à droite du nom : « demain ». */
  meta?: string;
  error?: string;
  details?: ReactNode;
}

function ScheduleRow({ item }: { item: ProfileScheduleItem }) {
  const [isOpen, setOpen] = useState(false);
  const panelId = useId();
  const body = (
    <>
      <span className={cx("w-11 shrink-0 font-semibold tabular-nums", item.time ? "text-accent-text" : "text-fg-3")}>
        {item.time ?? <span aria-hidden>–</span>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <span className="font-medium wrap-anywhere">{item.title}</span>
          {item.meta ? <span className="text-sm text-fg-2 wrap-anywhere">{item.meta}</span> : null}
        </span>
        {item.error ? <span className="text-sm text-danger wrap-anywhere">{item.error}</span> : null}
      </span>
    </>
  );
  return (
    <li className="flex min-w-0 flex-col gap-1.5">
      {item.details ? (
        <Disclosure isOpen={isOpen} onToggle={() => setOpen(!isOpen)} panelId={panelId}>
          {body}
        </Disclosure>
      ) : (
        <div className="flex min-w-0 items-start gap-2">{body}</div>
      )}
      {item.details && isOpen ? (
        <div id={panelId} className="min-w-0 ps-13">
          {item.details}
        </div>
      ) : null}
    </li>
  );
}

/** Rendez-vous : l'heure à l'accent, dans sa colonne ; le nom et le rythme à droite. */
function Schedule({ items }: { items: ReadonlyArray<ProfileScheduleItem> }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
      {items.map((item) => (
        <ScheduleRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

export interface ProfileMoreItem {
  /** Identifiant stable : il mémorise le dépli. */
  id: string;
  label: string;
  /** Résumé à droite : « 14 notes ». */
  meta?: string;
  /** Le résumé dit une panne : couleur du texte d'erreur. */
  isError?: boolean;
  /** Contenu, créé au dépli. */
  content: ReactNode;
  isDefaultOpen?: boolean;
}

function MoreRow({ item, isOpen, onToggle }: { item: ProfileMoreItem; isOpen: boolean; onToggle: () => void }) {
  const panelId = useId();
  return (
    <li className="min-w-0">
      <AriaButton
        aria-expanded={isOpen}
        {...(isOpen ? { "aria-controls": panelId } : {})}
        onPress={onToggle}
        className={cx(buttonReset, "group flex min-h-8 w-full min-w-0 items-center gap-2 text-start text-md text-fg", focusRing)}
      >
        <span className="min-w-0 flex-1 truncate group-data-hovered:text-accent-text">{item.label}</span>
        {item.meta ? (
          <span className={cx("max-w-[60%] truncate text-sm tabular-nums", item.isError ? "text-danger" : "text-fg-2")}>{item.meta}</span>
        ) : null}
        <ChevronRight
          size={14}
          className={cx(
            "shrink-0 text-fg-3 transition-transform duration-(--dur-fast) ease-standard group-data-hovered:text-accent-text",
            isOpen && "rotate-90",
          )}
        />
      </AriaButton>
      {isOpen ? (
        <div id={panelId} role="region" aria-label={item.label} className="flex min-w-0 flex-col gap-3 pt-1 pb-3">
          {item.content}
        </div>
      ) : null}
    </li>
  );
}

/** Le reste, une ligne chacun : fermé, seul son résumé se lit. Le dépli est mémorisé d'un profil à l'autre. */
function More({ label, items }: { label: string; items: ReadonlyArray<ProfileMoreItem> }) {
  const [open, setOpen] = useStoredState<Record<string, boolean>>("profile:open", {});
  return (
    <ul aria-label={label} className="m-0 flex list-none flex-col border-0 border-t border-solid border-line p-0 pt-3">
      {items.map((item) => {
        const isOpen = open[item.id] ?? item.isDefaultOpen ?? false;
        return <MoreRow key={item.id} item={item} isOpen={isOpen} onToggle={() => setOpen({ ...open, [item.id]: !isOpen })} />;
      })}
    </ul>
  );
}

export interface ProfileStat {
  id: string;
  /** Valeur mise en forme : un texte, ou un `FormattedValue`. */
  value: ReactNode;
  label: string;
}

/** Chiffres sur deux colonnes. */
function Stats({ items }: { items: ReadonlyArray<ProfileStat> }) {
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-3">
      {items.map(({ id, value, label }) => (
        <div key={id} className="flex min-w-0 flex-col-reverse justify-end">
          <dt className="text-sm text-fg-2">{label}</dt>
          <dd className="m-0 text-xl leading-tight font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const ProfilePanelMemo: MemoExoticComponent<(props: ProfilePanelProps) => ReactNode> = memo(ProfilePanelView);

/** Sous React.memo (D-572), avec ses blocs. */
export const ProfilePanel = Object.assign(ProfilePanelMemo, { Section, Items, Schedule, More, Stats });

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ProfilePanel.displayName = "ProfilePanel";
Section.displayName = "ProfilePanel.Section";
Items.displayName = "ProfilePanel.Items";
ItemRow.displayName = "ProfilePanel.ItemRow";
Schedule.displayName = "ProfilePanel.Schedule";
ScheduleRow.displayName = "ProfilePanel.ScheduleRow";
More.displayName = "ProfilePanel.More";
MoreRow.displayName = "ProfilePanel.MoreRow";
Stats.displayName = "ProfilePanel.Stats";
