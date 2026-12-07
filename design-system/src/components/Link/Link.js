import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Link as RACLink } from "react-aria-components/Link";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ExternalArrow } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
const isExternalHref = (href) => /^https?:/i.test(href);
/** `mailto:` et `tel:` ouvrent la messagerie ou le téléphone : ni nouvel onglet, ni « navigateur ». */
const isAppHref = (href) => /^(mailto:|tel:)/i.test(href);
const LINK = "cursor-pointer rounded-[2px] text-accent-text underline decoration-1 underline-offset-2 data-hovered:decoration-2 " + focusRing;
/** Lien souligné en `--accent-text` (D-167). Externe : flèche et texte caché « S'ouvre dans le navigateur ». */
export function Link({ children, href, onPress, external }) {
    const m = useMessages();
    if (href === undefined)
        return (_jsx(Button, { ...(onPress ? { onPress } : {}), className: cx(buttonReset, "inline", LINK), children: children }));
    const ext = !isAppHref(href) && (external ?? isExternalHref(href));
    return (_jsxs(RACLink, { href: href, ...(onPress ? { onPress } : {}), ...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {}), className: LINK, children: [children, ext && (_jsxs(_Fragment, { children: [_jsx(ExternalArrow, { size: 12, className: "ml-0.5 inline shrink-0 align-[-1px]" }), _jsxs("span", { className: "sr-only", children: [" (", m.opensInBrowser, ")"] })] }))] }));
}
