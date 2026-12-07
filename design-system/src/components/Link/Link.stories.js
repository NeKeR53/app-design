import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, userEvent, within } from "storybook/test";
import { Link } from "./Link";
const meta = {
    title: "Composants/Link",
    component: Link,
    parameters: { layout: "padded" },
};
export default meta;
/** Toujours souligné, en `--accent-text` (D-167). */
export const ParDefaut = {
    render: () => (_jsxs("p", { className: "text-md text-fg", children: ["Voir la ", _jsx(Link, { href: "#procedure", children: "proc\u00E9dure de mise en ligne" }), " avant de publier."] })),
    play: async ({ canvasElement }) => {
        const link = within(canvasElement).getByRole("link", { name: "procédure de mise en ligne" });
        await expect(getComputedStyle(link).textDecorationLine).toContain("underline");
        await expect(link).toHaveAttribute("href", "#procedure");
        await expect(link).not.toHaveAttribute("target");
    },
};
/** Adresse externe : nouvel onglet, flèche, et texte caché « S'ouvre dans le navigateur ». */
export const Externe = {
    render: () => _jsx(Link, { href: "https://example.com/doc", children: "Cahier des charges" }),
    play: async ({ canvasElement }) => {
        const link = within(canvasElement).getByRole("link", { name: /Cahier des charges.*S'ouvre dans le navigateur/ });
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
        await expect(link.querySelector("svg")).not.toBeNull();
    },
};
/** `mailto:` et `tel:` : pas de nouvel onglet, pas de flèche, pas de « S'ouvre dans le navigateur ». */
export const Messagerie = {
    render: () => (_jsxs("p", { className: "text-md text-fg", children: ["\u00C9crire au ", _jsx(Link, { href: "mailto:support@example.com", children: "support" }), " ou appeler le ", _jsx(Link, { href: "tel:+33100000000", children: "01 00 00 00 00" }), "."] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        for (const name of ["support", "01 00 00 00 00"]) {
            const link = c.getByRole("link", { name });
            await expect(link).not.toHaveAttribute("target");
            await expect(link.querySelector("svg")).toBeNull();
            await expect(link.textContent).not.toMatch(/navigateur/);
        }
    },
};
/** Sans `href` : bouton à l'apparence de lien ; Entrée déclenche l'action. */
export const Action = {
    args: { onPress: fn() },
    render: (args) => (_jsxs("p", { className: "text-md text-fg", children: ["Identifiant gard\u00E9. ", _jsx(Link, { ...args, children: "Copier l'identifiant" })] })),
    play: async ({ canvasElement, args }) => {
        const btn = within(canvasElement).getByRole("button", { name: "Copier l'identifiant" });
        await expect(getComputedStyle(btn).textDecorationLine).toContain("underline");
        await userEvent.tab();
        await expect(btn).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(args.onPress).toHaveBeenCalledTimes(1);
    },
};
