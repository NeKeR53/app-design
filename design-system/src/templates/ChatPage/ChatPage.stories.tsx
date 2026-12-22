import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChatPage, type ChatPageProps } from "./ChatPage";
import type { Action } from "../../patterns/ActionBar/ActionBar";
import { Alert } from "../../components/Alert/Alert";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatOptionButton, ChatOptions } from "../../components/ChatComposer/ChatOptions";
import { ChatMessage } from "../../components/ChatTranscript/ChatMessage";
import { ChatTranscript } from "../../components/ChatTranscript/ChatTranscript";
import { ChoicePrompt } from "../../components/ChoicePrompt/ChoicePrompt";
import { MessageQueue } from "../../components/MessageQueue/MessageQueue";
import { PlanTracker, type PlanTrackerStep } from "../../components/PlanTracker/PlanTracker";
import { Markdown } from "../../components/Markdown/Markdown";
import { WorkSummary } from "../../components/AgentActivity/WorkSummary";
import { ActivityGroup } from "../../components/AgentActivity/AgentActivity";
import { ActivityVisual } from "../../components/AgentActivity/ActivityVisual";
import { IconButton } from "../../components/IconButton/IconButton";
import { Folder, Mic } from "../../icons";

const meta: Meta<typeof ChatPage> = {
  title: "Gabarits/ChatPage",
  component: ChatPage,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof ChatPage>;

const REPLY = "Le test échoue parce que la date est lue dans le fuseau local.\n\nJe corrige `formatDate` pour lire la date en UTC.";

const actions = (): Action[] => [
  { id: "new", label: "Nouvelle conversation", onPress: fn() },
  { id: "rename", label: "Renommer", shortcut: "F2", onPress: fn() },
  { id: "archive", label: "Archiver", onPress: fn() },
];

function Messages() {
  return (
    <>
      <ChatMessage role="user" meta="Envoyé · 09:03">
        Corrige le test des dates.
      </ChatMessage>
      <WorkSummary durationMs={42000} items={[{ kind: "read" }, { kind: "edit" }]}>
        <ActivityGroup
          items={[
            { id: "1", kind: "read", verb: "Lu", object: "src/dates.ts" },
            { id: "2", kind: "edit", verb: "Modifié", object: "src/dates.ts" },
          ]}
        />
      </WorkSummary>
      <ChatMessage role="assistant" meta="09:04">
        <Markdown>{REPLY}</Markdown>
      </ChatMessage>
      <ChatMessage role="user" meta="Envoyé · 09:05">
        Lance aussi le lint.
      </ChatMessage>
    </>
  );
}

const QUESTION = (
  <ChoicePrompt
    question="Corriger aussi les avertissements du lint ?"
    options={[
      { id: "yes", label: "Oui, tout corriger" },
      { id: "no", label: "Non, seulement les erreurs" },
    ]}
    onChoose={fn()}
  />
);

/** Page complète, avec les mêmes données dans toutes les stories. */
function Demo(props: Partial<ChatPageProps> & { onAddFiles?: (files: File[]) => void }) {
  const { onAddFiles, ...rest } = props;
  return (
    <div className="h-[640px]">
      <ChatPage
        toolbar={<span className="font-heading">Corriger le test des dates</span>}
        actions={actions()}
        actionsLabel="la conversation"
        alerts={<Alert tone="danger" action={{ label: "Réessayer", onPress: fn() }}>La sauvegarde a échoué.</Alert>}
        question={QUESTION}
        composer={<ChatComposer placeholder="Répondre…" onSubmit={fn()} {...(onAddFiles ? { onAddFiles } : {})} />}
        options={
          <ChatOptions label="Options de la conversation" start={<span>2 fichiers modifiés</span>}>
            <ChatOptionButton label="Modèle avancé" value="Moyen" onPress={fn()} />
          </ChatOptions>
        }
        {...rest}
      >
        <ChatTranscript context="Depuis Notes · 24/11/2026 09:03" contextDetail="Modèle avancé · effort moyen">
          <Messages />
        </ChatTranscript>
      </ChatPage>
    </div>
  );
}

/** Écran complet : barre d'outils, relevé, pied aligné sur la colonne de 720 px (D-382). */
export const Conversation: Story = {
  render: () => <Demo />,
};

/**
 * Dans une zone qui défile (la zone `main` d'AppShell), seul le relevé défile : la page de chat ne dépasse pas, même
 * avec des textes pour lecteur d'écran (`sr-only`, position absolue) au bas d'un long relevé (D-387).
 */
export const SaisieFixe: Story = {
  render: () => (
    <div data-testid="hote" className="h-[480px] overflow-auto">
      <ChatPage composer={<ChatComposer placeholder="Répondre à l'agent…" onSubmit={fn()} />}>
        <ChatTranscript>
          {Array.from({ length: 40 }, (_, i) => (
            <ChatMessage key={i} role={i % 2 ? "assistant" : "user"}>
              <span>Message {i + 1}</span>
            </ChatMessage>
          ))}
          {/* Comme l'état « Terminé » d'une activité : un texte caché, sans bloc de référence plus proche. */}
          <span className="sr-only">Terminé</span>
        </ChatTranscript>
      </ChatPage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const hote = within(canvasElement).getByTestId("hote");
    await waitFor(() => expect(hote.scrollHeight).toBe(hote.clientHeight));
  },
};

/** Le pied (alerte, question, saisie, options) a les mêmes bords que la colonne du relevé. */
export const Alignement: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const column = c.getByRole("region", { name: "Conversation" }).firstElementChild as HTMLElement;
    const composer = canvasElement.querySelector("[data-chat-page-footer]")?.lastElementChild as HTMLElement;
    const a = column.getBoundingClientRect();
    const b = composer.getBoundingClientRect();
    await expect(Math.abs(a.left - b.left)).toBeLessThan(2);
    await expect(Math.abs(a.right - b.right)).toBeLessThan(2);
    await expect(b.width).toBeLessThanOrEqual(720);
    await expect(c.getByRole("toolbar", { name: "la conversation" })).toBeInTheDocument();
  },
};

