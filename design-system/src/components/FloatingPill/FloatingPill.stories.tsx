import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { type FloatingActivity, FloatingCard, FloatingPill, type FloatingPillState } from "./FloatingPill";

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
    await expect(pill.getBoundingClientRect().width).toBeLessThanOrEqual(881);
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

/** Conversation à la voix (D-694) : l'écoute qui dure porte « Terminer » ; un clic appelle `onAction`. */
export const EcouteEnConversation: Story = {
  args: {
    state: {
      kind: "listening",
      levels: [0.1, 0.3, 0.5],
      placeholder: "Je vous écoute…",
      actions: [{ id: "end", label: "Terminer" }],
    },
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Je vous écoute…")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Terminer" }));
    await expect(args.onAction).toHaveBeenCalledWith("end");
  },
};

/** Réflexion pendant une conversation : roue, libellé et « Terminer ». */
export const ReflexionEnConversation: Story = {
  args: { state: { kind: "thinking", actions: [{ id: "end", label: "Terminer" }] } },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status")).toHaveTextContent("Réflexion en cours…");
    await userEvent.click(c.getByRole("button", { name: "Terminer" }));
    await expect(args.onAction).toHaveBeenCalledWith("end");
  },
};

/** L'assistant parle (D-694) : flux de sa voix à l'accent, nommé « Réponse à voix haute », message, deux actions au plus. */
export const Parle: Story = {
  args: {
    state: {
      kind: "speaking",
      levels: [0.4, 0.8, 0.5, 0.9, 0.3, 0.6, 0.2],
      message: "J'ai préparé une réponse à Paul. Je l'envoie ?",
      actions: [
        { id: "silence", label: "Arrêter la voix" },
        { id: "end", label: "Terminer" },
        { id: "extra", label: "De trop" },
      ],
    },
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill).toHaveAttribute("data-state", "speaking");
    await expect(c.getByRole("img", { name: "Réponse à voix haute" })).toBeInTheDocument();
    await expect(c.getByRole("status")).toHaveTextContent("J'ai préparé une réponse à Paul.");
    await expect(c.queryByRole("button", { name: "De trop" })).toBeNull();
    await expect(pill.querySelector(".socle-voice-bar.bg-accent")).not.toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Arrêter la voix" }));
    await expect(args.onAction).toHaveBeenCalledWith("silence");
  },
};

