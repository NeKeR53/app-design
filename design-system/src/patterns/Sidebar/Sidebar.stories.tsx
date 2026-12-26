import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Sidebar } from "./Sidebar";
import { Tuxedo } from "../../components/Companion/Tuxedo";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Avatar } from "../../components/Avatar/Avatar";
import { ArrowDownToLine, MoreHorizontal, Plus } from "../../icons";

const archived = fn();

const meta: Meta<typeof Sidebar> = {
  title: "Patterns/Sidebar",
  component: Sidebar,
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    // Chaque story part d'un état mémorisé vide.
    for (const k of Object.keys(localStorage)) if (k.startsWith("storybook:sidebar")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj<typeof Sidebar>;
const body = () => within(document.body);

/** Appui long au doigt : `pointerdown` tactile, 600 ms d'attente, puis `pointerup` (D-007). */
async function longPress(el: Element) {
  const r = el.getBoundingClientRect();
  const init = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, clientX: r.left + 10, clientY: r.top + r.height / 2 };
  el.dispatchEvent(new PointerEvent("pointerdown", { ...init, buttons: 1 }));
  await new Promise((done) => setTimeout(done, 600));
  el.dispatchEvent(new PointerEvent("pointerup", init));
}

const Doc = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
  </svg>
);

function Demo({ initial = "home", deplie = false, settingsId = "settings" }: { initial?: string; deplie?: boolean; settingsId?: string }) {
  const [sel, setSel] = useState(initial);
  return (
    <div className="flex h-[640px]">
      <div className="w-(--side-w) border-r border-line">
        <Sidebar
          selectedId={sel}
          onSelectionChange={setSel}
          account={
            <Sidebar.Account
              name="Camille Martin"
              detail="Admin"
              onSettings={() => setSel(settingsId)}
              menu={
                <>
                  <DropdownMenu.Item label="Profil" />
                  <DropdownMenu.Item label="Changer de compte" />
                  <DropdownMenu.Separator />
                  <DropdownMenu.Item label="Se déconnecter" />
                </>
              }
            />
          }
        >
          <Sidebar.Item id="home" icon={<Doc />} label="Accueil" />
          <Sidebar.Item
            id="docs"
            icon={<Doc />}
            label="Documents"
            actions={[
              { icon: <Plus />, label: "Nouveau document" },
              { icon: <MoreHorizontal />, label: "Plus d'actions", menu: <DropdownMenu.Item label="Importer" /> },
            ]}
          >
            <Sidebar.Item id="rep" label="Rapports" count={12} />
            <Sidebar.Item id="mod" label="Modèles" />
          </Sidebar.Item>
          <Sidebar.Item id="valid" icon={<Doc />} label="À valider" count={3} />
          <Sidebar.Item id="arch" icon={<Doc />} label="Archives" indicator="locked" />
          <Sidebar.Section id="todo" title="À traiter" limit={3}>
            <Sidebar.TreeItem id="t1" title="Relance fournisseur" subtitle="Validation du devis attendue" meta="Achats" status="warning" actions={<DropdownMenu.Item label="Archiver" />} defaultExpanded={deplie}>
              <Sidebar.TreeItem id="t1a" title="Devis Atelier Nord" subtitle="Envoyé le 12 nov." meta="Achats" unread />
              <Sidebar.TreeItem id="t1b" title="Devis Méca Services" subtitle="Reçu le 14 nov." meta="Achats" />
            </Sidebar.TreeItem>
            <Sidebar.TreeItem id="t2" title="Clôture mensuelle" subtitle="3 écritures à vérifier" meta="Compta" actions={<DropdownMenu.Item label="Archiver" />} />
            <Sidebar.TreeItem id="t3" title="Arrivée de Camille" subtitle="Accès à créer" meta="RH" unread quickActions={[{ icon: <ArrowDownToLine />, label: "Archiver Arrivée de Camille", onPress: archived }]} />
            <Sidebar.TreeItem id="t4" title="Contrat de maintenance" subtitle="Échéance le 30 nov." meta="Juridique" />
            <Sidebar.TreeItem id="t5" title="Inventaire annuel" subtitle="Planifié le 15 déc." meta="Logistique" />
          </Sidebar.Section>
        </Sidebar>
      </div>
      <output data-testid="sel" className="p-4 text-fg-2">{sel}</output>
    </div>
  );
}
const sel = (c: HTMLElement) => within(c).getByTestId("sel").textContent;
/** Traits du connecteur d'une ligne (D-042) : 2 pour un enfant (trait + branche), 1 pour le dernier (coude), 0 sinon. */
const lines = (row: Element) => row.querySelectorAll(".border-tree-line").length;

export const ParDefaut: Story = { render: () => <Demo /> };

/** Un clic sélectionne et change de page ; cliquer l'élément sélectionné ne fait rien (D-039). */
export const Selection: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("row", { name: /À valider/ }));
    await expect(sel(canvasElement)).toBe("valid");
    await expect(c.getByRole("row", { name: /À valider/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowUp}{Enter}");
    await expect(sel(canvasElement)).toBe("docs");
  },
};

/** Page sans entrée de menu (réglages, performance) : aucune ligne ne reste surlignée (D-568). */
export const PageHorsMenu: Story = {
  render: () => <Demo initial="valid" settingsId="" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("row", { name: /À valider/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(c.getByRole("button", { name: /Réglages|Paramètres/ }));
    await expect(sel(canvasElement)).toBe("");
    await waitFor(() => expect(canvasElement.querySelectorAll('[role="row"][aria-selected="true"], [role="row"][data-selected]')).toHaveLength(0));
    await expect(canvasElement.querySelector("[aria-current=page]")).toBeNull();
  },
};

/** Une section se replie au clic sur son titre ; état mémorisé (D-007). */
export const Sections: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("row", { name: /Clôture mensuelle/ })).toBeVisible();
    await userEvent.click(c.getByRole("row", { name: /^À traiter/ }));
    await waitFor(() => expect(c.queryByRole("row", { name: /Clôture mensuelle/ })).toBeNull());
    await expect(localStorage.getItem("storybook:sidebar:open")).toContain('"todo":false');
  },
};

