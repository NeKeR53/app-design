import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { TabPanel, Tabs, type TabItem } from "./Tabs";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";

const meta: Meta<typeof Tabs> = {
  title: "Composants/Tabs",
  component: Tabs,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Tabs>;
const body = () => within(document.body);

const BASE: TabItem[] = [
  { id: "all", label: "Tous les documents" },
  { id: "new", label: "Créer un rapport" },
  { id: "arch", label: "Archives" },
  { id: "r1", label: "Rapport trimestriel des ventes de la région Sud-Ouest", closable: true },
];

function Demo({ initial = BASE, width }: { initial?: TabItem[]; width?: number }) {
  const [items, setItems] = useState(initial);
  const [sel, setSel] = useState(initial[0]!.id);
  return (
    <div style={width ? { width } : undefined} className="flex items-center gap-2 border-b border-line pb-1">
      <span className="font-semibold text-fg">Documents</span>
      <Tabs pageTitle="Documents" items={items} selectedId={sel} onSelectionChange={setSel} onClose={(id) => setItems((xs) => xs.filter((x) => x.id !== id))} />
      <output data-testid="sel" className="ml-auto text-sm text-fg-3">{sel}</output>
    </div>
  );
}
const sel = (c: HTMLElement) => within(c).getByTestId("sel").textContent;

export const ParDefaut: Story = { render: () => <Demo /> };

/** Un clic active la vue ; flèches : activation immédiate ; Origine et Fin (D-021). */
export const Selection: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: /Créer un rapport/ }));
    await expect(sel(canvasElement)).toBe("new");
    await userEvent.keyboard("{ArrowRight}");
    await expect(sel(canvasElement)).toBe("arch");
    await userEvent.keyboard("{End}");
    await expect(sel(canvasElement)).toBe("r1");
    await expect(c.getByRole("tablist")).toHaveAccessibleName("Vues de la page Documents");
  },
};

/** Contenu relié aux onglets : rôle `tabpanel`, nommé par l'onglet actif, cible de `aria-controls`. */
export const AvecTabPanel: Story = {
  render: () => {
    const [sel, setSel] = useState(BASE[0]!.id);
    return (
      <div className="flex flex-col gap-2">
        <Tabs id="vues-documents" pageTitle="Documents" items={BASE} selectedId={sel} onSelectionChange={setSel} />
        <TabPanel tabs="vues-documents" className="text-sm text-fg-2">Contenu de la vue {sel}</TabPanel>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const check = async (name: RegExp) => {
      const tab = c.getByRole("tab", { name });
      const panel = c.getByRole("tabpanel");
      await waitFor(() => expect(panel).toHaveAccessibleName(tab.textContent ?? ""));
      await expect(tab).toHaveAttribute("aria-controls", panel.id);
    };
    await check(/Tous les documents/);
    await userEvent.click(c.getByRole("tab", { name: /Archives/ }));
    await check(/Archives/);
  },
};

/** Mod+1 à 9 activent la vue de même rang (D-021). */
export const Raccourcis: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const mod = /mac/i.test(navigator.platform) ? "Meta" : "Control";
    await userEvent.keyboard(`{${mod}>}3{/${mod}}`);
    await expect(sel(canvasElement)).toBe("arch");
  },
};

/** Fermer la vue active active la vue de gauche ; une vue fixe n'a pas de × (D-021, D-041). */
export const Fermeture: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Fermer la vue Archives/ })).toBeNull();
    await userEvent.click(c.getByRole("tab", { name: /Rapport trimestriel/ }));
    await userEvent.click(c.getByRole("button", { name: /Fermer la vue Rapport/ }));
    await expect(c.queryByRole("tab", { name: /Rapport trimestriel/ })).toBeNull();
    await expect(sel(canvasElement)).toBe("arch");
  },
};

/** Clic du milieu : ferme la vue, sans lancer le défilement automatique du navigateur (D-612). */
export const ClicDuMilieu: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const tab = c.getByRole("tab", { name: /Rapport trimestriel/ });
    const down = new MouseEvent("mousedown", { button: 1, buttons: 4, bubbles: true, cancelable: true });
    tab.dispatchEvent(down);
    await expect(down.defaultPrevented).toBe(true);
    tab.dispatchEvent(new MouseEvent("auxclick", { button: 1, bubbles: true, cancelable: true }));
    await waitFor(() => expect(c.queryByRole("tab", { name: /Rapport trimestriel/ })).toBeNull());
  },
};

