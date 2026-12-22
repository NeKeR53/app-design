import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Clock, ExternalArrow, Pencil, Square } from "../../icons";
import { type FloatingActivity, FloatingAgents, FloatingAnswer, FloatingCard, FloatingDock, FloatingPill, FloatingTasks, FloatingWindow } from "./FloatingPill";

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
    await expect(bars).toHaveLength(9);
    await expect(Number.parseFloat(getComputedStyle(bars[4] as Element).height)).toBeCloseTo(16.6, 1);
  },
};

/** Écoute sans niveaux ni texte : les barres ondulent, le texte d'attente s'affiche. */
export const EcouteEnAttente: Story = {
  args: { state: { kind: "listening", placeholder: "Je vous écoute…", shortcut: "⌥ Espace" } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Je vous écoute…")).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll(".socle-voice-bar[data-idle]")).toHaveLength(9);
  },
};

/** Transcription longue : elle va à la ligne, la largeur ne bouge pas ; au-delà de cinq lignes, la fin reste visible. */
export const TranscriptionLongue: Story = {
  args: {
    state: {
      kind: "listening",
      levels: [0.3, 0.5],
      transcript:
        "Prépare une réponse à Paul pour lui dire que la livraison du lot 3 glisse à mardi parce que la recette a trouvé un défaut sur l'export. Dis-lui aussi que Léa reprend les essais demain matin, que le rapport part ce soir, et que je l'appelle jeudi à dix heures pour faire le point avec toute l'équipe avant la réunion du comité de la semaine prochaine",
      shortcut: "⌥ Espace",
    },
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    await waitFor(() => expect(pill.querySelector("[data-overflow]")).not.toBeNull());
    await expect(pill.getBoundingClientRect().width).toBe(560);
    // La fin du texte est dans la fenêtre du texte.
    const box = pill.querySelector("[aria-live]")!;
    const text = box.firstElementChild!;
    await expect(Math.abs(text.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
  },
};

/** Barre fine (D-716) : 40 px de haut sur une ligne, 280 px au repos, 560 px au plus ; un texte à lire prend 560 px. */
export const Finesse: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-2" data-test="surfaces">
      <FloatingPill name="Alfred" state={{ kind: "idle", message: "Je vous écoute dès que vous parlez" }} />
      <FloatingPill name="Alfred" state={{ kind: "listening", levels: [0.3, 0.7, 0.4] }} />
      <FloatingPill name="Alfred" state={{ kind: "thinking" }} />
      <FloatingAnswer name="Réponse" message="Fait" isDone />
      <FloatingAnswer name="Réponse" message="Mails en a lu six sur dix. Deux attendent une réponse : Paul pour le devis du portail, et Martin pour son contrat de maintenance." actions={[{ id: "o", label: "Ouvrir", icon: <ExternalArrow /> }]} />
      <FloatingAnswer name="Dictée" message="Oui" isLive />
      <FloatingTasks name="Mails" tasks={[]} />
      <FloatingCard name="Alfred" question="On y va ?" hasFace={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector("[data-test=surfaces]")!;
    const sizes = [...box.children].map((el) => el.getBoundingClientRect());
    for (const size of sizes.slice(0, 4)) await expect([size.width, size.height]).toEqual([280, 40]);
    for (const size of sizes.slice(4)) await expect(size.width).toBe(560);
    await expect(sizes[4]!.height).toBeGreaterThan(40);
    await expect(within(canvasElement).getByRole("status", { name: "Je vous écoute dès que vous parlez" })).toBeInTheDocument();
    await expect(within(canvasElement).getByText("Aucune tâche en cours")).toBeInTheDocument();
  },
};

/** Annuler une action faite, « Fermer » par Échap (D-716). */
export const ReponseAvecAnnuler: StoryObj<typeof FloatingAnswer> = {
  args: { name: "Réponse", message: "Envoyé à Paul", isDone: true, undo: { onUndo: fn(), expiresAt: Date.now() + 600_000 }, actions: [{ id: "close", label: "Fermer", icon: <ExternalArrow /> }], onAction: fn(), onDismiss: fn() },
  render: (args) => <FloatingAnswer {...args} />,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Annuler" }));
    await expect(args.undo!.onUndo).toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Fermer" }));
    await expect(args.onAction).toHaveBeenCalledWith("close");
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalled();
  },
};