/** Ligne résumé sous un parent replié ; un clic la déplie ; trait et coude (D-042, D-043). */
export const Enfants: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const summary = c.getByRole("row", { name: /2 éléments/ });
    await expect(summary).toHaveTextContent("1 non lu");
    await userEvent.click(summary);
    await waitFor(() => expect(c.getByRole("row", { name: /Devis Atelier Nord/ })).toBeVisible());
    await expect(c.queryByRole("row", { name: /2 éléments/ })).toBeNull();
    // Trait et coude sous les enfants dépliés (D-042, corrigé par D-420) : trait + branche, puis coude.
    await expect({ enfant1: lines(c.getByRole("row", { name: /Devis Atelier Nord/ })), dernier: lines(c.getByRole("row", { name: /Devis Méca Services/ })) }).toEqual({ enfant1: 2, dernier: 1 });
  },
};

/** `defaultExpanded` : le parent s'ouvre déplié, avec le trait ; pas de ligne résumé (D-420). */
export const DeplieParDefaut: Story = {
  render: () => <Demo deplie />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("row", { name: /Devis Atelier Nord/ })).toBeVisible();
    await expect(c.queryByRole("row", { name: /2 éléments/ })).toBeNull();
    await expect(c.getByRole("button", { name: /^Replier Relance fournisseur/ })).toBeVisible();
    await expect(lines(c.getByRole("row", { name: /Devis Méca Services/ }))).toBe(1);
    await expect(localStorage.getItem("storybook:sidebar:open")).toBeNull();
  },
};

/** Le choix de l'utilisateur, mémorisé, l'emporte sur `defaultExpanded` (D-420). */
export const ChoixMemoriseLEmporte: Story = {
  render: () => <Demo deplie />,
  beforeEach: () => {
    localStorage.setItem("storybook:sidebar:open", JSON.stringify({ t1: false }));
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("row", { name: /Devis Atelier Nord/ })).toBeNull();
    await expect(c.getByRole("row", { name: /2 éléments/ })).toBeVisible();
    await userEvent.click(c.getByRole("row", { name: /2 éléments/ }));
    await waitFor(() => expect(c.getByRole("row", { name: /Devis Atelier Nord/ })).toBeVisible());
    await expect(localStorage.getItem("storybook:sidebar:open")).toContain('"t1":true');
  },
};

/** Sous-pages : le chevron déplie sans sélectionner ; le parent d'une sous-page sélectionnée reste déplié (D-056). */
export const SousPages: Story = {
  render: () => <Demo initial="rep" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("row", { name: /Rapports/ })).toHaveAttribute("aria-selected", "true");
    // Trait et coude sous les sous-pages (D-042, corrigé par D-420).
    await expect({ rapports: lines(c.getByRole("row", { name: /Rapports/ })), modeles: lines(c.getByRole("row", { name: /Modèles/ })) }).toEqual({ rapports: 2, modeles: 1 });
    await userEvent.click(c.getByRole("button", { name: /Replier Documents/ }));
    await waitFor(() => expect(c.queryByRole("row", { name: /Modèles/ })).toBeNull());
    await expect(sel(canvasElement)).toBe("rep");
  },
};

/** Sous-pages dépliées par défaut (D-696) : un agent principal, les agents qui travaillent sous lui visibles d'emblée. */
function Agents() {
  const [sel, setSel] = useState("notes");
  return (
    <div className="h-[420px] w-(--side-w)">
      <Sidebar selectedId={sel} onSelectionChange={setSel} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Item id="notes" icon={<Doc />} label="Notes" />
        <Sidebar.Section id="agents" title="Agents">
          <Sidebar.Item id="alfred" icon={<Doc />} label="Alfred" defaultExpanded>
            <Sidebar.Item id="builder" label="Builder" />
            <Sidebar.Item id="veille" label="Veille" count={2} />
          </Sidebar.Item>
        </Sidebar.Section>
      </Sidebar>
    </div>
  );
}

export const SousPagesDeplieesParDefaut: Story = {
  render: () => <Agents />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Ouvert déplié, sans sélection dedans : les sous-pages sont visibles, reliées par le trait (D-042).
    await expect(c.getByRole("row", { name: /Builder/ })).toBeVisible();
    await expect(lines(c.getByRole("row", { name: /Veille/ }))).toBe(1);
    // Le choix de l'utilisateur l'emporte : replié, il le reste.
    await userEvent.click(c.getByRole("button", { name: /Replier Alfred/ }));
    await waitFor(() => expect(c.queryByRole("row", { name: /Builder/ })).toBeNull());
    await userEvent.click(c.getByRole("row", { name: /Notes/ }));
    await expect(c.queryByRole("row", { name: /Builder/ })).toBeNull();
  },
};

