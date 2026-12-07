import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TextArea } from "./TextArea";
const meta = {
    title: "Composants/Champs/TextArea",
    component: TextArea,
    parameters: { layout: "padded" },
    args: { label: "Notes", description: "Visibles par toute l'équipe.", placeholder: "Horaires, interlocuteur, particularités…", maxLength: 500, width: "lg" },
};
export default meta;
const body = () => within(document.body);
export const ParDefaut = {};
export const Etats = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(TextArea, { label: "En erreur", isRequired: true, error: "D\u00E9crivez la demande en une phrase au moins.", width: "lg" }), _jsx(TextArea, { label: "Lecture seule", isRequired: true, isReadOnly: true, defaultValue: "Livraison le matin.\nSonner deux fois.", width: "lg" }), _jsx(TextArea, { label: "D\u00E9sactiv\u00E9", isDisabled: true, width: "lg" })] })),
};
/** Commence à 3 lignes, grandit jusqu'à 10, puis défile (D-133). */
export const Hauteur = {
    play: async ({ canvasElement }) => {
        const ta = within(canvasElement).getByRole("textbox");
        const start = ta.getBoundingClientRect().height;
        await userEvent.type(ta, "1{Enter}2{Enter}3{Enter}4{Enter}5");
        await waitFor(() => expect(ta.getBoundingClientRect().height).toBeGreaterThan(start));
        await userEvent.type(ta, "{Enter}6{Enter}7{Enter}8{Enter}9{Enter}10{Enter}11{Enter}12{Enter}13");
        const max = ta.getBoundingClientRect().height;
        await userEvent.type(ta, "{Enter}14{Enter}15");
        await expect(ta.getBoundingClientRect().height).toBe(max);
        await expect(getComputedStyle(ta).overflowY).toBe("auto");
    },
};
/** Compteur mis à jour à chaque frappe, relié au champ. */
export const Compteur = {
    args: { maxLength: 20 },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("0 / 20")).toBeVisible();
        await userEvent.type(c.getByRole("textbox"), "Bonjour");
        await expect(c.getByText("7 / 20")).toBeVisible();
        await expect(c.getByRole("textbox").getAttribute("aria-describedby")).toContain(c.getByText("7 / 20").id);
    },
};
/** Vérification au moment de D-132. */
export const Verification = {
    render: () => _jsx(TextArea, { label: "Motif", isRequired: true, width: "lg" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.type(c.getByRole("textbox"), "a");
        await userEvent.tab();
        await userEvent.clear(c.getByRole("textbox"));
        await expect(c.queryByText("Renseignez « Motif ».")).toBeNull();
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Renseignez « Motif ».")).toBeVisible());
    },
};
/** Limite dépassable : un collage n'est pas coupé ; au-delà, « n caractères en trop » en rouge, lu après une pause, valeur refusée (D-343). */
export const LimiteDepassable = {
    args: { label: "Résumé", maxLength: 20 },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const ta = c.getByRole("textbox");
        await expect(ta).not.toHaveAttribute("maxlength");
        await userEvent.type(ta, "Bonjour");
        await expect(c.getByText("7 / 20")).toHaveClass("text-fg-3");
        await userEvent.paste(" à toute l'équipe");
        await expect(ta).toHaveValue("Bonjour à toute l'équipe");
        const counter = c.getByText("4 caractères en trop");
        await expect(counter).toHaveClass("text-danger");
        await expect(ta.getAttribute("aria-describedby")).toContain(counter.id);
        const live = canvasElement.querySelectorAll('[aria-live="polite"]');
        await expect(live).toHaveLength(1);
        await waitFor(() => expect(live[0]).toHaveTextContent("4 caractères en trop"), { timeout: 2000 });
        // Jamais pendant la frappe : l'erreur vient en quittant le champ.
        await expect(c.queryByText("Saisissez 20 caractères au plus.")).toBeNull();
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Saisissez 20 caractères au plus.")).toBeVisible());
        await expect(ta).toHaveAttribute("aria-invalid", "true");
    },
};
/** L'app pilote le focus et le clavier : `inputRef` donne le focus, Ctrl+Entrée envoie, Entrée seule passe à la ligne (D-478). */
export const FocusEtClavier = {
    render: function Render() {
        const ref = useRef(null);
        const [value, setValue] = useState("");
        const [sent, setSent] = useState("");
        return (_jsxs("div", { className: "flex flex-col items-start gap-3", children: [_jsx(TextArea, { label: "Message", id: "message", inputRef: ref, value: value, onChange: setValue, onKeyDown: (event) => {
                        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                            event.preventDefault();
                            setSent(value);
                        }
                        else
                            event.continuePropagation();
                    }, width: "lg" }), _jsx("button", { type: "button", onClick: () => ref.current?.focus(), children: "Aller au message" }), _jsx("output", { children: sent ? `Envoyé : ${sent.replace(/\n/g, " / ")}` : "" })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const area = c.getByRole("textbox", { name: /^Message/ });
        await expect(area).toHaveAttribute("id", "message");
        await userEvent.click(c.getByRole("button", { name: "Aller au message" }));
        await expect(area).toHaveFocus();
        await userEvent.keyboard("Bonjour{Enter}Merci");
        await expect(area).toHaveValue("Bonjour\nMerci");
        await userEvent.keyboard("{Control>}{Enter}{/Control}");
        await waitFor(() => expect(c.getByText("Envoyé : Bonjour / Merci")).toBeVisible());
        // La hauteur reste ajustée au texte : la référence de l'app ne remplace pas celle du champ.
        await expect(area.getBoundingClientRect().height).toBeGreaterThan(0);
    },
};
/** Script dans un formulaire : chasse fixe, sans correction ni majuscule automatique ; le texte saisi reste tel quel (D-481). */
export const Code = {
    render: function Render() {
        const [value, setValue] = useState("");
        return (_jsxs("div", { className: "flex flex-col items-start gap-3", children: [_jsx(TextArea, { label: "Script PowerShell", isCode: true, value: value, onChange: setValue, width: "lg" }), _jsx(TextArea, { label: "Commentaire", width: "lg" })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const code = c.getByRole("textbox", { name: /^Script PowerShell/ });
        const text = c.getByRole("textbox", { name: /^Commentaire/ });
        const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim();
        await expect(getComputedStyle(code).fontFamily).toBe(mono);
        await expect(getComputedStyle(text).fontFamily).not.toBe(mono);
        await expect(code).toHaveAttribute("spellcheck", "false");
        await expect(code).toHaveAttribute("autocorrect", "off");
        await expect(code).toHaveAttribute("autocapitalize", "off");
        // Sans isCode, rien ne change.
        await expect(text).not.toHaveAttribute("spellcheck");
        await userEvent.click(code);
        await userEvent.keyboard("get-Service | where Status -eq 'Running'");
        await expect(code).toHaveValue("get-Service | where Status -eq 'Running'");
    },
};
/** Personnes citables, chargées par l'app ; la description porte l'identifiant. */
const USERS = [
    { id: "ana", label: "Ana Dupont", description: "@ana" },
    { id: "leo.m", label: "Léo Martin", description: "@leo.m" },
    { id: "lea", label: "Léa Mallet", description: "@lea" },
    { id: "hugo", label: "Hugo Fontaine", description: "@hugo" },
];
/** Justification d'un changement d'état : mentions « @Nom » dans le texte ; Ctrl+Entrée envoie (D-488). */
function Justification() {
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const [sent, setSent] = useState("");
    useEffect(() => {
        const t = setTimeout(() => setLoading(false), 500);
        return () => clearTimeout(t);
    }, []);
    return (_jsxs("div", { className: "flex w-[480px] flex-col gap-3", children: [_jsx(TextArea, { label: "Justification", description: "Tapez @ pour citer une personne.", isRequired: true, autoFocus: true, mentions: { items: loading ? [] : USERS, isLoading: loading }, value: text, onChange: setText, onKeyDown: (e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey))
                        setSent(text);
                    else
                        e.continuePropagation();
                } }), _jsx("output", { "data-testid": "value", children: JSON.stringify(text) }), _jsx("output", { "data-testid": "sent", children: sent })] }));
}
/** Mentions dans le texte (`mentions`) : @ ouvre les suggestions, ↑↓ Entrée Échap ; la valeur reste un texte (D-488). */
export const Mentions = {
    render: () => _jsx(Justification, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const ta = c.getByRole("textbox", { name: /Justification/ });
        const value = () => JSON.parse(c.getByTestId("value").textContent ?? '""');
        await waitFor(() => expect(ta).toHaveFocus());
        await expect(ta).toHaveAttribute("aria-expanded", "false");
        // @ en début de mot : liste ouverte ; l'app charge encore : « Recherche… », Entrée attend.
        await userEvent.type(ta, "Voir avec @");
        const list = await waitFor(() => body().getByRole("listbox", { name: "Suggestions : Justification" }));
        await expect(ta).toHaveAttribute("aria-expanded", "true");
        await expect(ta).toHaveAttribute("aria-controls", list.id);
        await expect(within(list.parentElement).getByRole("status")).toHaveTextContent("Recherche…");
        await userEvent.keyboard("{Enter}");
        await expect(value()).toBe("Voir avec @");
        // Liste chargée, filtrée sans accents sur le nom et l'identifiant ; ↓ puis Entrée insère « @Nom ».
        await userEvent.type(ta, "le");
        await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(2), { timeout: 2000 });
        await userEvent.keyboard("{ArrowDown}");
        const second = within(list).getAllByRole("option")[1];
        await expect(second).toHaveTextContent("Léa Mallet");
        await expect(ta).toHaveAttribute("aria-activedescendant", second.id);
        await userEvent.keyboard("{Enter}");
        await expect(value()).toBe("Voir avec @Léa Mallet ");
        await waitFor(() => expect(ta).toHaveAttribute("aria-expanded", "false"));
        await expect(ta.selectionStart).toBe("Voir avec @Léa Mallet ".length);
        await userEvent.type(ta, "merci.");
        // Une adresse e-mail n'ouvre rien.
        await userEvent.type(ta, " ana@exemple.org");
        await expect(ta).toHaveAttribute("aria-expanded", "false");
        // Échap ferme la liste sans rien insérer.
        await userEvent.type(ta, " @an");
        await waitFor(() => expect(ta).toHaveAttribute("aria-expanded", "true"));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(ta).toHaveAttribute("aria-expanded", "false"));
        await expect(value()).toBe("Voir avec @Léa Mallet merci. ana@exemple.org @an");
        // Liste fermée : Maj+Entrée passe à la ligne, Ctrl+Entrée arrive à l'app.
        await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
        await expect(value()).toBe("Voir avec @Léa Mallet merci. ana@exemple.org @an\n");
        await userEvent.keyboard("{Control>}{Enter}{/Control}");
        await expect(c.getByTestId("sent")).toHaveTextContent("Voir avec @Léa Mallet");
    },
};
