import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ComboBox, type ComboBoxItem } from "./ComboBox";

const meta: Meta<typeof ComboBox> = {
  title: "Composants/ComboBox",
  component: ComboBox,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof ComboBox>;
const body = () => within(document.body);
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

const COUNTRIES: ComboBoxItem[] = ["Allemagne", "Autriche", "Belgique", "Canada", "Danemark", "Espagne", "Finlande", "France", "Grèce", "Irlande", "Italie", "Luxembourg", "Portugal", "Suède", "Suisse"].map(
  (label, i) => ({ id: `c${i}`, label }),
);
const TAGS: ComboBoxItem[] = ["Urgent", "Interne", "Client", "Juridique", "Finance", "Ressources humaines", "Achats", "Support"].map((label, i) => ({ id: `t${i}`, label }));
const PEOPLE: ComboBoxItem[] = ["Marie Durand", "Marie Lefèvre", "Mathis Moreau", "Malik Garnier", "Manon Roux", "Hugo Fontaine", "Inès Bernard", "Léa Mallet"].map((label, i) => ({
  id: `p${i}`,
  label,
  description: `${label.split(" ")[0]?.[0]?.toLowerCase()}${label.split(" ")[1]?.toLowerCase()}@exemple.org`.normalize("NFD").replace(/[̀-ͯ]/g, ""),
}));
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** API simulée : 300 ms ; « err » échoue une fois sur deux appels (le second réussit). */
let failNext = true;
const api = (text: string, signal: AbortSignal) =>
  new Promise<ComboBoxItem[]>((resolve, reject) => {
    const t = setTimeout(() => {
      if (text.includes("err") && failNext) {
        failNext = false;
        reject(new Error("panne"));
      } else resolve(PEOPLE.filter((p) => norm(p.label).includes(norm(text.replace("err", ""))) || norm(p.description ?? "").includes(norm(text))));
    }, 300);
    signal.addEventListener("abort", () => clearTimeout(t));
  });

/** Affiche la valeur transmise, pour les tests. */
function Single(props: Partial<Parameters<typeof ComboBox>[0]> & { items?: ComboBoxItem[] }) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="flex w-[480px] flex-col gap-3">
      <ComboBox label="Pays" placeholder="Choisir un pays" description="Pays de facturation du projet." isRequired items={COUNTRIES} {...(props as object)} value={value} onChange={setValue} />
      <output data-testid="value" className="font-mono text-sm text-fg-2">
        {JSON.stringify(value)}
      </output>
    </div>
  );
}
function Multiple({ allowsCustomValue = false }: { allowsCustomValue?: boolean }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <div className="flex w-[480px] flex-col gap-3">
      <ComboBox
        label="Étiquettes"
        selectionMode="multiple"
        placeholder="Ajouter des étiquettes"
        description="Plusieurs choix possibles."
        items={TAGS}
        allowsCustomValue={allowsCustomValue}
        onCreate={(text) => ({ id: `new-${text}`, label: text })}
        value={value}
        onChange={setValue}
      />
      <output data-testid="value" className="font-mono text-sm text-fg-2">
        {JSON.stringify(value)}
      </output>
    </div>
  );
}
const valueOf = (c: HTMLElement) => JSON.parse(within(c).getByTestId("value").textContent ?? "null") as unknown;

export const ParDefaut: Story = { render: () => <Single /> };
export const ChoixMultipleRendu: Story = {
  name: "Choix multiple",
  render: () => (
    <div className="w-[360px]">
      <ComboBox label="Étiquettes" selectionMode="multiple" items={TAGS} defaultValue={["t0", "t2", "t3", "t4", "t5", "t6"]} description="Les étiquettes passent à la ligne (D-143)." />
    </div>
  ),
};
export const SectionsEtDescriptions: Story = {
  render: () => (
    <div className="w-[480px]">
      <ComboBox
        label="Responsable"
        items={PEOPLE.map((p, i) => ({ ...p, section: i < 4 ? "Équipe" : "Autres personnes", isDisabled: i === 2 }))}
        description="Icône, description et section facultatives (D-146)."
      />
    </div>
  ),
};
export const Etats: Story = {
  render: () => (
    <div className="flex w-[480px] flex-col gap-5">
      <ComboBox label="En erreur" items={COUNTRIES} error="Choisissez un pays dans la liste." />
      <ComboBox label="Désactivé" items={COUNTRIES} isDisabled defaultValue="c7" />
      <ComboBox label="Lecture seule" items={COUNTRIES} isReadOnly defaultValue="c7" />
      <ComboBox label="Lecture seule, multiple" selectionMode="multiple" items={TAGS} isReadOnly defaultValue={["t0", "t1"]} />
      <ComboBox label="Petite largeur" width="sm" items={COUNTRIES} />
    </div>
  ),
};

