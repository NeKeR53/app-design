import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import type { Key, SortDescriptor } from "react-aria-components";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Table, type TableColumn } from "./Table";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { BadgeDot } from "../Badge/Badge";
import { MoreHorizontal, Pencil } from "../../icons";
import { Doc } from "../../../.storybook/story-icons";

const meta: Meta = {
  title: "Composants/Table",
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("storybook:table")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj;
const body = () => within(document.body);

/** Appui long au doigt : `pointerdown` tactile, 600 ms d'attente, puis `pointerup` (D-007). */
async function longPress(el: Element) {
  const r = el.getBoundingClientRect();
  const init = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, clientX: r.left + 10, clientY: r.top + r.height / 2 };
  el.dispatchEvent(new PointerEvent("pointerdown", { ...init, buttons: 1 }));
  await new Promise((done) => setTimeout(done, 600));
  el.dispatchEvent(new PointerEvent("pointerup", init));
}

interface Docu { id: string; name: string; owner: string; date: string; size: number }
const ROWS: Docu[] = [
  ["Rapport trimestriel des ventes de la région Sud-Ouest et analyse des écarts", "Camille Martin", "2026-11-21", 4200],
  ["Budget 2027", "Louis Bernard", "2026-11-20", 860],
  ["Compte rendu de la réunion d'équipe", "", "2026-11-18", 120],
  ["Contrat cadre fournisseur", "Camille Martin", "2026-11-12", 1530],
  ["Remboursement de repas client", "Hugo Petit", "2026-11-03", 340],
].map(([name, owner, date, size], i) => ({ id: `r${i}`, name: name as string, owner: owner as string, date: date as string, size: size as number }));
const COLS: TableColumn[] = [
  { id: "name", label: "Nom", sortable: true },
  { id: "owner", label: "Responsable", width: 160, sortable: true },
  { id: "date", label: "Modifié le", width: 120, sortable: true },
  { id: "size", label: "Taille", width: 96, align: "end", sortable: true },
];
const onOpen = fn();

function Demo(props: { isLoading?: boolean; hasError?: boolean; terms?: string[]; rows?: Docu[] }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: "date", direction: "descending" });
  const [sel, setSel] = useState<Set<Key>>(new Set());
  const rows = useMemo(() => {
    const r = [...(props.rows ?? ROWS)];
    const c = sort.column as keyof Docu;
    r.sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (sort.direction === "ascending" ? 1 : -1));
    return r;
  }, [sort, props.rows]);
  return (
    <div className="flex h-[420px] flex-col p-4">
      <output data-testid="sel" className="mb-2 text-sm text-fg-3">{[...sel].join(",")}</output>
      <Table
        label="Documents"
        columns={COLS}
        rows={rows}
        rowIcon={() => <Doc />}
        renderCell={(r, c) => (c === "size" ? `${r.size >= 1000 ? (r.size / 1000).toFixed(1).replace(".", ",") + " Mo" : r.size + " Ko"}` : String(r[c as keyof Docu]))}
        selectionMode="multiple"
        onSelectionChange={setSel}
        sortDescriptor={sort}
        onSortChange={setSort}
        onAction={onOpen}
        rowActions={() => [{ icon: <MoreHorizontal />, label: "Plus d'actions", menu: <><DropdownMenu.Item label="Renommer" /><DropdownMenu.Item label="Supprimer" danger /></> }]}
        {...(props.isLoading ? { isLoading: true } : {})}
        {...(props.hasError ? { hasError: true, onRetry: () => {} } : {})}
        {...(props.terms ? { searchTerms: props.terms, onClearSearch: () => {} } : {})}
      />
    </div>
  );
}

export const ParDefaut: Story = { render: () => <Demo /> };
export const PremierChargement: Story = { render: () => <Demo isLoading rows={[]} /> };
/** Rechargement : la barre de 2 px se pose en haut sans prendre de place ; le tableau ne bouge pas (D-602). */
export const Rechargement: Story = {
  render: () => <Demo isLoading terms={["remb"]} />,
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector<HTMLElement>("[data-reload-bar]")!;
    await expect(bar.getBoundingClientRect().height).toBe(2);
    await expect(bar.parentElement!.getBoundingClientRect().height).toBe(0);
  },
};
export const ErreurRechargement: Story = { render: () => <Demo hasError /> };
export const AucunResultat: Story = { render: () => <Demo rows={[]} terms={["zzz", "hugo"]} /> };

/** Clic : sélection ; double-clic ou Entrée : ouverture (layout-rules, D-021). */
export const Selection: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /Budget 2027/ });
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-selected", "true");
    await userEvent.dblClick(row);
    await expect(onOpen).toHaveBeenCalled();
  },
};

/** Tri par en-tête, avec flèche ; mémorisé (D-007). */
export const Tri: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const col = c.getByRole("columnheader", { name: /Nom/ });
    await userEvent.click(col);
    await expect(col).toHaveAttribute("aria-sort", "ascending");
    await expect(c.getAllByRole("row")[1]).toHaveTextContent("Budget 2027");
    await expect(localStorage.getItem("storybook:table:Documents:sort")).toContain("name");
  },
};

/** Cases au survol ; toutes visibles dès que plusieurs lignes sont cochées (D-065). */
export const SelectionMultiple: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // La case de l'en-tête et celles des lignes sont centrées en hauteur dans leur cellule (D-594).
    for (const input of c.getAllByRole("checkbox")) {
      const box = input.closest("label")!.getBoundingClientRect();
      const cell = input.closest("th, td, [role=columnheader], [role=gridcell]")!.getBoundingClientRect();
      await expect(Math.abs(box.top - cell.top - (cell.bottom - box.bottom))).toBeLessThanOrEqual(1);
    }
    await userEvent.click(c.getByRole("checkbox", { name: "Tout sélectionner" }));
    await waitFor(() => expect(within(canvasElement).getByTestId("sel").textContent?.split(",")).toHaveLength(ROWS.length));
  },
};

/** Clic droit sur une ligne : le menu « … » (D-066). */
export const ActionsDeLigne: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const cell = within(c.getByRole("row", { name: /Budget 2027/ })).getAllByRole("rowheader")[0]!;
    cell.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Renommer" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

/** Les actions de ligne sont nommées avec la ligne ; Maj+F10 ouvre le menu « … » (Table.spec.md). */
export const ActionsAuClavier: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /Budget 2027/ });
    await userEvent.click(within(row).getAllByRole("rowheader")[0]!);
    await expect(within(row).getByRole("button", { name: "Plus d'actions pour Budget 2027" })).toBeVisible();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Renommer" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

