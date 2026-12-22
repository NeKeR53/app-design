/*
 * Recette « Tableau de bord » (D-407, revue par D-812, D-813 et D-815). Doc : Dashboard.recipe.md.
 * Le graphique porte le chiffre de la période ; dessous, les clients en barres et les devis en carrés ; en bas, ce qui
 * attend une décision. La période et l'export sont dans la barre du haut. Tout tient sur un écran.
 * UI d'abord (D-427) : au premier chargement, la barre et les titres sont là ; chaque bloc montre sa propre attente.
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { BarList } from "../../components/BarList/BarList";
import { Chart } from "../../components/Chart/Chart";
import { DecisionList } from "../../components/DecisionList/DecisionList";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { UnitGrid } from "../../components/UnitGrid/UnitGrid";
import { Download } from "../../icons";
import { ActionBar } from "../../patterns/ActionBar/ActionBar";
import { Page, PageGrid, PageSection } from "../../templates/Page/Page";
import { RecipeShell, resetStoredState } from "../../../.storybook/recipe-shell";

/* ---------- Données factices ---------- */

const euros = (value: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);

interface Period {
  categories: string[];
  values: number[];
  before: number[];
  beforeLabel: string;
  delta: string;
}
const DAYS = [2, 3, 0, 4, 5, 3, 1, 0, 3, 4, 2, 6, 3, 0, 0, 4, 5, 2, 3, 4, 0, 1, 5, 3, 4, 2, 0, 3, 5, 4];
const PERIODS: Record<string, Period> = {
  "30j": {
    categories: DAYS.map((_, i) => `${i < 8 ? i + 23 : i - 7} ${i < 8 ? "nov." : "déc."}`),
    values: DAYS.map((v) => v * 1000),
    before: DAYS.map((v, i) => Math.max(0, v - [0, 1, -1][i % 3]!) * 1000),
    beforeLabel: "Le mois d'avant",
    delta: "+22 % sur le mois d'avant",
  },
  "12m": {
    categories: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    values: [38, 42, 35, 51, 47, 58, 44, 29, 63, 71, 68, 86].map((v) => v * 1000),
    before: [31, 36, 38, 40, 44, 45, 41, 27, 52, 55, 60, 67].map((v) => v * 1000),
    beforeLabel: "L'an dernier",
    delta: "+18 % en un an",
  },
};
const CLIENTS = [
  { id: "sorel", label: "Mairie de Sorel", value: 148200 },
  { id: "fournier", label: "Claire Fournier", value: 121500 },
  { id: "vega", label: "Atelier Vega", value: 96300 },
  { id: "petit", label: "Nora Petit", value: 71400 },
  { id: "tilleuls", label: "École des Tilleuls", value: 58900 },
];
const WAITING = [
  { id: "d1", title: "Claire Fournier", detail: "Mobilier de la médiathèque", value: 41500 },
  { id: "d2", title: "Atelier Vega", detail: "Trois teintes de rayonnages", value: 18900 },
];

/* ---------- La page ---------- */

type DashboardState = "ready" | "loading" | "refreshing" | "error" | "empty" | "chart-error";

function Dashboard({ state = "ready" }: { state?: DashboardState }) {
  const [period, setPeriod] = useState("12m");
  const [client, setClient] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, string>>({});
  const empty = state === "empty";
  const section = state === "loading" ? "loading" : "ready";
  const { categories, values, before, beforeLabel, delta } = PERIODS[period]!;
  const accepted = 29 + Object.values(done).filter((d) => d === "Accepté").length;
  const opened = CLIENTS.find((c) => c.id === client);
  const answer = (id: string, text: string) => () => setDone((d) => ({ ...d, [id]: text }));
  return (
    <RecipeShell
      page="ventes"
      pageTitle="Ventes"
      // Une barre d'onglets n'existe qu'à partir de deux onglets.
      {...(opened
        ? {
            views: [
              { id: "apercu", label: "Vue d'ensemble" },
              { id: opened.id, label: opened.label, closable: true },
            ],
            activeView: opened.id,
            onViewChange: (id: string) => id === "apercu" && setClient(null),
            onViewClose: () => setClient(null),
          }
        : {})}
      actions={
        <>
          <SegmentedControl
            label="Période"
            options={[
              { value: "30j", label: "30 jours" },
              { value: "12m", label: "12 mois" },
            ]}
            value={period}
            onChange={setPeriod}
          />
          <ActionBar zone="topbar" subject="Ventes" actions={[{ id: "exporter", label: "Exporter", icon: <Download />, onPress: () => undefined }]} />
        </>
      }
    >
      {opened ? (
        <Page>
          <PageSection label={opened.label} empty={{ title: "La fiche du client", description: "Une ligne du classement ouvre sa fiche dans un onglet." }} />
        </Page>
      ) : (
        <Page state={state === "error" ? "error" : "ready"} isRefreshing={state === "refreshing"} onRetry={() => undefined}>
          <PageSection
            label="Chiffre d'affaires"
            state={state === "chart-error" ? "error" : section}
            onRetry={() => undefined}
            {...(empty ? { empty: { title: "Aucune vente sur la période", description: "Choisissez une période plus longue.", action: { id: "12m", label: "Voir 12 mois", onPress: () => setPeriod("12m") } } } : {})}
          >
            <Chart
              key={period}
              type="bar"
              label={`Chiffre d'affaires, ${period === "12m" ? "12 mois" : "30 jours"}, de ${euros(Math.min(...values))} à ${euros(Math.max(...values))}`}
              categories={categories}
              series={[{ id: "ca", label: "Chiffre d'affaires", values }]}
              reference={{ label: beforeLabel, values: before }}
              formatValue={euros}
              figure={{ value: euros(values.reduce((a, b) => a + b, 0)), delta }}
            />
          </PageSection>
          {!empty && (
            <PageGrid columns={2}>
              <PageSection title="Clients" state={section}>
                <BarList label="Clients par chiffre d'affaires" items={CLIENTS} type="money" decimals={0} onOpen={setClient} />
              </PageSection>
              <PageSection title="Devis" state={section}>
                <UnitGrid value={accepted} total={48} label={`${accepted} devis acceptés sur 48`}>
                  <b>{accepted}</b> acceptés sur 48, réponse en 9 jours
                </UnitGrid>
              </PageSection>
            </PageGrid>
          )}
          {!empty && section === "ready" && (
            <PageSection label="Devis en attente">
              <DecisionList
                label="Devis en attente"
                type="money"
                decimals={0}
                items={WAITING.map((w) => ({
                  ...w,
                  tone: "pending" as const,
                  actions: [
                    { label: "Relancer", onPress: answer(w.id, "Relancé à 10:42") },
                    { label: "Accepter", primary: true, onPress: answer(w.id, "Accepté") },
                  ],
                  ...(done[w.id] ? { done: done[w.id]! } : {}),
                }))}
              />
            </PageSection>
          )}
        </Page>
      )}
    </RecipeShell>
  );
}

