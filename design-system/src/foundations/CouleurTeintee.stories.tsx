import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, waitFor, within } from "storybook/test";
import { contrast } from "../lib/color";
import { HUES, hueOf, type Hue } from "../lib/hue";
import { SocleProvider, type ColorMode } from "../provider/SocleProvider";
import { AppShell } from "../patterns/AppShell/AppShell";
import { Sidebar } from "../patterns/Sidebar/Sidebar";
import { Avatar } from "../components/Avatar/Avatar";
import { Badge, type StatusTone } from "../components/Badge/Badge";
import { Button } from "../components/Button/Button";
import { Card } from "../components/Card/Card";
import { ChatComposer } from "../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../components/ChatTranscript/ChatMessage";
import { WorkStatus } from "../components/AgentActivity/WorkStatus";
import { Table } from "../components/Table/Table";
import { Doc } from "../../.storybook/story-icons";

/** Couleur « teintée » (D-464 à D-469), à côté du rendu neutre. */
const meta: Meta = { title: "Fondations/Couleur teintée", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

const ROWS: { id: string; name: string; tone: StatusTone; state: string }[] = [
  { id: "1", name: "Atelier Nord", tone: "success", state: "Actif" },
  { id: "2", name: "Maison Verte", tone: "info", state: "Nouveau" },
  { id: "3", name: "Studio Clair", tone: "warning", state: "À relancer" },
  { id: "4", name: "Presse Locale", tone: "danger", state: "En retard" },
  { id: "5", name: "Café Central", tone: "pending", state: "À valider" },
  { id: "6", name: "Librairie du Pont", tone: "neutral", state: "Archivé" },
];
const SECTIONS: [string, string, Hue][] = [
  ["activity", "Activité", "blue"],
  ["clients", "Clients", "teal"],
  ["requests", "Demandes", "orange"],
  ["docs", "Documents", "violet"],
  ["sales", "Ventes", "green"],
  ["steel", "Archives", "steel"],
  ["pink", "Équipe", "pink"],
  ["red", "Alertes", "red"],
];

function Screen({ chat = false }: { chat?: boolean }) {
  const [page, setPage] = useState("clients");
  const current = SECTIONS.find((s) => s[0] === page) ?? SECTIONS[0]!;
  return (
    <div className="fixed inset-0">
      <AppShell
        pageTitle={current[1]}
        pageIcon={<Doc />}
        pageHue={current[2]}
        history={false}
        sidebar={
          <Sidebar selectedId={page} onSelectionChange={setPage} account={<Sidebar.Account name="Camille Roy" onSettings={() => {}} />}>
            {SECTIONS.map(([id, label, hue]) => (
              <Sidebar.Item key={id} id={id} label={label} icon={<Doc />} hue={hue} {...(id === "requests" ? { count: 3 } : {})} />
            ))}
          </Sidebar>
        }
      >
        <div className="flex flex-col gap-4 p-4">
          {chat ? (
            <>
              <ChatMessage role="user">Ajoute un filtre par client.</ChatMessage>
              <WorkStatus phase="thinking" startedAt={Date.now() - 9000} />
              <ChatComposer label="Message" defaultValue="Garde aussi le tri" onSubmit={() => {}} />
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Button variant="primary">Nouveau client</Button>
                <Button>Importer</Button>
                {ROWS.map((r) => (
                  <Avatar key={r.id} name={r.name} size="sm" />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {SECTIONS.slice(1, 4).map(([id, label, hue]) => (
                  <Card key={id} title={label} icon={<Doc />} hue={hue}>
                    <Badge tone="success">À jour</Badge>
                  </Card>
                ))}
              </div>
              <Table
                label="Clients"
                rows={ROWS}
                selectionMode="multiple"
                selectedKeys={["2"]}
                onSelectionChange={() => {}}
                columns={[
                  { id: "name", label: "Client" },
                  { id: "state", label: "Statut" },
                ]}
                renderCell={(r, c) => (c === "state" ? <Badge tone={r.tone}>{r.state}</Badge> : r.name)}
              />
            </>
          )}
        </div>
      </AppShell>
    </div>
  );
}

const App = ({ color, children, accent = "#2563c4" }: { color: ColorMode; children: ReactNode; accent?: string }) => (
  <SocleProvider color={color} accent={accent} storageKey="couleur-demo" density="desktop">
    {children}
  </SocleProvider>
);

/* Le navigateur rend `color-mix` en oklab : on lit la couleur peinte. */
const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
function rgb(color: string): [number, number, number] {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}
const css = (el: Element) => getComputedStyle(el);
const root = () => document.documentElement;

export const Neutre: Story = {
  render: () => (
    <App color="neutral">
      <Screen />
    </App>
  ),
  play: async ({ canvasElement }) => {
    await expect(root().dataset.socleColor).toBeUndefined();
    // Sans `tinted`, la teinte ne se voit pas : l'icône garde la couleur de sa ligne.
    const icon = canvasElement.querySelector(".socle-hue")!;
    await expect(css(icon).color).toBe(css(icon.parentElement!).color);
  },
};

export const Teintee: Story = {
  render: () => (
    <App color="tinted">
      <Screen />
    </App>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(root().dataset.socleColor).toBe("tinted"));
    // Le thème peut être forcé par la barre d'outils : on vérifie les deux modes.
    const before = root().dataset.theme;
    const button = within(canvasElement).getByRole("button", { name: "Nouveau client" });
    for (const mode of ["light", "dark"]) {
      root().dataset.theme = mode;
      const surface = rgb(css(root()).getPropertyValue("--surface").trim() ? css(canvasElement.querySelector("main")!.closest(".bg-surface")!).backgroundColor : "#fff");
      const check = async (what: string, fg: string, bg: string | [number, number, number], min: number) =>
        expect(contrast(rgb(fg), typeof bg === "string" ? rgb(bg) : bg), `${mode} : ${what}`).toBeGreaterThanOrEqual(min);
      await waitFor(async () => {
        await check("bouton principal", css(button).color, css(button).backgroundColor, 4.5);
      });
      // Statut sans fond en teinté aussi (D-649) : le libellé se lit sur la surface.
      for (const b of canvasElement.querySelectorAll<HTMLElement>(".socle-badge")) {
        expect(css(b).backgroundColor, `${mode} : statut ${b.dataset.tone} sans fond`).toBe("rgba(0, 0, 0, 0)");
        expect(css(b).borderRadius, `${mode} : statut ${b.dataset.tone} sans pastille`).toBe("0px");
        await check(`statut ${b.dataset.tone}`, css(b).color, surface, 4.5);
      }
      for (const a of canvasElement.querySelectorAll(".socle-avatar")) await check("avatar", css(a).color, css(a).backgroundColor, 4.5);
      const nav = canvasElement.querySelector("nav")!;
      for (const i of nav.querySelectorAll(".socle-hue")) {
        const row = i.closest("[role=row]")!;
        await check("icône de section", css(i).color, row.hasAttribute("data-selected") ? css(row).backgroundColor : css(nav).backgroundColor, 3);
      }
    }
    if (before) root().dataset.theme = before;
    else delete root().dataset.theme;
  },
};

export const Conversation: Story = {
  render: () => (
    <App color="tinted">
      <Screen chat />
    </App>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(root().dataset.socleColor).toBe("tinted"));
    const send = canvasElement.querySelector(".socle-send button")!;
    await waitFor(() => expect(contrast(rgb(css(send).color), rgb(css(send).backgroundColor))).toBeGreaterThanOrEqual(3));
  },
};

/** La même personne garde sa couleur ; chaque teinte existe. */
export const TeinteStable: Story = {
  render: () => (
    <App color="tinted">
      <div className="flex gap-2 bg-surface p-4">
        <Avatar name="Maison Verte" />
        <Avatar name=" maison verte " />
      </div>
    </App>
  ),
  play: async ({ canvasElement }) => {
    const [a, b] = [...canvasElement.querySelectorAll(".socle-avatar")];
    await expect(css(a!).backgroundColor).toBe(css(b!).backgroundColor);
    await expect(HUES).toContain(hueOf(""));
    for (const h of HUES) await expect(css(root()).getPropertyValue(`--hue-${h}`)).not.toBe("");
  },
};
