import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChevronLeft, Clock, Copy, ExternalArrow, Eye, FileText, Folder, MessageCircle, Pencil, Square, Wrench } from "../../icons";
import type { SoundMeter } from "../../lib/soundMeter";
import { Companion, type CompanionAgent, type CompanionPlace, type CompanionState, agentSpots } from "./Companion";
import type { CompanionSheet } from "./sheets";
import type { CompanionCard, CompanionStack } from "./stack";
import { Tuxedo } from "./Tuxedo";

/** Windows 11 : barre de 48 px en bas, l'icône à 24 px du bord. La scène remplit la fenêtre. */
const windows: CompanionPlace = { layout: "inline", side: "bottom", x: 900, y: 776, bar: 48, room: 420, width: 1100 };
const above: CompanionPlace = { ...windows, layout: "outside" };
const mac: CompanionPlace = { layout: "inline", side: "top", x: 900, y: 16.5, bar: 33, room: 320, width: 1100 };
const below: CompanionPlace = { ...mac, layout: "outside" };

/** Bureau factice : la scène est transparente, posée sur n'importe quoi. Fenêtre de 800 px de haut, large comme la scène. */
function Desk({ place, height = 800, children }: { place: CompanionPlace; height?: number; children: React.ReactNode }) {
  const top = place.side === "top";
  return (
    <div data-desk className="relative overflow-hidden bg-[linear-gradient(135deg,#c9d6dc,#a9c0c8_45%,#e6d5bd)] [transform:translateZ(0)]" style={{ width: place.width, height }}>
      <div className="absolute inset-x-0 bg-surface-side text-fg" style={{ height: place.bar, ...(top ? { top: 0 } : { bottom: 0 }) }}>
        <span className="absolute grid size-4 place-items-center" style={{ left: place.x - 8, top: place.bar / 2 - 8 }}>
          <Tuxedo />
        </span>
      </div>
      {children}
    </div>
  );
}

const letter: CompanionSheet = {
  kind: "send",
  caption: "À Claire Fournier",
  body: "Bonjour Claire,\nC’est d’accord pour le 16 février, et pour la formation en deux groupes.",
  icon: <Pencil size={15} />,
};
const sheets: Record<CompanionSheet["kind"], CompanionSheet> = {
  send: letter,
  change: { kind: "change", caption: "Mobilier, devis du 14 décembre", before: "41 500 €", after: "48 200 €" },
  place: { kind: "place", caption: "Février", days: ["L 15", "M 16", "M 17", "J 18", "V 19"], at: 1, slot: "9 h", busy: [3] },
  file: { kind: "file", title: "Médiathèque" },
  launch: { kind: "launch", caption: "Rapport du lundi", steps: ["Lire", "Calculer", "Écrire"] },
  confirm: { kind: "confirm", caption: "Atelier Vega", title: "Trois teintes de rayonnages" },
};
const ask = (sheet: CompanionSheet, more: Partial<Extract<CompanionState, { kind: "asking" }>> = {}): CompanionState => ({
  kind: "asking",
  id: "q",
  lead: "Claire attend votre accord.",
  question: "J’envoie cette réponse ?",
  sheet,
  answers: [
    { id: "yes", label: "Oui, envoyez", isPrimary: true },
    { id: "later", label: "Plus tard" },
    { id: "other", label: "Autre chose" },
  ],
  ...more,
});
const agents: CompanionAgent[] = [
  { id: "mail", name: "Mails", doing: "cherche le devis de Claire", isWorking: true, hue: "blue", icon: <FileText />, tool: { id: "stop", label: "Arrêter", icon: <Square size={14} /> } },
  { id: "ticket", name: "Tickets", doing: "relit les demandes du chantier", isWorking: true, hue: "violet", icon: <Folder /> },
  { id: "agenda", name: "Agenda", hue: "orange", icon: <Clock /> },
  { id: "builder", name: "Builder", doing: "n’a pas pu finir", isFailed: true, hue: "green", icon: <Wrench /> },
];

const meta: Meta<typeof Companion> = {
  title: "Composants/Companion",
  component: Companion,
  parameters: { layout: "fullscreen" },
  args: { name: "Alfred", place: windows, state: { kind: "rest" }, onDismiss: fn(), onAreas: fn(), onRest: fn(), onFace: fn(), onTool: fn() },
  render: (args) => (
    <Desk place={args.place}>
      <Companion {...args} />
    </Desk>
  ),
};
export default meta;
type Story = StoryObj<typeof Companion>;
const pillOf = (root: HTMLElement) => root.querySelector<HTMLElement>(".socle-cp-pill") as HTMLElement;
/** Boîte dans le repère du bureau : la page de Storybook a sa propre marge. */
const boxOf = (element: Element) => {
  const desk = (element.closest("[data-desk]") as HTMLElement).getBoundingClientRect();
  const box = element.getBoundingClientRect();
  return new DOMRect(box.x - desk.x, box.y - desk.y, box.width, box.height);
};
const settled = async (root: HTMLElement) => {
  await waitFor(() => expect(root.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming().endTime as number))).toHaveLength(0), { timeout: 3000 });
};

/** Au repos : rien sur la scène, et l'app l'apprend. */
export const Repos: Story = {
  play: async ({ canvasElement, args }) => {
    await waitFor(() => expect(args.onRest).toHaveBeenCalled());
    await expect(canvasElement.querySelector(".socle-cp-pill")).toBeNull();
    await expect(args.onAreas).toHaveBeenLastCalledWith([]);
  },
};

/** Il parle : la pastille se déroule à gauche de l'icône, son visage pile sur elle. */
export const Phrase: Story = {
  args: { state: { kind: "saying", text: "Claire attend votre accord", isNew: true } },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const pill = boxOf(pillOf(canvasElement));
    const face = within(canvasElement).getByRole("button", { name: "Alfred" });
    const disc = boxOf(face);
    await expect(pill.height).toBe(36);
    await expect(disc.width).toBe(26);
    await expect(disc.x + 13).toBeCloseTo(900, 0);
    await expect(disc.y + 13).toBeCloseTo(776, 0);
    await expect(pill.right).toBe(918);
    await expect(within(canvasElement).getByRole("status")).toHaveTextContent("Claire attend votre accord");
    await waitFor(() => expect(args.onAreas).toHaveBeenLastCalledWith([expect.objectContaining({ height: 36 })]));
    await userEvent.click(face);
    await expect(args.onFace).toHaveBeenCalledOnce();
  },
};

/** Première phrase : la pastille part de l'icône et se déroule. À la fin, elle rentre, s'efface, puis la scène se vide. */
export const Deroule: Story = {
  render: function Render(args) {
    const [state, setState] = useState<CompanionState>({ kind: "rest" });
    return (
      <>
        <button type="button" onClick={() => setState({ kind: "saying", text: "Claire attend votre accord" })}>Dire</button>
        <button type="button" onClick={() => setState({ kind: "rest" })}>Finir</button>
        <Desk place={args.place}>
          <Companion {...args} state={state} />
        </Desk>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Dire" }));
    const pill = pillOf(canvasElement);
    const moves = pill.getAnimations().map((a) => (a as CSSTransition).transitionProperty);
    await expect(moves).toEqual(expect.arrayContaining(["width", "left", "opacity"]));
    await settled(canvasElement);
    await expect(boxOf(pill).right).toBe(918);
    // Les zones de la souris : la forme d'arrivée, pas chaque image (deux fois au plus : la police peut arriver après).
    const said = (args.onAreas as ReturnType<typeof fn>).mock.calls.filter(([areas]) => areas.length > 0);
    await expect(said.length).toBeLessThanOrEqual(2);
    await expect(said.at(-1)?.[0][0].width).toBe(Math.ceil(boxOf(pill).width));
    await userEvent.click(c.getByRole("button", { name: "Finir" }));
    await expect(pillOf(canvasElement)).toBe(pill);
    await waitFor(() => expect(canvasElement.querySelector(".socle-cp-pill")).toBeNull(), { timeout: 2000 });
    await waitFor(() => expect(args.onRest).toHaveBeenCalled());
  },
};

/** Au-dessus de la barre : 44 px de haut, à 10 px d'elle, centrée sur l'icône, à 12 px au moins du bord. */
export const PhraseAuDessus: Story = {
  args: { place: { ...above, x: 1060 }, state: { kind: "saying", text: "Claire attend votre accord" } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const pill = boxOf(pillOf(canvasElement));
    await expect(pill.height).toBe(44);
    await expect(pill.bottom).toBe(742);
    await expect(pill.right).toBeCloseTo(1088, 0);
    await expect(within(canvasElement).queryByRole("button", { name: "Alfred" })).toBeNull();
  },
};

/** macOS : la barre fait 26 px au plus dans la barre des menus. */
export const PhraseMac: Story = {
  args: { place: mac, state: { kind: "saying", by: "Mails", text: "a trouvé le devis de Claire" } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(boxOf(pillOf(canvasElement)).height).toBe(26);
    await expect(within(canvasElement).getByRole("status")).toHaveTextContent("Mails a trouvé le devis de Claire");
  },
};

/** Une phrase avec du gras, de l'italique et du code (D-904). Le nom accessible n'a aucun signe. */
export const PhraseMarquee: Story = {
  args: {
    place: mac,
    state: {
      kind: "saying",
      by: "Mails",
      text: "Charge à 80 % : lancez npm test, puis attendez.",
      marks: [
        { from: 0, to: 15, kind: "strong" },
        { from: 23, to: 31, kind: "code" },
        { from: 38, to: 46, kind: "em" },
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const line = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>(".socle-cp-line");
      if (!found) throw new Error("Phrase absente");
      return found;
    });
    await expect(line.textContent).toBe(`Mails Charge à 80 % : lancez npm test, puis attendez.`.repeat(2));
    const read = (selector: string) => [...line.querySelectorAll(selector)].map((one) => one.textContent).join("|");
    await expect(read(".socle-cp-strong")).toBe("Mails|Charge|à|80|%|:");
    await expect(read(".socle-cp-mono")).toBe("npm|test");
    await expect(read(".socle-cp-em")).toBe("attendez");
  },
};

/** Vous parlez : des vagues, et vos mots. Un long texte prend des lignes, vers le haut : cinq au plus (D-893). */
export const Ecoute: Story = {
  args: { state: { kind: "listening", text: "Réponds à Claire que le 16 février me va, demande si les formateurs arrivent à 9 h, et préviens Karim pour le camion", level: 0.6 } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const pill = boxOf(pillOf(canvasElement));
    await expect(pill.width).toBe(420);
    await expect(pill.height).toBe(76);
    await expect(pill.bottom).toBe(794);
    await expect(canvasElement.querySelectorAll(".socle-cp-waves path")).toHaveLength(2);
  },
};

const speech = "Réponds à Claire que le 16 février me va, demande si les formateurs arrivent à 9 h, et préviens Karim pour le camion. ".repeat(8);
function Speaking(props: ComponentProps<typeof Companion>) {
  const [text, setText] = useState("");
  return (
    <Desk place={props.place}>
      <Companion {...props} state={{ kind: "listening", text, level: 0.6 }} />
      <button type="button" className="absolute top-0 left-0" onClick={() => setText((known) => `${known}${speech}fin${known.length}`)}>
        Parler
      </button>
    </Desk>
  );
}
/** Une longue dictée : cinq lignes, toujours les dernières ; la molette remonte, un nouveau mot revient à la fin. */
export const DicteeLongue: Story = {
  render: (args) => <Speaking {...args} />,
  play: async ({ canvasElement }) => {
    const talk = () => userEvent.click(within(canvasElement).getByRole("button", { name: "Parler" }));
    await talk();
    const zone = () => canvasElement.querySelector(".socle-cp-heard") as HTMLElement;
    const atEnd = () => zone().scrollHeight - zone().clientHeight - zone().scrollTop;
    await settled(canvasElement);
    await expect(zone().clientHeight).toBe(100);
    await waitFor(() => expect(atEnd()).toBeLessThanOrEqual(1));
    await expect(zone()).toHaveAttribute("data-before");
    await expect(boxOf(pillOf(canvasElement)).height).toBe(116);
    zone().scrollTop = 0;
    await waitFor(() => expect(zone()).not.toHaveAttribute("data-before"));
    await talk();
    await waitFor(() => expect(atEnd()).toBeLessThanOrEqual(1));
    await expect(boxOf(pillOf(canvasElement)).height).toBe(116);
    // Le lecteur d'écran reçoit les mots nouveaux, pas toute la dictée.
    await expect(canvasElement.querySelector('[aria-live="polite"]')?.textContent?.length).toBeLessThan(speech.length + 20);
  },
};
/** La saisie : cinq lignes au plus, le curseur toujours visible. */
export const SaisieLongue: Story = {
  args: { state: { kind: "typing", value: speech, onChange: () => {}, onSubmit: () => {} } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const field = canvasElement.querySelector("textarea") as HTMLTextAreaElement;
    await expect(field.clientHeight).toBe(100);
    await expect(field.scrollHeight - field.clientHeight - field.scrollTop).toBeLessThanOrEqual(1);
    await expect(boxOf(pillOf(canvasElement)).height).toBe(116);
  },
};

/** Sans texte : l'attente, à la largeur d'un champ. */
export const EcouteEnAttente: Story = {
  args: { place: below, state: { kind: "listening", text: "", placeholder: "Je vous écoute", tools: [{ id: "send", label: "Envoyer", icon: <Pencil size={14} /> }] } },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    await expect(boxOf(pillOf(canvasElement)).width).toBe(420);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Envoyer" }));
    await expect(args.onTool).toHaveBeenCalledWith("send");
  },
};

