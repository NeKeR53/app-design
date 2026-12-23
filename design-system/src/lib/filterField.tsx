/* Champ qui filtre une longue liste sur place : au-delà de 12 éléments (D-846). Module interne de SettingsPage et TileGrid. */
import { memo, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Input } from "react-aria-components/Input";
import { SearchField } from "react-aria-components/SearchField";
import { Search } from "../icons";
import { cx } from "./cx";
import { norm } from "./results";

/** À partir d'un élément de plus, la liste a son champ. */
const FILTER_OVER = 12;

export interface ListFilter<T> {
  shown: readonly T[];
  /** Le champ, ou rien si la liste est courte. */
  field: { label: string; text: string; onChange: (text: string) => void } | null;
  isEmpty: boolean;
}

/** Les éléments dont un des textes contient ce qui est tapé ; accents et majuscules ne comptent pas. */
export function useListFilter<T>(items: readonly T[], label: string | undefined, textOf: (item: T) => string): ListFilter<T> {
  const [text, setText] = useState("");
  if (!label || items.length <= FILTER_OVER) return { shown: items, field: null, isEmpty: false };
  const query = norm(text.trim());
  const shown = query ? items.filter((item) => norm(textOf(item)).includes(query)) : items;
  return { shown, field: { label, text, onChange: setText }, isEmpty: shown.length === 0 };
}

export interface FilterFieldProps {
  label: string;
  text: string;
  onChange: (text: string) => void;
}

function FilterFieldView({ label, text, onChange }: FilterFieldProps) {
  return (
    <SearchField aria-label={label} value={text} onChange={onChange} className="relative flex w-full max-w-70 min-w-0">
      <Search size={15} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-fg-3" />
      <Input
        placeholder={label}
        className={cx(
          "h-(--row-h) w-full min-w-0 rounded-md border border-solid border-line-strong bg-surface pr-2.5 pl-8 font-sans text-md text-fg outline-none",
          "placeholder:text-fg-3 focus:border-accent [&::-webkit-search-cancel-button]:hidden",
        )}
      />
    </SearchField>
  );
}

export const FilterField: MemoExoticComponent<(props: FilterFieldProps) => ReactNode> = memo(FilterFieldView);
FilterField.displayName = "FilterField";