/** S'ouvre à la frappe, au chevron, à flèche bas ; pas au focus (D-147). */
export const Ouverture: Story = {
  render: () => <Single />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: /Pays/ });
    await userEvent.click(input);
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowDown}");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(body().getAllByRole("option")).toHaveLength(COUNTRIES.length);
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(c.getByRole("button", { name: "Afficher les choix" }));
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(c.getByRole("button", { name: "Afficher les choix" }));
    await expect(input).toHaveAttribute("aria-expanded", "false");
  },
};

/** Filtre « contient », sans casse ni accents ; texte trouvé en gras (D-145, D-087). */
export const Filtre: Story = {
  render: () => <Single />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox", { name: /Pays/ });
    await userEvent.type(input, "GRE");
    const options = body().getAllByRole("option");
    await expect(options).toHaveLength(1);
    await expect(options[0]).toHaveTextContent("Grèce");
    await expect(options[0]?.querySelector("strong")).toHaveTextContent("Grè");
    await userEvent.clear(input);
    await userEvent.type(input, "zz");
    await expect(body().getByText("Aucun résultat")).toBeInTheDocument();
  },
};

/** Choix simple : Entrée choisit, remplace le texte, ferme la liste (D-144). */
export const ChoixSimple: Story = {
  render: () => <Single />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox", { name: /Pays/ });
    await userEvent.type(input, "fra{Enter}");
    await expect(input).toHaveValue("France");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(valueOf(canvasElement)).toBe("c7");
    await userEvent.keyboard("{ArrowDown}");
    await expect(body().getByRole("option", { name: /France/ })).toHaveAttribute("aria-selected", "true");
  },
};

/** Choix multiple : liste ouverte, coche, second choix retire ; × et Retour arrière retirent (D-144, D-147). */
export const ChoixMultiple: Story = {
  render: () => <Multiple />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: /Étiquettes/ });
    await userEvent.type(input, "urg{Enter}");
    await expect(input).toHaveValue("");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await userEvent.type(input, "cli{Enter}");
    await expect(valueOf(canvasElement)).toEqual(["t0", "t2"]);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await userEvent.click(body().getByRole("option", { name: /Urgent/ }));
    await expect(valueOf(canvasElement)).toEqual(["t2"]);
    await userEvent.type(input, "fin{Enter}");
    await userEvent.click(c.getByRole("button", { name: "Retirer Client" }));
    await expect(valueOf(canvasElement)).toEqual(["t4"]);
    await userEvent.keyboard("{Escape}{Backspace}");
    await expect(valueOf(canvasElement)).toEqual(["t4"]);
    await userEvent.keyboard("{Backspace}");
    await expect(valueOf(canvasElement)).toEqual([]);
  },
};

/** Flèches, Échap qui ferme puis rétablit le texte (D-147). */
export const Clavier: Story = {
  render: () => <Single />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox", { name: /Pays/ });
    await userEvent.type(input, "an");
    await expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
    const first = input.getAttribute("aria-activedescendant");
    await userEvent.keyboard("{ArrowDown}");
    await expect(input.getAttribute("aria-activedescendant")).not.toBe(first);
    await userEvent.keyboard("{Enter}");
    const chosen = (input as HTMLInputElement).value;
    await userEvent.type(input, "xyz");
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue(chosen);
  },
};

/** Choix simple : un texte non reconnu revient à la valeur choisie à la sortie ; la valeur ne change pas (D-147). */
export const Sortie: Story = {
  render: () => <Single />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox", { name: /Pays/ });
    await userEvent.type(input, "bel{Enter}");
    await userEvent.clear(input);
    await userEvent.type(input, "zz");
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveValue("Belgique"));
    await expect(valueOf(canvasElement)).toBe("c2");
  },
};

/** « Ajouter « texte » » ; le premier élément trouvé reste mis en avant (D-142). */
export const ValeurLibre: Story = {
  render: () => <Multiple allowsCustomValue />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox", { name: /Étiquettes/ });
    await userEvent.type(input, "sup");
    await expect(body().getAllByRole("option")[0]).toHaveTextContent("Ajouter « sup »");
    await userEvent.keyboard("{Enter}");
    await expect(valueOf(canvasElement)).toEqual(["t7"]);
    await userEvent.type(input, "Nouveau{Enter}");
    await waitFor(() => expect(valueOf(canvasElement)).toEqual(["t7", "new-Nouveau"]));
  },
};

