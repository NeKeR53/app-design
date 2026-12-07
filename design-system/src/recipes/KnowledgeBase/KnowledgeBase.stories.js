import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../../components/ChatTranscript/ChatMessage";
import { ChatTranscript } from "../../components/ChatTranscript/ChatTranscript";
import { DocumentViewer } from "../../components/DocumentViewer/DocumentViewer";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { Markdown } from "../../components/Markdown/Markdown";
import { SourceList } from "../../components/SourceList/SourceList";
import { WorkStatus } from "../../components/AgentActivity/WorkStatus";
import { FileText, Plus, RotateCcw, Upload } from "../../icons";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { Drawer } from "../../patterns/Drawer/Drawer";
import { ChatPage } from "../../templates/ChatPage/ChatPage";
import { ListPage } from "../../templates/ListPage/ListPage";
import { RecipeShell, resetStoredState } from "../../../.storybook/recipe-shell";
import { loadPdf, makePdf } from "../../../.storybook/story-pdf";
import { Book, Trash } from "../../../.storybook/story-icons";
const ETATS = {
    attente: { label: "En attente", tone: "neutral" },
    indexation: { label: "Indexation en cours", tone: "pending" },
    indexe: { label: "Indexé", tone: "success" },
    erreur: { label: "Échec", tone: "danger" },
};
const DOCS = [
    { id: "d1", nom: "Guide des drivers LED", pages: 48, passages: 212, taille: 2_400_000, ajoute: "2026-11-02", etat: "indexe" },
    { id: "d2", nom: "Conditions générales de vente", pages: 6, passages: 31, taille: 180_000, ajoute: "2026-10-14", etat: "indexe" },
    { id: "d3", nom: "Catalogue 2026", pages: 96, passages: 388, taille: 18_200_000, ajoute: "2026-09-30", etat: "indexe" },
    { id: "d4", nom: "Notice de l'applique Halo", pages: 8, passages: 26, taille: 1_100_000, ajoute: "2026-11-20", etat: "indexe" },
    { id: "d5", nom: "Procédure de retour", pages: 4, passages: 0, taille: 240_000, ajoute: "2026-11-25", etat: "indexation" },
    { id: "d6", nom: "Fiche de sécurité IP44", pages: 2, passages: 0, taille: 90_000, ajoute: "2026-11-25", etat: "erreur" },
    { id: "d7", nom: "Tarifs professionnels 2026", pages: 12, passages: 54, taille: 800_000, ajoute: "2026-08-21", etat: "indexe" },
    { id: "d8", nom: "Guide de pose des suspensions", pages: 20, passages: 96, taille: 3_200_000, ajoute: "2026-07-03", etat: "indexe" },
];
/** Page citée, telle que le PDF factice l'écrit (ASCII). */
const CITED = {
    d1: { 12: "Garantie des drivers" },
    d2: { 3: "Garantie et exclusions" },
    d3: { 41: "Suspensions sur mesure" },
};
const ascii = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ");
const pdfs = new Map();
/** PDF factice d'un document : une page par numéro, la page citée porte son titre. */
function pdfOf(doc) {
    let blob = pdfs.get(doc.id);
    if (!blob) {
        const titles = Array.from({ length: doc.pages }, (_, i) => (i === 0 ? ascii(doc.nom) : (CITED[doc.id]?.[i + 1] ?? `${ascii(doc.nom)} - ${i + 1}`)));
        blob = new Blob([makePdf(titles)], { type: "application/pdf" });
        pdfs.set(doc.id, blob);
    }
    return blob;
}
const GUIDE_P12 = {
    id: "d1-12",
    docId: "d1",
    page: 12,
    title: "Guide des drivers LED",
    detail: "p. 12",
    excerpt: "Les drivers sont garantis cinq ans à compter de la date de livraison, pièces et main-d'œuvre, sous réserve d'une pose conforme.",
};
const CGV_P3 = {
    id: "d2-3",
    docId: "d2",
    page: 3,
    title: "Conditions générales de vente",
    detail: "p. 3",
    excerpt: "La garantie ne couvre pas les dommages dus à une pose non conforme aux indications de la notice.",
};
const CATALOGUE_P41 = {
    id: "d3-41",
    docId: "d3",
    page: 41,
    title: "Catalogue 2026",
    detail: "p. 41",
    excerpt: "Finitions hors nuancier : comptez trois à quatre semaines de fabrication.",
};
const EXCHANGES = [
    {
        id: "q1",
        question: "Quelle est la durée de garantie des drivers LED ?",
        answer: "Les drivers LED sont garantis **cinq ans** à compter de la livraison, pièces et main-d'œuvre [[1]](#source-1).\n\nLa garantie ne couvre pas une pose non conforme à la notice [[2]](#source-2).",
        sources: [GUIDE_P12, CGV_P3],
    },
    {
        id: "q2",
        question: "Et pour une suspension en finition sur mesure ?",
        answer: "Comptez **trois à quatre semaines** de fabrication pour une finition hors nuancier [[1]](#source-1). Le driver garde sa garantie de cinq ans [[2]](#source-2).",
        sources: [CATALOGUE_P41, GUIDE_P12],
    },
];
const EXAMPLES = [
    "Quelle est la durée de garantie des drivers LED ?",
    "Quel délai pour une suspension en finition sur mesure ?",
    "Peut-on poser l'applique Halo dans une salle de bain ?",
];
function KnowledgeBase({ view: initialView = "questions", state = "answers", openSource = GUIDE_P12.id, selectedDoc = "d1" }) {
    const [view, setView] = useState(initialView);
    const [docs, setDocs] = useState(state === "no-docs" ? [] : DOCS);
    const [exchanges, setExchanges] = useState(state === "answers" ? EXCHANGES : []);
    const [pending, setPending] = useState(state === "searching" ? EXAMPLES[2] : null);
    const [failed, setFailed] = useState(state === "error");
    // Source ouverte dans le panneau : la réponse qui la cite et son rang.
    const [source, setSource] = useState(openSource ? { exchange: "q1", cited: [GUIDE_P12, CGV_P3, CATALOGUE_P41].find((s) => s.id === openSource) } : null);
    const [detailOpen, setDetailOpen] = useState(Boolean(openSource) || Boolean(selectedDoc));
    const [selected, setSelected] = useState(selectedDoc);
    const [startedAt] = useState(() => Date.now() - 4000);
    const ask = (question) => {
        setFailed(false);
        setPending(question);
    };
    const addFiles = (files) => setDocs((all) => [
        ...files.map((f, i) => ({ id: `n${all.length + i}`, nom: f.name.replace(/\.pdf$/i, ""), pages: 1, passages: 0, taille: f.size, ajoute: "2026-11-26", etat: "attente" })),
        ...all,
    ]);
    const openCited = (exchange, cited) => {
        setSource({ exchange, cited });
        setDetailOpen(true);
    };
    const sourceDoc = source ? docs.find((d) => d.id === source.cited.docId) : undefined;
    const doc = docs.find((d) => d.id === selected);
    const questions = (_jsx(ChatPage, { onDropFiles: addFiles, dropLabel: "D\u00E9posez les PDF pour les ajouter \u00E0 la documentation", alerts: failed ? (_jsx(Alert, { tone: "danger", title: "La r\u00E9ponse n'a pas pu \u00EAtre r\u00E9dig\u00E9e", action: { label: "Réessayer", onPress: () => ask(EXAMPLES[2]) }, children: "Le service de recherche ne r\u00E9pond pas. Votre question est gard\u00E9e." })) : undefined, composer: _jsx(ChatComposer, { label: "Votre question", placeholder: "Posez une question sur vos documents\u2026", onSubmit: (text) => ask(text), isRunning: pending !== null, isDisabled: docs.length === 0 }), children: _jsx(ChatTranscript, { empty: docs.length === 0 ? (_jsx(EmptyState, { icon: _jsx(Book, {}), title: "Aucun document", description: "Ajoutez des documents : les r\u00E9ponses s'appuient sur eux seuls, et citent leurs sources.", action: _jsx(Button, { variant: "primary", icon: _jsx(Upload, {}), onPress: () => setView("documents"), children: "Ajouter des documents" }) })) : (_jsx(EmptyState, { title: "Posez une question \u00E0 vos documents", description: "La r\u00E9ponse cite ses sources : un clic ouvre le document \u00E0 la bonne page.", suggestions: EXAMPLES.map((q, i) => ({ id: String(i), label: q, onPress: () => ask(q) })) })), children: exchanges.length > 0 || pending || failed
                ? [
                    ...exchanges.flatMap((e) => [
                        _jsx(ChatMessage, { role: "user", children: e.question }, `${e.id}-q`),
                        _jsx(ChatMessage, { role: "assistant", sources: _jsx(SourceList, { sources: e.sources, currentId: source?.exchange === e.id ? source.cited.id : null, onOpen: (s) => openCited(e.id, s) }), children: _jsx(Markdown, { onLinkPress: (href) => {
                                    const n = Number(href.replace("#source-", ""));
                                    const cited = e.sources[n - 1];
                                    if (cited)
                                        openCited(e.id, cited);
                                }, children: e.answer }) }, `${e.id}-r`),
                    ]),
                    ...(pending || failed
                        ? [
                            _jsx(ChatMessage, { role: "user", children: pending ?? EXAMPLES[2] }, "pending-q"),
                            ...(pending ? [_jsx(WorkStatus, { label: "Recherche dans les documents", startedAt: startedAt }, "pending-w")] : []),
                        ]
                        : []),
                ]
                : null }) }));
    const documents = (_jsx(ListPage, { title: "Documents", description: "Les documents o\u00F9 les r\u00E9ponses vont chercher.", rows: docs, columns: [
            { id: "nom", label: "Nom" },
            { id: "pages", label: "Pages", type: "number" },
            { id: "passages", label: "Passages", type: "number" },
            { id: "ajoute", label: "Ajouté le", type: "date" },
            { id: "etat", label: "État", type: "status", statuses: ETATS },
        ], search: { label: "les documents" }, filters: [{ id: "etat", label: "État", allLabel: "Tous les états", options: Object.entries(ETATS).map(([id, e]) => ({ id, label: e.label })) }], actions: [{ id: "ajouter", label: "Ajouter des documents", icon: _jsx(Upload, {}), primary: true, onPress: () => undefined }], rowActions: (d) => [
            { id: "reindexer", label: "Réindexer", icon: _jsx(RotateCcw, {}), onPress: () => undefined },
            { id: "supprimer", label: "Supprimer", icon: _jsx(Trash, {}), danger: true, confirm: { title: `Supprimer « ${d.nom} » ?`, message: "Le document et ses passages seront effacés." }, onPress: () => setDocs((all) => all.filter((x) => x.id !== d.id)) },
        ], empty: { title: "Aucun document", description: "Ajoutez des PDF, ou déposez-les sur la page : ils sont lus et découpés en passages.", icon: _jsx(Book, {}) }, selectedId: selected, onSelect: (d) => {
            setSelected(d?.id ?? null);
            if (d)
                setDetailOpen(true);
        }, onDropFiles: addFiles, dropLabel: "D\u00E9posez les PDF pour les ajouter \u00E0 la documentation" }));
    const sourcePanel = (_jsx(Drawer, { ...(source && sourceDoc
            ? {
                header: {
                    title: sourceDoc.nom,
                    subtitle: `Page ${source.cited.page} · citée dans la réponse`,
                    actions: [{ id: "documents", label: "Voir dans les documents", icon: _jsx(FileText, {}), onPress: () => { setView("documents"); setSelected(sourceDoc.id); } }],
                },
                sections: [
                    { id: "passage", title: "Passage cité", content: `« ${source.cited.excerpt} »` },
                    {
                        id: "document",
                        title: "Document",
                        content: _jsx(DocumentViewer, { label: sourceDoc.nom, data: pdfOf(sourceDoc), name: `${sourceDoc.nom}.pdf`, loadPdf: loadPdf, page: source.cited.page }),
                    },
                ],
            }
            : {}), emptyMessage: "Cliquez sur une source pour ouvrir le document \u00E0 la bonne page." }));
    const documentPanel = (_jsx(Drawer, { ...(doc
            ? {
                header: {
                    title: doc.nom,
                    subtitle: `PDF · ${doc.pages} page${doc.pages > 1 ? "s" : ""}`,
                    status: ETATS[doc.etat],
                    actions: [
                        { id: "reindexer", label: "Réindexer", icon: _jsx(RotateCcw, {}), onPress: () => undefined },
                        { id: "supprimer", label: "Supprimer", danger: true, confirm: { title: `Supprimer « ${doc.nom} » ?`, message: "Le document et ses passages seront effacés." }, onPress: () => undefined },
                    ],
                },
                sections: [
                    {
                        id: "document",
                        title: "Document",
                        fields: [
                            { label: "Pages", value: doc.pages, type: "number" },
                            { label: "Passages indexés", value: doc.passages, type: "number" },
                            { label: "Taille", value: doc.taille, type: "bytes" },
                            { label: "Ajouté le", value: doc.ajoute, type: "date" },
                        ],
                    },
                    { id: "apercu", title: "Aperçu", content: _jsx(DocumentViewer, { label: doc.nom, data: pdfOf(doc), name: `${doc.nom}.pdf`, loadPdf: loadPdf }) },
                ],
            }
            : {}), emptyMessage: "S\u00E9lectionnez un document pour voir son d\u00E9tail." }));
    const topbar = view === "questions"
        ? [{ id: "nouvelle", label: "Nouvelle conversation", icon: _jsx(Plus, {}), onPress: () => { setExchanges([]); setSource(null); setPending(null); setFailed(false); } }]
        : [];
    return (_jsx(RecipeShell, { page: "documentation", pageTitle: "Documentation", views: [
            { id: "questions", label: "Questions" },
            { id: "documents", label: "Documents" },
        ], activeView: view, onViewChange: (id) => setView(id), actions: topbar.length ? _jsx(ActionBar, { zone: "topbar", actions: topbar }) : undefined, detail: view === "questions" ? sourcePanel : documentPanel, detailWidth: "form", detailExpandable: true, isDetailOpen: detailOpen, onDetailOpenChange: setDetailOpen, children: view === "questions" ? questions : documents }));
}
/* ---------- Stories ---------- */
const meta = {
    title: "Recettes/Base de connaissances",
    component: KnowledgeBase,
    parameters: { layout: "fullscreen" },
    beforeEach: resetStoredState,
};
export default meta;
const body = () => within(document.body);
/** Référence (captures) : deux questions, leurs réponses et leurs sources ; la source 1 est ouverte à sa page dans le panneau. */
export const Reference = {};
/** Une source ouvre son document à la bonne page ; le lien [n] du texte fait de même. */
export const OuvrirUneSource = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const panel = () => within(c.getByRole("complementary", { name: "Détail" }));
        await expect(c.getAllByRole("article", { name: "Assistant" })).toHaveLength(2);
        // La source ouverte est marquée, et le document s'ouvre à sa page.
        const first = c.getAllByRole("list", { name: "Sources" })[0];
        await expect(within(first).getByRole("button", { name: /^Source 1/ })).toHaveAttribute("aria-current", "true");
        await waitFor(() => expect(panel().getByText("Page 12 / 48")).toBeVisible(), { timeout: 10000 });
        // Une autre source : le panneau montre son document, à sa page.
        await userEvent.click(within(first).getByRole("button", { name: /^Source 2/ }));
        await waitFor(() => expect(panel().getByRole("heading", { name: "Conditions générales de vente" })).toBeVisible());
        await waitFor(() => expect(panel().getByText("Page 3 / 6")).toBeVisible(), { timeout: 10000 });
        // Le lien [1] du texte ouvre la même source que la puce 1.
        await userEvent.click(within(c.getAllByRole("article", { name: "Assistant" })[1]).getByRole("link", { name: "[1]" }));
        await waitFor(() => expect(panel().getByRole("heading", { name: "Catalogue 2026" })).toBeVisible());
        await waitFor(() => expect(panel().getByText("Page 41 / 96")).toBeVisible(), { timeout: 10000 });
    },
};
/** Vue « Documents » : la collection, sa recherche et ses filtres ; le document sélectionné dans le panneau. */
export const Documents = {
    args: { view: "documents" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("tab", { name: "Documents" })).toHaveAttribute("aria-selected", "true");
        await expect(c.getByRole("heading", { name: "Documents", level: 1 })).toBeVisible();
        await userEvent.click(c.getByText("Catalogue 2026"));
        const panel = within(c.getByRole("complementary", { name: "Détail" }));
        await waitFor(() => expect(panel.getByRole("heading", { name: "Catalogue 2026" })).toBeVisible());
        await expect(panel.getByText("Indexé")).toBeVisible();
    },
};
/** Aucune question : l'état vide propose des questions d'exemple ; un clic la pose. */
export const Vide = {
    args: { state: "empty", openSource: null, selectedDoc: null },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const examples = c.getByRole("list", { name: "Suggestions" });
        await userEvent.click(within(examples).getByRole("button", { name: EXAMPLES[1] }));
        await expect(c.getByRole("article", { name: "Vous" })).toHaveTextContent(EXAMPLES[1]);
        await expect(c.getByText("Recherche dans les documents")).toBeVisible();
    },
};
/** Aucun document : l'état vide mène à l'ajout ; la saisie attend. */
export const SansDocument = {
    args: { state: "no-docs", openSource: null, selectedDoc: null },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { name: "Aucun document" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Ajouter des documents" }));
        await expect(c.getByRole("tab", { name: "Documents" })).toHaveAttribute("aria-selected", "true");
    },
};
/** Recherche en cours : l'étape de travail sous la question, la saisie montre l'attente. */
export const Recherche = {
    args: { state: "searching", openSource: null, selectedDoc: null },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByText("Recherche dans les documents")).toBeVisible();
    },
};
/** Échec de la réponse : un encart au-dessus de la saisie, avec « Réessayer ». */
export const Erreur = {
    args: { state: "error", openSource: null, selectedDoc: null },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("La réponse n'a pas pu être rédigée")).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
        await expect(c.queryByText("La réponse n'a pas pu être rédigée")).toBeNull();
    },
};
/** Fichiers déposés sur la page : le cadre de dépôt, puis le document entre dans la liste, « En attente ». */
export const Depot = {
    args: { view: "documents", selectedDoc: null },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const page = c.getByRole("heading", { name: "Documents", level: 1 }).closest(".socle-box");
        const data = new DataTransfer();
        data.items.add(new File(["%PDF"], "Garanties 2027.pdf", { type: "application/pdf" }));
        page.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: data }));
        await waitFor(() => expect(c.getByText("Déposez les PDF pour les ajouter à la documentation")).toBeVisible());
        page.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }));
        await waitFor(() => expect(c.getByText("Garanties 2027")).toBeVisible());
        await expect(body().queryByText("Déposez les PDF pour les ajouter à la documentation")).toBeNull();
    },
};
