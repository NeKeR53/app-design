import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { List, type ListGroup, type ListItemData } from "./List";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { Bot, Brain, Clock, Download, MoreHorizontal, Plus, RotateCcw, Search, Settings, X } from "../../icons";

const meta: Meta<typeof List> = {
  title: "Composants/List",
  component: List,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof List>;
const body = () => within(document.body);

/** Appui long au doigt : `pointerdown` tactile, 600 ms d'attente, puis `pointerup` (D-007). */
async function longPress(el: Element) {
  const r = el.getBoundingClientRect();
  const init = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, clientX: r.left + 10, clientY: r.top + r.height / 2 };
  el.dispatchEvent(new PointerEvent("pointerdown", { ...init, buttons: 1 }));
  await new Promise((done) => setTimeout(done, 600));
  el.dispatchEvent(new PointerEvent("pointerup", init));
}

const ini = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
const mk = (id: string, title: string, who: string, meta: string, extra: Partial<ListItemData> = {}): ListItemData => ({
  id,
  title,
  subtitle: `${who} · ${title.length > 30 ? "Détail de la demande" : "Accès en lecture pour la revue annuelle"}`,
  meta,
  visual: ini(who),
  ...extra,
});
const GROUPS: ListGroup[] = [
  { id: "today", title: "Aujourd'hui", items: [
    mk("a", "Demande d'accès au dossier Clients", "Camille Martin", "14:32", { unread: true }),
    mk("b", "Remboursement de frais de déplacement", "Louis Bernard", "11:05", { status: { label: "En attente", tone: "warning" } }),
  ] },
  { id: "yesterday", title: "Hier", items: [
    mk("c", "Commande de matériel informatique", "Hugo Petit", "Hier", { status: { label: "Traitée", tone: "success" } }),
    mk("d", "Remboursement de repas client", "Hugo Petit", "Hier", { status: { label: "Nouvelle", tone: "info" } }),
  ] },
];
const onOpen = fn();

function Demo(props: Partial<Parameters<typeof List>[0]>) {
  const [groups, setGroups] = useState(GROUPS);
  return (
    <div className="flex h-[480px] flex-col p-4">
      <List
        label="Demandes"
        groups={groups}
        leading="avatar"
        onAction={onOpen}
        itemActions={() => [{ icon: <MoreHorizontal />, label: "Plus d'actions", menu: <DropdownMenu.Item label="Archiver" /> }]}
        totalCount={24}
        onLoadMore={() => setGroups((g) => [...g, { id: "week", title: "Cette semaine", items: [mk("e", "Accès VPN", "Tom Faure", "Lun.")] }])}
        {...props}
      />
    </div>
  );
}

export const ParDefaut: Story = { render: () => <Demo /> };
export const Icones: Story = { render: () => <Demo leading="icon" /> };
export const Chargement: Story = { render: () => <Demo groups={[]} isLoading /> };
export const AucunResultat: Story = { render: () => <Demo groups={[]} searchTerms={["zzz"]} onClearSearch={() => {}} /> };

/** La liste arrive ligne par ligne, une seule fois : une ligne ajoutée ensuite ne rejoue rien (D-816). */
export const ArriveeLigneParLigne: Story = {
  parameters: { motion: true },
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = within(canvasElement);
    const arrivals = () => c.getAllByRole("row").flatMap((row) => row.getAnimations().filter((a) => a.id === "socle-arrival"));
    const delays = arrivals().map((a) => a.effect!.getTiming().delay);
    await expect(delays.length).toBeGreaterThan(1);
    await expect(delays[1]).toBe(24);
    await waitFor(() => expect(arrivals()).toHaveLength(0), { timeout: 2000 });
    const count = c.getAllByRole("row").length;
    await userEvent.click(c.getByRole("button", { name: /plus/i }));
    await waitFor(() => expect(c.getAllByRole("row").length).toBeGreaterThan(count));
    await expect(arrivals()).toHaveLength(0);
  },
};

