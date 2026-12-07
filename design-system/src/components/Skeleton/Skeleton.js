import { jsx as _jsx } from "react/jsx-runtime";
/*
 * Squelettes de chargement. Spec : Skeleton.spec.md. Décision : D-165.
 */
import { useEffect, useState } from "react";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
const SHAPE = { line: "rounded-sm", circle: "rounded-full", rect: "rounded-md" };
/** Forme immobile en `--field` (D-165). Décorative : le nom est porté par `SkeletonGroup`. */
export function Skeleton({ shape = "line", width, height }) {
    const w = width ?? (shape === "circle" ? 32 : "100%");
    const h = height ?? (shape === "line" ? 10 : shape === "circle" ? w : 40);
    const style = { width: w, height: h };
    return _jsx("i", { "aria-hidden": true, className: cx("block shrink-0 bg-field", SHAPE[shape]), style: style });
}
/** Groupe de squelettes : `aria-busy`, nom « Chargement… », affiché après 200 ms (D-165). */
export function SkeletonGroup({ children, label, delay = 200 }) {
    const m = useMessages();
    const [visible, setVisible] = useState(delay <= 0);
    useEffect(() => {
        if (delay <= 0)
            return;
        const t = setTimeout(() => setVisible(true), delay);
        return () => clearTimeout(t);
    }, [delay]);
    return (_jsx("div", { role: "status", "aria-busy": "true", "aria-label": label ?? m.loading, className: "socle-box", children: visible && children }));
}