/** Source asynchrone : 2 caractères, attente, dernière réponse seule, erreur et « Réessayer » (D-145). */
export const Asynchrone: Story = {
  render: () => (
    <div className="w-[480px]">
      <ComboBox label="Responsable" placeholder="Rechercher une personne" loadItems={api} isRequired />
    </div>
  ),
  play: async ({ canvasElement }) => {
    failNext = true;
    const input = within(canvasElement).getByRole("combobox", { name: /Responsable/ });
    await userEvent.type(input, "m");
    await expect(body().getByText("Tapez au moins 2 caractères.")).toBeInTheDocument();
    await userEvent.type(input, "a");
    await expect(body().getByText("Recherche…")).toBeInTheDocument();
    // Le Spinner de socle (D-360) : décoratif dans la liste, nommé dans le champ.
    await expect(body().getByText("Recherche…").closest("[role=status]")?.querySelector("[data-spinner]")).not.toBeNull();
    await pause(100);
    await userEvent.type(input, "r");
    await waitFor(() => expect(body().getAllByRole("option")).toHaveLength(2), { timeout: 2000 });
    await expect(body().getAllByRole("option")[0]).toHaveTextContent("mdurand@exemple.org");
    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveValue("Marie Durand");
    await userEvent.clear(input);
    await userEvent.type(input, "err");
    await waitFor(() => expect(body().getByRole("alert")).toHaveTextContent("Résultats indisponibles"), { timeout: 2000 });
    await userEvent.click(body().getByRole("button", { name: "Réessayer" }));
    await waitFor(() => expect(body().queryByRole("alert")).toBeNull(), { timeout: 2000 });
  },
};

/** L'erreur s'affiche à la sortie d'un champ modifié, ou à l'envoi ; le focus va au premier champ en erreur (D-132). */
export const Verification: Story = {
  render: () => (
    <form
      className="flex w-[480px] flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      <ComboBox label="Pays" items={COUNTRIES} isRequired />
      <ComboBox label="Destination" items={COUNTRIES} isRequired requiredMessage="Choisissez le pays de livraison." />
      <ComboBox label="Étiquettes" selectionMode="multiple" items={TAGS} validate={(v) => (v.length > 3 ? "Choisissez 3 étiquettes au plus." : null)} />
      <button type="submit" className="w-fit rounded-md bg-field px-3 py-1 text-sm">
        Envoyer
      </button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pays = c.getByRole("combobox", { name: /Pays/ });
    await userEvent.click(pays);
    await userEvent.tab();
    await expect(c.queryByText("Choisissez une valeur pour « Pays ».")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Envoyer" }));
    // Message construit à partir du libellé, ou `requiredMessage` (D-344).
    await waitFor(() => expect(c.getByText("Choisissez une valeur pour « Pays ».")).toBeInTheDocument());
    await expect(c.getByText("Choisissez le pays de livraison.")).toBeInTheDocument();
    await expect(pays).toHaveAttribute("aria-invalid", "true");
    await expect(pays).toHaveFocus();
    await userEvent.type(pays, "ita{Enter}");
    await userEvent.tab();
    await waitFor(() => expect(c.queryByText("Choisissez une valeur pour « Pays ».")).toBeNull());
    await expect(c.getByText("(facultatif)")).toBeInTheDocument();
  },
};

/** Champ « Personne » : l'app pilote le texte, pré-rempli, gardé tel quel sans choix ; un choix le remplace par le libellé (D-482). */
function Personne() {
  const [text, setText] = useState("hugo");
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="flex w-[480px] flex-col gap-3">
      <ComboBox
        label="Personne"
        placeholder="Nom ou adresse e-mail"
        autoFocus
        loadItems={api}
        inputValue={text}
        onInputChange={setText}
        value={value}
        onChange={setValue}
      />
      <output data-testid="text">{text}</output>
      <output data-testid="value">{JSON.stringify(value)}</output>
      <button type="button">Après</button>
    </div>
  );
}

