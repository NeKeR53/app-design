/*
 * Schéma Mermaid. Spec : MermaidDiagram.spec.md. Décisions : D-524 à D-526.
 * Exporté par la sous-entrée `socle-ui/mermaid` : mermaid est une dépendance facultative, chargée
 * à la demande au premier schéma affiché (D-524).
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Alert } from "../Alert/Alert";
import { Code } from "../Code/Code";
import { IconButton } from "../IconButton/IconButton";
import { Modal } from "../Modal/Modal";
import { Skeleton } from "../Skeleton/Skeleton";
import { Check, Copy, Maximize } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";

type MermaidModule = typeof import("mermaid");
type MermaidApi = MermaidModule["default"];

export interface MermaidDiagramProps {
  /** Source du schéma, dans la syntaxe Mermaid. */
  source: string;
  /** Nom accessible du schéma. Défaut : le titre `accTitle` du source, sinon « Schéma ». */
  "aria-label"?: string;
  /** Charge la bibliothèque. Défaut : `() => import("mermaid")` (D-524). */
  load?: () => Promise<MermaidModule>;
}

let shared: Promise<MermaidModule> | undefined;
const defaultLoad = () => (shared ??= import("mermaid"));

/** Mermaid rend un schéma à la fois : on enchaîne les rendus (D-525). */
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

/** Valeur calculée d'une couleur du thème, en `#rrggbb` : Mermaid dérive ses teintes et ne lit pas `var()` (D-525). */
function themeColor(probe: HTMLElement, token: string): string | undefined {
  probe.style.color = `var(${token})`;
  const value = getComputedStyle(probe).color;
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return value || undefined;
  ctx.fillStyle = "#000";
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((n) => (n ?? 0).toString(16).padStart(2, "0")).join("")}`;
}

/** Variables de thème Mermaid tirées des jetons de Socle (D-525). */
function themeVariables(host: HTMLElement): Record<string, string> {
  const probe = document.createElement("span");
  probe.hidden = true;
  host.appendChild(probe);
  try {
    const c = (token: string) => themeColor(probe, token) ?? "";
    const surface = c("--surface");
    const field = c("--field");
    const fg = c("--fg");
    const fg3 = c("--fg-3");
    const line = c("--line-strong");
    const accent = c("--accent");
    const hover = c("--hover");
    const dark = Number.parseInt(surface.slice(1, 3), 16) < 128;
    return {
      darkMode: String(dark),
      background: surface,
      fontFamily: getComputedStyle(host).fontFamily,
      fontSize: "12px",
      primaryColor: field,
      primaryTextColor: fg,
      primaryBorderColor: line,
      secondaryColor: hover,
      secondaryTextColor: fg,
      secondaryBorderColor: line,
      tertiaryColor: surface,
      tertiaryTextColor: fg,
      tertiaryBorderColor: line,
      lineColor: fg3,
      textColor: fg,
      mainBkg: field,
      nodeBorder: line,
      clusterBkg: surface,
      clusterBorder: line,
      edgeLabelBackground: surface,
      noteBkgColor: hover,
      noteTextColor: fg,
      noteBorderColor: line,
      actorBkg: field,
      actorBorder: line,
      actorTextColor: fg,
      signalColor: fg3,
      signalTextColor: fg,
      activationBkgColor: hover,
      activationBorderColor: accent,
    };
  } finally {
    probe.remove();
  }
}

/** Change à chaque changement de thème (attribut de <html>, préférence du système) : relance le rendu. */
function useThemeKey(): number {
  const [key, setKey] = useState(0);
  useEffect(() => {
    const bump = () => setKey((k) => k + 1);
    const observer = new MutationObserver(bump);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener("change", bump);
    return () => {
      observer.disconnect();
      media?.removeEventListener("change", bump);
    };
  }, []);
  return key;
}

type State = { kind: "loading" } | { kind: "ready"; svg: string } | { kind: "error"; message: string };

/** Le schéma rendu, tel quel : le SVG produit par Mermaid en mode strict (texte échappé, pas de script). */
function Svg({ svg, label }: { svg: string; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex justify-center overflow-auto [&_svg]:h-auto [&_svg]:max-w-full"
      // SVG produit par Mermaid (securityLevel « strict » : texte échappé, sans script), D-525.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

/** Schéma Mermaid aux couleurs du thème, avec « Copier le source » et « Agrandir » (D-524 à D-526). */
export function MermaidDiagram({ source, "aria-label": ariaLabel, load = defaultLoad }: MermaidDiagramProps) {
  const m = useMessages();
  const hostRef = useRef<HTMLDivElement>(null);
  const id = `socle-mermaid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const themeKey = useThemeKey();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const [enlarged, setEnlarged] = useState(false);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let live = true;
    serial(async () => {
      const mod = await loadRef.current();
      const mermaid: MermaidApi = mod.default;
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", themeVariables: themeVariables(host) });
      try {
        await mermaid.parse(source);
        const { svg } = await mermaid.render(id, source);
        return { kind: "ready", svg } as const;
      } finally {
        // En cas d'erreur, Mermaid laisse son brouillon dans le document.
        document.getElementById(`d${id}`)?.remove();
      }
    }).then(
      (next) => live && setState(next),
      (error: unknown) => live && setState({ kind: "error", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      live = false;
    };
  }, [source, id, themeKey]);

  useEffect(() => {
    if (copy === "idle") return;
    const timer = setTimeout(() => setCopy("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  const label = ariaLabel ?? /^\s*accTitle\s*:\s*(.+)$/m.exec(source)?.[1]?.trim() ?? m.diagramLabel;
  let body: ReactNode;
  if (state.kind === "loading") {
    body = (
      <div role="status" aria-label={m.diagramLoading}>
        <Skeleton shape="rect" height={120} />
      </div>
    );
  } else if (state.kind === "error") {
    body = (
      <div className="flex flex-col gap-2">
        <Alert tone="danger" title={m.diagramError}>
          {state.message}
        </Alert>
        <Code block>{source}</Code>
      </div>
    );
  } else {
    body = <Svg svg={state.svg} label={label} />;
  }

  return (
    <figure ref={hostRef} className="group/diagram relative m-0 rounded-md border border-line bg-surface p-3">
      {body}
      <span className="absolute top-1 right-1 flex gap-1 rounded-md bg-surface opacity-0 transition-opacity duration-[var(--dur-fast)] group-focus-within/diagram:opacity-100 group-hover/diagram:opacity-100 [@media(hover:none)]:opacity-100">
        <IconButton
          icon={copy === "copied" ? <Check /> : <Copy />}
          label={copy === "copied" ? m.sourceCopied : copy === "failed" ? m.copyFailed : m.copySource}
          onPress={() => {
            navigator.clipboard.writeText(source).then(
              () => setCopy("copied"),
              () => setCopy("failed"),
            );
          }}
        />
        {state.kind === "ready" && <IconButton icon={<Maximize />} label={m.enlargeDiagram} onPress={() => setEnlarged(true)} />}
      </span>
      {state.kind === "ready" && (
        <Modal isOpen={enlarged} onOpenChange={setEnlarged} title={label} size="xl" isMaximizable>
          <Svg svg={state.svg} label={label} />
        </Modal>
      )}
    </figure>
  );
}

/** Pour `Markdown renderCode` : rend les blocs « mermaid », garde les autres (D-524). */
export function mermaidRenderer(language: string, text: string): ReactNode | undefined {
  return language.toLowerCase() === "mermaid" ? <MermaidDiagram source={text} /> : undefined;
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
MermaidDiagram.displayName = "MermaidDiagram";
