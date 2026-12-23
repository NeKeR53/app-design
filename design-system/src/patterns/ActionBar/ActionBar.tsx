/*
 * Modèle Action et ActionBar. Spec : ActionBar.spec.md (D-110 à D-118, D-220 à D-222, D-499).
 * L'app décrit ses actions par des données ; la zone décide de leur forme.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Button } from "../../components/Button/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Check, CodeIcon, Copy, Folder, MoreHorizontal, RefreshCw } from "../../icons";
import { useConfirmFn, type ConfirmRequest } from "../../lib/confirm";
import { useMedia } from "../../lib/media";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { useInBand } from "../AppShell/contentZone";

/** Une action, décrite par ce qu'elle fait (D-110). */
export interface Action {
  /** Identifiant stable, unique dans la barre. */
  id: string;
  /** Verbe à l'infinitif, et objet si le contexte ne le donne pas. */
  label: string;
  /** Ce que fait l'action. Une promesse déclenche l'attente (D-116). Facultatif pour `kind: "copy"`. */
  onPress?: () => unknown;
  /** Icône de l'app (D-011). Sans icône, l'action va dans « … », sauf l'action principale à texte. */
  icon?: ReactNode;
  /** L'action attendue de la zone. Une seule : la première compte. */
  primary?: boolean;
  /** Action destructrice : en dernier, confirmée (D-115), sauf `confirm: false`. En rouge dans « … ». */
  danger?: boolean;
  /**
   * Question de confirmation ; le texte seul est le titre. `false` : pas de question pour une action `danger` que l'app
   * sait annuler ; elle montre alors une notification avec « Annuler » (D-807).
   */
  confirm?: false | string | { title: string; message?: string; confirmLabel?: string };
  /** Raccourci affiché, par exemple "Mod+E" (D-032, D-048). L'app le déclare elle-même. */
  shortcut?: string;
  isDisabled?: boolean;
  /**
   * Inactive avec une raison : le contrôle garde le focus, un clic ne fait rien, la raison est
   * dans l'info-bulle (bouton) ou sous le libellé (menu « … »). Prime sur `isDisabled`.
   */
  disabledReason?: string;
  /** L'action n'existe pas dans cet état : elle n'est pas rendue. */
  isHidden?: boolean;
  /**
   * Action normée (D-499) : le socle fixe l'icône, le raccourci et le retour.
   * `refresh` : flèche circulaire, F5 et Mod+R tant que la barre est affichée, attente pendant `isRefreshing`.
   * `copy` : copie `copyValue` (sans `onPress` à fournir), « Copié » et coche pendant 2 s ; un échec passe par `onError`.
   * `openFolder`, `openEditor` : dossier ou chevrons ; `disabledReason` dit pourquoi l'ouverture est impossible.
   */
  kind?: "refresh" | "copy" | "openFolder" | "openEditor";
  /** `kind: "copy"` : texte copié, ou fonction qui le donne au moment du clic. */
  copyValue?: string | (() => string | Promise<string>);
  /** `kind: "refresh"` : relecture en cours, lancée par l'app ou par l'action. */
  isRefreshing?: boolean;
}

const KIND_ICON = { refresh: <RefreshCw />, copy: <Copy />, openFolder: <Folder />, openEditor: <CodeIcon /> } as const;
const COPIED_MS = 2000;

/**
 * Actions normées (D-499) : icône et raccourci par défaut, « Copié » après une copie, F5 et Mod+R pour `refresh`.
 * Usage interne d'ActionBar ; les autres actions passent telles quelles.
 */
