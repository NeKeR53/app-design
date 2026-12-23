import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import type { CheckTile } from "../../components/CheckTiles/CheckTiles";
import { HistoryBars, type HistoryBar } from "../../components/HistoryBars/HistoryBars";
import { IconButton } from "../../components/IconButton/IconButton";
import { JobList, type Job } from "../../components/JobList/JobList";
import { LinkChain } from "../../components/LinkChain/LinkChain";
import { RetentionBars } from "../../components/RetentionBars/RetentionBars";
import { Brain, Clock, FileArchive, FileImage, FileText, Folder, Lock, Mic, Pause, Pencil, Play, RotateCcw } from "../../icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { SettingsPage, type SettingsCategory } from "./SettingsPage";

/* La mémoire, les automatisations et les sauvegardes dans les Réglages (D-842 à D-845). */

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  users: icon("M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.2a4 4 0 0 1 0 7.6M22 21v-2a4 4 0 0 0-3-3.9"),
  mail: icon("M3 5h18v14H3zM3 7l9 6 9-6"),
  calendar: icon("M4 5h16v16H4zM8 3v4M16 3v4M4 10h16"),
  ticket: icon("M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM13 7v10"),
  laptop: icon("M5 5h14v10H5zM2 19h20"),
  disk: icon("M5 5h14l3 8v6H2v-6zM2 13h20M6 16h.01M10 16h.01"),
  trash: icon("M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"),
  cpu: icon("M6 6h12v12H6zM10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"),
  eraser: icon("m7 21-4-4a2 2 0 0 1 0-3L13 4a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-9 9zM7 21h14M8 9l8 8"),
  box: icon("M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10"),
};

function Frame({ category, width }: { category: Omit<SettingsCategory, "id">; width?: number }) {
  return (
    <SocleProvider platform={width ? "web" : "windows"} color="tinted" storageKey="temps" windowControls={{ onMinimize: fn(), onToggleMaximize: fn(), onClose: fn(), isMaximized: false }}>
      <div className={width ? "h-150 border border-line" : "fixed inset-0"} {...(width ? { style: { width } } : {})}>
        <SettingsPage groups={[{ id: "g", categories: [{ id: "one", ...category }] }]} selectedId="one" onBack={fn()} />
      </div>
    </SocleProvider>
  );
}

const meta: Meta = { title: "Gabarits/SettingsPage/Temps", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;
const open = async (canvasElement: HTMLElement, name: string) => userEvent.click(within(canvasElement).getByRole("button", { name }));

/* ---------- Mémoire ---------- */

const WEEKS = Array.from({ length: 52 }, (_, i) => Math.max(2, Math.round(9 + 6 * Math.sin(i * 0.5) + 5 * Math.sin(i * 1.9 + 1))));
const KEEP = [
  { value: 30, label: "1 mois" },
  { value: 90, label: "3 mois" },
  { value: 180, label: "6 mois" },
  { value: 365, label: "1 an" },
];
const MODULES: CheckTile[] = [
  { id: "quotes", label: "Devis", icon: <FileText />, hue: "teal" },
  { id: "clients", label: "Clients", icon: I.users, hue: "blue" },
  { id: "mail", label: "Courrier", icon: I.mail, hue: "steel" },
  { id: "agenda", label: "Agenda", icon: I.calendar, hue: "orange" },
  { id: "calls", label: "Réunions", icon: <Mic />, hue: "violet" },
  { id: "stories", label: "Histoires", icon: <FileText />, hue: "orange" },
  { id: "photos", label: "Photos", icon: <FileImage />, hue: "pink" },
];
const MODELS = [
  { id: "medium", label: "Modèle moyen", icon: I.cpu },
  { id: "large", label: "Grand modèle", icon: I.cpu },
];
const noted = fn();

function Remembers({ width }: { width?: number }) {
  const [isOn, setOn] = useState(true);
  const [isPaused, setPaused] = useState(false);
  const [kept, setKept] = useState(90);
  const [from, setFrom] = useState(["quotes", "clients", "mail", "agenda", "calls"]);
  const [model, setModel] = useState("medium");
  const [isTidying, setTidying] = useState(false);
  const tidy = async () => {
    setTidying(true);
    await new Promise((done) => setTimeout(done, 1200));
    setTidying(false);
  };
  const act = (id: string, label: string, glyph: ReactNode, onPress: () => unknown) => ({ type: "action" as const, id, label, action: { id, label, icon: glyph, onPress } });
  return (
    <Frame
      {...(width ? { width } : {})}
      category={{
        label: "Mémoire",
        icon: <Brain size={16} />,
        actions: [{ id: "pause", label: isPaused ? "Reprendre" : "Mettre en pause", icon: isPaused ? <Play size={16} /> : <Pause size={16} />, onPress: () => setPaused(!isPaused) }],
        mainSwitch: { label: "Mémoire", value: isOn, onChange: setOn, onText: "Activée", offText: "Coupée" },
        sections: [
          {
            id: "keep",
            content: <RetentionBars label="Textes complets gardés" values={WEEKS} span={365} stops={KEEP} value={kept} onChange={setKept} oldLabel="L'essentiel, pour toujours" recentLabel="Les textes complets" isWorking={isTidying} />,
          },
          {
            id: "from",
            settings: [
              {
                type: "checks",
                id: "from",
                label: "L'assistant retient ce qui se passe dans",
                options: MODULES,
                value: from,
                onChange: (v) => {
                  noted(v);
                  setFrom(v);
                },
              },
            ],
          },
          {
            id: "do",
            settings: [
              act("tidy", "Ranger maintenant", <RotateCcw size={16} />, tidy),
              act("folder", "Ouvrir le dossier", <Folder size={16} />, fn()),
              act("forget", "Oublier un module", I.eraser, fn()),
              { type: "selects", id: "model", label: "Le modèle qui range", hideLabel: true, selects: [{ id: "model", label: "modèle", value: model, options: MODELS, onChange: setModel }] },
            ],
          },
        ],
      }}
    />
  );
}

/** Ce que l'on garde en entier, d'où cela vient, et ranger maintenant. */
export const Memoire: Story = {
  render: () => <Remembers />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("checkbox", { name: "Photos" }));
    await expect(noted).toHaveBeenLastCalledWith(["quotes", "clients", "mail", "agenda", "calls", "photos"]);
    await userEvent.click(c.getByRole("checkbox", { name: "Photos" }));
    await fireEvent.keyDown(c.getByRole("slider"), { key: "ArrowLeft" });
    await expect(c.getByText("6 mois")).toBeInTheDocument();
    await fireEvent.keyDown(c.getByRole("slider"), { key: "ArrowRight" });
  },
};
export const MemoireEtroite: Story = { render: () => <Remembers width={420} />, play: async ({ canvasElement }) => open(canvasElement, "Mémoire") };