/** Les actions du titre de section sont visibles au repos ; l'une ouvre un menu de choix (D-625, D-763). */
export const ActionsDuTitre: Story = {
  render: () => (
    <div className="h-[420px] w-(--side-w)">
      <Sidebar selectedId="a0" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section
          id="agents"
          title="Agents"
          actions={[
            { icon: <Plus />, label: "Nouvelle session" },
            {
              icon: <MoreHorizontal />,
              label: "Trier et regrouper",
              menu: (
                <DropdownMenu.Section selectionMode="single" selectedKeys={["recent"]}>
                  <DropdownMenu.Item id="product" label="Regrouper par produit" />
                  <DropdownMenu.Item id="recent" label="Trier par activité récente" />
                </DropdownMenu.Section>
              ),
            },
          ]}
        >
          {Array.from({ length: 3 }, (_, i) => (
            <Sidebar.TreeItem key={i} id={`a${i}`} title={`Session ${i + 1}`} subtitle="Analyse du ticket" />
          ))}
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Trier et regrouper" })).toBeVisible();
    await expect(c.getByRole("button", { name: "Nouvelle session" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Trier et regrouper" }));
    await waitFor(() => expect(body().getByRole("menuitemradio", { name: "Trier par activité récente" })).toHaveAttribute("aria-checked", "true"));
    await userEvent.keyboard("{Escape}");
  },
};

/** Ligne compacte : titre, produit en étiquette grise à droite, signes d'état ; hauteur d'un élément (D-626). */
export const LigneCompacte: Story = {
  globals: { density: "desktop" },
  render: () => (
    <div className="h-[420px] w-(--side-w)">
      <Sidebar selectedId="a0" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="agents" title="Agents">
          <Sidebar.TreeItem compact id="a0" title="Provisioning Grafana par fichier" subtitle="caché" meta="Portail" actions={<DropdownMenu.Item label="Archiver" />} />
          <Sidebar.TreeItem compact id="a1" title="Routage Kong par en-têtes" meta="Facturation" indicator="activity" />
          <Sidebar.TreeItem compact id="a2" title="Variables d'environnement Docker Compose" meta="Paie" unread />
          <Sidebar.Item id="x" icon={<Plus />} label="Élément de référence" />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /^Provisioning Grafana/ });
    const ref = c.getByRole("row", { name: /^Élément de référence/ });
    await expect(Math.round(row.getBoundingClientRect().height)).toBe(Math.round(ref.getBoundingClientRect().height));
    await expect(c.queryByText("caché")).toBeNull();
    const meta = within(row).getByText("Portail").getBoundingClientRect();
    await expect(meta.top).toBeGreaterThanOrEqual(row.getBoundingClientRect().top);
    await expect(meta.bottom).toBeLessThanOrEqual(row.getBoundingClientRect().bottom);
    await expect(c.getByRole("img", { name: "Non lu" })).toBeVisible();
  },
};

/** Ligne compacte avec état en tête : bulle, roue, question, coche, alerte ; plus de points à droite (D-628). */
export const EtatEnTete: Story = {
  globals: { density: "desktop" },
  render: () => (
    <div className="h-[420px] w-(--side-w)">
      <Sidebar selectedId="s0" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="agents" title="Agents" limit={10}>
          <Sidebar.TreeItem compact state="idle" id="s0" title="Provisioning Grafana" meta="Portail" unread />
          <Sidebar.TreeItem compact state="running" id="s1" title="Routage Kong" meta="Facturation" />
          <Sidebar.TreeItem compact state="question" id="s2" title="Variables Docker" meta="Paie" />
          <Sidebar.TreeItem compact state="done" id="s3" title="Export CSV" meta="Paie" />
          <Sidebar.TreeItem compact state="error" id="s4" title="Migration base" meta="Portail" />
          <Sidebar.Item id="x" icon={<Plus />} label="Élément de référence" />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    for (const name of ["Conversation", "En cours", "À traiter", "Terminé", "Arrêté"]) await expect(c.getByRole("img", { name })).toBeVisible();
    // L'état en tête remplace le point de non-lu.
    await expect(c.queryByRole("img", { name: "Non lu" })).toBeNull();
    // L'icône tombe dans la colonne des icônes d'un élément.
    const ref = c.getByRole("row", { name: /^Élément de référence/ }).querySelector("svg")!.getBoundingClientRect();
    const icon = c.getByRole("img", { name: "Conversation" }).getBoundingClientRect();
    await expect(Math.abs(icon.left + icon.width / 2 - ref.left - ref.width / 2)).toBeLessThanOrEqual(1);
    await expect(c.getByRole("img", { name: "Arrêté" }).className).toContain("text-danger");
  },
};

/** Actions au survol, deux au plus ; le compteur laisse sa place (D-053, D-054, D-055). */
export const ActionsAuSurvol: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const docs = c.getByRole("row", { name: /^Documents/ });
    // Au repos, les actions ne sont pas montées (D-571).
    await expect(within(docs).queryByRole("button", { name: "Nouveau document" })).toBeNull();
    await userEvent.hover(docs);
    await waitFor(() => expect(within(docs).getByRole("button", { name: "Nouveau document" })).toBeVisible());
    const lock = c.getByRole("img", { name: "Lecture seule" });
    await expect(lock).toBeVisible();
    // L'indicateur a son info-bulle (D-055).
    await userEvent.hover(lock);
    await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Lecture seule"), { timeout: 1500 });
  },
};

/**
 * La hauteur d'une ligne ne change ni au survol, ni au focus, ni à la sélection, même quand le « … »
 * de 22 px apparaît (D-368). L'icône du « … » s'aligne sur l'étiquette de la ligne 2.
 */
export const HauteurStable: Story = {
  render: () => <Demo />,
  // Densité « desktop » : la ligne y est au plus juste, le « … » la faisait grandir.
  globals: { density: "desktop" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const height = (el: Element) => el.getBoundingClientRect().height;
    // Une ligne avec icône d'état, une ligne sans : même hauteur au repos.
    const warn = c.getByRole("row", { name: /^Relance fournisseur/ });
    const row = c.getByRole("row", { name: /^Clôture mensuelle/ });
    const docs = c.getByRole("row", { name: /^Documents/ });
    const h = height(row);
    const hDocs = height(docs);
    await expect(height(warn)).toBe(h);
    await expect(within(row).queryByRole("button", { name: "Actions sur Clôture mensuelle" })).toBeNull();
    // Survol : le « … » apparaît, la ligne garde sa hauteur.
    await userEvent.hover(row);
    const more = await waitFor(() => within(row).getByRole("button", { name: "Actions sur Clôture mensuelle" }));
    await expect(more).toBeVisible();
    await expect(height(row)).toBe(h);
    // L'icône (14 px, centrée dans 22 px) finit au même bord que l'étiquette de la ligne 2.
    const glyphRight = more.getBoundingClientRect().right - 4;
    await expect(Math.abs(glyphRight - within(row).getByText("Compta").getBoundingClientRect().right)).toBeLessThanOrEqual(1);
    await userEvent.hover(warn);
    await waitFor(() => expect(within(warn).getByRole("button", { name: "Actions sur Relance fournisseur" })).toBeVisible());
    await expect(height(warn)).toBe(h);
    // Ligne d'une ligne, avec deux actions : même règle.
    await userEvent.hover(docs);
    await waitFor(() => expect(within(docs).getByRole("button", { name: "Nouveau document" })).toBeVisible());
    await expect(height(docs)).toBe(hDocs);
    // Sélection, puis focus clavier sur la ligne voisine : même hauteur.
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-selected", "true");
    await userEvent.unhover(row);
    // Sélectionné sans survol : les actions se cachent, l'état reste lisible (D-386).
    await expect(more).not.toBeVisible();
    await expect(height(row)).toBe(h);
    await userEvent.keyboard("{ArrowUp}");
    await expect(height(row)).toBe(h);
  },
};

/**
 * Écart entre les lignes (D-395, D-760) : le fond de survol d'une ligne ne touche ni le fond ni l'anneau de focus
 * de la ligne sélectionnée juste au-dessus ; l'info-bulle d'un titre coupé s'ouvre à droite de la ligne,
 * sans couvrir les lignes voisines.
 */
