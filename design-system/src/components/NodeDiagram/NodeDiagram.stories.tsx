import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { CopyPlus } from "../../../.storybook/story-icons";
import { IconButton } from "../IconButton/IconButton";
import { type DiagramNode, NodeDiagram } from "./NodeDiagram";

const meta: Meta<typeof NodeDiagram> = {
  title: "Composants/NodeDiagram",
  component: NodeDiagram,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof NodeDiagram>;

const size = { width: 220, height: 76 };
const start: DiagramNode[] = [
  { id: "user", x: 40, y: 40, kicker: "Utilisateur", title: "Gestionnaire de paie" },
  { id: "web", x: 340, y: 40, kicker: "Conteneur", title: "Application web", detail: "React · Vite" },
  { id: "api", x: 340, y: 180, kicker: "Conteneur", title: "API paie", detail: "Java · Spring" },
  { id: "db", x: 340, y: 320, kicker: "Base de données", title: "Base paie", detail: "PostgreSQL", tone: "missing" },
  { id: "dsn", x: 680, y: 180, kicker: "Système", title: "net-entreprises.fr", tone: "external" },
];
const right = (n: DiagramNode) => ({ x: n.x + size.width, y: n.y + size.height / 2 });
const left = (n: DiagramNode) => ({ x: n.x, y: n.y + size.height / 2 });
const below = (n: DiagramNode) => ({ x: n.x + size.width / 2, y: n.y + size.height });
const above = (n: DiagramNode) => ({ x: n.x + size.width / 2, y: n.y });

function Demo({ fill = false, onSelectNode, onSelectEdge, onMoved }: { fill?: boolean; onSelectNode?: (id: string) => void; onSelectEdge?: (id: string) => void; onMoved?: (id: string) => void }) {
  const [nodes, setNodes] = useState(start);
  const at = (id: string) => nodes.find((n) => n.id === id)!;
  return (
    <NodeDiagram
      label="Paie, vue conteneurs"
      nodes={nodes}
      nodeSize={size}
      width={960}
      height={440}
      fill={fill}
      boundary={{ x: 310, y: 10, width: 280, height: 420, title: "Paie", kicker: "[Système logiciel]" }}
      edges={[
        { id: "e1", source: "user", target: "web", points: [right(at("user")), left(at("web"))], label: "Saisit les variables" },
        { id: "e2", source: "web", target: "api", points: [below(at("web")), above(at("api"))], label: "Appelle", labelAt: { ...below(at("web")), y: below(at("web")).y + 36, anchor: "start" } },
        { id: "e3", source: "api", target: "db", points: [below(at("api")), above(at("db"))], label: "Lit et écrit" },
        { id: "e4", source: "api", target: "dsn", points: [right(at("api")), left(at("dsn"))], label: "Dépose la DSN", title: "Dépose la DSN · HTTPS" },
      ]}
      toolbar={<IconButton label="Ajouter au schéma" icon={<CopyPlus />} />}
      onSelectNode={onSelectNode}
      onSelectEdge={onSelectEdge}
      onConnect={() => {}}
      onMove={(id, point) => {
        setNodes((list) => list.map((n) => (n.id === id ? { ...n, ...point } : n)));
        onMoved?.(id);
      }}
    />
  );
}

const selectNode = fn();
const selectEdge = fn();
const moved = fn();

/** Blocs, flèches, cadre du système et barre d'outils en haut à droite. Clic ou Entrée ouvre un bloc ou une flèche ; Alt+flèche déplace un bloc. */
export const ParDefaut: Story = {
  beforeEach: () => {
    selectNode.mockClear();
    selectEdge.mockClear();
    moved.mockClear();
  },
  render: () => <Demo onSelectNode={selectNode} onSelectEdge={selectEdge} onMoved={moved} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "Paie, vue conteneurs" })).toBeVisible();
    await expect(c.getByRole("toolbar", { name: "Actions du schéma" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Modifier API paie" }));
    await expect(selectNode).toHaveBeenCalledWith("api");
    c.getByRole("button", { name: "Modifier l’interaction Dépose la DSN" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(selectEdge).toHaveBeenCalledWith("e4");
    const web = c.getByRole("button", { name: "Modifier Application web" });
    web.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(moved).toHaveBeenCalledWith("web");
  },
};

/** `fill` : le cadre remplit la hauteur de son parent, le dessin s'y ajuste entier. */
export const PleineHauteur: Story = {
  render: () => (
    <div className="flex h-[520px] flex-col">
      <Demo fill />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const svg = within(canvasElement).getByRole("img", { name: "Paie, vue conteneurs" });
    const frame = svg.parentElement!.getBoundingClientRect();
    await expect(Math.round(frame.height)).toBeGreaterThan(500);
    await expect(Math.round(svg.getBoundingClientRect().height)).toBe(Math.round(frame.height - 2));
  },
};

/** Sans bloc : état vide dans un cadre pointillé. */
export const Vide: Story = {
  render: () => (
    <NodeDiagram
      label="Schéma"
      nodes={[]}
      nodeSize={size}
      width={800}
      height={400}
      empty={{ title: "Aucun élément", description: "Ajoutez des éléments, puis reliez-les par des verbes d’action." }}
      toolbar={<IconButton label="Ajouter au schéma" icon={<CopyPlus />} />}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { name: "Aucun élément" })).toBeVisible();
    await expect(within(canvasElement).getByRole("button", { name: "Ajouter au schéma" })).toBeVisible();
  },
};