/** Clic : sélection ; double-clic : ouverture (D-021). */
export const Selection: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /Commande de matériel/ });
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-selected", "true");
    await userEvent.dblClick(row);
    await expect(onOpen).toHaveBeenCalledWith("c");
  },
};

/** Actions au survol, à la place de la méta ; clic droit : menu (D-066). */
export const Actions: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /Remboursement de frais/ });
    await expect(within(row).getByText("11:05")).toBeVisible();
    await userEvent.hover(row);
    await waitFor(() => expect(within(row).getByRole("button", { name: "Plus d'actions" })).toBeVisible());
    row.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Archiver" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

/**
 * Une ligne par élément, par défaut (D-646) : le sous-titre suit le titre, en `--fg-3`, se coupe le premier ; le statut
 * et la méta restent sur la même ligne, à droite. Hauteur `--row-h`.
 */
export const UneLigne: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rowH = parseFloat(getComputedStyle(canvasElement).getPropertyValue("--row-h"));
    const row = c.getByRole("row", { name: /Remboursement de frais/ });
    await expect(Math.round(row.getBoundingClientRect().height)).toBe(Math.round(rowH));
    const title = within(row).getByText("Remboursement de frais de déplacement");
    const subtitle = within(row).getByText(/Louis Bernard ·/);
    const badge = within(row).getByText("En attente");
    await expect(subtitle.getBoundingClientRect().left).toBeGreaterThan(title.getBoundingClientRect().right);
    await expect(Math.abs(subtitle.getBoundingClientRect().top - title.getBoundingClientRect().top)).toBeLessThan(6);
    await expect(badge.getBoundingClientRect().left).toBeGreaterThan(subtitle.getBoundingClientRect().left);
    await expect(c.getByRole("img", { name: "Non lu" })).toBeVisible();
  },
};

/** Deux lignes, sur demande (`lines="two"`) : sous-titre et statut sur la deuxième ligne, hauteur `--row2-h` (D-068, D-646). */
export const DeuxLignes: Story = {
  render: () => <Demo lines="two" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row2H = parseFloat(getComputedStyle(canvasElement).getPropertyValue("--row2-h"));
    const row = c.getByRole("row", { name: /Remboursement de frais/ });
    await expect(Math.round(row.getBoundingClientRect().height)).toBeGreaterThanOrEqual(Math.round(row2H));
    const title = within(row).getByText("Remboursement de frais de déplacement");
    const subtitle = within(row).getByText(/Louis Bernard ·/);
    await expect(subtitle.getBoundingClientRect().top).toBeGreaterThanOrEqual(title.getBoundingClientRect().bottom - 1);
  },
};

/** Les actions qui apparaissent au survol, au focus ou à la sélection ne font pas grandir la ligne (D-379). */
export const HauteurStable: Story = {
  render: () => <Demo selectionMode="single" />,
  // Densité « desktop » : la ligne y est au plus juste, l'action de 22 px la faisait grandir.
  globals: { density: "desktop" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const height = (el: Element) => el.getBoundingClientRect().height;
    const row = c.getByRole("row", { name: /Remboursement de frais/ });
    const next = c.getByRole("row", { name: /Commande de matériel/ });
    const h = height(row);
    await userEvent.hover(row);
    await waitFor(() => expect(within(row).getByRole("button", { name: "Plus d'actions" })).toBeVisible());
    await expect(height(row)).toBe(h);
    await userEvent.click(row);
    await userEvent.unhover(row);
    await expect(height(row)).toBe(h);
    await userEvent.keyboard("{ArrowDown}");
    await expect(height(next)).toBe(h);
    await expect(height(row)).toBe(h);
  },
};

