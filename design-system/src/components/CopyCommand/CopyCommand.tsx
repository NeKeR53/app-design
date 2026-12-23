/*
 * Une commande à taper ailleurs : un clic la copie. Spec : CopyCommand.spec.md. Décision : D-847.
 */
import { memo, useEffect, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { Check, Copy } from "../../icons";
import { copyText } from "../../lib/clipboard";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages, useNotify } from "../../provider/SocleProvider";

export interface CopyCommandProps {
  /** La commande entière, telle qu'on la colle. */
  command: string;
}

const COPIED_MS = 1600;

function CopyCommandView({ command }: CopyCommandProps) {
  const m = useMessages();
  const notify = useNotify();
  const [isCopied, setCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);
  const copy = () =>
    copyText(command).then(
      () => setCopied(true),
      () => notify({ tone: "danger", title: m.copyFailed }),
    );
  return (
    <span className="socle-box inline-flex max-w-full min-w-0">
      <Button
        aria-label={m.copyCommand(command)}
        onPress={() => void copy()}
        className={cx(
          buttonReset,
          "flex h-(--row-h) min-w-[150px] max-w-full cursor-default items-center justify-between gap-3 rounded-md bg-soft px-2.5 font-mono text-sm text-fg",
          "shadow-[inset_0_0_0_1px_var(--line-strong)] transition-shadow duration-[var(--dur-fast)] data-hovered:shadow-[inset_0_0_0_1px_var(--fg-3)]",
          focusRing,
        )}
      >
        <span className="min-w-0 truncate">{command}</span>
        {isCopied ? <Check size={15} strokeWidth={2.4} className="shrink-0 text-accent-text" /> : <Copy size={15} className="shrink-0 text-fg-2" />}
      </Button>
      <span role="status" className="sr-only">
        {isCopied ? m.copied : ""}
      </span>
    </span>
  );
}

export const CopyCommand: MemoExoticComponent<(props: CopyCommandProps) => ReactNode> = memo(CopyCommandView);
CopyCommand.displayName = "CopyCommand";
