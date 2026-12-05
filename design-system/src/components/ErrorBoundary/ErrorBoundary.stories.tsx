import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ErrorBoundary } from "./ErrorBoundary";
import { Button } from "../Button/Button";

const meta: Meta<typeof ErrorBoundary> = {
  title: "Composants/ErrorBoundary",
  component: ErrorBoundary,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof ErrorBoundary>;

let broken = true;
function Chart() {
  if (broken) throw new TypeError("valeur métier à ne pas montrer");
  return <p className="m-0">Graphique d'activité</p>;
}

const onError = fn();

function Demo() {
  const [key, setKey] = useState("a");
  return (
    <div className="flex max-w-lg flex-col gap-3">
      <p className="m-0">Reste de la page : toujours affiché.</p>
      <ErrorBoundary resetKey={key} onError={onError}>
        <Chart />
      </ErrorBoundary>
      <Button onPress={() => setKey((k) => (k === "a" ? "b" : "a"))}>Autre élément</Button>
    </div>
  );
}

/**
 * Un bloc qui plante (D-501) : alerte danger, « Réessayer », détails repliés sans le message de l'erreur ;
 * le reste de la page reste là ; `onError` reçoit l'erreur pour le rapport de l'app.
 */
export const BlocEnErreur: Story = {
  beforeEach: () => {
    broken = true;
    onError.mockClear();
  },
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Reste de la page : toujours affiché.")).toBeVisible();
    await expect(c.getByText("Cette vue ne peut pas être affichée.")).toBeVisible();
    await expect(canvasElement).not.toHaveTextContent("valeur métier");
    await expect(onError).toHaveBeenCalledTimes(1);
    await expect(c.getByText(/^TypeError ‹ Chart/)).toBeInTheDocument();
    broken = false;
    await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
    await expect(c.getByText("Graphique d'activité")).toBeVisible();
  },
};

/** Une nouvelle `resetKey` réaffiche le bloc, sans clic. */
export const RemiseAZero: Story = {
  beforeEach: () => {
    broken = true;
  },
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Cette vue ne peut pas être affichée.")).toBeVisible();
    broken = false;
    await userEvent.click(c.getByRole("button", { name: "Autre élément" }));
    await expect(c.getByText("Graphique d'activité")).toBeVisible();
  },
};
