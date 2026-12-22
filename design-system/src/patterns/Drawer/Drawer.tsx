/*
 * Contenu du panneau de détail d'AppShell. Spec : Drawer.spec.md.
 * Décisions : D-057 à D-061. Interrupteur : composant Toggle (D-136).
 * Forme déclarative : D-180 à D-185. Mode formulaire : D-509. Tout replier : D-510. Enregistrement automatique : D-511.
 * Indicateur d'état à gauche du titre de section : D-698.
 */
import { Children, createContext, isValidElement, useContext, useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { AutosaveStatus, useAutosave, AUTOSAVE_DELAY } from "../../lib/autosave";
import { useConfirm } from "../../components/Modal/useConfirm";
import { IconButton } from "../../components/IconButton/IconButton";
import { useReorder } from "../../lib/reorder";
import { ActionBar, type Action } from "../ActionBar/ActionBar";
import { Badge, Dot, type StatusTone } from "../../components/Badge/Badge";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { CenterMessage, ErrorBanner, ReloadBar, RetryButton } from "../../lib/results";
import { useFieldValue } from "./value";
import { isEmptyValue, useFormatValue, type ValueFormat } from "../../components/FormattedValue/FormattedValue";
import { Button } from "react-aria-components/Button";
import { Button as SocleButton } from "../../components/Button/Button";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { SettingsZoneContext } from "../../lib/edgeZone";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ChevronDown, ChevronRight, ChevronsUpDown, GripVertical } from "../../icons";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { OverflowTooltip } from "../../components/Tooltip/OverflowTooltip";
import { Toggle } from "../../components/Toggle/Toggle";
import { Breakdown, type BreakdownProps } from "../../components/Breakdown/Breakdown";
import { DateScale, type DateScaleProps } from "../../components/DateScale/DateScale";
import { initials } from "../../components/Avatar/Avatar";
import { TONE_ICON } from "../../lib/statusTone";
import { offscreenSection } from "../../lib/offscreen";

/** Une action à droite, parmi trois types (D-059). */
export type PropertyAction =
  | { type: "link"; label: string; onPress: () => void }
  | { type: "switch"; isSelected: boolean; onChange: (v: boolean) => void }
  | { type: "icon"; icon: ReactNode; label: string; onPress?: () => void; menu?: ReactNode };

export interface PropertyRowProps {
  /** Identifiant, pour mémoriser le dépliage d'une ligne qui s'ouvre. Défaut : le libellé. */
  id?: string;
  label: string;
  /** Valeur ; vide : « — » en gris. */
  value?: ReactNode;
  /** Icône facultative, alignée par section (D-057). */
  icon?: ReactNode;
  action?: PropertyAction;
  /** Contenu caché : la ligne s'ouvre sur place, avec « › » (D-060). */
  details?: ReactNode;
}

/** État court d'une section, lisible même repliée (D-183). */
export type SectionSummary = string | { label: string; tone?: StatusTone };

/**
 * Indicateur d'état d'une section (D-698) : un point coloré à gauche du titre, centré sur sa ligne. `label` est lu par
 * les lecteurs d'écran (« 1 question en attente ») ; `count`, facultatif, s'écrit en texte discret après le titre.
 */
export interface SectionIndicator {
  tone: StatusTone;
  /** Ce que dit le point, en clair : jamais une couleur seule. */
  label: string;
  /** Nombre court, après le titre, en `--fg-3` ; déjà dit par `label`. */
  count?: number;
}

export interface DrawerSectionProps {
  id: string;
  title: string;
  /** Bouton à texte en pied de section (D-059). */
  footer?: ReactNode;
  /** État court après le chevron, lisible même repliée : « 2 en retard » (D-183). */
  summary?: SectionSummary;
  /** Point d'état à gauche du titre, lisible même repliée (D-698). */
  indicator?: SectionIndicator;
  /** Actions de la section, à droite du titre, règle de la zone `section` (D-113, D-183). */
  actions?: ReadonlyArray<Action>;
  /** Repliée tant que l'utilisateur ne l'a pas ouverte ; son choix est mémorisé (D-183). */
  defaultCollapsed?: boolean;
  children?: ReactNode;
}