/** Parole sans niveaux ni message : les barres ondulent. */
export const ParleEnAttente: Story = {
  args: { state: { kind: "speaking" } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll(".socle-voice-bar[data-idle]")).toHaveLength(7);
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
    // Aucune ombre : la fenêtre transparente la couperait en un fond flou (D-705).
    await expect(style.boxShadow).toBe("none");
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

/** Texte préparé sous la question (D-695) : une réponse à dire, va à la ligne, jamais coupée. */
export const CarteTextePrepare: StoryObj<typeof FloatingCard> = {
  render: (args) => <FloatingCard {...args} />,
  args: {
    name: "Alfred",
    context: "Question en réunion",
    question: "Quand la version 2 sera-t-elle livrée ?",
    bodyLabel: "Réponse préparée",
    body: "Ici Alfred. La version 2 part en recette lundi 4 janvier. La livraison est prévue le 15 janvier, si la recette ne trouve pas de défaut bloquant.",
    actions: [
      { id: "say", label: "Dire", isPrimary: true },
      { id: "cancel", label: "Annuler" },
    ],
    voiceHint: false,
    onAction: fn(),
    onClose: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const body = c.getByRole("group", { name: "Réponse préparée" });
    await expect(within(body).getByText(/15 janvier/)).toBeInTheDocument();
    await expect(c.queryByRole("listbox")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Dire" }));
    await expect(args.onAction).toHaveBeenLastCalledWith("say");
  },
};

/** Texte préparé sans étiquette : le groupe prend le nom « Texte préparé ». */
export const CarteTextePrepareSansEtiquette: StoryObj<typeof FloatingCard> = {
  ...CarteTextePrepare,
  args: Object.fromEntries(Object.entries(CarteTextePrepare.args ?? {}).filter(([key]) => key !== "bodyLabel")),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("group", { name: "Texte préparé" })).toBeInTheDocument();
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

/* Activités en arrière-plan (D-690, D-704) --------------------------------------------------------------------------- */

const meeting: FloatingActivity = {
  id: "meeting",
  kind: "listening",
  label: "J'écoute la réunion",
  detail: "Point d'équipe · micro et son du système",
  levels: [0.2, 0.5, 0.8, 0.4, 0.6, 0.3, 0.7],
  startedAt: Date.now() - 12 * 60_000,
  actions: [{ id: "stop", label: "Arrêter" }, { id: "open", label: "Ouvrir" }],
};
const reading: FloatingActivity = {
  id: "mails",
  kind: "reading",
  label: "Je lis vos mails non lus",
  progress: 0.42,
  startedAt: Date.now() - 30_000,
  actions: [{ id: "stop", label: "Arrêter" }, { id: "open", label: "Ouvrir" }],
};
const waiting: FloatingActivity = {
  id: "build",
  kind: "waiting",
  label: "J'attends la fin du build",
  detail: "Jenkins · alfred-release",
  startedAt: Date.now() - 75 * 60_000,
  actions: [{ id: "stop", label: "Arrêter" }],
};

/** Une activité (D-704) : tout est sur une ligne, sans rien à déplier : signe, libellé, précision, durée, actions. */
export const Activite: Story = {
  args: { state: { kind: "activity", activities: [meeting], onActivityAction: fn() } },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill).toHaveAttribute("data-state", "activity");
    await expect(c.getByRole("img", { name: "Écoute en cours" })).toBeInTheDocument();
    await expect(pill.querySelectorAll(".socle-voice-bar")).toHaveLength(7);
    await expect(c.getByText("Point d'équipe · micro et son du système · Depuis 12 min")).toBeInTheDocument();
    await expect(pill.querySelector("[aria-expanded]")).toBeNull();
    const box = pill.getBoundingClientRect();
    await expect(box.height).toBeLessThan(45);
    await expect(box.width).toBeLessThanOrEqual(881);
    // Tout est centré sur le milieu de la pastille, au pixel près.
    for (const el of [...pill.querySelectorAll(".socle-avatar, .socle-voice-bar, button"), c.getByText("J'écoute la réunion")]) {
      const r = el.getBoundingClientRect();
      await expect(Math.abs((r.top + r.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThanOrEqual(1);
    }
    await userEvent.click(c.getByRole("button", { name: "Arrêter" }));
    await expect((args.state as Extract<FloatingPillState, { kind: "activity" }>).onActivityAction).toHaveBeenCalledWith("meeting", "stop");
  },
};

/** Activité avec avancement, sans action : barre et « 42 % ». */
export const ActiviteAvancement: Story = {
  args: { state: { kind: "activity", activities: [{ id: "solo", kind: "reading", label: "Je lis vos mails non lus", progress: 0.42 }] } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("42 %")).toBeInTheDocument();
    await expect(c.getByRole("progressbar", { name: "Je lis vos mails non lus" })).toHaveAttribute("aria-valuenow", "42");
    await expect(c.queryByRole("button")).toBeNull();
    await expect(canvasElement.querySelector(".socle-pulse")).not.toBeNull();
  },
};

/** Chaque genre a son signe : flux du son, livre, crayon, loupe, horloge, roue ; les libellés restent alignés. */
export const ActiviteGenres: Story = {
  args: {
    state: {
      kind: "activity",
      activities: (["listening", "reading", "writing", "searching", "waiting", "working"] as const).map((kind) => ({ id: kind, kind, label: `Genre ${kind}` })),
    },
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("listitem")).toHaveLength(6);
    await expect(canvasElement.querySelectorAll(".socle-voice-bar[data-idle]")).toHaveLength(7);
    await expect(canvasElement.querySelectorAll(".socle-pulse")).toHaveLength(4);
    const lefts = c.getAllByText(/^Genre /).map((el) => Math.round(el.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
  },
};

/** Plusieurs activités (D-704) : toutes visibles, une ligne chacune, colonnes alignées ; Échap appelle `onDismiss`. */
export const ActivitesPlusieurs: Story = {
  args: { state: { kind: "activity", activities: [meeting, reading, waiting], onActivityAction: fn() } },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const list = c.getByRole("list", { name: "3 activités en cours" });
    const rows = within(list).getAllByRole("listitem");
    await expect(rows).toHaveLength(3);
    for (const row of rows) await expect(row.getBoundingClientRect().height).toBeLessThan(33);
    await expect(c.getByText("Jenkins · alfred-release · Depuis 1 h 15")).toBeInTheDocument();
    await expect(c.getByText("À l'instant")).toBeInTheDocument();
    await userEvent.click(within(rows[1] as HTMLElement).getByRole("button", { name: "Arrêter" }));
    await expect((args.state as Extract<FloatingPillState, { kind: "activity" }>).onActivityAction).toHaveBeenLastCalledWith("mails", "stop");
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

/** Beaucoup d'activités : elles défilent au-delà de 360 px. */
export const ActivitesNombreuses: Story = {
  args: {
    state: {
      kind: "activity",
      activities: Array.from({ length: 16 }, (_, i) => ({ ...waiting, id: `a${i}`, label: `Je surveille la file numéro ${i + 1} du support` })),
    },
  },
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list");
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(361);
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};

/** Agents au travail (D-704) : leurs avatars dans la ligne, après le principal. */
export const AgentsAuTravail: Story = {
  args: {
    agents: [{ id: "b", name: "Builder" }, { id: "v", name: "Veille" }],
    state: { kind: "thinking", label: "Alfred réfléchit…" },
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const group = c.getByRole("group", { name: "Agents au travail" });
    await expect(within(group).getAllByRole("img")).toHaveLength(2);
    await expect(c.getByRole("region", { name: "Alfred" }).getBoundingClientRect().height).toBeLessThan(45);
  },
};

/** Question seule : les actions tiennent à droite de la question (D-704). */
export const CarteCourte: StoryObj<typeof FloatingCard> = {
  render: (args) => <FloatingCard {...args} />,
  args: {
    name: "Alfred",
    context: "Accord demandé",
    question: "J'envoie la réponse à Paul ?",
    actions: [
      { id: "allow", label: "Autoriser", isPrimary: true },
      { id: "deny", label: "Refuser" },
      { id: "see", label: "Voir" },
    ],
    onAction: fn(),
    onClose: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const q = c.getByText("J'envoie la réponse à Paul ?").getBoundingClientRect();
    const b = c.getByRole("button", { name: "Autoriser" }).getBoundingClientRect();
    await expect(Math.abs((q.top + q.bottom) / 2 - (b.top + b.bottom) / 2)).toBeLessThanOrEqual(1);
    await userEvent.click(c.getByRole("button", { name: "Voir" }));
    await expect(args.onAction).toHaveBeenLastCalledWith("see");
  },
};

/**
 * Fenêtre plus étroite que la surface (D-701) : pastille et carte gardent leur largeur. Une fenêtre qui suit la
 * taille de son contenu lit donc la bonne mesure et s'élargit ; comprimées, elles la garderaient étroite.
 */
export const FenetreEtroite: Story = {
  render: () => (
    <div className="flex w-[160px] flex-col items-center gap-2" data-test="fenetre">
      <FloatingCard
        name="Alfred"
        question="Quelle station de radio voulez-vous écouter ?"
        choices={[
          { id: "a", label: "France Inter" },
          { id: "b", label: "FIP" },
          { id: "c", label: "France Musique" },
        ]}
      />
      <FloatingPill name="Alfred" state={{ kind: "activity", activities: [meeting] }} />
      <FloatingPill name="Alfred" state={{ kind: "ask", message: "J'ai trouvé trois stations, laquelle voulez-vous ?", actions: [{ id: "open", label: "Ouvrir" }] }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector("[data-test=fenetre]")!;
    const [card, activity, pill] = [...box.children].map((e) => e.getBoundingClientRect());
    await expect(card!.width).toBe(640);
    await expect(activity!.height).toBeLessThan(45);
    await expect(pill!.width).toBeGreaterThan(400);
    await expect(pill!.height).toBeLessThan(45);
  },
};
