/**
 * Demande de confirmation d'une action (D-115).
 *
 * Raccord entre ActionBar et la confirmation de Socle (`useConfirm`, D-127) : la modale
 * de confirmation affichée par `SocleProvider`. Une action destructrice n'est jamais lancée sans accord.
 */
import { useCallback } from "react";
import { useConfirm } from "../components/Modal/useConfirm";
/** Fonction de confirmation à utiliser : la modale de Socle. */
export function useConfirmFn() {
    const confirm = useConfirm();
    return useCallback((request) => confirm({
        title: request.title,
        message: request.message,
        confirmLabel: request.confirmLabel,
        tone: request.danger ? "danger" : "default",
    }), [confirm]);
}
