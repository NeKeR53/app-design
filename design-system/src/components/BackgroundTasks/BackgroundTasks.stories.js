import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ActivityGroup } from "../AgentActivity/AgentActivity";
import { Code } from "../Code/Code";
import { BackgroundTasks } from "./BackgroundTasks";
const meta = {
    title: "Composants/BackgroundTasks",
    component: BackgroundTasks,
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "w-[320px] bg-surface p-4", children: Story() })],
};
export default meta;
const ago = (seconds) => Date.now() - seconds * 1000;
/** Trois tâches en cours : la durée avance chaque seconde. */
export const EnCours = {
    args: {
        tasks: [
            { id: "1", kind: "command", title: "npm run dev -- --port 5173 --host 127.0.0.1", startedAt: ago(60), onStop: () => undefined },
            { id: "2", kind: "agent", title: "Relire le module de facturation", startedAt: ago(12), onStop: () => undefined },
            { id: "3", kind: "command", title: "cargo build --release", startedAt: ago(3725) },
        ],
        finished: 82,
        failed: 3,
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const [one, two, three] = c.getAllByRole("timer");
        await expect(one).toHaveTextContent(/^1 min [01] s$/);
        await expect(three).toHaveTextContent(/^1 h 2 min [56] s$/);
        const first = two.textContent;
        await waitFor(() => expect(two.textContent).not.toBe(first), { timeout: 2500 });
        // Sans onStop, pas de bouton.
        await expect(c.getAllByRole("button")).toHaveLength(2);
    },
};
/** Le bouton d'arrêt est visible sans survol ; il attend la promesse de l'app. */
export const Arret = {
    render: () => {
        const [tasks, setTasks] = useState([
            {
                id: "1",
                kind: "command",
                title: "python serveur.py",
                startedAt: ago(30),
                onStop: () => new Promise((resolve) => setTimeout(() => {
                    setTasks([]);
                    resolve();
                }, 300)),
            },
        ]);
        return _jsx(BackgroundTasks, { tasks: tasks, finished: tasks.length ? 0 : 1 });
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const stop = c.getByRole("button", { name: "Arrêter python serveur.py" });
        await expect(stop).toBeVisible();
        await userEvent.click(stop);
        await waitFor(() => expect(c.queryByRole("button")).not.toBeInTheDocument());
        await expect(c.getByText("1 terminée")).toBeInTheDocument();
    },
};
/** Résumé : terminées à gauche, échecs en rouge à droite. */
export const Resume = {
    args: { tasks: [], finished: 82, failed: 3 },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("82 terminées")).toBeInTheDocument();
        const failed = c.getByText("3 en échec");
        await expect(failed.className).toContain("text-danger");
        await expect(c.queryByRole("list")).not.toBeInTheDocument();
    },
};
/** Rien en cours ni fini. */
export const Vide = {
    args: { tasks: [] },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByText("Aucune tâche en cours")).toBeInTheDocument();
    },
};
/** L'appel à onStop. */
export const AppelArret = {
    args: { tasks: [{ id: "1", kind: "agent", title: "Sous-agent", startedAt: ago(5), onStop: fn() }] },
    play: async ({ args, canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Arrêter Sous-agent" }));
        await expect(args.tasks[0]?.onStop).toHaveBeenCalledOnce();
    },
};
/** Étape en cours sous le libellé ; la ligne se déplie sur le déroulé fourni par l'app, l'arrêt reste à part. */
export const Deroule = {
    args: {
        tasks: [
            {
                id: "1",
                kind: "agent",
                title: "Relire le module de facturation",
                step: "Lit src/factures/total.ts",
                startedAt: ago(42),
                onStop: fn(),
                detail: (_jsx(ActivityGroup, { groupAbove: 10, items: [
                        { id: "a", kind: "search", verb: "Recherché", object: "arrondi" },
                        { id: "b", kind: "read", verb: "Lu", object: "total.ts", status: "running" },
                    ] })),
            },
            { id: "2", kind: "command", title: "npm run dev", startedAt: ago(70), onStop: fn(), detail: _jsx(Code, { block: true, children: "ready in 312 ms" }) },
        ],
    },
    play: async ({ args, canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("Lit src/factures/total.ts")).toBeVisible();
        await expect(c.queryByText("total.ts")).not.toBeInTheDocument();
        const row = c.getByRole("button", { name: "Relire le module de facturation, Lit src/factures/total.ts" });
        await expect(row).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(row);
        await expect(row).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByText("total.ts")).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Arrêter Relire le module de facturation" }));
        await expect(args.tasks[0]?.onStop).toHaveBeenCalledOnce();
        await expect(row).toHaveAttribute("aria-expanded", "true");
        row.focus();
        await userEvent.keyboard("{Enter}");
        await expect(c.queryByText("total.ts")).not.toBeInTheDocument();
    },
};
/** Le résumé se déplie sur les tâches finies, avec leur issue et leur durée figée. */
export const Historique = {
    args: {
        tasks: [],
        history: [
            { id: "1", kind: "agent", title: "Chercher les doublons", startedAt: ago(90), endedAt: ago(30), detail: _jsx("p", { children: "3 doublons trouv\u00E9s" }) },
            { id: "2", kind: "command", title: "cargo build", startedAt: ago(200), endedAt: ago(195), status: "error" },
            { id: "3", kind: "command", title: "npm run dev", startedAt: ago(500), endedAt: ago(490), status: "stopped" },
        ],
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const summary = c.getByRole("button", { name: /3 terminées/ });
        await expect(summary).toHaveTextContent("1 en échec");
        await expect(c.queryByText("cargo build")).not.toBeInTheDocument();
        await userEvent.click(summary);
        await expect(c.getAllByRole("listitem")).toHaveLength(3);
        await expect(c.getByText(/En échec/)).toBeVisible();
        await expect(c.getByText(/Arrêtée/)).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Chercher les doublons" }));
        await expect(c.getByText("3 doublons trouvés")).toBeVisible();
    },
};
/** La ligne ouvre la tâche ailleurs : pas de chevron, l'arrêt reste à part, les finies s'ouvrent aussi. */
export const Ouverture = {
    args: {
        tasks: [{ id: "1", kind: "command", title: "npm run dev", step: "Prêt", startedAt: ago(70), onStop: fn(), onOpen: fn(), detail: _jsx("p", { children: "ignor\u00E9" }) }],
        history: [{ id: "2", kind: "agent", title: "Chercher les doublons", startedAt: ago(90), endedAt: ago(30), onOpen: fn() }],
    },
    play: async ({ args, canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("button", { name: "npm run dev, Prêt" });
        await expect(row).toHaveAttribute("aria-haspopup", "dialog");
        await expect(row).not.toHaveAttribute("aria-expanded");
        await userEvent.click(row);
        await expect(args.tasks[0]?.onOpen).toHaveBeenCalledOnce();
        await expect(c.queryByText("ignoré")).not.toBeInTheDocument();
        await userEvent.click(c.getByRole("button", { name: "Arrêter npm run dev" }));
        await expect(args.tasks[0]?.onOpen).toHaveBeenCalledOnce();
        await userEvent.click(c.getByRole("button", { name: /1 terminée/ }));
        await userEvent.click(c.getByRole("button", { name: "Chercher les doublons" }));
        await expect(args.history?.[0]?.onOpen).toHaveBeenCalledOnce();
    },
};
