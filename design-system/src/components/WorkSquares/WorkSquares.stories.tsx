import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { type WorkMove, WorkSquares } from "./WorkSquares";

const meta: Meta<typeof WorkSquares> = {
  title: "Composants/WorkSquares",
  component: WorkSquares,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof WorkSquares>;

const MOVES: [WorkMove, string][] = [
  ["turn", "Réfléchir"],
  ["sweep", "Chercher"],
  ["lines", "Lire, ranger"],
  ["fill", "Écrire"],
  ["rise", "Lancer"],
  ["diagonal", "Regarder"],
  ["columns", "Confier"],
];

/** Un mouvement par sorte de travail (D-740). */
export const Mouvements: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_auto] items-center justify-start gap-x-3 gap-y-2 text-md">
      {MOVES.map(([move, name]) => (
        <div key={move} className="contents">
          <WorkSquares move={move} />
          <span>{name}</span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelectorAll("[data-work-squares]");
    await expect(all).toHaveLength(7);
    for (const squares of all) {
      await expect(squares.children).toHaveLength(9);
      await expect(squares).toHaveAttribute("aria-hidden", "true");
      await expect(squares.getAnimations({ subtree: true }).length).toBeGreaterThan(0);
    }
  },
};

/** Suspendu : les carrés s'arrêtent. */
export const Suspendu: Story = {
  args: { isPaused: true },
  play: async ({ canvasElement }) => {
    const squares = canvasElement.querySelector("[data-work-squares]") as HTMLElement;
    await expect(squares.getAnimations({ subtree: true }).some((a) => a.playState === "running")).toBe(false);
  },
};

/** Seul, sans texte à côté : il porte son nom. */
export const AvecNom: Story = {
  args: { label: "Recherche en cours", move: "sweep" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toHaveTextContent("Recherche en cours");
  },
};
