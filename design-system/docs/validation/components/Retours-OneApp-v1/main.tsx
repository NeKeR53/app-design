// Page de validation : cinq évolutions demandées depuis OneApp (retours d'Alexandre, 5 décembre 2026).
// Page entière (barre latérale, barre du haut, contenu), composants socle-ui de la branche uniquement, sans CSS.
// À gauche « Actuellement » (capture de OneApp), à droite « Proposition » (le composant de la branche, jouable).
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AppShell,
  Badge,
  BadgeDot,
  Button,
  createNotifications,
  DocumentViewer,
  Drawer,
  NotificationCenter,
  Page,
  PageGrid,
  PageSection,
  SearchInput,
  SegmentedControl,
  Sidebar,
  SocleProvider,
  Table,
  type TableColumn,
} from "../../../../src";
import "../../../../src/styles.css";

type QuestionId = "q1" | "q2" | "q3" | "q4" | "q5";
const questions: { id: QuestionId; title: string; summary: string; decision: string }[] = [
  {
    id: "q1",
    title: "Q1 · Recherche au centre de la barre",
    summary: "AppShell `search` : la recherche de la liste au centre de la barre du haut, entre les onglets et les actions.",
    decision: "D-531",
  },
  {
    id: "q2",
    title: "Q2 · Titre du panneau à la taille du nom de page",
    summary: "Drawer : le titre de l'objet passe de text-lg à text-md, comme le nom de la page dans la barre.",
    decision: "D-529",
  },
  {
    id: "q3",
    title: "Q3 · Aperçu en page entière",
    summary: "DocumentViewer `initialZoom=\"page\"` et bouton « Page entière » : une page tient en entier, on zoome ensuite.",
    decision: "D-527",
  },
  {
    id: "q4",
    title: "Q4 · « Tout replier » dans la ligne du titre",
    summary: "Drawer : avec un en-tête d'objet, « Tout replier » va à droite du titre, plus de ligne à part au-dessus.",
    decision: "D-528",
  },
  {
    id: "q5",
    title: "Q5 · Tableau à la largeur de ses colonnes",
    summary: "Table `width=\"content\"` : colonnes collées au nom, première colonne réglable, place libre à droite.",
    decision: "D-530",
  },
];

type Choice = "proposition" | "actuel" | "autre";
const storageKey = "validation.retours-oneapp-v1";
const loadChoices = (): Partial<Record<QuestionId, Choice>> => {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "{}");
  } catch {
    return {};
  }
};

/* ---------- Données factices ---------- */
const environments = ["Intégration", "Recette", "Préproduction", "Production"];
const containers = [
  { id: "a", name: "facturation-api", versions: ["2.5.0-rc1", "2.4.2", "2.4.1", "2.4.1"] },
  { id: "b", name: "facturation-web", versions: ["2.5.0-rc1", "2.4.2", "2.4.2", "2.4.1"] },
  { id: "c", name: "facturation-relances", versions: ["2.5.0-rc1", "2.4.2", "2.4.2", "2.4.1"] },
  { id: "d", name: "portail-web", versions: ["1.9.0-dev", "1.8.0", "1.8.0", "1.7.3"] },
  { id: "e", name: "paie-api", versions: ["12.3", "12.2", "12.2", "12.2"] },
];
const tableColumns: TableColumn[] = [
  { id: "name", label: "Conteneur", width: 280 },
  ...environments.map((label, i) => ({ id: String(i), label, width: 120 })),
];

function Actuel({ src, label }: { src: string; label: string }) {
  return (
    <PageSection framed title="Actuellement" description="Capture de OneApp aujourd'hui">
      <DocumentViewer src={src} type="image/png" label={label} height="fixed" />
    </PageSection>
  );
}

function Proposition({ children }: { children: React.ReactNode }) {
  return (
    <PageSection framed title="Proposition" description="Composant de la branche, jouable">
      {children}
    </PageSection>
  );
}

function PanelProposal() {
  return (
    <Drawer
      header={{ title: "API facturation", subtitle: "facturation › composant", status: { label: "CI en cours", tone: "running" } }}
      sections={[
        { id: "git", title: "Git", fields: [{ label: "Branche", value: "main" }, { label: "Tag", value: "v2.4.2" }] },
        { id: "ci", title: "CI", fields: [{ label: "Dernière exécution", value: "api #5001 · en cours" }] },
        {
          id: "deploiement",
          title: "Déploiement",
          fields: environments.map((label, i) => ({ label, value: containers[0].versions[i] })),
        },
        { id: "qualite", title: "Qualité", empty: "Aucun projet SonarQube lié à ce composant." },
      ]}
    />
  );
}

