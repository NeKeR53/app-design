/**
 * Info-bulles Socle pour des éléments qui ne sont pas des boutons (usage interne) :
 * - OverflowTooltip : texte coupé avec une ellipse, texte complet dans la bulle,
 *   seulement s'il est vraiment coupé (Tooltip.spec.md, « Contenu ») ;
 * - HintTooltip : petite icône d'état non focusable (indicateur de sidebar, D-055).
 * La bulle s'ouvre au survol après 500 ms (D-031), ou tout de suite au focus clavier
 * de l'élément qui la contient (onglet, ligne, bouton).
 */
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Tooltip as RACTooltip, TooltipTriggerStateContext, type TooltipTriggerState } from "react-aria-components/Tooltip";
import { TOOLTIP_CLASS, TOOLTIP_DELAY } from "./Tooltip";
import { TopLayer } from "../../lib/topLayer";

const HOST = '[role="tab"],[role="row"],[role="columnheader"],[role="gridcell"],[role="menuitem"],[role="menuitemradio"],button,a';

/*
 * Écouteurs partagés (D-569) : un seul écouteur par type sur le document, pour toutes les info-bulles de l'app,
 * au lieu de six par texte coupé. Chaque hôte (onglet, ligne, cellule, bouton) s'inscrit dans `hosts`.
 */
interface HostEntry {
  show: (now: boolean) => void;
  hide: () => void;
}
const hosts = new Map<Element, Set<HostEntry>>();
const shown = new Set<HostEntry>();

function hostOf(target: EventTarget | null): Element | null {
  for (let el = target instanceof Element ? target : null; el; el = el.parentElement) if (hosts.has(el)) return el;
  return null;
}
const each = (host: Element | null, run: (entry: HostEntry) => void) => {
  if (host) for (const entry of hosts.get(host) ?? []) run(entry);
};
let installed = false;
function install() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  const opts = { capture: true, passive: true } as const;
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const host = hostOf(e.target);
    if (host && !(e.relatedTarget instanceof Node && host.contains(e.relatedTarget))) each(host, (entry) => entry.show(false));
  }, opts);
  document.addEventListener("pointerout", (e) => {
    const host = hostOf(e.target);
    if (host && !(e.relatedTarget instanceof Node && host.contains(e.relatedTarget))) each(host, (entry) => entry.hide());
  }, opts);
  document.addEventListener("pointerdown", (e) => each(hostOf(e.target), (entry) => entry.hide()), opts);
  document.addEventListener("focusin", (e) => {
    const host = e.target instanceof Element && hosts.has(e.target) ? e.target : null;
    if (host?.matches(":focus-visible")) each(host, (entry) => entry.show(true));
  }, opts);
  document.addEventListener("focusout", (e) => each(e.target instanceof Element && hosts.has(e.target) ? e.target : null, (entry) => entry.hide()), opts);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") for (const entry of [...shown]) entry.hide();
  }, opts);
}

function useHoverTooltip(ref: RefObject<HTMLElement | null>, onlyIfCut: boolean, rowRef?: { current: HTMLElement | null }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    install();
    // Bulle à côté : la ligne entière (et non sa cellule) l'ouvre et lui sert d'ancre, pour qu'elle s'ouvre hors de la
    // liste. C'est la ligne qui prend le focus clavier, et une bande repliée n'a pas de texte à survoler (D-761).
    const host = onlyIfCut ? ((rowRef && el.closest<HTMLElement>('[role="row"]')) ?? el.closest<HTMLElement>(HOST) ?? el) : el;
    if (rowRef) rowRef.current = host;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const allowed = () => !onlyIfCut || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    const entry: HostEntry = {
      show: (now) => {
        clearTimeout(timer);
        if (!allowed()) return;
        const openNow = () => {
          shown.add(entry);
          setOpen(true);
        };
        if (now) openNow();
        else timer = setTimeout(openNow, TOOLTIP_DELAY);
      },
      hide: () => {
        clearTimeout(timer);
        if (!shown.delete(entry)) return;
        setOpen(false);
      },
    };
    const set = hosts.get(host) ?? new Set<HostEntry>();
    set.add(entry);
    hosts.set(host, set);
    return () => {
      clearTimeout(timer);
      shown.delete(entry);
      set.delete(entry);
      if (!set.size) hosts.delete(host);
    };
  }, [ref, onlyIfCut, rowRef]);
  return [open, setOpen] as const;
}

type BubbleProps = {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  setOpen: (v: boolean) => void;
  text: string;
  placement?: "bottom" | "end";
};

function Bubble({ anchor, open, setOpen, text, placement = "bottom" }: BubbleProps) {
  // Sans TooltipTrigger, React Aria attend quand même un état dans son contexte : on le fournit.
  const state = useMemo<TooltipTriggerState>(
    () => ({ isOpen: open, open: () => setOpen(true), close: () => setOpen(false), shouldSkipAnimation: false }) as TooltipTriggerState,
    [open, setOpen],
  );
  return (
    <TooltipTriggerStateContext.Provider value={state}>
      <TopLayer anchor={anchor}>
        <RACTooltip triggerRef={anchor} placement={placement} offset={6} containerPadding={8} className={TOOLTIP_CLASS}>
          {text}
        </RACTooltip>
      </TopLayer>
    </TooltipTriggerStateContext.Provider>
  );
}

/**
 * `beside` : la bulle s'ouvre à droite de la ligne qui contient le texte, et non sous le texte.
 * Pour une liste serrée (sidebar, D-395), où une bulle dessous couvrirait la ligne suivante.
 */
export function OverflowTooltip({ text, textClass, children, beside = false }: { text: string; textClass?: string; children?: ReactNode; beside?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const rowRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useHoverTooltip(ref, true, beside ? rowRef : undefined);
  return (
    <>
      <span ref={ref} className={textClass ?? "min-w-0 truncate"}>
        {children ?? text}
      </span>
      {/* Bulle montée seulement ouverte : une liste de 1 000 lignes ne garde pas 1 000 bulles fermées (D-569). */}
      {open ? <Bubble anchor={beside ? rowRef : ref} open={open} setOpen={setOpen} text={text} placement={beside ? "end" : "bottom"} /> : null}
    </>
  );
}

export function HintTooltip({ label, frameClass, children }: { label: string; frameClass?: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useHoverTooltip(ref, false);
  return (
    <>
      <span ref={ref} role="img" aria-label={label} className={frameClass}>
        {children}
      </span>
      {open ? <Bubble anchor={ref} open={open} setOpen={setOpen} text={label} /> : null}
    </>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
OverflowTooltip.displayName = "OverflowTooltip";
HintTooltip.displayName = "HintTooltip";
