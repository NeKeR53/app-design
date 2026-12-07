import { jsx as _jsx } from "react/jsx-runtime";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Markdown } from "../Markdown/Markdown";
import { MermaidDiagram } from "./MermaidDiagram";
// L'import de l'entrée branche les blocs « mermaid » de Markdown (D-524).
import "../../entries/mermaid";
const meta = {
    title: "Composants/MermaidDiagram",
    component: MermaidDiagram,
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "max-w-[640px]", children: Story() })],
};
export default meta;
const FLOW = `flowchart LR
  accTitle: Chemin d'un ticket
  dev[Développement] --> recette[Recette] --> prod[Production]
  recette -- refusé --> dev`;
const body = () => within(document.body);
const RENDER = { timeout: 8000 };
/** Chargé à la demande, rendu aux couleurs du thème ; le nom vient de `accTitle` (D-524, D-525). */
export const ParDefaut = {
    args: { source: FLOW },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const img = await waitFor(() => c.getByRole("img", { name: "Chemin d'un ticket" }), RENDER);
        await expect(img.querySelector("svg")).not.toBeNull();
        await expect(img).toHaveTextContent("Recette");
        // Les boîtes prennent la couleur de --field, jamais le noir d'une variable absente (D-525).
        const probe = document.createElement("span");
        probe.style.color = "var(--field)";
        canvasElement.appendChild(probe);
        const field = getComputedStyle(probe).color;
        probe.remove();
        const rect = img.querySelector(".node rect, .node path, .node polygon");
        await expect(rect).not.toBeNull();
        const fill = rect ? getComputedStyle(rect).fill : "";
        await expect(fill).not.toBe("rgb(0, 0, 0)");
        await expect(fill).toBe(field);
    },
};
/** Une erreur de syntaxe s'affiche en Alert, avec le source (D-526). */
export const ErreurDeSyntaxe = {
    args: { source: "flowchart LR\n  A --> \n  --> ]]" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByText("Schéma illisible")).toBeInTheDocument(), RENDER);
        await expect(c.getByRole("region", { name: "Extrait de code" })).toHaveTextContent("A -->");
        await expect(c.queryByRole("button", { name: "Agrandir" })).toBeNull();
    },
};
/** « Copier le source » copie le texte Mermaid, pas l'image (D-526). */
export const CopierLeSource = {
    args: { source: FLOW },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const write = fn().mockResolvedValue(undefined);
        const original = navigator.clipboard.writeText;
        Object.defineProperty(navigator.clipboard, "writeText", { value: write, configurable: true });
        try {
            await userEvent.click(c.getByRole("button", { name: "Copier le source" }));
            await expect(write).toHaveBeenCalledWith(FLOW);
            await waitFor(() => expect(c.getByRole("button", { name: "Source copié" })).toBeInTheDocument());
        }
        finally {
            Object.defineProperty(navigator.clipboard, "writeText", { value: original, configurable: true });
        }
    },
};
/** « Agrandir » ouvre le schéma dans une fenêtre ; Échap la ferme (D-526). */
export const Agrandir = {
    args: { source: FLOW },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => c.getByRole("img", { name: "Chemin d'un ticket" }), RENDER);
        await userEvent.click(c.getByRole("button", { name: "Agrandir" }));
        const dlg = await waitFor(() => body().getByRole("dialog", { name: "Chemin d'un ticket" }));
        await expect(within(dlg).getByRole("img", { name: "Chemin d'un ticket" })).toBeInTheDocument();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    },
};
/** Dans Markdown : une fois `socle-ui/mermaid` importé, les blocs « mermaid » deviennent des schémas, sans `renderCode` (D-524). */
export const DansMarkdown = {
    render: () => (_jsx(Markdown, { children: `Le déploiement passe par trois étapes :\n\n\`\`\`mermaid\n${FLOW}\n\`\`\`\n\nUne étape refusée renvoie le ticket au développement.` })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => c.getByRole("img", { name: "Chemin d'un ticket" }), RENDER);
        await expect(c.queryByRole("button", { name: "Copier le bloc" })).toBeNull();
    },
};
