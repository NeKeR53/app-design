/*
 * Zones d'une page (D-598). Spec : Workspace.spec.md.
 * La conversation au centre, l'aperçu et le détail à droite, des terminaux en bas : le cas d'Alexandre.
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ArtifactPreview } from "../../components/ArtifactPreview/ArtifactPreview";
import { Button } from "../../components/Button/Button";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../../components/ChatTranscript/ChatMessage";
import { ChatTranscript } from "../../components/ChatTranscript/ChatTranscript";
import { IconButton } from "../../components/IconButton/IconButton";
import { Markdown } from "../../components/Markdown/Markdown";
import type { TabItem } from "../../components/Tabs/Tabs";
import { ExternalArrow, MoreHorizontal } from "../../icons";
import { ChatPage } from "../../templates/ChatPage/ChatPage";
import { Page } from "../../templates/Page/Page";
import { SearchInput } from "../../components/SearchInput/SearchInput";
import { FileThumbnail } from "../../components/FileThumbnail/FileThumbnail";
import { ActivityPanel } from "../ActivityPanel/ActivityPanel";
import { ProfilePanel } from "../ProfilePanel/ProfilePanel";
import { Drawer } from "../Drawer/Drawer";
import { RecipeShell, resetStoredState } from "../../../.storybook/recipe-shell";
import { Workspace, useWorkspace, type WorkspaceZoneProps } from "./Workspace";

const SLIDES = `<!doctype html><html lang="fr"><head><style>
  body{margin:0;font-family:system-ui,sans-serif}
  section{box-sizing:border-box;height:100vh;padding:64px 80px;display:flex;flex-direction:column;justify-content:flex-end;gap:12px;background:linear-gradient(135deg,#183a7a,#2f55d4);color:#fff}
  h1{font-size:56px;margin:0;letter-spacing:-.02em} p{font-size:24px;margin:0;opacity:.8}
</style></head><body>
<section><p>Revue trimestrielle</p><h1>Le chiffre d'affaires a crû de 18 % au T4</h1></section>
<section><p>Revue trimestrielle</p><h1>Trois lancements, un retard</h1></section>
<section><p>Revue trimestrielle</p><h1>Pour 2027 : deux chantiers à la fois</h1></section>
</body></html>`;

const OUT: Record<string, string> = {
  zsh: "~/Workspace/Alfred $ git status\nSur la branche socle-1.86-zones\nrien à valider, la copie de travail est propre\n~/Workspace/Alfred $ ",
  dev: "  VITE v6.2.0  prêt en 412 ms\n\n  ➜  Local:   http://localhost:5173/\n  ➜  press h + enter to show help",
};

function Output({ text }: { text: string }) {
  return <pre className="m-0 h-full bg-surface-side px-3 py-2 font-mono text-sm whitespace-pre text-fg-2">{text}</pre>;
}

/** La conversation, au centre : un bouton de la réponse ouvre l'aperçu dans la zone droite. */
function Conversation() {
  const ws = useWorkspace();
  return (
    <ChatPage layout="container" composer={<ChatComposer label="Votre demande" placeholder="Écrire à Alfred…" onSubmit={() => undefined} />}>
      <ChatTranscript>
        <ChatMessage role="user">Peux-tu resserrer la diapo 1 et mettre le chiffre clé en titre ?</ChatMessage>
        <ChatMessage role="assistant">
          <Markdown>C'est fait : le titre porte maintenant la hausse de **18 %**.</Markdown>
          <div className="mt-2">
            <Button variant="secondary" size="sm" onPress={() => ws?.open("right")}>
              Ouvrir l'aperçu
            </Button>
          </div>
        </ChatMessage>
      </ChatTranscript>
    </ChatPage>
  );
}

interface DemoProps {
  right?: Partial<WorkspaceZoneProps>;
  bottom?: Partial<WorkspaceZoneProps> | false;
  centerHeader?: boolean;
}

