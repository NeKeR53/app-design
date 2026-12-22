/*
 * Travail de l'agent. Spec : AgentActivity.spec.md. Décisions : D-741, D-743 (remplacent D-376, D-390, D-391, D-394, D-471).
 * `ActivityGroup` : une seule ligne de 28 px, pour 3 actions comme pour 70. En cours : neuf carrés, l'action, le temps.
 * Fini : une icône et un nombre par sorte, puis la durée. Un clic ouvre la liste, qui défile ; une action s'ouvre sur
 * place, son visuel dessous, une seule à la fois, sans quitter la conversation.
 * D-446 : `ActivityGroup exchange`, l'échange direct entre deux agents.
 */
import { Children, memo, type MemoExoticComponent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Square } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useElapsed, useSteady } from "../../lib/steady";
import { useMessages } from "../../provider/SocleProvider";
import { Button as SocleButton } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Link } from "../Link/Link";
import { WorkSquares } from "../WorkSquares/WorkSquares";
import { ActivityVisual } from "./ActivityVisual";
import { AgentRow, agentName } from "./AgentRow";
import { type ActivityKind, type ActivityStatus, Chevron, KIND_ICON, KIND_MOVE, WorkCounts, WorkLine } from "./WorkLine";

export type { ActivityKind, ActivityStatus } from "./WorkLine";

/** Fait montré au dépli d'une délégation : « Mission », « Cible », « Modèle » (D-444). */
export interface ActivityFact {
  label: string;
  value: ReactNode;
}

export interface AgentActivityProps {
  /** Sorte d'action, qui choisit l'icône et le mouvement des neuf carrés. Défaut : `other`. */
  kind?: ActivityKind;
  /** Verbe : « Lit », « Modifie », « Lance ». */
  verb: string;
  /** Objet de l'action : un fichier, un motif, une commande, le nom de l'agent. */
  object?: string;
  /** `running`, `done` (défaut), `error` : « Échec » en rouge ; `stopped` : « Arrêté ». */
  status?: ActivityStatus;
  /** Durée de l'action, au bout de sa ligne. */
  durationMs?: number;
  /** Icône à la place de celle de la sorte : l'`Avatar` de l'agent à qui le travail est confié. */
  visualIcon?: ReactNode;
  /** Ce que l'action a donné, dessiné sous sa ligne : un `ActivityVisual`, ou un contenu de l'app (D-743). */
  visual?: ReactNode;
  /** Sortie en texte, quand il n'y a pas de `visual`. */
  detail?: string;
  /** Pièces produites par l'action (vignettes, fichiers), sous le visuel. */
  attachments?: ReactNode;
  /** Ouvre l'objet ailleurs (le fichier entier) : un lien, en tête du détail. Le clic sur la ligne reste sur place. */
  onObjectPress?: () => void;
  /** Délégation : faits montrés au dépli, dans l'ordre (« Mission », « Cible », « Modèle ») (D-444). */
  facts?: ActivityFact[];
  /** Délégation : « Ouvrir l'agent » au dépli (D-444). */
  onOpenAgent?: () => void;
}

/** Action d'un groupe : mêmes champs qu'une ligne, avec un identifiant stable. */
export interface ActivityItem extends AgentActivityProps {
  id: string;
}

/** Échange direct entre deux agents (D-446). */
export interface ActivityExchange {
  /** Les deux agents, dans l'ordre du premier message. */
  agents: [string, string];
  /** Nombre de messages. Défaut : le nombre d'enfants. */
  count?: number;
  /** « Arrêter l'échange » : icône d'arrêt pleine au bout de l'en-tête (D-437). Sans elle, pas d'action. */
  onStop?: () => void;
}

export interface ActivityGroupProps {
  /** Actions, dans l'ordre. Facultatif avec `exchange`. */
  items?: readonly ActivityItem[];
  /**
   * L'agent travaille encore à cette suite : entre deux actions, les carrés réfléchissent et la dernière action reste.
   * Défaut : une action tourne.
   */
  isRunning?: boolean;
  /** Début du travail : sert au temps écoulé, pendant. */
  startedAt?: number | Date;
  /** Durée du travail, une fois fini. */
  durationMs?: number;
  /** Liste ouverte au premier affichage. Défaut : fermée. */
  defaultExpanded?: boolean;
  /** Échange direct entre deux agents : en-tête à deux noms, les `AgentMessage` des enfants dessous (D-446). */
  exchange?: ActivityExchange;
  /** Avec `exchange` : les `AgentMessage` de l'échange, dans l'ordre. */
  children?: ReactNode;
}

/** L'action affichée change au plus toutes les 600 ms : des actions très courtes ne font pas clignoter la ligne. */
const STEADY_MS = 600;

const titleOf = ({ verb, object }: AgentActivityProps) => (object ? `${verb} ${object}` : verb);

function hasDetail({ visual, detail, attachments, facts, onObjectPress, object, onOpenAgent }: AgentActivityProps): boolean {
  return Boolean(visual || detail?.trim() || attachments || facts?.length || onOpenAgent || (object && onObjectPress));
}

