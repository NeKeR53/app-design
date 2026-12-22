import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../../components/Button/Button";
import { Drawer, PropertyRow, type DetailHeader, type DetailSection } from "./Drawer";
import { TextInput } from "../../components/TextInput/TextInput";
import { Select } from "../../components/Select/Select";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { DetailPanel } from "../../index";
import type { Action } from "../ActionBar/ActionBar";
import { Copy } from "../../../.storybook/story-icons";

const svg = (d: string) => () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d={d} />
  </svg>
);
const Pencil = svg("M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z");
const Download = svg("M12 3v12m0 0-4-4m4 4 4-4M4 21h16");
const Plus = svg("M12 5v14M5 12h14");

const meta: Meta<typeof Drawer> = {
  title: "Patterns/Drawer",
  component: Drawer,
  parameters: { layout: "padded" },
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("storybook:detail")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj<typeof Drawer>;

export function DemoDetail() {
  const [pub, setPub] = useState(false);
  return (
    <Drawer>
      <Drawer.Section id="props" title="Propriétés">
        <Drawer.Row label="Statut" value="En relecture" />
        <Drawer.Row label="Responsable" value="Camille Martin" />
        <Drawer.Row label="Échéance" value="" action={{ type: "link", label: "Modifier", onPress: () => {} }} />
        <Drawer.Row label="Étiquettes" value="Ventes, Région Sud-Ouest, Trimestriel" />
      </Drawer.Section>
      <Drawer.Section id="share" title="Partage">
        <Drawer.Row label="Lien public" value={pub ? "Activé" : "Désactivé"} action={{ type: "switch", isSelected: pub, onChange: setPub }} />
        <Drawer.Row label="Identifiant" value="DOC-2026-0412" icon={<Copy />} action={{ type: "icon", icon: <Copy />, label: "Copier l'identifiant", onPress: () => {} }} />
        <Drawer.Row label="Accès" value="3 personnes" />
      </Drawer.Section>
      <Drawer.Section id="files" title="Fichiers" footer={<Button size="sm">Exporter l'historique</Button>}>
        <Drawer.Row label="Pièces jointes" value="2 fichiers" details={<ul className="m-0 list-none p-0"><li>synthese.pdf — 1,8 Mo</li><li>annexes.xlsx — 2,4 Mo</li></ul>} />
      </Drawer.Section>
    </Drawer>
  );
}

export const ParDefaut: Story = { render: () => <div className="w-[300px] border border-line"><DemoDetail /></div> };

export const Vide: Story = { render: () => <div className="w-[300px] border border-line"><Drawer /></div> };

/** Un réglage s'applique tout de suite (D-007) ; valeur vide « — » ; icônes alignées par section (D-057). */
export const ActionImmediate: Story = {
  render: ParDefaut.render!,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("switch", { name: "Lien public" }));
    await expect(c.getByText("Activé")).toBeVisible();
    await expect(c.getByText("—")).toBeVisible();
    const lab = (t: string) => c.getByText(t, { selector: "dt" }).getBoundingClientRect().left;
    await expect(lab("Accès")).toBe(lab("Identifiant"));
  },
};

/** Sections repliables, état mémorisé (D-061). */
export const Sections: Story = {
  render: ParDefaut.render!,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /Propriétés/ }));
    await waitFor(() => expect(c.queryByText("Camille Martin")).toBeNull());
    await expect(localStorage.getItem("storybook:detail:sections")).toContain('"props":true');
  },
};

/** En-tête de section en accordéon (APG) : bouton dans un titre de niveau 3, relié au contenu par `aria-controls`. */
export const SectionsAccordeon: Story = {
  render: ParDefaut.render!,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const heading = c.getByRole("heading", { level: 3, name: /Propriétés/ });
    const button = within(heading).getByRole("button", { name: /Propriétés/ });
    const body = document.getElementById(button.getAttribute("aria-controls") ?? "");
    await expect(body).not.toBeNull();
    await expect(body).toContainElement(c.getByText("Camille Martin"));
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(body).not.toBeVisible());
    await expect(document.getElementById(button.getAttribute("aria-controls")!)).toBe(body);
  },
};