const targeted: StoryObj<typeof FloatingAnswer>["render"] = (args) => (
  <div className="flex flex-col items-center gap-2">
    <FloatingAnswer {...args} />
    <FloatingAnswer name="Sans destinataire" message={args.message} isLive />
  </div>
);

/** « → Mails » en petit au bout des mots de l'utilisateur ; il suit une correction ; sans lui, rien ne change (D-724). */
export const DemandeConfiee: StoryObj<typeof FloatingAnswer> = {
  args: { name: "Demande", message: "Lis-moi mes derniers mails", isLive: true, target: { name: "Mails" } },
  render: (args) => {
    const [target, setTarget] = useState(args.target!);
    return (
      <div className="flex flex-col items-center gap-2">
        {targeted({ ...args, target }, {} as never)}
        <button type="button" onClick={() => setTarget({ name: "Agenda" })}>
          Corriger
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const box = c.getByRole("region", { name: "Demande" });
    const plain = c.getByRole("region", { name: "Sans destinataire" });
    await expect(within(box).getByText("Confié à Mails")).toBeInTheDocument();
    const words = within(box).getByText("Lis-moi mes derniers mails").getBoundingClientRect();
    const sign = box.querySelector<HTMLElement>("[data-floating-target]")!;
    await expect(sign.getBoundingClientRect().left).toBeGreaterThanOrEqual(words.right);
    await expect(parseFloat(getComputedStyle(sign).fontSize)).toBeLessThan(parseFloat(getComputedStyle(box).fontSize));
    await expect([box.offsetWidth, box.offsetHeight]).toEqual([plain.offsetWidth, plain.offsetHeight]);
    await expect(plain.querySelector("[data-floating-target]")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Corriger" }));
    await expect(within(box).getByText("Confié à Agenda")).toBeInTheDocument();
    await expect(within(box).queryByText("Mails")).toBeNull();
  },
};

/** Texte sur plusieurs lignes : la flèche reste sur la première ; un nom long se coupe, entier en info-bulle (D-724). */
export const DemandeConfieeLongue: StoryObj<typeof FloatingAnswer> = {
  args: { name: "Demande", message: "Regarde les mails de la semaine dernière, dis-moi lesquels attendent encore une réponse, puis prépare un brouillon pour Paul et un autre pour Martin", isLive: true, target: { name: "Correspondance et relations avec les fournisseurs du portail" } },
  render: targeted!,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("region", { name: "Demande" });
    const sign = box.querySelector<HTMLElement>("[data-floating-target]")!;
    await expect(sign.offsetWidth).toBeLessThanOrEqual(box.offsetWidth * 0.4);
    await expect(sign.getBoundingClientRect().top - box.getBoundingClientRect().top).toBeLessThan(12);
    await expect(sign.getBoundingClientRect().right).toBeLessThanOrEqual(box.getBoundingClientRect().right);
    await expect(box.offsetHeight).toBeGreaterThan(40);
    await expect(sign.title).toContain("fournisseurs");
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

/** Réflexion : anneau autour de l'avatar et libellé, annoncé poliment. */
export const Reflexion: Story = {
  args: { state: { kind: "thinking" } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status")).toHaveTextContent("Réflexion en cours…");
    await expect(canvasElement.querySelectorAll(".socle-float-ring")).toHaveLength(1);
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

/** Réflexion pendant une conversation : anneau, libellé et « Terminer ». */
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
    await expect(canvasElement.querySelectorAll(".socle-voice-bar[data-idle]")).toHaveLength(9);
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
    // Ni ombre ni halo : la barre reste fine (D-716).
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

/** Choix courts en grille de deux : un clic ou la touche du numéro répond tout de suite. */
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
    // Quatre choix : deux rangées de deux (D-707).
    const tops = within(group).getAllByRole("button").map((b) => Math.round(b.getBoundingClientRect().top));
    await expect(new Set(tops).size).toBe(2);
  },
};

/** Réponse longue (D-711) : mise en forme, elle défile dans la carte au-delà de 320 px. */
export const CarteReponseLongue: StoryObj<typeof FloatingCard> = {
  render: (args) => <FloatingCard {...args} />,
  args: {
    name: "Alfred",
    question: "Lis mes 10 derniers mails",
    content: (
      <ol className="m-0 flex flex-col gap-2 ps-5">
        {Array.from({ length: 10 }, (_, index) => (
          <li key={index}>Expéditeur {index + 1} : un objet assez long pour aller à la ligne dans la carte de la pastille.</li>
        ))}
      </ol>
    ),
    actions: [{ id: "open", label: "Ouvrir" }],
    onAction: fn(),
    onClose: fn(),
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const text = c.getByRole("group", { name: "Texte préparé" });
    await expect(text.clientHeight).toBeLessThanOrEqual(320);
    await expect(text.scrollHeight).toBeGreaterThan(text.clientHeight);
    await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
    text.focus();
    await expect(text).toHaveFocus();
    await waitFor(() => expect(c.getByRole("button", { name: "Ouvrir" })).toBeVisible());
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
  detail: "Point d'équipe",
  levels: [0.2, 0.5, 0.8, 0.4, 0.6, 0.3, 0.7],
  startedAt: Date.now() - 12 * 60_000,
  actions: [{ id: "stop", label: "Arrêter", icon: <Square /> }, { id: "open", label: "Ouvrir", icon: <ExternalArrow /> }],
};
/** Une activité (D-707) : deux lignes courtes, actions en icônes ; tout est centré sur la hauteur. */
export const Activite: Story = {
  args: { state: { kind: "activity", activity: meeting } },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill).toHaveAttribute("data-state", "activity");
    await expect(c.getByText("Point d'équipe · Depuis 12 min")).toBeInTheDocument();
    const box = pill.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(560);
    await expect(box.height).toBeLessThan(60);
    for (const el of [...pill.querySelectorAll(".socle-avatar, .socle-voice-bar, button, [role=status]")]) {
      const b = el.getBoundingClientRect();
      await expect(Math.abs((b.top + b.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThanOrEqual(1);
    }
    await userEvent.click(c.getByRole("button", { name: "Arrêter" }));
    await expect(args.onAction).toHaveBeenCalledWith("stop");
  },
};

/** Avancement dans la seconde ligne ; sans action, aucun bouton. */
export const ActiviteAvancement: Story = {
  args: { state: { kind: "activity", activity: { id: "solo", kind: "reading", label: "Je lis vos mails non lus", detail: "12 sur 40", progress: 0.3 } } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("12 sur 40 · 30 %")).toBeInTheDocument();
    await expect(c.queryByRole("button")).toBeNull();
    await expect(canvasElement.querySelector(".socle-pulse")).not.toBeNull();
  },
};

/** Chaque genre a son signe : flux du son, livre, crayon, loupe, horloge. Le travail sans genre n'a que l'anneau autour de l'avatar (D-713). */
export const ActiviteGenres: Story = {
  render: () => (
    <FloatingAgents agents={(["listening", "reading", "writing", "searching", "waiting"] as const).map((kind) => ({ id: kind, name: `Genre ${kind}`, sign: kind }))} />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("listitem")).toHaveLength(5);
    await expect(canvasElement.querySelectorAll(".socle-voice-bar[data-idle]")).toHaveLength(9);
    await expect(canvasElement.querySelectorAll(".socle-pulse")).toHaveLength(4);
  },
};

const others = [
  { id: "builder", name: "Builder", icon: <Pencil />, isWorking: true },
  { id: "veille", name: "Veille", icon: <Clock /> },
];

/** Agents en haut, un avatar chacun ; l'anneau tourne autour de celui qui travaille ; un clic appelle `onSelect` (D-709). */
export const AgentsEnHaut: StoryObj<typeof FloatingAgents> = {
  args: { agents: others, onSelect: fn(), selectedId: null },
  render: (args) => (
    <div className="flex flex-col items-center gap-2">
      <FloatingAgents {...args} />
      <FloatingPill name="Alfred" state={{ kind: "activity", activity: meeting }} />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const top = c.getByRole("region", { name: "Agents" });
    await expect(top.getBoundingClientRect().height).toBe(36);
    await expect(top.querySelectorAll(".socle-float-ring")).toHaveLength(1);
    // L'anneau qui tourne ne fait pas défiler la rangée : sous Windows, une barre de défilement paraissait (D-713).
    for (const el of [top, ...top.querySelectorAll("*")]) await expect(["auto", "scroll"]).not.toContain(getComputedStyle(el).overflowY);
    await expect(within(top).getByRole("button", { name: "Veille" })).toBeInTheDocument();
    const builder = within(top).getByRole("button", { name: "Builder, au travail" });
    await expect(builder).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(builder);
    await expect(args.onSelect).toHaveBeenCalledWith("builder");
  },
};

const LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#e4572e"/><path d="M7 12h10M12 7v10" stroke="#fff" stroke-width="3"/></svg>')}`;

/** Agents personnalisés (D-722) : un logo de marque sur son disque clair, une icône blanche sur la couleur de l'agent. */
export const AgentsPersonnalises: StoryObj<typeof FloatingAgents> = {
  args: {
    agents: [
      { id: "service", name: "Service", logo: LOGO, isWorking: true },
      { id: "veille", name: "Veille", icon: <Clock />, hue: "green", isWorking: true },
      { id: "mails", name: "Mails", icon: <Pencil /> },
    ],
    onSelect: fn(),
  },
  render: (args) => (
    <FloatingWindow>
      <FloatingDock>
        <FloatingAgents {...args} />
        <FloatingPill name="Alfred" state={{ kind: "idle", message: "Je vous écoute" }} />
      </FloatingDock>
    </FloatingWindow>
  ),
  play: async ({ canvasElement }) => {
    const top = within(canvasElement).getByRole("region", { name: "Agents" });
    const face = (name: string) => within(top).getByRole("button", { name }).querySelector(".socle-avatar") as HTMLElement;
    const service = face("Service, au travail");
    await expect(service).toHaveAttribute("data-logo");
    await expect(getComputedStyle(service).backgroundColor).toBe("rgb(255, 255, 255)");
    await expect(service.querySelector("img")?.getBoundingClientRect().width).toBe(14);
    // La couleur de l'agent remplace celle de la pastille ; sans couleur, rien ne change (D-714).
    const veille = face("Veille, au travail");
    const mails = face("Mails");
    await expect(getComputedStyle(veille).backgroundColor).not.toBe(getComputedStyle(mails).backgroundColor);
    await expect(getComputedStyle(veille).color).toBe("rgb(255, 255, 255)");
    // Teinte pleine, celle du mode clair, dans une pastille toujours sombre : le rendu de la maquette.
    await expect(getComputedStyle(veille).backgroundColor).toBe("rgb(46, 122, 67)");
  },
};

/** Agent en échec : anneau rouge fixe, nommé ; pendant un nouvel essai, l'anneau qui tourne passe devant (D-717). */
export const AgentEnEchec: StoryObj<typeof FloatingAgents> = {
  args: {
    agents: [
      { id: "mails", name: "Mails", icon: <Pencil />, isFailed: true },
      { id: "builder", name: "Builder", icon: <Pencil />, isWorking: true, isFailed: true },
      { id: "veille", name: "Veille", icon: <Clock /> },
    ],
    onSelect: fn(),
  },
  render: (args) => (
    <div className="flex flex-col items-center gap-2">
      <FloatingAgents {...args} />
      <FloatingPill name="Alfred" state={{ kind: "idle", message: "Je vous écoute" }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const failed = c.getByRole("button", { name: "Mails, en échec" });
    await expect(failed.querySelectorAll(".socle-float-failed")).toHaveLength(1);
    await expect(canvasElement.querySelectorAll(".socle-float-failed")).toHaveLength(1);
    await expect(c.getByRole("button", { name: "Builder, au travail" }).querySelectorAll(".socle-float-ring")).toHaveLength(1);
    await expect(c.getByRole("button", { name: "Veille" })).toBeInTheDocument();
  },
};

/** Voix coupée : haut-parleur barré à droite ; la raison au survol, au focus ou au clic, au-dessus de la barre, qui ne bouge pas (D-723). */
export const VoixCoupee: StoryObj<typeof FloatingPill> = {
  args: { name: "Alfred", state: { kind: "idle", message: "Je vous écoute" }, muted: "Je me tais : du son sort des haut-parleurs" },
  render: (args) => (
    <FloatingDock>
      <FloatingAgents agents={[{ id: "mails", name: "Mails", icon: <Pencil /> }]} />
      <FloatingPill {...args} />
    </FloatingDock>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const sign = c.getByRole("button", { name: "Je me tais : du son sort des haut-parleurs" });
    const bar = c.getByRole("region", { name: "Alfred" });
    const before = bar.getBoundingClientRect();
    await expect(c.queryByText("Je me tais : du son sort des haut-parleurs")).toBeNull();
    await userEvent.click(sign);
    await expect(c.getByText("Je me tais : du son sort des haut-parleurs")).toBeVisible();
    const after = bar.getBoundingClientRect();
    await expect([after.left, after.width]).toEqual([before.left, before.width]);
    await userEvent.click(sign);
    await userEvent.unhover(sign);
    sign.blur();
    await waitFor(() => expect(c.queryByText("Je me tais : du son sort des haut-parleurs")).toBeNull());
  },
};

/** Tâches d'un agent, au clic sur son avatar : ce qu'il fait, où il en est, « Ouvrir » et « Fermer » (D-709). */
export const TachesDUnAgent: StoryObj<typeof FloatingTasks> = {
  args: {
    name: "Mails",
    tasks: [
      { id: "t1", title: "Lire les 10 derniers mails", detail: "Mail 6 sur 10", actions: [{ id: "stop", label: "Arrêter", icon: <Square /> }] },
      { id: "t2", title: "Classer les factures", isWaiting: true },
    ],
    onOpen: fn(),
    onAction: fn(),
    onClose: fn(),
  },
  render: (args) => (
    <div className="flex flex-col items-center gap-2">
      <FloatingTasks {...args} />
      <FloatingAgents agents={others} selectedId="builder" onSelect={() => {}} />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const card = within(c.getByRole("region", { name: "Tâches de Mails" }));
    await expect(card.getByText("Mail 6 sur 10")).toBeInTheDocument();
    await expect(card.getByText("En cours")).toBeInTheDocument();
    await expect(card.getByText("En attente")).toBeInTheDocument();
    await userEvent.click(card.getByRole("button", { name: "Arrêter" }));
    await expect(args.onAction).toHaveBeenCalledWith("t1", "stop");
    await userEvent.click(card.getByRole("button", { name: "Ouvrir le fil de Mails" }));
    await expect(args.onOpen).toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect(args.onClose).toHaveBeenCalled();
  },
};

/** On parle à l'assistant : son activité passe en haut, avec son signe ; rien n'est masqué (D-707). */
export const ActivitePendantLaParole: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-2">
      <FloatingAgents agents={[{ id: "meeting", name: "J'écoute la réunion", sign: "listening", levels: [0.2, 0.5, 0.8, 0.4, 0.6, 0.3, 0.7] }, ...others]} />
      <FloatingPill name="Alfred" state={{ kind: "listening", levels: [0.3, 0.7, 0.4], transcript: "Réponds à Paul que la livraison glisse à mardi" }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const top = within(canvasElement).getByRole("region", { name: "Agents" });
    await expect(within(top).getByRole("img", { name: "J'écoute la réunion" })).toBeInTheDocument();
    await expect(within(top).queryByRole("button")).toBeNull();
  },
};

/** Sans agent, rien ne s'affiche. */
export const AucunAgent: Story = {
  render: () => <FloatingAgents agents={[]} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("region")).toBeNull();
  },
};

/** Question seule : avatar et question sur la même ligne, actions dessous. */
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
    await expect(c.queryByText("Répondre à la voix")).toBeNull();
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
      <FloatingPill name="Alfred" state={{ kind: "activity", activity: meeting }} />
      <FloatingPill name="Alfred" state={{ kind: "ask", message: "J'ai trouvé trois stations, laquelle voulez-vous ?", actions: [{ id: "open", label: "Ouvrir" }] }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector("[data-test=fenetre]")!;
    const [card, activity, pill] = [...box.children].map((e) => e.getBoundingClientRect());
    await expect(card!.width).toBe(560);
    await expect(activity!.height).toBeLessThan(60);
    await expect(pill!.width).toBeGreaterThan(280);
  },
};

