import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { AppShell } from "./AppShell";
import { TopBarActionsProvider } from "./TopBarActions";
import { Sidebar } from "../Sidebar/Sidebar";
import { ActionBar, type Action } from "../ActionBar/ActionBar";
import { IconButton } from "../../components/IconButton/IconButton";
import { Bell, Plus } from "../../icons";
import { Page, PageGrid, PageSection } from "../../templates/Page/Page";
import { ListPage } from "../../templates/ListPage/ListPage";
import { Doc } from "../../../.storybook/story-icons";

/**
 * Actions des gabarits sous `TopBarActionsProvider` (D-561, D-575) : `Page` et `ListPage` remettent Actualiser
 * (`kind: "refresh"`) à la barre du haut, qui le dessine en `ActionBar` zone `topbar` ; leurs filtres et leurs actions
 * du contenu restent dans un bandeau gris, filtres à gauche et actions à droite, comme `AppShell contentBar` (D-553).
 */
const spies = { refresh: fn(), add: fn(), error: fn(), create: fn() };

const meta: Meta = {
  title: "Patterns/AppShell/Actions des gabarits",
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    for (const spy of Object.values(spies)) spy.mockClear();
  },
};
export default meta;
type Story = StoryObj;

/** Zone sous le bandeau (D-592) : bandeau et bloc à la même largeur, mêmes coins, 12 px entre eux. */
async function expectZone(band: HTMLElement, block: HTMLElement) {
  // Tout est accolé (D-608) : le bloc touche le bandeau, à sa largeur, sans cadre ni coins.
  const a = band.getBoundingClientRect();
  const b = block.getBoundingClientRect();
  await expect(Math.round(b.left)).toBe(Math.round(a.left));
  await expect(Math.round(b.right)).toBe(Math.round(a.right));
  await expect(Math.round(b.top)).toBe(Math.round(a.bottom));
  await expect(getComputedStyle(band).borderTopLeftRadius).toBe("0px");
  await expect(getComputedStyle(block).borderTopWidth).toBe("0px");
}

/** Bouton à texte du bandeau (D-593) : taille `sm`, 6 px du bord droit, centré en hauteur. */
async function expectBandButton(band: HTMLElement, button: HTMLElement) {
  const a = band.getBoundingClientRect();
  const b = button.getBoundingClientRect();
  const sm = parseFloat(getComputedStyle(button).getPropertyValue("--btn-h-sm"));
  await expect(Math.round(b.height)).toBe(sm);
  // Rayon standard du socle ; seul le bandeau est carré (D-615).
  await expect(getComputedStyle(button).borderTopLeftRadius).not.toBe("0px");
  await expect(Math.round(a.right - b.right)).toBe(6);
  // Centré en hauteur, filet du bas exclu (D-608). Un bandeau sans champ a la hauteur d'un bouton `sm` plus 12 px.
  const line = parseFloat(getComputedStyle(band).borderBottomWidth) || 0;
  await expect(Math.round(b.top - a.top)).toBe(Math.round(a.bottom - line - b.bottom));
  await expect(Math.round(a.height)).toBeGreaterThanOrEqual(sm + 12);
}

/** AppShell dont la barre du haut reçoit les actions du gabarit. */
function Shell({ title, children }: { title: string; children: ReactNode }) {
  const [actions, setActions] = useState<Action[]>([]);
  const [subject, setSubject] = useState<string>();
  return (
    <div style={{ height: 420 }}>
      <AppShell
        pageTitle={title}
        actions={
          <>
            <IconButton icon={<Bell />} label="Notifications" />
            {actions.length > 0 && <ActionBar zone="topbar" actions={actions} {...(subject ? { subject } : {})} />}
          </>
        }
        sidebar={
          <Sidebar selectedId="home" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" onSettings={() => {}} />}>
            <Sidebar.Item id="home" icon={<Doc />} label={title} />
          </Sidebar>
        }>
        <TopBarActionsProvider
          onChange={(next, options) => {
            setActions(next ?? []);
            setSubject(options.subject);
          }}>
          {children}
        </TopBarActionsProvider>
      </AppShell>
    </div>
  );
}

function Maison({ onRefresh, onAdd, onError }: { onRefresh: () => unknown; onAdd: () => unknown; onError?: (action: Action, error: unknown) => void }) {
  // Une nouvelle liste d'actions à chaque rendu, comme dans une vraie page : la barre du haut n'est rappelée que si
  // ce qui se voit change.
  const [count, setCount] = useState(0);
  return (
    <Page
      actionsLabel="Maison"
      actions={[
        { id: "refresh", label: "Actualiser", kind: "refresh", onPress: () => { setCount((n) => n + 1); return onRefresh(); } },
        { id: "add", label: "Ajouter un élément", primary: true, onPress: onAdd },
      ]}
      {...(onError ? { onActionError: onError } : {})}>
      <PageGrid columns={3}>
        <PageSection framed title="Caméra du Raspberry">Bureau</PageSection>
        <PageSection framed title="Lumière du salon">Salon</PageSection>
        <PageSection framed title={`Température du salon (${count})`}>Salon</PageSection>
      </PageGrid>
    </Page>
  );
}

