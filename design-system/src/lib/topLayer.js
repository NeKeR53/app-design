import { jsx as _jsx } from "react/jsx-runtime";
/*
 * Surcouches au-dessus d'un <dialog> natif ouvert par showModal() (D-486).
 * Un dialog modal est dans la couche du dessus du navigateur et rend le reste de la page inerte :
 * une surcouche en portail dans document.body passe dessous, sans clic ni focus.
 * Quand l'ancre de la surcouche est dans un dialog modal, le portail va dans un calque de ce dialog ;
 * sinon il reste où il était (document.body, ou le conteneur choisi par un parent).
 * Moteur : UNSAFE_PortalProvider de React Aria, lu par toutes ses surcouches (Tooltip, Popover, Menu, listes).
 */
import { useContext } from "react";
import { PopoverContext } from "react-aria-components/Popover";
import { TooltipContext } from "react-aria-components/Tooltip";
import { UNSAFE_PortalProvider, useUNSAFE_PortalContext } from "react-aria/PortalProvider";
/** Le <dialog> modal (showModal) qui contient l'élément, ou null. */
export function modalDialogOf(el) {
    if (!el)
        return null;
    try {
        return el.closest("dialog:modal");
    }
    catch {
        // Navigateur sans `:modal` : le dialog ouvert le plus proche.
        return el.closest("dialog[open]");
    }
}
const LAYER = "data-socle-top-layer";
/**
 * Calque des surcouches dans le <dialog> modal qui contient l'élément, créé à la demande, ou null.
 * Calque fixe sur toute la fenêtre : un dialog rogne ce qui dépasse de sa boîte (overflow), pas un
 * descendant fixe ; les surcouches y gardent les coordonnées de la fenêtre et ne sont jamais coupées.
 * Il laisse passer les clics (pointer-events: none), sauf sur les surcouches (styles.css).
 */
export function topLayerOf(el) {
    const dialog = modalDialogOf(el);
    if (!dialog)
        return null;
    let layer = dialog.querySelector(`:scope > [${LAYER}]`);
    if (!layer) {
        layer = document.createElement("div");
        layer.setAttribute(LAYER, "");
        Object.assign(layer.style, { position: "fixed", inset: "0", overflow: "visible", pointerEvents: "none", zIndex: "2147483647" });
        dialog.append(layer);
    }
    return layer;
}
/** Portail des surcouches de `children` : le calque du dialog modal de l'ancre, sinon le conteneur hérité, sinon document.body. */
export function TopLayer({ anchor, children }) {
    const { getContainer } = useUNSAFE_PortalContext();
    const container = () => {
        const el = typeof anchor === "function" ? anchor() : anchor?.current;
        return topLayerOf(el) ?? getContainer?.() ?? document.body;
    };
    return _jsx(UNSAFE_PortalProvider, { getContainer: container, children: children });
}
/** Même règle, l'ancre lue dans le déclencheur de React Aria (DialogTrigger, MenuTrigger, Select, DatePicker). */
export function PopoverTopLayer({ children }) {
    const ctx = useContext(PopoverContext);
    return _jsx(TopLayer, { anchor: ctx?.triggerRef, children: children });
}
/** Même règle, l'ancre lue dans le TooltipTrigger de React Aria. */
export function TooltipTopLayer({ children }) {
    const ctx = useContext(TooltipContext);
    return _jsx(TopLayer, { anchor: ctx?.triggerRef, children: children });
}
