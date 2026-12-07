import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Barre de progression. Spec : ProgressBar.spec.md. Décisions : D-164, D-496.
 */
import { ProgressBar as RACProgressBar } from "react-aria-components/ProgressBar";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
const FILL = { accent: "bg-accent", warning: "bg-warning", danger: "bg-danger", running: "bg-running" };
/** Rail de 4 px, libellé au-dessus, valeur à droite (D-164). */
export function ProgressBar({ label, value, max = 100, showValue = true, tone = "accent" }) {
    const m = useMessages();
    const indeterminate = value === undefined;
    const bounded = indeterminate ? 0 : Math.min(Math.max(0, value), max);
    const fraction = max === 100 ? null : `${bounded} / ${max}`;
    return (_jsx(RACProgressBar, { "aria-label": label, isIndeterminate: indeterminate, ...(indeterminate ? {} : { value: bounded, maxValue: max }), ...(fraction ? { valueLabel: m.progressOf(String(bounded), String(max)) } : {}), className: "flex w-full flex-col gap-1 font-sans", children: ({ percentage, valueText }) => (_jsxs(_Fragment, { children: [_jsxs("span", { className: "flex min-w-0 justify-between gap-2 text-sm text-fg-2", children: [_jsx("span", { className: "min-w-0 truncate", children: label }), showValue && !indeterminate && _jsx("span", { className: "shrink-0 text-fg-3 tabular-nums", children: fraction ?? valueText })] }), _jsx("span", { className: "relative block h-1 overflow-hidden rounded-full bg-field", children: indeterminate ? (_jsx("span", { className: cx("socle-reload absolute inset-y-0 w-[30%] rounded-full", FILL[tone]) })) : (_jsx("span", { className: cx("absolute inset-y-0 left-0 rounded-full transition-[width] duration-(--dur-slow) ease-standard", FILL[tone]), style: { width: `${percentage ?? 0}%` } })) })] })) }));
}