/** Page composée : Actualiser monte dans la barre du haut ; « Ajouter » reste à droite du bandeau gris (D-575). */
export const PageComposee: Story = {
  render: () => (
    <Shell title="Maison">
      <Maison onRefresh={spies.refresh} onAdd={spies.add} />
    </Shell>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const banner = c.getByRole("banner");
    await waitFor(() => expect(within(banner).getByRole("button", { name: "Actualiser" })).toBeVisible());
    await expect(within(banner).queryByRole("button", { name: "Ajouter un élément" })).toBeNull();
    // Le bandeau de la page porte l'action du contenu.
    const band = c.getByRole("toolbar", { name: "Maison" });
    await expect(within(band).getByRole("button", { name: "Ajouter un élément" })).toBeVisible();
    await expect(within(band).queryByRole("button", { name: "Actualiser" })).toBeNull();
    // Bandeau carré ; les blocs gardent la marge de la page, à 12 px du bandeau et entre eux (D-608).
    const sections = canvasElement.querySelectorAll<HTMLElement>("[data-framed]");
    const bandBox = (band.querySelector("[data-zone-band]") as HTMLElement).getBoundingClientRect();
    const grid = (sections[0]!.closest("[data-page-grid]") as HTMLElement).getBoundingClientRect();
    await expect(getComputedStyle(band.querySelector("[data-zone-band]") as HTMLElement).borderTopLeftRadius).toBe("0px");
    await expect(Math.round(grid.top - bandBox.bottom)).toBe(12);
    await expect(Math.round(sections[1]!.getBoundingClientRect().left - sections[0]!.getBoundingClientRect().right)).toBe(12);
    await expectBandButton(band.querySelector("[data-zone-band]") as HTMLElement, within(band).getByRole("button", { name: "Ajouter un élément" }));
    await userEvent.click(within(banner).getByRole("button", { name: "Actualiser" }));
    await expect(spies.refresh).toHaveBeenCalledTimes(1);
    // La page s'est redessinée : l'action garde sa place et appelle sa dernière version.
    await waitFor(() => expect(c.getByText("Température du salon (1)")).toBeVisible());
    await userEvent.click(within(banner).getByRole("button", { name: "Actualiser" }));
    await waitFor(() => expect(c.getByText("Température du salon (2)")).toBeVisible());
    await userEvent.click(within(band).getByRole("button", { name: "Ajouter un élément" }));
    await expect(spies.add).toHaveBeenCalledTimes(1);
  },
};

/** L'échec d'une action montée revient à `onActionError` du gabarit. */
export const EchecDuneAction: Story = {
  render: () => (
    <Shell title="Maison">
      <Maison onRefresh={() => Promise.reject(new Error("Service injoignable"))} onAdd={fn()} onError={spies.error} />
    </Shell>
  ),
  play: async ({ canvasElement }) => {
    const banner = within(canvasElement).getByRole("banner");
    await waitFor(() => expect(within(banner).getByRole("button", { name: "Actualiser" })).toBeVisible());
    await userEvent.click(within(banner).getByRole("button", { name: "Actualiser" }));
    await waitFor(() => expect(spies.error).toHaveBeenCalledTimes(1));
    await expect(spies.error.mock.calls[0]![0]).toMatchObject({ id: "refresh" });
  },
};

/** Page démontée : la barre du haut ne garde pas ses actions. */
export const PageQuittee: Story = {
  render: () => {
    function Toggle() {
      const [shown, setShown] = useState(true);
      return (
        <Shell title="Maison">
          <button type="button" onClick={() => setShown(false)}>
            Quitter
          </button>
          {shown && <Maison onRefresh={fn()} onAdd={fn()} />}
        </Shell>
      );
    }
    return <Toggle />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const banner = c.getByRole("banner");
    await waitFor(() => expect(within(banner).getByRole("button", { name: "Actualiser" })).toBeVisible());
    await userEvent.click(c.getByRole("button", { name: "Quitter" }));
    await waitFor(() => expect(within(banner).queryByRole("button", { name: "Actualiser" })).toBeNull());
  },
};

const rows = [
  { id: "1", titre: "Achat d'écran", etat: "Ouverte" },
  { id: "2", titre: "Badge perdu", etat: "Fermée" },
];