/** Ligne qui s'ouvre sur place (D-060). */
export const LigneDepliable: Story = {
  render: ParDefaut.render!,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button", { name: /Pièces jointes/ });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(c.getByText(/synthese.pdf/)).toBeVisible();
  },
};

/* ---------- Forme déclarative (D-180 à D-185) ---------- */

const CLIENT = {
  nom: "Atelier Lemoine et fils, menuiserie",
  ville: "Nantes · client depuis 2019",
  encours: 12480,
  debut: "2019-03-14",
  mail: "contact@lemoine.example",
  fax: "",
  code: "CLI-00412",
  tags: ["Bois", "Grands comptes"],
  notes: "",
};

function clientPanel(log: (s: string) => void = () => {}): { header: DetailHeader; sections: DetailSection[] } {
  const actions: Action[] = [
    { id: "edit", label: "Modifier", icon: <Pencil />, onPress: () => log("Modifier") },
    { id: "pdf", label: "Exporter en PDF", icon: <Download />, onPress: () => new Promise((r) => setTimeout(r, 50)).then(() => log("Exporter en PDF")) },
    { id: "mail", label: "Envoyer un courriel", onPress: () => log("Envoyer un courriel") },
    { id: "del", label: "Supprimer le client", danger: true, onPress: () => log("Supprimer") },
  ];
  return {
    header: { title: CLIENT.nom, subtitle: CLIENT.ville, status: { label: "Actif", tone: "success" }, actions },
    sections: [
      {
        id: "infos",
        title: "Informations",
        fields: [
          { label: "Encours", value: CLIENT.encours, type: "money" },
          { label: "Client depuis", value: CLIENT.debut, type: "date" },
          { label: "Courriel", value: CLIENT.mail, type: "email" },
          { label: "Fax", value: CLIENT.fax, hideEmpty: true },
          { label: "Code", value: CLIENT.code, type: "code", action: { type: "icon", icon: <Copy />, label: "Copier le code", onPress: () => log("Copier") } },
          { label: "Étiquettes", value: CLIENT.tags, type: "tags" },
          { label: "Relance", value: null },
        ],
      },
      {
        id: "histo",
        title: "Historique",
        summary: { label: "2 en retard", tone: "warning" },
        actions: [{ id: "add", label: "Ajouter une facture", icon: <Plus />, onPress: () => log("Ajouter une facture") }],
        fields: [
          { label: "F-2026-118", value: "1 200,00 € · échue le 2 nov." },
          { label: "F-2026-131", value: "860,00 € · échue le 15 nov." },
        ],
      },
      { id: "notes", title: "Notes", content: CLIENT.notes, empty: "Aucune note", defaultCollapsed: true },
      { id: "desc", title: "Description", content: "Atelier familial.\nTrois sites en Loire-Atlantique." },
    ],
  };
}

const frame = (node: ReactNode) => <div className="h-[560px] w-[320px] overflow-auto border border-line">{node}</div>;

export const Declaratif: Story = {
  render: () => frame(<Drawer {...clientPanel()} />),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { level: 2, name: CLIENT.nom })).toBeVisible();
    await expect(c.getByText("Actif")).toBeVisible();
    await expect(c.getByText("Nantes · client depuis 2019")).toBeVisible();
    // hideEmpty retire « Fax » ; une valeur vide sans hideEmpty affiche « — ».
    await expect(c.queryByText("Fax")).toBeNull();
    await expect(c.getByText("Relance", { selector: "dt" })).toBeVisible();
    // Valeurs typées, rendues par FormattedValue (D-182).
    await expect(c.getByText(/12\s480,00\s€/)).toBeVisible();
    await expect(c.getByText("14 mars 2019")).toBeVisible();
    await expect(c.getByRole("link", { name: new RegExp(CLIENT.mail) })).toHaveAttribute("href", `mailto:${CLIENT.mail}`);
    // Étiquettes : un TagGroup de lecture nommé par le libellé du champ, pas un texte « a, b » (D-433).
    const tags = c.getByRole("grid", { name: "Étiquettes" });
    await expect(within(tags).getAllByRole("row").map((r) => r.textContent)).toEqual(["Bois", "Grands comptes"]);
    // Section sans champ ni contenu : texte vide ; texte libre : paragraphe.
    await expect(c.getByText(/Trois sites/)).toBeVisible();
    await expect(c.getByRole("button", { name: /Notes/ })).toHaveAttribute("aria-expanded", "false");
  },
};