const submitted = fn();
function TypingDemo(props: ComponentProps<typeof Companion>) {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <Desk place={props.place}>
      <Companion
        {...props}
        state={
          sent
            ? { kind: "rest" }
            : {
                kind: "typing",
                value,
                onChange: setValue,
                onSubmit: (text) => {
                  submitted(text);
                  setSent(true);
                },
                placeholder: "Dites-moi.",
              }
        }
      />
    </Desk>
  );
}
/** Vous écrivez : le champ grandit ; Entrée envoie et les mots rentrent dans l'icône ; Échap ferme. */
export const Saisie: Story = {
  render: (args) => <TypingDemo {...args} />,
  play: async ({ canvasElement, args }) => {
    submitted.mockClear();
    const field = within(canvasElement).getByRole("textbox", { name: "Votre message" });
    await expect(field).toHaveFocus();
    await settled(canvasElement);
    await expect(boxOf(pillOf(canvasElement)).width).toBe(320);
    await userEvent.keyboard("{Enter}");
    await expect(submitted).not.toHaveBeenCalled();
    await userEvent.type(field, "Trouve le devis de Claire, celui du 14 décembre, avec la livraison et la formation{Shift>}{Enter}{/Shift}Merci");
    await settled(canvasElement);
    await expect(boxOf(pillOf(canvasElement)).height).toBeGreaterThanOrEqual(76);
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalledOnce();
    await userEvent.keyboard("{Enter}");
    await expect(submitted).toHaveBeenCalledWith(expect.stringMatching(/^Trouve le devis[\s\S]*Merci$/));
    await waitFor(() => expect(args.onRest).toHaveBeenCalled());
  },
};

/** Il demande : l'objet dépasse de la bulle, les réponses sont dessous. */
export const Demande: Story = {
  args: { state: ask(letter, { onOpenSheet: fn(), onAnswer: fn() }) },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    const state = args.state as Extract<CompanionState, { kind: "asking" }>;
    const dialog = c.getByRole("alertdialog", { name: "Claire attend votre accord. J’envoie cette réponse ?" });
    const box = boxOf(dialog);
    await expect(box.width).toBe(344);
    await expect(box.bottom).toBe(742);
    // L'objet passe sous la bulle : 18 px cachés.
    const object = dialog.querySelector<HTMLElement>(".socle-cp-object") as HTMLElement;
    const bubble = dialog.querySelector<HTMLElement>(".socle-cp-bubble") as HTMLElement;
    await expect(object.offsetTop + object.offsetHeight - bubble.offsetTop).toBe(18);
    // Un clic sur l'objet ou sur la bulle n'ouvre rien : seule l'icône le fait (D-873).
    await userEvent.click(object);
    await userEvent.click(bubble);
    await expect(state.onOpenSheet).not.toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir au centre de l'écran" }));
    await expect(state.onOpenSheet).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Oui, envoyez" }));
    await expect(state.onAnswer).toHaveBeenCalledWith("yes");
    await waitFor(() => expect((args.onAreas as ReturnType<typeof fn>).mock.lastCall?.[0]).toHaveLength(3));
  },
};

/** macOS : la demande descend sous la barre des menus. */
export const DemandeMac: Story = {
  args: { place: mac, state: ask(sheets.change, { lead: "Le devis de Claire a changé.", question: "Je corrige la note ?" }) },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(boxOf(within(canvasElement).getByRole("alertdialog")).top).toBe(47);
    await expect(within(canvasElement).getByRole("img", { name: "48 200 €" })).toBeInTheDocument();
  },
};

/** Éléments à prendre : une ligne chacun, sous la bulle. */
export const Elements: Story = {
  args: {
    state: {
      kind: "asking",
      id: "items",
      question: "Lequel je traite d’abord ?",
      items: [
        { id: "a", number: 1, title: "Devis de Claire", detail: "Reçu ce matin", status: "En retard" },
        { id: "b", number: 2, title: "Planning de Karim" },
      ],
      onItem: fn(),
      answers: [{ id: "later", label: "Plus tard" }],
    },
  },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    await userEvent.click(within(canvasElement).getByRole("button", { name: /Devis de Claire/ }));
    await expect((args.state as Extract<CompanionState, { kind: "asking" }>).onItem).toHaveBeenCalledWith("a");
  },
};

/** Longue réponse : la bulle s'élargit, son contenu défile et se lit au clavier. */
export const LongueReponse: Story = {
  args: {
    state: {
      kind: "asking",
      id: "long",
      lead: "Mails a répondu",
      content: Array.from({ length: 30 }, (_, i) => <p key={i}>Point {i + 1} : la livraison du 16 février est confirmée.</p>),
      onClose: fn(),
      answers: [{ id: "open", label: "Ouvrir" }],
    },
  },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    await expect(boxOf(within(canvasElement).getByRole("alertdialog")).width).toBe(420);
    const content = canvasElement.querySelector(".socle-cp-content") as HTMLElement;
    await expect(content.clientHeight).toBe(320);
    await expect(content.scrollHeight).toBeGreaterThan(320);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Fermer" }));
    await expect((args.state as Extract<CompanionState, { kind: "asking" }>).onClose).toHaveBeenCalledOnce();
  },
};

/** Une phrase, puis son contenu : 8 px entre les deux, avec ou sans `lead`. */
export const PhraseEtContenu: Story = {
  args: { state: { kind: "asking", id: "fini", question: "Le travail est fini", content: <p>Le tableau est à jour.</p> } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(getComputedStyle(canvasElement.querySelector(".socle-cp-content") as HTMLElement).marginTop).toBe("8px");
  },
};

/** « Annuler · 5 s » dans la pastille : elle s'en va avec le délai. */
export const Annuler: Story = {
  args: { state: { kind: "saying", text: "C’est parti", undo: { onUndo: fn(), expiresAt: 0 } } },
  render: (args) => {
    const state = args.state as Extract<CompanionState, { kind: "saying" }>;
    return <UndoDemo {...args} onUndo={state.undo?.onUndo ?? (() => {})} />;
  },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(await within(canvasElement).findByRole("button", { name: "Annuler" }));
    await expect((args.state as Extract<CompanionState, { kind: "saying" }>).undo?.onUndo).toHaveBeenCalledOnce();
  },
};
function UndoDemo({ onUndo, ...props }: ComponentProps<typeof Companion> & { onUndo: () => void }) {
  const [state] = useState<CompanionState>(() => ({ kind: "saying", text: "C’est parti", undo: { onUndo, expiresAt: Date.now() + 5000 } }));
  return (
    <Desk place={props.place}>
      <Companion {...props} state={state} />
    </Desk>
  );
}

function GestureDemo({ sheet, ...props }: ComponentProps<typeof Companion> & { sheet: CompanionSheet }) {
  const [state, setState] = useState<CompanionState>(() => ask(sheet, { onOpenSheet: () => {} }));
  const answered = state.kind === "asking" ? { ...state, onAnswer: () => setState({ kind: "saying", text: "C’est fait", isNew: true, gesture: { id: "q", sheet } }) } : state;
  return (
    <Desk place={props.place}>
      <Companion {...props} state={answered} />
    </Desk>
  );
}
const gestureStory = (kind: CompanionSheet["kind"]): Story => ({
  render: (args) => <GestureDemo {...args} sheet={sheets[kind]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await settled(canvasElement);
    const object = canvasElement.querySelector(".socle-cp-object") as HTMLElement;
    const yes = performance.now();
    await userEvent.click(c.getByRole("button", { name: "Oui, envoyez" }));
    // Le geste joue sur le même objet : rien n'est redessiné, donc rien ne rejoue son entrée.
    await expect(canvasElement.querySelector(".socle-cp-object")).toBe(object);
    await expect(object.getAnimations({ subtree: true }).length).toBeGreaterThan(0);
    await expect(canvasElement.querySelector(".socle-cp-ask")).toHaveAttribute("data-leaving");
    // La phrase vient après, environ une seconde après le oui.
    await waitFor(() => expect(c.getByRole("status")).toHaveTextContent("C’est fait"), { timeout: 2500 });
    await expect(performance.now() - yes).toBeGreaterThan(900);
    await expect(canvasElement.querySelector(".socle-cp-ask")).toBeNull();
  },
});
/** La lettre s'envole. */
export const GesteEnvoyer: Story = gestureStory("send");
/** La nouvelle valeur part vers le document. */
export const GesteChanger: Story = gestureStory("change");
/** L'étiquette tombe dans sa case. */
export const GestePoser: Story = gestureStory("place");
/** Les feuilles entrent dans le dossier. */
export const GesteRanger: Story = gestureStory("file");
/** Les étapes s'allument. */
export const GesteLancer: Story = gestureStory("launch");
/** La case se coche. */
export const GesteValider: Story = gestureStory("confirm");

/** Confirmé plus tard, ou à la voix : l'objet revient seul, puis joue son geste. */
export const GesteSansDemande: Story = {
  args: { state: { kind: "saying", text: "C’est parti", gesture: { id: "late", sheet: letter } } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".socle-cp-paper")).not.toBeNull();
    await expect(within(canvasElement).queryByRole("alertdialog")).toBeNull();
    await waitFor(() => expect(within(canvasElement).getByRole("status")).toHaveTextContent("C’est parti"), { timeout: 2500 });
  },
};

