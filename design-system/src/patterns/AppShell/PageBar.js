import { Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Barre du haut remplie par la page (D-498). Spec : AppShell.spec.md, « AppShell.PageBar ».
 * La page rend <AppShell.PageBar …/> où elle veut dans son contenu : le titre, les vues et les réglages
 * du panneau remontent à AppShell ; les actions, l'icône et le panneau y sont rendus par portail.
 * Démontée avec la page, rien ne reste.
 */
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
export const PageBarContext = createContext(null);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** État d'AppShell pour la barre publiée par la page. Usage interne. */
export function usePageBarHost() {
    const [state, setState] = useState(null);
    const callbacks = useRef({});
    const [icon, setIcon] = useState(null);
    const [actions, setActions] = useState(null);
    const [detail, setDetail] = useState(null);
    const publish = useCallback((next) => setState((prev) => (same(prev, next) ? prev : next)), []);
    // Stable tant que les emplacements ne changent pas : la page ne republie pas à chaque rendu d'AppShell.
    const host = useMemo(() => ({ publish, callbacks, slots: { icon, actions, detail } }), [publish, icon, actions, detail]);
    return {
        state,
        host,
        slotRefs: { icon: setIcon, actions: setActions, detail: setDetail },
    };
}
/** La page remplit la barre du haut d'AppShell (D-498). Hors d'AppShell, ne rend rien. */
export function PageBar({ title, icon, hue, views, activeView, onViewChange, onViewClose, actions, detail, detailWidth, detailExpandable, isDetailOpen, onDetailOpenChange }) {
    const host = useContext(PageBarContext);
    // Les rappels changent à chaque rendu : ils passent par une référence, sans redessiner la barre.
    useLayoutEffect(() => {
        if (host)
            host.callbacks.current = { ...(onViewChange ? { onViewChange } : {}), ...(onViewClose ? { onViewClose } : {}), ...(onDetailOpenChange ? { onDetailOpenChange } : {}) };
    });
    const state = {
        title,
        hasIcon: Boolean(icon),
        hue,
        views: views?.map((v) => ({ ...v })),
        activeView,
        closableViews: Boolean(onViewClose),
        hasDetail: Boolean(detail),
        detailWidth,
        detailExpandable,
        isDetailOpen,
    };
    const key = JSON.stringify(state);
    useLayoutEffect(() => {
        host?.publish(JSON.parse(key));
    }, [host, key]);
    // Au démontage seulement : la barre revient aux valeurs d'AppShell.
    const hostRef = useRef(host);
    hostRef.current = host;
    useLayoutEffect(() => () => {
        hostRef.current?.publish(null);
        if (hostRef.current)
            hostRef.current.callbacks.current = {};
    }, []);
    if (!host)
        return null;
    return (_jsxs(_Fragment, { children: [icon && host.slots.icon && createPortal(icon, host.slots.icon), actions && host.slots.actions && createPortal(actions, host.slots.actions), detail && host.slots.detail && createPortal(detail, host.slots.detail)] }));
}