/** Suppr ferme la vue fermable qui a le focus. */
export const FermetureClavier: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: /Rapport trimestriel/ }));
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(c.queryByRole("tab", { name: /Rapport trimestriel/ })).toBeNull());
  },
};

const MANY: TabItem[] = [
  ...BASE,
  ...["Budget 2027", "Contrat cadre fournisseur", "Plan de formation", "Compte rendu", "Note de service", "Inventaire annuel"].map((label, i) => ({
    id: `x${i}`,
    label,
    closable: true,
  })),
];

/** Trop de vues : la rangée défile, le chevron liste toutes les vues (D-027). */
export const Debordement: Story = {
  render: () => <Demo initial={MANY} width={640} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const chevron = await waitFor(() => c.getByRole("button", { name: "Toutes les vues" }));
    await userEvent.click(chevron);
    const list = await waitFor(() => body().getByRole("grid", { name: "Toutes les vues" }));
    await expect(within(list).getAllByRole("row")).toHaveLength(MANY.length);
    // Le × de la liste ferme une vue fermable (D-027).
    await userEvent.click(within(list).getByRole("button", { name: "Fermer la vue Budget 2027" }));
    await waitFor(() => expect(c.queryByRole("tab", { name: /Budget 2027/ })).toBeNull());
    await userEvent.click(within(list).getByRole("row", { name: /Inventaire annuel/ }));
    await expect(sel(canvasElement)).toBe("x5");
    await waitFor(() => expect(body().queryByRole("grid", { name: "Toutes les vues" })).toBeNull());
    const tab = c.getByRole("tab", { name: /Inventaire annuel/ });
    const tablist = c.getByRole("tablist");
    await waitFor(() => expect(tab.getBoundingClientRect().right).toBeLessThanOrEqual(tablist.getBoundingClientRect().right + 1));
  },
};

/** Libellé tronqué à 200 px : texte complet dans l'info-bulle Socle, au focus clavier. */
export const LibelleTronque: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: /Tous les documents/ }));
    await userEvent.keyboard("{End}");
    const tip = await waitFor(() => body().getByRole("tooltip"));
    await expect(tip).toHaveTextContent("Rapport trimestriel des ventes de la région Sud-Ouest");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(body().queryByRole("tooltip")).toBeNull());
  },
};

/** L'app confirme avant de fermer : `onClose` vient d'abord ; la vue reste active tant que l'onglet est là. Annuler ou renvoyer `false` ne change rien. */
export const FermetureConfirmee: Story = {
  render: () => {
    const [items, setItems] = useState(BASE);
    const [sel, setSel] = useState("r1");
    const [asking, setAsking] = useState<string | null>(null);
    const [refuse, setRefuse] = useState(false);
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Tabs
            pageTitle="Documents"
            items={items}
            selectedId={sel}
            onSelectionChange={setSel}
            onClose={(id) => {
              if (refuse) return false;
              setAsking(id);
            }}
          />
          <output data-testid="sel" className="ml-auto text-sm text-fg-3">{sel}</output>
        </div>
        <label className="text-sm"><input type="checkbox" checked={refuse} onChange={(e) => setRefuse(e.target.checked)} /> Refuser</label>
        {asking && (
          <div role="alertdialog" aria-label="Fermer la vue ?" className="flex gap-2">
            <button type="button" onClick={() => setAsking(null)}>Annuler</button>
            <button type="button" onClick={() => { setItems((xs) => xs.filter((x) => x.id !== asking)); setAsking(null); }}>Fermer</button>
          </div>
        )}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const closeBtn = () => c.getByRole("button", { name: /Fermer la vue Rapport/ });
    // Demande, puis annulation : la vue active ne bouge pas.
    await userEvent.click(closeBtn());
    await expect(c.getByRole("alertdialog")).toBeVisible();
    await expect(sel(canvasElement)).toBe("r1");
    await userEvent.click(c.getByRole("button", { name: "Annuler" }));
    await expect(sel(canvasElement)).toBe("r1");
    await expect(c.getByRole("tab", { name: /Rapport trimestriel/ })).toHaveAttribute("aria-selected", "true");
    // `onClose` renvoie `false` : rien ne change.
    await userEvent.click(c.getByRole("checkbox", { name: "Refuser" }));
    await userEvent.click(closeBtn());
    await expect(c.queryByRole("alertdialog")).toBeNull();
    await expect(sel(canvasElement)).toBe("r1");
    await userEvent.click(c.getByRole("checkbox", { name: "Refuser" }));
    // Confirmation : l'onglet part, la voisine de gauche s'active.
    await userEvent.click(closeBtn());
    await userEvent.click(c.getByRole("button", { name: "Fermer" }));
    await waitFor(() => expect(sel(canvasElement)).toBe("arch"));
    await expect(c.queryByRole("tab", { name: /Rapport trimestriel/ })).toBeNull();
    await expect(c.getByRole("tab", { name: /Archives/ })).toHaveAttribute("aria-selected", "true");
  },
};

