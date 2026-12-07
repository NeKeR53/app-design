/*
 * Schéma de blocs reliés par des flèches (C4, flux, dépendances). Spec : NodeDiagram.spec.md. Décision : D-562.
 * L'app place les blocs et trace les flèches (points) ; le composant dessine, zoome (Ctrl+molette), déplace un bloc
 * (glisser, Alt+flèches), relie deux blocs (glisser depuis la pastille) et ouvre un bloc ou une flèche (clic, Entrée).
 */
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { buttonReset, cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { EmptyState } from "../EmptyState/EmptyState";

export interface DiagramPoint {
  x: number;
  y: number;
}

export interface DiagramNode extends DiagramPoint {
  id: string;
  /** Titre du bloc, en gras (coupé à 34 caractères, entier dans l'info-bulle). */
  title: string;
  /** Petite ligne au-dessus du titre : le type du bloc (« Conteneur »). */
  kicker?: string;
  /** Ligne sous le titre : technologie, rôle (coupée à 40 caractères). */
  detail?: string;
  /** `external` : bord pointillé gris (hors du système) ; `missing` : bord rouge (à compléter). */
  tone?: "default" | "external" | "missing";
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  /** Tracé de la flèche, du départ à la pointe : deux points ou plus. */
  points: ReadonlyArray<DiagramPoint>;
  /** Verbe de la flèche (coupé à 32 caractères). */
  label?: string;
  /** Texte entier de l'info-bulle de la flèche. Défaut : `label`. */
  title?: string;
  /** Position du verbe. Défaut : milieu du premier segment, 6 px au-dessus. */
  labelAt?: DiagramPoint & { anchor?: "start" | "middle" };
}

export interface DiagramBoundary {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  /** Nature du cadre, après le titre : « [Système logiciel] ». */
  kicker?: string;
}

export interface NodeDiagramProps {
  /** Nom du schéma, lu par les lecteurs d'écran. */
  label: string;
  nodes: ReadonlyArray<DiagramNode>;
  edges?: ReadonlyArray<DiagramEdge> | undefined;
  /** Cadre pointillé autour d'une partie des blocs (le système, le conteneur). */
  boundary?: DiagramBoundary | undefined;
  /** Taille commune des blocs. */
  nodeSize: { width: number; height: number };
  /** Taille du dessin, en unités du schéma ; sans zoom, il s'ajuste à la largeur du cadre. */
  width: number;
  height: number;
  /** `fill` : le cadre remplit la hauteur de son parent (Page `fill`), le dessin s'y ajuste entier. */
  fill?: boolean | undefined;
  /** Outils posés en haut à droite du cadre : `IconButton`, `DropdownMenu`, `Popover`. */
  toolbar?: ReactNode | undefined;
  /** Nom de la barre d'outils. Défaut : « Actions du schéma » (i18n). */
  toolbarLabel?: string | undefined;
  /** Schéma vide : texte de l'état vide. */
  empty?: { title: string; description?: string | undefined } | undefined;
  onSelectNode?: ((id: string) => void) | undefined;
  onSelectEdge?: ((id: string) => void) | undefined;
  /** Glisser depuis la pastille d'un bloc vers un autre : les relie. */
  onConnect?: ((source: string, target: string) => void) | undefined;
  /** Bloc glissé ou déplacé avec Alt+flèches : sa nouvelle position, posée sur la grille. */
  onMove?: ((id: string, point: DiagramPoint) => void) | undefined;
  /** Pas de la grille des blocs déplacés. Défaut : 10. */
  grid?: number | undefined;
}

const shorten = (value: string, limit: number) => (value.length > limit ? `${value.slice(0, limit - 1)}…` : value);
/** Distance à parcourir avant qu'un appui devienne un glisser plutôt qu'un clic. */
const DRAG = 6;

type Drag = { id: string; downX: number; downY: number; x: number; y: number; dx: number; dy: number; active: boolean };
type Link = { source: string; downX: number; downY: number; x: number; y: number; active: boolean };

function activation(label: string, onActivate?: () => void) {
  if (!onActivate) return {};
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    onClick: onActivate,
    onKeyDown: (event: KeyboardEvent<SVGGElement>) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onActivate();
    },
  };
}

