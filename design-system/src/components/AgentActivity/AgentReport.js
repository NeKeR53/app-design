import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Compte rendu d'un agent à qui du travail a été confié. Spec : AgentReport.spec.md. Décision : D-447.
 * Repliée : « Retour de **nom** · statut · durée · outils », le statut en couleur et en mot.
 * Dépliée : bilan, questions, commits et pull requests, pièces produites, modifications, « Ouvrir l'agent », « Reprendre ».
 * `AgentReportBatch` : plusieurs comptes rendus remis ensemble, une ligne par agent, sans cadre.
 */
import { Children } from "react";
import { GitCommit, GitPullRequest } from "../../icons";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { Link } from "../Link/Link";
import { AgentRow, agentName } from "./AgentRow";
const tones = {
    success: "text-success",
    partial: "text-warning",
    failed: "text-danger",
    stopped: "text-fg-3",
};
export function AgentReport({ agent, status, durationMs, toolCount, summary, questions, commits, pullRequests, artifacts, changes, onOpenAgent, onResume, resumeNote, defaultExpanded = false, }) {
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
    const title = [`${m.agentReportFrom} ${agent}`, statusLabel, ...figures].join(" · ");
    const hasDeliveries = Boolean(commits?.length || pullRequests?.length);
    const body = summary || questions?.length || hasDeliveries || artifacts || changes || onOpenAgent || onResume ? (_jsxs(_Fragment, { children: [summary && _jsx("div", { className: "min-w-0 text-md leading-[1.5] [overflow-wrap:anywhere]", children: summary }), questions && questions.length > 0 && (_jsxs("section", { "aria-label": m.agentReportQuestions, className: "flex flex-col gap-1", children: [_jsx("p", { className: "m-0 font-medium text-fg", children: m.agentReportQuestions }), _jsx("ol", { className: "m-0 flex list-decimal flex-col gap-1 ps-5", children: questions.map((q) => (_jsxs("li", { children: [q.audience && _jsx("span", { className: "block text-fg-2", children: q.audience }), _jsx("span", { className: "[overflow-wrap:anywhere]", children: q.text })] }, q.id))) })] })), hasDeliveries && (_jsxs("ul", { "aria-label": m.agentReportDeliveries, className: "m-0 flex list-none flex-col gap-0.5 p-0", children: [commits?.map((c) => (_jsxs("li", { className: "flex min-w-0 items-center gap-1.5", children: [_jsx(GitCommit, { size: 14, className: "shrink-0 text-fg-2" }), _jsxs("span", { className: "sr-only", children: [m.agentReportCommit, " "] }), _jsx("code", { className: "font-mono text-sm", children: c.sha.slice(0, 7) }), _jsx("span", { className: "min-w-0 truncate", title: c.message, children: c.message })] }, c.sha))), pullRequests?.map((p) => (_jsxs("li", { className: "flex min-w-0 items-center gap-1.5", children: [_jsx(GitPullRequest, { size: 14, className: "shrink-0 text-fg-2" }), _jsxs("span", { className: "sr-only", children: [m.agentReportPullRequest, " "] }), _jsx("span", { className: "min-w-0 truncate", title: p.title, children: p.onPress ? _jsx(Link, { onPress: p.onPress, children: p.title }) : p.title })] }, p.id)))] })), artifacts && (_jsx("div", { role: "group", "aria-label": m.agentReportArtifacts, className: "flex min-w-0 flex-wrap gap-2", children: artifacts })), changes && _jsx("div", { className: "min-w-0", children: changes }), (onOpenAgent || onResume) && (_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [onOpenAgent && (_jsx(Button, { size: "sm", onPress: onOpenAgent, children: m.agentOpen })), onResume && (_jsxs(_Fragment, { children: [_jsx(Button, { size: "sm", onPress: onResume, ...(resumeNote ? { "aria-label": `${m.agentReportResume} : ${resumeNote}` } : {}), children: m.agentReportResume }), resumeNote && (_jsx("span", { "aria-hidden": "true", className: "text-sm text-fg-2", children: resumeNote }))] }))] }))] })) : undefined;
    return (_jsx(AgentRow, { data: { "data-agent-report": status }, title: title, defaultOpen: defaultExpanded, label: _jsxs(_Fragment, { children: [m.agentReportFrom, " ", _jsx("span", { className: agentName, children: agent }), " \u00B7 ", _jsx("span", { className: cx("font-medium", tones[status]), children: statusLabel }), figures.length > 0 && ` · ${figures.join(" · ")}`] }), children: body }));
}
/** Comptes rendus remis ensemble : une ligne par agent, sans cadre ni titre visible (D-447). */
export function AgentReportBatch({ children, label }) {
    const m = useMessages();
    const items = Children.toArray(children);
    return (_jsx("ul", { "aria-label": label ?? m.agentReportBatch(items.length), "data-agent-report-batch": "", className: "m-0 list-none p-0", children: items.map((child, i) => (_jsx("li", { children: child }, i))) }));
}
