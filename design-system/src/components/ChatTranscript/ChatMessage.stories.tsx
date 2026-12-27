import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChatMessage } from "./ChatMessage";
import { MessageActions } from "./MessageActions";
import { AttachmentChip } from "../AttachmentChip/AttachmentChip";
import { Markdown } from "../Markdown/Markdown";
import { SourceList } from "../SourceList/SourceList";

const meta: Meta<typeof ChatMessage> = {
  title: "Composants/ChatTranscript/ChatMessage",
  component: ChatMessage,
  subcomponents: { MessageActions },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="mx-auto max-w-[760px] bg-surface p-4">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof ChatMessage>;

const TEXT = "Peux-tu résumer le rapport trimestriel ?";
const quoteSpy = fn();
const editSpy = fn();
const REPLY = "Le chiffre d'affaires progresse de 4 %. Les coûts restent stables.";

/**
 * Les actions cachées ignorent le pointeur (`pointer-events: none`) et le survol simulé ne pose pas `:hover` :
 * le focus les montre, puis le clic agit.
 */
async function press(el: HTMLElement) {
  el.focus();
  await userEvent.click(el);
}

/** Compare une couleur calculée à celle d'un token. */
function sameColor(el: Element, token: string) {
  const probe = document.createElement("div");
  probe.style.background = `var(${token})`;
  document.body.append(probe);
  const ok = getComputedStyle(el).backgroundColor === getComputedStyle(probe).backgroundColor;
  probe.remove();
  return ok;
}

/** Utilisateur : bulle à droite, 80 % au plus, `--surface-side`, rayon 6 px ; actions 4 px sous la bulle, à droite. */
export const Utilisateur: Story = {
  render: () => (
    <ChatMessage role="user" meta="Envoyé · 14:02" attachments={<span className="rounded-md border border-line px-3 py-2 text-sm">rapport.pdf</span>} actions={<MessageActions content={TEXT} onEdit={fn()} />}>
      {TEXT}
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const article = c.getByRole("article", { name: "Vous" });
    const bubble = article.querySelector("[data-message-body]") as HTMLElement;
    await expect(sameColor(bubble, "--surface-side")).toBe(true);
    await expect(getComputedStyle(bubble).borderTopLeftRadius).toBe("6px");
    await expect(getComputedStyle(article).maxWidth).toBe("80%");
    const row = article.querySelector("[data-message-actions]") as HTMLElement;
    const a = article.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    await expect(Math.round(r.top - a.bottom)).toBe(4);
    await expect(Math.round(a.right - r.right)).toBe(6);
    await expect(c.getByText("Envoyé · 14:02")).toBeInTheDocument();
    // Pièce jointe au-dessus de la bulle.
    await expect(c.getByText("rapport.pdf").getBoundingClientRect().bottom).toBeLessThanOrEqual(bubble.getBoundingClientRect().top);
  },
};

/** Assistant : sans bulle, pleine largeur ; actions dans la marge basse, à gauche, près du texte. */
export const Assistant: Story = {
  render: () => (
    <ChatMessage role="assistant" meta="14:03" actions={<MessageActions content={REPLY} onQuote={fn()} onRetry={fn()} onFork={fn()} />}>
      <Markdown>{REPLY}</Markdown>
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const article = c.getByRole("article", { name: "Assistant" });
    const body = article.querySelector("[data-message-body]") as HTMLElement;
    const row = article.querySelector("[data-message-actions]") as HTMLElement;
    const a = article.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    await expect(Math.round(a.bottom - r.top)).toBe(24);
    await expect(Math.round(r.left - a.left)).toBe(6);
    await expect(Math.round(r.top - body.getBoundingClientRect().bottom)).toBe(4);
    // Boutons de 24 px, icônes de 12 px, sans espace entre eux.
    const [copy, quote] = within(row).getAllByRole("button") as [HTMLElement, HTMLElement];
    await expect(copy.getBoundingClientRect().width).toBe(24);
    await expect(copy.querySelector("svg")?.getAttribute("width")).toBe("12");
    await expect(quote.getBoundingClientRect().left).toBe(copy.getBoundingClientRect().right);
  },
};

/** Au repos, les actions sont cachées ; au clavier, elles s'affichent dès que le focus y entre. */
export const ActionsAuFocus: Story = {
  render: () => (
    <>
      <button type="button">Avant</button>
      <ChatMessage role="assistant" actions={<MessageActions content={REPLY} onQuote={fn()} />}>
        {REPLY}
      </ChatMessage>
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = canvasElement.querySelector("[data-message-actions]") as HTMLElement;
    await expect(getComputedStyle(row).opacity).toBe("0");
    // Fondu des tokens de mouvement : il suit `--dur-fast` et `--ease` (D-014, D-461).
    row.style.setProperty("--dur-fast", "0ms");
    await expect(getComputedStyle(row).transitionDuration).toBe("0s");
    row.style.removeProperty("--dur-fast");
    await expect(getComputedStyle(row).transitionTimingFunction).toBe("cubic-bezier(0.22, 1, 0.3, 1)");
    c.getByRole("button", { name: "Avant" }).focus();
    await userEvent.tab();
    await expect(c.getByRole("button", { name: "Copier le message" })).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(row).opacity).toBe("1"));
    // Barre d'outils : les flèches passent d'une action à l'autre.
    await expect(c.getByRole("toolbar", { name: "Actions du message" })).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}");
    await expect(c.getByRole("button", { name: "Citer dans la réponse" })).toHaveFocus();
  },
};

