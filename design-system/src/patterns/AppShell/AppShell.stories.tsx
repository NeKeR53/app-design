import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppShell } from "./AppShell";
import { Sidebar } from "../Sidebar/Sidebar";
import type { TabItem } from "../../components/Tabs/Tabs";
import { IconButton } from "../../components/IconButton/IconButton";
import { Button } from "../../components/Button/Button";
import { ActionBar, type Action } from "../ActionBar/ActionBar";
import { ArrowDown, Bell, Plus, Settings } from "../../icons";
import { DemoDetail } from "../Drawer/Drawer.stories";
import { Doc } from "../../../.storybook/story-icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { SearchInput } from "../../components/SearchInput/SearchInput";
import { Page } from "../../templates/Page/Page";
import { Workspace } from "../Workspace/Workspace";

const meta: Meta<typeof AppShell> = {
  title: "Patterns/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("storybook:")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj<typeof AppShell>;
const body = () => within(document.body);
const mod = () => (/mac/i.test(navigator.platform) ? "Meta" : "Control");

const Search = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

function Demo() {
  const [page, setPage] = useState("docs");
  const [views, setViews] = useState<TabItem[]>([
    { id: "all", label: "Tous les documents" },
    { id: "new", label: "Créer un rapport" },
    { id: "r1", label: "Rapport trimestriel", closable: true },
  ]);
  const [view, setView] = useState("all");
  return (
    // L'AppShell occupe toute la fenêtre : on sort du cadre à marge des stories.
    <div className="fixed inset-0">
    <AppShell
      pageTitle="Documents"
      views={views}
      activeView={view}
      onViewChange={setView}
      onViewClose={(id) => setViews((v) => v.filter((x) => x.id !== id))}
      actions={<IconButton icon={<Search />} label="Rechercher" shortcut="Mod+K" />}
      detail={<DemoDetail />}
      sidebar={
        <Sidebar selectedId={page} onSelectionChange={setPage} account={<Sidebar.Account name="Camille Martin" detail="Admin" onSettings={() => {}} />}>
          <Sidebar.Item id="home" icon={<Doc />} label="Accueil" tabbar />
          <Sidebar.Item id="docs" icon={<Doc />} label="Documents" tabbar />
          <Sidebar.Item id="plan" icon={<Doc />} label="Planning" tabbar />
          <Sidebar.Item id="contacts" icon={<Doc />} label="Contacts" />
        </Sidebar>
      }
    >
      <div className="p-6">
        <h2 className="m-0 mb-2 text-xl font-semibold">{views.find((v) => v.id === view)?.label}</h2>
        <p className="m-0 text-fg-2">Page « {page} ». Le gabarit de la page se place ici.</p>
      </div>
    </AppShell>
    </div>
  );
}

export const ParDefaut: Story = { render: () => <Demo /> };

/** Sidebar dépliée à l'ouverture ; repliée, l'état est mémorisé (D-016). Mod+B la redéplie. */
export const SidebarMemorisee: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
    await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull());
    await expect(localStorage.getItem("storybook:shell:sidebar-collapsed")).toBe("true");
    await userEvent.keyboard(`{${mod()}>}b{/${mod()}}`);
    await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
  },
};

/** Repliée : overlay au survol du bouton, fermé 250 ms après la sortie (D-017). */
export const SidebarOverlay: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
    await userEvent.hover(c.getByRole("button", { name: "Déplier la sidebar" }));
    await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
    await userEvent.unhover(c.getByRole("button", { name: "Déplier la sidebar" }));
    await expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
    await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull(), { timeout: 1000 });
  },
};

/** Overlay : reste ouvert tant que le focus clavier est dedans ; se ferme quand le focus en sort, souris dehors. */
export const SidebarOverlayFocus: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
    await userEvent.hover(c.getByRole("button", { name: "Déplier la sidebar" }));
    const nav = await waitFor(() => c.getByRole("navigation", { name: "Navigation principale" }));
    // Modalité clavier, puis focus sur un élément de l'overlay.
    await userEvent.keyboard("{Shift}");
    within(nav).getAllByRole("row")[0]!.focus();
    await userEvent.unhover(c.getByRole("button", { name: "Déplier la sidebar" }));
    await new Promise((done) => setTimeout(done, 600));
    await expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
    // Le focus sort, la souris est dehors : l'overlay se ferme.
    c.getByRole("button", { name: "Panneau de détail" }).focus();
    await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull(), { timeout: 1000 });
  },
};

/** Panneau de détail : bascule par le bouton et Mod+. ; état mémorisé (D-018). */
export const PanneauDetail: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Panneau de détail" }));
    await waitFor(() => expect(c.queryByRole("complementary", { name: "Détail" })).toBeNull());
    await userEvent.keyboard(`{${mod()}>}.{/${mod()}}`);
    await waitFor(() => expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible());
  },
};

/** Largeur réglable de 240 px jusqu'à laisser 360 px au contenu, flèches par 16 px, double-clic : défaut (D-025, D-402). */
export const DetailRedimensionnable: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const handle = c.getByRole("separator", { name: "Largeur du panneau de détail" });
    const panel = c.getByRole("complementary", { name: "Détail" });
    const main = canvasElement.ownerDocument.querySelector("main") as HTMLElement;
    const w0 = panel.getBoundingClientRect().width;
    const max = Math.round(w0 + main.getBoundingClientRect().width - 360);
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(Math.min(max, w0 + 32))));
    for (let i = 0; i < 80; i++) await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(max));
    await expect(Math.round(main.getBoundingClientRect().width)).toBe(360);
    await userEvent.dblClick(handle);
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(w0)));
    // À la souris : glisser la poignée vers la gauche élargit le panneau.
    const box = handle.getBoundingClientRect();
    const at = (x: number, buttons = 1) => ({ clientX: x, clientY: box.top + 100, bubbles: true, pointerId: 1, buttons });
    handle.dispatchEvent(new PointerEvent("pointerdown", at(box.left + 3)));
    window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 97)));
    window.dispatchEvent(new PointerEvent("pointerup", at(box.left - 97, 0)));
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(Math.min(max, w0 + 100))));
  },
};