const TRASH = svg("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13");
const SEND = svg("M21 3 10 14M21 3l-7 18-4-7-7-4Z");
const quote = (log: (s: string) => void = () => {}): { header: DetailHeader; sections: DetailSection[] } => ({
  header: {
    title: "Claire Fournier",
    mark: true,
    figure: { value: 41500, type: "money", decimals: 0 },
    subtitle: "Mobilier de la médiathèque",
    actions: [
      { id: "relancer", label: "Relancer", icon: <SEND />, onPress: () => log("Relancer") },
      { id: "modifier", label: "Modifier", icon: <Pencil />, onPress: () => log("Modifier") },
      { id: "supprimer", label: "Supprimer", icon: <TRASH />, danger: true, onPress: () => log("Supprimer") },
    ],
  },
  sections: [
    { id: "montant", breakdown: { label: "Montant du devis", type: "money", decimals: 0, items: [{ id: "f", label: "Fourniture", value: 29880 }, { id: "p", label: "Livraison et pose", value: 7890 }, { id: "r", label: "Reprise de l’ancien", value: 3730 }] } },
    { id: "echeance", deadline: { start: "2026-12-18", end: "2026-12-23", value: "2026-12-22", label: "Expire demain" } },
    { id: "note", note: "Pose en deux jours, salle fermée au public." },
  ],
});

/** D-811 : le total à côté du nom, sa répartition et son échéance dessinées, les actions en toutes lettres. */
export const FicheDessinee: Story = {
  render: function Render() {
    const [log, setLog] = useState<string[]>([]);
    return (
      <>
        <div className="h-[480px] w-[400px] overflow-auto border border-line"><Drawer {...quote((s) => setLog((l) => [...l, s]))} /></div>
        <p data-testid="log">{log.join(" | ")}</p>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const title = c.getByRole("heading", { level: 2, name: "Claire Fournier" });
    const figure = c.getByText(/^41\s500\s€$/);
    // Le nom et le chiffre sont sur la même ligne ; le nom ne s'écrit qu'une fois.
    await expect(Math.abs(title.getBoundingClientRect().top - figure.getBoundingClientRect().top)).toBeLessThan(4);
    await expect(c.getAllByText("Claire Fournier")).toHaveLength(1);
    await expect(canvasElement.querySelectorAll("[data-part]")).toHaveLength(3);
    await expect(c.getByText("Expire demain")).toBeVisible();
    await expect(c.queryByRole("heading", { level: 3 })).toBeNull();
    // Deux boutons à texte, la suppression à icône au bord droit ; pas de « … ».
    const bar = within(c.getByRole("group", { name: "Actions sur Claire Fournier" }));
    await expect(bar.getByRole("button", { name: "Relancer" })).toHaveTextContent("Relancer");
    await expect(bar.queryByRole("button", { name: "Plus d'actions" })).toBeNull();
    await userEvent.click(bar.getByRole("button", { name: "Relancer" }));
    await waitFor(() => expect(c.getByTestId("log")).toHaveTextContent("Relancer"));
    // Supprimer demande toujours confirmation (D-115).
    await userEvent.click(bar.getByRole("button", { name: "Supprimer" }));
    const dialog = await waitFor(() => within(document.body).getByRole("alertdialog"));
    await expect(c.getByTestId("log")).not.toHaveTextContent("Supprimer");
    await userEvent.click(within(dialog).getAllByRole("button").at(-1)!);
    await waitFor(() => expect(c.getByTestId("log")).toHaveTextContent("Supprimer"));
  },
};

/** Le nom et le chiffre restent en haut quand le contenu défile. */
export const FicheQuiDefile: Story = {
  render: () => <div data-testid="scroll" className="h-[180px] w-[400px] overflow-auto border border-line"><Drawer {...quote()} /></div>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const box = c.getByTestId("scroll");
    box.scrollTop = 200;
    await waitFor(() => expect(c.getByRole("heading", { level: 2 }).getBoundingClientRect().top).toBeGreaterThanOrEqual(box.getBoundingClientRect().top));
    await expect(c.getByRole("button", { name: "Relancer" }).getBoundingClientRect().bottom).toBeLessThan(box.getBoundingClientRect().top + 60);
  },
};

