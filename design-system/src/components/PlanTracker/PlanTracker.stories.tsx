import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { PlanTracker, type PlanTrackerStep } from "./PlanTracker";

const PLAN: PlanTrackerStep[] = [
  { label: "Lire le code des dates", status: "done" },
  { label: "Clarifier la demande", status: "in_progress" },
  { label: "Corriger formatDate", status: "pending" },
  { label: "Lancer les tests", status: "pending" },
  { label: "Écrire le compte rendu", status: "pending" },
];

/** Plan après `count` étapes faites : la suivante est en cours. */
function advanced(count: number): PlanTrackerStep[] {
  return PLAN.map((step, index) => ({
    ...step,
    status: index < count ? "done" : index === count ? "in_progress" : "pending",
  }));
}

function Advancing() {
  const [done, setDone] = useState(1);
  return (
    <div className="flex flex-col gap-2">
      <PlanTracker steps={advanced(done)} />
      <button type="button" onClick={() => setDone(done + 1)}>
        Étape suivante
      </button>
    </div>
  );
}

const meta: Meta<typeof PlanTracker> = {
  title: "Composants/PlanTracker",
  component: PlanTracker,
  parameters: { layout: "padded" },
  // De la place au-dessus : le plan déplié grandit vers le haut.
  decorators: [(Story) => <div className="flex h-[320px] max-w-[760px] flex-col justify-end bg-surface p-4">{Story()}</div>],
  args: { steps: PLAN },
};
export default meta;
type Story = StoryObj<typeof PlanTracker>;

/** Replié : une ligne, l'étape en cours et son rang ; le plan n'est pas monté. */
export const Replie: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: "Étape 2 sur 5 : Clarifier la demande" });
    await expect(line).toHaveAttribute("aria-expanded", "false");
    await expect(line).toHaveTextContent("2/5");
    await expect(line).toHaveTextContent("Clarifier la demande");
    await expect(c.queryByRole("list")).toBeNull();
    await expect(line.getBoundingClientRect().height).toBe(32);
  },
};

/** Survol de la souris : le cadre grandit vers le haut et montre tout le plan ; la souris partie, la ligne seule. */
export const Survol: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: /Étape 2 sur 5/ });
    const top = line.getBoundingClientRect().top;
    await userEvent.hover(line);
    const list = await c.findByRole("list", { name: "Étapes du plan" });
    await expect(line).toHaveAttribute("aria-expanded", "true");
    const items = within(list).getAllByRole("listitem");
    await expect(items).toHaveLength(5);
    await expect(items[1]).toHaveAttribute("aria-current", "step");
    await expect(within(items[0] as HTMLElement).getByRole("img", { name: "Faite" })).toBeInTheDocument();
    await expect(within(items[1] as HTMLElement).getByRole("img", { name: "En cours" })).toBeInTheDocument();
    await expect(within(items[4] as HTMLElement).getByRole("img", { name: "À faire" })).toBeInTheDocument();
    // Le plan passe au-dessus de la ligne, qui ne bouge pas.
    await expect(line.getBoundingClientRect().top).toBe(top);
    await expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(top + 1);
    // Du plan à la ligne, la souris reste dans le suivi.
    await userEvent.hover(list);
    await expect(c.getByRole("list")).toBeInTheDocument();
    await userEvent.unhover(line);
    await userEvent.unhover(list);
    await waitFor(() => expect(c.queryByRole("list")).toBeNull());
    await expect(line).toHaveAttribute("aria-expanded", "false");
  },
};

/** Clavier : Tab atteint la ligne sans l'ouvrir ; Entrée ouvre ; Échap referme, le focus reste sur la ligne. */
export const Clavier: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.tab();
    const line = c.getByRole("button", { name: /Étape 2 sur 5/ });
    await expect(line).toHaveFocus();
    await expect(c.queryByRole("list")).toBeNull();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("list", { name: "Étapes du plan" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect(c.queryByRole("list")).toBeNull();
    await expect(line).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(c.getByRole("list")).toBeInTheDocument();
    // Le focus qui sort referme.
    await userEvent.tab();
    await expect(c.queryByRole("list")).toBeNull();
  },
};

/** Écran tactile : un appui ouvre, un second appui ferme. */
export const Tactile: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: /Étape 2 sur 5/ });
    await userEvent.pointer([{ keys: "[TouchA]", target: line }]);
    await expect(c.getByRole("list")).toBeInTheDocument();
    await userEvent.pointer([{ keys: "[TouchA]", target: line }]);
    await expect(c.queryByRole("list")).toBeNull();
  },
};

/** L'avancement change la ligne (« 3/5 ») et s'annonce sans prendre le focus. */
export const Avancement: Story = {
  render: () => <Advancing />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Étape 2 sur 5 : Clarifier la demande" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Étape suivante" }));
    const line = c.getByRole("button", { name: "Étape 3 sur 5 : Corriger formatDate" });
    await expect(line).toHaveTextContent("3/5");
    const live = canvasElement.querySelector("[aria-live='polite']") as HTMLElement;
    await expect(live).toHaveTextContent("Étape 3 sur 5 : Corriger formatDate");
    await expect(c.getByRole("button", { name: "Étape suivante" })).toHaveFocus();
  },
};

/** Sans étape en cours : la première étape à faire est l'étape en cours. */
export const SansEtapeEnCours: Story = {
  args: { steps: PLAN.map((step, index) => ({ ...step, status: index < 3 ? "done" : "pending" })) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Étape 4 sur 5 : Lancer les tests" })).toBeInTheDocument();
  },
};

/** Plan terminé, ou vide : rien n'est rendu. */
export const Termine: Story = {
  args: { steps: advanced(5) },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-plan-tracker]")).toBeNull();
  },
};

/** Étape longue : coupée sur la ligne, entière dans le plan déplié. */
export const EtapeLongue: Story = {
  args: {
    steps: [
      { label: "Lire le code", status: "done" },
      {
        label: "Vérifier que chaque date lue dans le fichier d'import garde son fuseau d'origine, puis corriger la lecture",
        status: "in_progress",
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: /Étape 2 sur 2/ });
    await expect(line.getBoundingClientRect().height).toBe(32);
    await userEvent.hover(line);
    await expect(await c.findByRole("list")).toHaveTextContent("garde son fuseau d'origine, puis corriger la lecture");
  },
};