/* ---------- Stories ---------- */

const meta: Meta<typeof Dashboard> = {
  title: "Recettes/Tableau de bord",
  component: Dashboard,
  parameters: { layout: "fullscreen" },
  beforeEach: resetStoredState,
};
export default meta;
type Story = StoryObj<typeof Dashboard>;

/** Référence (captures) : le graphique et son chiffre, les clients, les devis, ce qui attend. */
export const Reference: Story = {};

/** Tout tient sur un écran (1440 × 900) ; clients et devis côte à côte ; aucun nom de page ni phrase sous un titre. */
export const UnEcran: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const clients = c.getByRole("region", { name: "Clients" }).getBoundingClientRect();
    const quotes = c.getByRole("region", { name: "Devis" }).getBoundingClientRect();
    if (window.innerWidth >= 1200) await expect(Math.abs(clients.top - quotes.top)).toBeLessThan(2);
    if (window.innerWidth >= 1400 && window.innerHeight >= 880) await expect(c.getByRole("list", { name: "Devis en attente" }).getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
    await expect(c.getAllByText("Ventes", { selector: "h1, h2" })).toHaveLength(1);
    await expect(c.queryByRole("tablist")).toBeNull();
  },
};

/** La période s'applique tout de suite : le chiffre, les barres et la comparaison changent ensemble. */
export const Periode: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const figure = () => canvasElement.querySelector("[data-chart-figure]")!;
    await expect(figure()).toHaveTextContent(/632.000.€/);
    await userEvent.click(c.getByRole("radio", { name: "30 jours" }));
    await waitFor(() => expect(figure()).toHaveTextContent(/sur le mois d'avant/));
    await expect(canvasElement.querySelectorAll("[data-chart-bar]").length).toBe(30);
  },
};

/** Accepter un devis répond sur sa ligne et remplit un carré. */
export const Accepter: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Accepter Atelier Vega" }));
    await waitFor(() => expect(c.getByText("Accepté")).toBeVisible());
    await expect(c.getByRole("img", { name: "30 devis acceptés sur 48" })).toBeVisible();
    await expect(c.getByRole("button", { name: "Accepter Claire Fournier" })).toBeVisible();
  },
};

/** Une ligne du classement ouvre le client dans un onglet ; le fermer rend la vue d'ensemble, sans barre d'onglets. */
export const OuvrirUnClient: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /^Atelier Vega/ }));
    await waitFor(() => expect(c.getByRole("tab", { name: /Atelier Vega/ })).toHaveAttribute("aria-selected", "true"));
    await userEvent.click(c.getByRole("tab", { name: "Vue d'ensemble" }));
    await waitFor(() => expect(c.queryByRole("tab", { name: "Vue d'ensemble" })).toBeNull());
  },
};

/** Premier chargement, UI d'abord (D-427) : la barre et les titres tout de suite ; chaque bloc montre son attente. */
export const Chargement: Story = {
  args: { state: "loading" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("radio", { name: "12 mois" })).toBeVisible();
    await expect(c.getByRole("heading", { name: "Clients" })).toBeVisible();
    await expect(c.queryByRole("list", { name: "Clients par chiffre d'affaires" })).toBeNull();
  },
};

/** Relecture : tout reste affiché ; une barre de 2 px en haut du contenu (D-426). */
export const Relecture: Story = {
  args: { state: "refreshing" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-page-content]")).toHaveAttribute("aria-busy", "true");
    await expect(within(canvasElement).getByRole("list", { name: "Clients par chiffre d'affaires" })).toBeVisible();
  },
};

/** Échec du chargement de la page : message et « Réessayer ». */
export const Erreur: Story = {
  args: { state: "error" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toBeVisible();
  },
};

/** Échec d'un seul bloc : les autres restent. */
export const ErreurDUnBloc: Story = {
  args: { state: "chart-error" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Impossible de charger cette partie")).toBeVisible();
    await expect(c.getByRole("region", { name: "Clients" })).toBeVisible();
  },
};

/** Période sans données : le bloc principal dit l'absence et propose la suite ; les autres ne s'affichent pas. */
export const Vide: Story = {
  args: { state: "empty" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "30 jours" }));
    await expect(c.getByText("Aucune vente sur la période")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Voir 12 mois" }));
    await expect(c.getByRole("radio", { name: "12 mois" })).toBeChecked();
  },
};