/** « Copier » copie le texte ; coche et « Copié » dans l'info-bulle pendant 2 s, sans notification. */
export const Copier: Story = {
  render: () => (
    <ChatMessage role="assistant" actions={<MessageActions content={REPLY} />}>
      {REPLY}
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const write = fn().mockResolvedValue(undefined);
    const original = navigator.clipboard.writeText;
    Object.defineProperty(navigator.clipboard, "writeText", { value: write, configurable: true });
    try {
      await press(c.getByRole("button", { name: "Copier le message" }));
      await expect(write).toHaveBeenCalledWith(REPLY);
      await waitFor(() => expect(c.getByRole("button", { name: "Copié" })).toBeInTheDocument());
      await waitFor(() => expect(within(document.body).getByRole("tooltip")).toHaveTextContent("Copié"));
      await expect(c.getByRole("status")).toHaveTextContent("Copié");
      await waitFor(() => expect(c.getByRole("button", { name: "Copier le message" })).toBeInTheDocument(), { timeout: 3000 });
    } finally {
      Object.defineProperty(navigator.clipboard, "writeText", { value: original, configurable: true });
    }
  },
};

/** « Citer » : le passage sélectionné dans le message, sinon tout le message. */
export const Citer: Story = {
  render: () => (
    <ChatMessage role="assistant" actions={<MessageActions content={REPLY} onQuote={quoteSpy} />}>
      <p data-testid="texte" className="m-0">
        {REPLY}
      </p>
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const spy = quoteSpy;
    spy.mockClear();
    await press(c.getByRole("button", { name: "Citer dans la réponse" }));
    await expect(spy).toHaveBeenLastCalledWith(REPLY);
    const node = c.getByTestId("texte").firstChild as Text;
    const range = document.createRange();
    range.setStart(node, 0);
    range.setEnd(node, 23);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    await press(c.getByRole("button", { name: "Citer dans la réponse" }));
    await expect(spy).toHaveBeenLastCalledWith("Le chiffre d'affaires p");
    selection?.removeAllRanges();
  },
};