/** Vue modifiée (`isDirty`) : un point remplace le × ; au survol, le × revient ; nom « (modifié) » ; `onClose` peut refuser (D-349). */
export const VueModifiee: Story = {
  render: () => {
    const [items, setItems] = useState<TabItem[]>([{ id: "all", label: "Tous" }, { id: "r3", label: "Rapport T3", closable: true, isDirty: true }]);
    const [sel, setSel] = useState("r3");
    const [asked, setAsked] = useState(0);
    return (
      <div className="flex items-center gap-2">
        <Tabs
          pageTitle="Documents"
          items={items}
          selectedId={sel}
          onSelectionChange={setSel}
          onClose={(id) => {
            const it = items.find((x) => x.id === id);
            // Vue modifiée : l'app demande confirmation ; ici, le premier essai est refusé.
            if (it?.isDirty && asked === 0) {
              setAsked(1);
              return false;
            }
            setItems((xs) => xs.filter((x) => x.id !== id));
            return true;
          }}
        />
        <output data-testid="asked">{asked}</output>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const tab = c.getByRole("tab", { name: /Rapport T3/ });
    await expect(tab).toHaveAccessibleName("Rapport T3 (modifié)");
    const dot = tab.querySelector<HTMLElement>("[data-dirty]")!;
    await expect(dot).toBeVisible();
    await expect(c.queryByRole("button", { name: "Fermer la vue Rapport T3" })).toBeNull();
    await userEvent.hover(tab);
    const close = await waitFor(() => c.getByRole("button", { name: "Fermer la vue Rapport T3" }));
    await expect(dot).not.toBeVisible();
    await userEvent.click(close);
    await waitFor(() => expect(c.getByTestId("asked").textContent).toBe("1"));
    await expect(c.getByRole("tab", { name: /Rapport T3/ })).toBeVisible();
    // Clavier : Suppr passe aussi par `onClose`.
    await userEvent.unhover(tab);
    tab.focus();
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(c.queryByRole("tab", { name: /Rapport T3/ })).toBeNull());
  },
};

const onRename = fn();
function ContentTabs() {
  const [sel, setSel] = useState("open");
  const items: TabItem[] = [
    { id: "open", label: "Ouverts", meta: 12 },
    { id: "closed", label: "Fermés", meta: 48 },
    {
      id: "mine",
      label: "Mes filtres",
      menu: { label: "Actions du filtre", items: <DropdownMenu.Item label="Renommer" onAction={onRename} /> },
    },
  ];
  return (
    <div className="flex w-[520px] flex-col gap-2">
      <h2 className="m-0 text-lg font-heading">Tickets</h2>
      <Tabs placement="content" pageTitle="Tickets" items={items} selectedId={sel} onSelectionChange={setSel} id="tickets" />
      <TabPanel tabs="tickets">Contenu : {sel}</TabPanel>
    </div>
  );
}

