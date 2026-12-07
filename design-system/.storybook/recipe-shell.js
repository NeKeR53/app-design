import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AppShell } from "../src/patterns/AppShell/AppShell";
import { Sidebar } from "../src/patterns/Sidebar/Sidebar";
import { Activity, Book, Home, Inbox, Package, Users } from "./story-icons";
/** Efface ce que les stories ont mémorisé (sidebar, panneau, filtres) : chaque recette part du même état. */
export function resetStoredState() {
    for (const k of Object.keys(localStorage))
        if (k.startsWith("storybook:"))
            localStorage.removeItem(k);
}
export function RecipeShell({ page, queueCount = 9, children, ...shell }) {
    return (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { ...shell, sidebar: _jsxs(Sidebar, { selectedId: page, onSelectionChange: () => undefined, account: _jsx(Sidebar.Account, { name: "Camille Martin", detail: "Administratrice", onSettings: () => undefined }), children: [_jsx(Sidebar.Item, { id: "ventes", icon: _jsx(Home, {}), label: "Ventes", tabbar: true }), _jsx(Sidebar.Item, { id: "demandes", icon: _jsx(Inbox, {}), label: "Demandes", ...(queueCount ? { count: queueCount } : {}), tabbar: true }), _jsx(Sidebar.Item, { id: "contacts", icon: _jsx(Users, {}), label: "Contacts", tabbar: true }), _jsx(Sidebar.Item, { id: "catalogue", icon: _jsx(Package, {}), label: "Catalogue", tabbar: true }), _jsx(Sidebar.Item, { id: "suivi", icon: _jsx(Activity, {}), label: "Suivi", tabbar: true }), _jsx(Sidebar.Item, { id: "documentation", icon: _jsx(Book, {}), label: "Documentation" })] }), children: children }) }));
}
