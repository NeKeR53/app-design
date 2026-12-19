import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FloatingCard, FloatingPill } from "./FloatingPill";

/** Fond de bureau factice : la pastille vit dans une fenêtre transparente, posée sur n'importe quoi. */
const desk = (Story: () => React.ReactNode) => (
  <div className="flex min-h-[260px] items-end justify-center rounded-lg bg-[linear-gradient(135deg,#5b7fa6,#8fa9c4_45%,#c9b79c)] p-6">{Story()}</div>
);

const meta: Meta<typeof FloatingPill> = {
  title: "Composants/FloatingPill",
  component: FloatingPill,
  parameters: { layout: "padded" },
  decorators: [desk],
  args: { name: "Alfred", onAction: fn(), onDismiss: fn() },
};
export default meta;
type Story = StoryObj<typeof FloatingPill>;

/** Écoute : le flux de la voix suit les niveaux donnés, la transcription s'écrit, le raccourci maintenu est rappelé. */
export const Ecoute: Story = {
  args: {
    state: {
      kind: "listening",
      levels: [0.2, 0.6, 0.9, 0.4, 0.7, 0.3, 0.5],
      transcript: "Réponds à Paul, dis-lui que la livraison glisse à mardi",
      shortcut: "⌥ Espace",
    },
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill).toHaveAttribute("data-state", "listening");
    await expect(c.getByRole("img", { name: "Écoute en cours" })).toBeInTheDocument();
    await expect(c.getByText(/livraison glisse/)).toBeInTheDocument();
    await expect(c.getByText("⌥ Espace")).toBeInTheDocument();
    // Barre la plus haute pour le niveau 0,9 : 4 + 0,9 × 14 px.
    const bars = pill.querySelectorAll(".socle-voice-bar");
    await expect(bars).toHaveLength(7);
    await expect(Number.parseFloat(getComputedStyle(bars[2] as Element).height)).toBeCloseTo(16.6, 1);
  },
};

/** Écoute sans niveaux ni texte : les barres ondulent, le texte d'attente s'affiche. */
export const EcouteEnAttente: Story = {
  args: { state: { kind: "listening", placeholder: "Je vous écoute…", shortcut: "⌥ Espace" } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Je vous écoute…")).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll(".socle-voice-bar[data-idle]")).toHaveLength(7);
  },
};

/** Transcription longue : une ligne, la fin reste visible, le début s'efface. */
export const TranscriptionLongue: Story = {
  args: {
    state: {
      kind: "listening",
      levels: [0.3, 0.5],
      transcript:
        "Prépare une réponse à Paul pour lui dire que la livraison du lot 3 glisse à mardi parce que la recette a trouvé un défaut sur l'export",
      shortcut: "⌥ Espace",
    },
  },
  play: async ({ canvasElement }) => {
    const pill = within(canvasElement).getByRole("region", { name: "Alfred" });
    await waitFor(() => expect(pill.querySelector("[data-overflow]")).not.toBeNull());
    await expect(pill.getBoundingClientRect().width).toBeLessThanOrEqual(561);
  },
};

function TypingDemo({ onSubmit }: { onSubmit: (v: string) => void }) {
  const [value, setValue] = useState("");
  return <FloatingPill name="Alfred" state={{ kind: "typing", value, onChange: setValue, onSubmit, placeholder: "Demander à Alfred…" }} />;
}

const submitted = fn().mockName("onSubmit");

/** Saisie au clavier (appui court) : le champ prend le focus, Entrée envoie le texte sans espaces autour ; vide, rien ne part. */
export const Saisie: Story = {
  render: () => <TypingDemo onSubmit={submitted} />,
  args: { state: { kind: "thinking" } },
  play: async ({ canvasElement }) => {
    submitted.mockClear();
    const c = within(canvasElement);
    const field = c.getByRole("textbox", { name: "Votre message" });
    await expect(field).toHaveFocus();
    await expect(field).toHaveAttribute("placeholder", "Demander à Alfred…");
    await userEvent.keyboard("{Enter}");
    await expect(submitted).not.toHaveBeenCalled();
    await userEvent.keyboard("  Ouvre le ticket 412 {Enter}");
    await expect(submitted).toHaveBeenCalledWith("Ouvre le ticket 412");
  },
};

/** Réflexion : roue et libellé, annoncés poliment. */
export const Reflexion: Story = {
  args: { state: { kind: "thinking" } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status")).toHaveTextContent("Réflexion en cours…");
  },
};

