/*
 * Recette « Atelier » (D-597). Doc : Atelier.recipe.md.
 * L'objet que l'utilisateur crée avec un assistant : l'objet en grand dans la colonne principale (ArtifactPreview),
 * l'assistant dans la colonne latérale (ChatPage en conteneur), dans une `Page fill` et une `PageGrid main-side`
 * (D-595) ; Publier, Exporter et Nouvelle présentation dans la barre du haut.
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Alert } from "../../components/Alert/Alert";
import { ArtifactPreview } from "../../components/ArtifactPreview/ArtifactPreview";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../../components/ChatTranscript/ChatMessage";
import { ChatTranscript } from "../../components/ChatTranscript/ChatTranscript";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { Markdown } from "../../components/Markdown/Markdown";
import { WorkStatus } from "../../components/AgentActivity/WorkStatus";
import { Download, Plus } from "../../icons";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { ChatPage } from "../../templates/ChatPage/ChatPage";
import { Page, PageGrid } from "../../templates/Page/Page";
import { RecipeShell, resetStoredState } from "../../../.storybook/recipe-shell";
import { Doc } from "../../../.storybook/story-icons";

/* ---------- Données factices : une présentation générée par l'assistant ---------- */

const STYLE = `<style>
  body { margin: 0; font-family: "Inter", system-ui, sans-serif; color: #1c2434; }
  section { box-sizing: border-box; height: 100vh; padding: 72px 88px; display: flex; flex-direction: column; justify-content: center; gap: 20px; }
  h1 { font-size: 64px; line-height: 1.1; margin: 0; letter-spacing: -0.02em; }
  h2 { font-size: 44px; margin: 0; }
  p, li { font-size: 26px; line-height: 1.45; color: #46506a; margin: 0; }
  ul { margin: 0; padding-left: 28px; display: grid; gap: 12px; }
  .titre { background: linear-gradient(135deg, #14213d 0%, #284b8f 100%); }
  .titre h1, .titre p { color: #fff; } .titre p { opacity: .8; }
  .chiffres { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .chiffre { border: 1px solid #dde3ee; border-radius: 16px; padding: 24px; }
  .chiffre b { display: block; font-size: 52px; color: #284b8f; }
</style>`;

const PRESENTATION = `<!doctype html><html lang="fr"><head><title>Bilan 2026</title>${STYLE}</head><body>
<section class="titre"><h1>Bilan 2026</h1><p>Équipe produit · revue de fin d'année</p></section>
<section><h2>L'année en trois chiffres</h2><div class="chiffres">
  <div class="chiffre"><b>3</b><p>lancements</p></div>
  <div class="chiffre"><b>92 %</b><p>de rétention à 90 jours</p></div>
  <div class="chiffre"><b>-38 %</b><p>de tickets au support</p></div>
</div></section>
<section><h2>Ce qui a marché</h2><ul><li>Des sorties toutes les deux semaines</li><li>La recherche refaite avec les clients</li><li>Le support intégré à l'équipe</li></ul></section>
<section><h2>Ce qui a coincé</h2><ul><li>L'application mobile, livrée avec trois mois de retard</li><li>Trop de chantiers ouverts en même temps</li></ul></section>
<section><h2>Pour 2027</h2><ul><li>Le mode hors ligne</li><li>Deux chantiers à la fois, pas plus</li></ul></section>
</body></html>`;

interface Exchange {
  id: string;
  ask: string;
  answer: string;
}

const EXCHANGES: Exchange[] = [
  {
    id: "e1",
    ask: "Fais-moi une présentation du bilan 2026 de l'équipe produit, cinq slides.",
    answer: "Voici une première version en **cinq slides** : le titre, trois chiffres clés, ce qui a marché, ce qui a coincé, puis 2027.",
  },
  {
    id: "e2",
    ask: "Mets les chiffres en grand sur la deuxième slide.",
    answer: "C'est fait : les trois chiffres sont dans des cartes, en 52 px. Les autres slides n'ont pas changé.",
  },
];

const SUGGESTIONS = [
  "Un bilan d'équipe en cinq slides",
  "Une présentation produit pour un client",
  "Le compte rendu de la réunion de lundi",
];

/* ---------- La page ---------- */

type AtelierState = "ready" | "empty" | "generating" | "error";

interface DemoProps {
  state?: AtelierState;
}