/** La souris, avec sa place à l'écran : la première position ne sert que de repère (D-865). */
/** Une seule souris par essai : quitter un élément s'annonce, comme à l'écran. */
const mouse = () => {
  const user = userEvent.setup();
  return (target: Element, x: number) => user.pointer({ target, coords: { clientX: x, clientY: 0, screenX: x, screenY: 0 } });
};
const captionOf = (root: HTMLElement) => root.querySelector(".socle-cp-caption");

/** Les agents, en ligne dans la barre : rien n'est choisi, l'étiquette suit la souris. */
export const Agents: Story = {
  args: { state: { kind: "agents", agents, onAgent: fn(), onAgentTool: fn() }, isWorking: true },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    const state = args.state as Extract<CompanionState, { kind: "agents" }>;
    const discs = ["Mails, au travail", "Tickets, au travail", "Agenda", "Builder, en échec"].map((name) => c.getByRole("button", { name }));
    const centres = discs.map((disc) => boxOf(disc)).map((r) => [r.x + r.width / 2, r.y + r.height / 2]);
    await expect(centres).toEqual([[744, 776], [783, 776], [822, 776], [861, 776]]);
    const pill = boxOf(pillOf(canvasElement));
    await expect(pill.right).toBe(918);
    // Le contour épouse le premier agent : 5 px à gauche, en haut et en bas, comme autour du visage.
    const first = boxOf(discs[0] as HTMLElement);
    await expect([first.left - pill.left, first.top - pill.top, pill.bottom - first.bottom]).toEqual([5, 5, 5]);
    await expect(captionOf(canvasElement)).toBeNull();
    const moveTo = mouse();
    await moveTo(discs[0] as HTMLElement, 1);
    await moveTo(discs[0] as HTMLElement, 2);
    await userEvent.click(await c.findByRole("button", { name: "Arrêter" }));
    await expect(state.onAgentTool).toHaveBeenCalledWith("mail", "stop");
    await userEvent.click(discs[1] as HTMLElement);
    await expect(state.onAgent).toHaveBeenCalledWith("ticket");
  },
};

/** Ouverte sous une souris immobile, au clavier, puis quittée : une étiquette ne vient jamais seule et ne reste pas (D-865). */
export const AgentsSansChoix: Story = {
  args: { state: { kind: "agents", agents, onAgent: fn() }, onAreas: fn() },
  render: function Render(args) {
    const [isOpen, setOpen] = useState(true);
    const [isAway, setAway] = useState(false);
    return (
      <>
        <Desk place={args.place}>
          <Companion {...args} state={isOpen ? args.state : { kind: "rest" }} isPointerAway={isAway} />
        </Desk>
        <button type="button" onClick={() => setOpen(!isOpen)}>Ouvrir ou fermer</button>
        <button type="button" onMouseEnter={() => setAway(true)} onMouseLeave={() => setAway(false)}>Hors de la fenêtre</button>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    const agenda = c.getByRole("button", { name: "Agenda" });
    const later = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const moveTo = mouse();
    // La souris était déjà là : le navigateur annonce un survol, sans déplacement.
    await moveTo(agenda, 822);
    await moveTo(agenda, 822);
    await expect(captionOf(canvasElement)).toBeNull();
    // Elle bouge : le nom, seul, et sa zone.
    await moveTo(agenda, 823);
    await waitFor(() => expect(captionOf(canvasElement)?.textContent).toBe("Agenda"));
    const areas = () => (args.onAreas as ReturnType<typeof fn>).mock.lastCall?.[0].length;
    await expect(areas()).toBe(6);
    // Un vide de moins de 0,2 s ne la coupe pas ; un départ, si.
    await moveTo(canvasElement, 824);
    await later(60);
    await moveTo(c.getByRole("button", { name: "Builder, en échec" }), 825);
    await later(260);
    await expect(captionOf(canvasElement)?.textContent).toBe("Builder n’a pas pu finir");
    await moveTo(canvasElement, 826);
    await waitFor(() => expect(captionOf(canvasElement)).toBeNull());
    await expect(areas()).toBe(5);
    // La fenêtre laisse passer les clics : la page n'apprend le départ que par l'app.
    await moveTo(agenda, 827);
    await expect(captionOf(canvasElement)).not.toBeNull();
    c.getByText("Hors de la fenêtre").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    await waitFor(() => expect(captionOf(canvasElement)).toBeNull());
    // Fermée sous la souris, puis rouverte : rien ne reste.
    await moveTo(canvasElement, 828);
    await moveTo(agenda, 829);
    await expect(captionOf(canvasElement)).not.toBeNull();
    const toggle = c.getByText("Ouvrir ou fermer");
    toggle.click();
    await waitFor(() => expect(captionOf(canvasElement)).toBeNull());
    toggle.click();
    await c.findByRole("button", { name: "Agenda" });
    await expect(captionOf(canvasElement)).toBeNull();
    // Au clavier.
    const first = c.getByRole("button", { name: "Mails, au travail" });
    for (let i = 0; i < 9 && document.activeElement !== first; i++) await userEvent.tab();
    await expect(captionOf(canvasElement)?.textContent).toBe("Mails cherche le devis de Claire");
    await userEvent.tab();
    await expect(captionOf(canvasElement)?.textContent).toBe("Tickets relit les demandes du chantier");
    (document.activeElement as HTMLElement).blur();
    await waitFor(() => expect(captionOf(canvasElement)).toBeNull());
  },
};

/** En arc, au choix de l'utilisateur : quatre agents autour de l'icône. */
export const AgentsEnArc: Story = {
  args: { place: above, agentsLayout: "arc", state: { kind: "agents", agents } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(canvasElement.querySelectorAll(".socle-cp-agent[data-free]")).toHaveLength(4);
    // Posé sur le bureau : un disque neutre de la taille de l'avatar, le dessin à 75 % (D-880).
    const disc = canvasElement.querySelector(".socle-cp-agent[data-free]") as HTMLElement;
    await expect(getComputedStyle(disc).borderRadius).toBe("50%");
    await expect(getComputedStyle(disc).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect((disc.querySelector("svg") as SVGElement).getBoundingClientRect().width / disc.getBoundingClientRect().width).toBeCloseTo(0.75, 1);
    await expect(canvasElement.querySelector(".socle-cp-pill")).not.toBeVisible();
  },
};
/** Beaucoup d'agents en arcs : tous visibles, aucun ne se touche, aucun ne sort. */
export const BeaucoupDAgentsEnArc: Story = {
  args: { agentsLayout: "arc", state: { kind: "agents", agents: Array.from({ length: 17 }, (_, i): CompanionAgent => ({ ...(agents[i % 4] as CompanionAgent), id: `a${i}`, name: `Agent ${i + 1}` })) } },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    await expect(canvasElement.querySelectorAll(".socle-cp-agent")).toHaveLength(17);
    const { isInline, spots, d } = agentSpots(args.place, 17, "arc");
    await expect(isInline).toBe(false);
    for (const [i, a] of spots.entries()) {
      await expect(a.x + d / 2).toBeLessThan(args.place.width);
      for (const b of spots.slice(i + 1)) await expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(d + 8);
    }
  },
};

/** Le visage de l'assistant, et sa version barrée : il se tait. */
export const Visage: Story = {
  render: () => (
    <div className="flex items-end gap-6 bg-surface p-8 text-fg">
      {[16, 24, 48, 96].map((size) => (
        <Tuxedo key={size} size={size} label={`Assistant, ${size} px`} />
      ))}
      <Tuxedo size={48} isBarred label="Assistant muet" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("img")).toHaveLength(5);
  },
};

/* ---------- Un enregistrement en cours (D-861) ---------- */

function meterOf(elapsedMs: number) {
  const listeners = new Set<() => void>();
  let now = elapsedMs;
  let reads = 0;
  const meter: SoundMeter & { tick: (ms: number) => void } = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read: () => ({ elapsedMs: now, levels: Array.from({ length: 64 }, (_, i) => 0.15 + 0.75 * Math.abs(Math.sin((i + reads++ / 640) * 0.55) * Math.sin(i * 0.23 + 1))) }),
    tick: (ms) => {
      now += ms;
      for (const listener of listeners) listener();
    },
  };
  return meter;
}
const recordingOf = (meter: SoundMeter, phase: "opening" | "on" | "muted" = "on") => ({ phase, meter, label: "Réunion : Chantier de la médiathèque", onStop: fn() });
const signOf = (root: HTMLElement) => root.querySelector<HTMLElement>(".socle-cp-sign") as HTMLElement;

/** Au repos : arrêter, la durée, une petite onde, le visage pile sur l'icône. La fenêtre reste ouverte. */
export const Enregistrement: Story = {
  args: { recording: recordingOf(meterOf(733_000)) },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const sign = signOf(canvasElement);
    await settled(canvasElement);
    await expect(boxOf(sign).height).toBe(36);
    await expect(boxOf(sign).right).toBeCloseTo(918, 1);
    await expect(boxOf(canvas.getByRole("button", { name: "Alfred" })).x + 13).toBeCloseTo(900, 0);
    await expect(sign).toHaveTextContent("12:13");
    // Le son avance : la durée change une fois par seconde, l'onde cinq fois au plus, et rien ne tourne en boucle.
    const path = sign.querySelector("path") as SVGPathElement;
    let drawn = 0;
    const watcher = new MutationObserver((all) => (drawn += all.length));
    watcher.observe(path, { attributes: true });
    const meter = args.recording?.meter as ReturnType<typeof meterOf>;
    for (let i = 0; i < 10; i++) {
      meter.tick(100);
      await new Promise((done) => setTimeout(done, 100));
    }
    watcher.disconnect();
    await expect(drawn).toBeGreaterThan(2);
    await expect(drawn).toBeLessThanOrEqual(6);
    await expect(sign).toHaveTextContent("12:14");
    await expect(canvasElement.getAnimations({ subtree: true })).toHaveLength(0);
    await new Promise((done) => setTimeout(done, 700));
    await expect(args.onRest).not.toHaveBeenCalled();
    await expect(args.onAreas).toHaveBeenLastCalledWith([expect.objectContaining({ y: 758, height: 36 })]);
    await userEvent.click(canvas.getByRole("button", { name: "Arrêter : Réunion : Chantier de la médiathèque" }));
    await expect(args.recording?.onStop).toHaveBeenCalled();
  },
};
export const EnregistrementMac: Story = { args: { place: mac, recording: recordingOf(meterOf(733_000)) }, play: async ({ canvasElement }) => void (await expect(boxOf(signOf(canvasElement)).height).toBe(26)) };
/** Plus d'une heure, et peu de place dans la barre : l'onde s'efface, pas la durée. */
export const EnregistrementSansPlace: Story = {
  args: { place: { ...windows, room: 140 }, recording: recordingOf(meterOf(3_743_000)) },
  play: async ({ canvasElement }) => {
    await expect(signOf(canvasElement)).toHaveTextContent("1:02:23");
    await expect(signOf(canvasElement).querySelector("[data-sound-wave]")).toBeNull();
  },
};
export const EnregistrementMicroCoupe: Story = { args: { recording: recordingOf(meterOf(733_000), "muted") }, play: async ({ canvasElement }) => void (await expect(within(canvasElement).getByRole("img", { name: "Micro sans son" })).toBeVisible()) };