export const DeclaratifActions: Story = {
  render: function Render() {
    const [done, setDone] = useState<string[]>([]);
    return (
      <div>
        {frame(<Drawer {...clientPanel()} onActionDone={(a) => setDone((d) => [...d, a.label])} />)}
        <p className="mt-2 text-sm text-fg-2" data-testid="done">{done.join(" | ")}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const head = c.getByRole("group", { name: `Actions sur ${CLIENT.nom}` });
    // Zone panel (D-811) : deux boutons à texte, le reste et la suppression dans « … ».
    await expect(within(head).getByRole("button", { name: "Modifier" })).toBeVisible();
    await expect(within(head).getByRole("button", { name: "Exporter en PDF" })).toBeVisible();
    await expect(within(head).getByRole("button", { name: "Plus d'actions" })).toBeVisible();
    await userEvent.click(within(head).getByRole("button", { name: "Exporter en PDF" }));
    await waitFor(() => expect(c.getByTestId("done")).toHaveTextContent("Exporter en PDF"));
    const sec = c.getByRole("group", { name: "Actions sur Historique" });
    await userEvent.click(within(sec).getByRole("button", { name: "Ajouter une facture" }));
    await waitFor(() => expect(c.getByTestId("done")).toHaveTextContent("Ajouter une facture"));
  },
};

export const DeclaratifReplie: Story = {
  render: () => frame(<Drawer {...clientPanel()} />),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const notes = c.getByRole("button", { name: /Notes/ });
    await expect(c.queryByText("Aucune note")).toBeNull();
    await userEvent.click(notes);
    await expect(c.getByText("Aucune note")).toBeVisible();
    await expect(localStorage.getItem("storybook:detail:sections")).toContain('"notes":false');
    // Le résumé reste lisible, section repliée.
    await userEvent.click(c.getByRole("button", { name: /Historique/ }));
    await waitFor(() => expect(c.queryByText("F-2026-118")).toBeNull());
    await expect(c.getByText("2 en retard")).toBeVisible();
  },
};

function EtatsDemo() {
  const [state, setState] = useState<"loading" | "error" | "notfound" | "empty" | "reload" | "stale">("loading");
  const data = clientPanel();
  const props =
    state === "loading" ? { isLoading: true } :
    state === "error" ? { hasError: true, onRetry: () => setState("reload") } :
    state === "notfound" ? { isNotFound: true } :
    state === "empty" ? { emptyMessage: "Aucun client sélectionné." } :
    state === "reload" ? { ...data, isLoading: true } :
    { ...data, hasError: true, onRetry: () => setState("reload") };
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1">
        {(["loading", "error", "notfound", "empty", "reload", "stale"] as const).map((s) => (
          <Button key={s} size="sm" onPress={() => setState(s)}>{s}</Button>
        ))}
      </div>
      {frame(<Drawer {...props} />)}
    </div>
  );
}

export const DeclaratifEtats: Story = {
  render: () => <EtatsDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByRole("status", { name: "Chargement…" })).toBeInTheDocument());
    await userEvent.click(c.getByRole("button", { name: "error" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Impossible de charger le détail");
    await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
    // Rechargement avec données : barre fine, données gardées.
    await expect(c.getByRole("progressbar")).toBeInTheDocument();
    await expect(c.getByRole("heading", { level: 2, name: CLIENT.nom })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "stale" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Le détail n'a pas pu être mis à jour.");
    await expect(c.getByRole("heading", { level: 2, name: CLIENT.nom })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "notfound" }));
    await expect(c.getByText("Élément introuvable")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "empty" }));
    await expect(c.getByText("Aucun client sélectionné.")).toBeVisible();
  },
};