/** Glisser au-dessus d'une iframe (une page) : un voile couvre la fenêtre ; un relâché perdu
 *  ne laisse pas le glisser actif, le survol suivant ne déplace plus la poignée (D-402). */
export const DetailGlisserSurIframe: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const doc = canvasElement.ownerDocument;
    const frame = doc.createElement("iframe");
    frame.title = "Page";
    frame.srcdoc = "<body style='margin:0'>Page</body>";
    frame.style.cssText = "width:100%;height:400px;border:0";
    doc.querySelector("main")?.prepend(frame);
    const handle = c.getByRole("separator", { name: "Largeur du panneau de détail" });
    const panel = c.getByRole("complementary", { name: "Détail" });
    const w0 = Math.round(panel.getBoundingClientRect().width);
    const box = handle.getBoundingClientRect();
    const at = (x: number, buttons: number) => ({ clientX: x, clientY: box.top + 100, bubbles: true, pointerId: 1, buttons });
    handle.dispatchEvent(new PointerEvent("pointerdown", at(box.left + 3, 1)));
    // Pendant le glisser, le voile passe au-dessus de l'iframe.
    await waitFor(() => expect(doc.querySelector("[data-socle-drag-veil]")).not.toBeNull());
    window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 57, 1)));
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(w0 + 60));
    // Le relâché est perdu (hors de la fenêtre) : le mouvement suivant arrive sans bouton pressé.
    window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 157, 0)));
    await waitFor(() => expect(doc.querySelector("[data-socle-drag-veil]")).toBeNull());
    window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 257, 0)));
    await expect(Math.round(panel.getBoundingClientRect().width)).toBe(w0 + 60);
    // Un nouveau glisser repart de la largeur atteinte.
    const box2 = handle.getBoundingClientRect();
    handle.dispatchEvent(new PointerEvent("pointerdown", { ...at(box2.left + 3, 1), clientY: box.top + 100 }));
    window.dispatchEvent(new PointerEvent("pointermove", { ...at(box2.left - 37, 1) }));
    window.dispatchEvent(new PointerEvent("pointerup", at(box2.left - 37, 0)));
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(w0 + 100));
    frame.remove();
  },
};

/** Onglets de vues dans la barre ; la sidebar ne touche pas aux onglets (D-021). */
export const OngletsDeVues: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: /Créer un rapport/ }));
    await expect(c.getByRole("heading", { name: "Créer un rapport" })).toBeVisible();
    // Le contenu est le tabpanel de la vue active, relié par aria-controls.
    const tab = c.getByRole("tab", { name: /Créer un rapport/ });
    const panel = await waitFor(() => c.getByRole("tabpanel", { name: /Créer un rapport/ }));
    await expect(tab).toHaveAttribute("aria-controls", panel.id);
    await userEvent.click(c.getByRole("row", { name: /Planning/ }));
    await expect(c.getAllByRole("tab")).toHaveLength(3);
  },
};

/** Échap ferme ce qui flotte : l'overlay de la sidebar. */
export const Echap: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
    await userEvent.hover(c.getByRole("button", { name: "Déplier la sidebar" }));
    await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("navigation", { name: "Navigation principale" })).toBeNull());
  },
};

