/* La fiche d'un fichier qui ne se montre pas (D-876) : son icône, son nom, la raison, et ce qu'on peut en faire. */
import { type MemoExoticComponent, memo, type ReactNode } from "react";
import { Button } from "../../components/Button/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import type { PreviewSheet } from "./sheetTypes";
import type { SheetGesture } from "./sheetFile";

/** Les trois gestes, en icônes, à côté du nom. */
export const SheetGestures: MemoExoticComponent<(props: { gestures: readonly SheetGesture[] }) => ReactNode> = memo(function SheetGestures({ gestures }) {
  return (
    <span className="inline-flex gap-0.5 text-fg-2">
      {gestures.map(({ id, label, icon, onPress }) => (
        <IconButton key={id} label={label} icon={icon} onPress={onPress} />
      ))}
    </span>
  );
});
SheetGestures.displayName = "SheetGestures";

interface SheetFileCardProps {
  sheet: PreviewSheet;
  /** Pourquoi il ne se montre pas. */
  reason?: string | undefined;
}

function SheetFileCardView({ sheet, reason }: SheetFileCardProps) {
  const { icon, gestures = [] } = sheet.file ?? {};
  return (
    <article aria-label={sheet.title} data-place="front" className="socle-sheet socle-present-card socle-box border border-solid border-line bg-surface-raised text-fg">
      <span aria-hidden className="socle-present-card-icon">
        {icon}
      </span>
      <b className="socle-present-card-name">{sheet.title}</b>
      {sheet.caption && <span className="text-sm text-fg-2">{sheet.caption}</span>}
      {reason && <span className="text-sm text-fg-2">{reason}</span>}
      {gestures.length > 0 && (
        <span className="socle-present-card-gestures">
          {gestures.map(({ id, label, icon: gestureIcon, onPress }) => (
            <Button key={id} variant="subtle" icon={gestureIcon} onPress={onPress}>
              {label}
            </Button>
          ))}
        </span>
      )}
    </article>
  );
}

/** Un fichier sans aperçu, jamais un aperçu raté. */
export const SheetFileCard: MemoExoticComponent<(props: SheetFileCardProps) => ReactNode> = memo(SheetFileCardView);
SheetFileCard.displayName = "SheetFileCard";
