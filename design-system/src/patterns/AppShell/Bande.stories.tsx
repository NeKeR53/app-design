import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { AppShell } from "./AppShell";
import { Sidebar } from "../Sidebar/Sidebar";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { SocleProvider } from "../../provider/SocleProvider";
import { MoreHorizontal, Plus } from "../../icons";
import { Activity, Book, Doc, Home, Inbox, Mail, Package, Users } from "../../../.storybook/story-icons";

/** La bande de gauche et la barre du haut ensemble (D-760 à D-768) : ouverte, repliée, et ce qui bouge. */
const meta: Meta<typeof AppShell> = {
  title: "Patterns/AppShell/Bande",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("storybook:")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj<typeof AppShell>;

const openSearch = fn();
const openSettings = fn();

const PAGES = [
  { id: "devis", label: "Devis", icon: <Doc />, hue: "teal", count: 2 },
  { id: "ventes", label: "Ventes", icon: <Activity />, hue: "green" },
  { id: "clients", label: "Clients", icon: <Users />, hue: "blue" },
  { id: "histoires", label: "Histoires", icon: <Book />, hue: "orange" },
  { id: "photos", label: "Photos", icon: <Package />, hue: "pink" },
] as const;
const AGENTS = [
  { id: "majordome", label: "Majordome", icon: <Home />, count: 3, indicator: "waiting" },
  { id: "mails", label: "Mails", icon: <Mail />, hue: "blue", indicator: "activity" },
  { id: "agenda", label: "Agenda", icon: <Inbox />, hue: "orange" },
  { id: "tickets", label: "Tickets", icon: <Doc />, hue: "violet", indicator: "activity" },
] as const;

interface AppProps {
  /** Agents en plus, pour une liste qui déborde. */
  extra?: number;
  settings?: boolean;
}

function App({ extra = 0, settings = true }: AppProps) {
  const [selected, setSelected] = useState("mails");
  const [added, setAdded] = useState<string[]>(() => Array.from({ length: extra }, (_, i) => `Agent ${i + 1}`));
  const agent = AGENTS.find((a) => a.id === selected);
  const page = PAGES.find((p) => p.id === selected);
  return (
    <div className="fixed inset-0">
      <AppShell
        pageTitle={agent?.label ?? page?.label ?? selected}
        pageIcon={agent ? <Sidebar.Mark {...agent} /> : page?.icon}
        {...(page ? { pageHue: page.hue } : {})}
        {...(agent && settings ? { pageSettings: { onPress: openSettings } } : {})}
        sidebar={
          <Sidebar
            selectedId={selected}
            onSelectionChange={setSelected}
            search={{ onPress: openSearch }}
            account={<Sidebar.Account name="Camille" onSettings={() => {}} />}
          >
            {PAGES.map((p) => (
              <Sidebar.Item key={p.id} {...p} actions={[{ icon: <MoreHorizontal />, label: `Actions : ${p.label}`, menu: <DropdownMenu.Item label="Renommer" /> }]} />
            ))}
            <Sidebar.Section
              id="agents"
              title="Agents"
              placement="bottom"
              actions={[{ icon: <Plus />, label: "Nouvel agent", onPress: () => setAdded((a) => [...a, `Agent ${a.length + 1}`]) }]}
            >
              {AGENTS.map((a) => (
                <Sidebar.Item key={a.id} tile="hue" {...a} />
              ))}
              {added.map((name) => (
                <Sidebar.Item key={name} tile="hue" id={name} label={name} icon={<Home />} hue="green" />
              ))}
            </Sidebar.Section>
          </Sidebar>
        }
      >
        <div className="p-6 text-fg-2">Le gabarit de la page se place ici.</div>
      </AppShell>
    </div>
  );
}

const Tinted = (props: AppProps) => (
  <SocleProvider color="tinted" storageKey="storybook:bande">
    <App {...props} />
  </SocleProvider>
);

const band = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-socle-zone="side"]')!;
const glides = (root: HTMLElement) => root.querySelector("[data-sidebar-glide]")!.getAnimations();
const collapse = async (root: HTMLElement) => {
  await userEvent.click(within(root).getByRole("button", { name: "Replier la sidebar" }));
  await waitFor(() => expect(band(root).getBoundingClientRect().width).toBe(52));
};
const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.left + r.width / 2;
};

/** Ouverte : recherche à côté du bouton de repli, pages sans titre, agents calés en bas (D-760, D-763). */
export const Ouverte: Story = {
  render: () => <Tinted />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(band(canvasElement).getBoundingClientRect().width).toBe(244);
    await expect(c.getByRole("banner").getBoundingClientRect().height).toBe(44);
    // La recherche est dans la barre, au-dessus de la bande.
    const search = c.getByRole("button", { name: "Rechercher" });
    await expect(c.getByRole("banner")).toContainElement(search);
    await expect(search.getBoundingClientRect().right).toBeLessThan(244);
    await userEvent.click(search);
    await expect(openSearch).toHaveBeenCalled();
    // Les agents touchent le pied ; « + » est visible sans survol.
    await expect(c.getByRole("button", { name: "Nouvel agent" })).toBeVisible();
    const last = c.getByRole("row", { name: /^Tickets/ }).getBoundingClientRect();
    await expect(band(canvasElement).getBoundingClientRect().bottom - last.bottom).toBeLessThan(70);
    // Le nom de l'objet n'est écrit qu'une fois hors de la bande : dans la barre.
    await expect(within(c.getByRole("banner")).getByRole("heading", { name: "Mails" })).toBeVisible();
  },
};