/**
 * Relevé qui défile, avec une barre classique (Windows) : la colonne se centre sans la barre ; le pied aussi, et reste
 * aligné sur elle (D-647).
 */
export const AlignementAvecDefilement: Story = {
  render: () => (
    <div className="h-[480px]">
      {/* Barre classique de 15 px, comme sous Windows, même là où le système les rend flottantes (macOS). */}
      <style>{"[data-chat-page-main] ::-webkit-scrollbar { width: 15px; background: var(--bg-2, #eee); }"}</style>
      <ChatPage
        composer={<ChatComposer placeholder="Répondre à l'agent…" onSubmit={fn()} />}
        options={
          <ChatOptions label="Options de la conversation">
            <ChatOptionButton label="Modèle avancé" value="Moyen" onPress={fn()} />
          </ChatOptions>
        }
      >
        <ChatTranscript>
          {Array.from({ length: 40 }, (_, i) => (
            <ChatMessage key={i} role={i % 2 ? "assistant" : "user"}>
              <span>Message {i + 1}</span>
            </ChatMessage>
          ))}
          <Alert tone="warning" title="Non vérifié">
            Contrôlé : check sans erreur.
          </Alert>
        </ChatTranscript>
      </ChatPage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const region = c.getByRole("region", { name: "Conversation" });
    const column = region.firstElementChild as HTMLElement;
    const footer = canvasElement.querySelector<HTMLElement>("[data-chat-page-footer]");
    const composer = footer?.lastElementChild as HTMLElement;
    // La barre occupe bien de la place : sans elle, le test ne prouverait rien.
    await expect(region.offsetWidth - region.clientWidth).toBeGreaterThan(0);
    // La barre est remontée par un ResizeObserver, après le premier rendu : attendre l'alignement lui-même.
    await waitFor(() => {
      const a = column.getBoundingClientRect();
      const b = composer.getBoundingClientRect();
      expect(Math.abs(a.left - b.left)).toBeLessThan(1);
      expect(Math.abs(a.right - b.right)).toBeLessThan(1);
    });
    await expect(getComputedStyle(footer as HTMLElement).width).toBe(`${Math.min(region.clientWidth, 776)}px`);
  },
};

