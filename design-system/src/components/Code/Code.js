import { jsx as _jsx } from "react/jsx-runtime";
import { useMessages } from "../../provider/SocleProvider";
import { cx, nativeFocusRing } from "../../lib/cx";
/** En ligne : fond `--field`, rayon 4 px. En bloc : rayon 8 px, défilement (D-168). */
export function Code({ children, block = false, label, wrap = false, bare = false }) {
    const m = useMessages();
    if (!block)
        return (_jsx("code", { className: cx("font-mono text-[0.92em]", bare ? "bg-transparent text-inherit" : "rounded-sm bg-field px-[5px] py-px text-fg", wrap && "[overflow-wrap:anywhere]"), children: children }));
    return (_jsx("pre", { role: "region", "aria-label": label ?? m.codeSample, tabIndex: 0, className: cx("m-0 overflow-auto rounded-md bg-field px-3 py-2.5 font-mono text-sm text-fg", wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre", nativeFocusRing), children: _jsx("code", { children: children }) }));
}