/** Fait, avec « Annuler » et son compte à rebours ; un clic appelle `onUndo`. */
export const FaitAvecAnnuler: Story = {
  args: { state: { kind: "done", message: "Envoyé à Paul", undo: { onUndo: fn(), expiresAt: Date.now() + 5000 } } },
  render: (args) => <FloatingPill {...args} state={{ kind: "done", message: "Envoyé à Paul", undo: { onUndo: (args.state as { undo: { onUndo: () => void } }).undo.onUndo, expiresAt: Date.now() + 5000 } }} />,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status")).toHaveTextContent("Envoyé à Paul");
    const undo = c.getByRole("button", { name: "Annuler" });
    await expect(undo).toHaveTextContent(/Annuler · [45] s/);
    await userEvent.click(undo);
    await expect((args.state as { undo: { onUndo: () => void } }).undo.onUndo).toHaveBeenCalledOnce();
  },
};

/** Le délai écoulé, « Annuler » disparaît : l'action est définitive (l'app tient le minuteur). */
export const AnnulerExpire: Story = {
  args: { state: { kind: "done", message: "Envoyé à Paul" } },
  render: (args) => <FloatingPill {...args} state={{ kind: "done", message: "Envoyé à Paul", undo: { onUndo: () => {}, expiresAt: Date.now() + 1200 } }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Annuler" })).toHaveTextContent("Annuler · 2 s");
    await waitFor(() => expect(c.queryByRole("button", { name: "Annuler" })).toBeNull(), { timeout: 2500 });
    await expect(c.getByRole("status")).toHaveTextContent("Envoyé à Paul");
  },
};

/** Demande : un message, les actions (une principale), un indice ; Échap appelle `onDismiss`. */
export const Demande: Story = {
  args: {
    state: {
      kind: "ask",
      message: "Je l'envoie ?",
      actions: [
        { id: "send", label: "Envoyer", isPrimary: true },
        { id: "edit", label: "Modifier" },
        { id: "cancel", label: "Annuler" },
      ],
      hint: "ou dites « envoie »",
    },
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Envoyer" }));
    await expect(args.onAction).toHaveBeenLastCalledWith("send");
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalledOnce();
    await expect(c.getByText("ou dites « envoie »")).toBeInTheDocument();
  },
};

/** Questions en attente : « +2 », nommé pour les lecteurs d'écran. */
export const EnAttente: Story = {
  args: { pending: 2, state: { kind: "thinking", label: "Je prépare la réponse…" } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "2 autres questions en attente" })).toHaveTextContent("+2");
  },
};

/** Sombre dans les deux modes (D-683) : la portée sombre applique les tokens du mode sombre, même en mode clair. */
export const ToujoursSombre: Story = {
  args: { state: { kind: "ask", message: "Je lance le premier ?", actions: [{ id: "go", label: "Lancer", isPrimary: true }] } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill).toHaveAttribute("data-socle-scheme", "dark");
    const style = getComputedStyle(pill);
    await expect(style.getPropertyValue("--surface").trim()).toBe("#181818");
    await expect(style.colorScheme).toBe("dark");
    // Le bouton principal s'inverse sur le fond sombre : fond clair, texte sombre.
    const go = getComputedStyle(c.getByRole("button", { name: "Lancer" }));
    await expect(go.backgroundColor).toBe("rgb(236, 236, 236)");
  },
};

/* ---------------------------------------------------------------------------------------------------------------- */

const items = [
  { id: "412", title: "PRJ-412 · Export CSV vide", detail: "Cause trouvée dans le filtre de dates. Correctif simple.", status: { label: "Je peux", tone: "success" as const } },
  { id: "415", title: "PRJ-415 · Nouveau tarif client", detail: "Il manque le montant validé par la direction.", status: { label: "Besoin de vous", tone: "info" as const } },
];
const actions = [
  { id: "run", label: "Lance le 1", isPrimary: true },
  { id: "show", label: "Montre-moi le 2" },
  { id: "later", label: "Plus tard" },
];

/** Carte de question avec éléments numérotés, un élément choisi, actions et compteur. */
export const Carte: StoryObj<typeof FloatingCard> = {
  render: (args) => <FloatingCard {...args} />,
  args: {
    name: "Alfred",
    context: "2 nouveaux tickets",
    question: "Je les ai lus. Je peux traiter le premier seul. Pour le second, j'ai besoin de vous. Je lance le premier ?",
    items,
    selectedId: "412",
    actions,
    pending: 2,
    onSelect: fn(),
    onAction: fn(),
    onClose: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const card = c.getByRole("region", { name: /Je lance le premier/ });
    await expect(card).toHaveAttribute("data-socle-scheme", "dark");
    const list = c.getByRole("listbox", { name: "Éléments proposés" });
    const [first, second] = within(list).getAllByRole("option");
    await expect(first).toHaveAttribute("aria-selected", "true");
    await expect(first).toHaveAttribute("aria-keyshortcuts", "1");
    await expect(within(first as HTMLElement).getByText("Je peux")).toBeInTheDocument();
    await userEvent.click(second as HTMLElement);
    await expect(args.onSelect).toHaveBeenLastCalledWith("415");
    await userEvent.click(c.getByRole("button", { name: "Lance le 1" }));
    await expect(args.onAction).toHaveBeenLastCalledWith("run");
    await expect(c.getByText("Répondre à la voix")).toBeInTheDocument();
    await expect(c.getByRole("img", { name: "2 autres questions en attente" })).toBeInTheDocument();
  },
};