/** Ancien nom déprécié (D-336) : `DetailPanel` et ses parties restent utilisables jusqu'à 2.0.0. */
export const AncienNom: Story = {
  render: () => (
    <div className="w-[300px] border border-line">
      <DetailPanel>
        <DetailPanel.Section id="props" title="Propriétés">
          <DetailPanel.Row label="Statut" value="En relecture" />
        </DetailPanel.Section>
      </DetailPanel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("En relecture")).toBeVisible();
  },
};

/** Accès refusé (`isForbidden`) : cadenas, « Vous n'avez pas accès à cet élément », « Demander l'accès » ; aucune donnée montrée (D-351). */
export const AccesRefuse: Story = {
  render: () => {
    const [asked, setAsked] = useState(false);
    return (
      <div>
        <output data-testid="asked">{String(asked)}</output>
        {frame(<Drawer isForbidden header={{ title: "Contrat secret" }} onRequestAccess={() => setAsked(true)} />)}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Vous n'avez pas accès à cet élément" })).toBeVisible();
    await expect(c.getByText("Demandez l'accès à un administrateur.")).toBeVisible();
    await expect(c.queryByText("Contrat secret")).toBeNull();
    await expect(canvasElement.querySelector('[data-variant="forbidden"] svg')).not.toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Demander l'accès" }));
    await waitFor(() => expect(c.getByTestId("asked").textContent).toBe("true"));
  },
};

/** Sections rangées par l'utilisateur : poignée au survol, flèches au clavier, ordre mémorisé (D-399). */
function Rangement({ shown = true }: { shown?: boolean }) {
  const sections: DetailSection[] = [
    { id: "plan", title: "Plan", content: "Trois étapes." },
    { id: "modifs", title: "Modifications", content: "Deux fichiers." },
    { id: "notes", title: "Notes", content: "Rien à signaler." },
  ];
  return shown ? (
    <div className="w-[300px] border border-line">
      <Drawer header={{ title: "Conversation" }} sections={sections} reorderable orderKey="rangement" />
    </div>
  ) : (
    <p>Fermé</p>
  );
}

export const SectionsRangees: Story = {
  render: function Render() {
    const [shown, setShown] = useState(true);
    return (
      <>
        <button type="button" onClick={() => setShown((v) => !v)}>Basculer</button>
        <Rangement shown={shown} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const titles = () => c.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    await expect(titles()).toEqual(["Plan", "Modifications", "Notes"]);
    const handle = c.getByRole("button", { name: /^Déplacer la section Modifications/ });
    handle.focus();
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(titles()).toEqual(["Modifications", "Plan", "Notes"]));
    await expect(c.getByRole("status")).toHaveTextContent("Section Modifications déplacée en position 1 sur 3");
    // Fermé puis rouvert : l'ordre choisi est gardé.
    await userEvent.click(c.getByRole("button", { name: "Basculer" }));
    await userEvent.click(c.getByRole("button", { name: "Basculer" }));
    await waitFor(() => expect(titles()).toEqual(["Modifications", "Plan", "Notes"]));
  },
};

const onSave = fn();
const onCancelForm = fn();
function FormDrawer({ dirty = true }: { dirty?: boolean }) {
  return (
    <div className="w-[400px] border border-line">
      <Drawer form={{ onSubmit: onSave, onCancel: onCancelForm, submitLabel: "Enregistrer", isDirty: dirty }}>
        <Drawer.Section id="f-general" title="Général">
          <TextInput label="Nom" defaultValue="Atlas" />
        </Drawer.Section>
      </Drawer>
    </div>
  );
}

/** Mode formulaire (D-509) : pied collé en bas, Mod+Entrée envoie, Échap demande avant de perdre la saisie. */
export const FormulaireDansLePanneau: Story = {
  beforeEach: () => {
    onSave.mockClear();
    onCancelForm.mockClear();
  },
  render: () => <FormDrawer />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("textbox", { name: /^Nom/ }));
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await expect(onSave).toHaveBeenCalledTimes(1);
    await userEvent.click(c.getByRole("button", { name: "Enregistrer" }));
    await expect(onSave).toHaveBeenCalledTimes(2);
    await userEvent.click(c.getByRole("textbox", { name: /^Nom/ }));
    await userEvent.keyboard("{Escape}");
    const dlg = await waitFor(() => within(document.body).getByRole("alertdialog"));
    await expect(onCancelForm).not.toHaveBeenCalled();
    await userEvent.click(within(dlg).getAllByRole("button").at(-1)!);
    await waitFor(() => expect(onCancelForm).toHaveBeenCalledTimes(1));
  },
};

