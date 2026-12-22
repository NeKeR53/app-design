import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { MessageQueue, type QueuedMessage } from "./MessageQueue";

const START: QueuedMessage[] = [
  { id: "a", text: "Ensuite, mets à jour la doc du formulaire" },
  { id: "b", text: "Vérifie aussi  et ses tests", references: [{ key: "r1", trigger: "@", id: "src/OrderForm.tsx", label: "OrderForm.tsx", offset: 14 }] },
  { id: "c", text: "Texte collé", isEditable: false },
];

const onEdit = fn();
const onRemove = fn();
const onSendNow = fn();
const onReorder = fn();

/** File contrôlée : l'ordre et les retraits sont appliqués comme le ferait l'app. */
function Demo({ initial = START, reject = false }: { initial?: QueuedMessage[]; reject?: boolean }) {
  const [items, setItems] = useState(initial);
  return (
    <div className="w-[520px]">
      <MessageQueue
        items={items}
        onEdit={onEdit}
        onRemove={(id) => {
          onRemove(id);
          setItems((all) => all.filter((i) => i.id !== id));
        }}
        onSendNow={onSendNow}
        onReorder={async (ids) => {
          onReorder(ids);
          if (reject) throw new Error("refusé");
          setItems((all) => ids.map((id) => all.find((i) => i.id === id)!));
        }}
      />
    </div>
  );
}

const meta: Meta<typeof MessageQueue> = {
  title: "Composants/MessageQueue",
  component: MessageQueue,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof MessageQueue>;

const order = (root: HTMLElement) => [...root.querySelectorAll("[data-queue-text]")].map((el) => el.textContent);

export const ParDefaut: Story = { render: () => <Demo /> };

/** Une ligne de 36 px par message, coupée d'une ellipse ; ses boutons sont toujours visibles (D-744). */
export const Anatomie: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const section = c.getByRole("region", { name: "3 messages en file" });
    const rows = within(section).getAllByRole("listitem");
    await expect(rows).toHaveLength(3);
    for (const row of rows) await expect(row.getBoundingClientRect().height).toBe(36);
    const text = rows[0]!.querySelector("[data-queue-text]")!;
    await expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
    await expect(order(canvasElement)[1]).toBe("Vérifie aussi @OrderForm.tsx et ses tests");
    const send = c.getByRole("button", { name: "Envoyer le message 1 maintenant" });
    await expect(send.getBoundingClientRect().width).toBe(28);
    await expect(getComputedStyle(send).opacity).toBe("1");
    // « Modifier » inactif pour un message qui ne se reprend pas.
    await expect(c.getByRole("button", { name: "Modifier le message 3" })).toBeDisabled();
  },
};

/** Modifier, Retirer, Envoyer maintenant renvoient l'identifiant du message. */
export const Actions: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    onEdit.mockClear();
    onSendNow.mockClear();
    onRemove.mockClear();
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Modifier le message 1" }));
    await expect(onEdit).toHaveBeenCalledWith("a");
    await userEvent.click(c.getByRole("button", { name: "Envoyer le message 2 maintenant" }));
    await expect(onSendNow).toHaveBeenCalledWith("b");
    await userEvent.click(c.getByRole("button", { name: "Retirer le message 1" }));
    await expect(onRemove).toHaveBeenCalledWith("a");
    await waitFor(() => expect(c.getByRole("region", { name: "2 messages en file" })).toBeInTheDocument());
  },
};

/** Alt + flèches sur une ligne : elle change de place, garde le focus, et le déplacement est annoncé. */
export const ReordonnerAuClavier: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    onReorder.mockClear();
    const c = within(canvasElement);
    const first = c.getAllByRole("listitem")[0]!;
    await expect(first).toHaveAccessibleDescription("Glisser ou Alt + flèches haut et bas pour déplacer, Entrée pour modifier");
    first.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(onReorder).toHaveBeenLastCalledWith(["b", "a", "c"]);
    await waitFor(() => expect(order(canvasElement)[1]).toBe("Ensuite, mets à jour la doc du formulaire"));
    await expect(first).toHaveFocus();
    await expect(c.getByRole("status")).toHaveTextContent("Message déplacé en position 2 sur 3");
    // Flèche seule : rien ne bouge.
    await userEvent.keyboard("{ArrowUp}");
    await expect(onReorder).toHaveBeenCalledTimes(1);
  },
};