function Validation() {
  const [question, setQuestion] = useState<QuestionId>("q1");
  const [choices, setChoices] = useState(loadChoices);
  const [query, setQuery] = useState("");
  const current = questions.find((q) => q.id === question) ?? questions[0];
  const choose = (id: QuestionId, choice: Choice) => {
    const next = { ...choices, [id]: choice };
    setChoices(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };
  const copy = () =>
    void navigator.clipboard.writeText(
      questions
        .map((q) => `${q.id.toUpperCase()} : ${choices[q.id] === "actuel" ? "garder l'actuel" : choices[q.id] === "autre" ? "autre" : choices[q.id] ? "proposition" : "?"}`)
        .join(" ; "),
    );
  const rows = containers.filter((c) => !query || c.name.includes(query.toLowerCase()));

  let content: React.ReactNode;
  if (question === "q1")
    content = (
      <>
        <Actuel src="./actuel/recherche.png" label="Usine aujourd'hui" />
        <Proposition>
          <Table label="Conteneurs par environnement" storageId="validation-q1" density="compact" selectionMode="none" columns={tableColumns} rows={rows} width="content" renderCell={(row, col) => (col === "name" ? row.name : <Badge tone="success">{row.versions[Number(col)]}</Badge>)} />
        </Proposition>
      </>
    );
  else if (question === "q2" || question === "q4")
    content = (
      <>
        <Actuel src="./actuel/panneau.png" label="Panneau d'un composant aujourd'hui" />
        <Proposition>
          <PanelProposal />
        </Proposition>
      </>
    );
  else if (question === "q3")
    content = (
      <>
        <Actuel src="./actuel/apercu.png" label="Aperçu de la SRS aujourd'hui" />
        <Proposition>
          <DocumentViewer src="./page-a4.svg" type="image/svg+xml" label="Aperçu de la SRS" initialZoom="page" height="fixed" />
        </Proposition>
      </>
    );
  else
    content = (
      <>
        <Actuel src="./actuel/tableau.png" label="Accès aujourd'hui" />
        <Proposition>
          <Table label="Conteneurs par environnement" storageId="validation-q5" density="compact" selectionMode="none" columns={tableColumns} rows={containers} width="content" renderCell={(row, col) => (col === "name" ? row.name : <Badge tone="success">{row.versions[Number(col)]}</Badge>)} />
        </Proposition>
      </>
    );

  return (
    <AppShell
      pageTitle="Retours OneApp · socle-ui 1.54"
      views={questions.map((q) => ({ id: q.id, label: q.id.toUpperCase(), meta: choices[q.id] ? "✓" : undefined }))}
      activeView={question}
      onViewChange={(id) => setQuestion(id as QuestionId)}
      search={question === "q1" ? <SearchInput label="les conteneurs" onChange={({ text }) => setQuery(text)} /> : undefined}
      actions={
        <>
          <Button size="sm" onPress={copy}>
            Copier mes choix
          </Button>
          <NotificationCenter />
        </>
      }
      sidebar={
        <Sidebar
          selectedId={question}
          onSelectionChange={(id) => setQuestion(id as QuestionId)}
          account={<Sidebar.Account name="Validation" detail="PROPOSITION" onSettings={() => undefined} />}
        >
          <Sidebar.Section id="questions" title="Questions">
            {questions.map((q) => (
              <Sidebar.Item key={q.id} id={q.id} label={q.title} />
            ))}
          </Sidebar.Section>
        </Sidebar>
      }
      history={false}
    >
      <Page
        fill
        toolbar={
          <SegmentedControl
            label={`Décision ${current.decision}`}
            value={choices[question] ?? ""}
            onChange={(value) => choose(question, value as Choice)}
            options={[
              { value: "proposition", label: "Valider la proposition (recommandé)" },
              { value: "actuel", label: "Garder l'actuel" },
              { value: "autre", label: "Autre" },
            ]}
          />
        }
        footer={
          <span>
            <BadgeDot tone={choices[question] ? "success" : "pending"} label={choices[question] ? "Choix fait" : "À décider"} /> {current.title} — {current.summary} ({current.decision})
          </span>
        }
      >
        <PageGrid columns={2}>{content}</PageGrid>
      </Page>
    </AppShell>
  );
}

const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <StrictMode>
      <SocleProvider density="desktop" storageKey="validation-retours-oneapp" notifications={createNotifications()}>
        <Validation />
      </SocleProvider>
    </StrictMode>,
  );