/** Tout replier (D-510) : dès 3 sections, en haut du panneau ; le libellé suit l'état. */
export const ToutReplier: Story = {
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.endsWith("detail:sections")) localStorage.removeItem(k);
  },
  render: () => (
    <div className="w-[400px] border border-line">
      <Drawer>
        <Drawer.Section id="r-a" title="Général"><PropertyRow label="Nom" value="Atlas" /></Drawer.Section>
        <Drawer.Section id="r-b" title="Équipe"><PropertyRow label="Responsable" value="Camille Martin" /></Drawer.Section>
        <Drawer.Section id="r-c" title="Historique"><PropertyRow label="Créé le" value="2 décembre" /></Drawer.Section>
      </Drawer>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Tout replier" }));
    for (const name of ["Général", "Équipe", "Historique"]) await expect(c.getByRole("button", { name })).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(c.getByRole("button", { name: "Tout déplier" }));
    await expect(c.getByRole("button", { name: "Historique" })).toHaveAttribute("aria-expanded", "true");
  },
};

const autoSaveDrawer = fn();
/** Enregistrement automatique (D-511) : l'état en haut du panneau, sans pied. */
export const EnregistrementAutomatique: Story = {
  beforeEach: () => {
    autoSaveDrawer.mockClear();
  },
  render: () => (
    <div className="w-[400px] border border-line">
      <Drawer form={{ onSubmit: fn(), submitLabel: "Enregistrer", autosave: { onSave: autoSaveDrawer, delay: 200 } }}>
        <Drawer.Section id="a-general" title="Général">
          <TextInput label="Nom" defaultValue="Atlas" isRequired />
        </Drawer.Section>
      </Drawer>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: "Enregistrer" })).toBeNull();
    await userEvent.type(c.getByRole("textbox", { name: /Nom/ }), " 2");
    await waitFor(() => expect(autoSaveDrawer).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(c.getByRole("status")).toHaveTextContent("Enregistré"));
  },
};