const stack = (
  <>
    <FloatingAnswer name="Réponse" message="Mails en a lu 6 sur 10. Deux attendent une réponse : Paul et Martin." actions={[{ id: "stop", label: "Arrêter la voix", icon: <Square />, isPrimary: true }]} />
    <FloatingAgents agents={others} />
    <FloatingPill name="Alfred" state={{ kind: "idle", message: "Je vous écoute dès que vous parlez" }} />
  </>
);

/** La barre où l'on parle reste au bord de la fenêtre ; la réponse, puis les agents, sont au-dessus (D-713). */
export const FenetreVersLeHaut: Story = {
  render: () => <FloatingWindow grows="up">{stack}</FloatingWindow>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [answer, agents, bar] = ["Réponse", "Agents", "Alfred"].map((name) => c.getByRole("region", { name }).getBoundingClientRect());
    await waitFor(() => expect(c.getByRole("region", { name: "Réponse" }).getBoundingClientRect().bottom).toBeLessThan(agents!.top));
    await expect(answer!.width).toBeGreaterThan(bar!.width);
    await expect(agents!.bottom).toBeLessThan(bar!.top);
    await waitFor(() => expect(Math.round(c.getByRole("region", { name: "Alfred" }).getBoundingClientRect().bottom)).toBe(window.innerHeight - 16));
  },
};

