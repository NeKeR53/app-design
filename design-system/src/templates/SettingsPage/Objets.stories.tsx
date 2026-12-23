import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { AccessChips } from "../../components/AccessList/AccessChips";
import { AccessList, type AccessOwner } from "../../components/AccessList/AccessList";
import { Button } from "../../components/Button/Button";
import { CheckTiles } from "../../components/CheckTiles/CheckTiles";
import { FolderCards, type FolderCard } from "../../components/FolderCards/FolderCards";
import { IconButton } from "../../components/IconButton/IconButton";
import { KeyForm } from "../../components/KeyForm/KeyForm";
import { ProgramCards, type ProgramCard } from "../../components/ProgramCards/ProgramCards";
import { ProgramList, type Program } from "../../components/ProgramList/ProgramList";
import { TileGrid, type GridTile } from "../../components/TileGrid/TileGrid";
import { Toggle } from "../../components/Toggle/Toggle";
import { BookOpen, FileImage, FileText, Folder, GitPullRequest, LinkIcon, Mic, Pencil, Plus, RefreshCw, Settings2 } from "../../icons";
import type { Thing } from "../../lib/thing";
import { SocleProvider } from "../../provider/SocleProvider";
import { SettingsPage, type ItemSetting, type SettingsCategory } from "./SettingsPage";

/* Les comptes, les modules, les dossiers, les accès et les programmes dans les Réglages (D-846 à D-850). */

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  users: icon("M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.2a4 4 0 0 1 0 7.6M22 21v-2a4 4 0 0 0-3-3.9"),
  mail: icon("M3 5h18v14H3zM3 7l9 6 9-6"),
  calendar: icon("M4 5h16v16H4zM8 3v4M16 3v4M4 10h16"),
  ticket: icon("M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM13 7v10"),
  key: icon("M14 10a4 4 0 1 0-4 4l1-1h2v-2h2zM10 14l-6 6v-3l5-5"),
  trash: icon("M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"),
  box: icon("M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10"),
  shield: icon("M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"),
  plug: icon("M7 13l4 4-3 3a3 3 0 0 1-4-4zM17 11l-4-4 3-3a3 3 0 0 1 4 4zM3 21l1.5-1.5M19.5 4.5 21 3M10 14l1.5-1.5M12.5 11.5 14 10"),
  cpu: icon("M6 6h12v12H6zM10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"),
  spark: icon("M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"),
};
const M = {
  devis: { id: "devis", label: "Devis", icon: <FileText />, hue: "teal" },
  reunions: { id: "reunions", label: "Réunions", icon: <Mic />, hue: "violet" },
  photos: { id: "photos", label: "Photos", icon: <FileImage />, hue: "pink" },
  clients: { id: "clients", label: "Clients", icon: I.users, hue: "blue" },
  courrier: { id: "courrier", label: "Courrier", icon: I.mail, hue: "blue" },
  agenda: { id: "agenda", label: "Agenda", icon: I.calendar, hue: "orange" },
  histoires: { id: "histoires", label: "Histoires", icon: <BookOpen />, hue: "orange" },
} satisfies Record<string, Thing>;