function Demo({ right, bottom, centerHeader = true }: DemoProps) {
  const [rightTab, setRightTab] = useState("apercu");
  const [terms, setTerms] = useState<TabItem[]>([
    { id: "zsh", label: "zsh", closable: true },
    { id: "dev", label: "npm run dev", closable: true },
  ]);
  const [term, setTerm] = useState("zsh");
  const [count, setCount] = useState(1);
  return (
    <RecipeShell page="presentations" pageTitle="Revue du deck Q4">
      <Workspace id="story">
        <Workspace.Zone placement="center" label="Conversation" header={centerHeader} actions={<IconButton icon={<MoreHorizontal />} label="Plus" onPress={() => undefined} />}>
          <Conversation />
        </Workspace.Zone>
        <Workspace.Zone
          placement="right"
          label="Aperçu"
          tabs={[
            { id: "apercu", label: "Aperçu" },
            { id: "detail", label: "Détail" },
          ]}
          selectedTab={rightTab}
          onTabChange={setRightTab}
          defaultSize={420}
          actions={<IconButton icon={<ExternalArrow />} label="Ouvrir à part" onPress={() => undefined} />}
          {...right}
        >
          {rightTab === "apercu" ? (
            <ArtifactPreview title="Présentation : Revue du deck Q4" html={SLIDES} paging="sections" aspect="16:9" />
          ) : (
            <Drawer
              header={{ title: "deck-q4.html", subtitle: "Écrit par Alfred, aujourd'hui" }}
              sections={[
                { id: "fichier", title: "Fichier", fields: [{ label: "Taille", value: "48 Ko" }, { label: "Format", value: "16:9" }, { label: "Diapositives", value: "3" }] },
                { id: "source", title: "Source", fields: [{ label: "Conversation", value: "Revue du deck Q4" }, { label: "Modèle", value: "Opus" }] },
              ]}
            />
          )}
        </Workspace.Zone>
        {bottom !== false && (
          <Workspace.Zone
            placement="bottom"
            label="Terminal"
            tabs={terms}
            selectedTab={term}
            onTabChange={setTerm}
            onTabClose={(id) => {
              const rest = terms.filter((t) => t.id !== id);
              setTerms(rest);
              if (id === term && rest[0]) setTerm(rest[0].id);
            }}
            defaultOpen
            onTabAdd={() => {
              const id = `zsh-${count + 1}`;
              setCount(count + 1);
              setTerms([...terms, { id, label: `zsh ${count + 1}`, closable: true }]);
              setTerm(id);
            }}
            {...bottom}
          >
            <Output text={OUT[term] ?? "~/Workspace/Alfred $ "} />
          </Workspace.Zone>
        )}
      </Workspace>
    </RecipeShell>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Patterns/Workspace",
  component: Demo,
  parameters: { layout: "fullscreen" },
  beforeEach: resetStoredState,
};
export default meta;
type Story = StoryObj<typeof Demo>;

const zone = (root: HTMLElement, p: string) => root.querySelector<HTMLElement>(`[data-workspace-zone=${p}]`);

/** Trois zones, style plat à filets : conversation au centre, aperçu à droite, terminaux en bas. */
export const Reference: Story = {
  play: async ({ canvasElement }) => {
    const right = zone(canvasElement, "right")!;
    const bottom = zone(canvasElement, "bottom")!;
    await expect(right.getBoundingClientRect().width).toBe(420);
    await expect(bottom.getBoundingClientRect().height).toBe(240);
    // Filets de 1 px entre les zones, pas de cadre arrondi.
    const seps = canvasElement.querySelectorAll<HTMLElement>("[data-workspace] [role=separator]");
    await expect(seps.length).toBe(2);
    for (const s of seps) await expect(Math.min(s.getBoundingClientRect().width, s.getBoundingClientRect().height)).toBe(1);
    await expect(getComputedStyle(right).borderTopLeftRadius).toBe("0px");
    // Même hauteur d'en-tête, avec ou sans onglets, et aucun filet dessous (D-781).
    for (const h of canvasElement.querySelectorAll<HTMLElement>("[data-zone-header]")) await expect(getComputedStyle(h).borderBottomWidth).toBe("0px");
    const heads = [...canvasElement.querySelectorAll<HTMLElement>("[data-zone-header]")].map((h) => Math.round(h.getBoundingClientRect().height));
    await expect(heads.length).toBe(3);
    await expect(new Set(heads).size).toBe(1);
    const center = zone(canvasElement, "center")!.querySelector<HTMLElement>("[data-zone-header]")!.getBoundingClientRect();
    await expect(Math.round(right.querySelector<HTMLElement>("[data-zone-header]")!.getBoundingClientRect().bottom)).toBe(Math.round(center.bottom));
  },
};

/** Les boutons carrés, tout à droite de la barre du haut, masquent et affichent les zones ; le choix est mémorisé. */
export const MasquerEtAfficher: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const toggleRight = c.getByRole("button", { name: "Afficher Aperçu" });
    const toggleBottom = c.getByRole("button", { name: "Afficher Terminal" });
    await expect(toggleRight).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggleRight);
    await waitFor(() => expect(zone(canvasElement, "right")).toBeNull());
    await expect(toggleRight).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggleBottom);
    await waitFor(() => expect(zone(canvasElement, "bottom")).toBeNull());
    await userEvent.click(toggleRight);
    await waitFor(() => expect(zone(canvasElement, "right")).not.toBeNull());
    // Bas puis droite, après les actions de la page.
    const bar = canvasElement.querySelector("header")!;
    const buttons: HTMLElement[] = [...bar.querySelectorAll("button")];
    await expect(buttons.indexOf(toggleBottom)).toBeLessThan(buttons.indexOf(toggleRight));
  },
};

