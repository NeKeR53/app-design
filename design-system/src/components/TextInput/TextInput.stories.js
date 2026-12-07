import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TextInput } from "./TextInput";
const meta = {
    title: "Composants/Champs/TextInput",
    component: TextInput,
    parameters: { layout: "padded" },
    args: { label: "Raison sociale", description: "Le nom officiel, tel qu'il figure sur le registre.", isRequired: true, width: "lg" },
};
export default meta;
export const ParDefaut = {};
/** Tous les états, côte à côte (D-130, D-131). */
export const Etats = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(TextInput, { label: "Par d\u00E9faut", placeholder: "Atelier Durand", width: "lg" }), _jsx(TextInput, { label: "Avec aide", isRequired: true, description: "Visible par toute l'\u00E9quipe.", width: "lg" }), _jsx(TextInput, { label: "En erreur", isRequired: true, defaultValue: "durand@", error: "Saisissez une adresse de la forme nom@domaine.fr.", width: "lg" }), _jsx(TextInput, { label: "Lecture seule", isRequired: true, isReadOnly: true, defaultValue: "7F3A-92C1", description: "Attribu\u00E9 automatiquement.", width: "md" }), _jsx(TextInput, { label: "D\u00E9sactiv\u00E9", isDisabled: true, defaultValue: "Atelier Durand", width: "lg" }), _jsx(TextInput, { label: "Libell\u00E9 masqu\u00E9", hideLabel: true, placeholder: "Libell\u00E9 masqu\u00E9 (lecteur d'\u00E9cran seulement)", width: "md" })] })),
};
/** Largeurs : xs 96, sm 160, md 240, lg 360, full (D-133). */
export const Largeurs = {
    render: () => (_jsx("div", { className: "flex flex-col gap-3", children: ["xs", "sm", "md", "lg", "full"].map((w) => (_jsx(TextInput, { label: `Largeur ${w}`, width: w, isRequired: true }, w))) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("textbox", { name: "Largeur md" }).getBoundingClientRect().width).toBe(240);
        await expect(c.getByRole("textbox", { name: "Largeur xs" }).getBoundingClientRect().width).toBe(96);
    },
};
/** L'erreur apparaît en quittant un champ modifié, jamais pendant la frappe (D-022, D-132). */
export const Verification = {
    render: () => _jsx(TextInput, { label: "Adresse e-mail", type: "email", isRequired: true, description: "Les factures partent \u00E0 cette adresse.", width: "lg" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: "Adresse e-mail" });
        await userEvent.type(input, "durand@");
        await expect(c.queryByText(/nom@domaine/)).toBeNull();
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Saisissez une adresse de la forme nom@domaine.fr.")).toBeVisible());
        await expect(input).toHaveAttribute("aria-invalid", "true");
        await expect(c.queryByText("Les factures partent à cette adresse.")).not.toBeVisible();
        await userEvent.clear(input);
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Renseignez « Adresse e-mail ».")).toBeVisible());
    },
};
/** `validate` : la phrase renvoyée s'affiche ; « (facultatif) » suit le libellé (D-022). */
export const ValidationPropre = {
    render: () => _jsx(TextInput, { label: "Code client", width: "sm", description: "Format CL-1234.", validate: (v) => (v && !/^CL-\d{4}$/.test(v) ? "Le code suit le format CL-1234." : null) }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("(facultatif)")).toBeVisible();
        await userEvent.type(c.getByRole("textbox"), "abc");
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Le code suit le format CL-1234.")).toBeVisible());
    },
};
function Form() {
    const [sent, setSent] = useState(false);
    return (_jsxs("form", { onSubmit: (e) => {
            e.preventDefault();
            setSent(true);
        }, className: "flex flex-col gap-4", children: [_jsx(TextInput, { label: "Raison sociale", name: "name", isRequired: true, width: "lg" }), _jsx(TextInput, { label: "Adresse e-mail", name: "mail", type: "email", isRequired: true, width: "lg" }), _jsx("button", { type: "submit", className: "w-fit", children: "Cr\u00E9er" }), sent && _jsx("output", { children: "Envoy\u00E9" })] }));
}
/** À l'envoi : erreurs affichées, focus sur le premier champ en erreur (D-132). */
export const Envoi = {
    render: () => _jsx(Form, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Créer" }));
        await waitFor(() => expect(c.getByText("Renseignez « Raison sociale ».")).toBeVisible());
        await expect(c.getByText("Renseignez « Adresse e-mail ».")).toBeVisible();
        await expect(c.getByRole("textbox", { name: /^Raison sociale/ })).toHaveFocus();
        await expect(c.queryByText("Envoyé")).toBeNull();
        await userEvent.type(c.getByRole("textbox", { name: /^Raison sociale/ }), "Atelier Durand");
        await userEvent.type(c.getByRole("textbox", { name: "Adresse e-mail" }), "contact@durand.fr");
        await userEvent.click(c.getByRole("button", { name: "Créer" }));
        await waitFor(() => expect(c.getByText("Envoyé")).toBeVisible());
    },
};
/** Une erreur de l'app s'affiche tout de suite (D-132). */
export const ErreurApp = {
    args: { label: "Identifiant", error: "Cet identifiant est déjà pris.", defaultValue: "durand", width: "md" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("Cet identifiant est déjà pris.")).toBeVisible();
        await expect(c.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    },
};
/** Lecture seule : le texte se sélectionne, la valeur ne change pas (D-131). */
export const LectureSeule = {
    args: { label: "Identifiant", isReadOnly: true, defaultValue: "7F3A-92C1", width: "md" },
    play: async ({ canvasElement }) => {
        const input = within(canvasElement).getByRole("textbox");
        await expect(input).toHaveAttribute("readonly");
        await userEvent.type(input, "zz");
        await expect(input).toHaveValue("7F3A-92C1");
    },
};
/** Limite dépassable : pas de `maxlength` natif ; au-delà, compteur en erreur, lu après une pause, envoi refusé (D-343). */
export const LimiteDepassable = {
    render: () => {
        function Demo() {
            const [sent, setSent] = useState(false);
            return (_jsxs("form", { onSubmit: (e) => {
                    e.preventDefault();
                    setSent(true);
                }, className: "flex flex-col gap-4", children: [_jsx(TextInput, { label: "Code court", name: "code", maxLength: 10, width: "lg" }), _jsx("button", { type: "submit", className: "w-fit", children: "Cr\u00E9er" }), sent && _jsx("output", { children: "Envoy\u00E9" })] }));
        }
        return _jsx(Demo, {});
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /Code court/ });
        await expect(input).not.toHaveAttribute("maxlength");
        // Sous la limite : pas de compteur (TextInput n'en a pas).
        await userEvent.type(input, "ABCDEFGH");
        await expect(c.queryByText(/en trop/)).toBeNull();
        await userEvent.paste("IJKLMN");
        await expect(input).toHaveValue("ABCDEFGHIJKLMN");
        const counter = c.getByText("4 caractères en trop");
        await expect(counter).toHaveClass("text-danger");
        await expect(input.getAttribute("aria-describedby")).toContain(counter.id);
        // Lu une fois, dans une seule zone polie, après 1 s sans frappe.
        const live = canvasElement.querySelectorAll('[aria-live="polite"]');
        await expect(live).toHaveLength(1);
        await expect(live[0]).toHaveTextContent("");
        await waitFor(() => expect(live[0]).toHaveTextContent("4 caractères en trop"), { timeout: 2000 });
        // Envoi refusé, avec le message.
        await userEvent.click(c.getByRole("button", { name: "Créer" }));
        await waitFor(() => expect(c.getByText("Saisissez 10 caractères au plus.")).toBeVisible());
        await expect(input).toHaveFocus();
        await expect(c.queryByText("Envoyé")).toBeNull();
        // De retour sous la limite : plus de compteur, envoi accepté.
        await userEvent.type(input, "{Backspace}{Backspace}{Backspace}{Backspace}");
        await expect(c.queryByText(/en trop/, { selector: "span:not(.sr-only)" })).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Créer" }));
        await waitFor(() => expect(c.getByText("Envoyé")).toBeVisible());
    },
};
/** Message d'obligation : cite le libellé dans sa casse, sans « : » ni « * » final, ou `requiredMessage` (D-344). */
export const MessageObligatoire = {
    render: () => (_jsxs("form", { onSubmit: (e) => e.preventDefault(), className: "flex flex-col gap-4", children: [_jsx(TextInput, { label: "Date de d\u00E9but", isRequired: true, width: "md" }), _jsx(TextInput, { label: "URL du site", isRequired: true, width: "lg" }), _jsx(TextInput, { label: "Commentaire :", isRequired: true, width: "lg" }), _jsx(TextInput, { label: "Code postal *", isRequired: true, width: "md" }), _jsx(TextInput, { label: "R\u00E9f\u00E9rence", isRequired: true, requiredMessage: "Saisissez la r\u00E9f\u00E9rence du bon de commande.", width: "md" }), _jsx("button", { type: "submit", className: "w-fit", children: "Cr\u00E9er" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Créer" }));
        await waitFor(() => expect(c.getByText("Renseignez « Date de début ».")).toBeVisible());
        await expect(c.getByText("Renseignez « URL du site ».")).toBeVisible();
        // Deux-points et astérisque finaux retirés du libellé cité.
        await expect(c.getByText("Renseignez « Commentaire ».")).toBeVisible();
        await expect(c.getByText("Renseignez « Code postal ».")).toBeVisible();
        await expect(c.getByText("Saisissez la référence du bon de commande.")).toBeVisible();
    },
};
/** L'app pilote le focus et le clavier : `inputRef` donne le focus, `onKeyDown` reçoit Échap, `onFocus` sélectionne (D-478). */
export const FocusEtClavier = {
    render: function Render() {
        const ref = useRef(null);
        const [value, setValue] = useState("Atelier Durand");
        const [log, setLog] = useState("");
        return (_jsxs("div", { className: "flex flex-col items-start gap-3", children: [_jsx(TextInput, { label: "Raison sociale", id: "raison-sociale", inputRef: ref, value: value, onChange: setValue, onFocus: () => ref.current?.select(), onKeyDown: (event) => {
                        if (event.key === "Escape")
                            setLog("Annulé");
                        else
                            event.continuePropagation();
                    }, width: "lg" }), _jsx("button", { type: "button", onClick: () => ref.current?.focus(), children: "Aller au champ" }), _jsx("output", { children: log })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /^Raison sociale/ });
        await expect(input).toHaveAttribute("id", "raison-sociale");
        await userEvent.click(c.getByRole("button", { name: "Aller au champ" }));
        await expect(input).toHaveFocus();
        await waitFor(() => expect(input.selectionEnd).toBe("Atelier Durand".length));
        await userEvent.keyboard("{Escape}");
        await expect(c.getByText("Annulé")).toBeVisible();
    },
};
/** Champ d'une ligne avec mentions, dans un <dialog> natif ouvert par showModal() (D-486, D-488). */
function Resume() {
    const dialog = useRef(null);
    const [text, setText] = useState("");
    return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => dialog.current?.showModal(), children: "Ouvrir" }), _jsx("dialog", { ref: dialog, "aria-label": "Nouveau ticket", className: "m-auto w-[420px] rounded-lg border border-line bg-surface p-4 text-fg", children: _jsx(TextInput, { label: "R\u00E9sum\u00E9", mentions: {
                        items: [
                            { id: "ana", label: "Ana Dupont", description: "@ana" },
                            { id: "leo.m", label: "Léo Martin", description: "@leo.m" },
                        ],
                    }, value: text, onChange: setText }) }), _jsx("output", { "data-testid": "value", children: JSON.stringify(text) })] }));
}
/** Une ligne : le champ est un combobox ; la liste va dans le dialog, au-dessus ; Échap ferme la liste, puis remonte au dialog (D-486, D-488). */
export const Mentions = {
    render: () => _jsx(Resume, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Ouvrir" }));
        const dialog = canvasElement.querySelector("dialog");
        const input = within(dialog).getByRole("combobox", { name: /Résumé/ });
        await userEvent.click(input);
        await userEvent.type(input, "Appeler @an");
        const list = await waitFor(() => within(document.body).getByRole("listbox", { name: "Suggestions : Résumé" }));
        await expect(dialog.contains(list)).toBe(true);
        const option = within(list).getByRole("option", { name: /Ana Dupont/ });
        const r = option.getBoundingClientRect();
        await expect(option.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))).toBe(true);
        // Un clic choisit ; le focus reste dans le champ.
        await userEvent.click(option);
        await expect(c.getByTestId("value")).toHaveTextContent(JSON.stringify("Appeler @Ana Dupont "));
        await expect(input).toHaveFocus();
        // Échap, liste ouverte : la liste se ferme, la touche est annulée (le dialog ne reçoit pas de demande de fermeture).
        // Les touches de test ne ferment pas un dialog : on lit l'annulation de l'événement, comme le navigateur.
        const escape = () => input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await userEvent.type(input, "et @l");
        await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "true"));
        await expect(escape()).toBe(false);
        await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "false"));
        // Liste fermée : Échap n'est plus annulée, le dialog se fermerait.
        await expect(escape()).toBe(true);
        dialog.close();
    },
};
/** Mot de passe (D-519) : valeur masquée ; « Afficher la valeur » bascule ; ni correcteur ni autocomplétion. */
export const MotDePasse = {
    render: () => _jsx(TextInput, { label: "Cl\u00E9 d'API", type: "password", defaultValue: "sk-12345" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = canvasElement.querySelector("input");
        await expect(input).toHaveAttribute("type", "password");
        await expect(input).toHaveAttribute("autocomplete", "off");
        await expect(input).toHaveAttribute("spellcheck", "false");
        const eye = c.getByRole("button", { name: "Afficher la valeur" });
        await expect(eye).toHaveAttribute("aria-pressed", "false");
        await userEvent.click(eye);
        await expect(input).toHaveAttribute("type", "text");
        await expect(eye).toHaveAttribute("aria-pressed", "true");
    },
};
export const ValeurEnregistree = {
    render: () => (_jsx(TextInput, { label: "Mot de passe en Recette", type: "password", placeholder: "Inchang\u00E9e", onReveal: async () => "s3cr3t" })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = canvasElement.querySelector("input");
        await expect(input).toHaveValue("");
        await userEvent.click(c.getByRole("button", { name: "Afficher la valeur" }));
        await waitFor(() => expect(input).toHaveValue("s3cr3t"));
        await expect(input).toHaveAttribute("type", "text");
    },
};
/**
 * Focus (D-549) : le bord garde son épaisseur de 1 px et prend la couleur `--focus` ; aucun anneau autour, donc pas de
 * double cadre. Au clavier comme à la souris. La recherche (`SearchInput`) suit la même règle.
 */
export const FocusBordure = {
    render: () => _jsx(TextInput, { label: "Raison sociale", width: "lg" }),
    play: async ({ canvasElement }) => {
        const input = within(canvasElement).getByRole("textbox", { name: /^Raison sociale/ });
        const rest = getComputedStyle(input).borderTopColor;
        await userEvent.tab();
        await expect(input).toHaveFocus();
        await waitFor(() => expect(getComputedStyle(input).borderTopColor).not.toBe(rest));
        const s = getComputedStyle(input);
        await expect(s.borderTopWidth).toBe("1px");
        await expect(s.outlineStyle).toBe("none");
        const probe = document.createElement("i");
        probe.style.color = "var(--focus)";
        canvasElement.append(probe);
        // Le bord passe en fondu (`--dur-fast`) : on attend sa couleur finale.
        await waitFor(() => expect(getComputedStyle(input).borderTopColor).toBe(getComputedStyle(probe).color));
        probe.remove();
    },
};
