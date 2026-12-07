import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ExternalArrow } from "../../icons";
import { DocumentViewer } from "./DocumentViewer";
import { Button } from "../Button/Button";
import { loadPdf, makePdf } from "../../../.storybook/story-pdf";
const invoice = makePdf(["Facture F-2026-114", "Conditions generales", "Annexe"]);
const pdfBlob = () => new Blob([invoice], { type: "application/pdf" });
const svg = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#e8eef9"/><path d="M0 ${h} L${w / 3} ${h / 3} L${w / 2} ${h / 2} L${(2 * w) / 3} ${h / 4} L${w} ${h}Z" fill="#7a9cd6"/></svg>`)}`;
const meta = {
    title: "Composants/DocumentViewer",
    component: DocumentViewer,
    parameters: { layout: "padded" },
};
export default meta;
const pressed = (el) => el.getAttribute("aria-pressed");
/** PDF de 3 pages, ajusté à la largeur ; la page reste blanche dans les deux modes (D-314, D-315). */
export const Pdf = {
    args: { label: "Facture F-2026-114", data: pdfBlob(), name: "Facture F-2026-114.pdf", loadPdf, onDownload: fn() },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByText("Page 1 / 3")).toBeVisible(), { timeout: 8000 });
        await expect(c.getByRole("document", { name: "Facture F-2026-114, 3 pages" })).toBeVisible();
        const first = canvasElement.querySelector('[data-page="1"]');
        await waitFor(() => expect(first.querySelector("canvas")).not.toBeNull(), { timeout: 8000 });
        await expect(getComputedStyle(first).backgroundColor).toBe("rgb(255, 255, 255)");
        await expect(pressed(c.getByRole("button", { name: "Ajuster à la largeur" }))).toBe("true");
    },
};
/** Page précédente et suivante ; la position suit la page en haut de la zone (D-314). */
export const Pages = {
    args: { label: "Facture F-2026-114", data: pdfBlob(), name: "Facture.pdf", loadPdf },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByText("Page 1 / 3")).toBeVisible(), { timeout: 8000 });
        await expect(c.getByRole("button", { name: "Page précédente" })).toBeDisabled();
        await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
        await waitFor(() => expect(c.getByText("Page 2 / 3")).toBeVisible());
        await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
        await waitFor(() => expect(c.getByText("Page 3 / 3")).toBeVisible());
        await expect(c.getByRole("button", { name: "Page suivante" })).toBeDisabled();
    },
};
const guide = makePdf(["Guide des drivers LED", "Installation", "Garantie", "Entretien", "Depannage", "Annexe"]);
/** Ouverture à la page demandée, puis à chaque nouvelle page : une source citée ouvre le PDF à sa page (D-412). */
function PageDemo() {
    const [page, setPage] = useState(3);
    const [data] = useState(() => new Blob([guide], { type: "application/pdf" }));
    return (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { size: "sm", onPress: () => setPage(5), children: "Aller \u00E0 la page 5" }), _jsx(Button, { size: "sm", onPress: () => setPage(99), children: "Aller \u00E0 la page 99" })] }), _jsx(DocumentViewer, { label: "Guide des drivers LED", data: data, name: "Guide des drivers LED.pdf", loadPdf: loadPdf, page: page })] }));
}
export const PageDemandee = {
    render: () => _jsx(PageDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const zone = () => c.getByRole("document", { name: "Guide des drivers LED, 6 pages" });
        const topOf = (n) => canvasElement.querySelector(`[data-page="${n}"]`).getBoundingClientRect().top - zone().getBoundingClientRect().top;
        // Ouvert à la page 3 : elle est en haut de la zone, et la barre le dit.
        await waitFor(() => expect(c.getByText("Page 3 / 6")).toBeVisible(), { timeout: 8000 });
        await waitFor(() => expect(Math.abs(topOf(3) - 16)).toBeLessThan(3));
        // Une nouvelle page demandée y fait défiler.
        await userEvent.click(c.getByRole("button", { name: "Aller à la page 5" }));
        await waitFor(() => expect(c.getByText("Page 5 / 6")).toBeVisible());
        await waitFor(() => expect(Math.abs(topOf(5) - 16)).toBeLessThan(3));
        // Hors bornes : la dernière page.
        await userEvent.click(c.getByRole("button", { name: "Aller à la page 99" }));
        await waitFor(() => expect(c.getByText("Page 6 / 6")).toBeVisible());
    },
};
/** Paliers de 25 à 400 % ; boutons désactivés aux bornes (D-313). */
export const Zoom = {
    args: { label: "Plan", src: svg(800, 500), name: "Plan.svg" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const out = await c.findByRole("button", { name: "Zoom arrière" });
        await waitFor(() => expect(out).toBeEnabled());
        for (let i = 0; i < 8; i += 1)
            if (!out.disabled)
                await userEvent.click(out);
        await expect(c.getByText("25 %")).toBeVisible();
        await expect(out).toBeDisabled();
        await expect(pressed(c.getByRole("button", { name: "Ajuster à la largeur" }))).toBe("false");
        await userEvent.click(c.getByRole("button", { name: "Zoom avant" }));
        await expect(c.getByText("50 %")).toBeVisible();
        await expect(canvasElement.querySelector("img").getBoundingClientRect().width).toBe(400);
    },
};
/** Ctrl/⌘ + « + », « − », « 0 » quand le focus est dans la visionneuse (D-313). */
export const ZoomClavier = {
    args: { label: "Plan", src: svg(800, 500), name: "Plan.svg" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const zone = await c.findByRole("document", { name: "Plan" });
        await waitFor(() => expect(c.getByRole("button", { name: "Zoom avant" })).toBeEnabled());
        zone.focus();
        await userEvent.keyboard("{Control>}={/Control}");
        await expect(pressed(c.getByRole("button", { name: "Ajuster à la largeur" }))).toBe("false");
        await userEvent.keyboard("{Control>}0{/Control}");
        await expect(pressed(c.getByRole("button", { name: "Ajuster à la largeur" }))).toBe("true");
    },
};
/** Image plus petite que la zone : jamais agrandie en mode ajusté (D-313). */
export const ImagePetite = {
    args: { label: "Logo", src: svg(200, 120), name: "Logo.svg" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByText("100 %")).toBeVisible());
        await expect(c.getByText("Logo.svg")).toBeVisible();
        await expect(c.getByRole("img", { name: "Logo" }).getBoundingClientRect().width).toBe(200);
    },
};
/** Format inconnu : message, extension et « Télécharger » (D-310). */
export const FormatInconnu = {
    args: {
        label: "Export",
        data: new Blob(["a;b"], { type: "application/vnd.ms-excel" }),
        name: "Export.xlsx",
        onDownload: fn(),
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        await expect(await c.findByText("Format non pris en charge")).toBeVisible();
        await expect(c.getByText("Ce type de fichier (.xlsx) ne s'affiche pas ici.")).toBeVisible();
        const buttons = c.getAllByRole("button", { name: "Télécharger" });
        await userEvent.click(buttons[buttons.length - 1]);
        await expect(args.onDownload).toHaveBeenCalledOnce();
    },
};
/** Sans `loadPdf`, un PDF ne s'affiche pas (D-311). */
export const SansPdfJs = {
    args: { label: "Facture", data: pdfBlob(), name: "Facture.pdf" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(await c.findByText("Aperçu PDF indisponible dans cette app.")).toBeVisible();
    },
};
/** PDF abîmé : cause, « Réessayer », et « Télécharger » reste dans la barre (D-316). */
export const Erreur = {
    args: {
        label: "Rapport",
        data: new Blob(["%PDF-1.4 abîmé"], { type: "application/pdf" }),
        name: "Rapport.pdf",
        loadPdf,
        onDownload: fn(),
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByText("Document illisible")).toBeVisible(), { timeout: 8000 });
        await expect(c.getByRole("button", { name: "Réessayer" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Télécharger" }));
        await expect(args.onDownload).toHaveBeenCalledOnce();
        await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
        await waitFor(() => expect(c.getByText("Document illisible")).toBeVisible(), { timeout: 8000 });
    },
};
/** Lecture en cours : squelette en forme de page, après 200 ms (D-316). */
export const Chargement = {
    args: { label: "Facture", data: pdfBlob(), name: "Facture.pdf", loadPdf: () => new Promise(() => undefined) },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("status", { name: "Lecture du document…" })).toHaveAttribute("aria-busy", "true");
    },
};
/** Actions de l'app à la fin de la barre, rangées par ActionBar (D-312). */
export const AvecActions = {
    args: {
        label: "Facture F-2026-114",
        data: pdfBlob(),
        name: "Facture F-2026-114.pdf",
        loadPdf,
        onDownload: fn(),
        actions: [{ id: "open", label: "Ouvrir avec l'application du système", icon: _jsx(ExternalArrow, {}), onPress: fn() }],
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: "Ouvrir avec l'application du système" })).toBeVisible();
    },
};
/** En situation : `height="fill"` dans un panneau qui occupe la hauteur. */
export const EnSituation = {
    render: () => (_jsxs("div", { className: "flex h-[640px] gap-3", children: [_jsx("div", { className: "w-56 shrink-0 rounded-lg border border-line p-2 text-sm text-fg-2", children: "Pi\u00E8ces jointes" }), _jsx("div", { className: "flex min-w-0 flex-1 flex-col", children: _jsx(DocumentViewer, { label: "Facture F-2026-114", data: pdfBlob(), name: "Facture F-2026-114.pdf", loadPdf: loadPdf, onDownload: fn(), height: "fill" }) })] })),
};
/** Page entière à l'ouverture : une page haute tient en largeur et en hauteur ; le bouton y revient (D-527). */
export const PageEntiere = {
    args: { label: "Plan", src: svg(600, 900), name: "Plan.svg", height: "fixed", initialZoom: "page" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const page = await c.findByRole("button", { name: "Page entière" });
        await waitFor(() => expect(pressed(page)).toBe("true"));
        const zone = c.getByRole("document");
        await waitFor(() => expect(canvasElement.querySelector("img").getBoundingClientRect().height).toBeLessThanOrEqual(zone.clientHeight));
        await userEvent.click(c.getByRole("button", { name: "Ajuster à la largeur" }));
        await expect(pressed(c.getByRole("button", { name: "Page entière" }))).toBe("false");
        await userEvent.click(c.getByRole("button", { name: "Page entière" }));
        await expect(pressed(c.getByRole("button", { name: "Page entière" }))).toBe("true");
    },
};