/** « Modifier » en place : un champ remplace la bulle ; Échap annule, Entrée renvoie ; focus rendu à « Modifier ». */
export const Modifier: Story = {
  render: () => (
    <ChatMessage role="user" meta="Envoyé" actions={<MessageActions content={TEXT} onEdit={editSpy} />}>
      {TEXT}
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const spy = editSpy;
    spy.mockClear();
    await press(c.getByRole("button", { name: "Modifier le message" }));
    const field = c.getByRole("textbox", { name: "Modifier le message" });
    await expect(field).toHaveFocus();
    await expect(field).toHaveValue(TEXT);
    await expect(c.queryByText(TEXT, { selector: "[data-message-body]" })).toBeNull();
    await userEvent.keyboard(" Bref.");
    await userEvent.keyboard("{Escape}");
    await expect(c.queryByRole("textbox")).toBeNull();
    await expect(spy).not.toHaveBeenCalled();
    await waitFor(() => expect(c.getByRole("button", { name: "Modifier le message" })).toHaveFocus());
    // Nouvelle modification : Entrée renvoie le texte.
    await press(c.getByRole("button", { name: "Modifier le message" }));
    await userEvent.clear(c.getByRole("textbox", { name: "Modifier le message" }));
    await userEvent.type(c.getByRole("textbox", { name: "Modifier le message" }), "Résume le rapport annuel.");
    await expect(c.getByRole("button", { name: "Envoyer" })).toBeEnabled();
    await userEvent.keyboard("{Enter}");
    await expect(spy).toHaveBeenCalledWith("Résume le rapport annuel.");
    await expect(c.queryByRole("textbox")).toBeNull();
    // Boutons « Annuler » et « Envoyer ».
    await press(c.getByRole("button", { name: "Modifier le message" }));
    await userEvent.click(c.getByRole("button", { name: "Annuler" }));
    await expect(c.queryByRole("textbox")).toBeNull();
  },
};

/** Pendant une réponse : Relancer, Repartir d'ici et Modifier sont inactifs ; Copier et Citer restent actifs. */
export const Inactif: Story = {
  render: () => (
    <ChatMessage role="user" actions={<MessageActions content={TEXT} onQuote={fn()} onRetry={fn()} onFork={fn()} onEdit={fn()} isDisabled />}>
      {TEXT}
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Relancer le message" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Repartir d'ici" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Modifier le message" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Copier le message" })).toBeEnabled();
    await expect(c.getByRole("button", { name: "Citer dans la réponse" })).toBeEnabled();
  },
};