/** Sans sélection, les actions suivent la même règle : visibles au survol et au focus clavier de la ligne (D-066, D-462). */
const onRestore = fn();
export const ActionsSansSelection: Story = {
  render: () => (
    <div className="p-4">
      <Table<Docu>
        label="Sauvegardes"
        selectionMode="none"
        columns={[{ id: "name", label: "Nom" }, { id: "date", label: "Date", width: 120 }]}
        rows={ROWS.slice(0, 3)}
        renderCell={(row, col) => (col === "name" ? row.name : row.date)}
        rowActions={(row) => [{ icon: <Doc />, label: "Restaurer", onPress: () => onRestore(row.id) }]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    onRestore.mockClear();
    const row = c.getByRole("row", { name: /Budget 2027/ });
    const action = () => row.querySelector<HTMLElement>('[aria-label="Restaurer Budget 2027"]');
    await expect(action()).toBeNull();
    // Clavier : Tab va à la première ligne, les flèches atteignent le bouton, Entrée l'active.
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    const first = c.getByRole("row", { name: /Rapport trimestriel/ });
    for (let i = 0; i < 6 && !first.contains(document.activeElement); i += 1) await userEvent.keyboard("{ArrowDown}");
    const restore = first.querySelector<HTMLElement>('[aria-label^="Restaurer Rapport"]');
    for (let i = 0; i < 5 && document.activeElement !== restore; i += 1) await userEvent.keyboard("{ArrowRight}");
    await expect(restore).toHaveFocus();
    await expect(restore).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(onRestore).toHaveBeenLastCalledWith("r0");
  },
};

/** Tactile : un appui long ouvre le menu « … » de la ligne, sans l'ouvrir (D-066, D-007). */
export const AppuiLong: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    onOpen.mockClear();
    await longPress(within(c.getByRole("row", { name: /Budget 2027/ })).getAllByRole("rowheader")[0]!);
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Renommer" })).toBeVisible());
    await new Promise((done) => setTimeout(done, 150));
    await expect(onOpen).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
  },
};

/** États des résultats (D-084 à D-087). */
export const EtatsDesResultats: Story = {
  render: () => (
    <div>
      <div data-testid="a"><Demo isLoading rows={[]} /></div>
      <div data-testid="b"><Demo isLoading terms={["remb"]} /></div>
      <div data-testid="c"><Demo hasError /></div>
      <div data-testid="d"><Demo rows={[]} terms={["zzz"]} /></div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(within(c.getByTestId("a")).queryAllByRole("row")).toHaveLength(2);
    await expect(within(c.getByTestId("b")).getByRole("progressbar")).toBeInTheDocument();
    await expect(within(c.getByTestId("b")).getAllByText("Remb")[0]!.tagName).toBe("B");
    await expect(within(c.getByTestId("c")).getByRole("alert")).toHaveTextContent("Résultats non mis à jour");
    await expect(within(c.getByTestId("d")).getByText(/Aucun résultat pour/)).toHaveTextContent("« zzz »");
  },
};

/** Largeur mémorisée et double-clic : largeur par défaut (D-067).
 * Le glisser est vérifié à la vraie souris dans Storybook : la souris simulée des tests ne le déclenche pas. */
export const Redimension: Story = {
  beforeEach: () => {
    localStorage.setItem("storybook:table:Documents:widths", JSON.stringify({ owner: 260 }));
  },
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const col = c.getByRole("columnheader", { name: /Responsable/ });
    await waitFor(() => expect(Math.round(col.getBoundingClientRect().width)).toBe(260));
    await userEvent.dblClick(col.querySelector<HTMLElement>(".cursor-col-resize")!);
    await waitFor(() => expect(Math.round(c.getByRole("columnheader", { name: /Responsable/ }).getBoundingClientRect().width)).toBe(160));
  },
};

/* ---------- Table dense (D-270 à D-277) ---------- */
interface Variable { id: string; service: string; name: string; value: string; state: "success" | "danger" | "warning"; modified: string; path: string }
const VARS: Variable[] = [
  ["Paiements", "API_KEY", "", "danger", "il y a 2 h"],
  ["Paiements", "WEBHOOK_SECRET", "whsec-…9a", "success", "hier"],
  ["Courriels", "SMTP_HOST", "smtp.exemple.fr", "success", "3 nov."],
  ["Paiements", "TIMEOUT_MS", "3000", "success", "12 nov."],
  ["Archives", "LEGACY_URL", "https://ancien.exemple.fr/api/v1", "warning", "2 sept."],
].map(([service, name, value, state, modified], i) => ({ id: `v${i}`, service: service!, name: name!, value: value!, state: state as Variable["state"], modified: modified!, path: `config/${service!.toLowerCase()}.env` }));
const VAR_COLS: TableColumn[] = [
  { id: "name", label: "Nom" },
  { id: "value", label: "Valeur", width: 180 },
  { id: "state", label: "État", width: 48 },
  { id: "modified", label: "Dernière modification", width: 96 },
];
const STATE_LABEL = { success: "Défini", danger: "Manquant", warning: "Obsolète" };

function Dense(props: { density?: "compact"; group?: boolean; double?: boolean; inline?: boolean; collapsed?: string[] }) {
  const [sel, setSel] = useState<Set<Key>>(new Set());
  return (
    <div className="flex h-[420px] flex-col p-4">
      <output data-testid="sel" className="mb-2 text-sm text-fg-3">{[...sel].join(",")}</output>
      <Table
        label="Variables"
        columns={VAR_COLS}
        rows={VARS}
        // Un état se dit par une pastille dans la case, pas par un fond (D-276).
        renderCell={(r, c) => (c === "state" ? <BadgeDot tone={r.state} label={STATE_LABEL[r.state]} /> : String(r[c as keyof Variable]))}
        selectionMode="multiple"
        onSelectionChange={setSel}
        onAction={onOpen}
        {...(props.density ? { density: props.density } : {})}
        {...(props.group ? { groupBy: (r: Variable) => r.service } : {})}
        {...(props.collapsed ? { defaultCollapsedGroups: props.collapsed } : {})}
        {...(props.double || props.inline ? { rowDescription: (r: Variable) => r.path } : {})}
        {...(props.double ? { rowDescriptionPlacement: "below" as const } : {})}
      />
    </div>
  );
}