/** Onglets dans le contenu (D-512) : même fond que dans la barre (D-780), compteur, onglet à menu ; flèches ; pas de Mod+1 à 9. */
export const DansLeContenu: Story = {
  render: () => <ContentTabs />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const list = c.getByRole("tablist", { name: "Tickets" });
    await expect(within(list).getByRole("tab", { name: /Ouverts/ })).toHaveTextContent("12");
    await userEvent.click(within(list).getByRole("tab", { name: /Ouverts/ }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(list).getByRole("tab", { name: /Fermés/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Control>}1{/Control}");
    await expect(within(list).getByRole("tab", { name: /Fermés/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowRight}{Shift>}{F10}{/Shift}");
    const menu = await waitFor(() => body().getByRole("menu", { name: "Actions du filtre" }));
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Renommer" }));
    await expect(onRename).toHaveBeenCalledTimes(1);
    // Ni trait sous l'onglet, ni filet sous la rangée (D-780).
    const sel = within(list).getByRole("tab", { name: /Mes filtres/ });
    await expect(getComputedStyle(sel).borderBottomWidth).toBe("0px");
    for (let el = list as HTMLElement | null; el && el !== canvasElement; el = el.parentElement) await expect(getComputedStyle(el).borderBottomWidth).toBe("0px");
  },
};

/** Style « Fond » (D-780) : 28 px de haut dans les deux densités ; le fond choisi glisse depuis l'ancien onglet, en 240 ms. */
export const LeFondGlisse: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const from = c.getByRole("tab", { name: /Tous les documents/ });
    const to = c.getByRole("tab", { name: /Archives/ });
    for (const density of ["web", "desktop"]) {
      canvasElement.setAttribute("data-density", density);
      await expect(from.getBoundingClientRect().height).toBe(28);
    }
    canvasElement.removeAttribute("data-density");
    const mark = () => canvasElement.querySelector<HTMLElement>(".react-aria-SelectionIndicator, [data-rac].bg-selected")!;
    await expect(Math.round(mark().getBoundingClientRect().left)).toBe(Math.round(from.getBoundingClientRect().left));
    to.click();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await waitFor(() => expect(mark().getAnimations().length).toBeGreaterThan(0));
      await expect(mark().getAnimations()[0]!.effect!.getTiming().duration).toBe(240);
      await expect(mark().getBoundingClientRect().left).toBeLessThan(to.getBoundingClientRect().left);
    }
    await waitFor(() => expect(Math.abs(mark().getBoundingClientRect().left - to.getBoundingClientRect().left)).toBeLessThan(0.5));
    await expect(Math.abs(mark().getBoundingClientRect().width - to.getBoundingClientRect().width)).toBeLessThan(0.5);
  },
};

const onRenameSole = fn();
function Shrinking() {
  const [items, setItems] = useState<TabItem[]>([
    { id: "all", label: "Tous" },
    { id: "r1", label: "Rapport", closable: true, menu: { label: "Actions de Rapport", items: <DropdownMenu.Item label="Renommer" onAction={onRenameSole} /> } },
  ]);
  const [sel, setSel] = useState("r1");
  return (
    <div className="flex flex-col gap-2">
      <Tabs id="seule" placement="content" pageTitle="Documents" items={items} selectedId={sel} onSelectionChange={setSel} onClose={(id) => setItems((xs) => xs.filter((x) => x.id !== id))} />
      <TabPanel tabs="seule" data-testid="panel">Contenu : {sel}</TabPanel>
      <button type="button" onClick={() => { setItems([{ ...items.at(-1)!, id: "r1", label: "Rapport", closable: true, menu: { label: "Actions de Rapport", items: <DropdownMenu.Item label="Renommer" onAction={onRenameSole} /> } }]); setSel("r1"); }}>Garder le rapport</button>
    </div>
  );
}

/** Une barre d'onglets n'existe qu'à partir de deux vues (D-780) ; une vue seule qui se ferme garde son nom, son menu et son ×. */
export const UneSeuleVue: Story = {
  render: () => <Shrinking />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("tab")).toHaveLength(2);
    // Fermer la vue active : la voisine s'active, la barre s'en va, le contenu n'est plus un `tabpanel`.
    await userEvent.click(c.getByRole("button", { name: "Fermer la vue Rapport" }));
    await waitFor(() => expect(c.getByTestId("panel")).toHaveTextContent("Contenu : all"));
    await expect(c.queryByRole("tablist")).toBeNull();
    await expect(c.getByTestId("panel")).not.toHaveAttribute("role");
    // Une vue seule qui se ferme : pas d'onglet, mais son nom, son menu et son ×, atteignables au clavier.
    await userEvent.click(c.getByRole("button", { name: "Garder le rapport" }));
    await expect(c.queryByRole("tab")).toBeNull();
    await expect(c.getByText("Rapport")).toBeVisible();
    const menu = c.getByRole("button", { name: "Actions de Rapport" });
    await expect(menu).toHaveAttribute("tabindex", "0");
    await userEvent.click(menu);
    await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: "Renommer" })));
    await expect(onRenameSole).toHaveBeenCalledOnce();
    await userEvent.click(c.getByRole("button", { name: "Fermer la vue Rapport" }));
    await waitFor(() => expect(c.queryByText("Rapport")).toBeNull());
  },
};