/** Sources citées par la réponse, 8 px sous le texte ; un lien `[1]` du texte ouvre la même source (D-411). */
export const AvecSources: Story = {
  render: () => {
    const open = fn();
    const sources = [
      { id: "s1", title: "Rapport trimestriel", detail: "p. 4", excerpt: "Le chiffre d'affaires progresse de 4 % sur le trimestre." },
      { id: "s2", title: "Budget 2026", detail: "p. 12" },
    ];
    return (
      <ChatMessage role="assistant" sources={<SourceList sources={sources} onOpen={(s) => open(s.id)} />}>
        <Markdown onLinkPress={(href) => open(href.replace("#source-", "s"))}>{"Le chiffre d'affaires progresse de 4 % [1](#source-1). Les coûts restent dans le budget [2](#source-2)."}</Markdown>
      </ChatMessage>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const text = canvasElement.querySelector<HTMLElement>("[data-message-body]")!;
    const list = c.getByRole("list", { name: "Sources" });
    const gap = list.getBoundingClientRect().top - text.getBoundingClientRect().bottom;
    await expect(gap).toBeGreaterThanOrEqual(8);
    await expect(gap).toBeLessThanOrEqual(24);
    await expect(c.getAllByRole("button", { name: /^Source/ })).toHaveLength(2);
  },
};

const sendNowSpy = fn();
const removeSpy = fn();

/** Compare une couleur de texte calculée à celle d'un token. */
function sameTextColor(el: Element, token: string) {
  const probe = document.createElement("div");
  probe.style.color = `var(${token})`;
  document.body.append(probe);
  const ok = getComputedStyle(el).color === getComputedStyle(probe).color;
  probe.remove();
  return ok;
}

/**
 * États d'envoi (D-442, D-443) : un message envoyé pas encore pris (pointillés, sans roue : D-457), qui attend son tour (bulle en pointillés, horloge) ou qui n'est
 * pas parti (alerte, `--danger`). Sa rangée reste affichée sans survol ; un message envoyé garde la rangée au survol.
 */
export const EtatsDEnvoi: Story = {
  render: () => (
    <>
      <ChatMessage role="user" meta="Envoyé · 14:02" actions={<MessageActions content="Envoyé" />}>
        Message envoyé
      </ChatMessage>
      <ChatMessage role="user" delivery="sending" meta="Reçu · pris à la prochaine étape" actions={<MessageActions content="Part" />}>
        Message pas encore pris
      </ChatMessage>
      <ChatMessage
        role="user"
        delivery="queued"
        meta="En file · part après ce tour"
        actions={<MessageActions content="Attend" onEdit={fn()} onSendNow={sendNowSpy} onRemove={removeSpy} />}
      >
        Message en file
      </ChatMessage>
      <ChatMessage role="user" delivery="failed" meta="Non envoyé · 14:04" actions={<MessageActions content="Raté" onRetry={fn()} />}>
        Message non envoyé
      </ChatMessage>
    </>
  ),
  play: async ({ canvasElement }) => {
    const [sent, sending, queued, failed] = Array.from(canvasElement.querySelectorAll<HTMLElement>("article")) as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    const row = (article: HTMLElement) => article.querySelector("[data-message-actions]") as HTMLElement;
    const body = (article: HTMLElement) => article.querySelector("[data-message-body]") as HTMLElement;
    await expect(getComputedStyle(row(sent)).opacity).toBe("0");
    for (const article of [sending, queued, failed]) await expect(getComputedStyle(row(article)).opacity).toBe("1");
    // Qui part : le message est occupé, sans roue ni icône avant `meta` (D-457).
    await expect(sending.querySelector("[data-spinner]")).toBeNull();
    await expect(sending.querySelector("[data-message-meta] svg")).toBeNull();
    await expect(sending).toHaveAttribute("aria-busy", "true");
    // Envoyé, pas encore pris (D-443) : pointillés, sans fond, texte normal, même taille qu'une bulle envoyée.
    await expect(getComputedStyle(body(sending)).borderTopStyle).toBe("dashed");
    await expect(sameColor(body(sending), "--surface-side")).toBe(false);
    await expect(sameTextColor(body(sending), "--fg")).toBe(true);
    await expect(Math.round(body(sending).getBoundingClientRect().height)).toBe(Math.round(body(sent).getBoundingClientRect().height));
    // En file : pointillés, sans le fond de la bulle, même taille qu'une bulle envoyée.
    await expect(getComputedStyle(body(queued)).borderTopStyle).toBe("dashed");
    await expect(sameColor(body(queued), "--surface-side")).toBe(false);
    await expect(Math.round(body(queued).getBoundingClientRect().height)).toBe(Math.round(body(sent).getBoundingClientRect().height));
    // Non envoyé : l'état se lit en `--danger`.
    await expect(sameTextColor(failed.querySelector("[data-message-meta]")!, "--danger")).toBe(true);
  },
};

const PASTED = Array.from({ length: 40 }, (_, i) => `Ligne ${i + 1} du journal collé`).join("\n");

/**
 * Pièces jointes seules (D-615) : un texte collé envoyé sans autre texte. Pas de bulle vide ; tant qu'il n'est pas
 * pris, seule la pièce passe en pointillés, sans fond ; envoyé, elle redevient pleine.
 */
export const PiecesSeules: Story = {
  render: () => (
    <>
      <ChatMessage role="user" meta="Envoyé · 14:02" attachments={<AttachmentChip kind="text" name="Texte collé 1" text={PASTED} />} />
      <ChatMessage
        role="user"
        delivery="sending"
        meta="Envoi en cours · 14:03"
        attachments={<AttachmentChip kind="text" name="Texte collé 2" text={PASTED} />}
      >
        {""}
      </ChatMessage>
      <ChatMessage role="user" delivery="sending" meta="Envoi en cours · 14:04" attachments={<AttachmentChip kind="text" name="Texte collé 3" text={PASTED} />}>
        Et voici le contexte
      </ChatMessage>
    </>
  ),
  play: async ({ canvasElement }) => {
    const [sent, sending, withText] = Array.from(canvasElement.querySelectorAll<HTMLElement>("article")) as [HTMLElement, HTMLElement, HTMLElement];
    const chip = (article: HTMLElement) => article.querySelector("[data-attachment]") as HTMLElement;
    // Sans texte, pas de bulle : la pièce forme le message.
    await expect(sent.querySelector("[data-message-body]")).toBeNull();
    await expect(sending.querySelector("[data-message-body]")).toBeNull();
    // Envoyé : pièce pleine, bord continu.
    await expect(getComputedStyle(chip(sent)).borderTopStyle).toBe("solid");
    await expect(sameColor(chip(sent), "--surface-side")).toBe(true);
    // Pas encore pris : seule la pièce passe en pointillés, sans fond, comme la bulle (D-443).
    await expect(getComputedStyle(chip(sending)).borderTopStyle).toBe("dashed");
    await expect(sameColor(chip(sending), "--surface-side")).toBe(false);
    // Avec du texte : la bulle reste, et la pièce au-dessus est en pointillés elle aussi.
    await expect(getComputedStyle(withText.querySelector("[data-message-body]")!).borderTopStyle).toBe("dashed");
    await expect(getComputedStyle(chip(withText)).borderTopStyle).toBe("dashed");
  },
};

const CONTEXT = [
  { title: "Pastille", text: "Demande dite à la pastille.\nRéponds en une phrase." },
  { title: "Demande vocale", text: "Entoure la phrase à dire de <say>…</say>." },
  { title: "Aiguilleur", text: "Choisi pour cette demande par l'aiguilleur." },
];
const LONG_TEXT = "Peux-tu ranger les fichiers du dépôt par sujet et me dire ce qui reste à faire avant la fin de la semaine ? ".repeat(3);
const info = (article: HTMLElement) => article.querySelector("[data-message-context]") as HTMLButtonElement;
const volet = () => within(document.body).queryByRole("dialog", { name: "Contexte ajouté au message" });

/** Contexte ajouté (D-888) : un « i » à gauche, hors du flux ; survol, clic, clavier et Échap. */
export const ContexteAjoute: Story = {
  render: () => (
    <>
      <ChatMessage role="user" meta="14:02" context={CONTEXT}>
        {TEXT}
      </ChatMessage>
      <ChatMessage role="user" meta="14:02">
        {TEXT}
      </ChatMessage>
    </>
  ),
  play: async ({ canvasElement }) => {
    const [withContext, plain] = Array.from(canvasElement.querySelectorAll<HTMLElement>("article")) as [HTMLElement, HTMLElement];
    const button = info(withContext);
    // Hors du flux : même hauteur, à gauche de la bulle, sans la toucher ; zone de 24 px, icône de 14 px.
    await expect(withContext.getBoundingClientRect().height).toBe(plain.getBoundingClientRect().height);
    await expect(info(plain)).toBeNull();
    const bubble = withContext.querySelector("[data-message-body]")!.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    await expect([b.width, b.height, button.querySelector("svg")!.getBoundingClientRect().width]).toEqual([24, 24, 14]);
    await expect(b.right).toBeLessThanOrEqual(bubble.left);
    await expect(volet()).toBeNull();
    // Survol : après un court délai ; reste ouvert sur le volet ; se ferme en sortant.
    await userEvent.hover(button);
    await waitFor(() => expect(volet()).not.toBeNull());
    await expect(volet()!.textContent).toContain("Demande dite à la pastille.");
    await userEvent.hover(volet()!);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(volet()).not.toBeNull();
    await userEvent.unhover(volet()!);
    await waitFor(() => expect(volet()).toBeNull());
    // Clic : le volet reste, même la souris partie ; Échap le ferme et rend le focus au « i ».
    await userEvent.click(button);
    await userEvent.unhover(button);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(volet()).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(volet()).toBeNull());
    await expect(document.activeElement).toBe(button);
    // Clavier : Entrée ouvre et garde ; Entrée referme.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(volet()).not.toBeNull());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(volet()).toBeNull());
    button.blur();
    // Tab amène le focus au « i » : le volet s'ouvre, Échap le ferme.
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(volet()).not.toBeNull());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(volet()).toBeNull());
    button.blur();
  },
};

