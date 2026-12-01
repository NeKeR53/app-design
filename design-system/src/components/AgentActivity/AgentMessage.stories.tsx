import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { AgentMessage } from "./AgentMessage";

const meta: Meta<typeof AgentMessage> = {
  title: "Composants/AgentActivity/AgentMessage",
  component: AgentMessage,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-[760px] bg-surface p-4">{Story()}</div>],
  args: { from: "Agent API", to: "Agent Site", text: "Le champ dateFin doit-il accepter une date passée ?", time: "16:34", dateTime: "2026-12-01T16:34:00" },
};
export default meta;
type Story = StoryObj<typeof AgentMessage>;

/** Les quatre natures : information, question, réponse, décision attendue (en `--warning`, D-445). */
export const Natures: Story = {
  render: (args) => (
    <>
      <AgentMessage {...args} nature="info" text="Les tests de l'API passent." />
      <AgentMessage {...args} nature="question" />
      <AgentMessage {...args} from="Agent Site" to="Agent API" nature="answer" text="Non : le formulaire la refuse déjà." />
      <AgentMessage {...args} to="Conversation principale" nature="decision" text="Faut-il refuser une date passée (400) ou la ramener à aujourd'hui ?" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    for (const n of ["Information", "Question", "Réponse", "Décision attendue"]) await expect(c.getByText(n)).toBeInTheDocument();
    const decision = c.getByText("Décision attendue");
    const probe = document.createElement("span");
    probe.style.color = "var(--warning)";
    document.body.append(probe);
    await expect(getComputedStyle(decision).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    // Repliées par défaut ; l'émetteur en gras ; la flèche est lue « à ».
    const first = c.getAllByRole("button")[0] as HTMLElement;
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(first).toHaveAccessibleName(/Agent API à Agent Site/);
    await expect(canvasElement.querySelector("time")).toHaveAttribute("datetime", "2026-12-01T16:34:00");
  },
};

/** Dépliée : le texte, l'état de remise et l'accusé, précédé d'une coche. */
export const Deplie: Story = {
  args: { nature: "answer", delivery: "Remis au tour suivant", receipt: "Accusé de réception à 16:35" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button");
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(c.getByText("Remis au tour suivant")).toBeInTheDocument();
    await expect(c.getByText("Accusé de réception à 16:35")).toBeInTheDocument();
    await expect(c.queryByRole("textbox")).toBeNull();
  },
};

/** Décision qui attend une réponse : dépliée à l'arrivée, champ « Répondre » ; Entrée envoie, Maj+Entrée va à la ligne, Échap replie. */
export const DecisionAttendue: Story = {
  args: { onReply: fn() },
  render: (args) => {
    const [waiting, setWaiting] = useState(true);
    return (
      <AgentMessage
        {...args}
        to="Conversation principale"
        nature="decision"
        text="Faut-il refuser une date passée (400) ou la ramener à aujourd'hui ?"
        delivery="Remis au tour suivant"
        awaitingReply={waiting}
        {...(waiting ? {} : { receipt: "Répondu à 16:36" })}
        onReply={(t) => {
          args.onReply?.(t);
          setWaiting(false);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button", { name: /Décision attendue/ });
    await expect(row).toHaveAttribute("aria-expanded", "true");
    const field = c.getByRole("textbox", { name: "Votre réponse à Agent API" });
    await expect(c.getByRole("button", { name: "Répondre" })).toBeDisabled();
    // Échap replie et rend le focus à la ligne.
    await userEvent.click(field);
    await userEvent.keyboard("{Escape}");
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(row).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    const again = c.getByRole("textbox", { name: "Votre réponse à Agent API" });
    await userEvent.type(again, "Refuser{Shift>}{Enter}{/Shift}avec 400{Enter}");
    await expect(args.onReply).toHaveBeenCalledWith("Refuser\navec 400");
    await expect(c.queryByRole("textbox")).toBeNull();
    await expect(c.getByText("Répondu à 16:36")).toBeInTheDocument();
  },
};

/** Le nom en gras est celui de l'autre agent : `emphasis="to"` quand la conversation affichée écrit elle-même. */
export const NomEnAvant: Story = {
  args: { emphasis: "to", nature: "info", text: "Je relance les tests." },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(getComputedStyle(c.getByText("Agent Site")).fontWeight).toBe("600");
    await expect(getComputedStyle(c.getByText("Agent API")).fontWeight).not.toBe("600");
  },
};
