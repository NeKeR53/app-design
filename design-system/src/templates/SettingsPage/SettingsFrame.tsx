/*
 * Cadre des Réglages en pleine fenêtre (D-825, D-826) : menu teinté à gauche, barre du haut. Module interne de
 * SettingsPage, non exporté par index.ts.
 */
import { memo, useLayoutEffect, useRef, useState, type KeyboardEvent, type MemoExoticComponent, type ReactNode, type RefObject } from "react";
import { Button } from "../../components/Button/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import { Tabs } from "../../components/Tabs/Tabs";
import { Toggle } from "../../components/Toggle/Toggle";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalArrow, Search } from "../../icons";
import { cx } from "../../lib/cx";
import { HintMark } from "../../lib/hintMark";
import { MOTION_EASE, prefersLessMotion } from "../../lib/listMotion";
import { useSearchShortcut } from "../../lib/searchShortcut";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { WindowButtons } from "../../patterns/AppShell/WindowButtons";
import { useMessages, useNotify, useSocle } from "../../provider/SocleProvider";
import { IconTile, errorText, repeatsCategory, useApplied } from "./parts";
import { sameMenu, sameNode } from "./menuEquality";
import type { SettingsCategory, SettingsMainSwitch, SettingsPageProps, SettingsTab } from "./SettingsPage";
import { searchSettings, type FoundSetting } from "./settingsSearch";

/** Zone de déplacement de la fenêtre et place de ses boutons, comme AppShell (D-020, D-370, D-422, D-458). */
export function useWindowChrome() {
  const { platform, isFullscreen, windowControls } = useSocle();
  const isMacWindow = platform === "macos" && !isFullscreen;
  const isWindows = platform === "windows";
  const canDrag = platform !== "web" && !(platform === "macos" && isFullscreen);
  return { isMacWindow, isWindows, windowControls, drag: canDrag ? { "data-tauri-drag-region": "deep" } : {} };
}

/** Focus d'une ligne ou d'un champ du menu. */
const rowFocus = "focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid";

const row = cx(
  "socle-btn relative isolate flex h-8 w-full min-w-0 shrink-0 cursor-default items-center gap-2.5 rounded-md border-0 bg-transparent px-2 text-left font-sans text-md text-fg no-underline outline-none select-none",
  "not-aria-[current=page]:hover:bg-hover aria-[current=page]:font-[560]",
  rowFocus,
);

/* ---------- Recherche (D-826) ---------- */

interface SearchFieldProps {
  value: string;
  onChange: (text: string) => void;
  onEnter: () => void;
  onDown: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

/** Le champ de la bande (D-760), où l'on tape : la liste est locale, elle suit chaque lettre. */
function SearchField({ value, onChange, onEnter, onDown, inputRef }: SearchFieldProps) {
  const m = useMessages();
  const { isMac } = useSocle();
  useSearchShortcut(inputRef, isMac);
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") onEnter();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      onDown();
    } else if (e.key === "Escape" && value) {
      // Premier Échap : vide la recherche ; le suivant quitte les Réglages.
      e.preventDefault();
      e.stopPropagation();
      onChange("");
    }
  };
  return (
    <label
      role="search"
      className="socle-field flex h-7 min-w-0 flex-1 cursor-text items-center gap-2 rounded-md bg-surface px-2 text-fg-2 shadow-[inset_0_0_0_1px_var(--line)] focus-within:shadow-[inset_0_0_0_1.5px_var(--focus)]"
    >
      <Search size={15} className="shrink-0" />
      <input
        ref={inputRef}
        type="text"
        role="searchbox"
        aria-label={m.settingsSearch}
        aria-keyshortcuts={ariaShortcut("Mod+F", isMac)}
        placeholder={m.search}
        spellCheck={false}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-md text-fg outline-none placeholder:text-fg-2 placeholder:opacity-100"
      />
      {!value && (
        <kbd aria-hidden className="shrink-0 font-sans text-sm text-fg-2">
          {formatShortcut("Mod+F", isMac, m)}
        </kbd>
      )}
    </label>
  );
}

/* ---------- Menu ---------- */