/** Texte piloté par l'app : `inputValue`, `onInputChange`, `autoFocus` (D-482). */
export const TexteSaisi: Story = {
  render: () => <Personne />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: /Personne/ });
    // Pré-rempli par l'app, focus à l'ouverture, liste fermée.
    await waitFor(() => expect(input).toHaveFocus());
    await expect(input).toHaveValue("hugo");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    // Une adresse tapée sans suggestion : la sortie la garde, la valeur reste vide.
    await userEvent.clear(input);
    await userEvent.type(input, "ines.b@exemple.org");
    await waitFor(() => expect(body().getByText("Aucun résultat")).toBeInTheDocument(), { timeout: 2000 });
    await expect(c.getByTestId("text")).toHaveTextContent("ines.b@exemple.org");
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "false"));
    await expect(input).toHaveValue("ines.b@exemple.org");
    await expect(valueOf(canvasElement)).toBeNull();
    // Échap, liste fermée : le texte de l'app reste.
    await userEvent.click(input);
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue("ines.b@exemple.org");
    // Un choix : la valeur change, le texte devient le libellé.
    await userEvent.clear(input);
    await userEvent.type(input, "mdur");
    await waitFor(() => expect(body().getAllByRole("option")).toHaveLength(1), { timeout: 2000 });
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(valueOf(canvasElement)).toBe("p0"));
    await expect(c.getByTestId("text")).toHaveTextContent("Marie Durand");
    await expect(input).toHaveValue("Marie Durand");
  },
};

/** Dépôts d'une connexion, chargés par l'app (cache partagé) : 150 noms. */
const REPOS: ComboBoxItem[] = Array.from({ length: 150 }, (_, i) => ({ id: `r${i}`, label: `service-${String(i).padStart(3, "0")}` }));

/** L'app charge la liste : attente, échec une fois, « Réessayer », puis la liste ; « Créer » ouvre son écran (D-487). */
function Depot() {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [value, setValue] = useState<string | null>(null);
  const [created, setCreated] = useState("");
  const [retries, setRetries] = useState(0);
  // Premier chargement : échec après 600 ms ; « Réessayer » : la liste arrive après 300 ms.
  useEffect(() => {
    if (status !== "loading") return;
    const t = setTimeout(() => setStatus(retries ? "ready" : "error"), retries ? 300 : 600);
    return () => clearTimeout(t);
  }, [status, retries]);
  return (
    <div className="flex w-[480px] flex-col gap-3">
      <ComboBox
        label="Dépôt"
        placeholder="Commencez à saisir le nom du dépôt"
        items={status === "ready" ? REPOS : []}
        isLoading={status === "loading"}
        {...(status === "error" ? { loadError: "Bitbucket ne répond pas." } : {})}
        onRetry={() => {
          setRetries((n) => n + 1);
          setStatus("loading");
        }}
        maxVisibleItems={5}
        emptyMessage="Aucun dépôt ne correspond."
        createAction={{ label: (text) => `Créer le dépôt « ${text} »`, onAction: setCreated }}
        value={value}
        onChange={setValue}
      />
      <output data-testid="value">{JSON.stringify(value)}</output>
      <output data-testid="created">{created}</output>
    </div>
  );
}

/** Liste fournie par l'app : `isLoading`, `loadError` et `onRetry`, `maxVisibleItems`, `emptyMessage`, `createAction` (D-487). */
export const ListeDeLApp: Story = {
  render: () => <Depot />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: /Dépôt/ });
    // Attente : ligne « Recherche… » annoncée, roue dans le champ ; ni « Aucun résultat » ni « Créer ».
    await userEvent.type(input, "serv");
    await waitFor(() => expect(within(body().getByRole("listbox")).getByRole("status")).toHaveTextContent("Recherche…"));
    await expect(body().queryByText("Aucun dépôt ne correspond.")).toBeNull();
    await expect(body().queryByRole("option")).toBeNull();
    // Échec : le message de l'app et « Réessayer ».
    const alert = await waitFor(() => within(body().getByRole("listbox")).getByRole("alert"), { timeout: 2000 });
    await expect(alert).toHaveTextContent("Bitbucket ne répond pas.");
    await userEvent.click(within(alert).getByRole("button", { name: "Réessayer" }));
    // Liste chargée : 5 éléments au plus, puis le nombre restant ; « Créer « serv » » reste la dernière ligne.
    await waitFor(() => expect(body().getAllByRole("option", { name: /^service-/ })).toHaveLength(5), { timeout: 2000 });
    await expect(body().getByText("145 résultats supplémentaires, affinez la recherche")).toBeInTheDocument();
    await expect(body().getByRole("listbox").lastElementChild).toHaveTextContent("Créer le dépôt « serv »");
    await userEvent.type(input, "ice-12");
    await waitFor(() => expect(body().getAllByRole("option", { name: /^service-/ })).toHaveLength(5));
    await expect(body().getByText("5 résultats supplémentaires, affinez la recherche")).toBeInTheDocument();
    // Aucun élément : message de l'app, puis « Créer … » en dernière ligne, mise en avant.
    await userEvent.clear(input);
    await userEvent.type(input, "portail");
    const create = await waitFor(() => body().getByRole("option", { name: "Créer le dépôt « portail »" }));
    await expect(body().getByText("Aucun dépôt ne correspond.")).toBeInTheDocument();
    const list = body().getByRole("listbox");
    await expect(list.lastElementChild).toBe(create);
    await expect(input).toHaveAttribute("aria-activedescendant", create.id);
    // Entrée : l'app reçoit le texte ; la liste se ferme ; la valeur ne change pas.
    await userEvent.keyboard("{Enter}");
    await expect(c.getByTestId("created")).toHaveTextContent("portail");
    await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "false"));
    await expect(valueOf(canvasElement)).toBeNull();
    // Un élément existant : choisi normalement, sans ligne « Créer » quand le libellé est exact.
    await userEvent.clear(input);
    await userEvent.type(input, "service-042");
    await waitFor(() => expect(body().getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(valueOf(canvasElement)).toBe("r42"));
  },
};