/** Il parle : la pastille recouvre le signe, puis il revient à sa place. */
export const EnregistrementEtPhrase: Story = {
  args: { recording: recordingOf(meterOf(733_000)) },
  render: function Render(args) {
    const [state, setState] = useState<CompanionState>({ kind: "saying", text: "Je garde sa voix" });
    return (
      <Desk place={args.place}>
        <Companion {...args} state={state} />
        <button type="button" data-end="" onClick={() => setState({ kind: "rest" })}>
          Fin
        </button>
      </Desk>
    );
  },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    await expect(signOf(canvasElement)).not.toBeVisible();
    await expect(args.onAreas).toHaveBeenLastCalledWith([expect.anything()]);
    (canvasElement.querySelector("[data-end]") as HTMLElement).click();
    await waitFor(() => expect(signOf(canvasElement)).toBeVisible());
    await waitFor(() => expect(canvasElement.querySelector(".socle-cp-pill")).toBeNull());
    await expect(args.onRest).not.toHaveBeenCalled();
  },
};
/** Il demande : la bulle est au-dessus, le signe reste dans la barre. */
export const EnregistrementEtQuestion: Story = {
  args: { recording: recordingOf(meterOf(733_000)), state: { kind: "asking", id: "who", lead: "Claire l’appelle Paul à 12:03", question: "Qui est Locuteur 2 ?", answers: [{ id: "paul", label: "C’est Paul", isPrimary: true }, { id: "listen", label: "Réécouter" }] } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(signOf(canvasElement)).toBeVisible();
    await expect(boxOf(within(canvasElement).getByRole("alertdialog")).bottom).toBeLessThan(boxOf(signOf(canvasElement)).y);
  },
};
/** Hors de la barre : le signe reste sur l'icône, le reste se pose au-dessus de lui. */
export const EnregistrementHorsBarre: Story = {
  args: { place: above, recording: recordingOf(meterOf(733_000)), state: { kind: "saying", text: "Je garde sa voix" } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const sign = boxOf(signOf(canvasElement));
    await expect(signOf(canvasElement)).toBeVisible();
    await expect(sign.x + sign.width / 2).toBeCloseTo(900, 0);
    await expect(boxOf(pillOf(canvasElement)).bottom).toBeLessThanOrEqual(sign.y - 8);
  },
};
export const EnregistrementHorsBarreAgents: Story = {
  args: { place: { ...above, room: 0 }, recording: recordingOf(meterOf(733_000)), state: { kind: "agents", agents } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const sign = boxOf(signOf(canvasElement));
    for (const agent of canvasElement.querySelectorAll(".socle-cp-agent")) await expect(boxOf(agent).bottom).toBeLessThan(sign.y);
  },
};
export const EnregistrementHorsBarreMac: Story = {
  args: { place: below, recording: recordingOf(meterOf(733_000)), state: { kind: "asking", id: "q", question: "Qui est Locuteur 2 ?", answers: [{ id: "paul", label: "C’est Paul", isPrimary: true }] } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(boxOf(within(canvasElement).getByRole("alertdialog")).y).toBeGreaterThan(boxOf(signOf(canvasElement)).bottom);
  },
};

/* ---------- Chez lui dans la barre des tâches (D-872) ---------- */
const home: CompanionPlace = { ...windows, home: { step: 39 } };
const team = { agents, onAgent: fn(), onAgentTool: fn() };
const homeOf = (root: HTMLElement) => root.querySelector(".socle-cp-home") as HTMLElement;
const teamOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(".socle-cp-agent")];
const centresOf = (root: HTMLElement) => teamOf(root).map((node) => { const r = boxOf(node); return [r.x + r.width / 2, r.y + r.height / 2]; });

/** Au repos, son visage et son équipe restent dans la barre. Rien n'est choisi, la fenêtre ne se cache pas. */
export const ChezLui: Story = {
  args: { place: home, team, count: 12, onFaceMenu: fn() },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    await expect(centresOf(canvasElement)).toEqual([[744, 776], [783, 776], [822, 776], [861, 776]]);
    const face = c.getByRole("button", { name: "Alfred, 12 à voir" });
    await expect([boxOf(face).x, boxOf(face).width]).toEqual([887, 26]);
    await expect(canvasElement.querySelector(".socle-cp-count")).toHaveTextContent("9+");
    await expect(captionOf(canvasElement)).toBeNull();
    await expect(canvasElement.querySelector(".socle-cp-pill")).toBeNull();
    await waitFor(() => expect((args.onAreas as ReturnType<typeof fn>).mock.lastCall?.[0]).toHaveLength(5));
    await userEvent.click(face);
    await expect(args.onFace).toHaveBeenCalledOnce();
    await userEvent.pointer({ target: face, keys: "[MouseRight]" });
    await expect(args.onFaceMenu).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Agenda" }));
    await expect(team.onAgent).toHaveBeenCalledWith("agenda");
    await new Promise((done) => window.setTimeout(done, 800));
    await expect(args.onRest).not.toHaveBeenCalled();
  },
};

/** Il parle : son équipe rentre, la pastille se déroule de son visage, qui ne bouge pas. Puis l'équipe revient. */
export const ChezLuiIlParle: Story = {
  args: { place: home, team },
  render: function Render(args) {
    const [state, setState] = useState<CompanionState>({ kind: "saying", text: "Claire attend votre accord" });
    return (
      <>
        <Desk place={args.place}>
          <Companion {...args} state={state} />
        </Desk>
        <button type="button" onClick={() => setState({ kind: "rest" })}>Finir</button>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    await expect(boxOf(pillOf(canvasElement)).right).toBe(918);
    await expect(boxOf(homeOf(canvasElement)).x).toBe(887);
    await expect(c.getAllByRole("button", { name: "Alfred" })).toHaveLength(1);
    for (const agent of teamOf(canvasElement)) await expect(agent).not.toBeVisible();
    await waitFor(() => expect((args.onAreas as ReturnType<typeof fn>).mock.lastCall?.[0]).toHaveLength(1));
    await userEvent.click(c.getByRole("button", { name: "Finir" }));
    await waitFor(() => expect(canvasElement.querySelector(".socle-cp-pill")).toBeNull(), { timeout: 2000 });
    await settled(canvasElement);
    for (const agent of teamOf(canvasElement)) await expect(agent).toBeVisible();
    await expect(args.onRest).not.toHaveBeenCalled();
  },
};

/** Peu de place : l'équipe se serre, tous restent visibles. Le texte sort au-dessus, l'équipe ne rentre pas. */
export const ChezLuiSerre: Story = {
  args: { place: { ...home, layout: "outside", room: 160, home: { step: 34 } }, team, state: { kind: "saying", text: "Claire attend votre accord" } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(centresOf(canvasElement).map(([x]) => x)).toEqual([764, 798, 832, 866]);
    for (const agent of teamOf(canvasElement)) await expect(agent).toBeVisible();
    await expect(boxOf(pillOf(canvasElement)).bottom).toBeLessThan(752);
  },
};

/** La ligne des agents ouverte : le même rang, au même endroit, dans la pastille. */
export const ChezLuiLigneOuverte: Story = {
  args: { place: { ...home, home: { step: 34 } }, team, state: { kind: "agents", agents } },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const pill = boxOf(pillOf(canvasElement));
    const [first] = teamOf(canvasElement);
    await expect([boxOf(first as HTMLElement).x - pill.x, pill.right]).toEqual([5, 918]);
  },
};

/** Une réunion s'enregistre : le signe se pose à gauche de l'équipe, qui reste visible. Sans place, il sort de la barre. */
export const ChezLuiEnregistrement: Story = {
  args: { place: home, team, recording: recordingOf(meterOf(733_000)) },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const sign = boxOf(signOf(canvasElement));
    await expect(sign.right).toBeLessThanOrEqual(boxOf(teamOf(canvasElement)[0] as HTMLElement).x - 8);
    await expect(sign.height).toBe(36);
    for (const agent of teamOf(canvasElement)) await expect(agent).toBeVisible();
  },
};
export const ChezLuiEnregistrementSansPlace: Story = {
  args: { place: { ...home, room: 200 }, team, recording: recordingOf(meterOf(733_000)) },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(boxOf(signOf(canvasElement)).bottom).toBeLessThan(752);
    await expect(boxOf(homeOf(canvasElement)).y).toBe(763);
  },
};