/** Nombre d'une entrée : ce qui attend, en accent (D-766) ; l'avancée d'un parcours, « 2/5 » (D-677). */
function EntryFigure({ category }: { category: SettingsCategory }) {
  const m = useMessages();
  const shown = "ml-auto shrink-0 pl-1 text-sm font-semibold tabular-nums text-accent-text";
  if (category.progress) {
    const { done, total } = category.progress;
    return (
      <span className={shown}>
        <span aria-hidden>{`${done}/${total}`}</span>
        <span className="sr-only">{m.settingsProgress(done, total)}</span>
      </span>
    );
  }
  if (!category.count) return null;
  return (
    <span className={shown}>
      <span aria-hidden>{category.count > 99 ? "99+" : category.count}</span>
      <span className="sr-only">{m.settingsToSee(category.count)}</span>
    </span>
  );
}

/** Le fond choisi glisse de l'ancienne ligne à la nouvelle (D-762) : mesuré une seule fois, au changement. */
function useSlidingRow(list: RefObject<HTMLElement | null>, selectedId: string | undefined) {
  const last = useRef<{ id: string | undefined; top: number } | null>(null);
  useLayoutEffect(() => {
    const mark = list.current?.querySelector<HTMLElement>("[data-nav-mark]");
    const box = mark?.parentElement;
    const before = last.current;
    last.current = box ? { id: selectedId, top: box.offsetTop } : null;
    if (!mark || !box || !before || before.id === selectedId || before.top === box.offsetTop || prefersLessMotion() || typeof mark.animate !== "function") return;
    mark.animate([{ transform: `translateY(${before.top - box.offsetTop}px)` }, {}], { duration: 260, easing: MOTION_EASE });
  }, [list, selectedId]);
}

interface SettingsNavProps extends Pick<SettingsPageProps, "groups" | "footerLink" | "onBack" | "backLabel" | "searchFallback"> {
  currentId: string | undefined;
  narrow: boolean;
  /** Un texte est cherché : le menu lit alors les sections, et suit chaque réponse de l'app. */
  isSearching: boolean;
  onSearching: (isSearching: boolean) => void;
  /** Par identifiant : la rubrique que tient le menu peut dater d'une réponse précédente. */
  onOpen: (categoryId: string, entry?: FoundSetting) => void;
}

/** Les fonctions reçues sont stables et appellent la dernière de l'app : seul ce qui se voit est comparé (D-841). */
function sameNav(a: SettingsNavProps, b: SettingsNavProps): boolean {
  return (
    a.currentId === b.currentId &&
    a.narrow === b.narrow &&
    a.isSearching === b.isSearching &&
    a.onOpen === b.onOpen &&
    a.onSearching === b.onSearching &&
    a.onBack === b.onBack &&
    a.backLabel === b.backLabel &&
    a.footerLink?.href === b.footerLink?.href &&
    a.footerLink?.label === b.footerLink?.label &&
    (b.isSearching
      ? a.groups === b.groups && a.searchFallback === b.searchFallback
      : a.searchFallback?.label === b.searchFallback?.label && sameNode(a.searchFallback?.icon, b.searchFallback?.icon) && sameMenu(a.groups, b.groups))
  );
}