/** Libellés internes traduits par l'option `messages` de SocleProvider (D-089). */
export const Traduction: Story = {
  render: () => (
    <SocleProvider storageKey="storybook" messages={{ collapseSidebar: "Collapse sidebar", detailPanel: "Detail panel", mainNavigation: "Main navigation", settings: "Settings", viewsOf: (p) => `Views of ${p}` }}>
      <Demo />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Collapse sidebar" })).toBeVisible();
    await expect(c.getByRole("button", { name: "Detail panel" })).toBeVisible();
    await expect(c.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await expect(c.getByRole("tablist", { name: "Views of Documents" })).toBeVisible();
    // Une entrée absente garde la valeur française.
    await expect(c.getByRole("button", { name: "Précédent" })).toBeVisible();
  },
};

/* ---------- P13 : actions de page (D-220 à D-222) ---------- */
const topbarActions: Action[] = [
  { id: "new", label: "Nouveau document", primary: true, onPress: () => {} },
  { id: "export", label: "Exporter en CSV", icon: <ArrowDown />, onPress: () => {} },
  { id: "add", label: "Ajouter un dossier", icon: <Plus />, onPress: () => {} },
  { id: "settings", label: "Réglages de la liste", icon: <Settings />, onPress: () => {} },
  { id: "import", label: "Importer un fichier…", onPress: () => {} },
];

function ActionsDemo() {
  const [width, setWidth] = useState<number | undefined>(undefined);
  return (
    <div className="fixed inset-y-0 left-0" style={{ width: width ?? "100%" }}>
      <AppShell
        pageTitle="Documents"
        views={[
          { id: "all", label: "Tous les documents" },
          { id: "shared", label: "Partagés" },
        ]}
        activeView="all"
        onViewChange={() => {}}
        actions={
          <>
            <IconButton icon={<Bell />} label="Notifications" />
            <ActionBar zone="topbar" actions={topbarActions} />
          </>
        }
        detail={<DemoDetail />}
        sidebar={
          <Sidebar selectedId="docs" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="docs" icon={<Doc />} label="Documents" />
          </Sidebar>
        }
      >
        <div className="flex gap-2 p-6">
          <Button onPress={() => setWidth(undefined)}>Fenêtre large</Button>
          <Button onPress={() => setWidth(900)}>Fenêtre moyenne</Button>
          <Button onPress={() => setWidth(700)}>Fenêtre étroite</Button>
        </div>
      </AppShell>
    </div>
  );
}

/**
 * Action principale à texte dans la barre du haut (D-220) ; repli selon la place (D-221) :
 * les icônes passent dans « … » depuis la fin, puis le bouton à texte. La cloche reste.
 */
export const ActionsDePage: Story = {
  render: () => <ActionsDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bar = () => within(c.getByRole("banner"));
    await waitFor(() => expect(bar().getByRole("button", { name: "Nouveau document" })).toHaveTextContent("Nouveau document"));
    await expect(bar().getByRole("button", { name: "Réglages de la liste" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Fenêtre moyenne" }));
    await waitFor(() => expect(bar().queryByRole("button", { name: "Réglages de la liste" })).toBeNull());
    await expect(bar().getByRole("button", { name: "Nouveau document" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Fenêtre étroite" }));
    await waitFor(() => expect(bar().queryByRole("button", { name: "Nouveau document" })).toBeNull());
    await expect(bar().getByRole("button", { name: "Notifications" })).toBeVisible();
    // Le bouton à texte replié passe en tête de « … », puis les icônes, dans leur ordre.
    await userEvent.click(bar().getByRole("button", { name: "Plus d'actions" }));
    const items = await waitFor(() => body().getAllByRole("menuitem"));
    await expect(items[0]).toHaveAccessibleName("Nouveau document");
    await userEvent.keyboard("{Escape}");
    await userEvent.click(c.getByRole("button", { name: "Fenêtre large" }));
    await waitFor(() => expect(bar().getByRole("button", { name: "Réglages de la liste" })).toBeVisible());
  },
};

/* ---------- P15 : largeurs du panneau de détail (D-240 à D-242) ---------- */
function WidthDemo({ form = false }: { form?: boolean }) {
  return (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Contacts"
        detail={<DemoDetail />}
        {...(form ? { detailWidth: "form" as const } : {})}
        detailExpandable
        sidebar={
          <Sidebar selectedId="contacts" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="contacts" icon={<Doc />} label="Contacts" />
          </Sidebar>
        }
      >
        <div className="p-6">Liste des contacts.</div>
      </AppShell>
    </div>
  );
}

const cssPx = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));

/** Largeur de départ `form` (--detail-w-form) ; la largeur réglée est mémorisée à part (D-240). */
export const DetailFormulaire: Story = {
  render: () => <WidthDemo form />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const panel = c.getByRole("complementary", { name: "Détail" });
    await expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(cssPx("--detail-w-form")));
    c.getByRole("separator", { name: "Largeur du panneau de détail" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(localStorage.getItem("storybook:shell:detail-width:form")).not.toBeNull());
    await expect(localStorage.getItem("storybook:shell:detail-width")).toBeNull();
  },
};

/** Agrandir : bouton bascule ; panneau large, sans poignée ; le contenu garde 360 px ; état mémorisé (D-241). */
export const DetailLarge: Story = {
  render: () => <WidthDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const panel = () => c.getByRole("complementary", { name: "Détail" });
    const w0 = panel().getBoundingClientRect().width;
    const expand = c.getByRole("button", { name: "Agrandir le panneau de détail" });
    await expect(expand).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(expand);
    await waitFor(() => expect(panel().getBoundingClientRect().width).toBeGreaterThan(w0 + 100));
    await expect(panel().getBoundingClientRect().width).toBeLessThanOrEqual(960);
    await expect(c.getByRole("main").getBoundingClientRect().width).toBeGreaterThanOrEqual(359);
    await expect(c.queryByRole("separator", { name: "Largeur du panneau de détail" })).toBeNull();
    await expect(expand).toHaveAttribute("aria-pressed", "true");
    await expect(localStorage.getItem("storybook:shell:detail-wide")).toBe("true");
    // Réduire rend la largeur d'avant.
    await userEvent.click(expand);
    await waitFor(() => expect(Math.round(panel().getBoundingClientRect().width)).toBe(Math.round(w0)));
    // Panneau fermé : pas de bouton Agrandir.
    await userEvent.click(c.getByRole("button", { name: "Panneau de détail" }));
    await waitFor(() => expect(c.queryByRole("button", { name: "Agrandir le panneau de détail" })).toBeNull());
  },
};


/** Repère du bouton de repli : sa zone, à gauche de la barre du haut. */
const collapseZone = (root: HTMLElement) => {
  const zone = within(root).getByRole("button", { name: "Replier la sidebar" }).closest("span")?.parentElement;
  if (!zone) throw new Error("zone du bouton de repli introuvable");
  return zone;
};

/**
 * Un clic sur `el` déplace-t-il la fenêtre (et le double-clic l'agrandit-il) ? Même règle que le script de Tauri 2.12
 * (`window/scripts/drag.js`) : on remonte depuis l'élément cliqué ; un élément cliquable sans l'attribut bloque ;
 * `false` bloque ; `deep` accepte tout le sous-arbre ; une valeur vide n'accepte qu'un clic direct (D-458).
 */
function dragsFrom(el: Element): boolean {
  const clickable = (e: HTMLElement) =>
    ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA", "LABEL", "SUMMARY"].includes(e.tagName) ||
    (e.hasAttribute("contenteditable") && e.getAttribute("contenteditable") !== "false") ||
    (e.hasAttribute("tabindex") && e.getAttribute("tabindex") !== "-1") ||
    ["button", "link", "menuitem", "tab", "checkbox", "radio", "switch", "option"].includes(e.getAttribute("role") ?? "");
  for (let e: Element | null = el; e; e = e.parentElement) {
    if (!(e instanceof HTMLElement)) continue;
    const attr = e.getAttribute("data-tauri-drag-region");
    if (clickable(e) && attr === null) return false;
    if (attr === null) continue;
    if (attr === "false") return false;
    if (attr === "deep") return true;
    if (attr === "" || attr === "true") return e === el;
  }
  return false;
}

/**
 * macOS fenêtré : 78 px réservés aux boutons de fenêtre. La barre déplace la fenêtre et l'agrandit au double-clic sur
 * ses parties vides : titre, place libre des actions, espaces entre onglets (D-020, D-458). Les boutons et les onglets
 * restent cliquables.
 */
export const MacFenetre: Story = {
  render: () => (
    <SocleProvider platform="macos" storageKey="storybook:mac">
      <Demo />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const zone = collapseZone(canvasElement);
    await expect(getComputedStyle(zone).paddingLeft).toBe("78px");
    const c = within(canvasElement);
    const banner = c.getByRole("banner");
    await expect(banner).toHaveAttribute("data-tauri-drag-region", "deep");
    // Une seule zone, sur la barre : les blocs enfants n'ont pas l'attribut.
    await expect(banner.querySelectorAll("[data-tauri-drag-region]")).toHaveLength(0);
    // Parties vides : titre, place libre des actions, liste des onglets, bloc de gauche.
    for (const el of [
      c.getByRole("heading", { level: 1 }),
      banner.querySelector("[data-socle-fit]")!,
      c.getByRole("tablist"),
      zone,
      banner,
    ])
      await expect(dragsFrom(el)).toBe(true);
    // Éléments cliquables : ils bloquent, le clic reste à eux.
    for (const el of [c.getByRole("button", { name: "Replier la sidebar" }), c.getByRole("button", { name: "Rechercher" }), c.getAllByRole("tab")[0]!])
      await expect(dragsFrom(el)).toBe(false);
  },
};

/**
 * macOS plein écran (`isFullscreen`) : les boutons de fenêtre sont cachés, aucune place réservée ;
 * le bouton de repli se place comme sur le web ; la barre ne déplace plus la fenêtre (D-020).
 */
export const MacPleinEcran: Story = {
  render: () => (
    <SocleProvider platform="macos" isFullscreen storageKey="storybook:mac-fs">
      <Demo />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const zone = collapseZone(canvasElement);
    await expect(getComputedStyle(zone).paddingLeft).not.toBe("78px");
    await expect(getComputedStyle(zone).paddingLeft).toBe(getComputedStyle(zone).paddingRight);
    const banner = within(canvasElement).getByRole("banner");
    await expect(banner).not.toHaveAttribute("data-tauri-drag-region");
    await expect(banner.querySelector("[data-tauri-drag-region]")).toBeNull();
    // Le bouton reste cliquable : la sidebar se replie.
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Replier la sidebar" }));
    await waitFor(() => expect(within(canvasElement).getByRole("button", { name: "Déplier la sidebar" })).toBeInTheDocument());
  },
};

/** Fenêtre Windows pilotée par la story : l'état agrandi suit le bouton du milieu, comme `onResized` dans une app. */
function WindowsDemo({ onAction }: { onAction?: (a: string) => void }) {
  const [maximized, setMaximized] = useState(false);
  return (
    <SocleProvider
      platform="windows"
      storageKey="storybook:win"
      windowControls={{
        onMinimize: () => onAction?.("minimize"),
        onToggleMaximize: () => {
          onAction?.("toggle-maximize");
          setMaximized((v) => !v);
        },
        onClose: () => onAction?.("close"),
        isMaximized: maximized,
      }}
    >
      <Demo />
    </SocleProvider>
  );
}

/**
 * Windows avec `windowControls` : réduire, agrandir (puis restaurer) et fermer, en haut à droite, 46 px chacun,
 * toute la hauteur de la barre ; ils ne déplacent pas la fenêtre et restent hors de la tabulation (D-020, D-422).
 * Les actions de la page s'arrêtent 8 px avant eux ; le reste de la barre se glisse et s'agrandit au double-clic (D-458, D-459).
 */
export const WindowsFenetre: Story = {
  render: () => <WindowsDemo onAction={(a) => ((window as unknown as { __winActions?: string[] }).__winActions ??= []).push(a)} />,
  play: async ({ canvasElement }) => {
    const w = window as unknown as { __winActions?: string[] };
    w.__winActions = [];
    const c = within(canvasElement);
    const banner = c.getByRole("banner");
    const reduce = c.getByRole("button", { name: "Réduire" });
    const close = c.getByRole("button", { name: "Fermer" });
    // 46 px × hauteur de la barre, collés au bord droit, dans les 138 px réservés.
    const bar = banner.getBoundingClientRect();
    for (const b of [reduce, c.getByRole("button", { name: "Agrandir" }), close]) {
      const r = b.getBoundingClientRect();
      await expect(r.width).toBe(46);
      await expect(r.height).toBe(bar.height - 1);
      await expect(b).not.toHaveAttribute("data-tauri-drag-region");
      await expect(dragsFrom(b)).toBe(false);
      await expect(b).toHaveAttribute("tabindex", "-1");
    }
    await expect(Math.round(close.getBoundingClientRect().right)).toBe(Math.round(bar.right));
    await expect(Math.round(bar.right - reduce.getBoundingClientRect().left)).toBe(138);
    // Les boutons de fenêtre ne déplacent jamais la fenêtre ; le reste de la barre, si (D-458).
    await expect(banner.querySelector("[data-socle-window-controls]")).toHaveAttribute("data-tauri-drag-region", "false");
    await expect(banner).toHaveAttribute("data-tauri-drag-region", "deep");
    await expect(dragsFrom(c.getByRole("heading", { level: 1 }))).toBe(true);
    // Les actions de la page s'arrêtent 8 px avant « Réduire » : l'écart de la barre ailleurs (`pr-2`, D-459).
    const actions = banner.querySelector<HTMLElement>("[data-socle-fit]")!;
    await expect(Math.round(reduce.getBoundingClientRect().left - actions.getBoundingClientRect().right)).toBe(8);
    // Comme la barre native de Windows (D-459) : glisser une partie vide déplace la fenêtre, le double-clic l'agrandit
    // ou la restaure ; les boutons de fenêtre et les autres boutons gardent leur clic. Le script de Tauri écoute
    // `mousedown` sur le document (detail 1 : start_dragging, detail 2 : internal_toggle_maximize) ; on le rejoue ici.
    const calls: string[] = [];
    const tauri = (e: MouseEvent) => {
      if (e.button === 0 && (e.detail === 1 || e.detail === 2) && dragsFrom(e.composedPath()[0] as Element))
        calls.push(e.detail === 2 ? "internal_toggle_maximize" : "start_dragging");
    };
    const press = (el: Element, detail: number) => el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true, button: 0, detail }));
    document.addEventListener("mousedown", tauri);
    try {
      for (const empty of [c.getByRole("heading", { level: 1 }), actions, c.getByRole("tablist")]) {
        press(empty, 1);
        press(empty, 2);
      }
      await expect(calls).toEqual(["start_dragging", "internal_toggle_maximize", "start_dragging", "internal_toggle_maximize", "start_dragging", "internal_toggle_maximize"]);
      calls.length = 0;
      for (const button of [reduce, c.getByRole("button", { name: "Agrandir" }), close, c.getByRole("button", { name: "Rechercher" })]) {
        press(button, 1);
        press(button, 2);
      }
      await expect(calls).toEqual([]);
    } finally {
      document.removeEventListener("mousedown", tauri);
    }
    // Survol de « Fermer » : rouge de Windows, glyphe blanc.
    await userEvent.hover(close);
    await waitFor(() => expect(getComputedStyle(close).backgroundColor).toBe("rgb(196, 43, 28)"));
    await expect(getComputedStyle(close).color).toBe("rgb(255, 255, 255)");
    await userEvent.unhover(close);
    // Les actions arrivent à l'app ; « Agrandir » devient « Restaurer ».
    await userEvent.click(reduce);
    await userEvent.click(c.getByRole("button", { name: "Agrandir" }));
    await waitFor(() => expect(c.getByRole("button", { name: "Restaurer" })).toBeInTheDocument());
    await userEvent.click(c.getByRole("button", { name: "Restaurer" }));
    await waitFor(() => expect(c.getByRole("button", { name: "Agrandir" })).toBeInTheDocument());
    await userEvent.click(close);
    await expect(w.__winActions).toEqual(["minimize", "toggle-maximize", "toggle-maximize", "close"]);
  },
};