/** Courte liste dans une section : sans trait entre les éléments (D-400). */
export const SansTraits: Story = {
  render: () => (
    <div className="w-80 p-4">
      <List
        label="Étapes du plan"
        selectionMode="none"
        leading="icon"
        dividers={false}
        items={[
          { id: "1", title: "Lire le code", visual: "✓" },
          { id: "2", title: "Écrire le test", visual: "•" },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("row", { name: /Lire le code/ });
    await expect(getComputedStyle(row).borderBottomWidth).toBe("0px");
    await expect(getComputedStyle(row).paddingLeft).toBe("8px") // D-542 : le fond du survol déborde de 8 px, le texte reste aligné sur la section.;
  },
};

/** Tactile : un appui long ouvre le menu « … » de la ligne, sans l'ouvrir ni la sélectionner (D-007). */
export const AppuiLong: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("row", { name: /Remboursement de frais/ });
    onOpen.mockClear();
    await longPress(within(row).getByText("Remboursement de frais de déplacement"));
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Archiver" })).toBeVisible());
    await new Promise((done) => setTimeout(done, 150));
    await expect(row).not.toHaveAttribute("aria-selected", "true");
    await expect(onOpen).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
  },
};

/** Groupes avec en-tête ; « Afficher plus » charge la suite (D-070). */
export const Groupes: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText("Aujourd'hui")).toBeVisible();
    await expect(c.getByText("4 sur 24")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Afficher plus" }));
    await waitFor(() => expect(c.getByRole("row", { name: /Accès VPN/ })).toBeVisible());
  },
};

/** Texte cherché en gras ; non-lu par un point (D-044, D-087). */
export const SurlignageEtNonLu: Story = {
  render: () => <Demo searchTerms={["remb"]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByText("Remb")[0]!.tagName).toBe("B");
    await expect(c.getByRole("img", { name: "Non lu" })).toBeVisible();
  },
};

/** Volume (D-475) : 1 500 éléments avec sous-titre ; seuls les éléments visibles existent dans la page. */
const VOLUME_ITEMS: ListItemData[] = Array.from({ length: 1500 }, (_, i) => ({
  id: `p${i}`,
  title: `Personne ${i + 1}`,
  subtitle: `personne${i + 1}@exemple.fr`,
}));
export const Volume: Story = {
  render: () => (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <List label="Personnes" items={VOLUME_ITEMS} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll('[role="row"]').length;
    await expect(rows).toBeLessThan(100);
    await expect(rows).toBeGreaterThan(5);
  },
};

const edited = fn();
const checkedNow = fn();

/**
 * Interrupteur par élément (D-491) : des règles qu'on active ou suspend sur place. Un clic sur la ligne ouvre la règle ;
 * un clic sur l'interrupteur, ou Espace dessus, l'active sans ouvrir ni sélectionner la ligne. Flèche droite depuis la
 * ligne atteint l'interrupteur.
 */
