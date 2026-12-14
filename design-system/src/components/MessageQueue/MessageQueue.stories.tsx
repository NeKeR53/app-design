import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { PlanTracker } from "../PlanTracker/PlanTracker";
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
    <div className="w-[520px] rounded-md border border-line-strong bg-surface p-1.5">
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
      <div className="p-1 text-fg-3">Texte de la saisie…</div>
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

/** Lignes de 24 px, aperçu sur une ligne, filet sous la file ; pastilles à leur place. */
export const Anatomie: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const section = c.getByRole("region", { name: "3 messages en file" });
    await expect(getComputedStyle(section).borderBottomWidth).toBe("1px");
    const rows = within(section).getAllByRole("listitem");
    await expect(rows).toHaveLength(3);
    for (const row of rows) await expect(row.getBoundingClientRect().height).toBe(24);
    const text = rows[0]!.querySelector("[data-queue-text]")!;
    await expect(getComputedStyle(text).whiteSpace).toBe("nowrap");
    await expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
    await expect(order(canvasElement)[1]).toBe("Vérifie aussi @OrderForm.tsx et ses tests");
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

/** Flèches haut et bas sur la poignée : le message change de place, le focus le suit, le déplacement est annoncé. */
export const ReordonnerAuClavier: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    onReorder.mockClear();
    const c = within(canvasElement);
    const handle = c.getByRole("button", { name: "Déplacer le message 1" });
    await expect(handle).toHaveAccessibleDescription("Flèches haut et bas pour réordonner");
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(onReorder).toHaveBeenLastCalledWith(["b", "a", "c"]);
    await waitFor(() => expect(order(canvasElement)[1]).toBe("Ensuite, mets à jour la doc du formulaire"));
    await expect(handle).toHaveFocus();
    await expect(c.getByRole("status")).toHaveTextContent("Message déplacé en position 2 sur 3");
    // Premier en haut : Flèche haut au premier ne fait rien.
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await waitFor(() => expect(onReorder).toHaveBeenLastCalledWith(["a", "b", "c"]));
    await expect(onReorder).toHaveBeenCalledTimes(2);
  },
};

/** L'app refuse le nouvel ordre : l'ordre d'avant revient. */
export const ReordonnementRefuse: Story = {
  render: () => <Demo reject />,
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole("button", { name: "Déplacer le message 1" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(order(canvasElement)[0]).toBe("Ensuite, mets à jour la doc du formulaire"));
  },
};

/** Glisser la poignée au pointeur : l'ordre suit, l'app reçoit l'ordre final au relâchement. */
export const GlisserDeposer: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    onReorder.mockClear();
    const c = within(canvasElement);
    const handle = c.getByRole("button", { name: "Déplacer le message 1" });
    const rows = c.getAllByRole("listitem");
    const from = handle.getBoundingClientRect();
    const target = rows[2]!.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const fire = (type: string, y: number, el: EventTarget = window) =>
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, button: 0, clientX: x, clientY: y, pointerType: "mouse" }));
    fire("pointerdown", from.top + 4, handle);
    fire("pointermove", from.top + 12);
    fire("pointermove", target.bottom - 4);
    await waitFor(() => expect(document.body.querySelector('[aria-hidden="true"][data-sortable-id], li[aria-hidden="true"]')).not.toBeNull());
    fire("pointerup", target.bottom - 4);
    await waitFor(() => expect(onReorder).toHaveBeenCalledWith(["b", "c", "a"]));
    await expect(document.body.querySelector('li[aria-hidden="true"]')).toBeNull();
  },
};

/** Un seul message : une horloge à la place de la poignée, à la même largeur. */
export const UnSeulMessage: Story = {
  render: () => <Demo initial={[START[0]!]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Déplacer/ })).toBeNull();
    await expect(c.getByRole("region", { name: "1 message en file" })).toBeInTheDocument();
  },
};

