/*
 * Un choix parmi des tuiles dessinées. Spec : ChoiceTiles.spec.md. Décision : D-829.
 * `radiogroup` de React Aria : un arrêt de Tab, les flèches déplacent et choisissent.
 */
import { memo, useId, type MemoExoticComponent, type ReactNode } from "react";
import { RadioButton, RadioField, RadioGroup as RACRadioGroup } from "react-aria-components/RadioGroup";
import { Text } from "react-aria-components/Text";
import { Plus } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { defined } from "../Field/Field";
import { IconButton } from "../IconButton/IconButton";

export interface ChoiceTile {
  value: string;
  /** Nom du choix, sous le dessin. */
  label: string;
  /** Un fait court sous le nom : « Votre extrait, 12 s ». */
  description?: string;
  /** Le dessin : `ChoiceDrawing`, `ThemePreview`, une image. */
  visual: ReactNode;
  /** Icône avant le nom. */
  icon?: ReactNode;
  isDisabled?: boolean;
  /** Bouton de cet élément (« Modifier Mon atelier »), à droite du nom. */
  action?: { label: string; icon: ReactNode; onPress: () => void };
}

export interface ChoiceTilesProps {
  /** Ce qu'on choisit : nom accessible, et libellé au-dessus. */
  label: string;
  hideLabel?: boolean;
  options: readonly ChoiceTile[];
  value: string | null;
  onChange: (value: string) => void;
  /** `card` : une tuile à bord, le dessin dedans. `picture` : le dessin est la tuile, son nom dessous. */
  look?: "card" | "picture";
  /** Tuiles par rangée au plus, 2 à 8 ; moins si la place manque. Défaut : leur nombre, 4 au plus. */
  columns?: number;
  /** Dernière tuile, en tirets : créer un choix. */
  create?: { label: string; onPress: () => void };
  isDisabled?: boolean;
}

const ring = "group-data-selected/tile:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--accent-text)]";
const card = cx(
  "h-full gap-2.5 rounded-lg p-4 shadow-[inset_0_0_0_1px_var(--line-strong)] transition-[background-color,box-shadow] duration-[var(--dur-fast)] ease-standard",
  "data-hovered:bg-soft data-selected:bg-soft data-selected:shadow-[inset_0_0_0_2px_var(--accent-text)] data-disabled:data-hovered:bg-transparent",
);

function Tile({ option, look, isDense }: { option: ChoiceTile; look: "card" | "picture"; isDense: boolean }) {
  const { action } = option;
  return (
    <div className="relative min-w-0">
      <RadioField value={option.value} aria-label={option.label} {...defined({ isDisabled: option.isDisabled })} className="flex h-full min-w-0">
        <RadioButton className={cx("group/tile flex w-full min-w-0 cursor-default flex-col text-left select-none data-disabled:opacity-40", focusRing, look === "card" ? card : "gap-2.5 rounded-md data-focus-visible:outline-offset-[6px]")}>
          {look === "card" ? (
            option.visual
          ) : (
            <span className={cx("relative block rounded-md shadow-[0_0_0_1px_var(--line-strong)] transition-shadow duration-[var(--dur-fast)] group-data-hovered/tile:shadow-[0_0_0_1px_var(--fg-3)]", ring)}>{option.visual}</span>
          )}
          <span className={cx("flex min-w-0 flex-col", action && "pr-7", look === "card" && "mt-auto")}>
            <span className={cx("flex min-w-0 items-center gap-1.5 font-medium text-fg group-data-selected/tile:font-semibold", isDense && "text-sm")}>
              {option.icon && (
                <span aria-hidden className="inline-flex shrink-0 text-fg-2 group-data-selected/tile:text-accent-text [&_svg]:size-4">
                  {option.icon}
                </span>
              )}
              <span className={isDense ? "truncate" : "min-w-0 [overflow-wrap:anywhere]"}>{option.label}</span>
            </span>
            {option.description && (
              <Text slot="description" className="text-sm text-fg-2">
                {option.description}
              </Text>
            )}
          </span>
        </RadioButton>
      </RadioField>
      {action && (
        <span className={cx("absolute", look === "card" ? "right-2.5 bottom-2.5" : "-right-1 -bottom-1")}>
          <IconButton icon={action.icon} label={action.label} onPress={action.onPress} />
        </span>
      )}
    </div>
  );
}

function ChoiceTilesView({ label, hideLabel, options, value, onChange, look = "card", columns, create, isDisabled }: ChoiceTilesProps) {
  const id = useId();
  const cols = Math.min(8, Math.max(2, columns ?? Math.min(4, options.length + (create ? 1 : 0))));
  const isDense = cols > 4;
  const gap = look === "card" ? 14 : isDense ? 16 : 22;
  return (
    <div className="socle-box flex w-full min-w-0 flex-col gap-2 font-sans text-md text-fg">
      {!hideLabel && (
        <span id={id} className="font-medium">
          {label}
        </span>
      )}
      <div
        className={cx("grid", look === "card" && cols === 2 && "max-w-[560px]")}
        // `cols` tuiles au plus par rangée, moins dès qu'une tuile passerait sous sa largeur minimale.
        style={{ gap, gridTemplateColumns: `repeat(auto-fill, minmax(max(${isDense ? 92 : 150}px, calc((100% - ${(cols - 1) * gap}px) / ${cols})), 1fr))` }}
      >
        <RACRadioGroup
          {...(hideLabel ? { "aria-label": label } : { "aria-labelledby": id })}
          orientation="horizontal"
          value={value}
          onChange={onChange}
          {...defined({ isDisabled })}
          className="contents"
        >
          {options.map((o) => (
            <Tile key={o.value} option={o} look={look} isDense={isDense} />
          ))}
        </RACRadioGroup>
        {create && (
          <button type="button" onClick={create.onPress} className={cx(buttonReset, "group/new flex min-w-0 cursor-default flex-col gap-2.5 rounded-md text-left font-sans", isDense ? "text-sm" : "text-md", "outline-none outline-focus focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-[6px]")}>
            <span className={cx("grid w-full place-items-center rounded-md border-[1.5px] border-dashed border-line-strong text-fg-2 group-hover/new:border-accent-text group-hover/new:text-accent-text", look === "card" ? "min-h-20 flex-1" : "aspect-[1.62]")}>
              <Plus size={18} />
            </span>
            <span className="truncate font-medium text-fg">{create.label}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export const ChoiceTiles: MemoExoticComponent<(props: ChoiceTilesProps) => ReactNode> = memo(ChoiceTilesView);
ChoiceTiles.displayName = "ChoiceTiles";