/** Une zone qu'on ouvre entre par son bord, et la conversation glisse vers son nouveau centre (D-816). */
export const LaZoneEntreParSonBord: Story = {
  args: { bottom: { defaultOpen: false } },
  play: async ({ canvasElement }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = within(canvasElement);
    await expect(zone(canvasElement, "right")!.getAnimations()).toHaveLength(0);
    const toggle = c.getByRole("button", { name: "Afficher Aperçu" });
    toggle.click();
    await waitFor(() => expect(zone(canvasElement, "right")).toBeNull());
    const main = canvasElement.querySelector<HTMLElement>("[data-chat-page-main]");
    if (main) await waitFor(() => expect(main.getAnimations().length).toBeGreaterThan(0));
    toggle.click();
    await waitFor(() => expect(zone(canvasElement, "right")!.getAnimations().length).toBeGreaterThan(0));
    await waitFor(() => expect(zone(canvasElement, "right")!.getAnimations()).toHaveLength(0), { timeout: 2000 });
  },
};

/** Un élément d'une zone en ouvre une autre : « Ouvrir l'aperçu » dans la conversation affiche la zone droite. */
export const OuvrirDepuisUnAutrePanneau: Story = {
  args: { right: { defaultOpen: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(zone(canvasElement, "right")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir l'aperçu" }));
    await waitFor(() => expect(zone(canvasElement, "right")).not.toBeNull());
    await expect(c.getByRole("button", { name: "Afficher Aperçu" })).toHaveAttribute("aria-pressed", "true");
  },
};

/** Le filet se tire, ou se règle au clavier : flèche vers le centre pour agrandir, Début et Fin pour les bornes. */
export const Redimensionner: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const handle = c.getByRole("separator", { name: "Redimensionner Aperçu" });
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await waitFor(() => expect(zone(canvasElement, "right")!.getBoundingClientRect().width).toBe(452));
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(zone(canvasElement, "right")!.getBoundingClientRect().width).toBe(280));
    await expect(handle).toHaveAttribute("aria-valuenow", "280");
    const up = c.getByRole("separator", { name: "Redimensionner Terminal" });
    up.focus();
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(zone(canvasElement, "bottom")!.getBoundingClientRect().height).toBe(256));
  },
};

