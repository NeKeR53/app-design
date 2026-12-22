import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ChatComposer } from "../ChatComposer/ChatComposer";
import { ChoicePrompt } from "../ChoicePrompt/ChoicePrompt";
import { MessageQueue } from "../MessageQueue/MessageQueue";
import { PlanTracker, type PlanTrackerStep } from "../PlanTracker/PlanTracker";
import { ChatDock, type ChatDockProps } from "./ChatDock";

const PLAN: PlanTrackerStep[] = [
  { label: "Lire le code des dates", status: "done", durationMs: 14000 },
  { label: "Corriger formatDate", status: "in_progress" },
  { label: "Lancer les tests", status: "pending" },
];

function Demo(pieces: Omit<ChatDockProps, "children">) {
  const [value, setValue] = useState("");
  return (
    <ChatDock {...pieces}>
      <ChatComposer value={value} onChange={setValue} onSubmit={() => setValue("")} placeholder="Demander à Alfred" />
    </ChatDock>
  );
}

const plan = <PlanTracker steps={PLAN} />;
const queue = (
  <MessageQueue
    items={[
      { id: "a", text: "Ensuite, mets à jour la doc" },
      { id: "b", text: "Et vérifie l'affichage en sombre" },
    ]}
    onReorder={() => {}}
    onSendNow={() => {}}
    onEdit={() => {}}
    onRemove={() => {}}
  />
);
const question = (
  <ChoicePrompt
    question="Refuser une date de fin passée ?"
    options={[
      { id: "yes", label: "Refuser", isPrimary: true },
      { id: "no", label: "Accepter" },
    ]}
    allowOther={false}
    onChoose={() => {}}
  />
);

const meta: Meta<typeof ChatDock> = {
  title: "Composants/ChatDock",
  component: ChatDock,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex h-[420px] max-w-[720px] flex-col justify-end bg-surface p-4">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof ChatDock>;

const frame = (root: HTMLElement) => root.querySelector("[data-chat-composer]") as HTMLElement;

/** Rien de posé : la saisie seule, sans espace au-dessus. */
export const SaisieSeule: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const dock = canvasElement.querySelector("[data-chat-dock]") as HTMLElement;
    await expect(Math.abs(dock.getBoundingClientRect().top - frame(canvasElement).getBoundingClientRect().top)).toBeLessThanOrEqual(1);
  },
};

/** Plan, file, question, saisie : dans cet ordre, d'un seul tenant (D-742). */
export const TroisPieces: Story = {
  render: () => <Demo plan={plan} queue={queue} question={question} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const tops = ["[data-chat-dock-plan]", "[data-chat-dock-queue]", "[data-chat-dock-question]"].map((q) => (canvasElement.querySelector(q) as HTMLElement).getBoundingClientRect());
    await expect(Math.abs(tops[0]!.bottom - tops[1]!.top)).toBeLessThanOrEqual(1);
    await expect(Math.abs(tops[1]!.bottom - tops[2]!.top)).toBeLessThanOrEqual(1);
    await expect(Math.abs(tops[2]!.bottom - frame(canvasElement).getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    await expect(c.getByRole("button", { name: "Refuser" })).toBeVisible();
  },
};

/** Le plan s'ouvre par-dessus : ni la file ni la saisie ne bougent. */
export const PlanOuvert: Story = {
  render: () => <Demo plan={plan} queue={queue} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Le plan et la file arrivent en 300 ms.
    await waitFor(() => expect((canvasElement.querySelector("[data-chat-dock]") as HTMLElement).getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity)).toHaveLength(0));
    const before = c.getByRole("region", { name: "2 messages en file" }).getBoundingClientRect().top;
    await userEvent.click(c.getByRole("button", { name: /Étape 2 sur 3/ }));
    await waitFor(() => expect(within(c.getByRole("list", { name: "Étapes du plan" })).getByText("Lire le code des dates")).toBeVisible());
    await expect(c.getByRole("region", { name: "2 messages en file" }).getBoundingClientRect().top).toBe(before);
  },
};

/** Une pièce arrive ou part : la saisie n'est pas remontée, le champ garde le focus (D-627). */
export const FocusGarde: Story = {
  render: function Render() {
    const [waiting, setWaiting] = useState(false);
    return (
      <>
        <button type="button" data-testid="toggle" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => setWaiting((v) => !v)}>
          Basculer
        </button>
        <Demo queue={waiting ? queue : null} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const field = c.getByRole("textbox", { name: "Message" });
    field.focus();
    const top = frame(canvasElement).getBoundingClientRect().top;
    c.getByTestId("toggle").click();
    await waitFor(() => expect(c.getByRole("region", { name: "2 messages en file" })).toBeVisible());
    await expect(c.getByRole("textbox", { name: "Message" })).toBe(field);
    await expect(field).toHaveFocus();
    await expect(frame(canvasElement).getBoundingClientRect().top).toBe(top);
    c.getByTestId("toggle").click();
    await waitFor(() => expect(c.queryByRole("region", { name: "2 messages en file" })).toBeNull());
    await expect(field).toHaveFocus();
  },
};