const LONG_QUESTION = (
  <ChoicePrompt
    question="Quels fichiers faut-il corriger ?"
    detail={Array.from({ length: 40 }, (_, i) => `src/module-${i + 1}/index.ts`).join("\n")}
    options={[
      { id: "all", label: "Tous les fichiers" },
      { id: "some", label: "Seulement les fichiers modifiés" },
    ]}
    onChoose={fn()}
  />
);

/** Une longue question défile dans sa zone, bornée à 40 % de la hauteur de la page de chat (360 px au plus) ; vide, elle ne prend pas de place. */
export const QuestionLongue: Story = {
  render: () => <Demo question={LONG_QUESTION} />,
  play: async ({ canvasElement }) => {
    const zone = canvasElement.querySelector("[data-chat-dock-question]") as HTMLElement;
    const main = canvasElement.querySelector("[data-chat-page-main]") as HTMLElement;
    await expect(zone.getBoundingClientRect().height).toBeLessThanOrEqual(Math.min(main.clientHeight * 0.4, 360) + 1);
    await expect(zone.scrollHeight).toBeGreaterThan(zone.clientHeight);
    // Le relevé garde de la place.
    const scroller = within(canvasElement).getByRole("region", { name: "Conversation" });
    await expect(scroller.clientHeight).toBeGreaterThan(100);
  },
};

/** Zone de question donnée mais vide (le composant de l'app ne rend rien) : aucun écart. */
export const QuestionVide: Story = {
  render: () => {
    const Nothing = () => null;
    return <Demo question={<Nothing />} alerts={undefined} />;
  },
  play: async ({ canvasElement }) => {
    const zone = canvasElement.querySelector("[data-chat-dock-question]") as HTMLElement;
    await expect(zone.getBoundingClientRect().height).toBe(0);
  },
};

const onDropFiles = fn();
const onAddFiles = fn();

function drag(target: Element, type: "dragover" | "drop" | "dragleave", data: DataTransfer) {
  target.dispatchEvent(new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true }));
}

/**
 * Des fichiers qui survolent la page montrent le cadre ; un dépôt sur le relevé appelle `onDropFiles` ;
 * un dépôt sur la saisie est pris par `ChatComposer` seul.
 */
export const DeposerDesFichiers: Story = {
  render: () => <Demo onDropFiles={onDropFiles} onAddFiles={onAddFiles} />,
  play: async ({ canvasElement }) => {
    onDropFiles.mockClear();
    onAddFiles.mockClear();
    const c = within(canvasElement);
    const data = new DataTransfer();
    data.items.add(new File(["a"], "notes.txt", { type: "text/plain" }));
    const transcript = c.getByRole("region", { name: "Conversation" });
    drag(transcript, "dragover", data);
    await expect(await c.findByText("Déposez les fichiers pour les joindre")).toBeVisible();
    // Sortie de la page : le cadre disparaît.
    drag(transcript, "dragleave", data);
    await waitFor(() => expect(c.queryByText("Déposez les fichiers pour les joindre")).toBeNull());
    // Dépôt sur le relevé.
    drag(transcript, "dragover", data);
    drag(transcript, "drop", data);
    await expect(onDropFiles).toHaveBeenCalledTimes(1);
    await expect(onDropFiles.mock.calls[0]?.[0]?.[0]?.name).toBe("notes.txt");
    await waitFor(() => expect(c.queryByText("Déposez les fichiers pour les joindre")).toBeNull());
    // Dépôt sur la saisie : ChatComposer le prend, pas de second ajout.
    const box = c.getByRole("textbox");
    drag(box, "dragover", data);
    drag(box, "drop", data);
    await expect(onAddFiles).toHaveBeenCalledTimes(1);
    await expect(onDropFiles).toHaveBeenCalledTimes(1);
  },
};