/** Zones fixes, non redimensionnables : pas de bouton d'affichage, un simple filet. */
export const ZonesFixes: Story = {
  args: { right: { display: "fixed", resizable: false }, bottom: { display: "fixed", resizable: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: "Afficher Aperçu" })).toBeNull();
    // Aucune poignée dans le Workspace (celle du menu de gauche, D-624, n'en fait pas partie).
    await expect(within(canvasElement.querySelector<HTMLElement>("[data-workspace]")!).queryByRole("separator")).toBeNull();
    await expect(zone(canvasElement, "right")).not.toBeNull();
  },
};

/** En-tête facultatif : sans lui, le contenu occupe toute la zone. */
export const SansEnTete: Story = {
  args: { right: { header: false }, centerHeader: false, bottom: false },
  play: async ({ canvasElement }) => {
    await expect(zone(canvasElement, "right")!.querySelector("[data-zone-header]")).toBeNull();
    await expect(zone(canvasElement, "center")!.querySelector("[data-zone-header]")).toBeNull();
    await expect(zone(canvasElement, "bottom")).toBeNull();
  },
};

function Quiet() {
  const [files, setFiles] = useState<TabItem[]>([]);
  const [tab, setTab] = useState("suivi");
  const tabs: TabItem[] = [{ id: "suivi", label: "Suivi" }, ...files];
  return (
    <RecipeShell page="presentations" pageTitle="Mails">
      <Workspace id="discret">
        <Workspace.Zone placement="center" label="Conversation">
          <div className="p-4">
            <Button
              onPress={() => {
                setFiles([{ id: "devis", label: "Devis Vega.pdf", closable: true }]);
                setTab("devis");
              }}
            >
              Ouvrir le devis
            </Button>
          </div>
        </Workspace.Zone>
        <Workspace.Zone placement="right" label="Suivi" tabs={tabs} selectedTab={tab} onTabChange={setTab} onTabClose={() => setFiles([])}>
          <p className="m-0 p-4">Contenu : {tab}</p>
        </Workspace.Zone>
        <Workspace.Zone placement="bottom" label="Journal">
          <p className="m-0 p-4">10:42 Trois réponses écrites</p>
        </Workspace.Zone>
      </Workspace>
    </RecipeShell>
  );
}

/**
 * Une zone ne montre un en-tête que s'il sert (D-781) : pas de nom répété, pas d'onglet seul. Un second onglet le fait
 * venir, le fermer le fait partir. La zone du bas est fermée au départ.
 */
export const EnTeteSeulementUtile: Story = {
  render: () => <Quiet />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(canvasElement.querySelector("[data-zone-header]")).toBeNull();
    await expect(zone(canvasElement, "bottom")).toBeNull();
    await expect(zone(canvasElement, "right")!.getBoundingClientRect().width).toBe(400);
    await userEvent.click(c.getByRole("button", { name: "Ouvrir le devis" }));
    const right = within(zone(canvasElement, "right")!);
    await waitFor(() => expect(right.getAllByRole("tab")).toHaveLength(2));
    await waitFor(() => expect(right.getByRole("tabpanel")).toHaveTextContent("Contenu : devis"));
    await userEvent.click(right.getByRole("button", { name: "Fermer la vue Devis Vega.pdf" }));
    await waitFor(() => expect(right.getByText("Contenu : suivi")).toBeInTheDocument());
    await expect(canvasElement.querySelector("[data-zone-header]")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Afficher Journal" }));
    await waitFor(() => expect(zone(canvasElement, "bottom")).not.toBeNull());
  },
};