function GapDemo() {
  const [sel, setSel] = useState("c1");
  return (
    <div className="flex h-[400px]">
      <div className="w-(--side-w) border-r border-line">
        <Sidebar selectedId={sel} onSelectionChange={setSel} account={<Sidebar.Account name="Camille Martin" onSettings={() => setSel("settings")} />}>
          <Sidebar.Section id="conv" title="Conversations">
            <Sidebar.TreeItem id="c1" title="Vérification de compatibilité des modules installés" subtitle="Claude Code · En veille" actions={<DropdownMenu.Item label="Renommer" />} />
            <Sidebar.TreeItem id="c2" title="Cartes de builds Prefect et Jenkins sur la page d'accueil" subtitle="Claude Code · En veille" actions={<DropdownMenu.Item label="Renommer" />} />
            <Sidebar.TreeItem id="c3" title="Tickets" subtitle="Claude Code · En veille" />
          </Sidebar.Section>
        </Sidebar>
      </div>
    </div>
  );
}

export const EcartEntreLignes: Story = {
  render: () => <GapDemo />,
  globals: { density: "desktop" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const first = c.getByRole("row", { name: /^Vérification/ });
    const second = c.getByRole("row", { name: /^Cartes de builds/ });
    const title = within(second).getByText(/^Cartes de builds/);
    // Info-bulle du titre coupé : à droite de la ligne, pas sur la ligne suivante.
    await userEvent.hover(title);
    const tip = await waitFor(() => body().getByRole("tooltip"), { timeout: 2000 });
    await expect(tip).toHaveTextContent(/^Cartes de builds Prefect et Jenkins/);
    await expect(tip.getBoundingClientRect().left).toBeGreaterThanOrEqual(second.getBoundingClientRect().right);
    await userEvent.unhover(title);
    await waitFor(() => expect(body().queryByRole("tooltip")).toBeNull());
    // Ligne sélectionnée au clavier (anneau de focus), survol de la suivante.
    await userEvent.click(first);
    await userEvent.keyboard("{ArrowDown}{ArrowUp}");
    await waitFor(() => expect(first).toHaveAttribute("data-focus-visible", "true"));
    await userEvent.hover(second);
    await waitFor(() => expect(second).toHaveAttribute("data-hovered", "true"));
    // 1 px entre les deux fonds (D-760) ; l'anneau est tracé dans la ligne, il ne touche pas la suivante.
    await expect(Math.round(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom)).toBe(1);
    const st = getComputedStyle(first);
    await expect(parseFloat(st.outlineWidth) + parseFloat(st.outlineOffset)).toBeLessThanOrEqual(0);
  },
};

/** Action rapide en bouton-icône, sans menu « … » : visible au survol, la ligne garde sa hauteur (D-381). */
export const ActionRapide: Story = {
  render: () => <Demo />,
  globals: { density: "desktop" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /^Arrivée de Camille/ });
    const h = row.getBoundingClientRect().height;
    await expect(within(row).queryByRole("button", { name: "Archiver Arrivée de Camille" })).toBeNull();
    await userEvent.hover(row);
    const archive = await waitFor(() => within(row).getByRole("button", { name: "Archiver Arrivée de Camille" }));
    await expect(archive).toBeVisible();
    await expect(row.getBoundingClientRect().height).toBe(h);
    await expect(within(row).queryByRole("button", { name: /^Actions sur/ })).toBeNull();
    await userEvent.click(archive);
    await expect(archived).toHaveBeenCalled();
  },
};

/** Élément sur deux lignes au travail : le point vert « En cours » de Sidebar.Item (D-385). */
export const EnCours: Story = {
  render: () => (
    <div className="h-[240px] w-(--side-w)">
      <Sidebar selectedId="a" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="conv" title="Conversations">
          <Sidebar.TreeItem id="a" title="Analyse des logs" subtitle="Claude Code" indicator="activity" />
          <Sidebar.TreeItem id="b" title="Module Prefect" subtitle="Codex" status="warning" />
          <Sidebar.TreeItem id="c" title="Tickets en onglets" subtitle="Claude Code" unread />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /^Analyse des logs/ });
    await expect(row.querySelector("[data-activity]")).not.toBeNull();
    await expect(c.getByRole("row", { name: /^Module Prefect/ }).querySelector("[data-activity]")).toBeNull();
  },
};

/** « En cours », non lu et alerte, l'un sous l'autre : les deux points font 8 px et tombent dans la même colonne (D-395, D-421). */
export const PointsDeMemeTaille: Story = {
  render: () => (
    <div className="h-[300px] w-(--side-w)">
      <Sidebar selectedId="x" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="conv" title="Conversations">
          <Sidebar.TreeItem id="a" title="Analyse des logs" subtitle="Claude Code" indicator="activity" />
          <Sidebar.TreeItem id="b" title="Tickets en onglets" subtitle="Claude Code" unread />
          <Sidebar.TreeItem id="c" title="Module Prefect" subtitle="Codex" status="warning" />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const activity = c.getByRole("row", { name: /^Analyse des logs/ }).querySelector("[data-activity]")!.getBoundingClientRect();
    const unread = within(c.getByRole("row", { name: /^Tickets en onglets/ })).getByRole("img", { name: "Non lu" }).getBoundingClientRect();
    await expect([activity.width, activity.height]).toEqual([8, 8]);
    await expect([unread.width, unread.height]).toEqual([8, 8]);
    // Même colonne : les deux points ont le même centre horizontal.
    await expect(unread.left + unread.width / 2).toBeCloseTo(activity.left + activity.width / 2, 1);
  },
};

const created = fn();

/** « + » sur le titre d'une section : visible au repos, il ne replie pas la section (D-763). */
export const ActionDeSection: Story = {
  render: () => (
    <div className="h-[240px] w-(--side-w)">
      <Sidebar selectedId="a" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="conv" title="Conversations" actions={[{ icon: <Plus />, label: "Nouvelle conversation", onPress: created }]}>
          <Sidebar.TreeItem id="a" title="Analyse des logs" subtitle="Claude Code" />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const header = c.getByRole("row", { name: /^Conversations/ });
    const plus = within(header).getByRole("button", { name: "Nouvelle conversation" });
    await expect(plus).toBeVisible();
    await userEvent.click(plus);
    await expect(created).toHaveBeenCalled();
    await expect(c.getByRole("row", { name: /^Analyse des logs/ })).toBeVisible();
  },
};