export const Interrupteur: Story = {
  render: function Render() {
    const [on, setOn] = useState<Record<string, boolean>>({ a: true, b: false, c: true });
    const items: ListItemData[] = [
      { id: "a", title: "Relevé du matin", subtitle: "Chaque jour à 8:00 · Tous les produits", meta: "il y a 2 h" },
      { id: "b", title: "Alerte de disque", subtitle: "Script · Serveurs de recette", status: { label: "Script à relire", tone: "warning" } },
      { id: "c", title: "Synthèse hebdomadaire", subtitle: "Le lundi à 9:00 · Produit Paie" },
    ];
    return (
      <div className="flex h-[320px] flex-col p-4">
        <List
          label="Automatisations"
          items={items}
          selectionMode="none"
          onAction={edited}
          itemActions={(it) => (it.id === "b" ? [] : [{ icon: <RotateCcw />, label: `Relever maintenant ${it.title}`, onPress: checkedNow }])}
          itemToggle={(it) => ({ label: `Activer ${it.title}`, isSelected: Boolean(on[it.id]), onChange: (v) => setOn((o) => ({ ...o, [it.id]: v })) })}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const toggle = c.getByRole("switch", { name: "Activer Alerte de disque" });
    await expect(toggle).not.toBeChecked();
    // Toujours visible, pas seulement au survol.
    await expect(toggle.closest("label")).toBeVisible();
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    // Le clic sur l'interrupteur n'ouvre pas la règle.
    await expect(edited).not.toHaveBeenCalled();
    // Un clic sur la ligne l'ouvre.
    await userEvent.click(within(c.getByRole("row", { name: /^Relevé du matin/ })).getByText("Relevé du matin"));
    await expect(edited).toHaveBeenCalledWith("a");
    // Au clavier : flèche droite depuis la ligne, jusqu'à l'interrupteur, puis Espace.
    const row = c.getByRole("row", { name: /^Synthèse hebdomadaire/ });
    row.focus();
    const sw = c.getByRole("switch", { name: "Activer Synthèse hebdomadaire" });
    for (let i = 0; i < 3 && document.activeElement !== sw; i++) await userEvent.keyboard("{ArrowRight}");
    await expect(sw).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(sw).not.toBeChecked();
    await expect(edited).toHaveBeenCalledTimes(1);
    // Les interrupteurs tombent dans la même colonne, à droite.
    const rights = c.getAllByRole("switch").map((s) => Math.round(s.closest("label")!.getBoundingClientRect().right));
    await expect(new Set(rights).size).toBe(1);
  },
};

const tuned = fn();
const added = fn();

/**
 * Checklist de fonctionnalités (D-664) : une aide « ? » par ligne, un bouton toujours visible (régler ce qui est
 * utilisé, ajouter ce qui ne l'est pas), et les lignes non utilisées en retrait (`muted`).
 */
export const Fonctionnalites: Story = {
  render: () => {
    const items: ListItemData[] = [
      { id: "llm", title: "IA", subtitle: "Résume chaque message reçu", visual: <Bot />, help: "Le module demande un texte ou une décision à un modèle de langage." },
      { id: "memory", title: "Mémoire", subtitle: "Garde les contacts importants", visual: <Brain />, help: "Le module note des faits que l'agent retrouve plus tard." },
      { id: "schedules", title: "Planification", subtitle: "Aucune", visual: <Clock />, muted: true, help: "Le module lance une fonction à heure fixe." },
      { id: "search", title: "Recherche", subtitle: "Aucune", visual: <Search />, muted: true, help: "Le module rend ses données trouvables par la recherche globale." },
    ];
    return (
      <div className="flex h-[320px] flex-col p-4">
        <List
          label="Fonctionnalités"
          items={items}
          selectionMode="none"
          itemAction={(it) =>
            it.muted
              ? { icon: <Plus />, label: `Ajouter ${it.title}`, onPress: () => added(it.id) }
              : { icon: <Settings />, label: `Régler ${it.title}`, onPress: () => tuned(it.id) }
          }
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const add = c.getByRole("button", { name: "Ajouter Planification" });
    // Toujours visible, pas seulement au survol.
    await expect(add).toBeVisible();
    await userEvent.click(add);
    await expect(added).toHaveBeenCalledWith("schedules");
    await userEvent.click(c.getByRole("button", { name: "Régler IA" }));
    await expect(tuned).toHaveBeenCalledWith("llm");
    // L'aide « ? » a un nom accessible et une infobulle.
    const help = c.getByRole("button", { name: "À propos de Mémoire" });
    // Au clavier : flèche droite depuis la ligne, jusqu'à l'aide.
    c.getByRole("row", { name: /^Mémoire/ }).focus();
    for (let i = 0; i < 3 && document.activeElement !== help; i++) await userEvent.keyboard("{ArrowRight}");
    await expect(help).toHaveFocus();
    await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Le module note des faits"), { timeout: 3000 });
  },
};

const onReorder = fn();
function Reorderable() {
  const [items, setItems] = useState<ListItemData[]>([
    { id: "a", title: "Relevé du matin" },
    { id: "b", title: "Synthèse hebdomadaire" },
    { id: "c", title: "Alerte de quota" },
  ]);
  return (
    <div className="flex h-[240px] flex-col">
      <List
        label="Routines"
        items={items}
        onMove={(ids, target) => {
          onReorder(ids, target);
          setItems((list) => {
            const moving = list.filter((i) => ids.includes(i.id));
            const rest = list.filter((i) => !ids.includes(i.id));
            const at = rest.findIndex((i) => i.id === target.id) + (target.position === "after" ? 1 : 0);
            return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
          });
        }}
      />
    </div>
  );
}

/** Réordonner (D-517) : poignée au début de l'élément ; au clavier, Entrée saisit, flèches, Entrée dépose. */
export const Reordonner: Story = {
  render: () => <Reorderable />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const handle = c.getByRole("button", { name: "Déplacer Relevé du matin" });
    await expect(handle).toBeInTheDocument();
    handle.focus();
    await userEvent.keyboard("{Enter}");
    // Le glisser au clavier démarre en différé : on attend la ligne saisie avant de choisir la place.
    await waitFor(() => expect(canvasElement.querySelector("[data-dragging]")).not.toBeNull());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(canvasElement.querySelector("[data-drop-target]")).not.toBeNull());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(onReorder).toHaveBeenCalled());
    await expect(onReorder.mock.calls[0]![0]).toEqual(["a"]);
    await waitFor(() => expect(c.getAllByRole("row")[0]).toHaveTextContent("Synthèse hebdomadaire"));
  },
};