const height = (el: Element) => Math.round(el.getBoundingClientRect().height);

/** Densité compacte : lignes de 25 px, en-tête de 28 px (D-271). */
export const Compacte: Story = {
  render: () => <Dense density="compact" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(height(c.getByRole("columnheader", { name: /Nom/ }))).toBe(28);
    await expect(height(within(c.getByRole("row", { name: /SMTP_HOST/ })).getByRole("rowheader"))).toBe(25);
  },
};

/** Sans `density`, la ligne reste à `--row-h` (D-063) : rien ne change par défaut. */
export const DensiteParDefaut: Story = {
  render: () => <Dense />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rowH = parseFloat(getComputedStyle(canvasElement).getPropertyValue("--list-row-h"));
    await expect(height(within(c.getByRole("row", { name: /SMTP_HOST/ })).getByRole("rowheader"))).toBe(Math.round(rowH));
  },
};

/** Lignes de groupe : ordre de première apparition, clic, Entrée et Espace replient ; état mémorisé ; jamais sélectionnées (D-272). */
export const Groupes: Story = {
  render: () => <Dense density="compact" group collapsed={["Archives"]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rows = () => c.getAllByRole("row").map((r) => r.textContent);
    await expect(rows()[1]).toContain("Paiements· 3 lignes");
    await expect(rows()[2]).toContain("API_KEY");
    await expect(rows()[4]).toContain("TIMEOUT_MS");
    await expect(rows()[5]).toContain("Courriels· 1 ligne");
    // Groupe replié au départ : sa ligne de titre reste.
    await expect(c.queryByRole("row", { name: /LEGACY_URL/ })).toBeNull();
    const archives = c.getAllByRole("row").find((r) => r.dataset.group === "Archives")!;
    await expect(archives).toHaveAttribute("aria-expanded", "false");
    // Clic : déplie.
    await userEvent.click(archives);
    await waitFor(() => expect(c.getByRole("row", { name: /LEGACY_URL/ })).toBeInTheDocument());
    await expect(localStorage.getItem("storybook:table:Variables:collapsed")).toBe("[]");
    // Entrée puis Espace sur la ligne de groupe : replie puis déplie.
    const paiements = () => c.getAllByRole("row").find((r) => r.dataset.group === "Paiements")!;
    paiements().focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(c.queryByRole("row", { name: /API_KEY/ })).toBeNull());
    await expect(paiements()).toHaveAttribute("aria-expanded", "false");
    paiements().focus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(c.getByRole("row", { name: /API_KEY/ })).toBeInTheDocument());
    // Une ligne de groupe ne se sélectionne pas et ne s'ouvre pas ; « Tout sélectionner » ne coche que des lignes.
    await expect(paiements()).not.toHaveAttribute("aria-selected", "true");
    await expect(onOpen).not.toHaveBeenCalledWith(expect.stringContaining("group:"));
    await userEvent.click(c.getByRole("checkbox", { name: "Tout sélectionner" }));
    await waitFor(() => expect(c.getByTestId("sel").textContent).toBe(VARS.map((v) => v.id).join(",")));
  },
};

/** Groupes repliés contrôlés : « Tout replier / Tout déplier » de l'app replie tous les groupes ; un clic sur une ligne de groupe le signale (D-554). */
function GroupesControlesDemo() {
  const groups = [...new Set(VARS.map((v) => v.service))];
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const anyOpen = groups.some((g) => !collapsed.includes(g));
  return (
    <div className="flex h-[420px] flex-col gap-2 p-4">
      <button type="button" className="self-start text-sm" onClick={() => setCollapsed(anyOpen ? groups : [])}>
        {anyOpen ? "Tout replier" : "Tout déplier"}
      </button>
      <Table
        label="Variables"
        columns={VAR_COLS}
        rows={VARS}
        renderCell={(r, c) => String(r[c as keyof Variable])}
        density="compact"
        groupBy={(r) => r.service}
        collapsedGroups={collapsed}
        onCollapsedGroupsChange={setCollapsed}
        storageId="storybook:table:groupes-controles"
      />
    </div>
  );
}

export const GroupesControles: Story = {
  render: () => <GroupesControlesDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Tout replier" }));
    await waitFor(() => expect(c.queryByRole("row", { name: /API_KEY/ })).toBeNull());
    await expect(c.getByRole("button", { name: "Tout déplier" })).toBeVisible();
    const paiements = c.getAllByRole("row").find((r) => r.dataset.group === "Paiements")!;
    await userEvent.click(paiements);
    await waitFor(() => expect(c.getByRole("row", { name: /API_KEY/ })).toBeInTheDocument());
    await expect(c.getByRole("button", { name: "Tout replier" })).toBeVisible();
  },
};

/** Lignes doubles, sur demande (`rowDescriptionPlacement="below"`) : précision sous le nom, hauteur `--row-h` + 12 px (D-273, D-646). */
export const LignesDoubles: Story = {
  render: () => <Dense double />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rowH = parseFloat(getComputedStyle(canvasElement).getPropertyValue("--list-row-h"));
    const row = c.getByRole("row", { name: /SMTP_HOST/ });
    await expect(row).toHaveTextContent("config/courriels.env");
    await expect(height(within(row).getByRole("rowheader"))).toBe(Math.round(rowH + 12));
  },
};

/** Précision sur la même ligne, par défaut (D-500, D-646) : après le nom, en `--fg-3` ; les lignes restent simples. */
export const PrecisionEnLigne: Story = {
  render: () => <Dense density="compact" inline />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /SMTP_HOST/ });
    await expect(row).toHaveTextContent("config/courriels.env");
    await expect(height(within(row).getByRole("rowheader"))).toBe(25);
    const name = within(row).getByText("SMTP_HOST");
    const path = within(row).getByText("config/courriels.env");
    await expect(path.getBoundingClientRect().left).toBeGreaterThan(name.getBoundingClientRect().right);
  },
};

/** Une largeur déclarée sous 80 px est respectée (D-274). */
export const LargeurEtroite: Story = {
  render: () => <Dense density="compact" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(Math.round(c.getByRole("columnheader", { name: /État/ }).getBoundingClientRect().width)).toBe(48));
  },
};