/** Windows sans `windowControls` : la place est réservée, aucun bouton n'est dessiné (comportement d'avant D-422). */
export const WindowsSansBoutons: Story = {
  render: () => (
    <SocleProvider platform="windows" storageKey="storybook:win-none">
      <Demo />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: "Réduire" })).toBeNull();
    await expect(c.queryByRole("button", { name: "Fermer" })).toBeNull();
    const actions = c.getByRole("banner").querySelector<HTMLElement>("[data-socle-fit]")!.parentElement!;
    // 138 px réservés aux boutons du système, plus l'écart de 8 px de la barre (D-459).
    await expect(getComputedStyle(actions).paddingRight).toBe("146px");
  },
};

/** macOS : `windowControls` est ignorée, macOS garde ses boutons du système (D-422). */
export const MacIgnoreWindowControls: Story = {
  render: () => (
    <SocleProvider platform="macos" storageKey="storybook:mac-wc" windowControls={{ onMinimize: () => {}, onToggleMaximize: () => {}, onClose: () => {} }}>
      <Demo />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button", { name: "Réduire" })).toBeNull();
    await expect(getComputedStyle(collapseZone(canvasElement)).paddingLeft).toBe("78px");
  },
};

/** L'app ouvre le panneau : un élément choisi dans la page l'ouvre, le bouton le referme (D-398). */
function PiloteDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Tickets"
        detail={<DemoDetail />}
        isDetailOpen={open}
        onDetailOpenChange={setOpen}
        sidebar={
          <Sidebar selectedId="t" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="t" icon={<Doc />} label="Tickets" />
          </Sidebar>
        }
      >
        <div className="p-6">
          <Button onPress={() => setOpen(true)}>Ouvrir le ticket</Button>
        </div>
      </AppShell>
    </div>
  );
}