export const OuverteSombre: Story = { ...Ouverte, globals: { theme: "dark" }, play: async () => undefined };

/** Repliée : une colonne de 52 px. Pages, agents, recherche et « + » restent là, avec leur info-bulle (D-761). */
export const Repliee: Story = {
  render: () => <Tinted />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const icon = () => c.getByRole("row", { name: /^Devis/ }).querySelector("svg")!;
    const before = middle(icon());
    await collapse(canvasElement);
    // Les icônes ne se déplacent pas ; celle de la recherche et le bouton de repli sont sur la même colonne.
    await expect(Math.abs(middle(icon()) - before)).toBeLessThanOrEqual(0.5);
    for (const name of ["Rechercher", "Déplier la sidebar", "Nouvel agent", "Réglages"])
      await expect(Math.abs(middle(c.getByRole("button", { name })) - before)).toBeLessThanOrEqual(1);
    for (const name of [/^Devis/, /^Photos/, /^Majordome/, /^Tickets/]) await expect(c.getByRole("row", { name })).toBeVisible();
    // Info-bulle à droite de la ligne.
    const row = c.getByRole("row", { name: /^Clients/ });
    await userEvent.hover(row);
    const tip = await waitFor(() => within(document.body).getByRole("tooltip"), { timeout: 2000 });
    await expect(tip).toHaveTextContent("Clients");
    await expect(tip.getBoundingClientRect().left).toBeGreaterThanOrEqual(row.getBoundingClientRect().right);
    await userEvent.click(row);
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Clients");
    await userEvent.unhover(row);
    await userEvent.click(c.getByRole("button", { name: "Rechercher" }));
    await expect(openSearch).toHaveBeenCalled();
    // Un agent ajouté est visible tout de suite.
    await userEvent.click(c.getByRole("button", { name: "Nouvel agent" }));
    await expect(await c.findByRole("row", { name: /^Agent 1/ })).toBeInTheDocument();
  },
};

export const ReplieeSombre: Story = { render: () => <Tinted />, globals: { theme: "dark" }, play: async ({ canvasElement }) => collapse(canvasElement) };

/** Repliée, tout reste au clavier : flèches, Entrée, et le menu de la ligne à Maj+F10 ou au clic droit (D-761). */
export const ReplieeAuClavier: Story = {
  render: () => <Tinted />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await collapse(canvasElement);
    await userEvent.click(c.getByRole("row", { name: /^Devis/ }));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(c.getByRole("row", { name: /^Ventes/ })).toHaveFocus());
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Devis");
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Ventes");
    await userEvent.pointer({ keys: "[MouseRight]", target: c.getByRole("row", { name: /^Clients/ }) });
    await waitFor(() => expect(within(document.body).getByRole("menuitem", { name: "Renommer" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

/** Le fond choisi glisse d'une ligne à l'autre en 240 ms, d'une liste à l'autre aussi, puis la ligne reprend le sien (D-762). */
export const SelectionQuiGlisse: Story = {
  render: () => <Tinted />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation", { name: "Navigation principale" });
    await expect(glides(canvasElement)).toHaveLength(0);
    // D'un agent (en bas) à une page (en haut) : deux arbres différents.
    await userEvent.click(c.getByRole("row", { name: /^Devis/ }));
    await waitFor(() => expect(glides(canvasElement)).toHaveLength(1), { interval: 5 });
    await expect(glides(canvasElement)[0]!.effect!.getTiming().duration).toBe(240);
    await expect(getComputedStyle(c.getByRole("row", { name: /^Devis/ })).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await waitFor(() => expect(glides(canvasElement)).toHaveLength(0));
    await expect(nav.style.getPropertyValue("--nav-selected")).toBe("");
    await waitFor(() => expect(getComputedStyle(c.getByRole("row", { name: /^Devis/ })).backgroundColor).not.toBe("rgba(0, 0, 0, 0)"));
  },
};

/** Le système demande moins d'animations : la sélection change sans glisser (D-762). */
export const MouvementReduit: Story = {
  render: () => <Tinted />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const real = window.matchMedia;
    window.matchMedia = (query: string) => (query.includes("prefers-reduced-motion") ? ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList) : real.call(window, query));
    try {
      await userEvent.click(c.getByRole("row", { name: /^Devis/ }));
      await expect(c.getByRole("row", { name: /^Devis/ })).toHaveAttribute("aria-current", "page");
      await new Promise((done) => setTimeout(done, 30));
      await expect(glides(canvasElement)).toHaveLength(0);
    } finally {
      window.matchMedia = real;
    }
  },
};

/** Beaucoup d'agents : la liste prend la moitié de la bande au plus et défile ; son titre et « + » restent en place (D-763). */
export const BeaucoupDAgents: Story = {
  render: () => <Tinted extra={30} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation", { name: "Navigation principale" });
    const tree = c.getByRole("treegrid", { name: "Agents" });
    await expect(tree.scrollHeight).toBeGreaterThan(tree.clientHeight);
    await expect(tree.getBoundingClientRect().height).toBeLessThanOrEqual(nav.getBoundingClientRect().height * 0.52);
    const plus = c.getByRole("button", { name: "Nouvel agent" });
    const top = plus.getBoundingClientRect().top;
    tree.scrollTop = 300;
    await waitFor(() => expect(tree.scrollTop).toBe(300));
    await expect(Math.abs(plus.getBoundingClientRect().top - top)).toBeLessThanOrEqual(1);
    await expect(c.getByRole("row", { name: /^Photos/ })).toBeVisible();
  },
};

/** Bouton de réglage contre le nom de l'objet (D-765) ; une page sans réglage n'en a pas. */
export const ReglagesDeLObjet: Story = {
  render: () => <Tinted />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const button = c.getByRole("button", { name: "Réglages : Mails" });
    const title = c.getByRole("heading", { level: 1 });
    await expect(button.getBoundingClientRect().left - title.getBoundingClientRect().right).toBeLessThanOrEqual(9);
    await userEvent.click(button);
    await expect(openSettings).toHaveBeenCalled();
    await userEvent.click(c.getByRole("row", { name: /^Devis/ }));
    await waitFor(() => expect(c.queryByRole("button", { name: /^Réglages :/ })).toBeNull());
  },
};