/** Survol signalé par l'app (glisser-déposer du système, Tauri) : le cadre s'affiche sans événement DOM. */
export const SurvolVenuDuSysteme: Story = {
  render: () => <Demo isDraggingFiles />,
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector("[data-chat-page-drop]") as HTMLElement;
    await expect(frame).toHaveTextContent("Déposez les fichiers pour les joindre");
    await expect(getComputedStyle(frame).pointerEvents).toBe("none");
    await expect(getComputedStyle(frame).borderTopStyle).toBe("dashed");
  },
};

/** Conversation en lecture seule : pas de saisie, le pied ne garde que l'alerte. */
export const SansSaisie: Story = {
  render: () => <Demo composer={undefined} options={undefined} question={undefined} alerts={<Alert>Conversation archivée : elle se lit seulement.</Alert>} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("textbox")).toBeNull();
  },
};

/** Dans une colonne étroite, avec le suivi à côté et le titre borné (D-582). */
export const DansUnConteneur: Story = {
  render: () => (
    <div style={{ height: 480, display: "flex" }}>
      <ChatPage
        layout="container"
        title={<span>Une conversation au nom très long qui ne doit pas pousser les actions hors de la barre</span>}
        aside={<p style={{ margin: 12 }}>Suivi</p>}
        asideLabel="Suivi des conversations"
        composer={<ChatComposer placeholder="Répondre…" onSubmit={fn()} />}
      >
        <ChatTranscript>
          <ChatMessage role="user">Bonjour</ChatMessage>
        </ChatTranscript>
      </ChatPage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("complementary", { name: "Suivi des conversations" })).toBeInTheDocument();
    const footer = canvasElement.querySelector("[data-chat-page-footer]") as HTMLElement;
    await expect(getComputedStyle(footer).paddingLeft).toBe("12px");
  },
};

const PLAN: PlanTrackerStep[] = [
  { label: "Lire le code des dates", status: "done" },
  { label: "Corriger formatDate", status: "in_progress" },
  { label: "Lancer le lint", status: "pending" },
];

/**
 * Plan de l'agent posé sur la saisie, avant la question (D-610, D-742) : une ligne ; au survol, le plan passe par-dessus le
 * relevé, sans déplacer la question ni la saisie.
 */
export const AvecPlan: Story = {
  render: () => <Demo plan={<PlanTracker steps={PLAN} />} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: "Étape 2 sur 3 : Corriger formatDate" });
    const question = canvasElement.querySelector("[data-chat-dock-question]") as HTMLElement;
    await expect(line.compareDocumentPosition(question) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await waitFor(() => expect(line.getBoundingClientRect().height).toBe(38));
    const box = c.getByRole("textbox").getBoundingClientRect().top;
    await userEvent.hover(line);
    const list = await c.findByRole("list", { name: "Étapes du plan" });
    await expect(c.getByRole("textbox").getBoundingClientRect().top).toBe(box);
    const transcript = c.getByRole("region", { name: "Conversation" }).getBoundingClientRect();
    const panel = list.parentElement as HTMLElement;
    await waitFor(() => expect(panel.getBoundingClientRect().height).toBe(3 * 36 + 12));
    await expect(panel.getBoundingClientRect().top).toBeGreaterThan(transcript.top);
  },
};

