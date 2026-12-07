import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { EventTimeline, type EventTimelineLane } from "./EventTimeline";

const meta: Meta<typeof EventTimeline> = {
  title: "Composants/EventTimeline",
  component: EventTimeline,
  parameters: { layout: "padded" },
  decorators: [(S) => <div className="w-[860px]">{S()}</div>],
};
export default meta;
type Story = StoryObj<typeof EventTimeline>;

const start = "2026-11-23T00:00:00";
const end = "2026-12-07T23:59:59";
const lanes: EventTimelineLane[] = [
  {
    id: "tickets",
    label: "Tickets",
    events: [
      { id: "t1", at: "2026-11-24T10:00:00", title: "FAC-120 créé" },
      { id: "t2", at: "2026-12-02T15:30:00", title: "FAC-118 terminé", tone: "success" },
    ],
  },
  {
    id: "pipelines",
    label: "Pipelines",
    events: [
      { id: "p1", at: "2026-11-26T09:12:00", title: "Pipeline #41 en échec", tone: "danger" },
      { id: "p2", at: "2026-11-30T16:40:00", title: "Pipeline #42 réussi", tone: "success" },
      { id: "p3", at: "2026-12-05T11:05:00", title: "Pipeline #43 instable", tone: "warning" },
    ],
  },
  {
    id: "deployments",
    label: "Déploiements",
    events: [{ id: "d1", at: "2026-12-01T08:00:00", title: "2.4.1 livrée en recette", tone: "success" }],
  },
];

function Controlled({ lanes: shown = lanes }: { lanes?: EventTimelineLane[] }) {
  const [selected, setSelected] = useState("p3");
  return <EventTimeline label="Historique du 23 nov. au 7 déc." start={start} end={end} lanes={shown} selectedId={selected} onSelect={setSelected} />;
}

/** Trois sources sur deux semaines ; le dernier pipeline est choisi (D-566). */
export const ParDefaut: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const chosen = c.getByRole("button", { name: /^Pipeline #43 instable, / });
    await expect(chosen).toHaveAttribute("aria-pressed", "true");
    // Le point est placé à sa date : le 30 novembre est avant le 5 décembre, sur la même piste.
    const earlier = c.getByRole("button", { name: /^Pipeline #42 réussi, / });
    await expect(earlier.getBoundingClientRect().left).toBeLessThan(chosen.getBoundingClientRect().left);
    await expect(chosen.getBoundingClientRect().width).toBe(28);
    await userEvent.click(earlier);
    await expect(earlier).toHaveAttribute("aria-pressed", "true");
    await expect(chosen).toHaveAttribute("aria-pressed", "false");
  },
};

/** Un seul arrêt de Tab ; les flèches vont d'un point à l'autre et le choisissent. */
export const Clavier: Story = {
  render: () => (
    <div>
      <button type="button">Avant</button>
      <Controlled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole("button", { name: "Avant" }).focus();
    await userEvent.tab();
    await expect(c.getByRole("button", { name: /^Pipeline #43/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(c.getByRole("button", { name: /^Pipeline #42/ })).toHaveFocus();
    await expect(c.getByRole("button", { name: /^Pipeline #42/ })).toHaveAttribute("aria-pressed", "true");
    // Ligne du dessous : le point le plus proche du 30 novembre est le déploiement du 1er décembre.
    await userEvent.keyboard("{ArrowDown}");
    await expect(c.getByRole("button", { name: /^2\.4\.1 livrée/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(c.getByRole("button", { name: /^FAC-118/ })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(c.getByRole("button", { name: /^FAC-120/ })).toHaveFocus();
    await userEvent.tab();
    await expect(c.getByRole("button", { name: /^FAC-120/ })).not.toHaveFocus();
  },
};

/** Une source charge, une autre n'a pas répondu ; la frise reste lisible. */
export const Chargement: Story = {
  render: () => (
    <Controlled
      lanes={[
        lanes[0]!,
        { id: "pipelines", label: "Pipelines", state: "loading", events: [] },
        { id: "deployments", label: "Déploiements", state: "error", events: [] },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("group", { name: /^Historique/ })).toHaveAttribute("aria-busy", "true");
    await expect(c.getByRole("status")).toHaveTextContent("Pipelines en cours de chargement");
    await expect(c.getByRole("img", { name: "Déploiements indisponible" })).toBeVisible();
  },
};