/** Avec un en-tête d'objet : « Tout replier » dans la ligne du titre, titre à la taille du nom de page (D-528, D-529). */
export const ToutReplierDansLEnTete: Story = {
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.endsWith("detail:sections")) localStorage.removeItem(k);
  },
  render: () => (
    <div className="w-[400px] border border-line">
      <Drawer
        header={{ title: "Atlas", subtitle: "Projet" }}
        sections={[
          { id: "h-a", title: "Général", fields: [{ label: "Nom", value: "Atlas" }] },
          { id: "h-b", title: "Équipe", fields: [{ label: "Responsable", value: "Camille Martin" }] },
          { id: "h-c", title: "Historique", fields: [{ label: "Créé le", value: "2 décembre" }] },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const title = c.getByRole("heading", { name: "Atlas" });
    const collapse = c.getByRole("button", { name: "Tout replier" });
    // Même ligne que le titre : leurs boîtes se chevauchent verticalement.
    const t = title.getBoundingClientRect();
    const b = collapse.getBoundingClientRect();
    await expect(b.top).toBeLessThan(t.bottom);
    await userEvent.click(collapse);
    await expect(c.getByRole("button", { name: "Général" })).toHaveAttribute("aria-expanded", "false");
  },
};

/** D-560 : deux champs qui se suivent dans une section de panneau sont à 16 px, sans conteneur à ajouter. */
export const ChampsEspaces: Story = {
  render: () => (
    <Drawer>
      <Drawer.Section id="variable" title="Variable">
        <TextInput label="Secret" isRequired defaultValue="DATABASE" />
        <TextInput label="Clé" isRequired defaultValue="password" />
        <Select label="Produit" isRequired defaultValue="f" options={[{ id: "f", label: "Facturation" }]} />
        <Select label="Composant" isRequired defaultValue="a" options={[{ id: "a", label: "API" }]} />
        <Button variant="subtle">Ajouter une clé</Button>
      </Drawer.Section>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [a, b] = [c.getByRole("textbox", { name: /^Secret/ }), c.getByRole("textbox", { name: /^Clé/ })].map(
      (input) => input.closest(".socle-field")!.getBoundingClientRect(),
    );
    await expect(Math.round(b!.top - a!.bottom)).toBe(16);
    // Un Select laisse un <template> après lui : l'écart tient quand même, bouton compris.
    const stack = [...canvasElement.querySelectorAll<HTMLElement>("[data-section-id=variable] dl > :is(.socle-field, .socle-btn)")];
    await expect(stack).toHaveLength(5);
    for (let i = 1; i < stack.length; i++)
      await expect(Math.round(stack[i]!.getBoundingClientRect().top - stack[i - 1]!.getBoundingClientRect().bottom)).toBe(16);
  },
};

/** D-563 : une rangée de champs côte à côte, ou un SegmentedControl, est à 16 px du champ qui suit. */
export const RangeeDeChamps: Story = {
  render: () => (
    <Drawer>
      <Drawer.Section id="portee" title="Variable">
        <SegmentedControl label="Portée" options={[{ value: "p", label: "Produit" }, { value: "c", label: "Composant" }]} />
        <TextInput label="Secret" isRequired defaultValue="DATABASE" />
        <div className="flex gap-3">
          <TextInput label="Hôte" isRequired defaultValue="db" />
          <TextInput label="Port" isRequired defaultValue="5432" />
        </div>
        <TextInput label="Clé" isRequired defaultValue="password" />
      </Drawer.Section>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const stack = [...canvasElement.querySelectorAll<HTMLElement>("[data-section-id=portee] dl > *:not(template)")];
    await expect(stack).toHaveLength(4);
    for (let i = 1; i < stack.length; i++)
      await expect(Math.round(stack[i]!.getBoundingClientRect().top - stack[i - 1]!.getBoundingClientRect().bottom)).toBe(16);
  },
};

/**
 * Dans une boîte qui défile, le texte masqué du rangement reste dans le Drawer : il ne fait défiler ni la page ni un
 * parent, une seule barre (D-630).
 */
export const TexteMasqueDansLeDefilement: Story = {
  render: () => (
    <div data-testid="outer" className="h-[240px] w-[300px] overflow-auto">
      <div data-testid="scroller" className="h-[200px] overflow-auto border border-line">
        <Drawer header={{ title: "Conversation" }} sections={Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, title: `Section ${i + 1}`, content: "Contenu." }))} reorderable orderKey="masque" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const live = canvasElement.querySelector<HTMLElement>('[data-testid="scroller"] [role="status"].sr-only')!;
    // Repère du texte masqué : dans le Drawer, pas un ancêtre hors du défilement.
    await expect(c.getByTestId("scroller").contains(live.offsetParent)).toBe(true);
    const outer = c.getByTestId("outer");
    await expect(outer.scrollHeight).toBeLessThanOrEqual(outer.clientHeight);
  },
};