/** Schéma de blocs et de flèches, dans un cadre qui défile et zoome. */
export function NodeDiagram({
  label,
  nodes: given,
  edges = [],
  boundary,
  nodeSize,
  width,
  height,
  fill = false,
  toolbar,
  toolbarLabel,
  empty,
  onSelectNode,
  onSelectEdge,
  onConnect,
  onMove,
  grid = 10,
}: NodeDiagramProps) {
  const m = useMessages();
  const markerId = `socle-arrow-${useId().replace(/:/g, "")}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag>();
  const [link, setLink] = useState<Link>();
  const [zoom, setZoom] = useState<number>();
  const suppressClick = useRef(false);
  const wheelAnchor = useRef<{ x: number; y: number; ratio: number }>(undefined);
  const snap = (value: number) => Math.max(0, Math.round(value / grid) * grid);
  const { width: nodeW, height: nodeH } = nodeSize;

  const nodes = drag?.active ? given.map((n) => (n.id === drag.id ? { ...n, x: drag.x, y: drag.y } : n)) : given;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const toSvg = (clientX: number, clientY: number) => {
    const matrix = svgRef.current?.getScreenCTM();
    return matrix ? new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse()) : undefined;
  };
  const nodeAt = (x: number, y: number) => nodes.find((n) => x >= n.x && x <= n.x + nodeW && y >= n.y && y <= n.y + nodeH);
  const latest = useRef({ drag, link, toSvg, nodeAt, onMove, onConnect });
  latest.current = { drag, link, toSvg, nodeAt, onMove, onConnect };

  const afterDrag = () => {
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    });
  };

  // Glisser un bloc ou tracer une flèche : le pointeur est suivi dans toute la fenêtre ; Échap annule.
  const tracking = Boolean(drag || link);
  useEffect(() => {
    if (!tracking) return;
    const follow = (event: PointerEvent) => {
      const point = latest.current.toSvg(event.clientX, event.clientY);
      if (!point) return;
      setDrag((d) => d && { ...d, x: snap(point.x - d.dx), y: snap(point.y - d.dy), active: d.active || Math.hypot(point.x - d.downX, point.y - d.downY) > DRAG });
      setLink((l) => l && { ...l, x: point.x, y: point.y, active: l.active || Math.hypot(point.x - l.downX, point.y - l.downY) > DRAG });
    };
    const drop = (event: PointerEvent) => {
      const { drag: d, link: l, toSvg: to, nodeAt: at, onMove: move, onConnect: connect } = latest.current;
      setDrag(undefined);
      setLink(undefined);
      if (d?.active) {
        afterDrag();
        move?.(d.id, { x: d.x, y: d.y });
      }
      if (l?.active) {
        afterDrag();
        const point = to(event.clientX, event.clientY);
        const target = point ? at(point.x, point.y) : undefined;
        if (target && target.id !== l.source) connect?.(l.source, target.id);
      }
    };
    const cancel = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setDrag(undefined);
      setLink(undefined);
    };
    window.addEventListener("pointermove", follow);
    window.addEventListener("pointerup", drop);
    window.addEventListener("keydown", cancel);
    return () => {
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("keydown", cancel);
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: l'écoute vit le temps du glisser.
  }, [tracking]);

  const startLink = (event: ReactPointerEvent<SVGElement>, source: string) => {
    if (!onConnect || event.button !== 0) return;
    const point = toSvg(event.clientX, event.clientY);
    if (point) setLink({ source, downX: point.x, downY: point.y, x: point.x, y: point.y, active: false });
  };
  const startDrag = (event: ReactPointerEvent<SVGGElement>, id: string) => {
    if (!onMove) return startLink(event, id);
    if (event.button !== 0) return;
    const point = toSvg(event.clientX, event.clientY);
    const node = byId.get(id);
    if (point && node) setDrag({ id, downX: point.x, downY: point.y, x: node.x, y: node.y, dx: point.x - node.x, dy: point.y - node.y, active: false });
  };
  const nudge = (event: KeyboardEvent<SVGGElement>, id: string) => {
    if (!onMove || !event.altKey) return;
    const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[event.key];
    const node = byId.get(id);
    if (!step || !node) return;
    event.preventDefault();
    event.stopPropagation();
    onMove(id, { x: snap(node.x + step[0]! * grid * 2), y: snap(node.y + step[1]! * grid * 2) });
  };

  // Ctrl+molette zoome autour du pointeur ; sans zoom, le dessin s'ajuste au cadre.
  const drawable = nodes.length > 0;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!drawable || !canvas) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rendered = svgRef.current?.getBoundingClientRect().width ?? 0;
      const current = rendered && width ? rendered / width : 1;
      const next = Math.min(3, Math.max(0.3, current * Math.exp(-event.deltaY * 0.0015)));
      if (Math.abs(next - current) < 0.001) return;
      const box = canvas.getBoundingClientRect();
      wheelAnchor.current = { x: event.clientX - box.left, y: event.clientY - box.top, ratio: next / current };
      setZoom(next);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [drawable, width]);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const anchor = wheelAnchor.current;
    wheelAnchor.current = undefined;
    if (!canvas || !anchor || zoom === undefined) return;
    canvas.scrollLeft = (canvas.scrollLeft + anchor.x) * anchor.ratio - anchor.x;
    canvas.scrollTop = (canvas.scrollTop + anchor.y) * anchor.ratio - anchor.y;
  }, [zoom]);

  const bar = toolbar && (
    <div
      role="toolbar"
      aria-label={toolbarLabel ?? m.diagramActions}
      className="absolute top-1.5 right-1.5 z-10 flex gap-0.5 rounded-md border border-line bg-surface p-0.5 forced-colors:border-[CanvasText]"
    >
      {toolbar}
    </div>
  );
  // Vide : la barre d'outils reste, pour ajouter le premier bloc.
  if (!drawable)
    return (
      <div className={cx("socle-box relative rounded-lg border border-dashed border-line forced-colors:border-[CanvasText]", fill && "flex min-h-0 flex-1 flex-col justify-center")}>
        {bar}
        <EmptyState size="compact" title={empty?.title ?? m.diagramEmpty} description={empty?.description} />
      </div>
    );

  const linkSource = link?.active ? byId.get(link.source) : undefined;
  const linkTarget = link?.active ? nodeAt(link.x, link.y) : undefined;
  const zoomed = zoom !== undefined;
  const interactive = "cursor-pointer outline-none";
  return (
    <figure className={cx("socle-box relative m-0 min-w-0 font-sans", fill && "flex min-h-0 flex-1 flex-col")}>
      {bar}
      <div
        ref={canvasRef}
        data-zoomed={zoomed || undefined}
        className={cx(
          "relative overflow-auto rounded-lg border border-line bg-surface forced-colors:border-[CanvasText]",
          fill ? "min-h-0 flex-1" : zoomed && "max-h-[70vh]",
        )}
      >
        {zoomed && (
          <div className="sticky top-0 left-0 z-10 h-0">
            <button
              type="button"
              onClick={() => setZoom(undefined)}
              className={cx(buttonReset, nativeFocusRing, "mt-2 ml-2 rounded-sm border border-line bg-surface px-2 py-0.5 text-sm text-fg tabular-nums")}
            >
              {Math.round(zoom * 100)} % · {m.diagramFit}
            </button>
          </div>
        )}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          width={zoomed ? width * zoom : undefined}
          height={zoomed ? height * zoom : undefined}
          role="img"
          aria-label={label}
          data-linking={link?.active || undefined}
          className={cx(
            "block select-none",
            zoomed ? "max-w-none" : fill ? "absolute inset-0 size-full" : "h-auto max-h-[550px] w-full min-w-[620px]",
            link?.active && "cursor-crosshair",
            drag?.active && "cursor-grabbing",
          )}
        >
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-fg forced-colors:fill-[CanvasText]" />
            </marker>
          </defs>
          {boundary && (
            <g>
              <rect
                x={boundary.x}
                y={boundary.y}
                width={boundary.width}
                height={boundary.height}
                rx="8"
                className="fill-accent/4 stroke-accent [stroke-dasharray:7_5] [stroke-width:1.2] forced-colors:fill-none forced-colors:stroke-[CanvasText]"
              />
              <text x={boundary.x + 12} y={boundary.y + 17} className="text-sm">
                <tspan className="fill-fg font-semibold forced-colors:fill-[CanvasText]">{shorten(boundary.title, 48)}</tspan>
                {boundary.kicker && (
                  <tspan dx="6" className="fill-fg-2 forced-colors:fill-[CanvasText]">
                    {boundary.kicker}
                  </tspan>
                )}
              </text>
            </g>
          )}
          {edges.map((edge) => {
            const points = edge.points;
            if (points.length < 2 || !byId.has(edge.source) || !byId.has(edge.target)) return null;
            const path = points.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
            const first = points[0]!;
            const second = points[1]!;
            const at = edge.labelAt ?? { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 - 6, anchor: "middle" as const };
            const select = onSelectEdge && (() => onSelectEdge(edge.id));
            return (
              <g key={edge.id} className={cx("group/edge", select && interactive)} {...activation(`${m.diagramEditEdge} ${edge.label ?? ""}`.trim(), select)}>
                <path
                  d={path}
                  markerEnd={`url(#${markerId})`}
                  className="fill-none stroke-fg [stroke-width:1.4] group-hover/edge:stroke-accent group-focus-visible/edge:stroke-accent forced-colors:stroke-[CanvasText]"
                />
                {select && <path d={path} className="fill-none stroke-transparent [stroke-width:14]" />}
                {edge.label && (
                  <text
                    x={at.x}
                    y={at.y}
                    textAnchor={at.anchor === "start" ? undefined : "middle"}
                    className="fill-fg stroke-surface text-sm [paint-order:stroke] [stroke-linejoin:round] [stroke-width:5px] forced-colors:fill-[CanvasText]"
                  >
                    <title>{edge.title ?? edge.label}</title>
                    {shorten(edge.label, 32)}
                  </text>
                )}
              </g>
            );
          })}
          {nodes.map((node) => {
            const select = onSelectNode && (() => !suppressClick.current && onSelectNode(node.id));
            const isTarget = linkTarget?.id === node.id && linkTarget.id !== link?.source;
            const tone = node.tone ?? "default";
            return (
              <g
                key={node.id}
                data-node={node.id}
                className={cx("group/node", select && interactive)}
                onPointerDown={(event) => startDrag(event, node.id)}
                onKeyDownCapture={(event) => nudge(event, node.id)}
                {...activation(`${m.diagramEditNode} ${node.title}`, select)}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={nodeW}
                  height={nodeH}
                  rx="6"
                  className={cx(
                    "fill-surface [stroke-width:1.5] forced-colors:fill-[Canvas] forced-colors:stroke-[CanvasText]",
                    tone === "external" ? "stroke-fg-3 [stroke-dasharray:4_3]" : tone === "missing" ? "stroke-danger" : "stroke-accent",
                    select && "group-hover/node:stroke-accent group-hover/node:[stroke-width:2] group-focus-visible/node:stroke-accent group-focus-visible/node:[stroke-width:2] forced-colors:group-focus-visible/node:stroke-[Highlight]",
                    isTarget && "stroke-accent [stroke-width:2.5]",
                  )}
                />
                {node.kicker && (
                  <text x={node.x + 12} y={node.y + 21} className="fill-fg-2 text-sm forced-colors:fill-[CanvasText]">
                    {node.kicker}
                  </text>
                )}
                <text x={node.x + 12} y={node.y + 43} className="fill-fg text-md font-semibold forced-colors:fill-[CanvasText]">
                  <title>{node.title}</title>
                  {shorten(node.title, 34)}
                </text>
                {node.detail && (
                  <text x={node.x + 12} y={node.y + 62} className="fill-fg-2 text-sm forced-colors:fill-[CanvasText]">
                    <title>{node.detail}</title>
                    {shorten(node.detail, 40)}
                  </text>
                )}
                {onConnect && (
                  <circle
                    cx={node.x + nodeW}
                    cy={node.y + nodeH / 2}
                    r="6"
                    className={cx(
                      "cursor-crosshair fill-accent stroke-surface opacity-0 transition-opacity duration-(--dur-fast) [stroke-width:2] group-hover/node:opacity-100 forced-colors:fill-[Highlight]",
                      link?.active && "opacity-100",
                    )}
                    onPointerDown={(event) => {
                      if (!onMove) return;
                      event.stopPropagation();
                      startLink(event, node.id);
                    }}
                  >
                    <title>{m.diagramConnectHint}</title>
                  </circle>
                )}
              </g>
            );
          })}
          {linkSource && link && (
            <line
              x1={linkSource.x + nodeW}
              y1={linkSource.y + nodeH / 2}
              x2={link.x}
              y2={link.y}
              markerEnd={`url(#${markerId})`}
              className="pointer-events-none stroke-accent [stroke-dasharray:5_4] [stroke-width:1.6] forced-colors:stroke-[CanvasText]"
            />
          )}
        </svg>
      </div>
      <figcaption className="sr-only">
        {label}
        {edges.length > 0 && (
          <ul>
            {edges.map((edge) => (
              <li key={edge.id}>
                {byId.get(edge.source)?.title} → {byId.get(edge.target)?.title}
                {edge.title ?? edge.label ? ` : ${edge.title ?? edge.label}` : ""}
              </li>
            ))}
          </ul>
        )}
      </figcaption>
    </figure>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
NodeDiagram.displayName = "NodeDiagram";