/* ---------- Automatisations ---------- */

const START: Job[] = [
  { id: "album", label: "Reprendre l'album de 2019", icon: <FileImage />, hue: "pink", run: { startedAt: Date.now() - 412_000, progress: 64 }, isOnce: true },
  { id: "mail", label: "Relever les mails", icon: I.mail, hue: "blue", at: [8, 10.5, 18], when: "8:00, 10:30 et 18:00", run: { startedAt: Date.now() - 130_000 } },
  { id: "day", label: "Annoncer la journée", icon: I.calendar, hue: "orange", at: [7.5], when: "7:30" },
  { id: "tickets", label: "Faire le point", icon: I.ticket, hue: "violet", at: [9.25], when: "9:15" },
  { id: "photo", label: "Changer la photo du cadre", icon: <FileImage />, hue: "red", at: [20], when: "20:00" },
  { id: "share", label: "Partager les devis", icon: <FileText />, hue: "teal", when: "toutes les 2 min" },
];
const FAILED: Job[] = START.filter((j) => !j.run).map((j) => (j.id === "tickets" ? { ...j, error: { text: "La clé est refusée", action: { label: "Réparer", icon: <Lock size={14} />, onPress: fn() } } } : j));

const still = (job: Job): Job => {
  const rest = { ...job };
  delete rest.run;
  delete rest.error;
  return rest;
};

function Runs({ start, width }: { start: Job[]; width?: number }) {
  const [jobs, setJobs] = useState(start);
  const set = (id: string, change: (job: Job) => Job) => setJobs((all) => all.map((j) => (j.id === id ? change(j) : j)));
  const live = jobs.map((job): Job => {
    return {
      ...job,
      onRun: () => set(job.id, (j) => ({ ...still(j), run: { startedAt: Date.now() } })),
      onStop: async () => {
        await new Promise((done) => setTimeout(done, 150));
        set(job.id, (j) => ({ ...still(j), when: "Arrêté" }));
      },
      ...(job.isOnce ? { onRemove: () => setJobs((all) => all.filter((j) => j.id !== job.id)) } : { onPauseChange: (isPaused: boolean) => set(job.id, (j) => ({ ...j, isPaused })) }),
    };
  });
  return <Frame {...(width ? { width } : {})} category={{ label: "Automatisations", icon: <Clock size={16} />, sections: [{ id: "jobs", content: <JobList label="Automatisations" jobs={live} now={10.7} /> }] }} />;
}

