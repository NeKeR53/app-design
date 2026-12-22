import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { AttachmentChip } from "../AttachmentChip/AttachmentChip";
import { ChatTranscript } from "../ChatTranscript/ChatTranscript";
import { DiffStat } from "../DiffView/DiffView";
import { ActivityGroup, AgentActivity, type ActivityItem } from "./AgentActivity";
import { ActivityVisual } from "./ActivityVisual";
import { AgentMessage } from "./AgentMessage";
import { AgentReport, AgentReportBatch } from "./AgentReport";

const meta: Meta<typeof AgentActivity> = {
  title: "Composants/AgentActivity",
  component: AgentActivity,
  subcomponents: { ActivityGroup },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-[760px] bg-surface p-4">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof AgentActivity>;

const DONE: ActivityItem[] = [
  { id: "1", kind: "read", verb: "Lit", object: "dates.ts" },
  { id: "2", kind: "search", verb: "Cherche", object: "formatDate" },
  { id: "3", kind: "edit", verb: "Modifie", object: "dates.ts" },
  { id: "4", kind: "think", verb: "Réfléchit" },
  { id: "5", kind: "command", verb: "Lance", object: "npm test", detail: "PASS src/dates.test.ts\nTests: 12 passed", durationMs: 4200 },
];

/** Une action seule : son icône, le verbe et l'objet, sa durée ; « Échec » en rouge ; « En cours » lu, pas écrit. */
export const Lignes: Story = {
  render: () => (
    <>
      <AgentActivity kind="command" verb="Lance" object="npm run build" durationMs={12000} />
      <AgentActivity kind="edit" verb="Modifie" object="app.tsx" />
      <AgentActivity kind="search" verb="Cherche" object="useMessages" />
      <AgentActivity kind="web" verb="Consulte" object="react.dev" />
      <AgentActivity kind="image" verb="Regarde" object="capture.png" />
      <AgentActivity kind="move" verb="Range" object="3 fichiers" />
      <AgentActivity kind="command" verb="Lance" object="npm test" status="running" />
      <AgentActivity kind="command" verb="Lance" object="npm run lint" status="error" />
      <AgentActivity kind="command" verb="Lance" object="npm run dev" status="stopped" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Échec")).toHaveClass("text-danger");
    await expect(c.getByText("Arrêté")).toHaveClass("text-fg-3");
    const running = canvasElement.querySelector('[data-activity="running"]') as HTMLElement;
    await expect(within(running).getByText("En cours")).toHaveClass("sr-only");
    await expect(c.getByText("12 s")).toBeVisible();
    // Rien à montrer : la ligne n'est pas un bouton.
    await expect(c.queryByRole("button")).toBeNull();
    for (const row of canvasElement.querySelectorAll("[data-activity]")) await expect(row.getBoundingClientRect().height).toBe(26);
  },
};

const running = (count: number): ActivityItem[] =>
  Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    kind: (["read", "search", "command", "edit"] as const)[i % 4] as "read",
    verb: ["Lit", "Cherche", "Lance", "Modifie"][i % 4] as string,
    object: `fichier-${i + 1}.ts`,
    status: i === count - 1 ? "running" : "done",
  }));

/** En cours : une seule ligne de 28 px, neuf carrés, l'action et le temps ; la même hauteur pour 3 ou 70 actions (D-741). */
export const EnCours: Story = {
  render: () => (
    <>
      <ActivityGroup items={running(3)} startedAt={Date.now() - 8000} />
      <ActivityGroup items={running(70)} startedAt={Date.now() - 95000} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [few, many] = c.getAllByRole("button") as [HTMLElement, HTMLElement];
    await expect(few.getBoundingClientRect().height).toBe(28);
    await expect(many.getBoundingClientRect().height).toBe(28);
    await expect(many).toHaveAccessibleName("70 outils · 1 en cours");
    await expect(many).toHaveTextContent("Cherche fichier-70.ts");
    await expect(many.querySelector("[data-work-squares]")).toHaveAttribute("data-move", "sweep");
    await expect(c.queryByRole("list")).toBeNull();
  },
};