function SettingsNavView({ groups, footerLink, onBack, backLabel, searchFallback, currentId, narrow, onSearching, onOpen }: SettingsNavProps) {
  const m = useMessages();
  const chrome = useWindowChrome();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const text = query.trim();
  const search = (next: string) => {
    setQuery(next);
    onSearching(next.trim() !== "");
  };
  const hits = searchSettings(groups, text);
  useSlidingRow(listRef, currentId);

  const rows = () => [...(listRef.current?.querySelectorAll<HTMLElement>("[data-nav-row]") ?? [])];
  const onEnter = () => {
    const first = hits[0];
    // Le nom d'une rubrique ouvre la rubrique ; sinon le premier réglage trouvé.
    if (first) onOpen(first.category.id, first.isNamed ? undefined : first.entries[0]);
  };
  const onListKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    const all = rows();
    const at = all.findIndex((el) => el === document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    if (at + step < 0) inputRef.current?.focus();
    else all[at + step]?.focus();
  };

  const entry = (c: SettingsCategory) => {
    const isCurrent = c.id === currentId && !narrow;
    return (
      <button key={c.id} type="button" data-nav-row="" data-category={c.id} aria-current={isCurrent ? "page" : undefined} onClick={() => onOpen(c.id)} className={cx(row, "font-[470]", narrow && "h-11")}>
        {isCurrent && <span aria-hidden data-nav-mark="" className="absolute inset-0 -z-1 rounded-md bg-selected" />}
        <span aria-hidden className={cx("flex size-4 shrink-0 items-center justify-center [&_svg]:size-4", isCurrent ? "text-accent-text" : "text-fg-2")}>
          {c.icon}
        </span>
        <span className="min-w-0 truncate">{c.label}</span>
        <EntryFigure category={c} />
        {narrow && <ChevronRight size={16} className={cx("shrink-0 text-fg-3", !c.count && !c.progress && "ml-auto")} />}
      </button>
    );
  };

  return (
    <nav
      aria-label={m.settingsSections}
      className={cx("socle-side relative flex min-h-0 min-w-0 flex-col bg-surface-side", narrow ? "w-full" : "border-r border-line")}
    >
      {/* macOS : la place des feux, puis la recherche ; ailleurs, la recherche est à la hauteur de la barre du haut. */}
      {chrome.isMacWindow && <div className="h-10 shrink-0" {...chrome.drag} />}
      <div className={cx("flex shrink-0 items-center gap-1 px-2", chrome.isMacWindow ? "h-9" : "h-(--bar-h)", narrow && chrome.isWindows && "pr-[146px]")} {...chrome.drag}>
        {onBack && <IconButton icon={<ArrowLeft />} label={backLabel ?? m.settingsBack} shortcut="Escape" onPress={onBack} />}
        <SearchField value={query} onChange={search} onEnter={onEnter} onDown={() => rows()[0]?.focus()} inputRef={inputRef} />
        {narrow && chrome.isWindows && chrome.windowControls && <WindowButtons controls={chrome.windowControls} />}
      </div>
      <div ref={listRef} onKeyDown={onListKey} className="socle-focus-scroll relative flex min-h-0 flex-1 flex-col overflow-auto px-2 pt-1 pb-4 [scrollbar-width:none]">
        {!text &&
          groups.map((g) => (
            <div key={g.id} role="group" aria-label={g.title} className="mb-3 flex flex-col gap-px">
              {g.title && <div className="flex h-7 items-center px-2 text-sm font-[540] text-fg-2">{g.title}</div>}
              {g.categories.map(entry)}
            </div>
          ))}
        {text &&
          hits.map((hit) => (
            <div key={hit.category.id} role="group" aria-label={hit.category.label} className="mb-px flex flex-col gap-px">
              {entry(hit.category)}
              {hit.entries.map((e) => (
                <button key={`${e.section ?? ""}/${e.id}/${e.label}`} type="button" data-nav-row="" data-entry={e.id} onClick={() => onOpen(hit.category.id, e)} className={cx(row, "pl-[34px] font-[430] text-fg-2 hover:text-fg", narrow ? "h-11" : "h-7")}>
                  <span className="min-w-0 truncate">{e.label}</span>
                </button>
              ))}
            </div>
          ))}
        {text && hits.length === 0 && (
          <div className="flex flex-col items-start gap-3 px-2 py-2.5">
            <p role="status" className="m-0 text-md text-fg-2">
              {m.noSettingsFound}
            </p>
            {searchFallback && (
              <Button onPress={() => searchFallback.onPress(text)} {...(searchFallback.icon ? { icon: searchFallback.icon } : {})}>
                {searchFallback.label}
              </Button>
            )}
          </div>
        )}
        {footerLink && !text && (
          <a href={footerLink.href} target="_blank" rel="noopener noreferrer" className={cx(row, "mt-auto font-[470] text-fg-2")}>
            <span className="min-w-0 flex-1 truncate">{footerLink.label}</span>
            <ExternalArrow size={14} className="shrink-0" />
          </a>
        )}
      </div>
    </nav>
  );
}

export const SettingsNav: MemoExoticComponent<(props: SettingsNavProps) => ReactNode> = memo(SettingsNavView, sameNav);
SettingsNav.displayName = "SettingsNav";