const meta: Meta = { title: "Gabarits/SettingsPage/Objets", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

function Frame({ category, width }: { category: Omit<SettingsCategory, "id">; width?: number }) {
  return (
    <SocleProvider platform={width ? "web" : "windows"} color="tinted" storageKey="objets" windowControls={{ onMinimize: fn(), onToggleMaximize: fn(), onClose: fn(), isMaximized: false }}>
      <div className={width ? "h-150 border border-line" : "fixed inset-0"} {...(width ? { style: { width } } : {})}>
        <SettingsPage groups={[{ id: "g", categories: [{ id: "one", ...category }] }]} selectedId="one" onBack={fn()} />
      </div>
    </SocleProvider>
  );
}

/** En étroit, le menu est seul d'abord : on ouvre la rubrique. */
const opened =
  (name: string) =>
  async ({ canvasElement }: { canvasElement: HTMLElement }) =>
    userEvent.click(within(canvasElement).getByRole("button", { name }));

/* ---------- Comptes ---------- */

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

interface Account {
  id: string;
  service: string;
  name: string;
  icon: ReactNode;
  hue: NonNullable<Thing["hue"]>;
  usedBy: Thing[];
  said?: string;
  error?: string;
  canTest?: boolean;
}
const ACCOUNTS: Account[] = [
  { id: "g1", service: "Google", name: "Personnel", icon: I.mail, hue: "blue", usedBy: [M.courrier, M.agenda], said: "Vérifié ce matin", canTest: true },
  { id: "g2", service: "Google", name: "Atelier", icon: I.mail, hue: "blue", usedBy: [M.courrier], said: "Vérifié ce matin", canTest: true },
  { id: "cadre", service: "Cadre photo", name: "Salon", icon: <FileImage />, hue: "pink", usedBy: [M.photos], said: "Vérifié lundi", canTest: true },
  { id: "ia", service: "Service d'IA", name: "Clé", icon: I.key, hue: "orange", usedBy: [] },
];
const BROKEN: Account[] = [
  { id: "forge", service: "Forge", name: "Équipe", icon: <GitPullRequest />, hue: "steel", usedBy: [M.devis], error: "La clé n'est plus acceptée", canTest: true },
  { id: "billets", service: "Billets", name: "Voyages", icon: I.ticket, hue: "teal", usedBy: [], error: "Clé d'un autre ordinateur : à saisir ici", canTest: true },
];

function Accounts({ start, width }: { start: Account[]; width?: number }) {
  const [accounts, setAccounts] = useState(start);
  const [opened, setOpened] = useState<string | null>(null);
  const put = (id: string, change: Partial<Account>) => setAccounts((list) => list.map((a) => (a.id === id ? { ...a, ...change } : a)));
  const settings = accounts.map((a): ItemSetting => {
    const name = `${a.service} ${a.name}`;
    return {
      type: "item",
      id: a.id,
      label: a.service,
      detail: a.name,
      icon: a.icon,
      hue: a.hue,
      usedBy: a.usedBy,
      ...(a.error ? { error: a.error } : a.said ? { status: { text: a.said, tone: "success" as const } } : {}),
      ...(a.error || opened === a.id
        ? {
            below: (
              <KeyForm
                label={`Clé de ${name}`}
                placeholder="Nouvelle clé"
                submitLabel="Essayer et garder"
                autoFocus={opened === a.id}
                onSubmit={async (key) => {
                  await wait(80);
                  if (key === "non") throw new Error("Cette clé est refusée");
                  put(a.id, { error: "", said: "Répond en 104 ms" });
                  setOpened(null);
                }}
              />
            ),
          }
        : {}),
      actions: [
        ...(a.canTest && !a.error ? [{ id: "test", label: "Tester", icon: I.plug, primary: true, onPress: async () => { await wait(60); put(a.id, { said: "Répond en 120 ms" }); } }] : []),
        ...(a.error ? [] : [{ id: "key", label: "Changer la clé", icon: <Pencil />, onPress: () => setOpened((id) => (id === a.id ? null : a.id)) }]),
        { id: "remove", label: "Supprimer", icon: I.trash, danger: true, onPress: () => setAccounts((list) => list.filter((x) => x.id !== a.id)) },
      ],
    };
  });
  return <Frame {...(width ? { width } : {})} category={{ label: "Comptes", icon: I.key, actions: [{ id: "add", label: "Ajouter", icon: <Plus />, primary: true, onPress: fn() }], sections: [{ id: "accounts", settings, filterLabel: "Trouver un compte" }] }} />;
}

const row = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-setting="${id}"]`)!;

/** Chaque compte dit où il en est, et qui s'en sert. */
export const Comptes: Story = {
  render: () => <Accounts start={ACCOUNTS} />,
  play: async ({ canvasElement }) => {
    const g1 = within(row(canvasElement, "g1"));
    await waitFor(() => expect(g1.getByRole("img", { name: /Courrier et Agenda/ })).toBeVisible());
    // Tous les boutons se voient, sans menu « … ».
    await expect(within(canvasElement).queryByRole("button", { name: /Plus d'actions/ })).toBeNull();
    await userEvent.click(g1.getByRole("button", { name: "Tester" }));
    await waitFor(() => expect(g1.getByText("Répond en 120 ms")).toBeVisible());
    // Changer la clé s'ouvre sous la ligne, le champ prêt.
    await userEvent.click(g1.getByRole("button", { name: /Changer la clé/ }));
    await waitFor(() => expect(g1.getByLabelText("Clé de Google Personnel", { selector: "input" })).toHaveFocus());
    await userEvent.click(g1.getByRole("button", { name: /Changer la clé/ }));
    await waitFor(() => expect(g1.queryByLabelText("Clé de Google Personnel", { selector: "input" })).toBeNull());
  },
};

/** Une clé refusée se remplace sous la ligne ; aucun champ ne prend le focus à l'ouverture. */
export const ComptesARefaire: Story = {
  render: () => <Accounts start={[...BROKEN, ...ACCOUNTS]} />,
  play: async ({ canvasElement }) => {
    const forge = within(row(canvasElement, "forge"));
    await waitFor(() => expect(forge.getByText("La clé n'est plus acceptée")).toBeVisible());
    const field = forge.getByLabelText("Clé de Forge Équipe", { selector: "input" });
    await expect(field).not.toHaveFocus();
    // Le champ s'aligne sur le nom.
    await expect(Math.abs(field.closest("form")!.getBoundingClientRect().left - forge.getByText("Forge").getBoundingClientRect().left)).toBeLessThan(1);
    await userEvent.type(field, "non{Enter}");
    await waitFor(() => expect(forge.getByText("Cette clé est refusée")).toBeVisible());
    await userEvent.clear(field);
    await userEvent.type(field, "oui{Enter}");
    await waitFor(() => expect(forge.getByText("Répond en 104 ms")).toBeVisible());
    await expect(forge.queryByText("La clé n'est plus acceptée")).toBeNull();
    // Le second compte se trouve par son nom complet.
    await userEvent.type(within(canvasElement).getByRole("searchbox"), "atelier");
    await expect(await within(canvasElement).findByRole("button", { name: /Google · Atelier/ })).toBeVisible();
    await userEvent.clear(within(canvasElement).getByRole("searchbox"));
  },
};
export const ComptesEtroits: Story = { render: () => <Accounts start={[...BROKEN, ...ACCOUNTS]} width={440} />, play: opened("Comptes") };

/** Au-delà de 12 lignes, un champ filtre sur place. */
export const BeaucoupDeComptes: Story = {
  render: () => <Accounts start={Array.from({ length: 15 }, (_, i) => ({ id: `c${i}`, service: i % 2 ? "Forge" : "Google", name: `Compte ${i + 1}`, icon: I.key, hue: "steel" as const, usedBy: [], said: "Vérifié hier", canTest: true }))} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const field = c.getByRole("searchbox", { name: "Trouver un compte" });
    await userEvent.type(field, "compte 15");
    await waitFor(() => expect(canvasElement.querySelectorAll("[data-setting]")).toHaveLength(1));
    await userEvent.type(field, "x");
    await waitFor(() => expect(c.getByText("Aucun résultat")).toBeVisible());
    await userEvent.clear(field);
    await waitFor(() => expect(canvasElement.querySelectorAll("[data-setting]")).toHaveLength(15));
  },
};

/* ---------- Skills ---------- */

const SKILLS = [
  { id: "style", label: "Écrire dans votre style", usedBy: [M.courrier], from: "Le vôtre", on: true },
  { id: "reunion", label: "Préparer une réunion", usedBy: [M.agenda], from: "La place", on: true },
  { id: "ticket", label: "Écrire un ticket clair", usedBy: [{ id: "t", label: "Tickets", icon: I.ticket, hue: "violet" as const }], from: "Équipe", on: true },
  { id: "pdf", label: "Lire et remplir un PDF", usedBy: [M.photos, M.courrier], from: "La place", on: true },
  { id: "tableur", label: "Créer un tableur", usedBy: [], from: "La place", on: false },
];
function SkillsPage() {
  const [on, setOn] = useState(() => new Set(SKILLS.filter((s) => s.on).map((s) => s.id)));
  const settings = SKILLS.map((s): ItemSetting => ({
    type: "item",
    id: s.id,
    label: s.label,
    usedBy: s.usedBy,
    status: { text: s.from },
    toggle: {
      value: on.has(s.id),
      onChange: async (value) => {
        if (s.id === "pdf") throw new Error("Le fichier est protégé");
        setOn((set) => {
          const next = new Set(set);
          if (value) next.add(s.id);
          else next.delete(s.id);
          return next;
        });
      },
    },
    actions: [
      { id: "open", label: "Ouvrir", icon: <FileText />, onPress: fn() },
      { id: "remove", label: "Retirer", icon: I.trash, danger: true, confirm: false, onPress: fn() },
    ],
  }));
  return <Frame category={{ label: "Skills", icon: I.spark, sections: [{ id: "skills", settings, filterLabel: "Trouver un skill" }] }} />;
}
export const Skills: Story = {
  render: () => <SkillsPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const style = c.getByRole("switch", { name: "Écrire dans votre style" });
    await userEvent.click(style);
    await waitFor(() => expect(style).not.toBeChecked());
    await userEvent.click(style);
    // Refusé par l'app : l'interrupteur revient.
    const pdf = c.getByRole("switch", { name: "Lire et remplir un PDF" });
    await userEvent.click(pdf);
    await waitFor(() => expect(pdf).toBeChecked());
    // Ce qui suit les noms s'aligne.
    const lefts = [...canvasElement.querySelectorAll('[data-setting] [role="img"]')].map((e) => Math.round(e.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
  },
};

/* ---------- Modules ---------- */

function ModulesPage({ width }: { width?: number }) {
  const [progress, setProgress] = useState<number>();
  const [isDone, setDone] = useState(false);
  const tiles: GridTile[] = [
    { ...M.devis, onPress: fn(), ...(progress === undefined ? (isDone ? {} : { action: { label: "Mettre à jour", icon: <RefreshCw />, onPress: () => { setProgress(40); setTimeout(() => { setProgress(undefined); setDone(true); }, 400); } } }) : { progress }) },
    { ...M.reunions, onPress: fn(), action: { label: "Finir", icon: <Settings2 />, onPress: fn() } },
    { ...M.photos, onPress: fn(), action: { label: "Finir", icon: <Settings2 />, onPress: fn() } },
    ...[M.clients, M.courrier, M.agenda, M.histoires].map((m) => ({ ...m, onPress: fn() })),
  ];
  return (
    <Frame
      {...(width ? { width } : {})}
      category={{ label: "Modules", icon: I.box, tabs: [{ id: "in", label: "Installés" }, { id: "more", label: "Découvrir" }], sections: [{ id: "tiles", tab: "in", content: <TileGrid label="Modules installés" tiles={tiles} filterLabel="Trouver un module" /> }, { id: "wait", tab: "more", content: <TileGrid label="Modules à découvrir" tiles={[]} loading={6} /> }] }}
    />
  );
}
export const Modules: Story = {
  render: () => <ModulesPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Mettre à jour, Devis" }));
    await expect(await c.findByRole("progressbar", { name: "Devis" })).toBeVisible();
    await waitFor(() => expect(c.queryByRole("progressbar", { name: "Devis" })).toBeNull());
  },
};
export const ModulesEtroits: Story = { render: () => <ModulesPage width={440} />, play: opened("Modules") };

export const Agents: Story = {
  render: () => (
    <Frame
      category={{
        label: "Agents",
        icon: I.cpu,
        actions: [{ id: "new", label: "Nouvel agent", icon: <Plus />, primary: true, onPress: fn() }],
        sections: [
          {
            id: "agents",
            content: (
              <TileGrid
                look="cards"
                label="Vos agents"
                tiles={[
                  { ...M.courrier, label: "Mails", detail: "Trie et prépare les réponses", onPress: fn() },
                  { ...M.agenda, detail: "Tient les rendez-vous", onPress: fn() },
                  { id: "t", label: "Tickets", icon: I.ticket, hue: "violet", detail: "Dit ce qui bloque", onPress: fn() },
                  { ...M.photos, detail: "Range l'album et le cadre", onPress: fn() },
                ]}
              />
            ),
          },
        ],
      }}
    />
  ),
};

/* ---------- Espaces ---------- */

function SpacesPage({ width }: { width?: number }) {
  const [names, setNames] = useState<Record<string, string>>({ maison: "Maison", asso: "Association", essais: "Essais" });
  const [current, setCurrent] = useState("maison");
  const make = (id: string, detail: string, hue: NonNullable<Thing["hue"]>, contents: Thing[]): FolderCard => ({
    id,
    label: names[id]!,
    detail,
    hue,
    contents,
    isCurrent: current === id,
    onOpen: () => setCurrent(id),
    onRename: (name) => setNames((n) => ({ ...n, [id]: name })),
    actions: (
      <>
        {current === id ? <Button>Fermer</Button> : <Button onPress={() => setCurrent(id)}>Ouvrir</Button>}
        <IconButton icon={<Folder />} label={`Voir le dossier de ${names[id]}`} />
        {current !== id && <IconButton icon={I.trash} label={`Mettre ${names[id]} à la corbeille`} />}
      </>
    ),
  });
  const folders = [make("maison", "Documents", "blue", [M.devis, M.clients, M.courrier, M.agenda, M.photos, M.histoires]), make("asso", "Documents", "green", [M.agenda, M.courrier]), make("essais", "Bureau", "orange", [M.histoires])];
  return (
    <Frame
      {...(width ? { width } : {})}
      category={{ label: "Espaces", icon: <Folder />, actions: [{ id: "open", label: "Ouvrir un dossier", icon: <Folder />, onPress: fn() }, { id: "new", label: "Nouvel espace", icon: <Plus />, primary: true, onPress: fn() }], sections: [{ id: "spaces", content: <FolderCards label="Vos espaces" folders={folders} /> }] }}
    />
  );
}
export const Espaces: Story = {
  render: () => <SpacesPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Ouvrir Association" }));
    await expect(await c.findByRole("button", { name: "Association, Ouvert" })).toBeVisible();
    await userEvent.click(c.getByText("Essais"));
    const field = await c.findByRole("textbox", { name: /Nom/ });
    await userEvent.clear(field);
    await userEvent.type(field, "Brouillons{Enter}");
    await expect(await c.findByRole("button", { name: "Ouvrir Brouillons" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Ouvrir Maison" }));
  },
};
export const EspacesEtroits: Story = { render: () => <SpacesPage width={440} />, play: opened("Espaces") };

/* ---------- Accès ---------- */

const RIGHTS: { owner: Thing; list: [id: string, label: string, kind: "cle" | "dossier" | "module" | "micro", writes?: boolean][] }[] = [
  { owner: M.devis, list: [["f", "Forge · Équipe", "cle"], ["fa", "Factures", "dossier", true], ["c", "Clients", "module"]] },
  { owner: M.courrier, list: [["g1", "Google · Personnel", "cle"], ["g2", "Google · Atelier", "cle"], ["p", "Pièces jointes", "dossier", true]] },
  { owner: M.reunions, list: [["a", "Agenda", "module"], ["cr", "Comptes rendus", "dossier", true], ["m", "Micro", "micro"]] },
  { owner: M.photos, list: [["s", "Cadre photo · Salon", "cle"], ["i", "Images", "dossier", false]] },
];
const KIND = { cle: I.key, dossier: <Folder />, module: I.box, micro: <Mic /> };
function AccessPage({ width }: { width?: number }) {
  const [gone, setGone] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const owners = RIGHTS.map(
    ({ owner, list }): AccessOwner => ({
      ...owner,
      accesses: list
        .filter(([id]) => !gone.includes(owner.id + id))
        .map(([id, label, kind, writes]) => {
          const key = owner.id + id;
          const isWriting = flipped.includes(key) ? !writes : writes;
          return {
            id,
            label,
            icon: KIND[kind],
            onRemove: () => setGone((l) => [...l, key]),
            ...(kind === "dossier" ? { mode: { label: isWriting ? "lit et écrit" : "lit", onPress: () => setFlipped((l) => (l.includes(key) ? l.filter((x) => x !== key) : [...l, key])) } } : {}),
          };
        }),
    }),
  );
  return <Frame {...(width ? { width } : {})} category={{ label: "Accès", icon: I.shield, sections: [{ id: "access", content: <AccessList label="Ce que chaque module peut toucher" owners={owners} /> }] }} />;
}
export const Acces: Story = {
  render: () => <AccessPage />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Images, lit" }));
    await expect(await c.findByRole("button", { name: "Images, lit et écrit" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Images, lit et écrit" }));
    // Retirer au clavier : le focus passe à l'accès suivant.
    c.getByRole("button", { name: "Retirer Forge · Équipe à Devis" }).focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(c.queryByText("Forge · Équipe")).toBeNull());
    await waitFor(() => expect(c.getByRole("button", { name: "Retirer Factures à Devis" })).toHaveFocus());
  },
};
export const AccesEtroits: Story = { render: () => <AccessPage width={440} />, play: opened("Accès") };

/* ---------- Programmes ---------- */

function Engine({ id, models, start }: { id: string; models: string[]; start: string[] }) {
  const [on, setOn] = useState(start);
  return <CheckTiles size="sm" hideLabel label={`Modèles de ${id}`} options={models.map((m) => ({ id: m, label: m }))} value={on} onChange={(next) => next.length > 0 && setOn(next)} />;
}
const LETTER = (l: string) => <span className="text-md font-semibold">{l}</span>;
const ENGINES: ProgramCard[] = [
  { id: "a", label: "Programme A", icon: LETTER("A"), hue: "orange", version: "2.1.3", state: "ready", content: <Engine id="A" models={["Grand 5", "Moyen 5", "Petit 4", "Ancien"]} start={["Grand 5", "Moyen 5", "Petit 4"]} />, footer: <Toggle defaultSelected>Peut lire les données secrètes</Toggle> },
  { id: "b", label: "Programme B", icon: LETTER("B"), hue: "steel", version: "0.169.0", state: "ready", content: <Engine id="B" models={["B grand", "B rapide"]} start={["B grand", "B rapide"]} />, footer: <Toggle>Peut lire les données secrètes</Toggle> },
  { id: "c", label: "Programme C", icon: LETTER("C"), hue: "violet", state: "setup", command: "programme-c auth login", onCheck: () => wait(60) },
];
export const Moteurs: Story = { render: () => <Frame category={{ label: "Modèles", icon: I.cpu, sections: [{ id: "engines", content: <ProgramCards label="Programmes d'IA" programs={ENGINES} /> }] }} /> };
export const MoteursAPreparer: Story = {
  render: () => (
    <Frame
      category={{
        label: "Modèles",
        icon: I.cpu,
        sections: [
          {
            id: "engines",
            content: (
              <ProgramCards
                label="Programmes d'IA"
                programs={[
                  { id: "a", label: "Programme A", icon: LETTER("A"), hue: "orange", state: "checking" },
                  { id: "b", label: "Programme B", icon: LETTER("B"), hue: "steel", state: "missing", onOpenSite: fn() },
                  { id: "c", label: "Programme C", icon: LETTER("C"), hue: "violet", state: "unreachable", onCheck: () => wait(60) },
                ]}
              />
            ),
          },
        ],
      }}
    />
  ),
};

const PROGRAMS: Program[] = [
  { id: "exiftool", label: "exiftool", state: "missing", command: "winget install exiftool", onCheck: () => wait(60), onChoose: fn() },
  { id: "ffmpeg", label: "ffmpeg", state: "outdated", version: "4.2", needed: "6", command: "winget upgrade ffmpeg", onCheck: () => wait(60) },
  { id: "pandoc", label: "pandoc", state: "ready", version: "3.6" },
  { id: "forge", label: "forge", state: "ready", version: "0.9.2", onReset: fn() },
  { id: "jq", label: "jq", state: "checking" },
];
const modulePage = (width?: number) => (
  <Frame
    {...(width ? { width } : {})}
    category={{
      label: "Modules",
      icon: I.box,
      page: { id: "photos", title: "Photos", icon: <FileImage />, hue: "pink", backLabel: "Tous les modules", onBack: fn() },
      sections: [
        { id: "accounts", title: "Ses comptes", content: <AccessChips label="Ses comptes" accesses={[{ id: "s", label: "Cadre photo · Salon", icon: <FileImage />, onPress: fn(), status: { tone: "success" } }, { id: "f", label: "Forge · Équipe", icon: <LinkIcon />, onPress: fn(), status: { tone: "danger", text: "À refaire" } }]} /> },
        { id: "rights", title: "Ce qu'il peut toucher", content: <AccessChips label="Ce qu'il peut toucher" accesses={[{ id: "i", label: "Images", icon: <Folder /> }]}><Button icon={I.shield}>Changer</Button></AccessChips> },
        { id: "programs", title: "Les programmes qu'il lance", content: <ProgramList label="Les programmes qu'il lance" programs={PROGRAMS} /> },
      ],
    }}
  />
);
export const PageDunModule: Story = {
  render: () => modulePage(),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Version 4.2, il faut la 6")).toBeVisible());
    await expect(c.getByRole("button", { name: "Copier winget install exiftool" })).toBeVisible();
    await expect(c.queryByRole("button", { name: "Choisir le programme, ffmpeg" })).toBeNull();
  },
};
export const PageDunModuleEtroite: Story = { render: () => modulePage(440), play: opened("Modules") };