/** L'action affichée change au plus toutes les 600 ms : des actions très courtes ne font pas clignoter la ligne. */
export const SansClignoter: Story = {
  render: () => {
    const [count, setCount] = useState(1);
    return (
      <>
        <button type="button" onClick={() => setCount((n) => n + 1)}>
          Action suivante
        </button>
        <ActivityGroup items={running(count)} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const next = c.getByRole("button", { name: "Action suivante" });
    const line = canvasElement.querySelector("[data-activity-group] button") as HTMLElement;
    next.click();
    next.click();
    next.click();
    // Le nom compte tout de suite ; l'action montrée attend.
    await waitFor(() => expect(line).toHaveAccessibleName("4 outils · 1 en cours"));
    await expect(line).toHaveTextContent("fichier-1.ts");
    await waitFor(() => expect(line).toHaveTextContent("Modifie fichier-4.ts"), { timeout: 1500 });
  },
};

/** Fini : une icône par sorte, dans l'ordre du premier appel, un nombre à partir de deux, puis la durée. */
export const Fini: Story = {
  render: () => <ActivityGroup items={[...DONE, { id: "6", kind: "read", verb: "Lit", object: "form.ts" }]} durationMs={42000} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: "6 outils exécutés · 42 s" });
    await expect(line).toHaveAttribute("aria-expanded", "false");
    const kinds = [...line.querySelectorAll("[data-work-kind]")];
    await expect(kinds.map((k) => k.getAttribute("data-work-kind"))).toEqual(["read", "search", "edit", "think", "command"]);
    await expect(kinds.map((k) => k.textContent)).toEqual(["2", "", "", "", ""]);
    await expect(line).toHaveTextContent("42 s");
    await expect(line.querySelector("[data-work-squares]")).toBeNull();
    line.focus();
    await userEvent.keyboard("{Enter}");
    await expect(within(c.getByRole("list")).getAllByRole("listitem")).toHaveLength(6);
    await userEvent.keyboard(" ");
    await expect(c.queryByRole("list")).toBeNull();
  },
};

/** Fermée, elle reste fermée quand le travail finit ; ouverte, elle reste ouverte. */
export const FinDuTravail: Story = {
  render: () => {
    const [live, setLive] = useState(true);
    const items = DONE.map((item, n) => (n === 4 && live ? { ...item, status: "running" as const } : item));
    return (
      <>
        <button type="button" onClick={() => setLive(false)}>
          Terminer
        </button>
        <ActivityGroup items={items} durationMs={9000} />
        <ActivityGroup items={items} durationMs={9000} defaultExpanded />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [closed, opened] = c.getAllByRole("button", { name: "5 outils · 1 en cours" }) as [HTMLElement, HTMLElement];
    await userEvent.click(c.getByRole("button", { name: "Terminer" }));
    await expect(closed).toHaveAccessibleName("5 outils exécutés · 9 s");
    await expect(closed).toHaveAttribute("aria-expanded", "false");
    await expect(opened).toHaveAttribute("aria-expanded", "true");
  },
};

/** Un échec se compte en rouge sur la ligne ; un travail arrêté aussi se lit dans le nom. */
export const Echecs: Story = {
  render: () => (
    <>
      <ActivityGroup items={[...DONE, { id: "6", kind: "command", verb: "Lance", object: "npm run lint", status: "error" }]} durationMs={42000} />
      <ActivityGroup items={[...DONE.slice(0, 4), { id: "5", kind: "command", verb: "Lance", object: "npm run dev", status: "stopped" }]} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("1 échec")).toHaveClass("text-danger");
    await expect(c.getByRole("button", { name: "6 outils exécutés · 1 en échec · 42 s" })).toBeVisible();
    await expect(c.getByRole("button", { name: "5 outils exécutés · 1 arrêté" })).toBeVisible();
  },
};

