import { jsx as _jsx } from "react/jsx-runtime";
import { useMessages } from "../../provider/SocleProvider";
import { Accordion } from "../Accordion/Accordion";
export function WorkSummary({ durationMs, toolCount, children, defaultExpanded = false }) {
    const m = useMessages();
    const title = m.workSummary(m.workDuration(Math.max(0, Math.round(durationMs / 1000))), toolCount);
    if (children === undefined || children === null || children === false)
        return _jsx("p", { className: "m-0 py-1 font-sans text-sm text-fg-3", children: title });
    return (_jsx("div", { className: "py-1", children: _jsx(Accordion, { title: title, defaultExpanded: defaultExpanded, children: children }) }));
}