/** Le focus clavier ouvre le volet ; le focus parti le ferme. */
export const ContexteAuClavier: Story = {
  render: () => (
    <>
      <button type="button">Avant</button>
      <ChatMessage role="user" context={CONTEXT}>
        {TEXT}
      </ChatMessage>
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole("button", { name: "Avant" }).focus();
    await userEvent.tab();
    await expect(document.activeElement).toBe(info(c.getByRole("article")));
    await waitFor(() => expect(volet()).not.toBeNull());
    await userEvent.tab({ shift: true });
    await waitFor(() => expect(volet()).toBeNull());
  },
};

/** Bulle à 80 % et fenêtre étroite : le « i » reste à l'écran, hors du texte. Texte long : le volet défile. */
export const ContexteBulleLarge: Story = {
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
  render: () => (
    <ChatMessage role="user" context={[{ title: "Consignes", text: "Ligne de consigne.\n".repeat(80) }]}>
      {LONG_TEXT}
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const article = canvasElement.querySelector("article") as HTMLElement;
    const button = info(article);
    const b = button.getBoundingClientRect();
    await expect(b.right).toBeLessThanOrEqual(article.querySelector("[data-message-body]")!.getBoundingClientRect().left);
    await expect(b.left).toBeGreaterThanOrEqual(article.parentElement!.getBoundingClientRect().left);
    await userEvent.click(button);
    await waitFor(() => expect(volet()).not.toBeNull());
    const panel = volet()!;
    const p = panel.getBoundingClientRect();
    await expect(p.width).toBeLessThanOrEqual(360);
    await expect(p.left).toBeGreaterThanOrEqual(0);
    await expect(p.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(p.height).toBeLessThanOrEqual(360);
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(volet()).toBeNull());
    button.blur();
  },
};