/** Le visuel s'ouvre sous son action, dans la conversation, un seul à la fois (D-743). */
export const VisuelsSurPlace: Story = {
  render: () => (
    <ActivityGroup
      defaultExpanded
      durationMs={61000}
      items={[
        {
          id: "1",
          kind: "search",
          verb: "Cherche",
          object: "formatDate",
          visual: (
            <ActivityVisual
              type="results"
              mark="formatDate"
              items={[
                { title: "dates.ts", text: "export function formatDate(d: Date) {" },
                { title: "form.tsx", text: "<time>{formatDate(order.end)}</time>" },
              ]}
            />
          ),
        },
        { id: "2", kind: "read", verb: "Lit", object: "dates.ts", visual: <ActivityVisual type="lines" from={12} text={"export function formatDate(d: Date) {\n  return d.toISOString();\n}"} /> },
        {
          id: "3",
          kind: "edit",
          verb: "Modifie",
          object: "dates.ts",
          visual: (
            <ActivityVisual
              type="changes"
              lines={[
                { kind: "same", text: "export function formatDate(d: Date) {" },
                { kind: "remove", text: "  return d.toISOString();" },
                { kind: "add", text: "  return d.toLocaleDateString();" },
              ]}
            />
          ),
        },
        { id: "4", kind: "command", verb: "Lance", object: "npm test", durationMs: 8000, visual: <ActivityVisual type="checks" passed={64} failed={2} message="dates.test.ts : fuseau attendu Europe/Paris" /> },
        {
          id: "5",
          kind: "web",
          verb: "Consulte",
          object: "2 pages",
          visual: (
            <ActivityVisual
              type="pages"
              items={[
                { title: "Date.prototype.toLocaleDateString", text: "Renvoie une chaîne selon la langue de l'utilisateur." },
                { title: "Intl.DateTimeFormat", text: "Mise en forme des dates." },
              ]}
            />
          ),
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const search = c.getByRole("button", { name: /^Cherche formatDate/ });
    await userEvent.click(search);
    await expect(c.getAllByText("formatDate", { selector: "mark" })).toHaveLength(2);
    // Un seul détail à la fois.
    const read = c.getByRole("button", { name: /^Lit dates.ts/ });
    await userEvent.click(read);
    await expect(search).toHaveAttribute("aria-expanded", "false");
    const detail = c.getByRole("region", { name: "Détail de Lit dates.ts" });
    await expect(canvasElement.querySelectorAll("[data-activity-detail]")).toHaveLength(1);
    await expect(detail.getBoundingClientRect().top).toBeGreaterThanOrEqual(read.getBoundingClientRect().bottom);
    await userEvent.click(c.getByRole("button", { name: /^Modifie dates.ts/ }));
    await expect(canvasElement.querySelectorAll('[data-change="add"]')).toHaveLength(1);
    await userEvent.click(c.getByRole("button", { name: /^Lance npm test/ }));
    await expect(c.getByRole("img", { name: "64 essais réussis, 2 en échec" }).children).toHaveLength(66);
    // Fixe : aucune animation dans le détail.
    const shown = canvasElement.querySelector("[data-activity-detail]") as HTMLElement;
    await expect(shown.getAnimations({ subtree: true })).toHaveLength(0);
    await userEvent.click(c.getByRole("button", { name: /^Lance npm test/ }));
    await expect(canvasElement.querySelector("[data-activity-detail]")).toBeNull();
  },
};

/** Capture factice, en `data:`, pour les pièces. */
const CAPTURE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#9db4e8"/><stop offset="1" stop-color="#d6c3ef"/></linearGradient></defs><rect width="160" height="100" fill="url(#g)"/></svg>',
  );

const openFile = fn();

/** Sans visuel, la sortie en texte ; l'objet s'ouvre par un lien, dans le détail ; les pièces viennent dessous. */
export const TexteLienEtPieces: Story = {
  render: () => (
    <>
      <AgentActivity
        kind="edit"
        verb="Modifie"
        object="app.tsx"
        detail="1 ligne modifiée"
        onObjectPress={() => openFile("app.tsx")}
        attachments={<AttachmentChip kind="image" name="capture.png" src={CAPTURE} />}
      />
      <AgentActivity kind="search" verb="Cherche" object="formatDate" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    openFile.mockClear();
    // Le clic sur la ligne reste sur place ; il n'ouvre pas le fichier.
    await userEvent.click(c.getByRole("button", { name: /^Modifie app.tsx/ }));
    await expect(openFile).not.toHaveBeenCalled();
    const detail = c.getByRole("region", { name: "Détail de Modifie app.tsx" });
    const text = within(detail).getByText("1 ligne modifiée");
    const pieces = within(detail).getByRole("group", { name: "Pièces de Modifie app.tsx" });
    await expect(text.compareDocumentPosition(pieces) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(within(detail).getByRole("button", { name: "app.tsx" }));
    await expect(openFile).toHaveBeenCalledWith("app.tsx");
  },
};

/** Soixante-dix actions ouvertes : la liste défile dans 212 px ; le relevé ne grandit pas de toutes les lignes. */
export const BeaucoupDOutilsDansUnReleve: Story = {
  render: () => (
    <div className="h-[420px]">
      <ChatTranscript label="Conversation">
        <ActivityGroup items={running(70).map((item) => ({ ...item, status: "done" as const }))} durationMs={320000} />
      </ChatTranscript>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /^70 outils exécutés/ }));
    const list = c.getByRole("list", { name: /^70 outils exécutés/ });
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(212);
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    let scroller = list.parentElement;
    while (scroller && !["auto", "scroll"].includes(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if (!scroller) throw new Error("zone qui défile du relevé introuvable");
    await expect(scroller.scrollHeight - scroller.clientHeight).toBeLessThan(80);
  },
};

/** Délégation (D-444) : robot, « Confié à **nom** », repliée ; dépliée : mission, cible, modèle et « Ouvrir l'agent ». */
export const Delegation: Story = {
  render: () => {
    const open = fn();
    return (
      <>
        <AgentActivity
          kind="delegate"
          verb="Confié à"
          object="Agent API"
          status="running"
          facts={[
            { label: "Mission", value: "Refuser une date de fin antérieure à la date de début, avec un test de bout en bout." },
            { label: "Cible", value: "Service des réservations · api" },
            { label: "Modèle", value: "Modèle avancé · raisonnement moyen" },
          ]}
          onOpenAgent={open}
        />
        <AgentActivity kind="delegate" verb="Confié à" object="Agent Site" status="error" facts={[{ label: "Mission", value: "Afficher l'erreur sous le champ." }]} />
        <AgentActivity kind="delegate" verb="Confié à" object="Agent Notes" />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button", { name: /Confié à Agent API/ });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    // Pas de roue pendant le travail de l'agent (D-391) ; le robot est neutre (D-001).
    const running = canvasElement.querySelector('[data-activity="running"]') as HTMLElement;
    await expect(running.querySelector("[data-spinner]")).toBeNull();
    await expect(getComputedStyle(within(running).getByText("Agent API")).fontWeight).toBe("600");
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(c.getByText("Mission")).toBeInTheDocument();
    await expect(c.getByText("Service des réservations · api")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir l'agent" }));
    // Clavier : Entrée replie.
    row.focus();
    await userEvent.keyboard("{Enter}");
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await expect(c.getByText("Échec")).toBeInTheDocument();
    // Sans faits ni action, la ligne n'est pas repliable.
    await expect(c.queryByRole("button", { name: /Agent Notes/ })).toBeNull();
  },
};

/** Échange direct entre deux agents (D-446) : en-tête « Échange A ⇄ B · N messages », messages en retrait, « Arrêter l'échange » (carré plein, D-437). */
const stopExchange = fn();
export const Echange: Story = {
  render: () => (
    <ActivityGroup exchange={{ agents: ["Agent API", "Agent Site"], onStop: stopExchange }}>
      <AgentMessage from="Agent API" to="Agent Site" nature="question" text="Le champ dateFin doit-il accepter une date passée ?" time="16:34" />
      <AgentMessage from="Agent Site" to="Agent API" nature="answer" text="Non : le formulaire la refuse déjà." time="16:34" receipt="Accusé de réception à 16:35" />
    </ActivityGroup>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const header = c.getByRole("button", { name: /Échange Agent API/ });
    await expect(header).toHaveAttribute("aria-expanded", "true");
    await expect(header).toHaveTextContent("2 messages");
    const list = c.getByRole("list");
    await expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    // Les messages sont en retrait sous l'en-tête.
    await expect(list.getBoundingClientRect().left).toBeGreaterThan(header.getBoundingClientRect().left + 16);
    await userEvent.click(c.getByRole("button", { name: "Arrêter l'échange entre Agent API et Agent Site" }));
    await expect(stopExchange).toHaveBeenCalled();
    await userEvent.click(header);
    await expect(c.queryByRole("list")).toBeNull();
  },
};

/** Orchestration complète dans une colonne de conversation : délégations, échange, décision attendue, comptes rendus en lot. */
export const Orchestration: Story = {
  render: () => (
    <div className="flex flex-col gap-1">
      <AgentActivity kind="delegate" verb="Confié à" object="Agent API" facts={[{ label: "Mission", value: "Valider les dates côté API." }]} onOpenAgent={() => {}} />
      <AgentActivity kind="delegate" verb="Confié à" object="Agent Site" facts={[{ label: "Mission", value: "Afficher l'erreur sous le champ." }]} onOpenAgent={() => {}} />
      <p className="my-2 text-md text-fg">J'ai confié la correction à deux agents. Je reprends la main dès qu'ils ont fini.</p>
      <ActivityGroup exchange={{ agents: ["Agent API", "Agent Site"], onStop: () => {} }}>
        <AgentMessage from="Agent API" to="Agent Site" nature="question" text="Le champ dateFin doit-il accepter une date passée ?" time="16:34" />
        <AgentMessage from="Agent Site" to="Agent API" nature="answer" text="Non : le formulaire la refuse déjà." time="16:34" />
      </ActivityGroup>
      <AgentMessage
        from="Agent API"
        to="Conversation principale"
        nature="decision"
        text="Une date de fin passée : faut-il la refuser (400) ou la ramener à aujourd'hui ?"
        time="16:34"
        delivery="Remis au tour suivant"
        awaitingReply
        onReply={() => {}}
      />
      <AgentReportBatch>
        <AgentReport
          agent="Agent API"
          status="success"
          durationMs={65000}
          toolCount={4}
          summary="Validation des dates ajoutée côté API, avec un test de bout en bout ; la suite de tests passe."
          commits={[{ sha: "a1b2c3d4e5", message: "fix(api): valider les dates" }]}
          pullRequests={[{ id: "128", title: "Valider les dates de réservation", onPress: () => {} }]}
          changes={<DiffStat added={12} removed={3} />}
          onOpenAgent={() => {}}
          defaultExpanded
        />
        <AgentReport
          agent="Agent Site"
          status="failed"
          durationMs={8000}
          toolCount={0}
          summary="L'installation des dépendances s'est arrêtée (ETIMEDOUT). Aucune modification."
          onOpenAgent={() => {}}
          onResume={() => {}}
          resumeNote="Il repart là où il s'est arrêté et rend compte à l'agent principal."
          defaultExpanded
        />
      </AgentReportBatch>
    </div>
  ),
};

/** Consigne à un sous-agent ; les noms s'ouvrent depuis la ligne repliée, le reste de la ligne déplie (D-629). */
const openFrom = fn();
const openTo = fn();
export const ConsigneEtNomsCliquables: Story = {
  render: () => (
    <AgentMessage from="Orchestrateur" to="Agent API" nature="task" text="Ajoute la validation de dateFin et ses tests." time="16:34" onOpenFrom={openFrom} onOpenTo={openTo} />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    openFrom.mockClear();
    openTo.mockClear();
    await expect(c.getByText("Consigne")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir Agent API" }));
    await expect(openTo).toHaveBeenCalledTimes(1);
    // Ouvrir un nom ne déplie pas le message.
    await expect(c.queryByText("Ajoute la validation de dateFin et ses tests.")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir Orchestrateur" }));
    await expect(openFrom).toHaveBeenCalledTimes(1);
    // Le reste de la ligne déplie, à la souris et au clavier.
    await userEvent.click(c.getByText("Consigne"));
    await expect(c.getByText("Ajoute la validation de dateFin et ses tests.")).toBeVisible();
    const toggle = c.getByRole("button", { name: /^Orchestrateur → Agent API · Consigne/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    toggle.focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.queryByText("Ajoute la validation de dateFin et ses tests.")).toBeNull();
  },
};