/** Dans un cadre : le plan déplié n'est pas coupé par le pied qui défile (D-610). */
export const AvecPlanDansUnConteneur: Story = {
  render: () => (
    <div style={{ height: 480, display: "flex" }}>
      <ChatPage layout="container" plan={<PlanTracker steps={PLAN} />} question={QUESTION} composer={<ChatComposer placeholder="Répondre…" onSubmit={fn()} />}>
        <ChatTranscript>
          <ChatMessage role="user">Bonjour</ChatMessage>
        </ChatTranscript>
      </ChatPage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const footer = canvasElement.querySelector("[data-chat-page-footer]") as HTMLElement;
    await expect(getComputedStyle(footer).overflowY).toBe("visible");
    await waitFor(() => expect(c.getByRole("button", { name: /Étape 2 sur 3/ }).getBoundingClientRect().height).toBe(38));
    await userEvent.hover(c.getByRole("button", { name: /Étape 2 sur 3/ }));
    const list = await c.findByRole("list", { name: "Étapes du plan" });
    // Tout le plan se voit : rien ne le coupe au-dessus du pied.
    await waitFor(() => expect((list.parentElement as HTMLElement).getBoundingClientRect().height).toBe(3 * 36 + 12));
    const hit = document.elementFromPoint(list.getBoundingClientRect().left + 40, list.getBoundingClientRect().top + 12);
    await expect(list.contains(hit)).toBe(true);
  },
};