/* ---------- La pile (D-878) ---------- */
const files = [
  { id: "open", label: "Ouvrir dans Excel", icon: <ExternalArrow /> },
  { id: "reveal", label: "Montrer dans le dossier", icon: <Folder /> },
  { id: "copy", label: "Copier le fichier", icon: <Copy />, shortcut: "c" },
];
const cards: CompanionCard[] = [
  { id: "deploy", by: "Builder", action: "Met en ligne la page Devis", time: "2 min", hue: "green", icon: <Wrench />, title: "Publier la page Devis ?", code: "git push origin main", canOpen: true, answers: [{ id: "allow", label: "Autoriser", hint: "Laisse Builder mettre la page en ligne", isPrimary: true, done: "Publiée" }, { id: "deny", label: "Refuser", hint: "Arrête la mise en ligne", done: "Refusé" }] },
  { id: "slot", by: "Agenda", action: "Prépare demain", time: "9 min", hue: "orange", icon: <Clock />, title: "Quel créneau pour le point avec Paul ?", text: "Il demande 45 minutes demain. Ces trois places sont libres.", answers: ["10 h 30", "14 h", "16 h 30"].map((label) => ({ id: label, label, isChoice: true, done: `Réservé à ${label}` })) },
  { id: "bills", by: "Portail", action: "Télécharge les factures", time: "12 min", hue: "violet", icon: <Folder />, isFailed: true, title: "Deux factures sur sept", text: "Le portail ne répond plus.", answers: [{ id: "retry", label: "Réessayer", isPrimary: true }], tools: [{ id: "copy", label: "Copier l’erreur", icon: <Copy />, shortcut: "c" }] },
  { id: "answer", by: "Alfred", time: "1 min", icon: <Tuxedo />, title: "Atelier Vega a tout payé", isWhole: true, text: "Oui. Le solde de 48 200 € est arrivé ce matin à 8 h 12. L’acompte de 12 000 € datait du 4 décembre.\n\nIl reste une seule facture ouverte chez eux, la 2026-204, de 640 €. Elle n’est due que le 15 janvier : rien à relancer pour l’instant.", answers: [{ id: "reply", label: "Répondre…", hasField: true, done: "Envoyé" }], field: { label: "Répondre à Alfred" }, tools: [{ id: "copy", label: "Copier la réponse", icon: <Copy /> }] },
  { id: "mails", by: "Courrier", action: "Relève tes mails", time: "4 min", hue: "blue", icon: <FileText />, title: "3 mails à lire", items: [{ id: "1", title: "Claire Fournier", detail: "Le devis me va, on signe lundi ?" }, { id: "2", title: "Paul Morel", detail: "Livraison avancée au 12 janvier" }, { id: "3", title: "Léa Roussel", detail: "Accès au portail" }], answers: [{ id: "see", label: "Lire ici", isPrimary: true }] },
  { id: "sheet", by: "Veille", action: "Relevé des prix", time: "20 min", hue: "teal", icon: <Folder />, title: "Le relevé est prêt", files: [{ id: "f", name: "Prix du chêne.xlsx", detail: "Excel · 38 Ko", kind: "sheet", tools: files.slice(1) }], answers: [{ id: "open", label: "Ouvrir dans Excel", isPrimary: true }] },
  { id: "docs", by: "Portail", action: "Télécharge les factures", time: "31 min", hue: "violet", icon: <Folder />, title: "Trois documents", files: ["Facture 201.pdf", "Plan du hall.png", "Visite du chantier.mp4"].map((name, i) => ({ id: name, name, detail: "240 Ko", kind: (["pdf", "image", "video"] as const)[i] ?? "other", tools: files })) },
];
const planCard: CompanionCard = {
  id: "agent:mail", by: "Mails", action: "Relève tes mails", time: "2 min", hue: "blue", icon: <FileText />,
  steps: [{ id: "a", title: "Lire les mails de la nuit", state: "done" }, { id: "b", title: "Trier ce qui te concerne", state: "current", detail: "9 mails sur 12" }, { id: "c", title: "Préparer les réponses", state: "next" }],
  answers: [{ id: "talk", label: "Lui parler…", hasField: true }], field: { label: "Parler à Mails" },
  tools: [{ id: "stop", label: "Arrêter", icon: <Square /> }, { id: "open", label: "Ouvrir la conversation", icon: <MessageCircle /> }],
};
const calls = { onAnswer: fn(), onReply: fn(), onTool: fn(), onClose: fn(), onCloseAll: fn(), onField: fn(), onOpen: fn(), onSee: fn(), onAgentOpen: fn() };
/** L'app en petit : elle tient les cartes et ce qui est ouvert. */
function PileDemo({ first = cards, crew = agents, isList: listed = false, startsOpen = true, height, ...props }: ComponentProps<typeof Companion> & { height?: number; first?: readonly CompanionCard[]; crew?: readonly CompanionAgent[]; isList?: boolean; startsOpen?: boolean }) {
  const [left, setLeft] = useState(first);
  const [front, setFront] = useState(first[0]?.id);
  const [isList, setList] = useState(listed);
  const [isOpen, setOpen] = useState(startsOpen);
  const [agent, setAgent] = useState<string | null>(null);
  const drop = (id: string) => {
    if (id === planCard.id) return setAgent(null);
    const at = left.findIndex((card) => card.id === id);
    const next = left.filter((card) => card.id !== id);
    setLeft(next);
    if (front === id) setFront((next[at] ?? next[0])?.id);
    if (next.length === 0) setOpen(false);
  };
  const stack: CompanionStack = {
    cards: left, isOpen, isList, hasKeyboard: true, ...(front ? { front } : {}), ...(agent ? { agent: { id: agent, card: planCard } } : {}),
    onFront: setFront,
    onList: (is) => { setAgent(null); setList(is); },
    onClose: (id) => { calls.onClose(id); drop(id); },
    onCloseAll: () => { calls.onCloseAll(); setOpen(false); },
    onAnswer: (card, answer) => { calls.onAnswer(card, answer); drop(card); },
    onReply: (card, answer, text) => { calls.onReply(card, answer, text); if (card !== planCard.id) drop(card); },
    onTool: calls.onTool, onField: calls.onField, onOpen: calls.onOpen, onSee: calls.onSee,
  };
  const row = { agents: crew, onAgent: (id: string) => { setOpen(true); setAgent(agent === id ? null : id); }, onAgentOpen: (id: string) => { calls.onAgentOpen(id); setAgent(null); } };
  const isHome = Boolean(props.place.home);
  return (
    <Desk place={props.place} {...(height ? { height } : {})}>
      <Companion {...props} stack={stack} count={left.length} state={isOpen && !isHome ? { kind: "agents", ...row } : { kind: "rest" }} {...(isHome ? { team: row } : {})} onFace={() => setOpen(!isOpen)} />
    </Desk>
  );
}
const frontOf = (root: HTMLElement) => root.querySelector<HTMLElement>('.socle-cp-card[data-rank="0"]:not([data-leaving])') as HTMLElement;
const pile = (args: Partial<ComponentProps<typeof PileDemo>>): Story => ({ render: (props) => <PileDemo {...props} {...args} /> });