/** En-tête coupé par « … » : libellé complet en info-bulle, au survol après 500 ms (D-275). */
export const EnTeteCoupe: Story = {
  render: () => <Dense density="compact" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const header = c.getByRole("columnheader", { name: /Dernière modification/ });
    const label = within(header).getByText("Dernière modification");
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    await userEvent.hover(header);
    await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Dernière modification"), { timeout: 2000 });
    await userEvent.unhover(header);
  },
};

/** Un `BadgeDot` dans une case n'ajoute pas d'arrêt de tabulation : un seul pour la grille ; les flèches l'atteignent avec sa case, info-bulle comprise. */
export const PointDansLaGrille: Story = {
  render: () => (
    <>
      <Dense />
      <button type="button">Après le tableau</button>
    </>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const dots = c.getAllByRole("img");
    await expect(dots).toHaveLength(VARS.length);
    for (const d of dots) await expect(d).toHaveAttribute("tabindex", "-1");
    // Tab entre dans la grille, puis en sort d'un coup : aucun arrêt par point.
    const row = c.getByRole("row", { name: /SMTP_HOST/ });
    await expect(within(row).getByRole("img")).toHaveAccessibleName("Défini");
    await userEvent.click(within(row).getByRole("rowheader"));
    await userEvent.tab();
    await expect(c.getByRole("button", { name: "Après le tableau" })).toHaveFocus();
    // Flèches : la case « État » donne le focus au point, qui montre son nom.
    await userEvent.click(within(row).getByRole("rowheader"));
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await waitFor(() => expect(within(row).getByRole("img", { name: "Défini" })).toHaveFocus());
    await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Défini"));
  },
};

/** Tri à trois états (`allowsUnsort`) : croissant, décroissant, puis ordre d'origine ; `aria-sort` suit ; l'état est mémorisé (D-347, D-007). */
export const TriTroisEtats: Story = {
  render: () => {
    const [n, setN] = useState(0);
    return (
      <div className="flex h-[360px] flex-col p-4">
        <button type="button" onClick={() => setN(n + 1)}>
          Rouvrir
        </button>
        <TriTroisEtatsDemo key={n} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const names = () => c.getAllByRole("rowheader").map((r) => r.textContent);
    const original = names();
    const header = () => c.getByRole("columnheader", { name: /Taille/ });
    await userEvent.click(header());
    await waitFor(() => expect(header()).toHaveAttribute("aria-sort", "ascending"));
    await expect(names()[0]).toMatch(/Compte rendu/);
    await userEvent.click(header());
    await waitFor(() => expect(header()).toHaveAttribute("aria-sort", "descending"));
    await expect(names()[0]).toMatch(/Rapport trimestriel/);
    await userEvent.click(header());
    await waitFor(() => expect(header()).not.toHaveAttribute("aria-sort", "ascending"));
    await expect(header()).not.toHaveAttribute("aria-sort", "descending");
    await expect(names()).toEqual(original);
    // Mémorisé : un tri choisi revient à la réouverture ; l'ordre d'origine aussi.
    await userEvent.click(header());
    await userEvent.click(c.getByRole("button", { name: "Rouvrir" }));
    await waitFor(() => expect(header()).toHaveAttribute("aria-sort", "ascending"));
  },
};

function TriTroisEtatsDemo() {
  const [sort, setSort] = useState<SortDescriptor | null>(null);
  const rows = useMemo(() => {
    if (!sort) return ROWS;
    const c = sort.column as keyof Docu;
    return [...ROWS].sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (sort.direction === "ascending" ? 1 : -1));
  }, [sort]);
  return <Table label="Documents triés" storageId="tri3" columns={COLS} rows={rows} allowsUnsort onSortChange={setSort} />;
}

/** `hiddenColumns` masque des colonnes ; la première et celles marquées `required` restent (D-346). */
export const ColonnesMasquees: Story = {
  render: () => (
    <div className="flex h-[300px] flex-col p-4">
      <Table label="Documents" columns={COLS.map((c) => (c.id === "size" ? { ...c, required: true } : c))} rows={ROWS} hiddenColumns={["name", "owner", "size"]} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const heads = c.getAllByRole("columnheader").map((h) => h.textContent);
    await expect(heads).toEqual(["Nom", "Modifié le", "Taille"]);
  },
};

/** Matrice d'objets : une case ouvre son menu sous elle ; la ligne seule se teinte au survol (D-439) ; une case en écart prend son ton (D-440). */
interface Conteneur { id: string; nom: string; dev?: string; prod?: string }
const MATRICE: Conteneur[] = [
  { id: "api", nom: "portail-api-1", dev: "2.4.1", prod: "2.4.1" },
  { id: "web", nom: "portail-web-1", dev: "2.4.1", prod: "2.4.0" },
  { id: "batch", nom: "batch-1", dev: "1.2.0" },
];
const onLogs = fn();
function Matrice() {
  return (
    <div className="flex h-[260px] flex-col p-4">
      <Table<Conteneur>
        label="Usine"
        density="compact"
        selectionMode="none"
        columns={[{ id: "nom", label: "Conteneur" }, { id: "dev", label: "Développement", width: 150 }, { id: "prod", label: "Production", width: 150 }]}
        rows={MATRICE}
        renderCell={(row, col) => {
          if (col === "nom") return row.nom;
          const v = row[col as "dev" | "prod"];
          return v ? (
            <span className="inline-flex items-center gap-1.5">
              <BadgeDot tone={v === "2.4.0" ? "warning" : "success"} label={v === "2.4.0" ? "Version différente" : "Sain"} />
              {v}
            </span>
          ) : undefined;
        }}
        cellTone={(row, col) => (row[col as "dev" | "prod"] === "2.4.0" ? "warning" : undefined)}
        cellMenu={(row, col) => {
          const v = row[col as "dev" | "prod"];
          if (!v) return undefined;
          const env = col === "dev" ? "Développement" : "Production";
          return {
            label: `Actions pour ${row.nom} dans ${env}`,
            title: `${row.nom} · ${env}`,
            items: (
              <>
                <DropdownMenu.Item label="Voir les logs" icon={<Doc />} onAction={() => onLogs(row.id, col)} />
                <DropdownMenu.Item label="Ouvrir une console" onAction={() => undefined} />
              </>
            ),
          };
        }}
      />
    </div>
  );
}
export const MenuDeCase: Story = {
  render: () => <Matrice />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /portail-web-1/ });
    // Une case avec un objet est un bouton ; une case vide reste simple.
    const cases = within(row).getAllByRole("button");
    await expect(cases).toHaveLength(2);
    await expect(cases[1]).toHaveAttribute("aria-haspopup", "menu");
    // Case en écart : fond et trait de son ton ; la case saine reste sans fond (D-440).
    await expect(getComputedStyle(cases[1]!).backgroundColor).not.toBe(getComputedStyle(cases[0]!).backgroundColor);
    await expect(within(c.getByRole("row", { name: /batch-1/ })).getAllByRole("button")).toHaveLength(1);
    // Clic : le menu s'ouvre avec son titre ; l'action part avec la bonne case.
    await userEvent.click(cases[1]!);
    await waitFor(() => expect(body().getByRole("menu", { name: "Actions pour portail-web-1 dans Production" })).toBeVisible());
    await expect(cases[1]).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(body().getByRole("menuitem", { name: "Voir les logs" }));
    await expect(onLogs).toHaveBeenCalledWith("web", "prod");
    // Clavier : Entrée ouvre, Échap ferme et rend le focus à la case.
    cases[0]!.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(body().getByRole("menu", { name: "Actions pour portail-web-1 dans Développement" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(cases[0]).toHaveFocus());
    await expect(cases[0]).toHaveAttribute("aria-expanded", "false");
  },
};