/** En-tête de l'objet montré (D-181). */
export interface DetailHeader {
  /** Nom de l'objet ; deux lignes au plus. */
  title: string;
  /**
   * Repère carré de 32 px avant le nom (D-811) : `true`, les initiales du nom ; ou une image, une icône, un logo de l'app.
   */
  mark?: true | ReactNode;
  /** Le chiffre de l'objet, à droite du nom : un total, un solde (D-811). Écrit selon `type`. */
  figure?: ValueFormat & { value: unknown };
  /** De quoi il s'agit, une ou deux lignes : « Mobilier de la médiathèque ». */
  subtitle?: string;
  /** État de l'objet : une icône et un mot (D-805). */
  status?: { label: string; tone?: StatusTone; icon?: ReactNode };
  /**
   * Actions sur l'objet, règle de la zone `panel` (D-811) : deux boutons à texte sous le nom, la suppression à icône au
   * bord droit, « … » au-delà.
   */
  actions?: ReadonlyArray<Action>;
}

/** Une ligne de la forme déclarative : valeur brute, mise en forme selon son type (D-182). */
export interface DetailField extends ValueFormat {
  /** Identifiant de la ligne. Défaut : le libellé. */
  id?: string;
  label: string;
  value: unknown;
  /** Ligne masquée si la valeur est vide, au lieu de « — ». */
  hideEmpty?: boolean;
  icon?: ReactNode;
  action?: PropertyAction;
  details?: ReactNode;
}

/** Une section de la forme déclarative (D-183). */
export interface DetailSection {
  id: string;
  /** Titre, qui replie la section. Sans titre (D-811), la section est un bloc simple : ce qu'elle dessine se comprend seul. */
  title?: string;
  /** Ce qui compose un total, dessiné : une barre en parts et une ligne par part (`Breakdown`, D-811). */
  breakdown?: BreakdownProps;
  /** Une échéance, dessinée entre deux dates (`DateScale`, D-811). */
  deadline?: DateScaleProps;
  /** Une note écrite par quelqu'un, avec un trait à gauche (D-811). */
  note?: string;
  fields?: ReadonlyArray<DetailField>;
  /** Contenu libre, sous les champs. Un texte devient un paragraphe. */
  content?: ReactNode;
  /** Texte quand il n'y a ni champ visible ni contenu. Défaut : « Aucune information ». */
  empty?: string;
  actions?: ReadonlyArray<Action>;
  summary?: SectionSummary;
  /** Point d'état à gauche du titre (D-698). */
  indicator?: SectionIndicator;
  defaultCollapsed?: boolean;
}

/** Mode formulaire du panneau (D-509). */
export interface DrawerForm {
  /** Envoi : bouton principal, Mod+Entrée. */
  onSubmit: () => unknown;
  /** Libellé de l'action principale : « Enregistrer », « Créer ». */
  submitLabel: string;
  /** Sans lui, ni « Annuler » ni Échap. Confirmé après une saisie (`isDirty`). */
  onCancel?: () => void;
  /** Défaut : « Annuler ». */
  cancelLabel?: string;
  /** Saisie non enregistrée : « Annuler » et Échap demandent avant de la perdre. */
  isDirty?: boolean;
  /** Envoi en cours : action principale en attente. */
  isSaving?: boolean;
  /**
   * Enregistrement automatique (D-511) : `delay` ms après la dernière saisie, si les champs sont valides, `onSave`.
   * L'état s'affiche en haut du panneau ; le pied disparaît.
   */
  autosave?: { onSave: () => unknown; delay?: number };
}

interface DetailPanelCommon {
  /** Phrase quand rien n'est sélectionné. */
  emptyMessage?: string;
  /**
   * Le panneau est un formulaire (D-509) : pied collé en bas (« Annuler », action principale), Mod+Entrée envoie,
   * Échap annule (en demandant avant de perdre une saisie).
   */
  form?: DrawerForm;
  /** Ouvre cette section et la fait défiler jusqu'à elle : lien depuis ailleurs (D-510). */
  openSectionId?: string;
  /**
   * Les sections peuvent porter un indicateur (D-698) : chaque titre garde la place du point, même sans indicateur,
   * pour que rien ne bouge quand un point apparaît ou disparaît. Sans elle, la place n'est gardée que si une section a
   * un indicateur.
   */
  sectionIndicators?: boolean;
}

/** Forme à composants : `Drawer.Section` et `PropertyRow`. */
export interface DrawerComposedProps extends DetailPanelCommon {
  /** `Drawer.Section`. Sans contenu : « Sélectionnez un élément pour voir son détail. » */
  children?: ReactNode;
  header?: never;
  sections?: never;
}