/** Au survol, les actions prennent la place des signes d'état ; la souris partie, les signes reviennent (D-393). */
export const ActionsALaPlaceDeLEtat: Story = {
  render: () => (
    <div className="h-[200px] w-(--side-w)">
      <Sidebar selectedId="x" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="conv" title="Conversations">
          <Sidebar.TreeItem id="a" title="Analyse des logs" subtitle="Claude Code" indicator="activity" quickActions={[{ icon: <ArrowDownToLine />, label: "Archiver Analyse des logs", onPress: archived }]} actions={<DropdownMenu.Item label="Renommer" />} />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("row", { name: /^Analyse des logs/ });
    const dot = row.querySelector<HTMLElement>("[data-activity]")!;
    await expect(dot).toBeVisible();
    await expect(within(row).queryByRole("button", { name: "Archiver Analyse des logs" })).toBeNull();
    await userEvent.hover(row);
    const archive = await waitFor(() => within(row).getByRole("button", { name: "Archiver Analyse des logs" }));
    await expect(archive).toBeVisible();
    await expect(dot).not.toBeVisible();
    await userEvent.unhover(row);
    await waitFor(() => expect(dot).toBeVisible());
    await expect(archive).not.toBeVisible();
  },
};

/** Pied : l'entrée fixe, l'espace de travail et le compte ont leur icône et leur texte sur les mêmes colonnes (D-394). */
export const PiedAligne: Story = {
  render: () => (
    <div className="h-[260px] w-(--side-w)">
      <Sidebar
        selectedId="x"
        onSelectionChange={() => {}}
        footer={<Sidebar.Item id="agent" icon={<Plus />} label="Agent" indicator="activity" />}
        workspace={<Sidebar.Workspace workspaces={[{ id: "p", name: "Perso" }, { id: "t", name: "taff" }]} currentId="p" onChange={() => {}} />}
        account={<Sidebar.Account name="Alexandre" onSettings={() => {}} />}
      >
        <Sidebar.Item id="x" icon={<Plus />} label="Accueil" />
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const middle = (el: Element) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
    const agentIcon = c.getByRole("row", { name: /^Agent/ }).querySelector("svg")!;
    const agentText = c.getByText("Agent");
    const folder = c.getByText("Perso").parentElement!.querySelector("svg")!;
    const avatar = c.getByText("A", { selector: "span" });
    const left = (el: Element) => el.getBoundingClientRect().left;
    await expect(Math.abs(middle(folder) - middle(agentIcon))).toBeLessThanOrEqual(1);
    await expect(Math.abs(middle(avatar) - middle(agentIcon))).toBeLessThanOrEqual(1);
    await expect(Math.abs(left(c.getByText("Perso")) - left(agentText))).toBeLessThanOrEqual(1);
    await expect(Math.abs(left(c.getByText("Alexandre")) - left(agentText))).toBeLessThanOrEqual(1);
    // Et le pied tombe sur les colonnes de la navigation au-dessus.
    const navIcon = c.getByRole("row", { name: /^Accueil/ }).querySelector("svg")!;
    await expect(Math.abs(middle(navIcon) - middle(agentIcon))).toBeLessThanOrEqual(1);
    await expect(Math.abs(left(c.getByText("Accueil")) - left(agentText))).toBeLessThanOrEqual(1);
    // À droite : le point « En cours », le chevron de l'espace et la roue des réglages sur une même colonne.
    const dot = c.getByRole("row", { name: /^Agent/ }).querySelector("[data-activity]")!;
    const chevron = [...c.getByRole("button", { name: /Perso/ }).querySelectorAll("svg")].at(-1)!;
    const gear = c.getByRole("button", { name: /Réglages/ });
    await expect(Math.abs(middle(chevron) - middle(dot))).toBeLessThanOrEqual(1);
    await expect(Math.abs(middle(gear) - middle(dot))).toBeLessThanOrEqual(1);
  },
};

/** Maj+F10 et la touche Menu ouvrent le menu « … » de l'élément ; appui long sur tactile (Sidebar.spec.md). */
export const MenuAuClavierEtAppuiLong: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("row", { name: /^Documents/ }));
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Importer" })).toBeVisible());
    // Le menu ouvert au clavier prend le focus ; Échap le ferme.
    await waitFor(() => expect(body().getByRole("menu")).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menuitem", { name: "Importer" })).toBeNull());
    // TreeItem : menu « Actions sur … ».
    await userEvent.click(within(c.getByRole("row", { name: /^Relance fournisseur/ })).getByText("Relance fournisseur"));
    await userEvent.keyboard("{ContextMenu}");
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Archiver" })).toBeVisible());
    await waitFor(() => expect(body().getByRole("menu")).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menuitem", { name: "Archiver" })).toBeNull());
    // Appui long : le menu s'ouvre, la page ne change pas.
    await longPress(within(c.getByRole("row", { name: /^Relance fournisseur/ })).getByText("Relance fournisseur"));
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Archiver" })).toBeVisible());
    await new Promise((done) => setTimeout(done, 150));
    await expect(c.getByTestId("sel")).toHaveTextContent("t1");
    await userEvent.keyboard("{Escape}");
  },
};

/** Section longue : « Afficher plus (n) », puis « Afficher moins » (D-045). */
export const SectionLongue: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("row", { name: /Inventaire annuel/ })).toBeNull();
    await userEvent.click(c.getByRole("row", { name: /Afficher plus \(2\)/ }));
    await waitFor(() => expect(c.getByRole("row", { name: /Inventaire annuel/ })).toBeVisible());
    await expect(c.getByRole("row", { name: /Afficher moins/ })).toBeVisible();
  },
};

/** Menu du compte et réglages (D-046). */
export const Compte: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /Camille Martin/ }));
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Se déconnecter" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await userEvent.click(c.getByRole("button", { name: "Réglages" }));
    await expect(sel(canvasElement)).toBe("settings");
  },
};

/* ---------- Pied : entrées fixes et espace de travail (D-230 à D-232) ---------- */
const Chat = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const WORKSPACES = [
  { id: "atelier", name: "Atelier" },
  { id: "perso", name: "Perso" },
  { id: "asso", name: "Association des parents d'élèves du quartier" },
];

function FooterDemo({ single = false }: { single?: boolean }) {
  const [sel, setSel] = useState("home");
  const [ws, setWs] = useState("atelier");
  const list = single ? WORKSPACES.slice(0, 1) : WORKSPACES;
  return (
    <div className="flex h-[480px]">
      <div className="w-(--side-w) border-r border-line" data-selected-id={sel} data-workspace={ws}>
        <Sidebar
          selectedId={sel}
          onSelectionChange={setSel}
          footer={<Sidebar.Item id="assistant" icon={<Chat />} label="Assistant" indicator="activity" />}
          workspace={
            <Sidebar.Workspace
              workspaces={list}
              currentId={ws}
              onChange={setWs}
              {...(single
                ? {}
                : {
                    actions: (
                      <>
                        <DropdownMenu.Item label="Créer un espace de travail…" icon={<Plus />} />
                        <DropdownMenu.Item label="Ouvrir un autre dossier…" icon={<Doc />} />
                      </>
                    ),
                  })}
            />
          }
          account={<Sidebar.Account name="Camille Martin" detail="Admin" onSettings={() => {}} />}
        >
          <Sidebar.Item id="home" icon={<Doc />} label="Accueil" />
          {Array.from({ length: 14 }, (_, i) => (
            <Sidebar.Item key={i} id={`p${i}`} icon={<Doc />} label={`Page ${i + 1}`} />
          ))}
        </Sidebar>
      </div>
    </div>
  );
}

