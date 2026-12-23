/* Touches d'un raccourci, une par une. Spec : Keyboard.spec.md. Décision : D-838. */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { shortcutParts } from "../../lib/shortcut";
import { useMessages, useSocle } from "../../provider/SocleProvider";

export interface KeyCapsProps {
  /** « Mod+Shift+D » ; « Mod » est ⌘ sur macOS et Ctrl ailleurs. */
  shortcut: string;
  /** `quiet` : un raccourci qu'on lit sans pouvoir le changer. */
  tone?: "default" | "quiet";
}

function KeyCapsView({ shortcut, tone = "default" }: KeyCapsProps) {
  const m = useMessages();
  const { isMac } = useSocle();
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      {shortcutParts(shortcut, isMac, m).map((key, i) => (
        <kbd
          // biome-ignore lint/suspicious/noArrayIndexKey: la place d'une touche dans son raccourci ne change pas.
          key={i}
          className={cx(
            "grid place-items-center rounded-sm font-sans whitespace-nowrap",
            tone === "quiet" ? "h-[22px] min-w-[22px] px-1.5 text-xs text-fg-2 shadow-[inset_0_0_0_1px_var(--line)]" : "h-[26px] min-w-[26px] bg-surface px-2 text-sm font-medium text-fg shadow-[inset_0_0_0_1px_var(--line-strong),0_1px_0_var(--line-strong)]",
          )}
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}

export const KeyCaps: MemoExoticComponent<(props: KeyCapsProps) => ReactNode> = memo(KeyCapsView);
KeyCaps.displayName = "KeyCaps";