/** Forme déclarative (D-180) : le panneau dessine l'en-tête, les sections et les états. */
export interface DrawerDeclarativeProps extends DetailPanelCommon {
  children?: never;
  header?: DetailHeader;
  sections?: ReadonlyArray<DetailSection>;
  /** Chargement : squelettes sans données, barre fine avec données (D-184). */
  isLoading?: boolean;
  /** Échec du chargement : message, ou bandeau au-dessus des anciennes données (D-184). */
  hasError?: boolean;
  onRetry?: () => void;
  /** L'élément n'existe plus (D-184). */
  isNotFound?: boolean;
  /** L'utilisateur n'a pas le droit de voir l'élément : cadenas, « Vous n'avez pas accès à cet élément » (D-351). */
  isForbidden?: boolean;
  /** Textes de l'accès refusé, à la place des textes par défaut. */
  forbidden?: { title?: string; description?: string };
  /** Avec `isForbidden` : bouton « Demander l'accès ». */
  onRequestAccess?: () => void;
  /** Après la réussite d'une action de l'en-tête ou d'une section. */
  onActionDone?: (action: Action) => void;
  /** Une action a échoué ; l'app affiche la notification (D-116). */
  onActionError?: (action: Action, error: unknown) => void;
  /**
   * L'utilisateur range les sections à sa main : une poignée devant chaque titre, au survol, à glisser ; ou les flèches
   * haut et bas sur la poignée (D-399). L'ordre est mémorisé sous `orderKey`.
   */
  reorderable?: boolean;
  /** Clé de mémoire de l'ordre des sections (par exemple le type d'objet) ; défaut : un ordre commun à l'app. */
  orderKey?: string;
  /**
   * L'objet vient d'être créé (D-814) : l'en-tête puis chaque section arrivent l'un après l'autre, une fois. L'app ne le
   * donne qu'à la création, jamais pour un objet qu'on ouvre.
   */
  isArriving?: boolean;
}

export type DrawerProps = DrawerComposedProps | DrawerDeclarativeProps;

const IconColumn = createContext(false);
/** Les titres de section gardent la colonne de l'indicateur (D-698). */
const IndicatorColumn = createContext(false);
const ActionHandlers = createContext<{ onDone?: (a: Action) => void; onError?: (a: Action, e: unknown) => void }>({});

/** État replié des sections, partagé par le panneau pour « Tout replier » (D-510). */
const SectionsState = createContext<{ closed: Record<string, boolean>; setClosed: (v: Record<string, boolean>) => void } | null>(null);

/** « Tout replier » apparaît dès 3 sections (D-510). */
const COLLAPSE_ALL_FROM = 3;

/** « Tout replier » rangé dans la ligne de l'en-tête de l'objet, quand il y en a un (D-528). */
const HeaderControls = createContext<ReactNode>(null);

export function Drawer(props: DrawerProps) {
  const declarative = props.header !== undefined || props.sections !== undefined || "isLoading" in props || "hasError" in props || "isNotFound" in props || "isForbidden" in props;
  const sectionList: ReadonlyArray<Pick<DrawerSectionProps, "id" | "defaultCollapsed" | "indicator"> & { title?: string }> = declarative
    ? ((props as DrawerDeclarativeProps).sections ?? [])
    : Children.toArray((props as DrawerComposedProps).children)
        .filter((c) => isValidElement<DrawerSectionProps>(c) && c.type === Section)
        .map((c) => (c as React.ReactElement<DrawerSectionProps>).props);
  const sectionIds = sectionList.filter((s) => s.title !== undefined).map((s) => ({ id: s.id, defaultCollapsed: Boolean(s.defaultCollapsed) }));
  const indicatorColumn = Boolean(props.sectionIndicators) || sectionList.some((s) => s.indicator !== undefined);
  return (
    <DrawerFrame
      form={props.form}
      openSectionId={props.openSectionId}
      sectionIds={sectionIds}
      indicatorColumn={indicatorColumn}
      hasHeader={declarative && (props as DrawerDeclarativeProps).header !== undefined}
    >
      {declarative ? <Declarative {...(props as DrawerDeclarativeProps)} /> : <Composed {...(props as DrawerComposedProps)} />}
    </DrawerFrame>
  );
}

function Composed({ children, emptyMessage }: DrawerComposedProps) {
  const m = useMessages();
  if (!children || Children.count(children) === 0)
    return <p className="m-0 p-8 text-center text-fg-3">{emptyMessage ?? m.detailEmpty}</p>;
  return <div className="font-sans text-md text-fg [--drawer-pad:var(--pad)]">{children}</div>;
}

