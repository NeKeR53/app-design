import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, userEvent, within } from "storybook/test";
import { AttachmentChip } from "../AttachmentChip/AttachmentChip";
import { DiffStat } from "../DiffView/DiffView";
import { AgentReport, AgentReportBatch } from "./AgentReport";
const meta = {
    title: "Composants/AgentActivity/AgentReport",
    component: AgentReport,
    subcomponents: { AgentReportBatch },
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "max-w-[760px] bg-surface p-4", children: Story() })],
    args: { agent: "Agent API", status: "success", durationMs: 65000, toolCount: 4 },
};
export default meta;
/** Les quatre statuts, en couleur et en mot (D-447). */
export const Statuts = {
    render: (args) => (_jsxs(AgentReportBatch, { children: [_jsx(AgentReport, { ...args, status: "success", summary: "Termin\u00E9." }), _jsx(AgentReport, { ...args, agent: "Agent Site", status: "partial", summary: "\u00C0 moiti\u00E9." }), _jsx(AgentReport, { ...args, agent: "Agent Docs", status: "failed", toolCount: 1, summary: "\u00C9chec." }), _jsx(AgentReport, { ...args, agent: "Agent Notes", status: "stopped", durationMs: 3000, toolCount: 0, summary: "Arr\u00EAt\u00E9." })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("list", { name: "Comptes rendus de 4 agents" })).toBeInTheDocument();
        const tone = (word, token) => {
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
const openAgent = fn();
const resume = fn();
const openPr = fn();
/** Dépliée : bilan, questions, commits et PR, pièces, modifications, « Ouvrir l'agent », « Reprendre » avec sa note. */
export const Deplie = {
    args: {
        status: "partial",
        summary: "Validation ajoutée côté API ; le test de bout en bout reste à écrire.",
        questions: [{ id: "q1", audience: "À demander à l'utilisateur", text: "Faut-il refuser une date passée ou la ramener à aujourd'hui ?" }],
        commits: [{ sha: "a1b2c3d4e5f6", message: "fix(api): valider les dates" }],
        pullRequests: [{ id: "128", title: "Valider les dates de réservation", onPress: openPr }],
        artifacts: _jsx(AttachmentChip, { kind: "file", name: "rapport-tests.txt" }),
        changes: _jsx(DiffStat, { added: 12, removed: 3 }),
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
export const LigneSeule = {
    render: () => _jsx(AgentReport, { agent: "Agent Notes", status: "stopped" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryByRole("button")).toBeNull();
        await expect(c.getByText("Arrêté")).toBeInTheDocument();
    },
};