/** ListPage : son en-tête disparaît, son titre est déjà dans la barre du haut ; recherche à gauche et « Nouvelle demande » à droite du bandeau gris (D-561, D-575). */
export const ListeSansEnTete: Story = {
  render: () => (
    <Shell title="Demandes">
      <ListPage
        title="Demandes"
        description="Les demandes de l'équipe."
        rows={rows}
        columns={[
          { id: "titre", label: "Titre" },
          { id: "etat", label: "État" },
        ]}
        empty={{ title: "Aucune demande" }}
        actions={[{ id: "new", label: "Nouvelle demande", icon: <Plus />, primary: true, onPress: spies.create }]}
      />
    </Shell>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const banner = c.getByRole("banner");
    const band = await waitFor(() => c.getByRole("toolbar", { name: "Demandes" }));
    await expect(within(band).getByRole("button", { name: "Nouvelle demande" })).toBeVisible();
    await expect(within(band).getByRole("combobox", { name: /Rechercher/ })).toBeVisible();
    // Le tableau touche le bandeau, à sa largeur, sans cadre (D-608).
    await expectZone(band, canvasElement.querySelector("[data-zone-content] [data-zone-content]") as HTMLElement);
    await expect(within(banner).queryByRole("button", { name: "Nouvelle demande" })).toBeNull();
    // Un seul titre : celui de la barre du haut.
    const titles = c.getAllByRole("heading", { level: 1 });
    await expect(titles).toHaveLength(1);
    await expect(banner).toContainElement(titles[0]!);
    await expect(titles[0]).toHaveTextContent("Demandes");
    await expect(c.queryByText("Les demandes de l'équipe.")).toBeNull();
    await userEvent.click(within(band).getByRole("button", { name: "Nouvelle demande" }));
    await expect(spies.create).toHaveBeenCalledTimes(1);
  },
};

/** Liste vide : l'action principale n'est que dans l'état vide (D-176). */
export const ListeVide: Story = {
  render: () => (
    <Shell title="Demandes">
      <ListPage
        title="Demandes"
        rows={[]}
        columns={[{ id: "titre", label: "Titre" }]}
        empty={{ title: "Aucune demande" }}
        actions={[{ id: "new", label: "Nouvelle demande", icon: <Plus />, primary: true, onPress: fn() }]}
      />
    </Shell>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Aucune demande")).toBeVisible());
    await expect(within(c.getByRole("banner")).queryByRole("button", { name: "Nouvelle demande" })).toBeNull();
    await expect(c.getAllByRole("button", { name: "Nouvelle demande" })).toHaveLength(1);
  },
};

/** Sans `TopBarActionsProvider`, rien ne change : les actions restent dans la barre d'outils de la page. */
export const SansFournisseur: Story = {
  render: () => <div style={{ height: 300 }}><Maison onRefresh={fn()} onAdd={fn()} /></div>,
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("toolbar", { name: "Maison" });
    await expect(within(bar).getByRole("button", { name: "Ajouter un élément" })).toBeVisible();
  },
};

/** Cocher des lignes remplace la recherche par la barre de sélection, à la place du bandeau et à sa hauteur (D-593). */
export const SelectionDansLeBandeau: Story = {
  render: () => (
    <Shell title="Demandes">
      <ListPage
        title="Demandes"
        rows={rows}
        columns={[
          { id: "titre", label: "Titre" },
          { id: "etat", label: "État" },
        ]}
        selectionMode="multiple"
        selectionActions={() => [{ id: "archiver", label: "Archiver", primary: true, onPress: () => {} }]}
        empty={{ title: "Aucune demande" }}
        actions={[{ id: "new", label: "Nouvelle demande", icon: <Plus />, primary: true, onPress: spies.create }]}
      />
    </Shell>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const band = await waitFor(() => c.getByRole("toolbar", { name: "Demandes" }));
    const before = band.getBoundingClientRect();
    const frameTop = canvasElement.querySelector("[data-zone-content] [data-zone-content]")!.getBoundingClientRect().top;
    await userEvent.click(c.getByRole("checkbox", { name: "Tout sélectionner" }));
    const bar = await waitFor(() => {
      const el = canvasElement.querySelector<HTMLElement>("[data-zone-band][role=toolbar]:not([aria-label=Demandes])");
      if (!el) throw new Error("barre de sélection absente");
      return el;
    });
    const after = bar.getBoundingClientRect();
    await expect(after.height).toBe(before.height);
    await expect(after.left).toBe(before.left);
    await expect(after.right).toBe(before.right);
    await expect(getComputedStyle(bar).borderTopLeftRadius).toBe(getComputedStyle(band).borderTopLeftRadius);
    // Le tableau ne bouge pas.
    await expect(canvasElement.querySelector("[data-zone-content] [data-zone-content]")!.getBoundingClientRect().top).toBe(frameTop);
    await expectBandButton(bar, within(bar).getByRole("button", { name: "Archiver" }));
  },
};
