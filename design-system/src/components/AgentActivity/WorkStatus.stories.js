import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { WorkStatus } from "./WorkStatus";
const meta = {
    title: "Composants/AgentActivity/WorkStatus",
    component: WorkStatus,
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "max-w-[760px] bg-surface p-4", children: Story() })],
};
export default meta;
/** Les cinq étapes. */
export const Etapes = {
    render: () => {
        const start = Date.now() - 12000;
        return (_jsxs(_Fragment, { children: [_jsx(WorkStatus, { phase: "thinking", startedAt: start }), _jsx(WorkStatus, { phase: "tool", toolName: "npm test", startedAt: start }), _jsx(WorkStatus, { phase: "writing", startedAt: start }), _jsx(WorkStatus, { phase: "approval", startedAt: start }), _jsx(WorkStatus, { startedAt: Date.now() - 125000 })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("Outil en cours : npm test")).toBeInTheDocument();
        await expect(c.getAllByRole("timer")[0]).toHaveTextContent(/^depuis 1[23] s$/);
        await expect(c.getAllByRole("timer")[4]).toHaveTextContent(/^depuis 2 min [56] s$/);
    },
};
/** Seul le libellé est dans la région polie : il est lu quand il change, pas à chaque seconde. */
export const Annonce = {
    render: () => {
        const [phase, setPhase] = useState("thinking");
        return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => setPhase("writing"), children: "R\u00E9diger" }), _jsx(WorkStatus, { phase: phase, startedAt: Date.now() })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const status = c.getByRole("status");
        await expect(status).toHaveTextContent(/^Réflexion en cours$/);
        const timer = c.getByRole("timer");
        const first = timer.textContent;
        await waitFor(() => expect(timer.textContent).not.toBe(first), { timeout: 2500 });
        await expect(status).toHaveTextContent(/^Réflexion en cours$/);
        await userEvent.click(c.getByRole("button", { name: "Rédiger" }));
        await expect(status).toHaveTextContent(/^Rédaction en cours$/);
    },
};