/** Saisie libre obligatoire : le texte tapé tient lieu de valeur ; vide, le message d'obligation (D-482, D-487). */
function Destinataire() {
  const [text, setText] = useState("");
  const [value, setValue] = useState<string | null>(null);
  return (
    <div className="flex w-[480px] flex-col gap-3">
      <ComboBox label="Destinataire" isRequired items={PEOPLE} inputValue={text} onInputChange={setText} value={value} onChange={setValue} />
      <button type="button">Après</button>
    </div>
  );
}

export const TexteLibreObligatoire: Story = {
  render: () => <Destinataire />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox", { name: /Destinataire/ });
    // Une adresse tapée sans choix : le champ est rempli, pas d'erreur à la sortie.
    await userEvent.type(input, "ines.b@exemple.org");
    await userEvent.click(c.getByRole("button", { name: "Après" }));
    await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "false"));
    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(input).toBeValid();
    // Texte effacé : le champ obligatoire est vide.
    await userEvent.clear(input);
    await userEvent.click(c.getByRole("button", { name: "Après" }));
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    await expect(c.getByText("Choisissez une valeur pour « Destinataire ».")).toBeInTheDocument();
  },
};

/** Champ dans un <dialog> natif ouvert par showModal() (D-486). */
function DansDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()}>
        Ouvrir
      </button>
      <dialog ref={dialog} aria-label="Facturation" className="m-auto w-[360px] rounded-lg border border-line bg-surface p-4 text-fg">
        <Single />
      </dialog>
    </>
  );
}

/** Dans un <dialog> modal, la liste va dans ce dialog, au-dessus de lui, sans être rognée ; un clic choisit (D-486). */
export const DansUnDialogNatif: Story = {
  render: () => <DansDialog />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Ouvrir" }));
    const dialog = canvasElement.querySelector("dialog") as HTMLDialogElement;
    const input = within(dialog).getByRole("combobox", { name: /Pays/ });
    await userEvent.click(input);
    await userEvent.type(input, "Fr");
    const list = await waitFor(() => body().getByRole("listbox"));
    await expect(dialog.contains(list)).toBe(true);
    const option = within(list).getByRole("option", { name: "France" });
    const r = option.getBoundingClientRect();
    await expect(option.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))).toBe(true);
    await userEvent.click(option);
    await waitFor(() => expect(valueOf(dialog)).toBe("c7"));
    dialog.close();
  },
};

/** Largeur fixe dans une colonne étroite (D-613) : `lg` ne déborde pas d'une piste de grille `auto`, et garde 360 px ailleurs. */
export const ColonneEtroite: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <dl data-testid="panneau" className="m-0 grid w-[300px] grid-cols-[96px_minmax(0,1fr)] items-center gap-2">
        <dt>Assigné à</dt>
        <dd data-testid="valeur" className="m-0 grid min-w-0">
          <ComboBox label="Assigné à" hideLabel width="lg" items={PEOPLE} />
        </dd>
      </dl>
      <div className="flex items-center gap-2" data-testid="ligne">
        <ComboBox label="Personne" width="lg" items={PEOPLE} />
        <span className="flex-1" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const cell = c.getByTestId("valeur").getBoundingClientRect();
    const field = c.getByTestId("valeur").querySelector<HTMLElement>(".socle-field")!.getBoundingClientRect();
    await expect(Math.round(field.right)).toBeLessThanOrEqual(Math.round(cell.right));
    await expect(Math.round(field.width)).toBe(Math.round(cell.width));
    const wide = c.getByTestId("ligne").querySelector<HTMLElement>(".socle-field")!.getBoundingClientRect();
    await expect(Math.round(wide.width)).toBe(360);
  },
};
