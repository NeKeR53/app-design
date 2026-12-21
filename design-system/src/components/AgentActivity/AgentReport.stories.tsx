import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AttachmentChip } from "../AttachmentChip/AttachmentChip";
import { DiffStat } from "../DiffView/DiffView";
import { AgentReport, AgentReportBatch } from "./AgentReport";

const meta: Meta<typeof AgentReport> = {
  title: "Composants/AgentActivity/AgentReport",
  component: AgentReport,
  subcomponents: { AgentReportBatch },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-[760px] bg-surface p-4">{Story()}</div>],
  args: { agent: "Agent API", status: "success", durationMs: 65000, toolCount: 4 },
};
export default meta;
type Story = StoryObj<typeof AgentReport>;

/** Les quatre statuts, en couleur et en mot (D-447). */
export const Statuts: Story = {
  render: (args) => (
    <AgentReportBatch>
      <AgentReport {...args} status="success" summary="Terminé." />
      <AgentReport {...args} agent="Agent Site" status="partial" summary="À moitié." />
      <AgentReport {...args} agent="Agent Docs" status="failed" toolCount={1} summary="Échec." />
      <AgentReport {...args} agent="Agent Notes" status="stopped" durationMs={3000} toolCount={0} summary="Arrêté." />
    </AgentReportBatch>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("list", { name: "Comptes rendus de 4 agents" })).toBeInTheDocument();
    const tone = (word: string, token: string) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${token})`;
      document.body.append(probe);
      const want = getComputedStyle(probe).color;
      probe.remove();
      return expect(getComputedStyle(c.getByText(word)).color).toBe(want);
    };
    await tone("Réussi", "--success");
    await tone("Partiel", "--warning");
    await tone("Échec", "--danger");
    await tone("Arrêté", "--fg-3");
    await expect(c.getAllByRole("button")[0]).toHaveTextContent("Retour de Agent API · Réussi · 1 min 5 s · 4 outils");
    // Lot sans cadre : pas de bord autour de la liste.
    await expect(getComputedStyle(c.getByRole("list", { name: /Comptes rendus/ })).borderTopWidth).toBe("0px");
  },
};

/** Heure de fin au bout de la ligne, comme un message entre agents (D-709). */
export const AvecHeure: Story = {
  args: { time: "09:02", dateTime: "2026-12-21T09:02:00.000Z", summary: "Terminé." },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("09:02").tagName).toBe("TIME");
    await expect(c.getByRole("button")).toHaveTextContent("Retour de Agent API · Réussi · 1 min 5 s · 4 outils09:02");
  },
};

const openAgent = fn();
const resume = fn();
const openPr = fn();

/** Dépliée : bilan, questions, commits et PR, pièces, modifications, « Ouvrir l'agent », « Reprendre » avec sa note. */
export const Deplie: Story = {
  args: {
    status: "partial",
    summary: "Validation ajoutée côté API ; le test de bout en bout reste à écrire.",
    questions: [{ id: "q1", audience: "À demander à l'utilisateur", text: "Faut-il refuser une date passée ou la ramener à aujourd'hui ?" }],
    commits: [{ sha: "a1b2c3d4e5f6", message: "fix(api): valider les dates" }],
    pullRequests: [{ id: "128", title: "Valider les dates de réservation", onPress: openPr }],
    artifacts: <AttachmentChip kind="file" name="rapport-tests.txt" />,
    changes: <DiffStat added={12} removed={3} />,
    onOpenAgent: openAgent,
    onResume: resume,
    resumeNote: "Il repart là où il s'est arrêté et rend compte à l'agent principal.",
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button", { name: /Retour de Agent API/ });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    row.focus();
    await userEvent.keyboard("{Enter}");
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(c.getByText("Questions à résoudre")).toBeInTheDocument();
    await expect(c.getByText("a1b2c3d")).toBeInTheDocument();
    await expect(c.getByRole("list", { name: "Commits et pull requests" })).toBeInTheDocument();
    await expect(c.getByRole("group", { name: "Pièces produites" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Valider les dates de réservation" }));
    await expect(openPr).toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir l'agent" }));
    await expect(openAgent).toHaveBeenCalled();
    const again = c.getByRole("button", { name: "Reprendre : Il repart là où il s'est arrêté et rend compte à l'agent principal." });
    await userEvent.click(again);
    await expect(resume).toHaveBeenCalled();
  },
};

/** Sans contenu ni action, la ligne n'est pas repliable. */
export const LigneSeule: Story = {
  render: () => <AgentReport agent="Agent Notes" status="stopped" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button")).toBeNull();
    await expect(c.getByText("Arrêté")).toBeInTheDocument();
  },
};
