import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Ligne d'une limite d'usage, pour le volet de UsageRing. Spec : UsageRing.spec.md. Décision : D-378.
 */
import { useId } from "react";
import { Meter } from "react-aria-components/Meter";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { USAGE_FILL, USAGE_DANGER_AT, USAGE_WARN_AT, clampPercent, formatResetDate, usageText, usageTone } from "./usage";
/** Libellé à gauche ; remise à zéro et pourcentage à droite ; barre de 4 px dessous (D-378). */
export function UsageMeter({ label, value, resetsAt, warnAt = USAGE_WARN_AT, dangerAt = USAGE_DANGER_AT }) {
    const m = useMessages();
    const id = useId();
    const bounded = clampPercent(value);
    const tone = usageTone(bounded, warnAt, dangerAt);
    const { percent, valueText } = usageText(bounded, tone, m);
    const reset = resetsAt === undefined ? null : typeof resetsAt === "string" ? resetsAt : formatResetDate(resetsAt, m.locale);
    return (_jsxs("div", { className: "flex flex-col gap-1 font-sans", "data-usage-meter": true, children: [_jsxs("div", { className: "flex min-w-0 items-baseline gap-2 text-md", children: [_jsx("span", { id: `${id}-label`, className: "min-w-0 flex-1 truncate text-fg", children: label }), _jsxs("span", { className: "flex shrink-0 gap-1.5 text-fg-2", children: [reset && _jsx("span", { children: m.usageResetsAt(reset) }), _jsx("span", { "aria-hidden": true, className: "tabular-nums", children: reset ? `· ${percent}` : percent })] })] }), _jsx(Meter, { "aria-labelledby": `${id}-label`, value: bounded, minValue: 0, maxValue: 100, valueLabel: valueText, className: "relative block h-1 overflow-hidden rounded-full bg-field", children: _jsx("span", { "data-usage-fill": true, "data-tone": tone, className: cx("absolute inset-y-0 left-0 rounded-full transition-[width] duration-(--dur-slow) ease-standard", USAGE_FILL[tone]), style: { width: `${bounded}%` } }) })] }));
}
