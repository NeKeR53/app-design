import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Tâches de fond d'un agent ou d'un processus. Spec : BackgroundTasks.spec.md. Décisions : D-401, D-472, D-473.
 * Une ligne par tâche en cours (icône du type, libellé coupé, durée qui avance, bouton d'arrêt toujours visible),
 * avec, si l'app les fournit, son étape en cours et son déroulé au dépli. Puis une ligne de résumé des tâches finies,
 * les échecs en `--danger` ; avec `history`, elle se déplie sur la liste des tâches finies.
 */
import { useEffect, useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Bot, ChevronDown, SquareTerminal, Square, Wrench } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { TruncatedText } from "../../lib/truncated";
import { useMessages } from "../../provider/SocleProvider";
import { elapsedSeconds } from "../AgentActivity/WorkStatus";
import { IconButton } from "../IconButton/IconButton";
const ICONS = { command: SquareTerminal, agent: Bot, other: Wrench };
function useNow(active) {
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        if (!active)
            return;
        setNow(Date.now());
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [active]);
    return now;
}
/** Ligne commune : libellé (dépliable s'il y a un déroulé), étape, durée, fin de ligne, puis le déroulé. */
function TaskLine({ task, duration, end, }) {
    const [open, setOpen] = useState(false);
    const panelId = useId();
    const Icon = ICONS[task.kind ?? "other"];
    const step = "step" in task ? task.step : undefined;
    const openTask = task.onOpen;
    const expandable = !openTask && task.detail !== undefined && task.detail !== null && task.detail !== false;
    const title = (_jsxs(_Fragment, { children: [_jsx(Icon, { size: 16, className: "shrink-0 text-fg-2" }), _jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [_jsx(TruncatedText, { text: task.title, textClass: "min-w-0 truncate" }), step ? _jsx("span", { className: "min-w-0 truncate text-sm text-fg-3", children: step }) : null] })] }));
    return (_jsxs("li", { className: "flex min-w-0 flex-col text-md text-fg", children: [_jsxs("div", { className: "flex min-h-(--row-h) min-w-0 items-center gap-2", children: [openTask ? (_jsx(Button, { "aria-haspopup": "dialog", "aria-label": step ? `${task.title}, ${step}` : task.title, onPress: openTask, className: cx(buttonReset, "flex min-w-0 flex-1 items-center gap-2 rounded-sm text-start text-md text-fg data-hovered:text-fg-2", focusRing), children: title })) : expandable ? (_jsxs(Button, { "aria-expanded": open, "aria-label": step ? `${task.title}, ${step}` : task.title, ...(open ? { "aria-controls": panelId } : {}), onPress: () => setOpen(!open), className: cx(buttonReset, "flex min-w-0 flex-1 items-center gap-2 rounded-sm text-start text-md text-fg data-hovered:text-fg-2", focusRing), children: [title, _jsx(ChevronDown, { size: 12, className: cx("shrink-0 text-fg-3", !open && "-rotate-90") })] })) : (title), duration, end] }), expandable && open ? (_jsx("div", { id: panelId, role: "group", "aria-label": task.title, className: "flex min-w-0 flex-col gap-2 ps-6 pb-2", children: task.detail })) : null] }));
}
function TaskRow({ task, now }) {
    const m = useMessages();
    const [stopping, setStopping] = useState(false);
    const stop = task.onStop;
    const press = () => {
        if (!stop)
            return;
        const result = stop();
        if (result && typeof result.then === "function") {
            setStopping(true);
            result.then(() => setStopping(false), () => setStopping(false));
        }
    };
    return (_jsx(TaskLine, { task: task, duration: _jsx("span", { role: "timer", className: "shrink-0 text-sm text-fg-3 tabular-nums", children: m.workDuration(elapsedSeconds(task.startedAt, now)) }), end: stop ? _jsx(IconButton, { icon: _jsx(Square, { size: 14 }), label: m.taskStop(task.title), onPress: press, isPending: stopping }) : null }));
}
function FinishedRow({ task }) {
    const m = useMessages();
    const failed = task.status === "error";
    return (_jsx(TaskLine, { task: task, duration: _jsxs("span", { className: "shrink-0 text-sm text-fg-3 tabular-nums", children: [task.status === "error" || task.status === "stopped" ? (_jsxs("span", { className: cx(failed && "font-medium text-danger"), children: [failed ? m.taskFailed : m.taskStopped, " \u00B7 "] })) : null, m.workDuration(elapsedSeconds(task.startedAt, Number(task.endedAt)))] }) }));
}
/** Ligne de résumé ; avec `history`, un bouton qui déplie la liste des tâches finies. */
function Summary({ finished, failed, history }) {
    const m = useMessages();
    const [open, setOpen] = useState(false);
    const panelId = useId();
    const failures = failed ? _jsx("span", { className: "font-medium text-danger", children: m.tasksFailed(failed) }) : null;
    if (!history?.length)
        return (_jsxs("p", { className: "flex min-h-(--row-h) items-center justify-between gap-2 text-sm text-fg-3", children: [_jsx("span", { children: m.tasksFinished(finished) }), failures] }));
    return (_jsxs(_Fragment, { children: [_jsxs(Button, { "aria-expanded": open, ...(open ? { "aria-controls": panelId } : {}), onPress: () => setOpen(!open), className: cx(buttonReset, "flex min-h-(--row-h) items-center justify-between gap-2 rounded-sm text-sm text-fg-3 data-hovered:text-fg-2", focusRing), children: [_jsxs("span", { className: "flex items-center gap-1", children: [m.tasksFinished(finished), _jsx(ChevronDown, { size: 12, className: cx("shrink-0", !open && "-rotate-90") })] }), failures] }), open ? (_jsx("ul", { id: panelId, "aria-label": m.tasksFinished(finished), className: "flex min-w-0 flex-col", children: history.map((task) => (_jsx(FinishedRow, { task: task }, task.id))) })) : null] }));
}
export function BackgroundTasks({ tasks, history, finished, failed, label }) {
    const m = useMessages();
    const now = useNow(tasks.length > 0);
    const done = finished ?? history?.length ?? 0;
    const errors = failed ?? history?.filter((task) => task.status === "error").length ?? 0;
    if (!tasks.length && !done)
        return _jsx("p", { className: "text-md text-fg-3", children: m.tasksEmpty });
    return (_jsxs("div", { className: "flex min-w-0 flex-col", children: [tasks.length ? (_jsx("ul", { "aria-label": label ?? m.tasksLabel, className: "flex min-w-0 flex-col", children: tasks.map((task) => (_jsx(TaskRow, { task: task, now: now }, task.id))) })) : null, done ? _jsx(Summary, { finished: done, failed: errors, ...(history ? { history } : {}) }) : null] }));
}
