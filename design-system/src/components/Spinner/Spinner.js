import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Indicateur rotatif. Spec : Spinner.spec.md.
 * Dessin de la roue interne de Button, IconButton (`lib/pending.tsx`) et SearchInput, qui l'utilisent (D-081, D-105).
 */
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
/**
 * Cercle de 2 px en couleur du texte, quart droit transparent ; `socle-spin` le ralentit 3 fois si le mouvement est réduit (D-014).
 * Couleur : `--fg-2`, sauf si un parent interne de Socle pose `--spinner-fg` (bouton en attente : couleur du bouton).
 */
const RING = {
    sm: "size-3.5",
    md: "size-5",
};
export function Spinner({ size = "sm", label, decorative = false }) {
    const m = useMessages();
    const ring = (_jsx("span", { "aria-hidden": "true", "data-spinner": "", className: cx("socle-spin box-border inline-block shrink-0 rounded-full border-2 border-current border-r-transparent [color:var(--spinner-fg,var(--fg-2))]", RING[size]) }));
    if (decorative)
        return ring;
    return (_jsxs("span", { role: "status", className: "inline-flex shrink-0 align-middle", children: [ring, _jsx("span", { className: "sr-only", children: label ?? m.loading })] }));
}