/** Bord gauche du disque de l'avatar, sans l'anneau de travail. */
const disc = (region: HTMLElement) => region.querySelector(".socle-avatar")!.getBoundingClientRect();
const discLeft = (region: HTMLElement) => disc(region).left;

/** Même disque, mêmes bords, même centre, 6 px entre la rangée et la barre ; dans la barre, 6 px autour du disque (D-727). */
async function expectSameFace(agents: HTMLElement, bar: HTMLElement) {
  const [agent, assistant, box] = [disc(agents), disc(bar), bar.getBoundingClientRect()];
  await expect([agent.width, agent.height, assistant.width, assistant.height]).toEqual([28, 28, 28, 28]);
  await expect(discLeft(agents)).toBeCloseTo(discLeft(bar), 1);
  await expect(agent.right).toBeCloseTo(assistant.right, 1);
  await expect(box.height).toBe(40);
  for (const gap of [assistant.left - box.left, assistant.top - box.top, box.bottom - assistant.bottom]) await expect(gap).toBeCloseTo(6, 1);
  const last = [...agents.querySelectorAll(".socle-avatar")].at(-1)!.getBoundingClientRect();
  await expect(agent.top < box.top ? box.top - last.bottom : agent.top - box.bottom).toBeCloseTo(6, 1);
}