/** Entrées fixes du bas : hors du défilement, même sélection que la navigation (D-230, D-232). */
export const PiedFixe: Story = {
  render: () => <FooterDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bottom = c.getByRole("treegrid", { name: "Navigation du bas" });
    const main = c.getByRole("treegrid", { name: "Navigation principale" });
    // L'entrée fixe est sous la navigation, au-dessus de l'espace de travail et du compte.
    const assistant = within(bottom).getByRole("row", { name: /Assistant/ });
    await expect(assistant.getBoundingClientRect().top).toBeGreaterThan(main.getBoundingClientRect().bottom - 1);
    await expect(c.getByRole("button", { name: /Espace de travail/ }).getBoundingClientRect().top).toBeGreaterThan(assistant.getBoundingClientRect().top);
    // La navigation défile ; le pied reste visible.
    main.scrollTop = main.scrollHeight;
    await expect(assistant).toBeVisible();
    await userEvent.click(assistant);
    await waitFor(() => expect(canvasElement.querySelector("[data-selected-id]")).toHaveAttribute("data-selected-id", "assistant"));
    await expect(assistant).toHaveAttribute("aria-selected", "true");
    await userEvent.click(c.getByRole("row", { name: /Accueil/ }));
    await expect(assistant).toHaveAttribute("aria-selected", "false");
  },
};

/** Sélecteur d'espace de travail : menu au-dessus, espace courant coché, actions de l'app après un trait (D-231). */
export const EspaceDeTravail: Story = {
  render: () => <FooterDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole("button", { name: "Espace de travail : Atelier. Changer d'espace" });
    // Le nom seul, sans repère d'initiale : l'avatar du compte reste le seul du pied (D-369).
    await expect(trigger).toHaveTextContent(/^Atelier$/);
    await userEvent.click(trigger);
    const menu = await waitFor(() => body().getByRole("menu"));
    await expect(within(menu).getByRole("menuitemradio", { name: "Atelier" })).toHaveAttribute("aria-checked", "true");
    await expect(within(menu).getByRole("menuitem", { name: "Créer un espace de travail…" })).toBeVisible();
    // Le menu s'ouvre au-dessus du bouton.
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(trigger.getBoundingClientRect().top + 1);
    await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Perso" }));
    await waitFor(() => expect(canvasElement.querySelector("[data-workspace]")).toHaveAttribute("data-workspace", "perso"));
    await expect(c.getByRole("button", { name: /Espace de travail : Perso/ })).toBeVisible();
    // Au clavier : flèche bas ouvre, Échap ferme et rend le focus.
    c.getByRole("button", { name: /Espace de travail : Perso/ }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(body().getByRole("menu")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(c.getByRole("button", { name: /Espace de travail : Perso/ })).toHaveFocus());
    // Un clic à côté du menu le ferme.
    await userEvent.click(c.getByRole("button", { name: /Espace de travail : Perso/ }));
    await waitFor(() => expect(body().getByRole("menu")).toBeVisible());
    await userEvent.click(document.body, { pointerEventsCheck: 0 });
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
  },
};

/** Un seul espace, sans action : simple étiquette, sans menu (D-231). */
export const EspaceUnique: Story = {
  render: () => <FooterDemo single />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Espace de travail/ })).toBeNull();
    await expect(c.getByText("Atelier")).toBeVisible();
  },
};

/** Les flèches déplacent le focus sans changer de page ; Entrée sélectionne (Sidebar.spec.md, Clavier). */
export const FlechesSansChangerDePage: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("row", { name: /Accueil/ }));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(c.getByRole("row", { name: /^Documents/ })).toHaveFocus());
    await expect(sel(canvasElement)).toBe("home");
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(c.getByRole("row", { name: /À valider/ })).toHaveFocus());
    await expect(sel(canvasElement)).toBe("home");
    await expect(c.getByRole("row", { name: /Accueil/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await expect(sel(canvasElement)).toBe("valid");
    await expect(c.getByRole("row", { name: /À valider/ })).toHaveAttribute("aria-selected", "true");
  },
};

/** L'élément de la page courante porte `aria-current="page"`, et lui seul (Sidebar.spec.md, Accessibilité). */
export const PageCourante: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("row", { name: /Accueil/ })).toHaveAttribute("aria-current", "page");
    await expect(canvasElement.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    await userEvent.click(within(c.getByRole("row", { name: /^Relance fournisseur/ })).getByText("Relance fournisseur"));
    await waitFor(() => expect(c.getByRole("row", { name: /^Relance fournisseur/ })).toHaveAttribute("aria-current", "page"));
    await expect(c.getByRole("row", { name: /Accueil/ })).not.toHaveAttribute("aria-current");
    await expect(canvasElement.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  },
};

const archivedConv = fn();

/**
 * Renommage sur place (D-489) : F2 sur la ligne, ou le bouton « Renommer » au survol, ouvre un champ à la place du
 * titre, texte sélectionné. Entrée enregistre et rend le focus à la ligne ; Échap annule. « Renommer » compte parmi
 * les deux boutons de la ligne.
 */