/** Cadre du panneau : état des sections, « Tout replier », mode formulaire et enregistrement automatique (D-509 à D-511). */
function DrawerFrame({
  form,
  openSectionId,
  sectionIds,
  indicatorColumn,
  hasHeader,
  children,
}: {
  form: DrawerForm | undefined;
  openSectionId: string | undefined;
  sectionIds: { id: string; defaultCollapsed: boolean }[];
  indicatorColumn: boolean;
  hasHeader: boolean;
  children: ReactNode;
}) {
  const m = useMessages();
  const confirm = useConfirm();
  const [closed, setClosed] = useStoredState<Record<string, boolean>>("detail:sections", {});
  const rootRef = useRef<HTMLFormElement & HTMLDivElement>(null);
  const isOpen = (s: { id: string; defaultCollapsed: boolean }) => !(closed[s.id] ?? s.defaultCollapsed);
  const anyOpen = sectionIds.some(isOpen);
  const toggleAll = () => setClosed({ ...closed, ...Object.fromEntries(sectionIds.map((s) => [s.id, anyOpen])) });

  // Lien vers une section : elle s'ouvre et vient à l'écran (D-510).
  const closedRef = useRef(closed);
  closedRef.current = closed;
  useEffect(() => {
    if (!openSectionId) return;
    if (closedRef.current[openSectionId] !== false) setClosed({ ...closedRef.current, [openSectionId]: false });
    requestAnimationFrame(() =>
      rootRef.current?.querySelectorAll<HTMLElement>("[data-section-id]").forEach((el) => {
        if (el.dataset.sectionId === openSectionId) el.scrollIntoView({ block: "start" });
      }),
    );
  }, [openSectionId, setClosed]);

  const auto = form?.autosave;
  const saver = useAutosave(() => auto?.onSave(), rootRef, auto?.delay ?? AUTOSAVE_DELAY);
  const collapseAll =
    sectionIds.length >= COLLAPSE_ALL_FROM ? <IconButton icon={<ChevronsUpDown />} label={anyOpen ? m.collapseAll : m.expandAll} onPress={toggleAll} /> : null;
  // Avec un en-tête d'objet, « Tout replier » va dans sa ligne, à droite du titre : pas de ligne à part (D-528).
  const inTop = hasHeader ? null : collapseAll;
  const top =
    inTop || auto ? (
      <div className="flex min-h-8 items-center justify-end gap-2 px-(--pad) pt-1.5">
        {auto && <AutosaveStatus state={saver.state} onRetry={() => void saver.retry()} />}
        {inTop}
      </div>
    ) : null;

  const state = (
    <SectionsState.Provider value={{ closed, setClosed }}>
      <HeaderControls.Provider value={hasHeader ? collapseAll : null}>
        {/* Le panneau a sa propre marge : une `ListPage` y garde la sienne, même ouverte d'une rubrique pleine (D-671). */}
        <SettingsZoneContext.Provider value={false}>
          <IndicatorColumn.Provider value={indicatorColumn}>{children}</IndicatorColumn.Provider>
        </SettingsZoneContext.Provider>
      </HeaderControls.Provider>
    </SectionsState.Provider>
  );
  if (!form)
    return (
      <div ref={rootRef}>
        {top}
        {state}
      </div>
    );

  const cancel = async () => {
    if (!form.onCancel) return;
    if (form.isDirty && !(await confirm({ title: m.discardTitle, message: m.discardMessage, confirmLabel: m.discard, tone: "danger" }))) return;
    form.onCancel();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.defaultPrevented) return;
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (!auto) rootRef.current?.requestSubmit();
      else void saver.retry();
    } else if (e.key === "Escape" && form.onCancel) {
      e.preventDefault();
      e.stopPropagation();
      void cancel();
    }
  };
  return (
    <form
      ref={rootRef}
      noValidate={Boolean(auto)}
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void form.onSubmit();
      }}
      onKeyDown={onKeyDown}
      {...(auto ? { onInputCapture: saver.schedule, onChangeCapture: saver.schedule } : {})}
      aria-busy={form.isSaving || undefined}
      className="flex min-h-full flex-col"
    >
      {top}
      <div className="flex-1">{state}</div>
      {!auto && (
        // Pied collé en bas du panneau (D-509) : « Annuler » puis l'action principale.
        <footer className="sticky bottom-0 z-10 flex items-center justify-end gap-2 border-t border-line bg-surface px-(--pad) py-2.5">
          {form.onCancel && (
            <SocleButton size="sm" onPress={() => void cancel()} isDisabled={Boolean(form.isSaving)}>
              {form.cancelLabel ?? m.cancel}
            </SocleButton>
          )}
          <SocleButton size="sm" type="submit" variant="primary" isPending={Boolean(form.isSaving)}>
            {form.submitLabel}
          </SocleButton>
        </footer>
      )}
    </form>
  );
}