/** Onglets d'une zone : on passe d'un terminal à l'autre, on en ajoute un, on le ferme. */
export const Onglets: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bottom = within(zone(canvasElement, "bottom")!);
    await userEvent.click(bottom.getByRole("tab", { name: /npm run dev/ }));
    await expect(bottom.getByText(/VITE v6.2.0/)).toBeVisible();
    await userEvent.click(bottom.getByRole("button", { name: "Nouvel onglet" }));
    await waitFor(() => expect(bottom.getByRole("tab", { name: /zsh 2/ })).toHaveAttribute("aria-selected", "true"));
    // Onglets de la zone droite : Détail montre le composant détail (Drawer).
    const right = within(zone(canvasElement, "right")!);
    await userEvent.click(right.getByRole("tab", { name: "Détail" }));
    await waitFor(() => expect(right.getByText("48 Ko")).toBeVisible());
    await expect(c.getByRole("button", { name: "Afficher Aperçu" })).toBeVisible();
  },
};

/** Fenêtre étroite (moins de 720 px de zones) : la zone droite passe au-dessus de la conversation ; × et Échap la ferment. */
export const Etroit: Story = {
  render: () => (
    <div style={{ width: 640, height: 520 }} className="border border-line">
      <Workspace id="etroit">
        <Workspace.Zone placement="center" label="Conversation" header={false}>
          <Conversation />
        </Workspace.Zone>
        <Workspace.Zone placement="right" label="Aperçu" title="Aperçu">
          <ArtifactPreview title="Présentation" html={SLIDES} paging="sections" aspect="16:9" />
        </Workspace.Zone>
      </Workspace>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const right = await waitFor(() => {
      const r = zone(canvasElement, "right")!;
      expect(getComputedStyle(r).position).toBe("absolute");
      return r;
    });
    await expect(right.getBoundingClientRect().width).toBeLessThanOrEqual(640 - 48);
    await userEvent.click(c.getByRole("button", { name: "Fermer Aperçu" }));
    await waitFor(() => expect(zone(canvasElement, "right")).toBeNull());
    await userEvent.click(c.getByRole("button", { name: "Ouvrir l'aperçu" }));
    await waitFor(() => expect(zone(canvasElement, "right")).not.toBeNull());
    within(zone(canvasElement, "right")!).getByRole("button", { name: "Fermer Aperçu" }).focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(zone(canvasElement, "right")).toBeNull());
  },
};

function DeuxPages() {
  const [page, setPage] = useState("suivi");
  return (
    <div style={{ width: 1000, height: 480 }} className="flex flex-col border border-line">
      <div className="flex gap-2 p-2">
        <Button variant="secondary" onPress={() => setPage("suivi")}>Suivi</Button>
        <Button variant="secondary" onPress={() => setPage("reglages")}>Réglages</Button>
      </div>
      <div className="min-h-0 flex-1">
        <Workspace id={`page:${page}`}>
          <Workspace.Zone placement="center" label="Contenu" header={false}>
            <p className="p-4">Page {page}</p>
          </Workspace.Zone>
          <Workspace.Zone placement="right" label="Panneau" header={false} defaultSize={400}>
            <p className="p-4">Panneau de {page}</p>
          </Workspace.Zone>
        </Workspace>
      </div>
    </div>
  );
}

/** Un seul Workspace qui change de page sans être remonté : chaque page garde sa propre largeur (D-611). */
export const TailleParPage: Story = {
  render: () => <DeuxPages />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const width = () => zone(canvasElement, "right")!.getBoundingClientRect().width;
    await waitFor(() => expect(width()).toBe(400));
    c.getByRole("separator", { name: "Redimensionner Panneau" }).focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await waitFor(() => expect(width()).toBe(432));
    await userEvent.click(c.getByRole("button", { name: "Réglages" }));
    await expect(c.getByText("Panneau de reglages")).toBeVisible();
    await waitFor(() => expect(width()).toBe(400));
    await userEvent.click(c.getByRole("button", { name: "Suivi" }));
    await waitFor(() => expect(width()).toBe(432));
  },
};