/** Dans un `FloatingDock`, les agents sont au-dessus du début de la barre ; la barre ne bouge pas (D-721). */
export const AgentsAuDebutDeLaBarre: Story = {
  render: () => (
    <FloatingWindow grows="up">
      <FloatingDock>
        <FloatingAgents agents={others} />
        <FloatingPill name="Alfred" state={{ kind: "idle", message: "Je vous écoute dès que vous parlez" }} />
      </FloatingDock>
    </FloatingWindow>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getAllByRole("img").length).toBeGreaterThan(0));
    const bar = c.getByRole("region", { name: "Alfred" }).getBoundingClientRect();
    const agents = c.getByRole("region", { name: "Agents" }).getBoundingClientRect();
    await expect(agents.bottom).toBeLessThan(bar.top);
    await expect(discLeft(c.getByRole("region", { name: "Agents" }))).toBeCloseTo(discLeft(c.getByRole("region", { name: "Alfred" })), 1);
    await expect(agents.width).toBeLessThanOrEqual(bar.width + 0.5);
    // La barre reste au milieu de la fenêtre.
    await expect(Math.abs(bar.left + bar.width / 2 - document.documentElement.clientWidth / 2)).toBeLessThan(1);
  },
};

/** Barre au repos, écoute, dictée, parole, voix coupée, activité ; un ou plusieurs agents, au travail, en échec, à logo. */
const docks: Array<{ agents: ComponentProps<typeof FloatingAgents>["agents"]; pill: Omit<ComponentProps<typeof FloatingPill>, "name"> }> = [
  { agents: [{ id: "a", name: "Mails", icon: <Pencil /> }], pill: { state: { kind: "idle", message: "Je vous écoute" } } },
  { agents: [{ id: "a", name: "Mails", icon: <Pencil />, isWorking: true }], pill: { state: { kind: "idle", message: "Je vous écoute" } } },
  { agents: [{ id: "a", name: "Mails", logo: LOGO }], pill: { state: { kind: "listening" }, isWorking: true } },
  { agents: [{ id: "a", name: "Mails", logo: LOGO, isWorking: true }, ...others], pill: { state: { kind: "speaking", message: "Marc est en congé jusqu'au 4 janvier." } } },
  { agents: [{ id: "a", name: "Mails", icon: <Pencil />, isFailed: true }, ...others], pill: { state: { kind: "idle", message: "Je vous écoute" }, muted: "Je me tais : un appel est en cours" } },
  { agents: others, pill: { state: { kind: "idle", message: "Je vous écoute" }, background: meeting, onFace: () => undefined, isFaceSelected: true } },
];