export const PanneauPilote: Story = {
  render: () => <PiloteDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("complementary", { name: "Détail" })).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir le ticket" }));
    await waitFor(() => expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible());
    await userEvent.click(c.getByRole("button", { name: "Panneau de détail" }));
    await waitFor(() => expect(c.queryByRole("complementary", { name: "Détail" })).toBeNull());
    await userEvent.click(c.getByRole("button", { name: "Ouvrir le ticket" }));
    await waitFor(() => expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible());
  },
};

const settingsInMain = { opened: 0 };

/**
 * Fenêtre détachée qui montre une page entière avec sa navigation (une fenêtre « Agents » ouverte à côté de la fenêtre
 * principale) : c'est un écran, elle prend AppShell (D-490). Son propre préfixe de mémorisation (`storageKey` du
 * SocleProvider) garde le repli de sa sidebar à part ; sans historique, `history={false}`. Le bouton de repli, Mod+B
 * et l'overlay au survol sont ceux de la fenêtre principale.
 */
export const FenetreDetachee: Story = {
  render: function Render() {
    const [sel, setSel] = useState("a");
    return (
      <SocleProvider platform="macos" storageKey="storybook:agents">
        <div className="fixed inset-0">
          <AppShell
            pageTitle="Agents"
            history={false}
            sidebar={
              <Sidebar
                selectedId={sel}
                onSelectionChange={setSel}
                account={<Sidebar.Account name="OneApp" detail="Version 4.2" onSettings={() => settingsInMain.opened++} />}
              >
                <Sidebar.Section id="agents" title="Agents">
                  <Sidebar.TreeItem id="a" title="Correction des tests" subtitle="Au travail" indicator="activity" />
                  <Sidebar.TreeItem id="b" title="Revue du contrat" subtitle="Question posée" status="warning" />
                </Sidebar.Section>
              </Sidebar>
            }
          >
            <div className="p-6">Conversation « {sel} ».</div>
          </AppShell>
        </div>
      </SocleProvider>
    );
  },
  play: async ({ canvasElement }) => {
    settingsInMain.opened = 0;
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Agents" })).toBeVisible();
    await expect(c.queryByRole("button", { name: "Précédent" })).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
    await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull());
    // Mémorisé sous le préfixe de la fenêtre : la fenêtre principale garde son propre état.
    await expect(localStorage.getItem("storybook:agents:shell:sidebar-collapsed")).toBe("true");
    await expect(localStorage.getItem("storybook:shell:sidebar-collapsed")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Déplier la sidebar" }));
    await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
    // Les réglages restent accessibles depuis le pied : l'app les ouvre dans la fenêtre principale.
    await userEvent.click(c.getByRole("button", { name: "Réglages" }));
    await expect(settingsInMain.opened).toBe(1);
  },
};