/** Sans trait, au survol : le fond déborde de 8 px, le texte ne touche pas son bord (D-542). */
export const SansTraitSurvol: Story = {
  render: () => (
    <div className="w-[360px] p-4">
      <List
        label="Tickets"
        dividers={false}
        selectionMode="none"
        onAction={fn()}
        items={[
          { id: "a", title: "facturation/web#1 · Mentions légales", meta: "0,5 j" },
          { id: "b", title: "facturation/web#2 · Écran de relance", meta: "0,8 j" },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getAllByRole("row")[0]!;
    const text = within(row).getByText(/Mentions/);
    await expect(text.getBoundingClientRect().left - row.getBoundingClientRect().left).toBeGreaterThanOrEqual(8);
  },
};

/**
 * Deux boutons au bout d'un élément (D-667) : « Installer » sur un élément proposé ; « Relancer » et « Désinstaller »
 * sur un élément installé. La place gardée est celle de deux boutons, pour tous les éléments.
 */
const installed = fn();
const restarted = fn();
export const DeuxBoutons: Story = {
  render: () => {
    const items: ListItemData[] = [
      { id: "agenda", title: "Agenda", subtitle: "Rendez-vous de l'équipe", meta: "v1.2.0" },
      { id: "factures", title: "Factures", subtitle: "Factures fournisseurs", meta: "v2.0.1" },
    ];
    return (
      <div className="flex h-[200px] flex-col p-4">
        <List
          label="Modules"
          items={items}
          selectionMode="none"
          itemAction={(it) =>
            it.id === "factures"
              ? [
                  { icon: <RotateCcw />, label: `Relancer la configuration de ${it.title}`, onPress: () => restarted(it.id) },
                  { icon: <X />, label: `Désinstaller ${it.title}`, onPress: () => {} },
                ]
              : { icon: <Download />, label: `Installer ${it.title}`, onPress: () => installed(it.id) }
          }
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Installer Agenda" }));
    await expect(installed).toHaveBeenCalledWith("agenda");
    await expect(c.getByRole("button", { name: "Désinstaller Factures" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Relancer la configuration de Factures" }));
    await expect(restarted).toHaveBeenCalledWith("factures");
  },
};