/** Volume (D-474) : 2 000 lignes groupées, une colonne en matrice. Seules les lignes visibles existent dans la page. */
const VOLUME_COLS: TableColumn[] = [
  { id: "name", label: "Variable" },
  { id: "prod", label: "PROD", width: 72 },
  { id: "rec", label: "REC", width: 72 },
  { id: "owner", label: "Responsable", width: 160 },
];
const VOLUME = Array.from({ length: 2000 }, (_, i) => ({
  id: `v${i}`,
  name: `VARIABLE_${String(i).padStart(4, "0")}`,
  prod: i % 7 === 0 ? "Absente" : "Présente",
  rec: i % 11 === 0 ? "Absente" : "Présente",
  owner: ["Camille Martin", "Louis Bernard", "Hugo Petit"][i % 3],
  group: `Produit ${Math.floor(i / 50) + 1} › composant`,
}));
export const Volume: Story = {
  render: () => (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Table label="Variables" columns={VOLUME_COLS} rows={VOLUME} groupBy={(row) => row.group} storageId="storybook:table:volume" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll('[role="row"]').length;
    // Moins de 100 lignes rendues sur 2 040 (lignes et groupes) : la page reste légère.
    await expect(rows).toBeLessThan(100);
    await expect(rows).toBeGreaterThan(5);
  },
};

/** Volume dans une page qui défile (D-474) : en-tête de page puis tableau, comme les pages de OneApp. */
export const VolumeDansUnePage: Story = {
  render: () => (
    <div style={{ height: "100vh", overflow: "auto", padding: "0 24px" }}>
      <h2 style={{ margin: "16px 0" }}>Secrets par environnement</h2>
      <p style={{ margin: "0 0 16px" }}>2 000 variables affichées</p>
      <Table label="Variables" columns={VOLUME_COLS} rows={VOLUME} groupBy={(row) => row.group} storageId="storybook:table:volume-page" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[role="row"]').length).toBeLessThan(100);
  },
};

/** Colonnes qui grandissent (D-477) : une matrice dont les environnements se partagent la largeur. */
const MATRIX_COLS: TableColumn[] = [
  { id: "name", label: "Composant · conteneur", width: 260 },
  { id: "prod", label: "Production", width: 120, grow: true },
  { id: "rec", label: "Recette", width: 120, grow: true },
  { id: "dev", label: "Développement", width: 120, grow: true },
];
const MATRIX_ROWS = ["api", "web", "worker", "batch"].map((name, i) => ({ id: `m${i}`, name, prod: "1.4.2", rec: "1.5.0", dev: "1.6.0-rc" }));
export const ColonnesQuiGrandissent: Story = {
  render: () => (
    <div style={{ width: 1100 }}>
      <Table label="Conteneurs par environnement" columns={MATRIX_COLS} rows={MATRIX_ROWS} storageId="storybook:table:grow" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [first = 0, prod = 0, , dev = 0] = [...canvasElement.querySelectorAll('[role="columnheader"]')].map((h) => h.getBoundingClientRect().width);
    // La première garde sa largeur ; les environnements se partagent le reste, à parts égales.
    await expect(Math.round(first)).toBe(260);
    await expect(Math.abs(prod - dev)).toBeLessThan(2);
    await expect(prod).toBeGreaterThan(260);
  },
};

interface Noeud { id: string; name: string; owner: string; children?: Noeud[]; hasChildren?: boolean }
const ARBRE: Noeud[] = [
  {
    id: "n1",
    name: "Plateforme",
    owner: "Camille Martin",
    children: [
      { id: "n1a", name: "Authentification", owner: "Louis Bernard", children: [{ id: "n1a1", name: "Carte agent", owner: "Hugo Petit" }] },
      { id: "n1b", name: "Journalisation", owner: "Hugo Petit" },
    ],
  },
  { id: "n2", name: "Outils", owner: "Louis Bernard", hasChildren: true },
];
const chargerEnfants = fn(async (): Promise<Noeud[]> => [{ id: "n2a", name: "Exports", owner: "Camille Martin" }]);

/**
 * Lignes enfants (D-506) : chevron dans la colonne principale, 16 px de retrait par niveau. Sur la ligne, → déplie,
 * ← replie puis remonte au parent ; enfants chargés au premier dépliage.
 */
export const LignesEnfants: Story = {
  render: () => (
    <div className="flex h-[360px] flex-col p-4">
      <Table<Noeud> label="Composants" columns={[{ id: "name", label: "Nom" }, { id: "owner", label: "Responsable", width: 160 }]} rows={ARBRE} loadChildren={chargerEnfants} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByRole("treegrid", { name: "Composants" })).toBeInTheDocument());
    const parent = c.getByRole("row", { name: /Plateforme/ });
    await waitFor(() => expect(parent).toHaveAttribute("aria-expanded", "false"));
    await userEvent.tab();
    await expect(parent).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(parent).toHaveAttribute("aria-expanded", "true"));
    const child = c.getByRole("row", { name: /Authentification/ });
    await waitFor(() => expect(child).toHaveAttribute("aria-level", "2"));
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
    await expect(parent).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(parent).toHaveAttribute("aria-expanded", "false"));
    await expect(c.queryByRole("row", { name: /Authentification/ })).toBeNull();
    // Clic sur le chevron : enfants chargés.
    const outils = c.getByRole("row", { name: /Outils/ });
    await userEvent.click(outils.querySelector("[aria-hidden] svg")!.parentElement!);
    await waitFor(() => expect(c.getByRole("row", { name: /Exports/ })).toBeInTheDocument());
    await expect(chargerEnfants).toHaveBeenCalledTimes(1);
  },
};