/** Sans bulle, le « i » se pose à gauche des pièces jointes. */
export const ContexteSansBulle: Story = {
  render: () => (
    <ChatMessage role="user" context={CONTEXT} attachments={<AttachmentChip kind="text" name="Texte collé 1" text={PASTED} />} />
  ),
  play: async ({ canvasElement }) => {
    const article = canvasElement.querySelector("article") as HTMLElement;
    await expect(article.querySelector("[data-message-body]")).toBeNull();
    const b = info(article).getBoundingClientRect();
    const chip = article.querySelector("[data-attachment]")!.getBoundingClientRect();
    await expect(b.right).toBeLessThanOrEqual(chip.left);
    await expect(Math.abs((b.top + b.bottom) / 2 - (chip.top + chip.bottom) / 2)).toBeLessThanOrEqual(1);
  },
};

/** Message en file : « Envoyer maintenant » et « Retirer le message » rappellent l'app, sans survol (D-442). */
export const MessageEnFile: Story = {
  render: () => (
    <ChatMessage
      role="user"
      delivery="queued"
      meta="En file · part après ce tour"
      actions={<MessageActions content="Ajoute un filtre" onEdit={fn()} onSendNow={sendNowSpy} onRemove={removeSpy} isDisabled />}
    >
      Ajoute un filtre par client
    </ChatMessage>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    sendNowSpy.mockClear();
    removeSpy.mockClear();
    // Inactif pendant la réponse : Modifier l'est, pas les actions de la file.
    await expect(c.getByRole("button", { name: "Modifier le message" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Envoyer maintenant" }));
    await expect(sendNowSpy).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Retirer le message" }));
    await expect(removeSpy).toHaveBeenCalledOnce();
  },
};
