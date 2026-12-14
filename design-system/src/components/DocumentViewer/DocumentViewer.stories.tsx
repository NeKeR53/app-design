import type { Meta, StoryObj } from "@storybook/react-vite";
import { Activity, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ExternalArrow } from "../../icons";
import { DocumentViewer, type DocumentViewerProps } from "./DocumentViewer";
import { Button } from "../Button/Button";
import { loadPdf, makePdf } from "../../../.storybook/story-pdf";
import type { PdfEngine } from "./pdf";
import { loadOffice, makeDocx, makeOds, makePptx, makeXlsx } from "../../../.storybook/story-office";

const invoice = makePdf(["Facture F-2026-114", "Conditions generales", "Annexe"]);
const pdfBlob = () => new Blob([invoice as BlobPart], { type: "application/pdf" });
const svg = (w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#e8eef9"/><path d="M0 ${h} L${w / 3} ${h / 3} L${w / 2} ${h / 2} L${(2 * w) / 3} ${h / 4} L${w} ${h}Z" fill="#7a9cd6"/></svg>`,
  )}`;

const meta: Meta<typeof DocumentViewer> = {
  title: "Composants/DocumentViewer",
  component: DocumentViewer,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof DocumentViewer>;

const pressed = (el: HTMLElement) => el.getAttribute("aria-pressed");

/** PDF de 3 pages, ajusté à la largeur ; la page reste blanche dans les deux modes (D-314, D-315). */
export const Pdf: Story = {
  args: { label: "Facture F-2026-114", data: pdfBlob(), name: "Facture F-2026-114.pdf", loadPdf, onDownload: fn() },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Page 1 / 3")).toBeVisible(), { timeout: 8000 });
    await expect(c.getByRole("document", { name: "Facture F-2026-114, 3 pages" })).toBeVisible();
    const first = canvasElement.querySelector<HTMLElement>('[data-page="1"]')!;
    await waitFor(() => expect(first.querySelector("canvas")).not.toBeNull(), { timeout: 8000 });
    await expect(getComputedStyle(first).backgroundColor).toBe("rgb(255, 255, 255)");
    await expect(pressed(c.getByRole("button", { name: "Ajuster à la largeur" }))).toBe("true");
  },
};

/** Page précédente et suivante ; la position suit la page en haut de la zone (D-314). */
export const Pages: Story = {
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
  const [data] = useState(() => new Blob([guide as BlobPart], { type: "application/pdf" }));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button size="sm" onPress={() => setPage(5)}>Aller à la page 5</Button>
        <Button size="sm" onPress={() => setPage(99)}>Aller à la page 99</Button>
      </div>
      <DocumentViewer label="Guide des drivers LED" data={data} name="Guide des drivers LED.pdf" loadPdf={loadPdf} page={page} />
    </div>
  );
}

export const PageDemandee: Story = {
  render: () => <PageDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const zone = () => c.getByRole("document", { name: "Guide des drivers LED, 6 pages" });
    const topOf = (n: number) => canvasElement.querySelector<HTMLElement>(`[data-page="${n}"]`)!.getBoundingClientRect().top - zone().getBoundingClientRect().top;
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
export const Zoom: Story = {
  args: { label: "Plan", src: svg(800, 500), name: "Plan.svg" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const out = await c.findByRole("button", { name: "Zoom arrière" });
    await waitFor(() => expect(out).toBeEnabled());
    for (let i = 0; i < 8; i += 1) if (!(out as HTMLButtonElement).disabled) await userEvent.click(out);
    await expect(c.getByText("25 %")).toBeVisible();
    await expect(out).toBeDisabled();
    await expect(pressed(c.getByRole("button", { name: "Ajuster à la largeur" }))).toBe("false");
    await userEvent.click(c.getByRole("button", { name: "Zoom avant" }));
    await expect(c.getByText("50 %")).toBeVisible();
    await expect(canvasElement.querySelector("img")!.getBoundingClientRect().width).toBe(400);
  },
};

/** Ctrl/⌘ + « + », « − », « 0 » quand le focus est dans la visionneuse (D-313). */
export const ZoomClavier: Story = {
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
export const ImagePetite: Story = {
  args: { label: "Logo", src: svg(200, 120), name: "Logo.svg" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("100 %")).toBeVisible());
    await expect(c.getByText("Logo.svg")).toBeVisible();
    await expect(c.getByRole("img", { name: "Logo" }).getBoundingClientRect().width).toBe(200);
  },
};

/** Format inconnu : message, extension et « Télécharger » (D-310). */
export const FormatInconnu: Story = {
  args: {
    label: "Export",
    data: new Blob(["a;b"], { type: "application/vnd.ms-excel" }),
    name: "Export.xls",
    onDownload: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(await c.findByText("Format non pris en charge")).toBeVisible();
    await expect(c.getByText("Ce type de fichier (.xls) ne s'affiche pas ici.")).toBeVisible();
    const buttons = c.getAllByRole("button", { name: "Télécharger" });
    await userEvent.click(buttons[buttons.length - 1]!);
    await expect(args.onDownload).toHaveBeenCalledOnce();
  },
};

/** Sans `loadPdf`, un PDF ne s'affiche pas (D-311). */
export const SansPdfJs: Story = {
  args: { label: "Facture", data: pdfBlob(), name: "Facture.pdf" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(await c.findByText("Aperçu PDF indisponible dans cette app.")).toBeVisible();
  },
};

/** PDF abîmé : cause, « Réessayer », et « Télécharger » reste dans la barre (D-316). */
export const Erreur: Story = {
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
export const Chargement: Story = {
  args: { label: "Facture", data: pdfBlob(), name: "Facture.pdf", loadPdf: () => new Promise<PdfEngine>(() => undefined) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("status", { name: "Lecture du document…" })).toHaveAttribute("aria-busy", "true");
  },
};

/** Actions de l'app à la fin de la barre, rangées par ActionBar (D-312). */
export const AvecActions: Story = {
  args: {
    label: "Facture F-2026-114",
    data: pdfBlob(),
    name: "Facture F-2026-114.pdf",
    loadPdf,
    onDownload: fn(),
    actions: [{ id: "open", label: "Ouvrir avec l'application du système", icon: <ExternalArrow />, onPress: fn() }],
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Ouvrir avec l'application du système" })).toBeVisible();
  },
};

/** En situation : `height="fill"` dans un panneau qui occupe la hauteur. */
export const EnSituation: Story = {
  render: () => (
    <div className="flex h-[640px] gap-3">
      <div className="w-56 shrink-0 rounded-lg border border-line p-2 text-sm text-fg-2">Pièces jointes</div>
      <div className="flex min-w-0 flex-1 flex-col">
        <DocumentViewer label="Facture F-2026-114" data={pdfBlob()} name="Facture F-2026-114.pdf" loadPdf={loadPdf} onDownload={fn()} height="fill" />
      </div>
    </div>
  ),
};

/** Page entière à l'ouverture : une page haute tient en largeur et en hauteur ; le bouton y revient (D-527). */
export const PageEntiere: Story = {
  args: { label: "Plan", src: svg(600, 900), name: "Plan.svg", height: "fixed", initialZoom: "page" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const page = await c.findByRole("button", { name: "Page entière" });
    await waitFor(() => expect(pressed(page)).toBe("true"));
    const zone = c.getByRole("document");
    await waitFor(() => expect(canvasElement.querySelector("img")!.getBoundingClientRect().height).toBeLessThanOrEqual(zone.clientHeight));
    await userEvent.click(c.getByRole("button", { name: "Ajuster à la largeur" }));
    await expect(pressed(c.getByRole("button", { name: "Page entière" }))).toBe("false");
    await userEvent.click(c.getByRole("button", { name: "Page entière" }));
    await expect(pressed(c.getByRole("button", { name: "Page entière" }))).toBe("true");
  },
};

/**
 * Sous `<Activity>` de React (D-558) : une vue cachée puis remontrée garde le document ouvert, sans relecture ni
 * retour au chargement ; la page en cours reste.
 */
let activityLoads = 0;
const countedLoadPdf: typeof loadPdf = async () => {
  activityLoads += 1;
  return loadPdf();
};
function ActivityDemo() {
  const [visible, setVisible] = useState(true);
  const [data] = useState(pdfBlob);
  return (
    <div className="flex flex-col gap-3">
      <Button size="sm" onPress={() => setVisible((v) => !v)}>{visible ? "Cacher" : "Montrer"}</Button>
      <Activity mode={visible ? "visible" : "hidden"}>
        <DocumentViewer label="Facture F-2026-114" data={data} name="Facture.pdf" loadPdf={countedLoadPdf} />
      </Activity>
    </div>
  );
}

export const SousActivity: Story = {
  render: () => <ActivityDemo />,
  play: async ({ canvasElement }) => {
    activityLoads = 0;
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Page 1 / 3")).toBeVisible(), { timeout: 8000 });
    await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
    await waitFor(() => expect(c.getByText("Page 2 / 3")).toBeVisible());
    const loads = activityLoads;
    await userEvent.click(c.getByRole("button", { name: "Cacher" }));
    await userEvent.click(c.getByRole("button", { name: "Montrer" }));
    // Aussitôt remontré : le document est là, à la même page, sans squelette de lecture.
    await expect(c.queryByRole("status", { name: "Lecture du document…" })).toBeNull();
    await waitFor(() => expect(c.getByText("Page 2 / 3")).toBeVisible());
    await expect(activityLoads).toBe(loads);
  },
};

/** À plat dans une zone déjà encadrée (D-607) : ni cadre ni coins, bandeau fin en haut ; un seul cadre, celui de la zone. */
export const APlat: Story = {
  render: () => (
    <div className="flex h-[480px] flex-col rounded-lg border border-line">
      <DocumentViewer label="Facture F-2026-114" data={pdfBlob()} name="Facture F-2026-114.pdf" loadPdf={loadPdf} appearance="flat" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const viewer = c.getByRole("region", { name: "Facture F-2026-114" });
    // Pendant la lecture comme une fois prêt : pas de cadre propre, toute la hauteur du conteneur.
    await expect(getComputedStyle(viewer).borderTopWidth).toBe("0px");
    await waitFor(() => expect(c.getByRole("toolbar")).toHaveTextContent(/1 \/ 3/), { timeout: 4000 });
    const ready = c.getByRole("region", { name: "Facture F-2026-114" });
    await expect(getComputedStyle(ready).borderTopWidth).toBe("0px");
    await expect(Math.round(ready.getBoundingClientRect().height)).toBe(Math.round(canvasElement.querySelector<HTMLElement>(".h-\\[480px\\]")!.clientHeight));
  },
};

/* ---------------------------------------------------------------------------------------------------------------
 * Word, PowerPoint et classeurs (D-645) : moteur `socle-ui/office`, fourni par l'app comme pdf.js.
 */

/** Le fichier de démo est fabriqué avant le rendu (`loaders`), puis passé en `data`. */
const officeFile = (make: () => Promise<Uint8Array>): Pick<Story, "loaders" | "render"> => ({
  loaders: [async () => ({ file: await make() })],
  render: (args, { loaded }) => {
    const props = { ...(args as DocumentViewerProps), data: loaded.file as Uint8Array } as DocumentViewerProps;
    return <DocumentViewer {...props} />;
  },
});
const officeRoot = (canvas: HTMLElement) => canvas.querySelector<HTMLElement>("[data-office]")?.shadowRoot ?? null;

/** Rapport Word : pages blanches à sa taille (A4), titres, gras, tableau ; un saut de page fait une deuxième page. */
export const Word: Story = {
  ...officeFile(makeDocx),
  args: { label: "Rapport trimestriel", name: "Rapport trimestriel.docx", loadOffice, onDownload: fn() },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Page 1 / 2")).toBeVisible(), { timeout: 8000 });
    await expect(c.getByRole("document", { name: "Rapport trimestriel, 2 pages" })).toBeVisible();
    const root = officeRoot(canvasElement)!;
    const pages = root.querySelectorAll<HTMLElement>("section.docx");
    await expect(pages).toHaveLength(2);
    await expect(getComputedStyle(pages[0]!).backgroundColor).toBe("rgb(255, 255, 255)");
    await expect(root.textContent).toContain("Rapport trimestriel");
    await expect(root.querySelector("table")?.textContent).toContain("Nord");
    const bold = [...root.querySelectorAll<HTMLElement>("span")].find((span) => span.textContent === "+12 %")!;
    await expect(Number(getComputedStyle(bold).fontWeight)).toBeGreaterThanOrEqual(700);
    // Ajusté à la largeur : la page A4 (794 px) occupe la largeur de la zone.
    const zone = c.getByRole("document").getBoundingClientRect().width;
    await waitFor(() => expect(Math.abs(pages[0]!.getBoundingClientRect().width - (zone - 32))).toBeLessThan(4));
    await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
    await waitFor(() => expect(c.getByText("Page 2 / 2")).toBeVisible());
  },
};

/** Présentation : diapositives 16:9 dessinées, positions, couleurs du thème, puces, image, tableau ; « Diapositive n / N ». */
export const PowerPoint: Story = {
  ...officeFile(makePptx),
  args: { label: "Bilan du trimestre", name: "Bilan.pptx", loadOffice },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Diapositive 1 / 2")).toBeVisible(), { timeout: 8000 });
    await expect(c.getByRole("document", { name: "Bilan du trimestre, 2 diapositives" })).toBeVisible();
    const root = officeRoot(canvasElement)!;
    const slides = root.querySelectorAll<HTMLElement>(".slide");
    await expect(slides).toHaveLength(2);
    const first = slides[0]!;
    // 1 280 × 720 à 100 % : le rapport 16:9 est gardé à toute échelle.
    const box = first.getBoundingClientRect();
    await expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.01);
    // Le titre hérite du masque : police du thème (Georgia), gras, couleur tx2.
    const title = [...first.querySelectorAll<HTMLElement>("span")].find((span) => span.textContent === "Bilan du trimestre")!;
    await expect(getComputedStyle(title).color).toBe("rgb(27, 42, 74)");
    await expect(getComputedStyle(title).fontFamily).toContain("Georgia");
    // Puces du masque : « • » au niveau 1, « – » au niveau 2.
    const bullets = [...first.querySelectorAll(".bullet")].map((bullet) => bullet.textContent);
    await expect(bullets).toEqual(["•", "–", "•"]);
    // Ellipse : géométrie SVG ; bandeau du masque dessiné sous le contenu.
    await expect(first.querySelector("svg.geometry path")).not.toBeNull();
    await expect(first.querySelector("img")?.getAttribute("alt")).toBe("Logo bleu");
    await expect(slides[1]!.querySelector("table")?.textContent).toContain("Ouest");
    await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
    await waitFor(() => expect(c.getByText("Diapositive 2 / 2")).toBeVisible());
  },
};

/** Classeur Excel : un onglet par feuille visible, grille A, B, C…, valeurs mises en forme, fusion, en-tête coloré. */
export const Classeur: Story = {
  ...officeFile(makeXlsx),
  args: { label: "Ventes 2026", name: "Ventes 2026.xlsx", loadOffice },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const tabs = await c.findByRole("tablist", { name: "Feuilles du classeur" }, { timeout: 8000 });
    await expect(within(tabs).getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Ventes", "Notes"]);
    await expect(c.getByRole("columnheader", { name: "A" })).toBeVisible();
    const merged = c.getByRole("cell", { name: "Synthèse des ventes" });
    await expect(merged.getAttribute("colspan")).toBe("4");
    await expect(getComputedStyle(merged).backgroundColor).toBe("rgb(47, 111, 219)");
    await expect(getComputedStyle(merged).textAlign).toBe("center");
    await expect(c.getByRole("cell", { name: /^1\s?234,50\s€$/ })).toBeVisible();
    await expect(c.getByRole("cell", { name: "45,67%" })).toBeVisible();
    await expect(c.getByRole("cell", { name: "15/01/2026" })).toBeVisible();
    await userEvent.click(within(tabs).getByRole("tab", { name: "Notes" }));
    await expect(await c.findByRole("cell", { name: "Chiffres provisoires" })).toBeVisible();
  },
};

/** Classeur OpenDocument : texte affiché tel qu'enregistré ; le million de lignes vides répétées n'est pas lu. */
export const ClasseurOds: Story = {
  ...officeFile(makeOds),
  args: { label: "Budget", name: "Budget.ods", loadOffice },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(await c.findByRole("cell", { name: "850,00 €" }, { timeout: 8000 })).toBeVisible();
    await expect(getComputedStyle(c.getByRole("cell", { name: "Poste" })).fontWeight).toBe("700");
    await expect(c.queryByRole("tablist")).toBeNull();
    await expect(c.getAllByRole("row")).toHaveLength(3);
  },
};

/** Sans `loadOffice`, un document Office ne s'affiche pas ; « Télécharger » reste (D-645). */
export const SansMoteurOffice: Story = {
  ...officeFile(makeDocx),
  args: { label: "Rapport", name: "Rapport.docx", onDownload: fn() },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(await c.findByText("Aperçu Word, Excel et PowerPoint indisponible dans cette app.")).toBeVisible();
    await expect(c.getAllByRole("button", { name: "Télécharger" }).length).toBeGreaterThan(0);
  },
};

/** Fichier Office abîmé : « Document illisible », cause, « Réessayer ». */
export const OfficeAbime: Story = {
  args: { label: "Bilan", data: new Uint8Array([80, 75, 3, 4, 0, 0]), name: "Bilan.pptx", loadOffice },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(await c.findByText("Ce fichier est abîmé, ou son contenu ne se lit pas.", {}, { timeout: 8000 })).toBeVisible();
    await expect(c.getByRole("button", { name: "Réessayer" })).toBeVisible();
  },
};