/** Une page au centre (toute la hauteur, bandeau gris) et un aperçu dans la zone droite. */
function PageEtApercu() {
  return (
    <RecipeShell page="presentations" pageTitle="Revue du deck Q4">
      <Workspace id="story-bandeau">
        <Workspace.Zone placement="center" label="Contenu" header={false}>
          <Page
            toolbarAppearance="band"
            toolbar={<SearchInput label="Rechercher" onChange={() => undefined} />}
            actions={[{ id: "nouveau", label: "Nouveau", primary: true, onPress: () => undefined }]}
          >
            <p className="m-0">Contenu de la page.</p>
          </Page>
        </Workspace.Zone>
        <Workspace.Zone
          placement="right"
          label="Aperçu"
          tabs={[{ id: "apercu", label: "Aperçu" }]}
          selectedTab="apercu"
          onTabChange={() => undefined}
          actions={<IconButton icon={<ExternalArrow />} label="Ouvrir à part" onPress={() => undefined} />}
        >
          <p className="m-0 p-3">Aperçu.</p>
        </Workspace.Zone>
      </Workspace>
    </RecipeShell>
  );
}

/**
 * Le bandeau gris d'une page au centre (recherche, boutons) et l'en-tête de la zone droite (onglets, actions) ont la
 * même hauteur, `--zone-bar-h` : leurs contenus s'alignent, en desktop comme en web (D-613). Le cas d'Alfred.
 */
export const AligneSurLeBandeau: Story = {
  render: () => <PageEtApercu />,
  play: async ({ canvasElement }) => {
    const ws = canvasElement.querySelector<HTMLElement>("[data-workspace]")!;
    const band = zone(canvasElement, "center")!.querySelector<HTMLElement>("[data-zone-band]")!;
    const head = zone(canvasElement, "right")!.querySelector<HTMLElement>("[data-zone-header]")!;
    for (const density of ["desktop", "web"]) {
      ws.setAttribute("data-density", density);
      const b = band.getBoundingClientRect();
      const h = head.getBoundingClientRect();
      // Un champ (--row-h : 28 ou 34 px), 4 px au-dessus et au-dessous, le filet : 37 ou 43 px, avec ou sans preflight.
      await expect(h.height).toBe(density === "desktop" ? 37 : 43);
      await expect(b.height).toBe(h.height);
      await expect(h.bottom).toBe(b.bottom);
    }
    ws.removeAttribute("data-density");
  },
};

/**
 * Le défilement de chaque zone est le repère de son contenu (D-630) et ne réserve pas la place de sa barre : une zone
 * qui ne défile pas ne perd aucune largeur, même avec des barres classiques (Windows) (D-642).
 */
export const DefilementDesZones: Story = {
  render: () => <PageEtApercu />,
  play: async ({ canvasElement }) => {
    const scrollers = [...canvasElement.querySelectorAll<HTMLElement>("[data-workspace-zone] > .socle-focus-scroll")];
    await expect(scrollers.length).toBeGreaterThan(1);
    for (const el of scrollers) {
      await expect(getComputedStyle(el).position).toBe("relative");
      await expect(getComputedStyle(el).scrollbarGutter).toBe("auto");
      await expect(el.clientWidth).toBe(el.getBoundingClientRect().width);
    }
  },
};

const FILES = [
  { id: "sorting", name: "Tri de la semaine.xlsx" },
  { id: "replies", name: "Réponses.docx" },
];