function PageAvecBarre({ name }: { name: "docs" | "plan" }) {
  const [view, setView] = useState("list");
  const [count, setCount] = useState(0);
  return (
    <div className="p-6">
      <AppShell.PageBar
        title={name === "docs" ? "Documents" : "Planning"}
        views={[
          { id: "list", label: "Liste" },
          { id: "hist", label: "Historique" },
        ]}
        activeView={view}
        onViewChange={setView}
        actions={<IconButton icon={<Plus />} label={`Ajouter (${count})`} onPress={() => setCount((n) => n + 1)} />}
        {...(name === "docs" ? { detail: <DemoDetail /> } : {})}
      />
      <p className="m-0 text-fg-2">
        Page « {name} », vue « {view} ».
      </p>
    </div>
  );
}

function DemoBarreDeLaPage() {
  const [page, setPage] = useState<"docs" | "plan">("docs");
  return (
    <div className="fixed inset-0">
      <AppShell
        sidebar={
          <Sidebar selectedId={page} onSelectionChange={(id) => setPage(id as "docs" | "plan")} account={<Sidebar.Account name="Camille Martin" detail="Admin" onSettings={() => {}} />}>
            <Sidebar.Item id="docs" icon={<Doc />} label="Documents" />
            <Sidebar.Item id="plan" icon={<Doc />} label="Planning" />
          </Sidebar>
        }
      >
        <PageAvecBarre key={page} name={page} />
      </AppShell>
    </div>
  );
}

/**
 * La page remplit la barre (D-498) : titre, vues, actions et panneau viennent d'`AppShell.PageBar`, rendu dans la page.
 * Changer de page remplace tout : la page sans panneau n'a ni colonne ni bouton de panneau.
 */
export const BarreDeLaPage: Story = {
  render: () => <DemoBarreDeLaPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const header = canvasElement.querySelector("header")!;
    await waitFor(() => expect(within(header).getByRole("heading", { level: 1 })).toHaveTextContent("Documents"));
    await expect(within(header).getByRole("tab", { name: "Liste" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(within(header).getByRole("tab", { name: "Historique" }));
    await expect(c.getByText(/vue « hist »/)).toBeVisible();
    await userEvent.click(within(header).getByRole("button", { name: "Ajouter (0)" }));
    await expect(within(header).getByRole("button", { name: "Ajouter (1)" })).toBeVisible();
    await expect(within(header).getByRole("button", { name: "Panneau de détail" })).toBeVisible();
    await userEvent.click(c.getByRole("row", { name: /^Planning/ }));
    await waitFor(() => expect(within(header).getByRole("heading", { level: 1 })).toHaveTextContent("Planning"));
    await expect(within(header).queryByRole("button", { name: "Panneau de détail" })).toBeNull();
  },
};

/** Recherche de la liste au centre de la barre, entre les onglets et les actions (D-531). */
export const RechercheAuCentre: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Conteneurs"
        views={[{ id: "all", label: "Tous" }]}
        activeView="all"
        onViewChange={() => {}}
        search={<SearchInput label="les conteneurs" onChange={() => {}} />}
        actions={<IconButton icon={<Plus />} label="Ajouter" />}
        sidebar={
          <Sidebar selectedId="c" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="c" icon={<Doc />} label="Conteneurs" />
          </Sidebar>
        }
      >
        <div className="p-6">Liste des conteneurs.</div>
      </AppShell>
    </div>
  ),
  play: async () => {
    const banner = body().getAllByRole("banner")[0]!;
    const search = within(banner).getByRole("combobox", { name: /Rechercher dans les conteneurs/ });
    const add = within(banner).getByRole("button", { name: "Ajouter" });
    // Au centre : après les onglets, avant les actions.
    await expect(search.getBoundingClientRect().left).toBeGreaterThan(within(banner).getByRole("tab", { name: "Tous" }).getBoundingClientRect().right);
    await expect(search.getBoundingClientRect().right).toBeLessThan(add.getBoundingClientRect().left);
  },
};