export const RenommerSurPlace: Story = {
  render: function Render() {
    const [sel, setSel] = useState("a");
    const [names, setNames] = useState({ a: "Correction des tests", b: "Migration du schéma" });
    const rename = (id: "a" | "b") => (title: string) => setNames((n) => ({ ...n, [id]: title }));
    return (
      <div className="h-[320px] w-(--side-w)">
        <Sidebar selectedId={sel} onSelectionChange={setSel} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
          <Sidebar.Section id="conv" title="Conversations">
            <Sidebar.TreeItem
              id="a"
              title={names.a}
              subtitle="Terminé · 14:02"
              onRename={rename("a")}
              renameMaxLength={80}
              quickActions={[{ icon: <ArrowDownToLine />, label: `Archiver ${names.a}`, onPress: archivedConv }]}
            />
            <Sidebar.TreeItem id="b" title={names.b} subtitle="Hier" onRename={rename("b")} />
          </Sidebar.Section>
        </Sidebar>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = () => c.getByRole("row", { name: /^Correction des tests/ });
    // Au survol : « Renommer » (F2) puis l'action rapide ; deux boutons au plus.
    await userEvent.hover(row());
    const renameButton = within(row()).getByRole("button", { name: "Renommer Correction des tests" });
    await waitFor(() => expect(renameButton).toBeVisible());
    await expect(renameButton).toHaveAttribute("aria-keyshortcuts", "F2");
    await expect(within(row()).getByRole("button", { name: "Archiver Correction des tests" })).toBeVisible();
    await userEvent.unhover(row());
    // F2 sur la ligne : champ à la place du titre, texte sélectionné.
    row().focus();
    await userEvent.keyboard("{F2}");
    const field = await c.findByRole("textbox", { name: /^Nom de Correction des tests/ });
    await waitFor(() => expect(field).toHaveFocus());
    const input = field as HTMLInputElement;
    await expect(input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)).toBe("Correction des tests");
    // Les touches restent dans le champ : ni la navigation de l'arbre, ni la recherche par lettre.
    await userEvent.keyboard("Correction du schéma de test{ArrowLeft}{ArrowRight}");
    await expect(field).toHaveValue("Correction du schéma de test");
    await userEvent.keyboard("{Enter}");
    const renamed = await c.findByRole("row", { name: /^Correction du schéma de test/ });
    await waitFor(() => expect(renamed).toHaveFocus());
    await expect(c.queryByRole("textbox")).toBeNull();
    // Échap annule : le titre ne change pas.
    await userEvent.keyboard("{ArrowDown}");
    const other = c.getByRole("row", { name: /^Migration du schéma/ });
    await waitFor(() => expect(other).toHaveFocus());
    await userEvent.keyboard("{F2}");
    await c.findByRole("textbox", { name: /^Nom de Migration du schéma/ });
    await userEvent.keyboard("Autre nom{Escape}");
    await waitFor(() => expect(c.getByRole("row", { name: /^Migration du schéma/ })).toHaveFocus());
    // Titre vide refusé : le champ reste ouvert avec le message de Field.
    await userEvent.keyboard("{F2}");
    await c.findByRole("textbox", { name: /^Nom de Migration du schéma/ });
    await userEvent.keyboard("{Backspace}{Enter}");
    await expect(c.getByRole("textbox", { name: /^Nom de Migration du schéma/ })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    // Le bouton « Renommer » ouvre le même champ ; la sélection de la ligne ne change pas.
    await userEvent.hover(c.getByRole("row", { name: /^Migration du schéma/ }));
    await userEvent.click(within(c.getByRole("row", { name: /^Migration du schéma/ })).getByRole("button", { name: "Renommer Migration du schéma" }));
    await c.findByRole("textbox", { name: /^Nom de Migration du schéma/ });
    await expect(c.getByRole("row", { name: /^Correction du schéma de test/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Escape}");
    await expect(archivedConv).not.toHaveBeenCalled();
  },
};

/** Terminé avec succès : point vert de 8 px, à la place du non-lu (D-545). */
export const TermineAvecSucces: Story = {
  render: () => (
    <div className="h-[240px] w-(--side-w)">
      <Sidebar selectedId="x" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section id="conv" title="Conversations">
          <Sidebar.TreeItem id="a" title="Analyse des logs" subtitle="Claude Code" status="success" unread />
          <Sidebar.TreeItem id="b" title="Module Prefect" subtitle="Codex" status="warning" />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = within(within(canvasElement).getByRole("row", { name: /^Analyse des logs/ }));
    const dot = row.getByRole("img", { name: "Terminé avec succès" }).getBoundingClientRect();
    await expect([dot.width, dot.height]).toEqual([8, 8]);
    await expect(row.queryByRole("img", { name: "Non lu" })).toBeNull();
  },
};

/** Chaque section qui déborde défile en elle-même (D-622, D-623) : les entrées restent en place ; une longue liste cède plus de hauteur qu'une courte. */
export const SectionsQuiDefilent: Story = {
  render: () => (
    <div className="h-[480px] w-(--side-w)">
      <Sidebar selectedId="projets" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Item id="projets" label="Projets" />
        <Sidebar.Item id="usine" label="Usine" />
        <Sidebar.Section id="produits" title="Produits" limit={20}>
          {Array.from({ length: 12 }, (_, i) => (
            <Sidebar.Item key={i} id={`p${i}`} label={`Produit ${i + 1}`} />
          ))}
        </Sidebar.Section>
        <Sidebar.Section id="agents" title="Agents" limit={40}>
          {Array.from({ length: 30 }, (_, i) => (
            <Sidebar.TreeItem key={i} id={`a${i}`} title={`Session ${i + 1}`} subtitle="Analyse du ticket" />
          ))}
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async () => {
    const fixed = document.querySelector<HTMLElement>("[data-sidebar-fixed]")!;
    const [products, agents] = [...document.querySelectorAll<HTMLElement>("[data-sidebar-section]")];
    await expect(products).toHaveAttribute("aria-label", "Produits");
    await expect(agents).toHaveAttribute("aria-label", "Agents");
    // Les entrées ne défilent pas ; chaque section a sa barre ; la plus longue a cédé le plus.
    await expect(fixed.scrollHeight).toBeLessThanOrEqual(fixed.clientHeight);
    await expect(products!.scrollHeight).toBeGreaterThan(products!.clientHeight);
    await expect(agents!.scrollHeight).toBeGreaterThan(agents!.clientHeight);
    await expect(agents!.scrollHeight - agents!.clientHeight).toBeGreaterThan(products!.scrollHeight - products!.clientHeight);
    // Faire défiler les sessions ne bouge ni les entrées ni les produits.
    const product = body().getByText("Produit 1").getBoundingClientRect().top;
    const entry = body().getByText("Usine").getBoundingClientRect().top;
    agents!.scrollTop = 400;
    await expect(agents!.scrollTop).toBeGreaterThan(0);
    await expect(body().getByText("Produit 1").getBoundingClientRect().top).toBe(product);
    await expect(body().getByText("Usine").getBoundingClientRect().top).toBe(entry);
  },
};

/**
 * Section d'entité (D-692) : un agent, une personne ou un compte, avec ses éléments dessous. Avatar, nom, compteur ou
 * point « En cours » ; la section vide reste affichée, son « + » visible.
 */
export const SectionDEntite: Story = {
  globals: { density: "desktop" },
  render: () => (
    <div className="h-[520px] w-(--side-w)">
      <Sidebar selectedId="c1" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
        <Sidebar.Section
          id="assistant"
          title="Assistant"
          avatar={<Avatar name="Assistant" hue="steel" icon={<Doc />} />}
          count={2}
          countLabel="2 questions vous attendent"
          actions={[{ icon: <Plus />, label: "Nouvelle conversation avec Assistant" }]}
        >
          <Sidebar.TreeItem compact state="question" id="c1" title="Préparer la réunion" />
          <Sidebar.TreeItem compact state="idle" id="c2" title="Résumé de la semaine" />
        </Sidebar.Section>
        <Sidebar.Section
          id="veille"
          title="Veille clients"
          avatar={<Avatar name="Veille clients" hue="orange" />}
          indicator="activity"
          actions={[{ icon: <Plus />, label: "Nouvelle conversation avec Veille clients" }]}
        >
          <Sidebar.TreeItem compact state="running" id="v1" title="Relances de décembre" />
        </Sidebar.Section>
        <Sidebar.Section
          id="compta"
          title="Comptable"
          avatar={<Avatar name="Comptable" />}
          actions={[{ icon: <Plus />, label: "Nouvelle conversation avec Comptable" }]}
        />
        <Sidebar.Section id="plain" title="Section ordinaire">
          <Sidebar.Item id="x" icon={<Doc />} label="Élément de référence" />
        </Sidebar.Section>
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const head = c.getByRole("row", { name: /^Assistant/ });
    // Une ligne d'élément : la hauteur d'un élément, l'avatar masqué (le nom est écrit à côté).
    const ref = c.getByRole("row", { name: /^Élément de référence/ });
    await expect(Math.round(head.getBoundingClientRect().height)).toBe(Math.round(ref.getBoundingClientRect().height));
    await expect(within(head).queryByRole("img", { name: "Assistant" })).toBeNull();
    await expect(head.querySelector(".socle-avatar")).not.toBeNull();
    await expect(within(head).getByRole("img", { name: "2 questions vous attendent" })).toHaveTextContent("2");
    await expect(within(c.getByRole("row", { name: /^Veille clients/ })).getByRole("img", { name: "Activité en cours" })).toBeVisible();
    // Sans élément, la section reste là, sans chevron ; ses actions viennent au survol, comme partout (D-693).
    const empty = c.getByRole("row", { name: /^Comptable/ });
    await expect(empty).toBeVisible();
    // Avatar à initiales : aucun dessin dans la ligne, donc pas de chevron.
    await expect(empty.querySelector("svg")).toBeNull();
    await expect(c.queryByRole("button", { name: "Nouvelle conversation avec Comptable" })).toBeNull();
    await userEvent.hover(empty);
    await expect(await c.findByRole("button", { name: "Nouvelle conversation avec Comptable" })).toBeVisible();
    // Les sections d'entité qui se suivent partagent un arbre ; la section ordinaire garde le sien (D-693).
    await expect(c.getByRole("treegrid", { name: "Assistant, Veille clients, Comptable" })).toBeVisible();
    await expect(c.getByRole("treegrid", { name: "Section ordinaire" })).toBeVisible();
    // Un clic sur l'en-tête replie les éléments, comme une section.
    await userEvent.click(within(head).getByText("Assistant"));
    await waitFor(() => expect(c.queryByRole("row", { name: /^Résumé de la semaine/ })).toBeNull());
  },
};

const image = (body: string) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="64" height="64">${body}</svg>`);
const FULL_LOGO = image('<rect width="32" height="32" fill="#2563c4"/>');
const PADDED_LOGO = image('<rect x="8" y="8" width="16" height="16" fill="#2563c4"/>');

/** Le grand côté de ce qui se voit : les formes d'un SVG, ou l'image moins sa marge (`share`). */
function visible(row: Element, share = 1): number {
  const img = row.querySelector<HTMLImageElement>("img");
  if (img) return img.getBoundingClientRect().width * share;
  const shapes = [...row.querySelectorAll(".socle-side-lead svg path, .socle-side-lead svg circle, .socle-agent-face svg path, .socle-agent-face svg circle")].map((e) => e.getBoundingClientRect());
  return Math.max(
    Math.max(...shapes.map((r) => r.right)) - Math.min(...shapes.map((r) => r.left)),
    Math.max(...shapes.map((r) => r.bottom)) - Math.min(...shapes.map((r) => r.top)),
  );
}

/** Dans la bande, tout le monde a la taille des pages : 17 px de boîte pour un trait, 15 px pour un dessin plein (D-880). */
export const TaillesDesIcones: Story = {
  render: () => (
    <div className="h-[420px] w-(--side-w)">
      <Sidebar selectedId="page" onSelectionChange={fn()} account={<Sidebar.Account name="Camille Martin" onSettings={fn()} />}>
        <Sidebar.Item id="page" icon={<Doc />} label="Page" />
        <Sidebar.Item id="trait" tile="hue" icon={<Doc />} label="Agent au trait" />
        <Sidebar.Item id="alfred" tile="hue" icon={<Tuxedo />} label="Alfred" />
        <Sidebar.Item id="plein" tile="logo" icon={<img alt="" src={FULL_LOGO} />} label="Logo plein" />
        <Sidebar.Item id="marge" tile="logo" icon={<img alt="" src={PADDED_LOGO} />} label="Logo avec marge" />
        <Sidebar.Item id="casse" tile="logo" icon={<img alt="" src="data:image/png;base64,invalide" />} label="Image illisible" />
      </Sidebar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = (name: string) => c.getByRole("row", { name: new RegExp(`^${name}`) });
    const box = (name: string) => row(name).querySelector("svg")!.getBoundingClientRect();
    await expect(box("Page").width).toBe(17);
    await expect(box("Agent au trait").width).toBe(17);
    await waitFor(() => expect(row("Logo avec marge").querySelector("img")).toHaveAttribute("data-tone"));
    await expect(visible(row("Alfred"))).toBeCloseTo(15, 0);
    await expect(visible(row("Logo plein"))).toBeCloseTo(15, 0);
    await expect(visible(row("Logo avec marge"), 0.5)).toBeCloseTo(15, 0);
    // Une seule colonne : les centres sont alignés, les textes partent du même endroit.
    const centers = ["Page", "Agent au trait", "Alfred", "Logo plein", "Logo avec marge"].map((name) => {
      const r = (row(name).querySelector("img") ?? row(name).querySelector("svg")!).getBoundingClientRect();
      return Math.round(r.left + r.width / 2);
    });
    await expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
  },
};
