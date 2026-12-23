import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, Profiler, useEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { SoundMeter } from "../../lib/soundMeter";
import { type MeetingPassage, type MeetingSpeaker, type MeetingSummary, MeetingTranscript } from "./MeetingTranscript";

const START = 657_000;
const said: [string, number, string][] = [
  ["claire", 0, "On commence par la façade. L’échafaudage est monté depuis lundi."],
  ["v2", 12, "Les vitres arrivent jeudi matin. J’y serai à huit heures, avec les clés."],
  ["thomas", 23, "Je préviens le gardien pour l’entrée sud."],
  ["claire", 34, "Et le mobilier ?"],
  ["v2", 42, "Le devis passe à 48 200 €, livraison comprise. La date reste le 16 février."],
  ["claire", 66, "On garde le 16. Paul, tu confirmes au fournisseur ?"],
  ["v2", 70, "Je lui écris ce soir."],
  ["thomas", 74, "Il reste la formation. Je propose deux groupes de six, le même jour."],
];
/** Le début de la réunion : des tours de longueurs variées, sans hasard. */
const earlier: MeetingPassage[] = [];
for (let at = 4000, i = 0; at < START - 12_000; i++) {
  const length = 5000 + ((i * 7919) % 23) * 1100;
  const [speaker, , text] = said[(i * 5) % said.length] as [string, number, string];
  earlier.push({ id: `e${i}`, startMs: at, endMs: Math.min(at + length, START - 2000), text, speaker });
  at += length + 900 + ((i * 31) % 5) * 900;
}
const recent: MeetingPassage[] = said.map(([speaker, at, text], i) => ({ id: `p${i}`, startMs: START + at * 1000, endMs: START + at * 1000 + text.length * 62, text, speaker }));
const passages = [...earlier, ...recent];
const live: MeetingPassage[] = [...passages, { id: "p8", startMs: START + 78_000, endMs: START + 80_000, text: "D’accord pour deux groupes.", speaker: null }];
const speakers: MeetingSpeaker[] = [
  { id: "claire", name: "Claire Fournier", isNamed: true },
  { id: "thomas", name: "Thomas Leroy", isNamed: true },
  { id: "v2", name: "Locuteur 2", isNamed: false },
];
const named = speakers.map((speaker) => (speaker.id === "v2" ? { ...speaker, name: "Paul Meunier", isNamed: true } : speaker));
const summary: MeetingSummary = {
  text: "La façade avance comme prévu. Le mobilier arrive le 16 février, pour 48 200 €. La formation se fait en deux groupes, le même jour.",
  decisions: ["Livraison du mobilier le 16 février", "Formation en deux groupes de six"],
  actions: [
    { task: "Ouvrir pour la pose des vitres", owner: "Paul Meunier", due: "jeudi, 8 h" },
    { task: "Confirmer la date au fournisseur", owner: "Paul Meunier", due: "ce soir" },
    { task: "Envoyer l’invitation à la formation", owner: "Thomas Leroy", due: "demain" },
  ],
};

/** Un son figé : la même image à chaque essai. `tick` le fait avancer. */
function meterOf(elapsedMs: number) {
  const listeners = new Set<() => void>();
  let now = elapsedMs;
  const meter: SoundMeter & { tick: (ms: number) => void; readers: () => number } = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read: () => ({ elapsedMs: now, levels: Array.from({ length: 64 }, (_, i) => 0.15 + 0.7 * Math.abs(Math.sin((i + now / 100) * 0.55) * Math.sin((i + now / 100) * 0.13))) }),
    tick: (ms) => {
      now += ms;
      for (const listener of listeners) listener();
    },
    readers: () => listeners.size,
  };
  return meter;
}