function PageRegle() {
  const [open, setOpen] = useState(false);
  return <AppShell.PageBar title="Mails" settings={{ onPress: () => setOpen((o) => !o), label: "Régler Mails", isOpen: open }} />;
}

/** La page donne ses réglages elle-même, par `AppShell.PageBar settings` ; `isOpen` marque le bouton (D-765). */
export const ReglagesParLaPage: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell sidebar={<Sidebar selectedId="a" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille" onSettings={() => {}} />}><Sidebar.Item id="a" icon={<Mail />} label="Mails" /></Sidebar>}>
        <PageRegle />
      </AppShell>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const button = await within(canvasElement).findByRole("button", { name: "Régler Mails" });
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "true"));
  },
};

/** macOS, bande repliée : le bouton de repli reste après les boutons de fenêtre ; la bande commence sous la barre (D-761). */
export const ReplieeSurMac: Story = {
  render: () => (
    <SocleProvider platform="macos" color="tinted" storageKey="storybook:bande-mac">
      <App />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    await collapse(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Déplier la sidebar" }).getBoundingClientRect().left).toBeGreaterThanOrEqual(78);
    await expect(middle(c.getByRole("button", { name: "Rechercher" }))).toBeLessThan(52);
  },
};

/** Sous-pages, sessions et sections, bande repliée : les éléments sans icône montrent leur première lettre (D-761). */
export const ReplieeAvecTout: Story = {
  render: () => (
    <div className="fixed inset-0">
      <AppShell
        pageTitle="Clients"
        sidebar={
          <Sidebar
            selectedId="actifs"
            onSelectionChange={() => {}}
            footer={<Sidebar.Item id="aide" icon={<Book />} label="Aide" />}
            workspace={<Sidebar.Workspace workspaces={[{ id: "p", name: "Perso" }, { id: "t", name: "Travail" }]} currentId="p" onChange={() => {}} />}
            account={<Sidebar.Account name="Camille" onSettings={() => {}} menu={<DropdownMenu.Item label="Se déconnecter" />} />}
          >
            <Sidebar.Item id="clients" icon={<Users />} label="Clients">
              <Sidebar.Item id="actifs" label="Actifs" />
              <Sidebar.Item id="anciens" label="Anciens" indicator="locked" />
            </Sidebar.Item>
            <Sidebar.Section id="sessions" title="Sessions" limit={3}>
              <Sidebar.TreeItem id="s1" title="Analyse des logs" subtitle="Claude Code" unread />
              <Sidebar.TreeItem id="s2" title="Migration base" subtitle="Codex" status="warning" actions={<DropdownMenu.Item label="Archiver" />} />
              <Sidebar.TreeItem compact state="running" id="s3" title="Export CSV" />
              <Sidebar.TreeItem id="s4" title="Revue" />
            </Sidebar.Section>
          </Sidebar>
        }
      >
        <div className="p-6 text-fg-2">Le gabarit de la page se place ici.</div>
      </AppShell>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await collapse(canvasElement);
    await expect(c.getByRole("row", { name: /^Actifs/ })).toHaveTextContent("A");
    await expect(c.getByRole("img", { name: "Non lu" })).toBeVisible();
    await userEvent.click(c.getByRole("row", { name: "Afficher plus (1)" }));
    await expect(await c.findByRole("row", { name: /^Revue/ })).toBeVisible();
    // Espace et compte : leurs menus s'ouvrent depuis l'icône.
    await userEvent.click(c.getByRole("button", { name: /Perso/ }));
    await waitFor(() => expect(within(document.body).getByRole("menuitemradio", { name: "Travail" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};
