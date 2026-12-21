/*
 * Compte rendu d'un agent à qui du travail a été confié. Spec : AgentReport.spec.md. Décision : D-447.
 * Repliée : « Retour de **nom** · statut · durée · outils », le statut en couleur et en mot.
 * Dépliée : bilan, questions, commits et pull requests, pièces produites, modifications, « Ouvrir l'agent », « Reprendre ».
 * `AgentReportBatch` : plusieurs comptes rendus remis ensemble, une ligne par agent, sans cadre.
 */
import { Children, type ReactNode } from "react";
import { GitCommit, GitPullRequest } from "../../icons";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { Link } from "../Link/Link";
import { AgentRow, agentName } from "./AgentRow";

export type AgentReportStatus = "success" | "partial" | "failed" | "stopped";

export interface AgentReportQuestion {
  id: string;
  text: ReactNode;
  /** À qui la question s'adresse, écrit par l'app : « À demander à l'utilisateur ». */
  audience?: string;
}

export interface AgentReportCommit {
  sha: string;
  message: string;
}

export interface AgentReportPullRequest {
  id: string;
  title: string;
  /** Ouvre la pull request ; sans lui, le titre reste du texte. */
  onPress?: () => void;
}

export interface AgentReportProps {
  /** Nom de l'agent qui rend compte. */
  agent: string;
  /** `success` en `--success`, `partial` en `--warning`, `failed` en `--danger`, `stopped` en `--fg-3`. */
  status: AgentReportStatus;
  /** Durée du travail, en millisecondes : « 1 min 05 s ». */
  durationMs?: number;
  /** Nombre d'outils appelés : « 3 outils ». */
  toolCount?: number;
  /** Bilan de l'agent, ou raison d'un échec. Peut être riche (Markdown de l'app). */
  summary?: ReactNode;
  /** Questions restées ouvertes. */
  questions?: AgentReportQuestion[];
  /** Commits annoncés : sha court en chasse fixe, puis le message. */
  commits?: AgentReportCommit[];
  /** Pull requests annoncées ; un lien si `onPress`. */
  pullRequests?: AgentReportPullRequest[];
  /** Pièces produites, rendues par l'app (`AttachmentChip`). */
  artifacts?: ReactNode;
  /** Modifications de fichiers, rendues par l'app (`DiffStat`, `DiffView`). */
  changes?: ReactNode;
  /** « Ouvrir l'agent » : ouvre la conversation de l'agent. */
  onOpenAgent?: () => void;
  /** « Reprendre » : relance l'agent là où il s'est arrêté. */
  onResume?: () => void;
  /** Ce que fait la reprise, à côté du bouton et lu avec son nom : « Il repart là où il s'est arrêté. » */
  resumeNote?: string;
  /** Heure de fin, déjà écrite par l'app, au bout de la ligne (D-709) ; comme `AgentMessage`. */
  time?: string;
  /** Date lisible par la machine, pour `<time dateTime>`. */
  dateTime?: string;
  /** Déplié au premier affichage. Défaut : `false`. */
  defaultExpanded?: boolean;
}

const tones: Record<AgentReportStatus, string> = {
  success: "text-success",
  partial: "text-warning",
  failed: "text-danger",
  stopped: "text-fg-3",
};