/** Largeur du contenu : colonnes collées au nom, première réglable, place libre à droite (D-530). */
export const LargeurDuContenu: Story = {
  render: () => (
    <div className="flex h-[300px] w-[1000px] flex-col p-4">
      <Table
        label="Conteneurs"
        width="content"
        selectionMode="none"
        columns={[
          { id: "name", label: "Conteneur", width: 220 },
          { id: "int", label: "Intégration", width: 120 },
          { id: "prod", label: "Production", width: 120 },
        ]}
        rows={[
          { id: "a", name: "facturation-api", int: "2.5.0", prod: "2.4.1" },
          { id: "b", name: "portail-web", int: "1.9.0", prod: "1.7.3" },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const grid = c.getByRole("grid", { name: "Conteneurs" });
    // 220 + 120 + 120 : le tableau ne s'étire pas sur les 1000 px.
    await expect(grid.getBoundingClientRect().width).toBeLessThan(600);
    // Première colonne réglable : sa poignée existe, comme celles des autres colonnes.
    await expect(c.getByRole("slider", { name: /Largeur de la colonne Conteneur/ })).toBeTruthy();
  },
};

/** Mêmes props, aucun rendu : le parent se redessine trois fois, le tableau ne se redessine pas (D-572). */
const cellRenders = { n: 0 };
const STABLE_CELL = (row: Docu, col: string) => {
  cellRenders.n += 1;
  return String(row[col as keyof Docu]);
};
// Chaque rendu du tableau range ses lignes par groupe : on compte ces appels.
const tableRenders = { n: 0 };
const COUNTED_GROUP = (row: Docu) => {
  tableRenders.n += 1;
  return row.owner || "Sans responsable";
};
function ParentQuiSeRedessine() {
  const [tick, setTick] = useState(0);
  return (
    <div className="p-4">
      <button type="button" onClick={() => setTick((t) => t + 1)}>Redessiner le parent ({tick})</button>
      <Table<Docu> label="Documents stables" columns={COLS} rows={ROWS} renderCell={STABLE_CELL} groupBy={COUNTED_GROUP} />
    </div>
  );
}
export const SansRenduInutile: Story = {
  render: () => <ParentQuiSeRedessine />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("grid", { name: "Documents stables" })).toBeVisible();
    await new Promise((done) => setTimeout(done, 200));
    const before = tableRenders.n;
    for (let i = 1; i <= 3; i += 1) {
      await userEvent.click(c.getByRole("button", { name: /^Redessiner le parent/ }));
      await waitFor(() => expect(c.getByRole("button", { name: `Redessiner le parent (${i})` })).toBeVisible());
    }
    await expect(tableRenders.n).toBe(before);
    // Changer de ligne sélectionnée ne recalcule aucune cellule : les lignes déjà rendues sont réutilisées.
    const cells = cellRenders.n;
    await userEvent.click(c.getByRole("rowheader", { name: /Budget 2027/ }));
    await waitFor(() => expect(c.getByRole("row", { name: /Budget 2027/ })).toHaveAttribute("aria-selected", "true"));
    await userEvent.click(c.getByRole("rowheader", { name: /Contrat cadre/ }));
    await waitFor(() => expect(c.getByRole("row", { name: /Contrat cadre/ })).toHaveAttribute("aria-selected", "true"));
    await expect(cellRenders.n).toBe(cells);
  },
};

/** Manque de place (D-660) : Description, puis État se masquent ; la colonne Action reste collée à droite. */
interface Vitrine { id: string; name: string; description: string; version: string; source: string; etat: string }
const VITRINE: Vitrine[] = [
  { id: "a", name: "Classer les factures", description: "Lire les factures et en extraire le montant.", version: "1.2.0", source: "Équipe", etat: "—" },
  { id: "b", name: "Résumer les réunions", description: "Un compte rendu après chaque réunion.", version: "2.0.1", source: "Perso", etat: "Installé" },
];
const VITRINE_COLS: TableColumn[] = [
  { id: "name", label: "Nom", width: 200 },
  { id: "description", label: "Description", grow: true, priority: 2 },
  { id: "version", label: "Version", align: "end", width: 90 },
  { id: "source", label: "Source", width: 140 },
  { id: "etat", label: "État", width: 150, priority: 1 },
  { id: "action", label: "Action", width: 130, required: true, pinned: "end" },
];
function VitrineTable({ width }: { width: number }) {
  return (
    <div style={{ width }} className="flex h-[200px] flex-col">
      <Table
        label={`Vitrine ${width}`}
        storageId={`vitrine-${width}`}
        columns={VITRINE_COLS}
        rows={VITRINE}
        selectionMode="none"
        renderCell={(r, c) => (c === "action" ? "" : r[c as keyof Vitrine])}
        cellAction={(r, c) => (c === "action" ? { label: r.etat === "Installé" ? "Ouvrir" : "Installer", onPress: () => {} } : undefined)}
      />
    </div>
  );
}
const headers = (grid: HTMLElement) => [...grid.querySelectorAll('[role="columnheader"]')].map((h) => h.textContent?.trim());
export const ColonnesSelonLaPlace: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-4">
      <VitrineTable width={1000} />
      <VitrineTable width={760} />
      <VitrineTable width={420} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const large = c.getByRole("grid", { name: "Vitrine 1000" });
    const moyen = c.getByRole("grid", { name: "Vitrine 760" });
    const etroit = c.getByRole("grid", { name: "Vitrine 420" });
    // Assez de place : toutes les colonnes ; pas de défilement, pas de trait.
    await waitFor(() => expect(headers(large)).toEqual(["Nom", "Description", "Version", "Source", "État", "Action"]));
    // Moins de place : Description se masque d'abord (priorité 2), puis État (priorité 1).
    await waitFor(() => expect(headers(moyen)).toEqual(["Nom", "Version", "Source", "État", "Action"]));
    await waitFor(() => expect(headers(etroit)).toEqual(["Nom", "Version", "Source", "Action"]));
    // Trop étroit encore : le tableau défile, la colonne Action reste visible, collée à droite, un trait à sa gauche.
    const box = etroit.closest<HTMLElement>(".socle-focus-scroll")!;
    await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
    const bouton = within(etroit).getByRole("button", { name: "Installer Classer les factures" });
    const right = box.getBoundingClientRect().right;
    await expect(bouton.getBoundingClientRect().right).toBeLessThanOrEqual(right);
    box.scrollLeft = 0;
    await expect(bouton.getBoundingClientRect().right).toBeLessThanOrEqual(right);
    const cell = bouton.closest<HTMLElement>('[role="gridcell"]')!;
    await expect(getComputedStyle(cell).position).toBe("sticky");
    await expect(getComputedStyle(cell).borderLeftWidth).toBe("1px");
    const largeCell = within(large).getByRole("button", { name: "Installer Classer les factures" }).closest<HTMLElement>('[role="gridcell"]')!;
    await expect(getComputedStyle(largeCell).borderLeftWidth).toBe("0px");
  },
};

