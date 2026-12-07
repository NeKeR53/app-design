import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * État vide. Spec : EmptyState.spec.md. Décisions : D-166, D-413.
 */
import { useId } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Lock } from "../../icons";
/** Nombre de pistes montrées au plus (D-413). */
export const EMPTY_SUGGESTIONS_MAX = 4;
/** Icône de 32 px en `--fg-3`, titre, phrase, action principale, pistes, au centre (D-166, D-413). */
export function EmptyState({ title, description, icon: iconProp, action, suggestions, suggestionsLabel, size = "default", variant = "empty", headingLevel = 2, }) {
    const m = useMessages();
    const listId = useId();
    const compact = size === "compact";
    const forbidden = variant === "forbidden";
    // Accès refusé : cadenas, gardé aussi en taille `compact` (panneau de détail), en 20 px.
    const icon = iconProp ?? (forbidden ? _jsx(Lock, {}) : undefined);
    const Heading = `h${headingLevel}`;
    const shown = (suggestions ?? []).slice(0, EMPTY_SUGGESTIONS_MAX);
    return (_jsxs("div", { className: cx("socle-box mx-auto flex max-w-[420px] flex-col items-center text-center font-sans text-fg-2", compact ? "px-3 py-5" : "px-4 py-14"), children: [icon && (!compact || forbidden) && _jsx("span", { "data-variant": variant, className: cx("text-fg-3", compact ? "mb-2 [&>svg]:size-5" : "mb-3 [&>svg]:size-8"), children: icon }), _jsx(Heading, { className: "m-0 text-[length:inherit] leading-[inherit] font-medium text-fg", children: title }), description && _jsx("p", { className: cx("m-0 mt-1 text-sm", !compact && action ? "mb-3.5" : ""), children: description }), action && _jsx("div", { className: cx(description ? "" : "mt-3.5", compact && "mt-2"), children: action }), shown.length > 0 && (_jsxs(_Fragment, { children: [_jsx("span", { id: listId, className: "sr-only", children: suggestionsLabel ?? m.suggestionsLabel }), _jsx("ul", { "aria-labelledby": listId, "data-empty-suggestions": "", className: cx("m-0 flex w-full list-none flex-col gap-1.5 p-0", compact ? "mt-3" : "mt-5"), children: shown.map((s) => (_jsx("li", { className: "flex", children: _jsx(Button, { onPress: s.onPress, className: cx(buttonReset, "w-full cursor-default rounded-md border border-line bg-surface px-3 py-2 text-left text-sm text-fg", "data-hovered:bg-hover data-pressed:bg-selected", focusRing), children: s.label }) }, s.id))) })] }))] }));
}
