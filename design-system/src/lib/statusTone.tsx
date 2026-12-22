/*
 * Un état se lit par une icône, dans sa couleur, et un mot (D-805). Une seule table pour les listes, la barre d'états,
 * le détail et les décisions à prendre. Usage interne : l'app donne un ton, et son icône si elle en a une.
 */
import type { ReactNode } from "react";
import type { StatusTone } from "../components/Badge/Badge";
import { AlertTriangle, Circle, CircleAlert, CircleCheck, CircleDot, Clock, RefreshCw } from "../icons";

/** Couleur d'un ton, en variable : elle sert au texte, au trait et au mélange de fond. */
export const TONE_COLOR: Record<StatusTone, string> = {
  neutral: "var(--fg-3)",
  pending: "var(--fg-3)",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  running: "var(--running)",
};

/** Icône d'un ton, quand l'app n'en donne pas. */
export const TONE_ICON: Record<StatusTone, ReactNode> = {
  neutral: <Circle size={14} />,
  pending: <Clock size={14} />,
  info: <CircleDot size={14} />,
  success: <CircleCheck size={14} />,
  warning: <AlertTriangle size={14} />,
  danger: <CircleAlert size={14} />,
  running: <RefreshCw size={14} />,
};