/* ---------- Forme déclarative (D-180 à D-184) ---------- */
function Declarative({ header, sections, isLoading, hasError, onRetry, isNotFound, isForbidden, forbidden, onRequestAccess, emptyMessage, onActionDone, onActionError, reorderable = false, orderKey, isArriving = false }: DrawerDeclarativeProps) {
  const m = useMessages();
  // Ordre des sections choisi par l'utilisateur (D-399) : les sections connues dans cet ordre, les nouvelles à leur place.
  const [order, setOrder] = useStoredState<string[]>(`detail:order:${orderKey ?? "default"}`, []);
  const sorted = useMemo(() => {
    const list = [...(sections ?? [])];
    if (!reorderable || !order.length) return list;
    const rank = new Map(order.map((id, index) => [id, index]));
    return list
      .map((section, index) => ({ section, index }))
      .sort((a, b) => (rank.get(a.section.id) ?? a.index + order.length) - (rank.get(b.section.id) ?? b.index + order.length))
      .map(({ section }) => section);
  }, [sections, order, reorderable]);
  const [moved, setMoved] = useState("");
  const { scope, ordered, draggedId, startDrag, move } = useReorder(sorted, reorderable ? (ids) => setOrder(ids) : undefined, (id, list) => {
    const section = list.find((s) => s.id === id);
    if (section) setMoved(m.sectionMoved(section.title ?? "", list.findIndex((s) => s.id === id) + 1, list.length));
  });
  // Accès refusé : passe avant tout autre état, sans montrer de donnée (D-351).
  if (isForbidden)
    return (
      <div className="font-sans">
        <EmptyState
          size="compact"
          variant="forbidden"
          title={forbidden?.title ?? m.forbiddenItem}
          description={forbidden?.description ?? m.forbiddenText}
          {...(onRequestAccess ? { action: <SocleButton size="sm" onPress={onRequestAccess}>{m.requestAccess}</SocleButton> } : {})}
        />
      </div>
    );
  const hasData = header !== undefined || sections !== undefined;
  if (hasError && !hasData)
    return <CenterMessage alert title={m.detailLoadErrorTitle} text={m.detailLoadErrorText} action={<RetryButton onRetry={onRetry} />} />;
  if (isLoading && !hasData) return <DetailSkeleton />;
  if (isNotFound)
    return (
      <div className="font-sans">
        <EmptyState size="compact" title={m.detailNotFoundTitle} description={m.detailNotFoundText} />
      </div>
    );
  if (!hasData) return <p className="m-0 p-8 text-center font-sans text-fg-3">{emptyMessage ?? m.detailEmpty}</p>;
  const handlers = { ...(onActionDone ? { onDone: onActionDone } : {}), ...(onActionError ? { onError: onActionError } : {}) };
  return (
    <ActionHandlers.Provider value={handlers}>
      {/* `relative` : le texte masqué (`sr-only`, en position absolue) reste dans le Drawer, donc dans le défilement de sa zone (D-630). */}
      <div className={cx("relative font-sans text-md text-fg [--drawer-pad:20px]", isArriving && "socle-arrive")}>
        {isLoading && <ReloadBar />}
        {header && <Header header={header} />}
        {hasError && (
          <div className="px-(--pad)">
            <ErrorBanner onRetry={onRetry} message={m.detailNotUpdated} />
          </div>
        )}
        {ordered.map((s, index) => (
          <DeclarativeSection
            key={s.id}
            section={s}
            {...(s.title === undefined && ordered[index + 1]?.title !== undefined ? { divided: true } : {})}
            {...(reorderable && ordered.length > 1
              ? {
                  sortable: {
                    scope,
                    dragged: draggedId === s.id,
                    handle: (
                      <button
                        type="button"
                        aria-label={m.sectionMove(s.title ?? "", index + 1, ordered.length)}
                        aria-keyshortcuts="ArrowUp ArrowDown"
                        className="socle-btn -mr-1 inline-grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-fg-3 opacity-0 group-hover/section:opacity-100 hover:text-fg focus-visible:opacity-100 focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid"
                        onPointerDown={(event) => {
                          const frame = event.currentTarget.closest<HTMLElement>("section");
                          if (frame) startDrag(event, s.id, frame);
                        }}
                        onKeyDown={(event) => {
                          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                          event.preventDefault();
                          move(s.id, event.key === "ArrowUp" ? -1 : 1);
                        }}
                      >
                        <GripVertical size={14} />
                      </button>
                    ),
                  },
                }
              : {})}
          />
        ))}
        {reorderable && (
          <span role="status" className="sr-only">
            {moved}
          </span>
        )}
      </div>
    </ActionHandlers.Provider>
  );
}