/** Désactivée : actions inactives, pas de poignée. */
export const Desactivee: Story = {
  render: () => <MessageQueue items={START} isDisabled onReorder={() => {}} onRemove={() => {}} onSendNow={() => {}} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Déplacer/ })).toBeNull();
    await expect(c.getByRole("button", { name: "Retirer le message 1" })).toBeDisabled();
  },
};

/* ===== Variante `stack` : au-dessus de la saisie, dans le style de PlanTracker (D-443, D-650) ===== */

const STACK: QueuedMessage[] = [
  { id: "a", text: "Puis ajoute un export CSV" },
  { id: "b", text: "Et vérifie l'affichage en sombre" },
  { id: "c", text: "Texte collé", isEditable: false },
];
const onChangeText = fn();

/** Pile contrôlée au-dessus d'une saisie factice : ordre, texte, retraits et envois appliqués comme le ferait l'app. */
function StackDemo({ initial = STACK, reject = false }: { initial?: QueuedMessage[]; reject?: boolean }) {
  const [items, setItems] = useState(initial);
  return (
    <div className="flex w-[520px] flex-col gap-2 pt-40">
      <MessageQueue
        variant="stack"
        items={items}
        onChangeText={(id, text) => {
          onChangeText(id, text);
          setItems((all) => all.map((i) => (i.id === id ? { ...i, text } : i)));
        }}
        onRemove={(id) => {
          onRemove(id);
          setItems((all) => all.filter((i) => i.id !== id));
        }}
        onSendNow={(id) => {
          onSendNow(id);
          setItems((all) => all.filter((i) => i.id !== id));
        }}
        onReorder={async (ids) => {
          onReorder(ids);
          if (reject) throw new Error("refusé");
          setItems((all) => ids.map((id) => all.find((i) => i.id === id)!));
        }}
      />
      <div className="rounded-md border border-line-strong bg-surface p-2 text-fg-3">Écrire à l'agent…</div>
    </div>
  );
}

const cards = (root: HTMLElement) => root.querySelector("[data-queue-cards]") as HTMLElement;
const isOpen = (root: HTMLElement) => getComputedStyle(cards(root)).opacity === "1";

/** Repliée : une ligne de 32 px, le prochain message et « +2 », sans ombre ; la liste reste lue par le lecteur d'écran. */
export const PileRepliee: Story = {
  render: () => <StackDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const section = c.getByRole("region", { name: "3 messages en file" });
    const stack = section.querySelector("[data-queue-stack]") as HTMLElement;
    await expect(stack).toHaveAttribute("aria-hidden", "true");
    await expect(stack).toHaveTextContent("Puis ajoute un export CSV");
    await expect(stack).toHaveTextContent("+2");
    await expect(stack.getBoundingClientRect().height).toBe(32);
    await expect(getComputedStyle(stack).boxShadow).toBe("none");
    // Une seule ligne : pas de tranche empilée derrière.
    await expect(stack.parentElement?.querySelectorAll("[data-queue-stack]")).toHaveLength(1);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
    const items = within(section).getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    // Le texte d'une carte ne se sélectionne pas pendant un glisser.
    await expect(getComputedStyle(items[0]!).userSelect).toBe("none");
    // Pas de poignée ni de pastille : la carte entière se glisse.
    await expect(c.queryByRole("button", { name: /Déplacer/ })).toBeNull();
  },
};

/** Au survol, la pile se déplie ; quand le pointeur part, elle se replie. */
export const DepliageAuSurvol: Story = {
  render: () => <StackDemo />,
  play: async ({ canvasElement }) => {
    const section = within(canvasElement).getByRole("region", { name: "3 messages en file" });
    await userEvent.hover(section);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(true));
    await expect(section).toHaveAttribute("data-open", "true");
    await userEvent.unhover(section);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
    // Après un clic (focus à la souris) et un retrait, elle se replie aussi quand la souris part.
    await userEvent.hover(section);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Retirer le message 3" }));
    await userEvent.unhover(section);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(false));
  },
};