export function AgentReport({
  agent,
  status,
  durationMs,
  toolCount,
  summary,
  questions,
  commits,
  pullRequests,
  artifacts,
  changes,
  onOpenAgent,
  onResume,
  resumeNote,
  time,
  dateTime,
  defaultExpanded = false,
}: AgentReportProps) {
  const m = useMessages();
  const statusLabel = {
    success: m.agentReportSuccess,
    partial: m.agentReportPartial,
    failed: m.agentReportFailed,
    stopped: m.agentReportStopped,
  }[status];
  const figures = [
    durationMs !== undefined ? m.workDuration(Math.round(durationMs / 1000)) : "",
    toolCount !== undefined ? m.agentReportTools(toolCount) : "",
  ].filter(Boolean);
  const title = [`${m.agentReportFrom} ${agent}`, statusLabel, ...figures, ...(time ? [time] : [])].join(" · ");
  const hasDeliveries = Boolean(commits?.length || pullRequests?.length);
  const body =
    summary || questions?.length || hasDeliveries || artifacts || changes || onOpenAgent || onResume ? (
      <>
        {summary && <div className="min-w-0 text-md leading-[1.5] [overflow-wrap:anywhere]">{summary}</div>}
        {questions && questions.length > 0 && (
          <section aria-label={m.agentReportQuestions} className="flex flex-col gap-1">
            <p className="m-0 font-medium text-fg">{m.agentReportQuestions}</p>
            <ol className="m-0 flex list-decimal flex-col gap-1 ps-5">
              {questions.map((q) => (
                <li key={q.id}>
                  {q.audience && <span className="block text-fg-2">{q.audience}</span>}
                  <span className="[overflow-wrap:anywhere]">{q.text}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {hasDeliveries && (
          <ul aria-label={m.agentReportDeliveries} className="m-0 flex list-none flex-col gap-0.5 p-0">
            {commits?.map((c) => (
              <li key={c.sha} className="flex min-w-0 items-center gap-1.5">
                <GitCommit size={14} className="shrink-0 text-fg-2" />
                <span className="sr-only">{m.agentReportCommit} </span>
                <code className="font-mono text-sm">{c.sha.slice(0, 7)}</code>
                <span className="min-w-0 truncate" title={c.message}>
                  {c.message}
                </span>
              </li>
            ))}
            {pullRequests?.map((p) => (
              <li key={p.id} className="flex min-w-0 items-center gap-1.5">
                <GitPullRequest size={14} className="shrink-0 text-fg-2" />
                <span className="sr-only">{m.agentReportPullRequest} </span>
                <span className="min-w-0 truncate" title={p.title}>
                  {p.onPress ? <Link onPress={p.onPress}>{p.title}</Link> : p.title}
                </span>
              </li>
            ))}
          </ul>
        )}
        {artifacts && (
          <div role="group" aria-label={m.agentReportArtifacts} className="flex min-w-0 flex-wrap gap-2">
            {artifacts}
          </div>
        )}
        {changes && <div className="min-w-0">{changes}</div>}
        {(onOpenAgent || onResume) && (
          <div className="flex flex-wrap items-center gap-2">
            {onOpenAgent && (
              <Button size="sm" onPress={onOpenAgent}>
                {m.agentOpen}
              </Button>
            )}
            {onResume && (
              <>
                <Button size="sm" onPress={onResume} {...(resumeNote ? { "aria-label": `${m.agentReportResume} : ${resumeNote}` } : {})}>
                  {m.agentReportResume}
                </Button>
                {/* La note est dans le nom du bouton (il commence par le libellé visible, 2.5.3) : cachée aux lecteurs d'écran ici. */}
                {resumeNote && (
                  <span aria-hidden="true" className="text-sm text-fg-2">
                    {resumeNote}
                  </span>
                )}
              </>
            )}
          </div>
        )}
      </>
    ) : undefined;
  return (
    <AgentRow
      data={{ "data-agent-report": status }}
      title={title}
      defaultOpen={defaultExpanded}
      meta={time ? dateTime ? <time dateTime={dateTime}>{time}</time> : time : undefined}
      label={
        <>
          {m.agentReportFrom} <span className={agentName}>{agent}</span> · <span className={cx("font-medium", tones[status])}>{statusLabel}</span>
          {figures.length > 0 && ` · ${figures.join(" · ")}`}
        </>
      }
    >
      {body}
    </AgentRow>
  );
}

export interface AgentReportBatchProps {
  /** Les `AgentReport` remis ensemble, un par agent. */
  children: ReactNode;
  /** Nom de la liste. Défaut : « Comptes rendus de N agents ». */
  label?: string;
}

/** Comptes rendus remis ensemble : une ligne par agent, sans cadre ni titre visible (D-447). */
export function AgentReportBatch({ children, label }: AgentReportBatchProps) {
  const m = useMessages();
  const items = Children.toArray(children);
  return (
    <ul aria-label={label ?? m.agentReportBatch(items.length)} data-agent-report-batch="" className="m-0 list-none p-0">
      {items.map((child, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: les enfants gardent leur propre clé ; l'ordre ne change pas.
        <li key={i}>{child}</li>
      ))}
    </ul>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
AgentReport.displayName = "AgentReport";
AgentReportBatch.displayName = "AgentReportBatch";