/** Plan, messages en attente, question et saisie : un seul tenant, du même rayon en haut (D-742). */
export const ToutSurLaSaisie: Story = {
  render: () => (
    <Demo
      plan={<PlanTracker steps={PLAN} />}
      queue={<MessageQueue items={[{ id: "a", text: "Ensuite, mets à jour la doc" }]} onSendNow={fn()} onEdit={fn()} onRemove={fn()} />}
      alerts={undefined}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const composer = c.getByRole("textbox", { name: "Message" }).closest("[data-chat-composer]") as HTMLElement;
    await expect(getComputedStyle(composer).borderTopLeftRadius).toBe("10px");
    const zones = ["plan", "queue", "question"].map((name) => canvasElement.querySelector(`[data-chat-dock-${name}]`) as HTMLElement);
    await waitFor(() => {
      const [plan, queue, question] = zones.map((z) => z.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
      expect(plan.height).toBeGreaterThan(30);
      expect(Math.abs(plan.bottom - queue.top)).toBeLessThanOrEqual(1);
      expect(Math.abs(queue.bottom - question.top)).toBeLessThanOrEqual(1);
      expect(Math.abs(question.bottom - composer.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    });
    for (const zone of zones) await expect(Math.abs(zone.getBoundingClientRect().left - composer.getBoundingClientRect().left)).toBeLessThanOrEqual(1);
  },
};

function Sending() {
  const [sent, setSent] = useState<string[]>(["Corrige le test des dates"]);
  const [queue, setQueue] = useState([{ id: "a", text: "Ensuite, mets à jour la doc" }]);
  return (
    <div className="h-[520px]">
      <ChatPage
        queue={<MessageQueue items={queue} onSendNow={(id) => { setSent((all) => [...all, queue.find((q) => q.id === id)!.text]); setQueue([]); }} />}
        composer={<ChatComposer placeholder="Répondre…" onSubmit={(text) => setSent((all) => [...all, text])} />}
      >
        <ChatTranscript>
          {sent.map((text) => (
            <ChatMessage key={text} role="user">
              {text}
            </ChatMessage>
          ))}
        </ChatTranscript>
      </ChatPage>
    </div>
  );
}

/** Un message part de la saisie, ou de sa ligne dans la file, et devient sa bulle ; la file vide se replie (D-816). */
export const LeMessageDevientSaBulle: Story = {
  parameters: { motion: true },
  render: () => <Sending />,
  play: async ({ canvasElement }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = within(canvasElement);
    const start = () => {
      const bubble = [...canvasElement.querySelectorAll<HTMLElement>("[data-message-body]")].at(-1)!;
      const [first] = (bubble.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes();
      return new DOMMatrix(String(first!.transform)).f;
    };
    c.getByRole("button", { name: /maintenant/ }).click();
    await waitFor(() => expect(canvasElement.querySelectorAll("[data-message-body]")).toHaveLength(2));
    // Elle part de plus bas que les 16 px d'un message sans origine.
    await expect(start()).toBeGreaterThan(60);
    await expect(canvasElement.querySelector("[data-leaving]")).toHaveAttribute("aria-hidden", "true");
    await waitFor(() => expect(canvasElement.querySelector("[data-leaving]")).toBeNull());
    await userEvent.type(c.getByRole("textbox", { name: "Message" }), "Range les fichiers");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvasElement.querySelectorAll("[data-message-body]")).toHaveLength(3));
    await expect(start()).toBeGreaterThan(60);
  },
};

const ASKS = ["Corrige le test des dates", "Lance aussi le lint", "Range les fichiers de test", "Écris le compte rendu"];

/** Alt + flèches, depuis la saisie : la conversation passe d'un de mes messages à l'autre (D-747). */
export const RemonterAMesMessages: Story = {
  render: () => (
    <div className="h-[520px]">
      <ChatPage composer={<ChatComposer placeholder="Répondre…" onSubmit={fn()} />}>
        <ChatTranscript marks={ASKS.map((label, i) => ({ key: `ask-${i}`, label }))} isWorking>
          {ASKS.flatMap((ask, i) => [
            <ChatMessage key={`ask-${i}`} role="user">
              {ask}
            </ChatMessage>,
            <ChatMessage key={`reply-${i}`} role="assistant">
              <Markdown>{Array.from({ length: 8 }, () => REPLY).join("\n\n")}</Markdown>
            </ChatMessage>,
          ])}
        </ChatTranscript>
      </ChatPage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const scroller = c.getByRole("region", { name: "Conversation" });
    const current = () => c.getByRole("navigation", { name: "Vos messages" }).querySelector("[aria-current]")?.getAttribute("aria-label");
    await waitFor(() => expect(current()).toBe(ASKS[3]));
    c.getByRole("textbox", { name: "Message" }).focus();
    const topOf = (text: string) => {
      const article = c.getAllByRole("article").find((a) => a.textContent?.includes(text) && a.getAttribute("data-role") === "user");
      return article ? article.getBoundingClientRect().top - scroller.getBoundingClientRect().top : Number.NaN;
    };
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await waitFor(() => expect(Math.abs(topOf(ASKS[3] as string) - 10)).toBeLessThan(12), { timeout: 2000 });
    await new Promise((r) => setTimeout(r, 800));
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await waitFor(() => expect(Math.abs(topOf(ASKS[2] as string) - 10)).toBeLessThan(12), { timeout: 2000 });
    await expect(current()).toBe(ASKS[2]);
    await expect(c.getByRole("textbox", { name: "Message" })).toHaveFocus();
  },
};

const FULL = ["Le total du mois ne tombe pas juste", "Corrige l'arrondi et vérifie avec les factures d'octobre", "Range aussi les fichiers de test"];

/** Travail en cours : une action de plus toutes les 1,5 s. */
function LiveWork() {
  const [count, setCount] = useState(6);
  const [startedAt] = useState(() => Date.now() - 48000);
  useEffect(() => {
    const timer = setInterval(() => setCount((n) => Math.min(70, n + 1)), 1500);
    return () => clearInterval(timer);
  }, []);
  const kinds = [
    ["read", "Lit"],
    ["search", "Cherche"],
    ["edit", "Modifie"],
    ["command", "Lance"],
  ] as const;
  return (
    <ActivityGroup
      isRunning
      startedAt={startedAt}
      items={Array.from({ length: count }, (_, i) => {
        const [kind, verb] = kinds[i % 4] as (typeof kinds)[number];
        return { id: String(i), kind, verb, object: ["total.ts", "arrondi", "facture.ts", "les essais"][i % 4] as string, status: i === count - 1 ? ("running" as const) : ("done" as const) };
      })}
    />
  );
}

/** Une vraie conversation : repères, travail fini et en cours, plan, message en attente, saisie, dossier et modèle. */
export const ConversationComplete: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="h-[calc(100vh-64px)]">
      <ChatPage
        plan={
          <PlanTracker
            steps={[
              { label: "Retrouver l'écart", status: "done", durationMs: 42000 },
              { label: "Corriger l'arrondi", status: "done", durationMs: 65000 },
              { label: "Vérifier avec les factures d'octobre", status: "in_progress" },
              { label: "Ranger les fichiers de test", status: "pending" },
              { label: "Écrire le compte rendu", status: "pending" },
            ]}
          />
        }
        queue={
          <MessageQueue
            items={[
              { id: "a", text: "Ensuite, prépare le message pour la comptable" },
              { id: "b", text: "Et note la règle d'arrondi" },
            ]}
            onReorder={fn()}
            onSendNow={fn()}
            onEdit={fn()}
            onRemove={fn()}
          />
        }
        composer={<ChatComposer placeholder="Demander à Alfred" isRunning onStop={fn()} onAddFiles={fn()} onSubmit={fn()} trailing={<IconButton icon={<Mic />} label="Dicter" tooltipPlacement="top" />} />}
        options={
          <ChatOptions label="Options de la conversation" start={<ChatOptionButton icon={<Folder />} label="Factures" value="main" onPress={fn()} />}>
            <ChatOptionButton label="Modèle avancé" value="Moyen" onPress={fn()} />
          </ChatOptions>
        }
      >
        <ChatTranscript marks={FULL.map((label, i) => ({ key: `ask-${i}`, label }))} isWorking>
          <ChatMessage key="ask-0" role="user">
            {FULL[0]}
          </ChatMessage>
          <ActivityGroup
            key="work-0"
            durationMs={42000}
            items={[
              {
                id: "1",
                kind: "search",
                verb: "Cherche",
                object: "arrondi",
                visual: (
                  <ActivityVisual
                    type="results"
                    mark="arrondi"
                    items={[
                      { title: "total.ts", text: "const total = arrondi(lignes.reduce(somme, 0));" },
                      { title: "facture.ts", text: "return arrondi(ligne.prix * ligne.quantite);" },
                    ]}
                  />
                ),
              },
              { id: "2", kind: "read", verb: "Lit", object: "total.ts" },
              { id: "3", kind: "read", verb: "Lit", object: "facture.ts" },
              { id: "4", kind: "command", verb: "Lance", object: "les essais", durationMs: 8000, visual: <ActivityVisual type="checks" passed={64} failed={2} message="Total d'octobre : 0,02 € d'écart" /> },
            ]}
          />
          <ChatMessage key="reply-0" role="assistant">
            <Markdown>{"Chaque ligne est arrondie, puis le total l'est encore. L'écart est de **0,02 €** sur octobre.\n\nJe propose d'arrondir une seule fois, sur le total."}</Markdown>
          </ChatMessage>
          <ChatMessage key="ask-1" role="user">
            {FULL[1]}
          </ChatMessage>
          <WorkSummary key="work-1" durationMs={125000} items={[...Array.from({ length: 23 }, () => ({ kind: "read" as const })), ...Array.from({ length: 6 }, () => ({ kind: "edit" as const })), { kind: "command", status: "error" }, { kind: "command" }]}>
            <p className="my-1">Je commence par la règle.</p>
          </WorkSummary>
          <ChatMessage key="reply-1" role="assistant">
            <Markdown>{"C'est corrigé dans `total.ts`. Les douze factures d'octobre tombent juste.\n\n- L'arrondi est fait une fois, à la fin\n- Deux essais ajoutés"}</Markdown>
          </ChatMessage>
          <ChatMessage key="ask-2" role="user">
            {FULL[2]}
          </ChatMessage>
          <LiveWork key="work-2" />
        </ChatTranscript>
      </ChatPage>
    </div>
  ),
};
