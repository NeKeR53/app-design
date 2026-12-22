/* Le « ? » après un titre (D-810) : l'explication est dans l'info-bulle, au survol et au focus. */
import { Button as RACButton } from "react-aria-components/Button";
import { Tooltip } from "../components/Tooltip/Tooltip";
import { CircleHelp } from "../icons";
import { buttonReset, cx, focusRing } from "./cx";

export function HintMark({ text }: { text: string }) {
  return (
    <Tooltip content={text} placement="top">
      <RACButton aria-label={text} className={cx(buttonReset, "inline-grid size-5 shrink-0 cursor-default place-items-center rounded-sm text-fg-3 data-hovered:text-fg", focusRing)}>
        <CircleHelp size={14} />
      </RACButton>
    </Tooltip>
  );
}