/** Une carte entière, le bord des deux suivantes. Le compte et les agents sont dans la barre. */
export const Pile: Story = {
  ...pile({}),
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    const front = frontOf(canvasElement);
    await expect(front).toHaveAccessibleName("Builder · Met en ligne la page Devis. Publier la page Devis ?");
    await expect([boxOf(front).width, boxOf(front).bottom]).toEqual([380, 742]);
    await expect(boxOf(canvasElement.querySelector('.socle-cp-card[data-rank="2"]') as HTMLElement).y).toBeLessThan(boxOf(front).y - 10);
    await expect(boxOf(pillOf(canvasElement)).bottom).toBeLessThanOrEqual(800);
    // Un clic sur le corps n'ouvre rien.
    await userEvent.click(within(front).getByText("Publier la page Devis ?"));
    await expect(calls.onTool).not.toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Suivante" }));
    await expect(frontOf(canvasElement)).toHaveAccessibleName(/Agenda/);
    await expect(c.getByRole("button", { name: "2 sur 7, Voir la liste" })).toBeVisible();
    // La forme de la carte et de la pastille arrive à l'app : deux zones, et une par agent.
    await waitFor(() => expect((args.onAreas as ReturnType<typeof fn>).mock.lastCall?.[0]).toHaveLength(6));
  },
};
/** Une réponse se dit dans la carte, puis la carte part et la suivante avance. */
export const PileRepondre: Story = {
  ...pile({}),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await userEvent.click(within(frontOf(canvasElement)).getByRole("button", { name: "Autoriser" }));
    await expect(calls.onAnswer).toHaveBeenLastCalledWith("deploy", "allow");
    await expect(within(frontOf(canvasElement)).getByRole("status")).toHaveTextContent("Publiée");
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Agenda/), { timeout: 2000 });
    await waitFor(() => expect(canvasElement.querySelector(".socle-cp-card[data-leaving]")).toBeNull(), { timeout: 2000 });
    await userEvent.click(within(frontOf(canvasElement)).getByRole("button", { name: "Fermer" }));
    await expect(calls.onClose).toHaveBeenLastCalledWith("slot");
    await expect(frontOf(canvasElement)).toHaveAccessibleName(/Portail/);
  },
};
/** Au clavier seul : changer, répondre, un geste, fermer. Entrée n'accorde rien d'office. */
export const PileClavier: Story = {
  ...pile({}),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onAnswer.mockClear();
    await userEvent.keyboard("{Enter}");
    await expect(calls.onAnswer).not.toHaveBeenCalled();
    await userEvent.keyboard("v");
    await expect(calls.onOpen).toHaveBeenLastCalledWith("deploy");
    await userEvent.keyboard("{ArrowRight}2");
    await expect(calls.onAnswer).toHaveBeenLastCalledWith("slot", "14 h");
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Portail/), { timeout: 2000 });
    await userEvent.keyboard("{Delete}");
    await expect(calls.onClose).toHaveBeenLastCalledWith("bills");
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Alfred/), { timeout: 2000 });
    const field = async () => userEvent.click(within(frontOf(canvasElement)).getByRole("button", { name: "Répondre…" }));
    await field();
    await expect(calls.onField).toHaveBeenLastCalledWith("answer");
    await userEvent.keyboard("Merci v1{Enter}");
    await expect(calls.onReply).toHaveBeenLastCalledWith("answer", "reply", "Merci v1");
    await userEvent.keyboard("{Shift>}{Delete}{/Shift}");
    await expect(calls.onCloseAll).toHaveBeenCalled();
  },
};
/** Le compte ouvre la liste ; une ligne se déplie. */
export const PileListe: Story = {
  ...pile({}),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "1 sur 7, Voir la liste" }));
    const rows = c.getAllByRole("article");
    await expect(rows).toHaveLength(7);
    await userEvent.click(within(rows[6] as HTMLElement).getByRole("button", { expanded: false }));
    await expect(within(rows[6] as HTMLElement).getByText("Plan du hall.png")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "7 à voir, Revenir à la pile" }));
    await expect(frontOf(canvasElement)).toBeVisible();
  },
};
/** Avec un `subject` : gris dans la carte, en gras dans la liste, avec la réponse dessous. */
export const PileSujets: Story = {
  ...pile({
    first: [
      { id: "icons", by: "T3 Code", subject: "Icônes des agents", time: "4 min", hue: "violet", icon: <Wrench />, title: "Trois images sont prêtes", answers: [{ id: "see", label: "Lire ici", isPrimary: true }] },
      { id: "gmail", by: "Alfred", subject: "Scripts de Gmail", line: "Oui, la relève lance bien un script.", time: "1 min", icon: <Tuxedo />, content: <p>Oui, la relève lance bien un script.</p> },
    ],
  }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    await expect(within(frontOf(canvasElement)).getByText(/Icônes des agents/)).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "1 sur 2, Voir la liste" }));
    const [first, second] = c.getAllByRole("article") as [HTMLElement, HTMLElement];
    await expect(within(first).getByText("Icônes des agents")).toBeVisible();
    await expect(within(first).queryByText("T3 Code")).toBeNull();
    await expect(first).toHaveAccessibleName("T3 Code · Icônes des agents. Trois images sont prêtes");
    await expect(within(second).getByText("Oui, la relève lance bien un script.")).toBeVisible();
  },
};
const judged: CompanionCard = {
  id: "icons", by: "Builder", subject: "Icônes des agents", time: "2 min", hue: "violet", icon: <Wrench />,
  request: "Vous avez demandé des icônes sans fond, toutes de la même taille.",
  title: "Ces icônes vous vont ?",
  toSee: ["Voici les maquettes : ", { id: "a", label: "A · Encadré" }, ", ", { id: "b", label: "B · Message vocal" }, "."],
  answers: [
    { id: "ok", label: "OK", hint: "Garde ces icônes", isPrimary: true },
    { id: "note", label: "Ajouter une note", hint: "Écrit une note à Builder, sans valider", hasField: true },
  ],
  field: { label: "Votre note", placeholder: "Votre note" },
};
/** Une carte à juger (D-901) : la demande, la question, un lien par maquette, OK, la note. Pas d'icône : rien à agrandir. */
export const PileAJuger: Story = {
  ...pile({ first: [judged] }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onReply.mockClear();
    calls.onOpen.mockClear();
    calls.onSee.mockClear();
    const front = () => within(frontOf(canvasElement));
    // Un clic sur le corps n'ouvre rien ; ni icône, ni « Ouvrir », ni « Tout voir ».
    await userEvent.click(front().getByText("Ces icônes vous vont ?"));
    await expect(calls.onSee).not.toHaveBeenCalled();
    await expect(front().queryByRole("button", { name: /Tout voir|^Ouvrir/ })).toBeNull();
    const link = front().getByRole("button", { name: "B · Message vocal" });
    await expect(getComputedStyle(link).textDecorationLine).toBe("underline");
    await userEvent.click(link);
    await expect(calls.onSee).toHaveBeenLastCalledWith("icons", "b");
    // Au clavier : Entrée sur le lien, V pour le premier.
    front().getByRole("button", { name: "A · Encadré" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(calls.onSee).toHaveBeenLastCalledWith("icons", "a");
    calls.onSee.mockClear();
    await userEvent.keyboard("v");
    await expect(calls.onSee).toHaveBeenCalledWith("icons", "a");
    await expect(calls.onOpen).not.toHaveBeenCalled();
    // Échap ferme le champ et garde le texte.
    await userEvent.click(front().getByRole("button", { name: "Ajouter une note" }));
    await userEvent.type(front().getByRole("textbox", { name: "Votre note" }), "Plus petites{Escape}");
    await expect(front().queryByRole("textbox")).toBeNull();
    await userEvent.click(front().getByRole("button", { name: "Ajouter une note" }));
    await userEvent.type(front().getByRole("textbox", { name: "Votre note" }), "{Enter}");
    await expect(calls.onReply).toHaveBeenCalledOnce();
    await expect(calls.onReply).toHaveBeenCalledWith("icons", "note", "Plus petites");
  },
};
/** Un seul contenu (D-901) : le mot du texte est le lien. */
export const PileUnContenu: Story = {
  ...pile({ first: [{ ...judged, toSee: ["Voici la ", { id: "m", label: "maquette" }, "."] }] }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(frontOf(canvasElement)).toHaveTextContent("Voici la maquette.");
    await userEvent.click(within(frontOf(canvasElement)).getByRole("button", { name: "maquette" }));
    await expect(calls.onSee).toHaveBeenLastCalledWith("icons", "m");
  },
};
/** Des lignes à lire (D-901) : le titre de chacune est un lien, et la suite aussi. Le texte coupé garde son icône. */
export const PileLignesEnLiens: Story = {
  ...pile({ first: [{ id: "mails", by: "Mails", icon: <FileText />, title: "Quatre mails attendent", items: ["Paul Martin", "Léa Roux", "Agence Vega", "Mairie"].map((title, at) => ({ id: `m${at}`, title, detail: "Devis de la toiture", isLink: true })), answers: [{ id: "ok", label: "Vu" }] }] }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const front = within(frontOf(canvasElement));
    await expect(front.queryByRole("button", { name: "Ouvrir au centre de l'écran" })).toBeNull();
    await userEvent.click(front.getByRole("button", { name: "Léa Roux" }));
    await expect(calls.onSee).toHaveBeenLastCalledWith("mails", "m1");
    await userEvent.click(front.getByRole("button", { name: "+ 1 autre" }));
    await expect(calls.onSee).toHaveBeenLastCalledWith("mails", "m3");
  },
};
/** Un envoi raté : la carte reste, le dit, et garde la note. */
export const PileEnvoiRate: Story = {
  ...pile({ first: [{ ...judged, problem: "Votre réponse n’est pas partie. Réessayez.", field: { label: "Votre note", value: "Plus petites" } }] }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const front = within(frontOf(canvasElement));
    await expect(front.getByRole("alert")).toHaveTextContent("n’est pas partie");
    await userEvent.click(front.getByRole("button", { name: "Ajouter une note" }));
    await expect(front.getByRole("textbox", { name: "Votre note" })).toHaveValue("Plus petites");
  },
};
/* D-887 : un libellé de réponse n'est jamais coupé. */
const see2 = { id: "see", label: "Voir le détail", hint: "Montre ce que Builder a changé", icon: <Eye /> };
const choicesOf = (...labels: string[]) => labels.map((label) => ({ id: label, label, isChoice: true }));
const merge: CompanionCard = { id: "merge", by: "Builder", subject: "Défauts de l’application", time: "42 min", hue: "green", icon: <Wrench />, request: "Vous avez demandé de corriger tous les défauts.", title: "Les défauts sont corrigés. Je fusionne la branche dans main et je la pousse ?", answers: [...choicesOf("Fusionner et pousser", "Fusionner seulement", "Plus tard"), { id: "other", label: "Autre…", hasField: true }], field: { label: "Votre réponse" }, tools: [see2] };
const german = "Donaudampfschifffahrtsgesellschaftskapitaensmuetzenhalterung";
const wordy: CompanionCard[] = [
  merge,
  { id: "four", by: "Agenda", title: "Quel créneau ?", icon: <Clock />, answers: choicesOf("Lundi matin à 9 h 30", "Mardi midi à 12 h 15", "Jeudi soir à 18 h 45", "Vendredi à 14 heures"), tools: [see2] },
  { id: "german", by: "Mails", title: "Quelle pièce commander ?", icon: <FileText />, answers: [{ id: "de", label: german, isPrimary: true }, { id: "no", label: "Aucune" }], tools: [see2] },
  { id: "links", by: "Portail", title: "Deux factures manquent", icon: <Folder />, text: "Le portail ne répond plus pour deux factures. ".repeat(60), isWhole: true, answers: [{ id: "retry", label: "Réessayer toute la série des factures", isPrimary: true }, { id: "skip", label: "Ignorer celles qui manquent" }], tools: [see2, { id: "copy", label: "Copier", icon: <Copy /> }] },
];

/** Chaque bouton et chaque ligne à choisir montre tout son texte et reste dans la carte, qui grandit avec ses lignes. */
const intact = async (root: HTMLElement) => {
  const card = frontOf(root);
  await settled(root);
  const frame = boxOf(card);
  const foot = [...card.querySelectorAll<HTMLElement>(".socle-cp-foot button")];
  const rows = [...card.querySelectorAll<HTMLElement>(".socle-option")];
  const buttons = [...rows, ...foot];
  await expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    const name = button.textContent || button.getAttribute("aria-label");
    const box = boxOf(button);
    await expect([name, button.scrollWidth - button.clientWidth]).toEqual([name, 0]);
    await expect([name, button.scrollHeight - button.clientHeight]).toEqual([name, 0]);
    // Les lignes défilent avec le texte ; les boutons du bas restent visibles.
    await expect([name, box.left >= frame.left, box.right <= frame.right, rows.includes(button) || box.bottom <= frame.bottom]).toEqual([name, true, true, true]);
    for (const other of rows.includes(button) ? rows : foot) {
      if (other === button) continue;
      const o = boxOf(other);
      await expect([name, box.left < o.right && o.left < box.right && box.top < o.bottom && o.top < box.bottom]).toEqual([name, false]);
    }
  }
  // Les outils restent à droite.
  const last = card.querySelector(".socle-cp-foot-tools:not(:empty)");
  if (last) await expect(frame.right - boxOf(last).right).toBe(12);
};
/** La hauteur de la carte est celle que l'app apprend. */
const told = async (root: HTMLElement, onAreas: ReturnType<typeof fn>) => {
  await waitFor(() => expect(onAreas.mock.lastCall?.[0]?.some((area: { height: number }) => area.height === frontOf(root).offsetHeight)).toBe(true));
};
const playWordy: NonNullable<Story["play"]> = async ({ canvasElement, args }) => {
  for (const card of wordy) {
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(new RegExp(card.by)));
    await intact(canvasElement);
    await told(canvasElement, args.onAreas as ReturnType<typeof fn>);
    await userEvent.keyboard("{ArrowRight}");
  }
  // Le focus suit l'ordre des réponses, puis les outils.
  await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Builder/));
  within(frontOf(canvasElement)).getByRole("button", { name: "Option A : Fusionner et pousser" }).focus();
  for (const name of ["Option B : Fusionner seulement", "Option C : Plus tard", "Autre…", "Voir le détail"]) {
    await userEvent.tab();
    await expect(document.activeElement).toHaveAccessibleName(name);
  }
  // Une ligne par choix, l'une sous l'autre, toutes de la même largeur.
  const rows = [...frontOf(canvasElement).querySelectorAll(".socle-option")].map((row) => boxOf(row));
  await expect([new Set(rows.map((r) => r.x)).size, new Set(rows.map((r) => r.width)).size, new Set(rows.map((r) => r.y)).size]).toEqual([1, 1, rows.length]);
};
/** La question qui a montré le défaut : quatre choix, une ligne par choix, et la ligne est le bouton (D-897). */
export const PileReponsesEntieres: Story = { ...pile({ first: wordy }), play: playWordy };
export const PileReponsesEntieresSombre: Story = { ...pile({ first: wordy }), globals: { theme: "dark" }, play: playWordy };
const longues: CompanionCard = {
  id: "long", by: "Alfred", icon: <Tuxedo />, title: "Comment préparer la suite ?", request: "Vous avez demandé de préparer la réunion de lundi avec l’équipe du chantier.", answers: [
    { id: "a", label: "Publier le compte rendu pour toute l’équipe", isPrimary: true },
    { id: "b", label: "Garder le brouillon et le relire demain matin", isPrimary: true },
    { id: "c", label: "Me préparer seulement la liste des points ouverts" },
    { id: "note", label: "Ajouter une note", hasField: true },
  ], canOpen: true,
};
/** Trois réponses longues : trois lignes à presser, « Ajouter une note » dessous ; la lettre et le chiffre choisissent. */
export const PileTroisReponsesLongues: Story = {
  ...pile({ first: [longues], place: mac }),
  play: async ({ canvasElement }) => {
    await intact(canvasElement);
    const card = frontOf(canvasElement);
    const c = within(card);
    const rows = [...card.querySelectorAll<HTMLElement>(".socle-option")];
    await expect(rows.map((row) => row.textContent)).toEqual(longues.answers?.slice(0, 3).map((answer, rank) => `${"ABC"[rank]}${answer.label}`));
    // Seule la note reste un bouton, sous la liste.
    await expect([...card.querySelectorAll(".socle-cp-reply")].filter((b) => !b.closest("[aria-hidden]")).map((b) => b.textContent)).toEqual(["Ajouter une note"]);
    await expect(boxOf(c.getByRole("button", { name: "Ajouter une note" })).y).toBeGreaterThan(boxOf(rows[2] as HTMLElement).bottom);
    await expect(card.querySelectorAll(".socle-option[data-primary]")).toHaveLength(1);
    calls.onAnswer.mockClear();
    c.getByRole("button", { name: "Option A : Publier le compte rendu pour toute l’équipe" }).focus();
    await userEvent.keyboard("b");
    await waitFor(() => expect(calls.onAnswer).toHaveBeenLastCalledWith("long", "b"));
  },
};
/** Un clic sur la ligne choisit, comme son chiffre. */
export const PileTroisReponsesLonguesAuClic: Story = {
  ...pile({ first: [longues], place: mac }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onAnswer.mockClear();
    await userEvent.click(within(frontOf(canvasElement)).getByRole("button", { name: /^Option C : / }));
    await waitFor(() => expect(calls.onAnswer).toHaveBeenLastCalledWith("long", "c"));
  },
};
/** Une ligne qui tient reste une ligne : 30 px, les outils à droite. */
export const PileDeuxChoix: Story = {
  ...pile({ first: [{ id: "two", by: "Agenda", title: "Déplacer le point ?", icon: <Clock />, answers: choicesOf("Oui", "Non"), tools: [see2] }] }),
  play: async ({ canvasElement }) => {
    await intact(canvasElement);
    const foot = frontOf(canvasElement).querySelector(".socle-cp-foot") as HTMLElement;
    await expect([...foot.querySelectorAll("button")].map((b) => b.offsetHeight)).toEqual([30, 30, 28]);
    await expect(new Set([...foot.querySelectorAll("button")].slice(0, 2).map((b) => boxOf(b).y)).size).toBe(1);
  },
};
/** Au centre, une réponse plus large que la vue passe sur deux lignes, dans son bouton. */
export const ReponsesEntieres: Story = {
  args: { state: ask(letter, { answers: [{ id: "yes", label: "Fusionner et pousser la branche maintenant", isPrimary: true }, { id: "de", label: german.repeat(2) }, { id: "later", label: "Plus tard" }] }) },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const ask = canvasElement.querySelector(".socle-cp-ask") as HTMLElement;
    for (const button of canvasElement.querySelectorAll<HTMLElement>("button.socle-cp-answer")) {
      await expect([button.textContent, button.scrollWidth - button.clientWidth]).toEqual([button.textContent, 0]);
      await expect([button.textContent, button.offsetLeft >= 0, button.offsetLeft + button.offsetWidth <= ask.offsetWidth]).toEqual([button.textContent, true, true]);
    }
    await expect(within(canvasElement).getByRole("button", { name: "Plus tard" }).offsetHeight).toBe(34);
  },
};
const nextSteps = [
  { id: "train", title: "Mettre le train dans l’agenda", detail: "Jeudi 7 janvier, 8:04, Paris vers Lyon", time: "12:31", excerpt: [{ id: "a", by: "Camille", text: "Jeudi matin, alors." }, { id: "b", by: "Vous", text: "Oui, celui de 8 h." }], isChecked: true },
  { id: "quote", title: "Vérifier le prix du devis", detail: "Le devis date de mars", time: "17:48", excerpt: [{ id: "a", by: "Camille", text: "Le devis date de mars." }, { id: "b", by: "Vous", text: "Il faudrait vérifier le prix." }], isChecked: true },
  { id: "mail", title: "Préparer un mail à Camille avec le devis", detail: "Vous le relisez avant l’envoi", time: "44:12", excerpt: [{ id: "a", by: "Camille", text: "Tu m’envoies le devis ?" }, { id: "b", by: "Vous", text: "Oui, on verra." }], isChecked: false },
];
/** La carte « suite » (D-886) : l'app tient les cases et la vue affichée. */
function NextDemo({ startsReport = false, ...props }: ComponentProps<typeof Companion> & { startsReport?: boolean }) {
  const [rows, setRows] = useState(nextSteps);
  const [isReport, setReport] = useState(startsReport);
  const [isClosed, setClosed] = useState(false);
  const count = rows.filter((row) => row.isChecked).length;
  const card: CompanionCard = {
    id: "next", by: "Voyage à Lyon", meta: isReport ? "26 décembre, avec Camille" : "1 h 02, avec Camille", icon: <Tuxedo />, isWide: true, isWhole: true,
    text: "Vous partez jeudi matin à Lyon avec Camille. L’hôtel sera près de la gare. Le devis reste à vérifier.",
    ...(isReport
      ? {
          columns: [
            { title: "Décidé", lines: [{ id: "a", text: "Départ jeudi 7 janvier, au matin." }, { id: "b", text: "Hôtel près de la gare." }] },
            { title: "À faire", lines: [{ id: "a", by: "Vous", text: "Appeler le notaire" }, { id: "b", by: "Camille", text: "Réserver l’hôtel" }] },
          ],
          answers: [{ id: "copy", label: "Copier", isPrimary: true }, { id: "send", label: "Envoyer à Camille", isChoice: true }, { id: "full", label: "Voir le texte entier" }],
          tools: [{ id: "back", label: "Retour", icon: <ChevronLeft />, shortcut: "escape" }],
        }
      : {
          checklist: { question: "Je m’en occupe ?", rows },
          answers: [{ id: "do", label: count > 1 ? `Faire les ${count}` : "Faire", isPrimary: true, isDisabled: count === 0 }, { id: "report", label: "Compte rendu", isChoice: true }],
        }),
  };
  return (
    <Desk place={props.place}>
      <Companion
        {...props}
        state={{ kind: "rest" }}
        stack={{
          cards: isClosed ? [] : [card], isOpen: !isClosed, hasKeyboard: true,
          onCheck: (_, id, isChecked) => setRows(rows.map((row) => (row.id === id ? { ...row, isChecked } : row))),
          onAnswer: (_, answer) => { calls.onAnswer("next", answer, rows.filter((row) => row.isChecked).map((row) => row.id)); if (answer === "report") setReport(true); if (answer === "do") setClosed(true); },
          onTool: () => setReport(false),
          onClose: (id) => { calls.onClose(id); setClosed(true); },
        }}
      />
    </Desk>
  );
}
/** Cocher, voir un passage, « Faire les 3 » ; Entrée sur une case, Échap par étapes. */
export const PileSuite: Story = {
  render: (props) => <NextDemo {...props} />,
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onAnswer.mockClear();
    calls.onClose.mockClear();
    const front = () => within(frontOf(canvasElement));
    await expect(boxOf(frontOf(canvasElement)).width).toBe(440);
    await expect(front().getByText("1 h 02, avec Camille")).toBeVisible();
    await expect(front().getByRole("button", { name: "Faire les 2" })).toBeEnabled();
    // L'heure ouvre le passage, puis le referme.
    await userEvent.click(front().getByRole("button", { name: "Voir ce passage, 44:12" }));
    await expect(front().getByText("Oui, on verra.")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(front().queryByText("Oui, on verra.")).toBeNull();
    await expect(calls.onClose).not.toHaveBeenCalled();
    const mail = front().getByRole("checkbox", { name: /Préparer un mail/ });
    mail.focus();
    await userEvent.keyboard(" ");
    await expect(front().getByRole("button", { name: "Faire les 3" })).toBeEnabled();
    for (const box of front().getAllByRole("checkbox")) await userEvent.click(box);
    await expect(front().getByRole("button", { name: "Faire" })).toBeDisabled();
    await userEvent.click(mail);
    mail.focus();
    await userEvent.keyboard("{Enter}");
    await expect(calls.onAnswer).toHaveBeenCalledOnce();
    await expect(calls.onAnswer).toHaveBeenCalledWith("next", "do", ["mail"]);
  },
};
/** « Compte rendu » : résumé, « Décidé », « À faire ». « Retour » ou Échap rend la liste, sans rien fermer. */
export const PileCompteRendu: Story = {
  render: (props) => <NextDemo {...props} startsReport />,
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onClose.mockClear();
    const front = () => within(frontOf(canvasElement));
    await expect(front().getByRole("region", { name: "Décidé" })).toHaveTextContent("Hôtel près de la gare.");
    await expect(front().getByRole("button", { name: "Envoyer à Camille" })).toBeVisible();
    front().getByRole("button", { name: "Copier" }).focus();
    // Une info-bulle ouverte prend le premier Échap.
    await userEvent.keyboard("{Escape}{Escape}");
    await expect(front().getByRole("checkbox", { name: /Mettre le train/ })).toBeChecked();
    await expect(calls.onClose).not.toHaveBeenCalled();
  },
};
/** Un clic : son plan. Un second clic, plus tard, le referme. Un double clic ouvre l'app. */
export const PileAgent: Story = {
  ...pile({}),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onAgentOpen.mockClear();
    const agent = within(canvasElement).getByRole("button", { name: "Mails, au travail" });
    await userEvent.click(agent);
    await expect(within(frontOf(canvasElement)).getByText("Trier ce qui te concerne").closest("li")).toHaveAttribute("aria-current", "step");
    await expect(agent).toHaveAttribute("aria-pressed", "true");
    // Le compte et ses flèches restent : une flèche rend la pile.
    await expect(within(canvasElement).getByRole("button", { name: "1 sur 7, Voir la liste" })).toBeVisible();
    await new Promise((done) => window.setTimeout(done, 450));
    await userEvent.click(agent);
    await expect(frontOf(canvasElement)).toHaveAccessibleName(/Builder/);
    await expect(calls.onAgentOpen).not.toHaveBeenCalled();
    await new Promise((done) => window.setTimeout(done, 450));
    await userEvent.dblClick(agent);
    await expect(calls.onAgentOpen).toHaveBeenCalledOnce();
    await expect(calls.onAgentOpen).toHaveBeenCalledWith("mail");
  },
};
/** La dernière carte partie, la pile se replie et la scène se vide. */
export const PileFinie: Story = {
  ...pile({ first: cards.slice(1, 2) }),
  play: async ({ canvasElement, args }) => {
    await settled(canvasElement);
    await expect(within(canvasElement).getByRole("group", { name: "Notifications" })).toHaveTextContent("1 à voir");
    await userEvent.click(within(frontOf(canvasElement)).getByRole("button", { name: "14 h" }));
    await waitFor(() => expect(within(canvasElement).getByText("Réservé à 14 h")).toBeVisible());
    await waitFor(() => expect(args.onRest).toHaveBeenCalled(), { timeout: 3000 });
    await expect(canvasElement.querySelector(".socle-cp-stack")).toBeNull();
  },
};
/** Sans place dans la barre : le compte et les agents sur une ligne, entre la barre et la pile. */
export const PileHorsBarre: Story = {
  ...pile({ place: { ...above, room: 0 } }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const pill = boxOf(pillOf(canvasElement));
    await expect(pill.bottom).toBeLessThan(752);
    await expect(boxOf(frontOf(canvasElement)).bottom).toBeLessThanOrEqual(pill.y - 8);
    const [first] = canvasElement.querySelectorAll(".socle-cp-agent");
    await expect(boxOf(first as Element).y).toBeGreaterThanOrEqual(pill.y);
  },
};
/** Barre des menus : la pile descend. */
export const PileMac: Story = {
  ...pile({ place: mac }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    await expect(boxOf(frontOf(canvasElement)).y).toBe(43);
    await expect(boxOf(canvasElement.querySelector('.socle-cp-card[data-rank="1"]') as HTMLElement).bottom).toBeGreaterThan(boxOf(frontOf(canvasElement)).bottom);
  },
};
/** Les agents tiennent dans la barre, pas le compte : il a sa ligne, et la carte se pose après lui. */
export const PileCompteHorsBarre: Story = {
  ...pile({ place: { ...mac, room: 180 } }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const strip = boxOf(canvasElement.querySelector(".socle-cp-strip") as HTMLElement);
    await expect(boxOf(pillOf(canvasElement)).bottom).toBeLessThanOrEqual(33);
    await expect(strip.y).toBe(43);
    await expect(boxOf(frontOf(canvasElement)).y).toBeGreaterThanOrEqual(strip.bottom + 8);
  },
};
/** Beaucoup d'agents et de cartes : le compte ne sort jamais de la scène, et ne touche ni les agents ni la pile (D-883). */
const crowd = (count: number) => Array.from({ length: count }, (_, i): CompanionAgent => ({ ...(agents[i % 4] as CompanionAgent), id: `a${i}`, name: `Agent ${i + 1}` }));
const many = (count: number) => Array.from({ length: count }, (_, i): CompanionCard => ({ ...(cards[i % 7] as CompanionCard), id: `c${i}` }));
const isWholeCount = async (root: HTMLElement, width: number, count: number, total: number) => {
  await settled(root);
  const nav = root.querySelector(".socle-cp-nav") as HTMLElement;
  await expect(nav).toHaveTextContent(total > 1 ? `1 sur ${total}` : "1 à voir");
  const text = boxOf(nav.querySelector(".socle-cp-nav-text") as HTMLElement);
  const holder = boxOf(nav.closest(".socle-cp-strip") ?? pillOf(root));
  await expect(text.x).toBeGreaterThanOrEqual(12);
  await expect(text.x).toBeGreaterThanOrEqual(holder.x);
  await expect(holder.right).toBeLessThanOrEqual(width);
  const crewBoxes = [...root.querySelectorAll(".socle-cp-agent")].map(boxOf);
  await expect(crewBoxes).toHaveLength(count);
  const box = boxOf(nav);
  for (const agent of crewBoxes) {
    await expect(agent.x).toBeGreaterThanOrEqual(12);
    const isApart = agent.x >= box.right || agent.right <= box.x || agent.y >= box.bottom || agent.bottom <= box.y;
    await expect(isApart).toBe(true);
  }
};
/** La vraie scène d'Alfred : 460 px à gauche de l'icône, même si la barre a plus de place libre. */
const macScene: CompanionPlace = { ...mac, x: 460, room: 760, width: 700 };
const winScene: CompanionPlace = { ...windows, x: 460, room: 760, width: 700 };
const crowded = (place: CompanionPlace, count: number, total: number): Story => ({
  ...pile({ place, crew: crowd(count), first: many(total) }),
  play: ({ canvasElement }) => isWholeCount(canvasElement, place.width, count, total),
});
export const PileBeaucoupDAgentsMac: Story = crowded(macScene, 9, 12);
export const PileBeaucoupDAgentsWindows: Story = crowded(winScene, 9, 12);
export const PileUneSeuleMac: Story = crowded(macScene, 13, 1);
export const PileUneSeuleWindows: Story = crowded(winScene, 11, 1);
export const PileUneSeuleHorsBarre: Story = crowded({ ...winScene, layout: "outside", room: 0 }, 16, 1);
export const PileFouleMac: Story = crowded(macScene, 14, 128);
export const PileFouleWindows: Story = crowded(winScene, 14, 128);
export const PileBarrePleineMac: Story = crowded({ ...macScene, room: 200 }, 9, 12);
export const PileFouleBarrePleineMac: Story = crowded({ ...macScene, room: 200 }, 20, 128);
export const PileBeaucoupDAgentsHorsBarre: Story = crowded({ ...winScene, layout: "outside", room: 0 }, 9, 12);
export const PileFouleHorsBarre: Story = crowded({ ...winScene, layout: "outside", room: 0 }, 16, 128);