/**
 * Colonne `grow` masquée (D-670) : quand la place manque, Marketplace (`grow`, priorité 1) se masque ; la dernière
 * colonne affichée, État, prend son rôle. La première garde sa largeur et sa poignée, et le tableau reste plein.
 */
interface Paquet { id: string; name: string; market: string; version: string; etat: string }
const PAQUETS: Paquet[] = [
  { id: "a", name: "Classer les factures", market: "Équipe Finances", version: "1.2.0", etat: "Installé" },
  { id: "b", name: "Résumer les réunions", market: "Perso", version: "2.0.1", etat: "À jour" },
];
const PAQUET_COLS: TableColumn[] = [
  { id: "name", label: "Nom" },
  { id: "market", label: "Marketplace", grow: true, priority: 1, width: 180 },
  { id: "version", label: "Version", width: 100 },
  { id: "etat", label: "État", width: 120 },
];
function PaquetTable({ width }: { width: number }) {
  return (
    <div style={{ width }} className="flex h-[160px] flex-col">
      <Table label={`Paquets ${width}`} storageId={`paquets-${width}`} columns={PAQUET_COLS} rows={PAQUETS} selectionMode="none" />
    </div>
  );
}
export const ColonneQuiGranditMasquee: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-4">
      <PaquetTable width={900} />
      <PaquetTable width={600} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const large = c.getByRole("grid", { name: "Paquets 900" });
    const etroit = c.getByRole("grid", { name: "Paquets 600" });
    await waitFor(() => expect(headers(large)).toEqual(["Nom", "Marketplace", "Version", "État"]));
    await waitFor(() => expect(headers(etroit)).toEqual(["Nom", "Version", "État"]));
    for (const grid of [large, etroit]) {
      // La première colonne garde sa poignée et sa largeur de départ (240 px), dans les deux cas.
      await expect(within(grid).getByRole("slider", { name: /Largeur de la colonne Nom/ })).toBeInTheDocument();
      const nom = within(grid).getByRole("columnheader", { name: /Nom/ }).getBoundingClientRect();
      await expect(Math.round(nom.width)).toBe(240);
      // Le tableau reste plein : la dernière colonne va jusqu'au bord droit.
      const cols = within(grid).getAllByRole("columnheader");
      const box = grid.closest<HTMLElement>(".socle-focus-scroll")!.getBoundingClientRect();
      await expect(Math.abs(cols.at(-1)!.getBoundingClientRect().right - box.right)).toBeLessThan(2);
    }
    // Masquée, Marketplace laisse sa place à État, qui grandit au-delà de sa largeur déclarée.
    const etat = within(etroit).getByRole("columnheader", { name: /État/ }).getBoundingClientRect();
    await expect(etat.width).toBeGreaterThan(200);
  },
};

/** Interrupteur dans une case (D-631) : bascule sans sélectionner la ligne, Espace au clavier, état en cours, retour si l'écriture échoue. */
interface Regle { id: string; name: string; actif: boolean }
const REGLES: Regle[] = [
  { id: "a", name: "Classer les factures", actif: true },
  { id: "b", name: "Résumer les réunions", actif: false },
  { id: "c", name: "Refuser l'écriture", actif: false },
];
const onSwitch = fn();
function Interrupteurs() {
  const [rows, setRows] = useState(REGLES);
  const [sel, setSel] = useState<Set<Key>>(new Set());
  return (
    <div className="flex h-[320px] flex-col p-4">
      <output data-testid="sel" className="mb-2 text-sm text-fg-3">{[...sel].join(",")}</output>
      <Table
        label="Règles"
        columns={[{ id: "name", label: "Nom" }, { id: "actif", label: "Actif", width: 90 }]}
        rows={rows}
        renderCell={(r, c) => (c === "name" ? r.name : "")}
        selectionMode="single"
        onSelectionChange={setSel}
        cellSwitch={(r, c) =>
          c === "actif"
            ? {
                label: `Activer ${r.name}`,
                isSelected: r.actif,
                onChange: (on) => {
                  onSwitch(r.id, on);
                  return new Promise<void>((done, fail) =>
                    setTimeout(() => {
                      if (r.id === "c") fail(new Error("refusé"));
                      else {
                        setRows((all) => all.map((x) => (x.id === r.id ? { ...x, actif: on } : x)));
                        done();
                      }
                    }, 150),
                  );
                },
              }
            : undefined
        }
      />
    </div>
  );
}
export const InterrupteurDeCase: Story = {
  render: () => <Interrupteurs />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const sw = c.getByRole("switch", { name: "Activer Résumer les réunions" });
    await expect(sw).not.toBeChecked();
    // Clic : bascule tout de suite, en cours, sans sélectionner la ligne.
    await userEvent.click(sw);
    await expect(sw).toBeChecked();
    await expect(sw.closest("[aria-busy]")).toHaveAttribute("aria-busy", "true");
    await expect(c.getByTestId("sel")).toHaveTextContent("");
    await waitFor(() => expect(sw.closest("[aria-busy='true']")).toBeNull());
    await expect(sw).toBeChecked();
    await expect(onSwitch).toHaveBeenCalledWith("b", true);
    // Espace au clavier.
    const first = c.getByRole("switch", { name: "Activer Classer les factures" });
    first.focus();
    await userEvent.keyboard(" ");
    await expect(first).not.toBeChecked();
    await waitFor(() => expect(onSwitch).toHaveBeenCalledWith("a", false));
    await expect(c.getByTestId("sel")).toHaveTextContent("");
    // Écriture refusée : la valeur revient.
    const refus = c.getByRole("switch", { name: "Activer Refuser l'écriture" });
    await userEvent.click(refus);
    await expect(refus).toBeChecked();
    await waitFor(() => expect(refus).not.toBeChecked());
  },
};