function DetailSkeleton() {
  const widths = ["70%", "45%", "85%", "60%", "40%", "75%"];
  return (
    <SkeletonGroup>
      <div className="px-(--pad) pt-4 pb-2">
        <Skeleton width="70%" height={14} />
        <div className="mt-4 flex flex-col">
          {widths.map((w, i) => (
            <div key={i} className="flex h-(--row-h) items-center gap-2">
              <span className="w-24 shrink-0">
                <Skeleton width={72} />
              </span>
              <Skeleton width={w} />
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
}

function Header({ header }: { header: DetailHeader }) {
  const { onDone, onError } = useContext(ActionHandlers);
  const controls = useContext(HeaderControls);
  const text = useFormatValue();
  const { title, subtitle, status, actions, mark, figure } = header;
  const hasFigure = figure !== undefined && !isEmptyValue(figure.value);
  const below = Boolean(subtitle || status || (actions && actions.length > 0));
  return (
    <>
      {/* Le nom et son chiffre restent en haut ; le reste défile avec le contenu (D-811). */}
      <div className={cx("sticky top-0 z-[2] bg-surface px-(--drawer-pad) pt-(--drawer-pad)", below ? "pb-2" : "border-b border-line pb-3")}>
        <div className="flex items-center gap-[11px]">
          {mark !== undefined && mark !== null && mark !== false && (
            <span aria-hidden className="inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-[7px] bg-track text-xs font-semibold text-accent-text [&>img]:size-full [&>img]:object-cover [&>svg]:size-4">
              {mark === true ? initials(title) : mark}
            </span>
          )}
          <h2 className="m-0 min-w-0 flex-1 text-lg leading-[22px] font-heading break-words">
            <OverflowTooltip text={title} textClass="line-clamp-2" />
          </h2>
          {hasFigure && <span className="shrink-0 text-[19px] leading-[22px] font-semibold tracking-[-0.01em] whitespace-nowrap tabular-nums">{text(figure.value, figure)}</span>}
          {controls}
        </div>
      </div>
      {below && (
        <div className="flex flex-col gap-3 border-b border-line px-(--drawer-pad) pt-1 pb-4">
          {(subtitle || status) && (
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-fg">
              {subtitle && <OverflowTooltip text={subtitle} textClass="line-clamp-2" />}
              {status && (
                <Badge tone={status.tone ?? "neutral"} icon={status.icon ?? TONE_ICON[status.tone ?? "neutral"]}>
                  {status.label}
                </Badge>
              )}
            </div>
          )}
          {actions && actions.length > 0 && <ActionBar actions={actions} zone="panel" subject={title} {...(onDone ? { onDone } : {})} {...(onError ? { onError } : {})} />}
        </div>
      )}
    </>
  );
}

interface Sortable {
  scope: string;
  dragged: boolean;
  handle: ReactNode;
}

/** `divided` : bloc sans titre suivi d'une section titrée ; un trait les sépare. */
function DeclarativeSection({ section, sortable, divided = false }: { section: DetailSection; sortable?: Sortable; divided?: boolean }) {
  const m = useMessages();
  const fieldValue = useFieldValue();
  const { id, title, fields, content, empty, actions, summary, indicator, defaultCollapsed, breakdown, deadline, note } = section;
  const rows = (fields ?? []).filter((f) => !(f.hideEmpty && isEmptyValue(f.value)));
  const hasContent = content !== undefined && content !== null && content !== "" && content !== false;
  // Ce qui se compare ou se mesure se dessine, avant les lignes (D-811).
  const drawn =
    breakdown || deadline || note ? (
      <div className="flex flex-col gap-6 py-1">
        {breakdown && <Breakdown {...breakdown} />}
        {deadline && <DateScale {...deadline} />}
        {note && <p className="m-0 border-0 border-s-2 border-solid border-track ps-3 break-words whitespace-pre-line text-fg">{note}</p>}
      </div>
    ) : null;
  const property = (f: DetailField) => (
    <PropertyRow
      key={f.id ?? f.label}
      {...(f.id ? { id: f.id } : {})}
      label={f.label}
      value={isEmptyValue(f.value) ? undefined : fieldValue(f)}
      {...(f.icon ? { icon: f.icon } : {})}
      {...(f.action ? { action: f.action } : {})}
      {...(f.details ? { details: f.details } : {})}
    />
  );
  const free = hasContent && (typeof content === "string" ? <p className="m-0 py-1 break-words whitespace-pre-line text-fg">{content}</p> : <div className="py-1">{content}</div>);
  if (title === undefined)
    return (
      <section data-section-id={id} {...(sortable ? { "data-sortable-id": id, "data-sortable-scope": sortable.scope } : {})} className={cx("group/section relative px-(--drawer-pad) py-4", divided && "border-b border-line", offscreenSection, sortable?.dragged && "opacity-40")}>
        {sortable && <span className="absolute top-1 right-2">{sortable.handle}</span>}
        {drawn}
        {rows.length > 0 && (
          <IconColumn.Provider value={rows.some((f) => f.icon !== undefined)}>
            <dl className="m-0">{rows.map(property)}</dl>
          </IconColumn.Provider>
        )}
        {free}
        {rows.length === 0 && !hasContent && !drawn && <p className="m-0 py-1 text-fg-3">{empty ?? m.detailSectionEmpty}</p>}
      </section>
    );
  return (
    <SectionFrame
      id={id}
      title={title}
      {...(sortable ? { sortable } : {})}
      {...(actions ? { actions } : {})}
      {...(summary !== undefined ? { summary } : {})}
      {...(indicator ? { indicator } : {})}
      {...(defaultCollapsed ? { defaultCollapsed } : {})}
      before={drawn}
      after={
        <>
          {free}
          {rows.length === 0 && !hasContent && !drawn && <p className="m-0 py-1 text-fg-3">{empty ?? m.detailSectionEmpty}</p>}
        </>
      }
    >
      {rows.map(property)}
    </SectionFrame>
  );
}

/* ---------- Section : repliable, état mémorisé (D-061, D-183) ---------- */
function Section(props: DrawerSectionProps) {
  return <SectionFrame {...props} />;
}

/** `after` : contenu libre et texte vide de la forme déclarative, hors de la liste `dl`. */
function SectionFrame({ id, title, footer, summary, indicator, actions, defaultCollapsed = false, children, before, after, sortable }: DrawerSectionProps & { before?: ReactNode; after?: ReactNode; sortable?: Sortable }) {
  const [ownClosed, setOwnClosed] = useStoredState<Record<string, boolean>>("detail:sections", {});
  // Dans un panneau, l'état est partagé (Tout replier, D-510).
  const shared = useContext(SectionsState);
  const closed = shared?.closed ?? ownClosed;
  const setClosed = shared?.setClosed ?? setOwnClosed;
  const { onDone, onError } = useContext(ActionHandlers);
  const open = !(closed[id] ?? defaultCollapsed);
  const headId = useId();
  const bodyId = useId();
  const stateId = useId();
  // Hors d'un Drawer (section seule), la colonne n'existe que si la section a un indicateur.
  const indicatorColumn = useContext(IndicatorColumn) || indicator !== undefined;
  const anyIcon = Children.toArray(children).some((c) => isValidElement<PropertyRowProps>(c) && Boolean(c.props.icon));
  const sum = typeof summary === "string" ? { label: summary } : summary;
  return (
    <section
      aria-labelledby={headId}
      data-section-id={id}
      {...(sortable ? { "data-sortable-id": id, "data-sortable-scope": sortable.scope } : {})}
      className={cx("group/section border-b border-line px-(--drawer-pad) pt-3 pb-2.5 last:border-b-0", offscreenSection, sortable?.dragged && "opacity-40")}
    >
      <div className="mb-1 flex h-6 min-w-0 items-center gap-1.5">
        {/* En-tête d'accordéon (APG) : le bouton est dans un titre de niveau 3, sous le titre de l'objet (h2). */}
        <h3 className="m-0 flex min-w-0 text-[length:inherit] leading-[inherit] font-[inherit]">
          <Button
            id={headId}
            aria-expanded={open}
            aria-controls={bodyId}
            {...(indicator ? { "aria-describedby": stateId } : {})}
            onPress={() => setClosed({ ...closed, [id]: open })}
            className={cx(buttonReset, "flex h-6 min-w-0 items-center gap-1 rounded-sm text-sm text-fg-3 data-hovered:text-fg-2", focusRing)}
          >
            {/* Colonne du point (D-698) : gardée vide sans indicateur, pour que les titres restent alignés et que rien ne bouge. */}
            {indicatorColumn && (
              <span data-section-indicator={indicator?.tone ?? ""} className="mr-0.5 inline-flex w-[7px] shrink-0 items-center justify-center">
                {indicator && <Dot tone={indicator.tone} />}
              </span>
            )}
            <span className="truncate">{title}</span>
            {indicator?.count !== undefined && (
              <span aria-hidden="true" className="shrink-0 tabular-nums">
                {indicator.count}
              </span>
            )}
            <ChevronDown size={12} className={cx("shrink-0", !open && "-rotate-90")} />
          </Button>
        </h3>
        {indicator && (
          <span id={stateId} className="sr-only">
            {indicator.label}
          </span>
        )}
        {sum && <Badge {...(sum.tone ? { tone: sum.tone } : {})}>{sum.label}</Badge>}
        {/* Actions puis poignée de rangement, au bord droit : le titre reste aligné à gauche (D-399). */}
        {((actions && actions.length > 0) || sortable) && (
          <span className="ml-auto flex items-center gap-1">
            {actions && actions.length > 0 && (
              <ActionBar actions={actions} zone="section" subject={title} {...(onDone ? { onDone } : {})} {...(onError ? { onError } : {})} />
            )}
            {sortable?.handle}
          </span>
        )}
      </div>
      {/* Toujours présent, pour que `aria-controls` vise un élément ; vide quand la section est repliée. */}
      <div id={bodyId} hidden={!open}>
        {open && (
          <>
            {before}
            {Children.count(children) > 0 && (
              <IconColumn.Provider value={anyIcon}>
                <dl className="m-0">{children}</dl>
              </IconColumn.Provider>
            )}
            {after}
            {footer && <div className="pt-1.5 pb-0.5">{footer}</div>}
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- Ligne de propriété : deux colonnes alignées (D-058) ---------- */
const actionBox = "flex h-[calc(4px+var(--fs-md)*var(--lh))] shrink-0 items-center"; // centré sur la 1re ligne (D-060)

function Action({ action, label }: { action: PropertyAction; label: string }) {
  if (action.type === "link")
    return (
      <Button onPress={action.onPress} aria-label={`${action.label} : ${label}`} className={cx(buttonReset, "rounded-sm px-1 text-sm text-accent-text data-hovered:underline", focusRing)}>
        {action.label}
      </Button>
    );
  if (action.type === "switch")
    return (
      <Toggle hideLabel isSelected={action.isSelected} onChange={action.onChange}>
        {label}
      </Toggle>
    );
  const button = (
    <Tooltip content={action.label}>
      <Button
        aria-label={action.label}
        {...(action.onPress ? { onPress: action.onPress } : {})}
        className={cx(buttonReset, "inline-grid size-[22px] place-items-center rounded-sm text-fg-2 data-hovered:bg-hover data-hovered:text-fg [&>svg]:size-3.5", focusRing)}
      >
        {action.icon}
      </Button>
    </Tooltip>
  );
  return action.menu ? (
    <DropdownMenu label={action.label} placement="bottom end" trigger={button}>
      {action.menu}
    </DropdownMenu>
  ) : (
    button
  );
}

export function PropertyRow({ id, label, value, icon, action, details }: PropertyRowProps) {
  const iconColumn = useContext(IconColumn);
  const [openRows, setOpenRows] = useStoredState<Record<string, boolean>>("detail:rows", {});
  const key = id ?? label;
  const expanded = Boolean(details) && Boolean(openRows[key]);
  const empty = value === undefined || value === null || value === "";
  // Dans un bouton, dt et dd ne sont pas permis : on garde des span.
  const Term = details ? "span" : "dt";
  const Def = details ? "span" : "dd";
  const cells = (
    <>
      {iconColumn && <span className="mt-[3px] inline-grid w-4 shrink-0 place-items-start self-start text-fg-2">{icon}</span>}
      <Term className="w-24 shrink-0 self-start pt-0.5 text-fg-2">{label}</Term>
      <Def className={cx("m-0 min-w-0 flex-1 self-start pt-0.5 break-words hyphens-auto", empty ? "text-fg-3" : "text-fg")}>
        {empty ? "—" : typeof value === "string" ? <OverflowTooltip text={value} textClass="line-clamp-3" /> : value}
      </Def>
    </>
  );
  if (details) {
    return (
      <div>
        <Button
          aria-expanded={expanded}
          onPress={() => setOpenRows({ ...openRows, [key]: !expanded })}
          className={cx(buttonReset, "-mx-2 flex min-h-(--row-h) w-[calc(100%+16px)] cursor-default items-start gap-2 rounded-md px-2 py-1 text-left data-hovered:bg-hover", focusRing)}
        >
          {cells}
          <span className={cx(actionBox, "text-fg-3")}>
            <ChevronRight size={14} className={cx(expanded && "rotate-90")} />
          </span>
        </Button>
        {expanded && <div className="ml-6 pb-1.5 text-sm text-fg-2">{details}</div>}
      </div>
    );
  }
  return (
    <div className="flex min-h-(--row-h) items-start gap-2 py-1">
      {cells}
      {action && (
        <span className={actionBox}>
          <Action action={action} label={label} />
        </span>
      )}
    </div>
  );
}

Drawer.Section = Section;
Drawer.Row = PropertyRow;

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Drawer.displayName = "Drawer";
PropertyRow.displayName = "PropertyRow";
Object.assign(Section, { displayName: "Drawer.Section" });