/** Bandeau de la page sous la barre du haut : filtres et actions du contenu (D-533). */
export const BandeauDeLaPage: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Conteneurs"
        search={<SearchInput label="les conteneurs" onChange={() => {}} />}
        contentBar={<Button size="sm">Tous les conteneurs</Button>}
        contentBarActions={<IconButton icon={<Plus />} label="Ajouter" />}
        sidebar={
          <Sidebar selectedId="c" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="c" icon={<Doc />} label="Conteneurs" />
          </Sidebar>
        }
      >
        <div className="p-3">Liste des conteneurs.</div>
      </AppShell>
    </div>
  ),
  play: async () => {
    const band = body().getByRole("toolbar", { name: "Outils de la page" });
    const add = within(band).getByRole("button", { name: "Ajouter" });
    await expect(add).toBeVisible();
    // Les actions se calent à droite du bandeau, les filtres restent à gauche (D-553).
    const filter = within(band).getByRole("button", { name: "Tous les conteneurs" });
    await expect(add.getBoundingClientRect().right).toBeGreaterThan(band.getBoundingClientRect().right - 16);
    await expect(filter.getBoundingClientRect().left).toBeLessThan(band.getBoundingClientRect().left + 16);
    // Sous la barre du haut, hors d'elle.
    await expect(within(body().getAllByRole("banner")[0]!).queryByRole("button", { name: "Ajouter" })).toBeNull();
    // Le contenu est encadré, à la largeur du bandeau, à 12 px dessous, aux mêmes coins (D-592).
    const frame = document.querySelector<HTMLElement>("[data-zone-frame]")!;
    const a = band.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    await expect(Math.round(f.left)).toBe(Math.round(a.left));
    await expect(Math.round(f.right)).toBe(Math.round(a.right));
    await expect(Math.round(f.top - a.bottom)).toBe(12);
    await expect(getComputedStyle(frame).borderTopLeftRadius).toBe(getComputedStyle(band).borderTopLeftRadius);
  },
};

/** Contenu sans cadre sous le bandeau (D-599) : la page pose déjà ses blocs (cartes, schéma encadré, colonnes Kanban). */
export const BandeauSansCadre: Story = {
  render: () => {
    function Cartes() {
      return (
        <>
          <AppShell.PageBar title="Composants" contentFrame="none" />
          <div className="grid grid-cols-3 gap-3">
            {["Facturation", "Catalogue", "Paiement"].map((name) => (
              <div key={name} className="socle-box rounded-lg border border-line bg-surface p-3">
                {name}
              </div>
            ))}
          </div>
        </>
      );
    }
    return (
      <div className="fixed inset-0">
        <AppShell
          pageTitle="Composants"
          contentBar={<Button size="sm">Tous les composants</Button>}
          sidebar={
            <Sidebar selectedId="c" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
              <Sidebar.Item id="c" icon={<Doc />} label="Composants" />
            </Sidebar>
          }
        >
          <Cartes />
        </AppShell>
      </div>
    );
  },
  play: async () => {
    const band = body().getByRole("toolbar", { name: "Outils de la page" });
    await expect(band).toBeVisible();
    // Pas de cadre autour des cartes ; le bandeau et l'écart de 12 px restent.
    await expect(document.querySelector("[data-zone-frame]")).toBeNull();
    const card = body().getByText("Facturation");
    await expect(Math.round(card.getBoundingClientRect().top - band.getBoundingClientRect().bottom)).toBe(12);
    await expect(Math.round(card.getBoundingClientRect().left)).toBe(Math.round(band.getBoundingClientRect().left));
  },
};

/** `Page fill` dans le contenu encadré sous le bandeau (D-600) : ni marge ni cadre propre, le tableau touche le cadre. */
export const PageRemplieSousLeBandeau: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Usine"
        contentBar={<Button size="sm">Tous les environnements</Button>}
        sidebar={
          <Sidebar selectedId="u" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="u" icon={<Doc />} label="Usine" />
          </Sidebar>
        }
      >
        <Page fill>
          <div data-testid="tableau" className="bg-field" />
        </Page>
      </AppShell>
    </div>
  ),
  play: async () => {
    const frame = document.querySelector<HTMLElement>("[data-zone-frame]")!;
    const table = body().getByTestId("tableau");
    const f = frame.getBoundingClientRect();
    const t = table.getBoundingClientRect();
    // Le contenu touche le cadre en haut et sur toute la largeur (bord de 1 px compris).
    await expect(Math.round(t.top - f.top)).toBe(1);
    await expect(Math.round(t.left - f.left)).toBe(1);
    await expect(Math.round(f.right - t.right)).toBe(1);
    await expect(t.height).toBeGreaterThan(100);
    // Un seul cadre.
    await expect(document.querySelectorAll("[data-zone-frame]").length).toBe(1);
  },
};

