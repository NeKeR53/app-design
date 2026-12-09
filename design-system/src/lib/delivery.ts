/**
 * Pièce d'un message pas encore remis (D-615) : dans un `ChatMessage` `delivery="sending"` ou `"queued"`, le contour
 * passe en pointillés `--line-strong`, comme la bulle (D-443). Hors d'un message, ou une fois remis, rien ne change.
 * À poser sur l'élément bordé d'une pièce jointe ou d'une vignette ; pas sur une pièce en erreur (bord `--danger`).
 */
export const undeliveredBorder =
  "in-data-[delivery=sending]:border-dashed in-data-[delivery=sending]:border-line-strong in-data-[delivery=queued]:border-dashed in-data-[delivery=queued]:border-line-strong";

/** Fond d'une étiquette de pièce jointe retiré tant que le message n'est pas remis, comme la bulle (D-443, D-615). */
export const undeliveredFill = "in-data-[delivery=sending]:bg-transparent in-data-[delivery=queued]:bg-transparent";