/** Touches 1 à 9 : l'élément de ce numéro, quand le focus est dans la carte ; Échap et « Fermer » appellent `onClose`. */
export const CarteClavier: StoryObj<typeof FloatingCard> = {
  ...Carte,
  args: { ...Carte.args, selectedId: null, onSelect: fn(), onClose: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Plus tard" }));
    await userEvent.keyboard("2");
    await expect(args.onSelect).toHaveBeenLastCalledWith("415");
    await userEvent.keyboard("7");
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    await expect(args.onClose).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Fermer" }));
    await expect(args.onClose).toHaveBeenCalledTimes(2);
  },
};

/** Choix courts en grille : un clic ou la touche du numéro répond tout de suite. */
export const CarteChoix: StoryObj<typeof FloatingCard> = {
  render: (args) => <FloatingCard {...args} />,
  args: {
    name: "Alfred",
    context: "Réponse à Paul",
    question: "Paul propose un appel pour en parler. Quel créneau je lui donne ?",
    choices: [
      { id: "tue", label: "Mardi", description: "14 h – 15 h" },
      { id: "wed", label: "Mercredi", description: "10 h – 11 h" },
      { id: "thu", label: "Jeudi", description: "16 h – 17 h" },
      { id: "none", label: "Aucun", description: "je décline" },
    ],
    voiceHint: false,
    onChoose: fn(),
    onClose: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const group = c.getByRole("group", { name: "Choix proposés" });
    await expect(within(group).getAllByRole("button")).toHaveLength(4);
    await userEvent.click(c.getByRole("button", { name: /Mercredi/ }));
    await expect(args.onChoose).toHaveBeenLastCalledWith("wed");
    await userEvent.keyboard("4");
    await expect(args.onChoose).toHaveBeenLastCalledWith("none");
    await expect(c.queryByText("Répondre à la voix")).toBeNull();
    // Quatre choix sur une rangée.
    const tops = within(group).getAllByRole("button").map((b) => Math.round(b.getBoundingClientRect().top));
    await expect(new Set(tops).size).toBe(1);
  },
};

/** Inactive : ni clic, ni touche ne répondent. */
export const CarteInactive: StoryObj<typeof FloatingCard> = {
  ...Carte,
  args: { ...Carte.args, isDisabled: true, onSelect: fn(), onAction: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Lance le 1" })).toBeDisabled();
    await userEvent.click(c.getAllByRole("option")[1] as HTMLElement);
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

/** Texte long : rien n'est coupé, le texte va à la ligne (D-685). */
export const CarteTexteLong: StoryObj<typeof FloatingCard> = {
  render: (args) => <FloatingCard {...args} />,
  args: {
    name: "Alfred",
    question: "J'ai trouvé quatre tickets ouverts depuis plus de deux semaines sans personne assignée. Je les assigne à l'équipe ?",
    items: [
      { id: "1", title: "PRJ-398 · Lenteur de l'écran des commandes clients", detail: "Signalé par trois clients ; le journal montre une requête de 4 s." },
      { id: "2", title: "PRJ-401 · Export PDF", detail: "Les accents disparaissent dans le pied de page." },
      { id: "3", title: "PRJ-405 · Traduction allemande", detail: "Deux libellés manquent dans les Réglages.", status: { label: "Simple", tone: "success" } },
      { id: "4", title: "PRJ-407 · Connexion", detail: "Déconnexions après la mise en veille.", status: { label: "À voir", tone: "warning" } },
    ],
    actions: [{ id: "yes", label: "Assigne-les", isPrimary: true }, { id: "no", label: "Non" }],
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText(/requête de 4 s\./)).toBeVisible());
    // Titre et détail vont à la ligne : ni coupe, ni débordement.
    for (const el of [c.getByText(/Lenteur de l'écran/), c.getByText(/requête de 4 s\./)]) {
      await expect(el).not.toHaveClass("truncate");
      await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);
    }
  },
};
