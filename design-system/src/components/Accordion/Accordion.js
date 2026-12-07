import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Bloc repliable avec un titre. Spec : Accordion.spec.md.
 * Décisions : D-320, D-321 (même titre que les sections de Drawer, D-061).
 */
import { useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ChevronDown } from "../../icons";
/** État mémorisé dans le stockage de SocleProvider, partagé par tous les Accordion. */
function useExpanded(id, initial) {
    const [stored, setStored] = useStoredState("disclosure", {});
    const [local, setLocal] = useState(initial);
    if (id === undefined)
        return [local, setLocal];
    return [stored[id] ?? initial, (v) => setStored({ ...stored, [id]: v })];
}
export function Accordion({ title, children, defaultExpanded = false, isExpanded, onExpandedChange, id }) {
    const [own, setOwn] = useExpanded(id, defaultExpanded);
    const open = isExpanded ?? own;
    const panelId = useId();
    const toggle = () => {
        if (isExpanded === undefined)
            setOwn(!open);
        onExpandedChange?.(!open);
    };
    return (_jsxs("div", { className: "font-sans text-md text-fg", children: [_jsxs(Button, { "aria-expanded": open, ...(open ? { "aria-controls": panelId } : {}), onPress: toggle, className: cx(buttonReset, "-mx-0.5 mb-1 flex h-6 max-w-full items-center gap-1 rounded-sm px-0.5 text-sm text-fg-3 data-hovered:text-fg-2", focusRing), children: [_jsx("span", { className: "min-w-0 truncate", children: title }), _jsx(ChevronDown, { size: 12, className: cx("shrink-0", !open && "-rotate-90") })] }), open && (_jsx("div", { id: panelId, role: "group", "aria-label": title, className: "pb-1.5", children: children }))] }));
}