/* ---------- Barre du haut ---------- */

/** Interrupteur de toute la rubrique : il dit son état à droite de lui. */
function MainSwitch({ item }: { item: SettingsMainSwitch }) {
  const m = useMessages();
  const [on, apply] = useApplied(item.value, item.onChange);
  return (
    <span className="mx-2 inline-flex shrink-0 items-center gap-2.5">
      <Toggle hideLabel isSelected={on} onChange={(v) => void apply(v)} {...(item.isDisabled ? { isDisabled: true } : {})}>
        {item.label}
      </Toggle>
      {/* Déjà dit par l'interrupteur aux lecteurs d'écran ; à la souris, le texte agit comme lui. */}
      <span aria-hidden onClick={() => !item.isDisabled && void apply(!on)} className="cursor-default text-md font-medium select-none">
        {on ? (item.onText ?? m.settingOn) : (item.offText ?? m.settingOff)}
      </span>
    </span>
  );
}

interface SettingsBarProps {
  category: SettingsCategory;
  titleId: string;
  tabs: SettingsTab[];
  tab: string | undefined;
  tabsId: string;
  onTab: (id: string) => void;
  narrow: boolean;
  /** Fenêtre étroite : revient au menu. */
  onMenu: () => void;
}

function SettingsBarView({ category, titleId, tabs, tab, tabsId, onTab, narrow, onMenu }: SettingsBarProps) {
  const m = useMessages();
  const notify = useNotify();
  const chrome = useWindowChrome();
  const { page } = category;
  // Le « ? » d'une section sans titre visible suit le nom de la rubrique (D-810).
  const hint = page ? undefined : category.sections.find((s) => repeatsCategory(s, category))?.hint;
  const tabRow = tab !== undefined && <Tabs id={tabsId} placement="content" pageTitle={category.label} items={tabs} selectedId={tab} onSelectionChange={onTab} />;
  const given = page ? page.actions : category.actions;
  const actions = given?.some((a) => !a.isHidden) ? (
    <ActionBar
      actions={given}
      zone="bar"
      subject={page?.title ?? category.label}
      onError={(_a, error) => {
        const description = errorText(error);
        notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
      }}
    />
  ) : null;
  return (
    <>
      <header className={cx("relative flex h-(--bar-h) min-w-0 shrink-0 items-center gap-1.5 border-b border-line", narrow ? "pl-2" : "pl-5", chrome.isWindows ? "pr-[146px]" : "pr-3")} {...chrome.drag}>
        {page ? (
          <span className={cx("inline-flex shrink-0 items-center gap-1.5", !narrow && "-ml-2")}>
            <IconButton icon={<ArrowLeft />} label={page.backLabel} onPress={page.onBack} />
            {page.icon && <IconTile icon={page.icon} hue={page.hue} size="sm" />}
          </span>
        ) : narrow ? (
          <IconButton icon={<ChevronLeft />} label={m.backToSections} onPress={onMenu} />
        ) : (
          <span aria-hidden className="inline-grid shrink-0 place-items-center text-accent-text [&_svg]:size-[17px]">
            {category.icon}
          </span>
        )}
        <h1 id={titleId} className="m-0 ml-1 min-w-0 truncate text-md font-heading">
          {page?.title ?? category.label}
        </h1>
        {hint && <HintMark text={hint} />}
        {!narrow && tabRow && <span className="ml-2.5 flex min-w-0 shrink">{tabRow}</span>}
        <span className="min-w-2 flex-1" />
        {!narrow && actions}
        {category.mainSwitch && !page && <MainSwitch key={category.id} item={category.mainSwitch} />}
        {chrome.isWindows && chrome.windowControls && <WindowButtons controls={chrome.windowControls} />}
      </header>
      {/* Fenêtre étroite : les onglets et les boutons ont leur ligne, sous le nom. */}
      {narrow && (tabRow || actions) && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          {tabRow && <span className="flex min-w-0 max-w-full">{tabRow}</span>}
          {actions}
        </div>
      )}
    </>
  );
}

export const SettingsBar: MemoExoticComponent<(props: SettingsBarProps) => ReactNode> = memo(SettingsBarView);
SettingsBar.displayName = "SettingsBar";
