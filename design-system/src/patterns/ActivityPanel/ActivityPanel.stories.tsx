import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Copy, Mail } from "../../../.storybook/story-icons";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import type { FileThumbnailItem } from "../../components/FileThumbnail/FileThumbnail";
import { ActivityPanel, type ActivityPanelProps, type UpcomingRun } from "./ActivityPanel";

const meta: Meta<typeof ActivityPanel> = {
  title: "Patterns/ActivityPanel",
  component: ActivityPanel,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="w-[400px] max-w-full border border-solid border-line bg-surface">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof ActivityPanel>;

const ago = (seconds: number) => Date.now() - seconds * 1000;
/** Une heure d'un jour à venir : 0, aujourd'hui. */
const on = (days: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.setHours(hour, minute, 0, 0);
};

const FILES: FileThumbnailItem[] = [
  { id: "a", name: "Tri de la semaine.xlsx", onPress: fn() },
  { id: "b", name: "Réponses.docx", onPress: fn() },
];

const UPCOMING: UpcomingRun[] = [
  { id: "sorting", title: "Trier la boîte", at: on(1, 8), onRun: fn(), onOpen: fn() },
  { id: "report", title: "Préparer le point de la semaine", at: on(0, 23, 59), onRun: fn(), onOpen: fn() },
  { id: "arrival", title: "Ranger les pièces jointes", meta: "À l'arrivée", onRun: fn() },
];

const titles = (canvasElement: HTMLElement) =>
  within(within(canvasElement).getByRole("list", { name: "En cours et à venir" }))
    .getAllByRole("listitem")
    .map((row) => row.querySelector(".truncate")!.textContent);

/** Le suivi d'un agent : une tâche en cours, puis ce qui arrive, du plus proche au plus lointain, puis les fichiers. */
export const UnAgent: Story = {
  args: {
    tasks: [{ id: "1", title: "Répondre à trois messages", startedAt: ago(133), onStop: fn(), onOpen: fn() }],
    upcoming: UPCOMING,
    files: FILES,
  },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    await expect(titles(canvasElement)).toEqual(["Répondre à trois messages", "Préparer le point de la semaine", "Trier la boîte", "Ranger les pièces jointes"]);
    await expect(c.getByText("23:59")).toBeVisible();
    await expect(c.getByText("demain 8:00")).toBeVisible();
    await expect(c.getByText("À l'arrivée")).toBeVisible();
    await expect(canvasElement.querySelectorAll('[data-marker="running"]')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('[data-marker="waiting"]')).toHaveLength(3);
    await userEvent.click(c.getByRole("button", { name: "Arrêter Répondre à trois messages" }));
    await expect(args.tasks![0]!.onStop).toHaveBeenCalledOnce();
    await expect(args.tasks![0]!.onOpen).not.toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Lancer maintenant : Trier la boîte" }));
    await expect(UPCOMING[0]!.onRun).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Trier la boîte" }));
    await expect(UPCOMING[0]!.onOpen).toHaveBeenCalledOnce();
    await userEvent.click(within(c.getByRole("list", { name: "Fichiers produits" })).getByRole("button", { name: "Réponses.docx" }));
    await expect(FILES[1]!.onPress).toHaveBeenCalledOnce();
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth);
  },
};

const agent = (Icon: typeof Copy) => <Icon />;

/** Un assistant suit plusieurs agents : leurs icônes, trois automatisations au plus, et toujours celles en échec. */
export const PlusieursAgents: Story = {
  args: {
    tasks: [
      { id: "1", title: "Répondre à trois messages", icon: agent(Mail), startedAt: ago(133), onStop: fn() },
      { id: "2", title: "Relire le module de facturation", step: "Lit total.ts", icon: agent(Copy), startedAt: ago(12), onStop: fn() },
    ],
    upcoming: [
      { id: "a", title: "Trier la boîte", at: on(1, 8), icon: agent(Mail) },
      { id: "b", title: "Point des tickets", at: on(1, 9), icon: agent(Copy) },
      { id: "c", title: "Ranger les factures", at: on(2, 9), icon: agent(Mail) },
      { id: "d", title: "Sauvegarder les notes", at: on(3, 9), icon: agent(Copy) },
      { id: "e", title: "Relever les prix", at: on(20, 9), icon: agent(Copy), error: "Le site n'a pas répondu" },
    ],
    maxUpcoming: 3,
    onSeeAllUpcoming: fn(),
    files: FILES,
    history: [{ id: "h", title: "cargo build", startedAt: ago(200), endedAt: ago(195), status: "error" }],
  },
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    await expect(titles(canvasElement)).toEqual([
      "Répondre à trois messages",
      "Relire le module de facturation",
      "Trier la boîte",
      "Point des tickets",
      "Ranger les factures",
      "Relever les prix",
    ]);
    await expect(c.getByText("Le site n'a pas répondu")).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll("[data-marker]")).toHaveLength(0);
    await userEvent.click(c.getByRole("button", { name: "Tout voir" }));
    await expect(args.onSeeAllUpcoming).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: /1 terminée/ }));
    await expect(c.getByText("cargo build")).toBeVisible();
  },
};

/** Rien en cours, rien à venir, aucun fichier. Une panne écrite par l'app remplace la phrase. */
export const Vide: Story = {
  render: () => (
    <>
      <ActivityPanel />
      <ActivityPanel notice={<Alert tone="danger">Le suivi n'a pas pu être lu.</Alert>} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByText("Rien pour l'instant")).toHaveLength(1);
    await expect(c.getByText("Le suivi n'a pas pu être lu.")).toBeVisible();
    await expect(c.queryByRole("list")).not.toBeInTheDocument();
  },
};

/** Une tâche finit : sa ligne part, son fichier se pose, le reste glisse. */
export const UnFichierArrive: Story = {
  render: () => {
    const [done, setDone] = useState(false);
    const props: ActivityPanelProps = {
      tasks: done ? [] : [{ id: "1", title: "Préparer le devis", startedAt: ago(42), onStop: fn() }],
      upcoming: UPCOMING,
      files: done ? [{ id: "new", name: "Devis Vega.pdf", onPress: fn() }, ...FILES] : FILES,
    };
    return (
      <>
        <ActivityPanel {...props} />
        <div className="p-3">
          <Button size="sm" onPress={() => setDone(!done)}>
            Finir la tâche
          </Button>
        </div>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const names = () => within(c.getByRole("list", { name: "Fichiers produits" })).getAllByRole("button").map((b) => b.textContent);
    await expect(names()).toHaveLength(2);
    await userEvent.click(c.getByRole("button", { name: "Finir la tâche" }));
    await waitFor(() => expect(names()[0]).toBe("Devis Vega.pdf"));
    await expect(c.queryByText("Préparer le devis")).not.toBeInTheDocument();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const motion = (id: string) => canvasElement.querySelector(`[data-motion-id="${id}"]`)!.getAnimations().length;
      await expect(motion("new")).toBe(1);
      await expect(motion("run:report")).toBe(1);
    }
    await waitFor(() => expect(canvasElement.getAnimations({ subtree: true }).filter((a) => a.playState === "running")).toHaveLength(0));
  },
};
