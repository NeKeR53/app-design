import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { X } from "../../icons";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { SrOnly, ToneIcon, toneLabel } from "../Toast/Toast";
export function Alert({ tone = "info", title, children, action, onDismiss, announce = false }) {
    const m = useMessages();
    const dismissible = Boolean(onDismiss) && tone !== "danger";
    const role = announce ? (tone === "danger" ? "alert" : "status") : undefined;
    return (_jsxs("div", { ...(role ? { role } : {}), "data-tone": tone, className: cx("socle-box grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2.5 rounded-md border border-line bg-surface py-2.5 pl-3 font-sans text-md text-fg", dismissible ? "pr-1.5" : "pr-3"), children: [_jsx(ToneIcon, { tone: tone }), _jsxs("div", { className: "min-w-0 pt-px", children: [title ? (_jsxs("p", { className: "m-0 font-semibold break-words", children: [_jsx(SrOnly, { children: `${toneLabel(m, tone)} : ` }), title] })) : (_jsx(SrOnly, { children: `${toneLabel(m, tone)} : ` })), _jsx("div", { className: cx("text-sm break-words", title ? "mt-px text-fg-2" : "text-fg"), children: children }), action && (_jsx("div", { className: "mt-2", children: _jsx(Button, { variant: "secondary", size: "sm", onPress: action.onPress, children: action.label }) }))] }), dismissible ? _jsx(IconButton, { icon: _jsx(X, { size: 14 }), label: m.closeAlert, tooltipPlacement: "top", onPress: () => onDismiss?.() }) : _jsx("span", {})] }));
}