/** Contenu sans cadre dans un `Workspace` (D-601) : 12 px entre les cartes et les filets des zones droite et bas. */
export const SansCadreAvecZones: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Composants"
        contentFrame="none"
        contentBar={<Button size="sm">Tous les composants</Button>}
        sidebar={
          <Sidebar selectedId="c" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="c" icon={<Doc />} label="Composants" />
          </Sidebar>
        }
      >
        <Workspace id="story-sans-cadre">
          <Workspace.Zone placement="center" label="Composants" header={false}>
            <div data-testid="cartes" className="h-full bg-field" />
          </Workspace.Zone>
          <Workspace.Zone placement="right" label="Détail" display="fixed" resizable={false}>
            <div className="p-3">Facturation</div>
          </Workspace.Zone>
          <Workspace.Zone placement="bottom" label="Outils" display="fixed" resizable={false}>
            <div className="p-3">Journal</div>
          </Workspace.Zone>
        </Workspace>
      </AppShell>
    </div>
  ),
  play: async () => {
    const cards = body().getByTestId("cartes").getBoundingClientRect();
    const right = document.querySelector<HTMLElement>('[data-workspace-zone="right"]')!.getBoundingClientRect();
    const bottom = document.querySelector<HTMLElement>('[data-workspace-zone="bottom"]')!.getBoundingClientRect();
    // 12 px entre le centre et chaque zone (D-601) ; la zone droite est encadrée sur ses quatre côtés (D-603).
    await expect(Math.round(right.left - cards.right)).toBe(12);
    await expect(Math.round(bottom.top - cards.bottom)).toBe(12);
    const st = getComputedStyle(document.querySelector<HTMLElement>('[data-workspace-zone="right"]')!);
    for (const side of ["Top", "Right", "Bottom", "Left"] as const) await expect(st[`border${side}Width`]).toBe("1px");
    // Les cartes sont alignées sur le bandeau ; la zone du bas touche la sidebar et le bas de la fenêtre (D-606).
    const band = body().getByRole("toolbar", { name: "Outils de la page" }).getBoundingClientRect();
    const main = document.querySelector<HTMLElement>('[data-socle-zone="main"]')!.getBoundingClientRect();
    await expect(Math.round(cards.left)).toBe(Math.round(band.left));
    await expect(Math.round(bottom.left)).toBe(Math.round(main.left));
    await expect(Math.round(bottom.bottom)).toBe(Math.round(main.bottom));
    await expect(getComputedStyle(document.querySelector<HTMLElement>('[data-workspace-zone="bottom"]')!).borderTopWidth).toBe("1px");
  },
};

/** Mise en page accolée (D-608) : bandeau carré sur toute la largeur, contenu contre le menu, zones séparées par des filets. */
export const Accolee: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Tickets"
        contentLayout="joined"
        contentBar={<Button size="sm">Tous les tickets</Button>}
        sidebar={
          <Sidebar selectedId="t" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="t" icon={<Doc />} label="Tickets" />
          </Sidebar>
        }
      >
        <Workspace id="story-accolee">
          <Workspace.Zone placement="center" label="Tickets" header={false}>
            <div data-testid="tableau" className="h-full bg-field" />
          </Workspace.Zone>
          <Workspace.Zone placement="right" label="Détail" display="fixed" resizable={false}>
            <div className="p-3">FAC-12</div>
          </Workspace.Zone>
          <Workspace.Zone placement="bottom" label="Outils" display="fixed" resizable={false}>
            <div className="p-3">Journal</div>
          </Workspace.Zone>
        </Workspace>
      </AppShell>
    </div>
  ),
  play: async () => {
    const main = document.querySelector<HTMLElement>('[data-socle-zone="main"]')!.getBoundingClientRect();
    const toolbar = body().getByRole("toolbar", { name: "Outils de la page" });
    const band = toolbar.getBoundingClientRect();
    const table = body().getByTestId("tableau").getBoundingClientRect();
    const right = document.querySelector<HTMLElement>('[data-workspace-zone="right"]')!.getBoundingClientRect();
    const bottom = document.querySelector<HTMLElement>('[data-workspace-zone="bottom"]')!.getBoundingClientRect();
    // Bandeau carré, sur toute la largeur.
    await expect(getComputedStyle(toolbar).borderTopLeftRadius).toBe("0px");
    await expect(Math.round(band.left)).toBe(Math.round(main.left));
    await expect(Math.round(band.right)).toBe(Math.round(main.right));
    // Le tableau part du menu de gauche, sans cadre ni vide.
    await expect(Math.round(table.left)).toBe(Math.round(main.left));
    await expect(document.querySelector("[data-zone-frame]")).toBeNull();
    // Zones accolées : un filet de 1 px entre elles, contre les bords droit et bas.
    await expect(Math.round(right.left - table.right)).toBe(1);
    await expect(Math.round(bottom.top - table.bottom)).toBe(1);
    await expect(Math.round(right.left - bottom.right)).toBe(1);
    await expect(Math.round(right.right)).toBe(Math.round(main.right));
    await expect(Math.round(bottom.bottom)).toBe(Math.round(main.bottom));
    await expect(Math.round(bottom.left)).toBe(Math.round(main.left));
    await expect(getComputedStyle(document.querySelector<HTMLElement>('[data-workspace-zone="right"]')!).borderTopLeftRadius).toBe("0px");
  },
};

/** Accolée, page sans cadre (D-608) : la marge `--pad` reste autour des cartes ; les zones restent accolées. */
export const AccoleeSansCadre: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Composants"
        contentLayout="joined"
        contentFrame="none"
        contentBar={<Button size="sm">Tous les composants</Button>}
        sidebar={
          <Sidebar selectedId="c" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="c" icon={<Doc />} label="Composants" />
          </Sidebar>
        }
      >
        <Workspace id="story-accolee-sans-cadre">
          <Workspace.Zone placement="center" label="Composants" header={false}>
            <div data-testid="cartes" className="h-full bg-field" />
          </Workspace.Zone>
          <Workspace.Zone placement="right" label="Détail" display="fixed" resizable={false}>
            <div className="p-3">Facturation</div>
          </Workspace.Zone>
        </Workspace>
      </AppShell>
    </div>
  ),
  play: async () => {
    const main = document.querySelector<HTMLElement>('[data-socle-zone="main"]')!.getBoundingClientRect();
    const cards = body().getByTestId("cartes").getBoundingClientRect();
    const right = document.querySelector<HTMLElement>('[data-workspace-zone="right"]')!;
    const pad = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pad"));
    await expect(Math.round(cards.left - main.left)).toBe(pad);
    await expect(Math.round(right.getBoundingClientRect().right)).toBe(Math.round(main.right));
    await expect(getComputedStyle(right).borderTopWidth).toBe("0px");
  },
};