/** Détail d'une action : lien vers l'objet, visuel ou texte, pièces, faits, « Ouvrir l'agent ». */
function Detail({ item, id }: { item: AgentActivityProps; id: string }) {
  const m = useMessages();
  const { visual, detail, attachments, facts, object, onObjectPress, onOpenAgent } = item;
  const title = titleOf(item);
  const text = visual ? undefined : detail?.trim() ? detail : undefined;
  return (
    <div
      id={id}
      role="region"
      aria-label={m.activityDetail(title)}
      data-activity-detail=""
      className="socle-box mt-1 me-2 mb-2.5 ms-8 flex min-w-0 flex-col gap-2 rounded-[7px] border border-line bg-soft px-3 py-2.5 text-sm leading-5 text-fg"
    >
      {object && onObjectPress && (
        <span className="min-w-0 truncate">
          <Link onPress={onObjectPress}>{object}</Link>
        </span>
      )}
      {visual}
      {text && <ActivityVisual type="lines" text={text} label={m.activityToggle(title)} />}
      {facts && facts.length > 0 && (
        <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
          {facts.map((f) => (
            <div key={f.label} className="contents">
              <dt className="text-fg-2">{f.label}</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {attachments && (
        <div role="group" aria-label={m.activityAttachments(title)} data-activity-attachments="" className="flex min-w-0 flex-wrap gap-2">
          {attachments}
        </div>
      )}
      {onOpenAgent && (
        <div>
          <SocleButton size="sm" onPress={onOpenAgent}>
            {m.agentOpen}
          </SocleButton>
        </div>
      )}
    </div>
  );
}

const rowLine = "socle-box flex h-[26px] w-full min-w-0 items-center gap-2.5 rounded-[5px] px-2 text-start text-sm text-fg-2";

/** Une action : icône, verbe et objet, durée ; son détail s'ouvre dessous. */
function RowView({ item, open, onToggle }: { item: AgentActivityProps; open: boolean; onToggle: () => void }) {
  const m = useMessages();
  const panel = useId();
  const root = useRef<HTMLDivElement>(null);
  const { kind = "other", status = "done", verb, object, durationMs, visualIcon } = item;
  const Icon = KIND_ICON[kind];
  const title = titleOf(item);
  // Le détail ouvert sous la saisie ou sous le bord de la liste : juste ce qu'il faut de défilement pour le voir.
  useEffect(() => {
    if (open) root.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  const content = (
    <>
      {visualIcon ?? <Icon size={14} />}
      <span className="min-w-0 flex-1 truncate" title={title}>
        {verb}
        {object && (
          <>
            {" "}
            <span className={kind === "delegate" ? agentName : undefined}>{object}</span>
          </>
        )}
      </span>
      {status === "error" ? (
        <span className="shrink-0 font-medium text-danger">{m.activityFailed}</span>
      ) : status === "stopped" ? (
        <span className="shrink-0 font-medium text-fg-3">{m.activityStopped}</span>
      ) : (
        <span className="sr-only">{status === "running" ? m.activityRunning : m.activityDone}</span>
      )}
      {durationMs !== undefined && durationMs >= 1000 && <span className="shrink-0 text-fg-3 tabular-nums">{m.workDuration(Math.round(durationMs / 1000))}</span>}
    </>
  );
  return (
    <div ref={root} data-activity={status} data-activity-kind={kind} className="min-w-0 font-sans">
      {hasDetail(item) ? (
        <Button
          aria-expanded={open}
          {...(open ? { "aria-controls": panel } : {})}
          onPress={onToggle}
          className={cx(buttonReset, rowLine, "group/row cursor-default data-hovered:bg-hover data-hovered:text-fg", open && "text-fg", focusRing)}
        >
          {content}
          <Chevron open={open} group="row" />
        </Button>
      ) : (
        <div className={rowLine}>{content}</div>
      )}
      {open && <Detail id={panel} item={item} />}
    </div>
  );
}

/** Ligne d'un groupe : elle ne se redessine que si son action ou son ouverture change (D-572). */
const GroupRow = memo(function GroupRow({ item, open, onToggle }: { item: ActivityItem; open: boolean; onToggle: (id: string) => void }) {
  return (
    <li className="min-w-0">
      <RowView item={item} open={open} onToggle={() => onToggle(item.id)} />
    </li>
  );
});

function AgentActivityView(props: AgentActivityProps): ReactNode {
  const [open, setOpen] = useState(false);
  return <RowView item={props} open={open} onToggle={() => setOpen(!open)} />;
}

/** Une action de l'agent, seule sur une ligne ; son détail s'ouvre dessous. */
export const AgentActivity: MemoExoticComponent<(props: AgentActivityProps) => ReactNode> = memo(AgentActivityView);

/** Liste des actions : 212 px au plus, 360 px quand un détail est ouvert ; elle suit l'action en cours, en bas. */
function ActivityList({ id, items, label, isRunning }: { id: string; items: readonly ActivityItem[]; label: string; isRunning: boolean }) {
  const list = useRef<HTMLOListElement>(null);
  const atBottom = useRef(isRunning);
  const [opened, setOpened] = useState<string>();
  const [toggle] = useState(() => (itemId: string) => setOpened((current) => (current === itemId ? undefined : itemId)));
  const count = items.length;
  useLayoutEffect(() => {
    const el = list.current;
    if (el && count && atBottom.current && opened === undefined) el.scrollTop = el.scrollHeight;
  }, [count, opened]);
  return (
    <div className="socle-unfold">
      <ol
        ref={list}
        id={id}
        aria-label={label}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = isRunning && el.scrollHeight - el.scrollTop - el.clientHeight < 30;
        }}
        className={cx(
          "relative mt-1 mb-1.5 box-border list-none overflow-y-auto border-0 border-s-2 border-solid border-track py-0 ps-[7px] transition-[max-height] duration-[var(--dur-slow)]",
          opened === undefined ? "max-h-[212px]" : "max-h-[360px]",
        )}
      >
        {items.map((item) => (
          <GroupRow key={item.id} item={item} open={opened === item.id} onToggle={toggle} />
        ))}
      </ol>
    </div>
  );
}

function WorkGroup({ items = [], isRunning, startedAt, durationMs, defaultExpanded = false }: ActivityGroupProps) {
  const m = useMessages();
  const panel = useId();
  const [open, setOpen] = useState(defaultExpanded);
  const active = items.filter((item) => item.status === "running").at(-1);
  const live = isRunning ?? active !== undefined;
  const shownId = useSteady((active ?? items.at(-1))?.id, STEADY_MS);
  const elapsed = useElapsed(live ? startedAt : undefined);
  if (!items.length) return null;
  const shown = items.find((item) => item.id === shownId) ?? items.at(-1);
  const count = (status: ActivityStatus) => items.filter((item) => item.status === status).length;
  const seconds = live ? (startedAt === undefined ? undefined : elapsed) : durationMs === undefined ? undefined : Math.max(0, Math.round(durationMs / 1000));
  const time = seconds ? m.workDuration(seconds) : undefined;
  const summary = [m.activityGroup(items.length, live ? Math.max(1, count("running")) : 0, count("error"), count("stopped")), live ? undefined : time].filter(Boolean).join(" · ");
  return (
    <div data-activity-group="" data-running={live || undefined} className="min-w-0 font-sans">
      <WorkLine label={summary} isOpen={open} panelId={panel} isLive={live} onToggle={() => setOpen(!open)}>
        {live ? (
          <>
            <WorkSquares move={active ? KIND_MOVE[shown?.kind ?? "other"] : "turn"} />
            <span className="h-[22px] min-w-0 overflow-hidden leading-[22px] text-fg">
              <span key={shown?.id} data-activity-current="" className="socle-swap block truncate">
                {shown && titleOf(shown)}
              </span>
            </span>
          </>
        ) : (
          <WorkCounts items={items} />
        )}
        {time && <span className="shrink-0 text-fg-3">{time}</span>}
      </WorkLine>
      {open && <ActivityList id={panel} items={items} label={summary} isRunning={live} />}
    </div>
  );
}

/**
 * Échange direct entre deux agents : « Échange **A ⇄ B** · N messages », déplié par défaut, messages en retrait ;
 * « Arrêter l'échange » au bout, hors du bouton qui replie (D-446, D-437).
 */
function ExchangeGroup({ exchange, children, defaultExpanded = true }: ActivityGroupProps & { exchange: ActivityExchange }) {
  const m = useMessages();
  const [a, b] = exchange.agents;
  const messages = Children.toArray(children);
  const count = exchange.count ?? messages.length;
  const title = `${m.agentExchange} ${a} ⇄ ${b} · ${m.agentExchangeCount(count)}`;
  return (
    <AgentRow
      data={{ "data-activity-exchange": "" }}
      title={title}
      defaultOpen={defaultExpanded}
      bare
      label={
        <>
          {m.agentExchange} <span className={agentName}>{a}</span> <span aria-hidden="true">⇄</span>
          <span className="sr-only"> {m.agentExchangeAnd} </span> <span className={agentName}>{b}</span> · {m.agentExchangeCount(count)}
        </>
      }
      end={
        exchange.onStop && <IconButton icon={<Square size={14} />} label={m.agentExchangeStop(a, b)} onPress={exchange.onStop} />
      }
    >
      {messages.length > 0 ? (
        <ol aria-label={title} className="m-0 -mt-1 list-none p-0">
          {messages.map((child, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: les enfants gardent leur propre clé ; l'ordre ne change pas.
            <li key={i}>{child}</li>
          ))}
        </ol>
      ) : null}
    </AgentRow>
  );
}

function ActivityGroupView(props: ActivityGroupProps): ReactNode {
  if (props.exchange) return <ExchangeGroup {...props} exchange={props.exchange} />;
  return <WorkGroup {...props} />;
}

/** Travail de l'agent : une seule ligne, quel que soit le nombre d'actions ; un clic ouvre la liste (D-741). */
export const ActivityGroup: MemoExoticComponent<(props: ActivityGroupProps) => ReactNode> = memo(ActivityGroupView);

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
AgentActivity.displayName = "AgentActivity";
ActivityGroup.displayName = "ActivityGroup";
GroupRow.displayName = "ActivityGroup.Row";