/** Le premier agent commence au bord gauche de l'avatar de l'assistant, quel que soit l'état ; l'anneau ne compte pas (D-725). */
export const AgentsAlignesSurLAvatar: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-4">
      {docks.map(({ agents, pill }, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: liste fixe, sans identité propre.
        <FloatingDock key={i}>
          <FloatingAgents agents={agents} />
          <FloatingPill {...pill} name="Alfred" />
        </FloatingDock>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const agents = c.getAllByRole("region", { name: "Agents" });
    const bars = c.getAllByRole("region", { name: "Alfred" });
    await expect(agents).toHaveLength(docks.length);
    // Après l'entrée animée des barres. La bulle de la voix coupée est fermée : elle ne sépare pas la rangée de la barre.
    await waitFor(() => expect(bars.every((bar, i) => Math.abs(bar.getBoundingClientRect().top - agents[i]!.getBoundingClientRect().bottom - 6) < 0.1)).toBe(true));
    for (const [i, row] of agents.entries()) await expectSameFace(row, bars[i]!);
  },
};

/** Le même départ quand la fenêtre grandit vers le bas (D-725). */
export const AgentsAlignesVersLeBas: Story = {
  render: () => (
    <FloatingWindow grows="down">
      <FloatingDock>
        <FloatingAgents agents={others} />
        <FloatingPill name="Alfred" state={{ kind: "listening" }} />
      </FloatingDock>
    </FloatingWindow>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [agents, bar] = ["Agents", "Alfred"].map((name) => c.getByRole("region", { name }));
    // Après l'entrée animée de la barre.
    await waitFor(() => expect(bar!.getBoundingClientRect().bottom).toBeLessThan(agents!.getBoundingClientRect().top));
    await waitFor(() => expect(agents!.getBoundingClientRect().top - bar!.getBoundingClientRect().bottom).toBeCloseTo(6, 1));
    await expectSameFace(agents!, bar!);
  },
};

const many = Array.from({ length: 15 }, (_, i) => ({ id: `a${i}`, name: `Agent ${i + 1}`, icon: <Pencil /> }));

/** Quinze agents : sept par ligne, à la même place quand la barre s'allonge (D-727). */
export const BeaucoupDAgents: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-6 p-4">
      {(["idle", "speaking"] as const).map((kind) => (
        <FloatingDock key={kind}>
          <FloatingAgents agents={many} />
          <FloatingPill name="Alfred" state={kind === "idle" ? { kind, message: "Je vous écoute" } : { kind, message: "Marc est en congé jusqu'au 4 janvier." }} />
        </FloatingDock>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const places = c.getAllByRole("region", { name: "Agents" }).map((row) => {
      const start = row.getBoundingClientRect();
      return [...row.querySelectorAll(".socle-avatar")].map((face) => {
        const at = face.getBoundingClientRect();
        return [Math.round(at.left - start.left), Math.round(at.top - start.top)];
      });
    });
    await expect(places[0]!.filter(([, top]) => top === places[0]![0]![1])).toHaveLength(7);
    await expect(places[1]).toEqual(places[0]);
    const [short, long] = c.getAllByRole("region", { name: "Alfred" }).map((bar) => bar.getBoundingClientRect().width);
    await expect(long!).toBeGreaterThan(short!);
  },
};

const stopIt = { id: "stop", label: "Arrêter", icon: <Square /> };

/** Réunion enregistrée : la barre se prolonge à droite ; l'avatar de l'assistant ouvre ses tâches (D-714). */
export const ActiviteDansLaBarre: Story = {
  args: { onBackgroundAction: fn(), onFace: fn() },
  render: (args) => (
    <FloatingWindow>
      <FloatingPill {...args} name="Alfred" state={{ kind: "idle", message: "Je vous écoute dès que vous parlez" }} background={{ ...meeting, actions: [stopIt] }} />
    </FloatingWindow>
  ),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const side = c.getByRole("group", { name: meeting.label });
    await expect(side).toHaveTextContent(meeting.label);
    // Une seule ligne : la barre s'allonge, elle ne grossit pas.
    await expect(side).toHaveTextContent("12 min");
    await expect(c.getByRole("region", { name: "Alfred" }).getBoundingClientRect().height).toBe(40);
    await userEvent.click(within(side).getByRole("button", { name: "Arrêter" }));
    await expect(args.onBackgroundAction).toHaveBeenCalledWith("stop");
    await userEvent.click(c.getByRole("button", { name: /Alfred/ }));
    await expect(args.onFace).toHaveBeenCalled();
  },
};

/** Pendant la dictée, l'activité garde son signe, sa durée et « Arrêter » ; son libellé laisse la place au texte. */
export const ActivitePendantLaDictee: Story = {
  render: () => (
    <FloatingWindow>
      <FloatingPill name="Alfred" state={{ kind: "listening", transcript: "Note que Martin veut le devis avant vendredi" }} background={{ ...meeting, actions: [stopIt] }} />
    </FloatingWindow>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByText(meeting.label)).toBeNull();
    await expect(c.getByRole("group", { name: meeting.label })).toBeInTheDocument();
  },
};

/** Posée près du bord droit : la réponse s'ouvre vers la gauche, la barre ne bouge pas (D-716). */
export const FenetreAuBord: Story = {
  render: () => <FloatingWindow align="end">{stack}</FloatingWindow>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [answer, bar] = ["Réponse", "Alfred"].map((name) => c.getByRole("region", { name }).getBoundingClientRect());
    await expect(answer!.right).toBe(bar!.right);
    await expect(Math.round(bar!.right)).toBe(document.documentElement.clientWidth - 16);
  },
};

/** Pastille posée en haut de l'écran : l'ordre s'inverse, la barre reste au bord haut (D-713). */
export const FenetreVersLeBas: Story = {
  render: () => <FloatingWindow grows="down">{stack}</FloatingWindow>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(Math.round(c.getByRole("region", { name: "Alfred" }).getBoundingClientRect().top)).toBe(16));
    const [answer, agents, bar] = ["Réponse", "Agents", "Alfred"].map((name) => c.getByRole("region", { name }).getBoundingClientRect());
    await expect(bar!.bottom).toBeLessThan(agents!.top);
    await expect(agents!.bottom).toBeLessThan(answer!.top);
  },
};