/**
 * Le Mac de l'utilisateur : dix agents, 237 px entre l'encoche et l'icône. Un seul rangement (D-898) : la pile arrive et
 * part, aucun agent ne bouge.
 */
const notch: CompanionPlace = { ...mac, x: 460, room: 237.5, width: 700 };
const crewSpots = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(".socle-cp-agent")].map((agent) => `${agent.style.left} ${agent.style.top} ${agent.style.width}`);
const steady = (place: CompanionPlace, count: number, layout: "line" | "arc"): Story => ({
  args: { place, agentsLayout: layout },
  render: function Render(args) {
    const [isOpen, setOpen] = useState(false);
    const stack: CompanionStack = { cards: [merge], isOpen, front: merge.id, onFront: fn(), onClose: fn(), onCloseAll: fn(), onAnswer: fn(), onTool: fn(), onOpen: fn() };
    return (
      <>
        <Desk place={place}>
          <Companion {...args} stack={stack} state={{ kind: "agents", agents: crowd(count), onAgent: calls.onAgentOpen, onAgentTool: calls.onTool }} />
        </Desk>
        <button type="button" onClick={() => setOpen(!isOpen)}>Pile</button>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const before = crewSpots(canvasElement);
    await expect(before).toHaveLength(count);
    const isRow = new Set(before.map((spot) => spot.split(" ")[1])).size === 1;
    await expect(isRow).toBe(layout === "line");
    // Le nom et « Arrêter » viennent comme dans la barre, sans pile.
    const moveTo = mouse();
    const [first, second] = [...canvasElement.querySelectorAll<HTMLElement>(".socle-cp-agent")];
    await moveTo(first as HTMLElement, 1);
    await moveTo(first as HTMLElement, 2);
    await waitFor(() => expect(captionOf(canvasElement)?.textContent).toContain("Agent 1"));
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Arrêter" }));
    await expect(calls.onTool).toHaveBeenLastCalledWith("a0", "stop");
    await userEvent.click(second as HTMLElement);
    await expect(calls.onAgentOpen).toHaveBeenLastCalledWith("a1");
    const toggle = within(canvasElement).getByText("Pile");
    toggle.click();
    await waitFor(() => expect(frontOf(canvasElement)).not.toBeNull());
    await settled(canvasElement);
    await expect(crewSpots(canvasElement)).toEqual(before);
    // Rien ne se couvre : les agents, le compte, la carte.
    const nav = boxOf(canvasElement.querySelector(".socle-cp-nav") as HTMLElement);
    const card = boxOf(frontOf(canvasElement));
    const isTop = place.side === "top";
    for (const agent of [...canvasElement.querySelectorAll(".socle-cp-agent")].map(boxOf)) {
      await expect(isTop ? agent.bottom <= card.y : agent.y >= card.bottom).toBe(true);
      await expect(agent.x >= nav.right || agent.right <= nav.x || agent.y >= nav.bottom || agent.bottom <= nav.y).toBe(true);
    }
    toggle.click();
    await settled(canvasElement);
    await expect(crewSpots(canvasElement)).toEqual(before);
  },
});
export const AgentsEnLigneSansPlace: Story = steady(notch, 10, "line");
export const AgentsEnLigneNombreux: Story = steady(notch, 18, "line");
export const AgentsEnLigneHorsBarre: Story = steady({ ...winScene, layout: "outside", room: 0 }, 10, "line");
export const AgentsEnArcEtPile: Story = steady(notch, 10, "arc");
export const AgentsEnArcEtPileWindows: Story = steady(winScene, 10, "arc");
/** Le sujet et la demande de la carte se lisent en entier (D-899). */
export const PileTextesEntiers: Story = {
  ...pile({ place: notch, first: [{ ...merge, by: "T3 Code", subject: "Deux affichages différents des icônes d’agents", request: "Vous avez demandé une image des deux affichages des agents, une explication, puis une seule façon de les montrer." }] }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    for (const selector of [".socle-cp-who > span:nth-child(2)", ".socle-cp-request"]) {
      const text = frontOf(canvasElement).querySelector(selector) as HTMLElement;
      await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
      await expect(text.scrollHeight).toBeLessThanOrEqual(text.clientHeight + 1);
      await expect(getComputedStyle(text).whiteSpace).toBe("normal");
    }
  },
};

/** Chez lui dans la barre : son visage porte le nombre ; ouverte, la pile a sa ligne à elle. */
export const PileChezLui: Story = {
  ...pile({ place: home, startsOpen: false }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const c = within(canvasElement);
    await expect(canvasElement.querySelector(".socle-cp-stack")).toBeNull();
    const before = centresOf(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Alfred, 7 à voir" }));
    await settled(canvasElement);
    await expect(centresOf(canvasElement)).toEqual(before);
    const strip = boxOf(canvasElement.querySelector(".socle-cp-strip") as HTMLElement);
    await expect(strip.bottom).toBeLessThan(752);
    await expect(boxOf(frontOf(canvasElement)).bottom).toBeLessThanOrEqual(strip.y - 8);
  },
};
/** Toutes les formes d'une carte. */
export const PileCartes: Story = { ...pile({ isList: true }) };

const sentence = "Le relevé de la nuit est prêt : douze mails attendent une réponse, et deux factures sont à payer avant vendredi. ";
const long = `${sentence.repeat(40)}Fin de la réponse.`;
const longCards: CompanionCard[] = [
  { id: "answer", by: "Alfred", hue: "blue", icon: <FileText />, content: <p>{long}</p> },
  { id: "command", by: "Builder", hue: "green", icon: <Wrench />, title: "Lancer la commande ?", code: `git push origin main --follow-tags ${"--verbose ".repeat(40)}`, answers: [{ id: "allow", label: "Autoriser", isPrimary: true }] },
  { id: "short", by: "Agenda", hue: "orange", icon: <Clock />, text: "Le point avec Paul est à 14 h." },
  { id: "letter", by: "Mails", hue: "violet", icon: <FileText />, title: "Envoyer cette lettre ?", isWhole: true, text: long, items: [{ id: "1", title: "Claire" }, { id: "2", title: "Paul" }, { id: "3", title: "Léa" }, { id: "4", title: "Karim" }, { id: "5", title: "Nadia" }] },
];
const openerOf = (root: HTMLElement) => within(frontOf(root)).queryByRole("button", { name: "Ouvrir au centre de l'écran" });

/** Un résumé de trois lignes (D-889). Coupé, l'icône paraît seule et V ouvre ; court, ni l'une ni l'autre. */
export const PileResume: Story = {
  ...pile({ first: longCards }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    calls.onOpen.mockClear();
    const zone = () => frontOf(canvasElement).querySelector(".socle-cp-clamp") as HTMLElement;
    await waitFor(() => expect(openerOf(canvasElement)).not.toBeNull());
    await expect([frontOf(canvasElement).offsetWidth, zone().clientHeight]).toEqual([380, 63]);
    await userEvent.keyboard("v");
    await expect(calls.onOpen).toHaveBeenLastCalledWith("answer");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Builder/));
    await waitFor(() => expect(openerOf(canvasElement)).not.toBeNull());
    await expect(zone().clientHeight).toBeLessThanOrEqual(66);
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Agenda/));
    await expect(openerOf(canvasElement)).toBeNull();
    calls.onOpen.mockClear();
    await userEvent.keyboard("v");
    await expect(calls.onOpen).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(frontOf(canvasElement)).toHaveAccessibleName(/Mails/));
    await settled(canvasElement);
    await expect(within(frontOf(canvasElement)).getByText("+ 2 autres")).toBeVisible();
    await expect(openerOf(canvasElement)).not.toBeNull();
  },
};
/** Peu de hauteur : le texte rétrécit et défile, les boutons restent entiers à l'écran. */
export const PileEcranBas: Story = {
  ...pile({ place: mac, height: 320, first: [{ ...judged, title: "Ces icônes vous vont, avec leur taille et leur couleur ? ".repeat(8) }] }),
  play: async ({ canvasElement }) => {
    await intact(canvasElement);
    await expect(boxOf(frontOf(canvasElement)).bottom).toBeLessThanOrEqual(308);
    const main = frontOf(canvasElement).querySelector(".socle-cp-main") as HTMLElement;
    await expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
  },
};
/** L'info-bulle dit ce que fait le bouton, au survol et au clavier ; jamais coupée par la carte. */
export const PileInfoBulles: Story = {
  ...pile({ first: [{ ...judged, canOpen: true }] }),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const front = within(frontOf(canvasElement));
    // React Aria n'ouvre au survol qu'après une interaction à la souris.
    await userEvent.pointer({ keys: "[MouseLeft]", target: canvasElement.ownerDocument.body, coords: { clientX: 2, clientY: 2 } });
    await userEvent.hover(front.getByRole("button", { name: "OK" }));
    await expect(await body.findByRole("tooltip", {}, { timeout: 2000 })).toHaveTextContent("Garde ces icônes");
    await userEvent.unhover(front.getByRole("button", { name: "OK" }));
    await waitFor(() => expect(body.queryByRole("tooltip")).toBeNull());
    front.getByRole("button", { name: "Ouvrir au centre de l'écran" }).focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await expect(await body.findByRole("tooltip")).toHaveTextContent("Ouvrir au centre de l'écran");
  },
};