/* ---------- Indicateur d'état à gauche du titre (D-698) ---------- */
function IndicateursDemo() {
  const [waiting, setWaiting] = useState(true);
  const sections: DetailSection[] = [
    {
      id: "now",
      title: "Maintenant",
      ...(waiting ? { indicator: { tone: "warning" as const, label: "1 question en attente", count: 1 } } : {}),
      fields: [{ label: "Question", value: waiting ? "Vous attend" : "" }],
    },
    {
      id: "runs",
      title: "Déclencheurs",
      indicator: { tone: "danger", label: "Dernier passage en échec" },
      fields: [{ label: "Relevé", value: "Échec · 19/12/2026 11:51" }],
    },
    { id: "access", title: "Accès", fields: [{ label: "Dossiers", value: "Son espace seulement" }] },
    { id: "run", title: "En cours", indicator: { tone: "running", label: "Mission en cours" }, fields: [{ label: "Mission", value: "Tri des mails" }] },
    { id: "ok", title: "Session", indicator: { tone: "success", label: "Session à jour" }, fields: [{ label: "Tours", value: "12" }] },
    { id: "info", title: "Mémoire", indicator: { tone: "info", label: "Nouvelle note" }, fields: [{ label: "Carnet", value: "5 notes" }] },
    { id: "idle", title: "Historique", indicator: { tone: "neutral", label: "Rien de nouveau" }, fields: [{ label: "Échanges", value: "8" }] },
  ];
  return (
    <div>
      <Button size="sm" onPress={() => setWaiting((w) => !w)}>
        Basculer l'attente
      </Button>
      {frame(<Drawer sections={sections} sectionIndicators />)}
    </div>
  );
}

export const IndicateurDeSection: Story = {
  render: () => <IndicateursDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const now = c.getByRole("button", { name: /^Maintenant/ });
    const access = c.getByRole("button", { name: /^Accès/ });
    const titleOf = (b: HTMLElement) => [...b.querySelectorAll("span")].find((s) => s.className.includes("truncate"))!;
    const dotOf = (b: HTMLElement) => b.querySelector<HTMLElement>(".socle-dot");
    // Le point est à gauche du titre, centré sur sa ligne.
    const dot = dotOf(now)!;
    const title = titleOf(now);
    const d = dot.getBoundingClientRect();
    const t = title.getBoundingClientRect();
    const line = now.getBoundingClientRect();
    await expect(d.right).toBeLessThanOrEqual(t.left);
    await expect(Math.abs(d.top + d.height / 2 - (line.top + line.height / 2))).toBeLessThanOrEqual(0.5);
    // Libellé accessible : décrit le bouton, sans changer son nom ni le nom de la section.
    await expect(now).toHaveAccessibleDescription("1 question en attente");
    await expect(now).toHaveAccessibleName("Maintenant");
    await expect(c.getByRole("region", { name: "Maintenant" })).toBeTruthy();
    await expect(c.getByText("1", { selector: "[aria-hidden]" })).toBeVisible();
    // Rien à droite du titre : ni pastille ni texte d'état.
    await expect(canvasElement.querySelector("section .socle-badge")).toBeNull();
    // Les titres sont alignés, avec et sans indicateur.
    const accessLeft = titleOf(access).getBoundingClientRect().left;
    await expect(t.left).toBe(accessLeft);
    // Rien ne bouge quand le point disparaît.
    await userEvent.click(c.getByRole("button", { name: "Basculer l'attente" }));
    await waitFor(() => expect(dotOf(c.getByRole("button", { name: /^Maintenant/ }))).toBeNull());
    const after = c.getByRole("button", { name: /^Maintenant/ });
    await expect(titleOf(after).getBoundingClientRect().left).toBe(t.left);
    await expect(after).not.toHaveAttribute("aria-describedby");
  },
};

/** Sans `sectionIndicators` ni indicateur, le titre ne change pas de place (aucune colonne réservée). */
export const SansIndicateur: Story = {
  render: () => frame(<Drawer sections={[{ id: "a", title: "Propriétés", fields: [{ label: "Statut", value: "Actif" }] }]} />),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: /Propriétés/ });
    await expect(button.querySelector("[data-section-indicator]")).toBeNull();
    const section = button.closest("section")!;
    const left = [...button.querySelectorAll("span")][0]!.getBoundingClientRect().left - section.getBoundingClientRect().left;
    await expect(left).toBe(Number.parseFloat(getComputedStyle(section).paddingLeft));
  },
};