/** Action dans une case (D-657) : bouton à libellé toujours visible, sans sélectionner la ligne ; attente ; inactif avec une raison. */
interface Offre { id: string; name: string; version: string; etat: "absent" | "installe" | "bloque" }
const OFFRES: Offre[] = [
  { id: "a", name: "Classer les factures", version: "1.2.0", etat: "absent" },
  { id: "b", name: "Résumer les réunions", version: "2.0.1", etat: "installe" },
  { id: "c", name: "Suivre les builds", version: "0.4.0", etat: "bloque" },
];
const onCellAction = fn();
function Actions() {
  const [rows, setRows] = useState(OFFRES);
  const [sel, setSel] = useState<Set<Key>>(new Set());
  return (
    <div className="flex h-[320px] flex-col p-4">
      <output data-testid="sel" className="mb-2 text-sm text-fg-3">{[...sel].join(",")}</output>
      <Table
        label="Modules proposés"
        columns={[
          { id: "name", label: "Nom" },
          { id: "version", label: "Version", align: "end", width: 90 },
          { id: "action", label: "Action", width: 130, required: true },
        ]}
        rows={rows}
        renderCell={(r, c) => (c === "name" ? r.name : c === "version" ? r.version : "")}
        selectionMode="single"
        onSelectionChange={setSel}
        cellAction={(r, c) => {
          if (c !== "action") return undefined;
          if (r.etat === "installe") return { label: "Ouvrir", onPress: () => onCellAction("ouvrir", r.id) };
          return {
            label: "Installer",
            ...(r.etat === "bloque" ? { disabledReason: "Dépendance introuvable : outil-x" } : {}),
            onPress: () => {
              onCellAction("installer", r.id);
              return new Promise<void>((done) =>
                setTimeout(() => {
                  setRows((all) => all.map((x) => (x.id === r.id ? { ...x, etat: "installe" } : x)));
                  done();
                }, 150),
              );
            },
          };
        }}
      />
    </div>
  );
}
export const ActionDeCase: Story = {
  render: () => <Actions />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Toujours visible, sans survol : un bouton par ligne, nommé avec la ligne.
    const installer = c.getByRole("button", { name: "Installer Classer les factures" });
    await expect(installer).toBeVisible();
    await expect(c.getByRole("button", { name: "Ouvrir Résumer les réunions" })).toBeVisible();
    // Clic : l'action part, la ligne n'est pas sélectionnée, le bouton attend la réponse.
    await userEvent.click(installer);
    await expect(onCellAction).toHaveBeenCalledWith("installer", "a");
    await expect(c.getByTestId("sel")).toHaveTextContent("");
    await waitFor(() => expect(c.getByRole("button", { name: "Ouvrir Classer les factures" })).toBeVisible());
    // Entrée au clavier : l'action, pas l'ouverture de la ligne.
    const ouvrir = c.getByRole("button", { name: "Ouvrir Résumer les réunions" });
    ouvrir.focus();
    await userEvent.keyboard("{Enter}");
    await expect(onCellAction).toHaveBeenCalledWith("ouvrir", "b");
    await expect(c.getByTestId("sel")).toHaveTextContent("");
    // Inactif avec une raison : focusable, un clic ne fait rien.
    const bloque = c.getByRole("button", { name: /^Installer Suivre les builds/ });
    await expect(bloque).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(bloque);
    await expect(onCellAction).not.toHaveBeenCalledWith("installer", "c");
  },
};

/**
 * Liste sans en-têtes, virtualisée, avec une proposition sous une ligne (D-806, D-808) : mêmes hauteurs, la proposition
 * suit sa ligne, une ligne choisie porte le trait d'accent.
 */
const LONGUE = Array.from({ length: 120 }, (_, i) => ({ id: `l${i}`, name: `Client ${i + 1}`, owner: `Objet ${i + 1}` }));
const garder = fn();
export const SansEnTetes: Story = {
  render: () => (
    <div className="flex h-[420px]">
      <Table
        label="Clients"
        headers="hidden"
        columns={[
          { id: "name", label: "Client", sortable: true },
          { id: "owner", label: "Objet", grow: true },
        ]}
        rows={LONGUE}
        storageId="storybook:table:sans-en-tetes"
        rowActions={() => [{ icon: <Pencil />, label: "Modifier", onPress: fn() }]}
        rowNotice={(row) => (row.id === "l2" ? { text: "Une adresse a changé.", actions: [{ label: "Garder", onPress: garder }] } : undefined)}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    garder.mockClear();
    const c = within(canvasElement);
    const top = (el: Element) => Math.round(el.getBoundingClientRect().top);
    const first = c.getByRole("row", { name: /^Client 1$/ });
    const third = c.getByRole("row", { name: /^Client 3$/ });
    const notice = canvasElement.querySelector("[data-row-notice]")!;
    await expect(top(first)).toBe(top(c.getByRole("grid")));
    await waitFor(() => expect(top(notice)).toBe(top(third) + 42));
    await expect(top(c.getByRole("row", { name: /^Client 4$/ }))).toBe(top(third) + 84);
    // ↑ depuis la première ligne : les en-têtes reviennent, avec leur hauteur (D-806).
    await userEvent.click(first);
    await userEvent.keyboard("{ArrowUp}");
    const head = c.getByRole("columnheader", { name: /^Client/ });
    await waitFor(() => expect(head).toHaveFocus());
    await waitFor(() => expect(head.getBoundingClientRect().height).toBeGreaterThanOrEqual(28));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(head.getBoundingClientRect().height).toBe(0));
    // Seules les lignes visibles existent.
    await expect(canvasElement.querySelectorAll('[role="row"]').length).toBeLessThan(40);
    await userEvent.click(c.getByRole("button", { name: "Garder" }));
    await expect(garder).toHaveBeenCalledOnce();
    await expect(notice.getAttribute("aria-selected")).not.toBe("true");
    // ↓ passe la proposition ; elle ne se choisit pas.
    await userEvent.click(third);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvasElement.querySelectorAll('[role="row"][aria-selected="true"]').length).toBeLessThanOrEqual(1));
  },
};
