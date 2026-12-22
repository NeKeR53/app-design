/*
 * Barre du haut remplie par la page (D-498). Spec : AppShell.spec.md, « AppShell.PageBar ».
 * La page rend <AppShell.PageBar …/> où elle veut dans son contenu : le titre, les vues et les réglages
 * du panneau remontent à AppShell ; les actions, l'icône et le panneau y sont rendus par portail.
 * Démontée avec la page, rien ne reste.
 */
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Hue } from "../../lib/hue";
import type { TabItem } from "../../components/Tabs/Tabs";

/** Réglages de l'objet affiché (un agent, une page), à côté de son nom (D-765). */
export interface PageSettings {
  /** Ouvre ou ferme les réglages : panneau, fenêtre ou page, au choix de l'app. */
  onPress: () => void;
  /** Nom du bouton et info-bulle. Défaut : « Réglages : {nom} ». */
  label?: string;
  /** Les réglages sont affichés : le bouton est marqué. */
  isOpen?: boolean;
}

export interface PageBarProps {
  /** Nom de la page, dans la barre supérieure. Remplace `pageTitle` d'AppShell. */
  title: string;
  /** Icône de la page, avant son nom (D-466). */
  icon?: ReactNode;
  /** Teinte de `icon`. */
  hue?: Hue;
  /** Vues de la page en onglets (D-021). */
  views?: TabItem[];
  activeView?: string;
  onViewChange?: (id: string) => void;
  onViewClose?: (id: string) => void;
  /** Réglages de l'objet affiché : un bouton à côté de son nom (D-765). */
  settings?: PageSettings;
  /** Actions de la page : `ActionBar zone="topbar"` (D-222). Rendues avant celles d'AppShell. */
  actions?: ReactNode;
  /** Contenu du panneau de détail de la page ; sans lui, ni colonne ni bouton (D-018). */
  detail?: ReactNode;
  detailWidth?: "default" | "form";
  detailExpandable?: boolean;
  isDetailOpen?: boolean;
  onDetailOpenChange?: (isOpen: boolean) => void;
  /** Cadre du contenu sous le bandeau d'AppShell (D-599) : `none` pour une page qui pose déjà ses blocs. */
  contentFrame?: "frame" | "none";
}

/** Ce que la page publie : des valeurs simples, comparées avant de redessiner la barre. */
export interface PageBarState {
  title: string;
  hasIcon: boolean;
  hue: Hue | undefined;
  views: TabItem[] | undefined;
  activeView: string | undefined;
  closableViews: boolean;
  settings: { label: string | undefined; isOpen: boolean | undefined } | undefined;
  hasDetail: boolean;
  detailWidth: "default" | "form" | undefined;
  detailExpandable: boolean | undefined;
  isDetailOpen: boolean | undefined;
  contentFrame: "frame" | "none" | undefined;
}

export interface PageBarCallbacks {
  onViewChange?: (id: string) => void;
  onViewClose?: (id: string) => void;
  onSettings?: () => void;
  onDetailOpenChange?: (isOpen: boolean) => void;
}

export interface PageBarSlots {
  icon: HTMLElement | null;
  actions: HTMLElement | null;
  /** Boutons d'affichage des zones d'un `Workspace` (D-598). */
  zones: HTMLElement | null;
  detail: HTMLElement | null;
}

interface PageBarHost {
  publish: (state: PageBarState | null) => void;
  callbacks: MutableRefObject<PageBarCallbacks>;
  slots: PageBarSlots;
}

export const PageBarContext = createContext<PageBarHost | null>(null);

const same = (a: PageBarState | null, b: PageBarState | null) => JSON.stringify(a) === JSON.stringify(b);

/** État d'AppShell pour la barre publiée par la page. Usage interne. */
export function usePageBarHost(zones: HTMLElement | null = null) {
  const [state, setState] = useState<PageBarState | null>(null);
  const callbacks = useRef<PageBarCallbacks>({});
  const [icon, setIcon] = useState<HTMLElement | null>(null);
  const [actions, setActions] = useState<HTMLElement | null>(null);
  const [detail, setDetail] = useState<HTMLElement | null>(null);
  const publish = useCallback((next: PageBarState | null) => setState((prev) => (same(prev, next) ? prev : next)), []);
  // Stable tant que les emplacements ne changent pas : la page ne republie pas à chaque rendu d'AppShell.
  const host = useMemo<PageBarHost>(() => ({ publish, callbacks, slots: { icon, actions, zones, detail } }), [publish, icon, actions, zones, detail]);
  return {
    state,
    host,
    slotRefs: { icon: setIcon, actions: setActions, detail: setDetail },
  };
}

/** La page remplit la barre du haut d'AppShell (D-498). Hors d'AppShell, ne rend rien. */
export function PageBar({ title, icon, hue, views, activeView, onViewChange, onViewClose, settings, actions, detail, detailWidth, detailExpandable, isDetailOpen, onDetailOpenChange, contentFrame }: PageBarProps) {
  const host = useContext(PageBarContext);
  // Les rappels changent à chaque rendu : ils passent par une référence, sans redessiner la barre.
  useLayoutEffect(() => {
    if (host) host.callbacks.current = { ...(onViewChange ? { onViewChange } : {}), ...(onViewClose ? { onViewClose } : {}), ...(settings ? { onSettings: settings.onPress } : {}), ...(onDetailOpenChange ? { onDetailOpenChange } : {}) };
  });
  const state: PageBarState = {
    title,
    hasIcon: Boolean(icon),
    hue,
    views: views?.map((v) => ({ ...v })),
    activeView,
    closableViews: Boolean(onViewClose),
    settings: settings ? { label: settings.label, isOpen: settings.isOpen } : undefined,
    hasDetail: Boolean(detail),
    detailWidth,
    detailExpandable,
    isDetailOpen,
    contentFrame,
  };
  const key = JSON.stringify(state);
  useLayoutEffect(() => {
    host?.publish(JSON.parse(key) as PageBarState);
  }, [host, key]);
  // Au démontage seulement : la barre revient aux valeurs d'AppShell.
  const hostRef = useRef(host);
  hostRef.current = host;
  useLayoutEffect(
    () => () => {
      hostRef.current?.publish(null);
      if (hostRef.current) hostRef.current.callbacks.current = {};
    },
    [],
  );
  if (!host) return null;
  return (
    <>
      {icon && host.slots.icon && createPortal(icon, host.slots.icon)}
      {actions && host.slots.actions && createPortal(actions, host.slots.actions)}
      {detail && host.slots.detail && createPortal(detail, host.slots.detail)}
    </>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
PageBar.displayName = "PageBar";
