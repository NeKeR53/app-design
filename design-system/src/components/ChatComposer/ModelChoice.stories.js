import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ChatComposer } from "./ChatComposer";
import { ChatOptionButton, ChatOptions } from "./ChatOptions";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { UsageRing } from "../UsageRing/UsageRing";
const meta = {
    title: "Simulations/Choix du modèle (D-450)",
    parameters: { layout: "padded" },
};
export default meta;
const PROVIDERS = [
    {
        id: "alpha",
        label: "Fournisseur A",
        models: [
            { id: "grand", name: "Modèle grand", efforts: ["low", "medium", "high", "xhigh"] },
            { id: "moyen", name: "Modèle moyen", efforts: ["low", "medium", "high"] },
            { id: "petit", name: "Modèle petit", efforts: [] },
        ],
    },
    {
        id: "beta",
        label: "Fournisseur B",
        models: [
            { id: "b1", name: "Modèle B1", efforts: ["low", "medium", "high"] },
            { id: "b2", name: "Modèle B2", efforts: [] },
        ],
    },
    { id: "gamma", label: "Fournisseur C", models: [{ id: "local", name: "Modèle local", efforts: [] }] },
];
const EFFORT = { "": "Par défaut", low: "Faible", medium: "Moyen", high: "Élevé", xhigh: "Très élevé" };
/** Clé d'un élément de modèle : fournisseur et modèle (vide : modèle par défaut du fournisseur). */
const keyOf = (provider, model) => `${provider}:${model ?? ""}`;
function find(choice) {
    const provider = PROVIDERS.find((p) => p.id === choice.provider);
    const model = provider.models.find((m) => m.id === choice.model);
    return { provider, model, efforts: model?.efforts ?? [] };
}
function ModelChoice({ initial, providerLocked = false, modelsError }) {
    const [choice, setChoice] = useState(initial);
    const [shown, setShown] = useState(0);
    const { provider, model, efforts } = find(choice);
    const modelName = model?.name ?? provider.label;
    const effortText = choice.effort ? EFFORT[choice.effort] : "Effort par défaut";
    const pick = (keys) => {
        const [next] = [...keys];
        if (next === undefined)
            return;
        const [p, m] = String(next).split(":");
        const target = PROVIDERS.find((x) => x.id === p).models.find((x) => x.id === m);
        // Changer de modèle garde l'effort s'il existe pour le nouveau modèle, sinon « Par défaut » (D-450).
        setChoice((c) => ({ provider: p, model: m || null, effort: target?.efforts.includes(c.effort) ? c.effort : "" }));
    };
    const section = (p) => (_jsx(DropdownMenu.Section, { title: p.label, selectionMode: "single", selectedKeys: [keyOf(choice.provider, choice.model)], onSelectionChange: pick, children: modelsError && p.id === choice.provider
            ? [
                ...(model ? [_jsx(DropdownMenu.Item, { id: keyOf(p.id, model.id), label: model.name }, "current")] : []),
                _jsx(DropdownMenu.Item, { id: "error", label: "Autres mod\u00E8les indisponibles", disabledReason: modelsError }, "error"),
            ]
            : [
                _jsx(DropdownMenu.Item, { id: keyOf(p.id, null), label: "Par d\u00E9faut" }, "default"),
                ...p.models.map((m) => _jsx(DropdownMenu.Item, { id: keyOf(p.id, m.id), label: m.name }, m.id)),
            ] }, p.id));
    return (_jsxs(_Fragment, { children: [_jsxs(DropdownMenu, { label: "Mod\u00E8le de l'agent", placement: "top end", trigger: _jsx(ChatOptionButton, { label: modelName, "aria-label": `${modelName} : modèle de l'agent` }), children: [providerLocked ? section(provider) : PROVIDERS.map(section), providerLocked && (_jsx(DropdownMenu.Section, { title: "Autres fournisseurs", children: PROVIDERS.filter((p) => p.id !== provider.id).map((p) => (_jsx(DropdownMenu.Item, { id: `other:${p.id}`, label: p.label, disabledReason: "Nouvelle conversation pour changer de fournisseur." }, p.id))) })), _jsx(DropdownMenu.Separator, {}), _jsx(DropdownMenu.Item, { label: "Choisir les mod\u00E8les affich\u00E9s\u2026", onAction: () => setShown((n) => n + 1) })] }), efforts.length > 0 && (_jsx(DropdownMenu, { label: "Effort", placement: "top end", trigger: _jsx(ChatOptionButton, { label: effortText, "aria-label": `${effortText} : effort` }), children: _jsx(DropdownMenu.Section, { title: "Effort", selectionMode: "single", selectedKeys: [choice.effort || "default"], onSelectionChange: (keys) => {
                        const [next] = [...keys];
                        if (next !== undefined)
                            setChoice((c) => ({ ...c, effort: next === "default" ? "" : String(next) }));
                    }, children: ["", ...efforts].map((e) => (_jsx(DropdownMenu.Item, { id: e || "default", label: EFFORT[e] }, e || "default"))) }) })), shown > 0 && _jsx("span", { className: "sr-only", children: "R\u00E9glages des mod\u00E8les affich\u00E9s ouverts" })] }));
}
function Frame(props) {
    return (_jsxs("div", { className: "mx-auto flex max-w-[760px] flex-col", style: { paddingTop: 400 }, children: [_jsx(ChatComposer, { label: "Message", placeholder: "\u00C9crire \u00E0 l'agent\u2026", onSubmit: () => { } }), _jsxs(ChatOptions, { label: "R\u00E9glages de la conversation", start: _jsx("span", { children: "3 fichiers modifi\u00E9s" }), children: [_jsx(ChatOptionButton, { label: "Accord pour les commandes" }), _jsx(ModelChoice, { ...props }), _jsx(UsageRing, { value: 32, label: "Contexte" })] })] }));
}
const body = () => within(document.body);
/** Conversation commencée : fournisseur fixé, les autres en une ligne inactive chacun. */
export const Conversation = {
    render: () => _jsx(Frame, { initial: { provider: "alpha", model: "grand", effort: "high" }, providerLocked: true }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const modelButton = c.getByRole("button", { name: "Modèle grand : modèle de l'agent" });
        await expect(c.getByRole("button", { name: "Élevé : effort" })).toBeInTheDocument();
        await userEvent.click(modelButton);
        const menu = await body().findByRole("menu");
        // Un autre fournisseur : atteint, inactif, le menu reste ouvert.
        const other = within(menu).getByRole("menuitem", { name: "Fournisseur B" });
        await expect(other).toHaveAttribute("aria-disabled", "true");
        await userEvent.click(other);
        await expect(body().getByRole("menu")).toBeInTheDocument();
        // Modèle moyen : l'effort « Élevé » existe, il reste.
        await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Modèle moyen" }));
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
        await expect(c.getByRole("button", { name: "Élevé : effort" })).toBeInTheDocument();
        // Modèle petit : un seul niveau, la pastille d'effort disparaît.
        await userEvent.click(c.getByRole("button", { name: "Modèle moyen : modèle de l'agent" }));
        await userEvent.click(await body().findByRole("menuitemradio", { name: "Modèle petit" }));
        await waitFor(() => expect(c.queryByRole("button", { name: /: effort$/ })).toBeNull());
    },
};
/** Menu d'effort : « Par défaut » d'abord, puis les seuls niveaux du modèle ; au défaut, « Effort par défaut ». */
export const Effort = {
    render: () => _jsx(Frame, { initial: { provider: "alpha", model: "moyen", effort: "medium" }, providerLocked: true }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Moyen : effort" }));
        const menu = await body().findByRole("menu");
        const names = within(menu).getAllByRole("menuitemradio").map((x) => x.textContent?.trim());
        await expect(names).toEqual(["Par défaut", "Faible", "Moyen", "Élevé"]);
        await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Par défaut" }));
        await expect(await c.findByRole("button", { name: "Effort par défaut : effort" })).toBeInTheDocument();
    },
};
/** Conversation vide : tous les fournisseurs, une section chacun ; choisir un modèle d'un autre fournisseur change le fournisseur. */
export const NouvelleConversation = {
    render: () => _jsx(Frame, { initial: { provider: "alpha", model: "grand", effort: "high" } }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Modèle grand : modèle de l'agent" }));
        await userEvent.click(await body().findByRole("menuitemradio", { name: "Modèle B1" }));
        await expect(await c.findByRole("button", { name: "Modèle B1 : modèle de l'agent" })).toBeInTheDocument();
        await expect(c.getByRole("button", { name: "Élevé : effort" })).toBeInTheDocument();
    },
};
/** Liste des modèles en erreur : le modèle choisi reste coché, une ligne inactive dit l'erreur. */
export const ListeEnErreur = {
    render: () => (_jsx(Frame, { initial: { provider: "alpha", model: "grand", effort: "high" }, providerLocked: true, modelsError: "Le fournisseur ne r\u00E9pond pas. Rouvrez le menu pour r\u00E9essayer." })),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Modèle grand : modèle de l'agent" }));
        const menu = await body().findByRole("menu");
        await expect(within(menu).getByRole("menuitemradio", { name: "Modèle grand" })).toHaveAttribute("aria-checked", "true");
        await expect(within(menu).getByText("Le fournisseur ne répond pas. Rouvrez le menu pour réessayer.")).toBeInTheDocument();
    },
};