/** Glisser une carte entière (après 4 px) : l'ordre suit, l'app reçoit l'ordre final au relâchement. */
export const PileGlisser: Story = {
  render: () => <StackDemo />,
  play: async ({ canvasElement }) => {
    onReorder.mockClear();
    const section = within(canvasElement).getByRole("region", { name: "3 messages en file" });
    await userEvent.hover(section);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(true));
    const rows = within(section).getAllByRole("listitem");
    const from = rows[0]!.getBoundingClientRect();
    const target = rows[2]!.getBoundingClientRect();
    const x = from.left + 40;
    const fire = (type: string, y: number, el: EventTarget = window) =>
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 8, button: 0, clientX: x, clientY: y, pointerType: "mouse" }));
    fire("pointerdown", from.top + 6, rows[0]!);
    fire("pointermove", from.top + 14);
    // Pendant le glisser, la pile reste dépliée même si le pointeur sort.
    section.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false, pointerId: 8 }));
    fire("pointermove", target.bottom - 4);
    fire("pointerup", target.bottom - 4);
    await waitFor(() => expect(onReorder).toHaveBeenCalledWith(["b", "c", "a"]));
    await expect(onChangeText).not.toHaveBeenCalledWith("a", expect.anything());
  },
};

/** Clic sur le texte : modification sur place ; Entrée garde, Échap annule. Un message non modifiable ne s'ouvre pas. */
export const ModifierSurPlace: Story = {
  render: () => <StackDemo />,
  play: async ({ canvasElement }) => {
    onChangeText.mockClear();
    const c = within(canvasElement);
    const section = c.getByRole("region", { name: "3 messages en file" });
    await userEvent.hover(section);
    const list = within(section.querySelector("ol")!);
    await userEvent.click(list.getByText("Et vérifie l'affichage en sombre"));
    const field = c.getByRole("textbox", { name: "Modifier le message 2" });
    await expect(field).toHaveFocus();
    // La carte modifiée prend un filet `--accent`.
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    const probe = document.createElement("span");
    probe.style.color = accent;
    document.body.append(probe);
    const expected = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(field.closest("li")!).borderTopColor).toBe(expected);
    await userEvent.type(field, " et en clair{Enter}");
    await expect(onChangeText).toHaveBeenCalledWith("b", "Et vérifie l'affichage en sombre et en clair");
    await waitFor(() => expect(c.queryByRole("textbox")).toBeNull());
    // Échap annule.
    await userEvent.click(list.getByText("Puis ajoute un export CSV"));
    await userEvent.type(c.getByRole("textbox", { name: "Modifier le message 1" }), " tout de suite{Escape}");
    await expect(onChangeText).toHaveBeenCalledTimes(1);
    await expect(section).toHaveTextContent("Puis ajoute un export CSV");
    // Texte collé : pas de modification.
    await userEvent.click(list.getByText("Texte collé"));
    await expect(c.queryByRole("textbox")).toBeNull();
  },
};

