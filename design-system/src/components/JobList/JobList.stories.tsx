import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Calendar, FileImage, FileText, Lock, MessageCircle, Mic } from "../../icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { JobList, type Job } from "./JobList";

const meta: Meta<typeof JobList> = { title: "Composants/JobList", component: JobList, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof JobList>;

const run = fn();
const stop = fn(() => new Promise<void>((done) => setTimeout(done, 80)));
const pause = fn();
const repair = fn();
const auto = { onRun: run, onPauseChange: pause };
const JOBS: Job[] = [
  { id: "album", label: "Reprendre l'album de 2019", icon: <FileImage />, hue: "pink", run: { startedAt: Date.now() - 412_000, progress: 64 }, isOnce: true, onStop: stop, onRemove: fn() },
  { id: "mail", label: "Relever les mails", icon: <MessageCircle />, hue: "blue", at: [8, 10.5, 18], run: { startedAt: Date.now() - 130_000 }, onStop: stop, ...auto },
  { id: "tickets", label: "Trier les tickets", icon: <FileText />, hue: "violet", at: [9.25], when: "9:15", error: { text: "La clé est refusée", action: { label: "Réparer", icon: <Lock size={14} />, onPress: repair } }, ...auto },
  { id: "day", label: "Annoncer la journée", icon: <Calendar />, hue: "orange", at: [7.5], when: "7:30", ...auto },
  { id: "photo", label: "Changer la photo du cadre", icon: <FileImage />, hue: "red", at: [20], when: "20:00", isPaused: true, ...auto },
  { id: "share", label: "Partager les devis", icon: <FileText />, hue: "teal", when: "toutes les 2 min", ...auto },
  { id: "notes", label: "Relire les notes", icon: <Mic />, hue: "steel", when: "Arrêté", isOnce: true, onRun: run, onRemove: fn() },
];
const show = (jobs: Job[], width = 820) => (
  <SocleProvider color="tinted" storageKey="jobs">
    <div style={{ width, maxWidth: "100%" }}>
      <JobList label="Ce qui tourne seul" jobs={jobs} now={10.7} />
    </div>
  </SocleProvider>
);

/** La journée, puis une ligne par travail. Survoler un repère éclaire sa ligne ; arrêter attend la fin. */
export const ParDefaut: Story = {
  render: () => show(JOBS),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = (id: string) => canvasElement.querySelector(`[data-job="${id}"]`)!;
    await expect(row("album").textContent).toMatch(/6\smin/);
    await expect(row("tickets")).toHaveAttribute("data-state", "error");
    await userEvent.click(c.getByRole("button", { name: "Réparer Trier les tickets" }));
    await expect(repair).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Reprendre Changer la photo du cadre" }));
    await expect(pause).toHaveBeenLastCalledWith(false);
    await expect(canvasElement.querySelectorAll("[data-mark]")).toHaveLength(6);
    await userEvent.hover(canvasElement.querySelector('[data-mark="day"]')!);
    await expect(row("day").className).toContain("bg-soft");
    await userEvent.click(c.getByRole("button", { name: "Arrêter Reprendre l'album de 2019" }));
    await expect(row("album").textContent).toContain("S'arrête");
    await waitFor(() => expect(row("album").textContent).not.toContain("S'arrête"));
  },
};

/** Sans heure, pas de frise. */
export const SansJournee: Story = {
  render: () => show(JOBS.filter((j) => !j.at)),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-day]")).toBeNull();
  },
};

/** En étroit : les repères s'écartent d'un étage plus tôt, l'échec passe sous sa ligne. */
export const Etroit: Story = { render: () => show(JOBS, 340) };
