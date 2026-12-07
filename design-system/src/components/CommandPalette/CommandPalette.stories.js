import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { CommandPalette } from "./CommandPalette";
import { Button } from "../Button/Button";
import { Plus, Settings } from "../../icons";
const meta = {
    title: "Composants/CommandPalette",
    component: CommandPalette,
    parameters: { layout: "padded" },
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.includes("palette:"))
                localStorage.removeItem(k);
    },
};
export default meta;
const body = () => within(document.body);
const run = fn();
const searchProjects = fn(async (q) => {
    await new Promise((r) => setTimeout(r, 100));
    return ["Atlas", "Borée", "Calypso"].filter((n) => n.toLowerCase().includes(q.toLowerCase())).map((n) => ({ id: n, label: n, description: "Projet", onAction: () => run(n) }));
});
const GROUPS = [
    {
        id: "actions",
        title: "Actions",
        items: [
            { id: "new", label: "Nouveau projet", icon: _jsx(Plus, {}), shortcut: "Mod+N", onAction: () => run("new") },
            { id: "settings", label: "Ouvrir les réglages", icon: _jsx(Settings, {}), keywords: ["préférences"], onAction: () => run("settings") },
            { id: "theme", label: "Changer de thème", description: "Clair, sombre", onAction: () => run("theme") },
        ],
    },
    { id: "projects", title: "Projets", search: searchProjects },
];
function Demo() {
    const [open, setOpen] = useState(false);
    // L'app pose le raccourci (D-522).
    useEffect(() => {
        const onKey = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen(true);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { onPress: () => setOpen(true), children: "Ouvrir la palette" }), _jsx(CommandPalette, { isOpen: open, onOpenChange: setOpen, groups: GROUPS, historyKey: "story" })] }));
}
/**
 * Palette (D-522) : champ en tête, groupes, raccourcis affichés ; filtre sans casse ni accents (mots-clés compris) ;
 * recherche de l'app à partir de 2 caractères ; flèches et Entrée ; derniers choix en tête.
 */
export const ParDefaut = {
    beforeEach: () => {
        run.mockClear();
        searchProjects.mockClear();
    },
    render: () => _jsx(Demo, {}),
    play: async () => {
        await userEvent.keyboard("{Control>}k{/Control}");
        const field = await waitFor(() => body().getByRole("searchbox", { name: "Palette de commandes" }));
        await waitFor(() => expect(field).toHaveFocus());
        await expect(body().getByRole("option", { name: /Nouveau projet/ })).toHaveTextContent("N");
        await userEvent.keyboard("preferences");
        await waitFor(() => expect(body().getAllByRole("option")).toHaveLength(1));
        await userEvent.keyboard("{ArrowDown}{Enter}");
        await expect(run).toHaveBeenCalledWith("settings");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        // Recherche de l'app.
        await userEvent.keyboard("{Control>}k{/Control}");
        await waitFor(() => expect(body().getByRole("searchbox")).toHaveFocus());
        await userEvent.keyboard("bo");
        await waitFor(() => expect(body().getByRole("option", { name: /Borée/ })).toBeInTheDocument());
        await expect(searchProjects).toHaveBeenLastCalledWith("bo");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        // Derniers choix en tête, champ vide.
        await userEvent.keyboard("{Control>}k{/Control}");
        const recent = await waitFor(() => body().getByText("Récents"));
        await expect(recent).toBeInTheDocument();
        await expect(body().getAllByRole("option")[0]).toHaveTextContent("Ouvrir les réglages");
    },
};
/** Rien ne correspond : « Aucun résultat pour « … » ». */
export const AucunResultat = {
    render: () => _jsx(CommandPalette, { isOpen: true, onOpenChange: () => { }, groups: GROUPS.slice(0, 1) }),
    play: async () => {
        await waitFor(() => expect(body().getByRole("searchbox")).toHaveFocus());
        await userEvent.keyboard("zzz");
        await waitFor(() => expect(body().getByText(/Aucun résultat pour/)).toHaveTextContent("zzz"));
    },
};