/** ↑ envoie tout de suite, × retire : petites icônes sans pastille, rappel avec l'identifiant. */
export const EnvoyerEtRetirer: Story = {
  render: () => <StackDemo />,
  play: async ({ canvasElement }) => {
    onSendNow.mockClear();
    onRemove.mockClear();
    const c = within(canvasElement);
    const section = c.getByRole("region", { name: "3 messages en file" });
    await userEvent.hover(section);
    const send = c.getByRole("button", { name: "Envoyer le message 2 maintenant" });
    await expect(send.getBoundingClientRect().width).toBe(22);
    await expect(getComputedStyle(send).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.click(send);
    await expect(onSendNow).toHaveBeenCalledWith("b");
    await userEvent.click(c.getByRole("button", { name: "Retirer le message 1" }));
    await expect(onRemove).toHaveBeenCalledWith("a");
    await waitFor(() => expect(c.getByRole("region", { name: "1 message en file" })).toBeInTheDocument());
  },
};

/** Au clavier : le focus déplie ; Alt + flèches déplace et l'annonce ; Entrée modifie. */
export const PileAuClavier: Story = {
  render: () => <StackDemo />,
  play: async ({ canvasElement }) => {
    onReorder.mockClear();
    const c = within(canvasElement);
    const section = c.getByRole("region", { name: "3 messages en file" });
    const first = within(section).getAllByRole("listitem")[0]!;
    await expect(first).toHaveAccessibleDescription("Glisser ou Alt + flèches haut et bas pour déplacer, Entrée pour modifier");
    first.focus();
    await waitFor(() => expect(isOpen(canvasElement)).toBe(true));
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(onReorder).toHaveBeenLastCalledWith(["b", "a", "c"]);
    await expect(first).toHaveFocus();
    await expect(c.getByRole("status")).toHaveTextContent("Message déplacé en position 2 sur 3");
    // Flèche seule : rien ne bouge.
    await userEvent.keyboard("{ArrowUp}");
    await expect(onReorder).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("textbox", { name: "Modifier le message 2" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(c.queryByRole("textbox")).toBeNull());
  },
};

/** Un seul message : pas de « +N » ni de tranche ; pas de glisser. */
export const PileUnSeulMessage: Story = {
  render: () => <StackDemo initial={[STACK[0]!]} />,
  play: async ({ canvasElement }) => {
    const section = within(canvasElement).getByRole("region", { name: "1 message en file" });
    await expect(section.querySelector("[data-queue-stack]")).not.toHaveTextContent("+");
    await expect(within(section).getByRole("listitem")).toHaveAccessibleDescription("Entrée pour modifier");
  },
};

/**
 * Dans le style de PlanTracker (D-650) : la ligne repliée a sa hauteur, son cadre et son fond ; dépliée, la liste
 * grandit vers le haut dans le même cadre, une ligne par message, coupée d'une ellipse.
 */
export const CommePlanTracker: Story = {
  render: () => (
    <div className="flex w-[520px] flex-col gap-2 pt-48">
      <PlanTracker
        steps={[
          { label: "Lire la demande", status: "done" },
          { label: "Corriger l'envoi", status: "in_progress" },
          { label: "Vérifier", status: "pending" },
        ]}
      />
      <MessageQueue
        variant="stack"
        items={[...STACK, { id: "d", text: "Un message très long qui ne tient pas sur une seule ligne de la file : il doit être coupé d'une ellipse, jamais renvoyé à la ligne." }]}
        onRemove={() => {}}
        onSendNow={() => {}}
        onReorder={() => {}}
        onChangeText={() => {}}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const tracker = c.getByRole("button", { name: /Étape 2 sur 3/ });
    const section = c.getByRole("region", { name: "4 messages en file" });
    const line = section.querySelector("[data-queue-stack]") as HTMLElement;
    const a = getComputedStyle(tracker);
    const b = getComputedStyle(line);
    await expect(line.getBoundingClientRect().height).toBe(tracker.getBoundingClientRect().height);
    for (const key of ["borderTopColor", "borderTopWidth", "borderTopLeftRadius", "backgroundColor", "fontSize"] as const) await expect(b[key]).toBe(a[key]);
    await userEvent.hover(section);
    await waitFor(() => expect(isOpen(canvasElement)).toBe(true));
    // Même cadre : la liste est posée sur la ligne, qui perd ses coins hauts.
    const list = cards(canvasElement);
    await expect(Math.round(list.getBoundingClientRect().bottom)).toBe(Math.round(line.getBoundingClientRect().top + 1));
    await expect(getComputedStyle(line).borderTopLeftRadius).toBe("0px");
    await expect(getComputedStyle(list).borderBottomWidth).toBe("0px");
    for (const row of within(section).getAllByRole("listitem")) {
      await expect(row.getBoundingClientRect().height).toBe(28);
      const text = row.querySelector("[data-queue-text]") as HTMLElement;
      await expect(getComputedStyle(text).whiteSpace).toBe("nowrap");
      await expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
    }
  },
};