const meta: Meta<typeof MeetingTranscript> = {
  title: "Composants/MeetingTranscript",
  component: MeetingTranscript,
  args: { title: "Chantier de la médiathèque", phase: "live", passages: live, speakers, meter: meterOf(740_000), onStop: fn(), onExpand: fn() },
  decorators: [
    (Story) => (
      <div style={{ width: 720 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof MeetingTranscript>;

const scrollerOf = (root: HTMLElement) => root.querySelector<HTMLElement>("[data-sheet-scroll]") as HTMLElement;
const rowOf = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-passage="${id}"]`);
const toEnd = (el: HTMLElement) => el.scrollHeight - el.clientHeight - el.scrollTop;
const frames = (n = 3) => new Promise<void>((done) => { let left = n; const next = () => (left-- > 0 ? requestAnimationFrame(next) : done()); next(); });

/** En direct : la vue est à la fin, la dernière voix n'est pas encore reconnue. */
export const EnDirect: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(toEnd(scrollerOf(canvasElement))).toBeLessThan(2));
    await expect(canvas.getByText("12:20")).toBeVisible();
    await expect(canvas.getByText("Voix pas encore reconnue")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Arrêter" }));
    await expect(args.onStop).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Afficher en grand" }));
    await expect(args.onExpand).toHaveBeenCalled();
  },
};

/** Le micro s'ouvre, puis il écoute : rien n'est encore dit. */
export const Ouverture: Story = { args: { phase: "opening", passages: [], meter: meterOf(0) }, play: async ({ canvasElement }) => void (await expect(within(canvasElement).getByText("J’ouvre le micro")).toBeVisible()) };
export const AucunePhrase: Story = { args: { passages: [], meter: meterOf(9000) }, play: async ({ canvasElement }) => void (await expect(within(canvasElement).getByText("J’écoute")).toBeVisible()) };

/** Le micro ne donne plus de son : deux pistes, et les phrases gardent leur hauteur. */
export const MicroSansSon: Story = {
  args: { mic: "muted", micText: "Votre micro ne donne plus de son. Je le rouvre dès qu’il répond.", otherText: "La visio s’entend toujours." },
  play: async ({ canvasElement }) => {
    await expect(scrollerOf(canvasElement).offsetHeight).toBe(300);
    await waitFor(() => expect(toEnd(scrollerOf(canvasElement))).toBeLessThan(2));
  },
};
export const TranscriptionEnPanne: Story = {
  args: { alert: "La transcription est en panne. Le son s’enregistre toujours.", passages: live.map((passage, i) => (i > live.length - 3 ? { ...passage, text: "", isMissing: true } : passage)) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText("Pas transcrit")).toHaveLength(2);
    await expect(scrollerOf(canvasElement).offsetHeight).toBe(300);
  },
};

/** Fini : les voix se séparent, puis tout se lit depuis le début. */
export const VoixSeparees: Story = { args: { phase: "separating", passages, durationMs: 751_000 }, play: async ({ canvasElement }) => void (await expect(within(canvasElement).getByText("Je reconnais les voix")).toBeVisible()) };
export const Prete: Story = {
  args: { phase: "ready", passages, speakers: named, durationMs: 751_000, onSummary: fn() },
  play: async ({ canvasElement, args }) => {
    await expect(scrollerOf(canvasElement).scrollTop).toBe(0);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Compte rendu" }));
    await expect(args.onSummary).toHaveBeenCalled();
  },
};

/** Le compte rendu d'abord ; la transcription à un clic. */
export const CompteRendu: Story = {
  args: { phase: "ready", passages, speakers: named, durationMs: 751_000, summary },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(within(canvas.getByRole("list", { name: "Décisions" })).getAllByRole("listitem")).toHaveLength(2);
    await expect(within(canvas.getByRole("list", { name: "Actions" })).getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(canvas.getByRole("radio", { name: "Transcription" }));
    await expect(canvas.getByRole("list", { name: "Phrases" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Compte rendu" }));
    await expect(canvas.queryByRole("list", { name: "Phrases" })).toBeNull();
  },
};
export const Redaction: Story = { args: { phase: "ready", passages, speakers: named, durationMs: 751_000, summary: "writing" }, play: async ({ canvasElement }) => void (await expect(within(canvasElement).getByRole("status", { name: "Rédaction du compte rendu" })).toBeVisible()) };

/** En grand : ni en-tête, ni bouton. Une voix sans nom est soulignée. */
export const EnGrand: Story = {
  args: { variant: "sheet", onName: fn() },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button")).toBeNull();
    await expect(canvasElement.querySelector("header")).toBeNull();
  },
};

/** Nommer sur place : l'extrait, un nom connu ou un nouveau. « Garder sa voix » n'est jamais cochée d'avance. */
export const Nommer: Story = {
  args: { knownNames: ["Julie Roux", "Marc Vidal", "Paul Meunier"], onName: fn(), onSample: fn() },
  render: function Render(args) {
    const [voices, setVoices] = useState(speakers);
    return (
      <MeetingTranscript
        {...args}
        speakers={voices}
        onName={(id, name, keep) => {
          args.onName?.(id, name, keep);
          setVoices((all) => all.map((voice) => (voice.id === id ? { ...voice, name, isNamed: true } : voice)));
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const zone = scrollerOf(canvasElement);
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
    const buttons = canvas.getAllByRole("button", { name: "Locuteur 2 : nommer" });
    await userEvent.click(buttons[buttons.length - 1] as HTMLElement);
    const dialog = within(await body.findByRole("dialog", { name: "Qui est Locuteur 2 ?" }));
    await expect(dialog.getByRole("checkbox", { name: "Garder sa voix" })).not.toBeChecked();
    await expect(dialog.getByRole("button", { name: "Nommer" })).toBeDisabled();
    await userEvent.click(dialog.getByRole("button", { name: /^Écouter/ }));
    await expect(args.onSample).toHaveBeenCalledWith("v2", true, expect.any(String));
    await userEvent.type(dialog.getByRole("textbox", { name: "Nouveau nom" }), "Paul Meunier{Enter}");
    await expect(args.onName).toHaveBeenCalledWith("v2", "Paul Meunier", false);
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(canvas.queryByRole("button", { name: "Locuteur 2 : nommer" })).toBeNull();
    await expect(canvas.getAllByText("Paul Meunier").length).toBeGreaterThan(0);
    await waitFor(() => expect(zone).toHaveFocus());
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
  },
};

/** Fil dont l'essai pousse les phrases. */
let push: (count: number) => void = () => {};
let recognize: (id: string, speaker: string) => void = () => {};
let renders = 0;
function Growing(args: ComponentProps<typeof MeetingTranscript>) {
  const [all, setAll] = useState(args.passages);
  useEffect(() => {
    push = (count) =>
      setAll((now) => [
        ...now,
        ...Array.from({ length: count }, (_, i) => {
          const last = now[now.length - 1] as MeetingPassage;
          const startMs = last.endMs + 1000 + i * 4000;
          return { id: `n${now.length + i}`, startMs, endMs: startMs + 3000, text: `Phrase ajoutée numéro ${now.length + i}, dite en direct.`, speaker: null };
        }),
      ]);
    recognize = (id, speaker) => setAll((now) => now.map((passage) => (passage.id === id ? { ...passage, speaker } : passage)));
  }, []);
  return (
    <Profiler id="meeting" onRender={() => renders++}>
      <MeetingTranscript {...args} passages={all} />
    </Profiler>
  );
}
const long: MeetingPassage[] = Array.from({ length: 2500 }, (_, i) => {
  const [speaker, , text] = said[i % said.length] as [string, number, string];
  return { id: `l${i}`, startMs: i * 2880, endMs: i * 2880 + 2500, text: i % 3 ? text : `${text} ${text}`, speaker };
});

/** Le direct se suit ; la main l'emporte toujours, même pendant le glissement. */
export const SuiviDuDirect: Story = {
  render: (args) => <Growing {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const zone = scrollerOf(canvasElement);
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
    push(1);
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
    // Une phrase glisse ; la molette vers le haut la coupe.
    push(1);
    await frames(2);
    zone.dispatchEvent(new WheelEvent("wheel", { deltaY: -40, bubbles: true }));
    zone.scrollTop -= 90;
    await frames(4);
    const reading = rowOf(canvasElement, "p7") as HTMLElement;
    const place = reading.getBoundingClientRect().top;
    push(3);
    recognize("p8", "claire");
    await frames(8);
    await expect(Math.abs(reading.getBoundingClientRect().top - place)).toBeLessThan(1);
    await userEvent.click(canvas.getByRole("button", { name: "3 nouvelles phrases" }));
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
    await expect(canvas.queryByRole("button", { name: /nouvelle|direct/ })).toBeNull();
    // Le clavier aussi, et sans nouvelle phrase le bouton ramène au direct.
    zone.focus();
    await userEvent.keyboard("{PageUp}");
    zone.scrollTop -= 120;
    await userEvent.click(await canvas.findByRole("button", { name: "Revenir au direct" }));
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
  },
};

/** Deux heures, 2 500 phrases : une quarantaine montées au plus, 160 traits au plus. */
export const DeuxHeures: Story = {
  args: { passages: long, meter: meterOf(7_200_000) },
  render: (args) => <Growing {...args} />,
  play: async ({ canvasElement, args }) => {
    const zone = scrollerOf(canvasElement);
    const count = () => canvasElement.querySelectorAll("[data-passage]").length;
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
    await expect(count()).toBeLessThan(60);
    await expect(canvasElement.querySelectorAll(".socle-mt-ribbon > i").length).toBeLessThanOrEqual(160);
    await expect(rowOf(canvasElement, "l2499")).not.toBeNull();
    // Le son avance : rien ne se rend, sauf la durée une fois par seconde.
    const meter = args.meter as ReturnType<typeof meterOf>;
    await frames(3);
    renders = 0;
    for (let i = 0; i < 9; i++) meter.tick(10);
    await expect(renders).toBe(0);
    // Un nœud marqué reste le même : les phrases déjà là ne sont pas refaites.
    const kept = rowOf(canvasElement, "l2499");
    push(1);
    await waitFor(() => expect(toEnd(zone)).toBeLessThan(2));
    await expect(rowOf(canvasElement, "l2499")).toBe(kept);
    // Au début, puis au milieu, d'un coup d'ascenseur.
    for (const top of [0, zone.scrollHeight / 2]) {
      zone.scrollTop = top;
      await frames(6);
      const box = zone.getBoundingClientRect();
      const seen = [...canvasElement.querySelectorAll("[data-passage]")].filter((row) => row.getBoundingClientRect().bottom > box.top && row.getBoundingClientRect().top < box.bottom);
      await expect(seen.length).toBeGreaterThan(2);
      await expect(count()).toBeLessThan(60);
    }
    // En remontant ligne à ligne, la lecture ne saute pas.
    const before = zone.scrollTop;
    const row = [...canvasElement.querySelectorAll<HTMLElement>("[data-passage]")].find((each) => each.getBoundingClientRect().top > zone.getBoundingClientRect().top) as HTMLElement;
    const at = row.getBoundingClientRect().top;
    zone.scrollTop = before - 40;
    await frames(6);
    await expect(Math.abs(row.getBoundingClientRect().top - at - 40)).toBeLessThan(1.5);
  },
};

/** Le clavier atteint une voix à nommer. */
export const Clavier: Story = {
  args: { phase: "ready", passages, durationMs: 751_000, onName: fn(), onExpand: undefined as never },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(scrollerOf(canvasElement)).toHaveFocus();
    await userEvent.tab();
    await expect(within(canvasElement).getAllByRole("button", { name: "Locuteur 2 : nommer" })[0]).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(within(canvasElement.ownerDocument.body).getByRole("textbox", { name: "Nouveau nom" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(canvasElement.ownerDocument.body).queryByRole("dialog")).toBeNull());
  },
};

export const Etroit: Story = { args: { phase: "ready", passages, speakers: named, durationMs: 751_000, summary }, decorators: [(Story) => <div style={{ width: 420 }}><Story /></div>] };
