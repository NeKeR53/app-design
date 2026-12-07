/*
 * Actions des gabarits dans la barre du haut (D-561). Spec : AppShell.spec.md, Page.spec.md, ListPage.spec.md.
 * L'app dit, par `TopBarActionsProvider`, qu'une barre du haut reçoit les actions de la page. `Page` et `ListPage` lui
 * remettent seulement l'action de l'app pour la vue, Actualiser (`kind: "refresh"`) ; les actions du contenu (ajouter,
 * exporter, tout replier) restent à droite de leur bandeau, la recherche et les filtres à gauche (D-575, D-553).
 */
import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import type { Action } from "../ActionBar/ActionBar";

export interface TopBarActionsOptions {
  /** Objet des actions, pour leur nom accessible : le titre de la `ListPage`, `actionsLabel` de la `Page`. */
  subject?: string;
}

/**
 * Reçoit les actions de la page, ou `null` quand elle n'en a plus (gabarit démonté, liste vide d'actions). Les actions
 * reçues sont stables : la fonction n'est rappelée que si ce qui se voit change (libellé, icône, état). Leur `onPress`
 * appelle la dernière version de l'action, puis `onActionDone` ou `onActionError` du gabarit ; sans `onActionError`,
 * l'échec est rejeté, pour que la barre le signale.
 */
export type TopBarActionsListener = (actions: Action[] | null, options: TopBarActionsOptions) => void;

const TopBarActionsContext = createContext<TopBarActionsListener | null>(null);

export interface TopBarActionsProviderProps {
  /** Reçoit les actions des gabarits, pour les dessiner dans la barre du haut (`ActionBar` zone `topbar`). */
  onChange: TopBarActionsListener;
  children: ReactNode;
}

/**
 * Dit aux gabarits que la barre du haut reçoit leur Actualiser, et qu'ils posent leurs filtres et leurs actions du
 * contenu dans un bandeau gris, comme `AppShell contentBar` (D-561, D-575). Sans lui, rien ne change.
 */
export function TopBarActionsProvider({ onChange, children }: TopBarActionsProviderProps) {
  const latest = useRef(onChange);
  latest.current = onChange;
  const listener = useMemo<TopBarActionsListener>(() => (actions, options) => latest.current(actions, options), []);
  return <TopBarActionsContext.Provider value={listener}>{children}</TopBarActionsContext.Provider>;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === "object" && value !== null && typeof (value as { then?: unknown }).then === "function";
}

/** Nom du composant d'une icône : il suffit à dire si l'icône a changé. */
function iconKey(icon: ReactNode): string | null {
  if (!icon || typeof icon !== "object" || !("type" in icon)) return icon ? String(icon) : null;
  const type = icon.type as string | { displayName?: string; name?: string };
  return typeof type === "string" ? type : (type.displayName ?? type.name ?? "icon");
}

/** Ce qui se voit d'une action : il change, la barre du haut est rappelée. */
function visible(action: Action) {
  return [
    action.id,
    action.label,
    iconKey(action.icon),
    action.primary ?? false,
    action.danger ?? false,
    action.confirm ?? null,
    action.shortcut ?? null,
    action.isDisabled ?? false,
    action.disabledReason ?? null,
    action.isHidden ?? false,
    action.kind ?? null,
    action.isRefreshing ?? false,
  ];
}

/** Action de l'app pour la vue, qui monte dans la barre du haut : Actualiser (D-575). */
const isTopBarAction = (action: Action) => action.kind === "refresh";

/**
 * Usage interne (Page, ListPage). Sous `TopBarActionsProvider`, remet Actualiser à la barre du haut et renvoie
 * `hosted: true` avec les autres actions, à dessiner dans le bandeau du gabarit (`local`). Sans fournisseur, ne fait
 * rien : `hosted: false` et toutes les actions.
 */
export function useTopBarActions(
  actions: ReadonlyArray<Action> | undefined,
  {
    subject,
    onError,
    onDone,
  }: {
    subject?: string | undefined;
    onError?: ((action: Action, error: unknown) => void) | undefined;
    onDone?: ((action: Action) => void) | undefined;
  } = {},
): { hosted: boolean; local: Action[] } {
  const target = useContext(TopBarActionsContext);
  const up = target ? (actions ?? []).filter(isTopBarAction) : [];
  const latest = useRef({ actions: up, onError, onDone });
  latest.current = { actions: up, onError, onDone };
  const signature = target ? JSON.stringify([subject ?? null, up.map(visible)]) : "";

  // Le gabarit part : la barre du haut ne garde pas ses actions.
  useLayoutEffect(() => {
    if (!target) return;
    return () => target(null, {});
  }, [target]);

  useLayoutEffect(() => {
    if (!target) return;
    const press = (id: string) => {
      const { actions: current, onError: fail, onDone: done } = latest.current;
      const action = current?.find((candidate) => candidate.id === id);
      if (!action) return undefined;
      const failed = (error: unknown) => {
        if (!fail) throw error;
        fail(action, error);
      };
      let result: unknown;
      try {
        result = action.onPress?.();
      } catch (error) {
        failed(error);
        return undefined;
      }
      if (isThenable(result)) return Promise.resolve(result).then(() => done?.(action), failed);
      done?.(action);
      return result;
    };
    const stable = (latest.current.actions ?? []).map((action) => ({ ...action, onPress: () => press(action.id) }));
    target(stable.length ? stable : null, subject ? { subject } : {});
    // `signature` dit ce qui se voit ; les fonctions passent par `latest`.
  }, [target, signature]);

  const all = actions ? [...actions] : [];
  return target ? { hosted: true, local: all.filter((action) => !isTopBarAction(action)) } : { hosted: false, local: all };
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
TopBarActionsProvider.displayName = "TopBarActionsProvider";