function Atelier({ state: initial = "ready" }: DemoProps) {
  const [state, setState] = useState<AtelierState>(initial);
  const [exchanges] = useState<Exchange[]>(initial === "empty" ? [] : EXCHANGES);
  const [pending, setPending] = useState<string | null>(initial === "generating" ? "Ajoute une slide de remerciements." : null);
  const [published, setPublished] = useState(false);
  const html = initial === "empty" && exchanges.length === 0 && !pending ? "" : PRESENTATION;
  const ask = (text: string) => {
    setState("generating");
    setPending(text);
  };
  const [startedAt] = useState(() => Date.now() - 6000);

  const topbar: Action[] = [
    { id: "nouvelle", label: "Nouvelle présentation", icon: <Plus />, onPress: () => undefined },
    { id: "exporter", label: "Exporter en HTML", icon: <Download />, isDisabled: html === "", onPress: () => undefined },
    { id: "publier", label: published ? "Publiée" : "Publier", primary: true, isDisabled: html === "", onPress: () => setPublished(true) },
  ];

  const transcript = [
    ...exchanges.flatMap((e) => [
      <ChatMessage key={`${e.id}-q`} role="user">
        {e.ask}
      </ChatMessage>,
      <ChatMessage key={`${e.id}-r`} role="assistant">
        <Markdown>{e.answer}</Markdown>
      </ChatMessage>,
    ]),
    ...(pending
      ? [
          <ChatMessage key="p-q" role="user">
            {pending}
          </ChatMessage>,
          ...(state === "generating" ? [<WorkStatus key="p-w" phase="writing" label="Rédaction des slides" startedAt={startedAt} />] : []),
        ]
      : []),
  ];

  return (
    <RecipeShell page="presentations" pageTitle="Bilan 2026" actions={<ActionBar zone="topbar" actions={topbar} />}>
      <Page fill>
        <PageGrid columns="main-side">
          <ArtifactPreview
            title="Présentation : Bilan 2026"
            html={html}
            paging="sections"
            aspect="16:9"
            isUpdating={state === "generating" && html !== ""}
            empty={
              <EmptyState
                icon={<Doc />}
                title="Décrivez votre présentation"
                description="L'assistant écrit les slides ; elles s'affichent ici, et vous les reprenez en lui parlant."
                suggestions={SUGGESTIONS.map((label, i) => ({ id: String(i), label, onPress: () => ask(label) }))}
              />
            }
          />
          <ChatPage
            layout="container"
            alerts={
              state === "error" ? (
                <Alert tone="danger" title="Les slides n'ont pas pu être écrites" action={{ label: "Réessayer", onPress: () => ask(pending ?? EXCHANGES[1]!.ask) }}>
                  Le modèle ne répond pas. Votre demande est gardée.
                </Alert>
              ) : undefined
            }
            composer={
              <ChatComposer
                label="Votre demande"
                placeholder={html ? "Demandez une modification…" : "Décrivez la présentation…"}
                onSubmit={(text) => ask(text)}
                isRunning={state === "generating"}
              />
            }>
            <ChatTranscript>{transcript.length > 0 ? transcript : null}</ChatTranscript>
          </ChatPage>
        </PageGrid>
      </Page>
    </RecipeShell>
  );
}

const meta: Meta<typeof Atelier> = {
  title: "Recettes/Atelier",
  component: Atelier,
  parameters: { layout: "fullscreen" },
  beforeEach: resetStoredState,
};
export default meta;
type Story = StoryObj<typeof Atelier>;

/** Référence (captures) : la présentation en grand, l'assistant dans la colonne latérale, Publier en haut. */
export const Reference: Story = {};

/** L'objet domine : la colonne latérale garde 360 à 420 px, l'aperçu prend le reste ; Publier est en haut. */
export const Repartition: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const main = canvasElement.querySelector("[data-grid-cell=main]")!.getBoundingClientRect();
    const side = canvasElement.querySelector("[data-grid-cell=side]")!.getBoundingClientRect();
    await expect(side.width).toBeGreaterThanOrEqual(360);
    await expect(side.width).toBeLessThanOrEqual(420);
    await expect(main.width).toBeGreaterThan(side.width * 1.5);
    await expect(c.getByRole("button", { name: "Publier" })).toBeVisible();
    await expect(c.getByText("1 / 5")).toBeVisible();
  },
};

/** On feuillette les slides ; Publier marque la présentation publiée. */
export const FeuilleterEtPublier: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Page suivante" }));
    await expect(c.getByText("2 / 5")).toBeVisible();
    await expect(canvasElement.querySelector("iframe")!.srcdoc).toContain("L'année en trois chiffres");
    await userEvent.click(c.getByRole("button", { name: "Publier" }));
    await waitFor(() => expect(c.getByRole("button", { name: "Publiée" })).toBeVisible());
  },
};

/** Rien encore : l'état vide de l'aperçu propose des sujets ; un clic les envoie à l'assistant. */
export const Vide: Story = {
  args: { state: "empty" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Décrivez votre présentation" })).toBeVisible();
    await expect(c.getByRole("button", { name: "Publier" })).toBeDisabled();
    await userEvent.click(within(c.getByRole("list", { name: "Suggestions" })).getByRole("button", { name: SUGGESTIONS[0]! }));
    await expect(c.getByText("Rédaction des slides")).toBeVisible();
  },
};

/** L'assistant réécrit les slides : l'aperçu garde la version affichée, avec la barre de mise à jour. */
export const Redaction: Story = {
  args: { state: "generating" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("progressbar", { name: "Mise à jour du document…" })).toBeInTheDocument();
    await expect(c.getByText("Rédaction des slides")).toBeVisible();
  },
};

/** Échec : un encart au-dessus de la saisie, avec « Réessayer » ; les slides affichées restent. */
export const Erreur: Story = {
  args: { state: "error" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Les slides n'ont pas pu être écrites")).toBeVisible();
    await expect(canvasElement.querySelector("iframe")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
    await expect(c.queryByText("Les slides n'ont pas pu être écrites")).toBeNull();
  },
};