function SuiviDemo() {
  const [tab, setTab] = useState("activity");
  const [opened, setOpened] = useState<TabItem[]>([]);
  const [startedAt] = useState(() => Date.now() - 62_000);
  const show = (view: TabItem) => {
    setOpened((list) => (list.some((each) => each.id === view.id) ? list : [...list, { ...view, closable: true }]));
    setTab(view.id);
  };
  const files = FILES.map((file) => ({ ...file, isSelected: tab === file.id, onPress: () => show({ id: file.id, label: file.name }) }));
  return (
    <RecipeShell
      page="presentations"
      pageTitle="Mails"
      actions={<IconButton icon={<MoreHorizontal />} label="Régler Mails" isSelected={tab === "profile"} onChange={() => show({ id: "profile", label: "Réglages" })} />}
    >
      <Workspace id="suivi">
        <Workspace.Zone placement="center" label="Conversation">
          <ChatPage layout="container" composer={<ChatComposer label="Message" placeholder="Demander à Mails" onSubmit={() => undefined} />}>
            <ChatTranscript label="Conversation avec Mails">
              <ChatMessage role="user">Prépare les réponses de la semaine.</ChatMessage>
              <ChatMessage role="assistant">
                <div className="flex items-start gap-5">
                  <div className="min-w-0 flex-1">
                    <Markdown>J'ai lu 42 mails et je les ai triés. Trois demandent une réponse.</Markdown>
                  </div>
                  <FileThumbnail size="sm" name={FILES[0]!.name} isSelected={tab === "sorting"} onPress={() => show({ id: "sorting", label: FILES[0]!.name })} />
                </div>
              </ChatMessage>
            </ChatTranscript>
          </ChatPage>
        </Workspace.Zone>
        <Workspace.Zone
          placement="right"
          label="Suivi"
          tabs={[{ id: "activity", label: "Suivi" }, ...opened]}
          selectedTab={tab}
          onTabChange={setTab}
          onTabClose={(id) => setOpened((list) => list.filter((view) => view.id !== id))}
        >
          {tab === "activity" ? (
            <ActivityPanel
              tasks={[{ id: "1", title: "Ranger les pièces jointes", startedAt, onStop: () => undefined }]}
              upcoming={[
                { id: "a", title: "Relever les mails", at: new Date(startedAt + 86_400_000).setHours(8, 0, 0, 0), onRun: () => undefined },
                { id: "b", title: "Préparer demain", at: new Date(startedAt).setHours(23, 59, 0, 0), onRun: () => undefined },
              ]}
              files={files}
            />
          ) : tab === "profile" ? (
            <ProfilePanel name="Mails" icon={<ExternalArrow />} status="Au travail" color="#2a78d6" description="Lit, trie et prépare les réponses à vos mails." />
          ) : (
            <p className="m-0 p-5 text-md">{FILES.find((file) => file.id === tab)?.name}</p>
          )}
        </Workspace.Zone>
        <Workspace.Zone placement="bottom" label="Terminal">
          <Output text={OUT.zsh!} />
        </Workspace.Zone>
      </Workspace>
    </RecipeShell>
  );
}

/** À côté d'une conversation : le suivi d'office, un fichier ouvert dans un onglet, la fiche à la demande (D-781 à D-785). */
export const SuiviDUneConversation: Story = {
  render: () => <SuiviDemo />,
  play: async ({ canvasElement }) => {
    const right = zone(canvasElement, "right")!;
    const r = within(right);
    await expect(right.getBoundingClientRect().width).toBe(400);
    // Le bas est fermé ; le suivi, seul, n'a pas d'onglet.
    await expect(zone(canvasElement, "bottom")).toBeNull();
    await expect(r.queryByRole("tab")).not.toBeInTheDocument();
    await expect(r.getByText("Ranger les pièces jointes")).toBeVisible();
    // Un clic dans le fil ouvre le fichier à droite, dans un onglet.
    await userEvent.click(within(zone(canvasElement, "center")!).getByRole("button", { name: "Tri de la semaine.xlsx" }));
    await waitFor(() => expect(r.getAllByRole("tab")).toHaveLength(2));
    await expect(r.getByRole("tab", { selected: true })).toHaveTextContent("Tri de la semaine.xlsx");
    // La fiche s'ouvre à la demande.
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Régler Mails" }));
    await waitFor(() => expect(r.getByRole("region", { name: "Mails" })).toBeInTheDocument());
    // Tout fermé, le suivi revient, sans onglet.
    r.getByRole("tab", { selected: true }).focus();
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(r.getAllByRole("tab")).toHaveLength(2));
    r.getByRole("tab", { selected: true }).focus();
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(r.queryByRole("tab")).not.toBeInTheDocument());
    await waitFor(() => expect(r.getByText("Ranger les pièces jointes")).toBeVisible());
  },
};
