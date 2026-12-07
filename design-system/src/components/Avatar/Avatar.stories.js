import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Avatar, initials } from "./Avatar";
const meta = {
    title: "Composants/Avatar",
    component: Avatar,
    parameters: { layout: "padded" },
    args: { name: "Camille Martin" },
};
export default meta;
const PHOTO = "data:image/svg+xml;utf8," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#94a3b8"/><circle cx="16" cy="13" r="6" fill="#e2e8f0"/></svg>');
export const ParDefaut = {
    play: async ({ canvasElement }) => {
        const av = within(canvasElement).getByRole("img", { name: "Camille Martin" });
        await expect(av).toHaveTextContent("CM");
    },
};
/** Trois tailles : 24, 32 et 40 px (D-163). */
export const Tailles = {
    render: () => (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Avatar, { name: "Camille Martin", size: "sm" }), _jsx(Avatar, { name: "Camille Martin", size: "md" }), _jsx(Avatar, { name: "Camille Martin", size: "lg" })] })),
    play: async ({ canvasElement }) => {
        const sizes = within(canvasElement)
            .getAllByRole("img")
            .map((e) => Math.round(e.getBoundingClientRect().width));
        await expect(sizes).toEqual([24, 32, 40]);
    },
};
/** Initiales : premier et dernier mot qui commencent par une lettre ; « ? » sinon (D-163). */
export const Initiales = {
    render: () => (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Avatar, { name: "Jean-Baptiste de la Tour" }), _jsx(Avatar, { name: "Martin 5" }), _jsx(Avatar, { name: "2024" }), _jsx(Avatar, { name: "\u00E9lodie" })] })),
    play: async () => {
        await expect(initials("Jean-Baptiste de la Tour")).toBe("JT");
        await expect(initials("Martin 5")).toBe("M");
        await expect(initials("2024")).toBe("?");
        await expect(initials("élodie")).toBe("É");
    },
};
/** Image fournie ; une image qui ne charge pas laisse la place aux initiales. */
export const Image = {
    render: () => (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Avatar, { name: "Hugo Petit", src: PHOTO }), _jsx(Avatar, { name: "L\u00E9a Garnier", src: "data:image/png;base64,invalide" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("img", { name: "Hugo Petit" }).querySelector("img")).not.toBeNull();
        await waitFor(() => expect(c.getByRole("img", { name: "Léa Garnier" })).toHaveTextContent("LG"));
    },
};
/** Au clic (D-552) : bouton rond, sans fond au survol ni à la pression ; Entrée lance l'action. */
export const AuClic = {
    args: { name: "Camille Martin", size: "sm", label: "Responsable : Camille Martin, changer", onPress: fn() },
    play: async ({ args, canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Responsable : Camille Martin, changer" });
        await userEvent.hover(button);
        await expect(getComputedStyle(button).backgroundColor).toBe("rgba(0, 0, 0, 0)");
        await expect(getComputedStyle(button).borderRadius).not.toBe("0px");
        await userEvent.click(button);
        await expect(args.onPress).toHaveBeenCalledTimes(1);
        button.blur();
        await userEvent.tab();
        await userEvent.keyboard("{Enter}");
        await expect(args.onPress).toHaveBeenCalledTimes(2);
    },
};
