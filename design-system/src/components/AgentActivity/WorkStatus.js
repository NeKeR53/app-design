import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Ligne d'état du travail en cours. Spec : WorkStatus.spec.md. Décision : D-376.
 * Reprise de l'app de référence : roue, libellé de l'étape, temps écoulé à la seconde.
 * Seul le libellé est annoncé (poliment) ; le temps écoulé n'est pas lu à chaque seconde.
 */
import { useEffect, useState } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { Spinner } from "../Spinner/Spinner";
/** Secondes entières écoulées depuis `start`. */
export function elapsedSeconds(start, now) {
    return Math.max(0, Math.floor((now - (typeof start === "number" ? start : start.getTime())) / 1000));
}
export function WorkStatus({ phase = "working", toolName, label, startedAt }) {
    const m = useMessages();
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    const text = label ??
        (phase === "thinking"
            ? m.workThinking
            : phase === "tool"
                ? m.workTool(toolName ?? "")
                : phase === "writing"
                    ? m.workWriting
                    : phase === "approval"
                        ? m.workApproval
                        : m.workWorking);
    return (_jsxs("div", { className: "socle-work flex flex-wrap items-center gap-x-1.5 gap-y-1 py-3 font-sans text-md text-fg-2 tabular-nums", children: [_jsx(Spinner, { size: "sm", decorative: true }), _jsx("span", { role: "status", className: "min-w-0 [overflow-wrap:anywhere]", children: text }), _jsx("span", { "aria-hidden": "true", children: "\u00B7" }), _jsx("span", { role: "timer", children: m.workSince(m.workDuration(elapsedSeconds(startedAt, now))) })] }));
}