/** La journée, puis une ligne par travail : lancer, arrêter, mettre en pause. */
export const Automatisations: Story = {
  render: () => <Runs start={START} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const state = (id: string) => canvasElement.querySelector(`[data-job="${id}"]`)?.getAttribute("data-state");
    await userEvent.click(c.getByRole("button", { name: "Mettre en pause Annoncer la journée" }));
    await expect(state("day")).toBe("paused");
    await userEvent.click(c.getByRole("button", { name: "Reprendre Annoncer la journée" }));
    await userEvent.click(c.getByRole("button", { name: "Lancer Faire le point" }));
    await expect(state("tickets")).toBe("running");
    await userEvent.click(c.getByRole("button", { name: "Arrêter Faire le point" }));
    await waitFor(() => expect(state("tickets")).toBe("idle"));
  },
};
export const AutomatisationEnPanne: Story = { render: () => <Runs start={FAILED} /> };
export const AutomatisationsEtroites: Story = { render: () => <Runs start={[...START, ...FAILED.filter((j) => j.error).map((j) => ({ ...j, id: "ko", at: [] }))]} width={420} />, play: async ({ canvasElement }) => open(canvasElement, "Automatisations") };

/* ---------- Sauvegardes ---------- */

const day = new Intl.DateTimeFormat("fr", { weekday: "long", day: "numeric", month: "long" });
const DAYS: HistoryBar[] = Array.from({ length: 60 }, (_, k) => {
  const ago = 59 - k;
  const name = day.format(new Date(2026, 11, 23 - ago));
  const mark = { 4: "avant la mise à jour de Devis", 11: "avant la mise à jour de Réunions" }[ago];
  return { id: String(ago), label: name.charAt(0).toUpperCase() + name.slice(1), value: Math.round(98 - ago * 0.9 + 5 * Math.sin(ago * 1.7)), ...(mark ? { mark } : {}) };
});

function Backups({ isDown = false, width }: { isDown?: boolean; width?: number }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [keep, setKeep] = useState("30");
  const days = DAYS.slice(-Number(keep));
  const one = days.find((d) => d.id === chosen);
  return (
    <Frame
      {...(width ? { width } : {})}
      category={{
        label: "Sauvegardes",
        icon: <FileArchive size={16} />,
        actions: [{ id: "now", label: "Sauvegarder maintenant", icon: <FileArchive size={16} />, primary: true, onPress: fn() }],
        sections: [
          {
            id: "where",
            content: (
              <div className="flex flex-col gap-4">
                  <LinkChain
                    label={isDown ? "Le disque de la maison ne répond pas" : "Cet ordinateur est copié sur le disque de la maison"}
                    steps={[
                      { id: "pc", label: "Cet ordinateur", icon: I.laptop },
                      { id: "disk", label: "Disque de la maison", icon: I.disk, state: isDown ? "error" : "on", action: { label: "Changer de disque", icon: <Pencil size={15} />, onPress: fn() } },
                    ]}
                  />
                {isDown && (
                  <Alert tone="danger" action={{ label: "Réessayer", onPress: fn() }}>
                    Le disque ne répond pas. La sauvegarde de l'ordinateur est faite.
                  </Alert>
                )}
              </div>
            ),
          },
          {
            id: "back",
            title: "Revenir à",
            content: (
              <HistoryBars
                label="Revenir à"
                items={days}
                selectedId={one?.id ?? null}
                onSelectionChange={setChosen}
                endLabel="aujourd'hui"
                detail={`${one?.value ?? 0} Mo`}
                actions={
                  <>
                    <Button variant="primary" icon={<RotateCcw size={15} />}>
                      Tout restaurer
                    </Button>
                    <Button icon={I.box}>Un seul module</Button>
                    <IconButton icon={I.trash} label="Supprimer cette sauvegarde" />
                  </>
                }
              />
            ),
          },
          { id: "keep", settings: [{ type: "choice", id: "keep", label: "Garder", display: "segments", value: keep, onChange: setKeep, options: ["7", "14", "30", "60"].map((id) => ({ id, label: `${id} jours` })) }] },
        ],
      }}
    />
  );
}

/** Où vont les copies, à quel jour revenir, combien on en garde. */
export const Sauvegardes: Story = {
  render: () => <Backups />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("option")).toHaveLength(30);
    await userEvent.click(c.getByRole("option", { name: "Dimanche 6 décembre" }));
    await expect(c.getByRole("button", { name: "Tout restaurer" })).toBeInTheDocument();
  },
};
export const SauvegardesEnPanne: Story = { render: () => <Backups isDown /> };
export const SauvegardesEtroites: Story = {
  render: () => <Backups width={420} />,
  play: async ({ canvasElement }) => {
    await open(canvasElement, "Sauvegardes");
    await userEvent.click(within(canvasElement).getByRole("option", { name: "Dimanche 6 décembre" }));
  },
};