/** L'app refuse le nouvel ordre : l'ordre d'avant revient. */
export const ReordonnementRefuse: Story = {
  render: () => <Demo reject />,
  play: async ({ canvasElement }) => {
    within(canvasElement).getAllByRole("listitem")[0]!.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await waitFor(() => expect(order(canvasElement)[0]).toBe("Ensuite, mets à jour la doc du formulaire"));
  },
};

/** Tirer une ligne entière (après 4 px) : l'ordre suit, l'app reçoit l'ordre final au relâchement. */
export const GlisserDeposer: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    onReorder.mockClear();
    const rows = within(canvasElement).getAllByRole("listitem");
    const from = rows[0]!.getBoundingClientRect();
    const target = rows[2]!.getBoundingClientRect();
    const x = from.left + 60;
    const fire = (type: string, y: number, el: EventTarget = window) =>
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, button: 0, clientX: x, clientY: y, pointerType: "mouse" }));
    fire("pointerdown", from.top + 6, rows[0]!);
    fire("pointermove", from.top + 14);
    fire("pointermove", target.bottom - 4);
    await waitFor(() => expect(document.body.querySelector('li[aria-hidden="true"]')).not.toBeNull());
    fire("pointerup", target.bottom - 4);
    await waitFor(() => expect(onReorder).toHaveBeenCalledWith(["b", "c", "a"]));
    await expect(document.body.querySelector('li[aria-hidden="true"]')).toBeNull();
  },
};

const onChangeText = fn();

/** Avec `onChangeText`, « Modifier » ouvre le texte sur place ; Entrée garde, Échap annule. */
export const ModifierSurPlace: Story = {
  render: () => {
    const [items, setItems] = useState(START);
    return (
      <div className="w-[520px]">
        <MessageQueue
          items={items}
          onChangeText={(id, text) => {
            onChangeText(id, text);
            setItems((all) => all.map((i) => (i.id === id ? { ...i, text } : i)));
          }}
          onRemove={() => {}}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    onChangeText.mockClear();
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Modifier le message 1" }));
    const field = c.getByRole("textbox", { name: "Modifier le message 1" });
    await expect(field).toHaveFocus();
    await userEvent.type(field, " et du tableau{Enter}");
    await expect(onChangeText).toHaveBeenCalledWith("a", "Ensuite, mets à jour la doc du formulaire et du tableau");
    await waitFor(() => expect(c.queryByRole("textbox")).toBeNull());
    const first = c.getAllByRole("listitem")[0]!;
    first.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.type(c.getByRole("textbox"), " non{Escape}");
    await expect(onChangeText).toHaveBeenCalledTimes(1);
    await expect(first).toHaveTextContent("et du tableau");
  },
};

/** Un seul message : il ne se tire pas. */
export const UnSeulMessage: Story = {
  render: () => <Demo initial={[START[0]!]} />,
  play: async ({ canvasElement }) => {
    const row = within(within(canvasElement).getByRole("region", { name: "1 message en file" })).getByRole("listitem");
    await expect(row).toHaveAccessibleDescription("Entrée pour modifier");
    await expect(getComputedStyle(row).cursor).not.toBe("grab");
  },
};

/** Désactivée : actions inactives. */
export const Desactivee: Story = {
  render: () => <MessageQueue items={START} isDisabled onReorder={() => {}} onRemove={() => {}} onSendNow={() => {}} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Retirer le message 1" })).toBeDisabled();
  },
};
