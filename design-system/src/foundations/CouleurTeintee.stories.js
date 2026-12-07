import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import { contrast } from "../lib/color";
import { HUES, hueOf } from "../lib/hue";
import { SocleProvider } from "../provider/SocleProvider";
import { AppShell } from "../patterns/AppShell/AppShell";
import { Sidebar } from "../patterns/Sidebar/Sidebar";
import { Avatar } from "../components/Avatar/Avatar";
import { Badge } from "../components/Badge/Badge";
import { Button } from "../components/Button/Button";
import { Card } from "../components/Card/Card";
import { ChatComposer } from "../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../components/ChatTranscript/ChatMessage";
import { WorkStatus } from "../components/AgentActivity/WorkStatus";
import { Table } from "../components/Table/Table";
import { Doc } from "../../.storybook/story-icons";
/** Couleur « teintée » (D-464 à D-469), à côté du rendu neutre. */
const meta = { title: "Fondations/Couleur teintée", parameters: { layout: "fullscreen" } };
export default meta;
const ROWS = [
    { id: "1", name: "Atelier Nord", tone: "success", state: "Actif" },
    { id: "2", name: "Maison Verte", tone: "info", state: "Nouveau" },
    { id: "3", name: "Studio Clair", tone: "warning", state: "À relancer" },
    { id: "4", name: "Presse Locale", tone: "danger", state: "En retard" },
    { id: "5", name: "Café Central", tone: "pending", state: "À valider" },
    { id: "6", name: "Librairie du Pont", tone: "neutral", state: "Archivé" },
];
const SECTIONS = [
    ["activity", "Activité", "blue"],
    ["clients", "Clients", "teal"],
    ["requests", "Demandes", "orange"],
    ["docs", "Documents", "violet"],
    ["sales", "Ventes", "green"],
    ["steel", "Archives", "steel"],
    ["pink", "Équipe", "pink"],
    ["red", "Alertes", "red"],
];
function Screen({ chat = false }) {
    const [page, setPage] = useState("clients");
    const current = SECTIONS.find((s) => s[0] === page) ?? SECTIONS[0];
    return (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: current[1], pageIcon: _jsx(Doc, {}), pageHue: current[2], history: false, sidebar: _jsx(Sidebar, { selectedId: page, onSelectionChange: setPage, account: _jsx(Sidebar.Account, { name: "Camille Roy", onSettings: () => { } }), children: SECTIONS.map(([id, label, hue]) => (_jsx(Sidebar.Item, { id: id, label: label, icon: _jsx(Doc, {}), hue: hue, ...(id === "requests" ? { count: 3 } : {}) }, id))) }), children: _jsx("div", { className: "flex flex-col gap-4 p-4", children: chat ? (_jsxs(_Fragment, { children: [_jsx(ChatMessage, { role: "user", children: "Ajoute un filtre par client." }), _jsx(WorkStatus, { phase: "thinking", startedAt: Date.now() - 9000 }), _jsx(ChatComposer, { label: "Message", defaultValue: "Garde aussi le tri", onSubmit: () => { } })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { variant: "primary", children: "Nouveau client" }), _jsx(Button, { children: "Importer" }), ROWS.map((r) => (_jsx(Avatar, { name: r.name, size: "sm" }, r.id)))] }), _jsx("div", { className: "grid grid-cols-3 gap-3", children: SECTIONS.slice(1, 4).map(([id, label, hue]) => (_jsx(Card, { title: label, icon: _jsx(Doc, {}), hue: hue, children: _jsx(Badge, { tone: "success", children: "\u00C0 jour" }) }, id))) }), _jsx(Table, { label: "Clients", rows: ROWS, selectionMode: "multiple", selectedKeys: ["2"], onSelectionChange: () => { }, columns: [
                                { id: "name", label: "Client" },
                                { id: "state", label: "Statut" },
                            ], renderCell: (r, c) => (c === "state" ? _jsx(Badge, { tone: r.tone, children: r.state }) : r.name) })] })) }) }) }));
}
const App = ({ color, children, accent = "#2563c4" }) => (_jsx(SocleProvider, { color: color, accent: accent, storageKey: "couleur-demo", density: "desktop", children: children }));
/* Le navigateur rend `color-mix` en oklab : on lit la couleur peinte. */
const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function rgb(color) {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
}
const css = (el) => getComputedStyle(el);
const root = () => document.documentElement;
export const Neutre = {
    render: () => (_jsx(App, { color: "neutral", children: _jsx(Screen, {}) })),
    play: async ({ canvasElement }) => {
        await expect(root().dataset.socleColor).toBeUndefined();
        // Sans `tinted`, la teinte ne se voit pas : l'icône garde la couleur de sa ligne.
        const icon = canvasElement.querySelector(".socle-hue");
        await expect(css(icon).color).toBe(css(icon.parentElement).color);
    },
};
export const Teintee = {
    render: () => (_jsx(App, { color: "tinted", children: _jsx(Screen, {}) })),
    play: async ({ canvasElement }) => {
        await waitFor(() => expect(root().dataset.socleColor).toBe("tinted"));
        // Le thème peut être forcé par la barre d'outils : on vérifie les deux modes.
        const before = root().dataset.theme;
        const button = within(canvasElement).getByRole("button", { name: "Nouveau client" });
        for (const mode of ["light", "dark"]) {
            root().dataset.theme = mode;
            const surface = rgb(css(root()).getPropertyValue("--surface").trim() ? css(canvasElement.querySelector("main").closest(".bg-surface")).backgroundColor : "#fff");
            const check = async (what, fg, bg, min) => expect(contrast(rgb(fg), typeof bg === "string" ? rgb(bg) : bg), `${mode} : ${what}`).toBeGreaterThanOrEqual(min);
            await waitFor(async () => {
                await check("bouton principal", css(button).color, css(button).backgroundColor, 4.5);
            });
            for (const b of canvasElement.querySelectorAll(".socle-badge"))
                await check(`statut ${b.dataset.tone}`, css(b).color, b.dataset.tone === "pending" ? surface : css(b).backgroundColor, 4.5);
            for (const a of canvasElement.querySelectorAll(".socle-avatar"))
                await check("avatar", css(a).color, css(a).backgroundColor, 4.5);
            const nav = canvasElement.querySelector("nav");
            for (const i of nav.querySelectorAll(".socle-hue")) {
                const row = i.closest("[role=row]");
                await check("icône de section", css(i).color, row.hasAttribute("data-selected") ? css(row).backgroundColor : css(nav).backgroundColor, 3);
            }
        }
        if (before)
            root().dataset.theme = before;
        else
            delete root().dataset.theme;
    },
};
export const Conversation = {
    render: () => (_jsx(App, { color: "tinted", children: _jsx(Screen, { chat: true }) })),
    play: async ({ canvasElement }) => {
        await waitFor(() => expect(root().dataset.socleColor).toBe("tinted"));
        const send = canvasElement.querySelector(".socle-send button");
        await waitFor(() => expect(contrast(rgb(css(send).color), rgb(css(send).backgroundColor))).toBeGreaterThanOrEqual(3));
    },
};
/** La même personne garde sa couleur ; chaque teinte existe. */
export const TeinteStable = {
    render: () => (_jsx(App, { color: "tinted", children: _jsxs("div", { className: "flex gap-2 bg-surface p-4", children: [_jsx(Avatar, { name: "Maison Verte" }), _jsx(Avatar, { name: " maison verte " })] }) })),
    play: async ({ canvasElement }) => {
        const [a, b] = [...canvasElement.querySelectorAll(".socle-avatar")];
        await expect(css(a).backgroundColor).toBe(css(b).backgroundColor);
        await expect(HUES).toContain(hueOf(""));
        for (const h of HUES)
            await expect(css(root()).getPropertyValue(`--hue-${h}`)).not.toBe("");
    },
};
