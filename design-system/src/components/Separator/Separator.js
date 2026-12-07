import { jsx as _jsx } from "react/jsx-runtime";
/*
 * Séparateur. Spec : Separator.spec.md. Décision : D-168.
 */
import { Separator as RACSeparator } from "react-aria-components/Separator";
import { cx } from "../../lib/cx";
/** Trait `--line` de 1 px (D-168). */
export function Separator({ orientation = "horizontal" }) {
    return (_jsx(RACSeparator, { orientation: orientation, ...(orientation === "vertical" ? { elementType: "div" } : {}), className: cx("shrink-0 border-0 bg-line", orientation === "horizontal" ? "my-3 h-px w-full" : "mx-0.5 w-px self-stretch") }));
}