function useStandardActions(actions: ReadonlyArray<Action>, listenShortcut: boolean, run: (a: Action) => void): { actions: Action[]; refreshing: ReadonlySet<string> } {
  const m = useMessages();
  const { isMac } = useSocle();
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const out = actions.map((a): Action => {
    if (!a.kind) return a;
    const base: Action = { ...a, icon: a.icon ?? KIND_ICON[a.kind] };
    if (a.kind === "refresh") return { ...base, shortcut: a.shortcut ?? "F5" };
    if (a.kind === "copy") {
      const done = copied === a.id;
      return {
        ...base,
        ...(done ? { label: m.copied, icon: <Check /> } : {}),
        onPress: async () => {
          const raw = a.copyValue;
          const text = typeof raw === "function" ? await raw() : (raw ?? "");
          await navigator.clipboard.writeText(text);
          await a.onPress?.();
          clearTimeout(timer.current);
          setCopied(a.id);
          timer.current = setTimeout(() => setCopied(null), COPIED_MS);
        },
      };
    }
    return base;
  });
  const refresh = out.find((a) => a.kind === "refresh" && !a.isHidden && !a.isDisabled && !a.disabledReason && !a.isRefreshing);
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  const runRef = useRef(run);
  runRef.current = run;
  useEffect(() => {
    if (!listenShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const mod = isMac ? e.metaKey : e.ctrlKey;
      const isRefresh = (e.key === "F5" && !mod && !e.altKey && !e.shiftKey) || (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "r");
      const a = refreshRef.current;
      if (!isRefresh || !a || e.defaultPrevented) return;
      e.preventDefault();
      runRef.current(a);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listenShortcut, isMac]);
  const refreshing = new Set(out.filter((a) => a.kind === "refresh" && a.isRefreshing).map((a) => a.id));
  return { actions: out, refreshing };
}

/** Zone où se trouve la barre ; elle fixe la règle (D-111). */
export type ActionZone = "topbar" | "header" | "toolbar" | "section" | "row" | "empty" | "inline" | "panel" | "bar";

export interface ArrangedActions {
  /** Action principale à texte (absente en `row` ; en `topbar`, seulement sans icône, D-220). */
  primary: Action | undefined;
  /** Actions en bouton-icône, dans l'ordre. */
  icons: Action[];
  /** Entrées du menu « … », avant le séparateur. */
  menu: Action[];
  /** Actions danger, en dernier dans « … » (D-115). */
  danger: Action[];
}

const maxIcons: Record<ActionZone, number> = { topbar: 3, header: 3, toolbar: 3, section: 2, row: 1, empty: 0, inline: 3, panel: 2, bar: 3 };
const collapsesWhenNarrow = new Set<ActionZone>(["topbar", "header", "toolbar"]);

/** Repli selon la place, en zone `topbar` (D-221) : ce qui tient encore dans la barre. */
export interface ActionFit {
  /** Icônes visibles au plus ; les suivantes passent dans « … », avant les autres entrées. */
  icons: number;
  /** Faux : l'action principale à texte passe en tête de « … ». */
  primary: boolean;
}

/** La règle seule, sans rendu (D-111 à D-114, D-117, D-220, D-221). */
export function arrangeActions(actions: ReadonlyArray<Action>, zone: ActionZone, options: { narrow?: boolean; fit?: ActionFit } = {}): ArrangedActions {
  const shown = actions.filter((a) => !a.isHidden);
  const main = zone === "row" ? undefined : shown.find((a) => a.primary && !a.danger);
  if (zone === "empty") return { primary: main, icons: [], menu: [], danger: [] };

  const others = shown.filter((a) => a !== main);
  const danger = others.filter((a) => a.danger);
  const safe = others.filter((a) => !a.danger);
  let primary: Action | undefined = main;
  let icons: Action[];
  let lead: Action[] = [];

  if (zone === "topbar") {
    // D-112 : l'action principale à icône reste une icône, en premier.
    // D-220 : sans icône, elle devient un bouton à texte, tout à droite.
    if (main?.icon) primary = undefined;
    const max = options.narrow ? 0 : maxIcons.topbar;
    const rest = safe.filter((a) => a.icon).slice(0, main?.icon ? Math.max(0, max - 1) : max);
    const all = main?.icon ? [main, ...rest] : rest;
    // D-221 : quand la place manque, les icônes partent depuis la fin, puis le bouton à texte.
    const fit = options.fit;
    icons = fit ? all.slice(0, Math.max(0, fit.icons)) : all;
    const folded = all.filter((a) => !icons.includes(a));
    if (primary && fit && !fit.primary) {
      lead = [primary, ...folded];
      primary = undefined;
    } else lead = folded;
  } else if (zone === "inline") {
    // D-662 : sous un titre (en-tête de Modal), chaque action est un bouton à texte visible, avec ou sans icône ;
    // 3 au plus après l'action principale, le reste et les actions danger dans « … ».
    icons = safe.slice(0, maxIcons.inline);
  } else if (zone === "panel") {
    // D-811 : sous le titre d'un panneau, deux boutons à texte (l'action principale comprise), puis « … ». Une seule
    // action danger à icône, sans rien d'autre dans « … », se voit : un bouton-icône, au bord droit.
    icons = safe.slice(0, main ? maxIcons.panel - 1 : maxIcons.panel);
    const only = danger[0];
    if (danger.length === 1 && only?.icon && safe.length === icons.length) return { primary, icons: [...icons, only], menu: [], danger: [] };
  } else if (zone === "bar") {
    // D-825 : dans la barre du haut des Réglages, trois boutons à texte au plus, l'action principale en dernier.
    icons = safe.slice(0, main ? maxIcons.bar - 1 : maxIcons.bar);
  } else if (zone === "row") {
    // D-114, D-807 : deux contrôles au plus. Une ou deux actions à icône se voient toutes les deux, la destructrice en
    // dernier ; « … » ne vient qu'à partir de trois actions, ou pour une action sans icône.
    if (others.length <= 2 && others.every((a) => a.icon)) return { primary: undefined, icons: [...safe, ...danger], menu: [], danger: [] };
    icons = safe.filter((a) => a.icon).slice(0, 1);
  } else {
    const max = options.narrow && collapsesWhenNarrow.has(zone) ? 0 : maxIcons[zone];
    icons = safe.filter((a) => a.icon).slice(0, max);
  }
  const menu = [...lead, ...safe.filter((a) => !icons.includes(a) && !lead.includes(a))];
  return { primary, icons, menu, danger };
}

export function confirmRequest(action: Action, question: (label: string) => string): ConfirmRequest | null {
  if (action.confirm === false || (!action.danger && !action.confirm)) return null;
  const c = typeof action.confirm === "string" ? { title: action.confirm } : action.confirm;
  return {
    title: c?.title ?? question(action.label),
    ...(c && "message" in c && c.message ? { message: c.message } : {}),
    confirmLabel: (c && "confirmLabel" in c && c.confirmLabel) || action.label,
    danger: Boolean(action.danger),
  };
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === "object" && value !== null && typeof (value as { then?: unknown }).then === "function";
}

export interface ActionBarProps {
  /** Les actions, dans l'ordre voulu. */
  actions: ReadonlyArray<Action>;
  /** La zone, qui fixe la règle (D-111). */
  zone: ActionZone;
  /** Objet des actions, dans le nom du groupe : « Actions sur Rapport trimestriel ». */
  subject?: string;
  /** Appelé si `onPress` lève une erreur ou rejette sa promesse (D-116). */
  onError?: (action: Action, error: unknown) => void;
  /** Appelé après la réussite d'une action. */
  onDone?: (action: Action) => void;
}

/**
 * Lance une action selon D-115 et D-116 : confirmation, attente pendant la promesse, `onDone` ou `onError`.
 * Usage interne (ActionBar, actions de ligne des gabarits).
 */
export function useActionRunner({ onError, onDone }: { onError?: ActionBarProps["onError"] | undefined; onDone?: ActionBarProps["onDone"] | undefined } = {}) {
  const m = useMessages();
  const confirm = useConfirmFn();
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const running = useRef(new Set<string>());
  const run = async (action: Action) => {
    if (action.isDisabled || action.disabledReason || running.current.has(action.id)) return;
    const request = confirmRequest(action, m.confirmQuestion);
    if (request && !(await confirm(request))) return;
    let result: unknown;
    try {
      result = action.onPress?.();
    } catch (error) {
      onError?.(action, error);
      return;
    }
    if (!isThenable(result)) {
      onDone?.(action);
      return;
    }
    running.current.add(action.id);
    setPending(new Set(running.current));
    try {
      await result;
      onDone?.(action);
    } catch (error) {
      onError?.(action, error);
    } finally {
      running.current.delete(action.id);
      setPending(new Set(running.current));
    }
  };
  return { run, pending };
}

/** Barre d'actions dessinée d'après des `Action` : icônes, « … », action principale à droite. */
export function ActionBar({ actions: given, zone, subject, onError, onDone }: ActionBarProps) {
  const m = useMessages();
  const narrow = useMedia("(max-width: 640px)");
  const runner = useActionRunner({ onError, onDone });
  const standard = useStandardActions(given, zone === "topbar" || zone === "toolbar" || zone === "header", (a) => void runner.run(a));
  const actions = standard.actions;
  const run = runner.run;
  const pending: ReadonlySet<string> = standard.refreshing.size ? new Set([...runner.pending, ...standard.refreshing]) : runner.pending;
  const group = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const full = arrangeActions(actions, zone, { narrow });
  const fit = useTopbarFit(zone === "topbar", group, measure, full);
  const { primary, icons, menu, danger } = fit ? arrangeActions(actions, zone, { narrow, fit }) : full;
  // Dans le bandeau gris, le bouton à texte est en `sm` (D-593) : il laisse autour de lui la marge du bandeau.
  const inBand = useInBand();

  if (zone === "empty") {
    return primary ? (
      <Button variant="primary" isDisabled={Boolean(primary.isDisabled)} {...reasonOf(primary)} isPending={pending.has(primary.id)} onPress={() => void run(primary)}>
        {primary.label}
      </Button>
    ) : null;
  }
  if (!primary && icons.length + menu.length + danger.length === 0) return null;
  const menuOf = (entries: Action[], dangers: Action[]) => (
    <DropdownMenu label={m.moreActions} placement="bottom end" trigger={<IconButton icon={<MoreHorizontal />} label={m.moreActions} isPending={[...entries, ...dangers].some((a) => pending.has(a.id))} />}>
      {entries.map(item)}
      {entries.length > 0 && dangers.length > 0 && <DropdownMenu.Separator />}
      {dangers.map(item)}
    </DropdownMenu>
  );

  const item = (a: Action) => (
    <DropdownMenu.Item
      key={a.id}
      id={a.id}
      label={a.label}
      onAction={() => void run(a)}
      {...(a.icon ? { icon: a.icon } : {})}
      {...(a.shortcut ? { shortcut: a.shortcut } : {})}
      {...(a.danger ? { danger: true } : {})}
      {...(a.isDisabled || pending.has(a.id) ? { isDisabled: true } : {})}
      {...reasonOf(a)}
    />
  );
  // Zone `panel` (D-811) : les boutons à texte à gauche, la suppression ou « … » au bord droit.
  if (zone === "panel") {
    const texts = [...(primary ? [primary] : []), ...icons.filter((a) => !a.danger)];
    const removal = icons.find((a) => a.danger);
    return (
      <div role="group" aria-label={subject ? m.actionsOn(subject) : m.rowActions} className="flex min-w-0 flex-wrap items-center gap-1.5" data-zone={zone}>
        {texts.map((a) => (
          <Button key={a.id} variant={a === primary ? "primary" : "secondary"} isDisabled={Boolean(a.isDisabled)} {...reasonOf(a)} isPending={pending.has(a.id)} onPress={() => void run(a)} {...(a.icon ? { icon: a.icon } : {})}>
            {a.label}
          </Button>
        ))}
        {(removal || menu.length + danger.length > 0) && (
          <span className="ms-auto inline-flex">
            {removal ? (
              <IconButton icon={removal.icon} label={removal.label} onPress={() => void run(removal)} isPending={pending.has(removal.id)} {...(removal.isDisabled ? { isDisabled: true } : {})} {...reasonOf(removal)} />
            ) : (
              menuOf(menu, danger)
            )}
          </span>
        )}
      </div>
    );
  }
  // Zone `bar` (D-825) : des boutons à texte ; l'action principale au bout, « … » avant elle.
  if (zone === "bar")
    return (
      <div role="group" aria-label={subject ? m.actionsOn(subject) : m.rowActions} className="flex shrink-0 items-center gap-1.5" data-zone={zone}>
        {menu.length + danger.length > 0 && menuOf(menu, danger)}
        {[...icons, ...(primary ? [primary] : [])].map((a) => (
          <Button key={a.id} variant={a === primary ? "primary" : "secondary"} isDisabled={Boolean(a.isDisabled)} {...reasonOf(a)} isPending={pending.has(a.id)} onPress={() => void run(a)} {...(a.icon ? { icon: a.icon } : {})}>
            {a.label}
          </Button>
        ))}
      </div>
    );
  // Zone `inline` (D-662) : l'action principale d'abord, puis des boutons à texte, à gauche ; « … » en dernier.
  if (zone === "inline")
    return (
      <div role="group" aria-label={subject ? m.actionsOn(subject) : m.rowActions} className="flex min-w-0 flex-wrap items-center gap-2" data-zone={zone}>
        {primary && (
          <Button variant="primary" size="sm" isDisabled={Boolean(primary.isDisabled)} {...reasonOf(primary)} isPending={pending.has(primary.id)} onPress={() => void run(primary)} {...(primary.icon ? { icon: primary.icon } : {})}>
            {primary.label}
          </Button>
        )}
        {icons.map((a) => (
          <Button key={a.id} variant="secondary" size="sm" isDisabled={Boolean(a.isDisabled)} {...reasonOf(a)} isPending={pending.has(a.id)} onPress={() => void run(a)} {...(a.icon ? { icon: a.icon } : {})}>
            {a.label}
          </Button>
        ))}
        {menu.length + danger.length > 0 && menuOf(menu, danger)}
      </div>
    );
  // Une action du menu « … » en cours : le bouton « … » montre l'attente et ignore les clics (D-116).
  const menuPending = [...menu, ...danger].some((a) => pending.has(a.id));

  return (
    <div ref={group} role="group" aria-label={subject ? m.actionsOn(subject) : m.rowActions} className="relative flex shrink-0 items-center gap-0.5" data-zone={zone}>
      {zone === "topbar" && (
        // Gabarit invisible : largeur d'un bouton-icône et du bouton à texte, pour le repli (D-221).
        <span ref={measure} aria-hidden inert className="pointer-events-none invisible absolute top-0 right-0 flex items-center">
          <IconButton icon={<MoreHorizontal />} label="" />
          {full.primary && (
            <Button variant="primary" isDisabled={Boolean(full.primary.isDisabled)} isPending={pending.has(full.primary.id)}>
              {full.primary.label}
            </Button>
          )}
        </span>
      )}
      {icons.map((a) => (
        <IconButton
          key={a.id}
          icon={a.icon}
          label={a.label}
          onPress={() => void run(a)}
          isPending={pending.has(a.id)}
          {...(a.shortcut ? { shortcut: a.shortcut } : {})}
          {...(a.isDisabled ? { isDisabled: true } : {})}
          {...reasonOf(a)}
        />
      ))}
      {menu.length + danger.length > 0 && (
        <DropdownMenu label={m.moreActions} placement="bottom end" trigger={<IconButton icon={<MoreHorizontal />} label={m.moreActions} isPending={menuPending} />}>
          {menu.map(item)}
          {menu.length > 0 && danger.length > 0 && <DropdownMenu.Separator />}
          {danger.map(item)}
        </DropdownMenu>
      )}
      {primary && (
        <span className={zone === "topbar" ? "ml-1.5 inline-flex" : "ml-2 inline-flex"}>
          <Button
            variant={zone === "section" ? "secondary" : "primary"}
            size={zone === "section" || inBand ? "sm" : "md"}
            isDisabled={Boolean(primary.isDisabled)}
            {...reasonOf(primary)}
            isPending={pending.has(primary.id)}
            onPress={() => void run(primary)}
          >
            {primary.label}
          </Button>
        </span>
      )}
    </div>
  );
}

/** `disabledReason` d'une action, à passer au contrôle qui la dessine. */
function reasonOf(a: Action): { disabledReason?: string } {
  return a.disabledReason ? { disabledReason: a.disabledReason } : {};
}

/** Écart entre deux boutons de la barre (gap-0.5) et avant le bouton à texte en `topbar` (ml-1.5). */
const GAP = 2;
const TEXT_GAP = 6;

/**
 * Repli selon la place (D-221) : seulement dans la barre du haut d'AppShell, qui marque le slot
 * `data-socle-fit`. La largeur disponible est celle du slot, moins ses autres enfants (la cloche…).
 * Le slot a une largeur qui ne dépend pas de son contenu : le calcul ne boucle pas.
 */
function useTopbarFit(
  enabled: boolean,
  group: RefObject<HTMLDivElement | null>,
  measure: RefObject<HTMLSpanElement | null>,
  full: ArrangedActions,
): ActionFit | undefined {
  const [fit, setFit] = useState<ActionFit | undefined>(undefined);
  const iconCount = full.icons.length;
  const restCount = full.menu.length + full.danger.length;
  const hasText = Boolean(full.primary);
  useLayoutEffect(() => {
    const el = group.current;
    // Le slot, ou un emplacement `display: contents` qu'il contient (barre publiée par la page, D-498).
    const slot = el?.parentElement?.closest<HTMLElement>("[data-socle-fit]") ?? null;
    if (!enabled || !el || !slot || !slot.hasAttribute("data-socle-fit")) {
      setFit(undefined);
      return;
    }
    const compute = () => {
      const parts = measure.current?.children;
      const iconW = (parts?.[0] as HTMLElement | undefined)?.offsetWidth ?? 0;
      const textW = hasText ? ((parts?.[1] as HTMLElement | undefined)?.offsetWidth ?? 0) : 0;
      if (!iconW) return;
      const style = getComputedStyle(slot);
      const slotGap = parseFloat(style.columnGap) || 0;
      let avail = slot.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
      for (const child of Array.from(slot.children)) if (child !== el && !child.contains(el)) avail -= (child as HTMLElement).offsetWidth + slotGap;
      const need = (icons: number, text: boolean) => {
        const inMenu = restCount + (iconCount - icons) + (hasText && !text ? 1 : 0);
        const buttons = icons + (inMenu > 0 ? 1 : 0);
        return buttons * iconW + Math.max(0, buttons - 1) * GAP + (text ? textW + (buttons ? TEXT_GAP : 0) : 0);
      };
      // Largeur minimale du slot : ses autres enfants et « … », tout replié.
      const others = slot.clientWidth - avail;
      const folded = iconCount + restCount + (hasText ? 1 : 0) > 0 ? iconW : 0;
      slot.style.setProperty("--socle-fit-min", `${Math.ceil(others + folded)}px`);
      let icons = iconCount;
      let text = hasText;
      while (icons > 0 && need(icons, text) > avail) icons--;
      if (text && need(0, true) > avail) text = false;
      setFit((prev) => (prev && prev.icons === icons && prev.primary === text ? prev : { icons, primary: text }));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(slot);
    if (measure.current) ro.observe(measure.current);
    for (const child of Array.from(slot.children)) if (child !== el && !child.contains(el)) ro.observe(child);
    return () => {
      ro.disconnect();
      slot.style.removeProperty("--socle-fit-min");
    };
  }, [enabled, group, measure, iconCount, restCount, hasText]);
  return enabled ? fit : undefined;
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ActionBar.displayName = "ActionBar";
