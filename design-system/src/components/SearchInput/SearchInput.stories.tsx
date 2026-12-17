import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { SearchInput, type SearchCriteria, type SearchSuggestion } from "./SearchInput";
import { Button } from "../Button/Button";

const meta: Meta<typeof SearchInput> = {
  title: "Composants/SearchInput",
  component: SearchInput,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof SearchInput>;
const body = () => within(document.body);

const TITLES = ["Demande d'accès au dossier Clients", "Accès au parking — badge perdu", "Accès VPN pour le télétravail", "Remboursement de frais de déplacement", "Remboursement de repas client"];
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** API simulée : 300 ms ; « err » échoue. */
const api = (text: string, signal: AbortSignal) =>
  new Promise<SearchSuggestion[]>((resolve, reject) => {
    const t = setTimeout(() => (text.includes("err") ? reject(new Error("panne")) : resolve(TITLES.filter((x) => norm(x).includes(norm(text))).map((label, i) => ({ id: `s${i}`, label })))), 300);
    signal.addEventListener("abort", () => clearTimeout(t));
  });

function Demo({ tagMode = true, withSuggestions = true }: { tagMode?: boolean; withSuggestions?: boolean }) {
  const [sent, setSent] = useState<SearchCriteria[]>([]);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <SearchInput label="les demandes" tagMode={tagMode} onChange={(c) => setSent((s) => [...s, c])} {...(withSuggestions ? { suggestions: api } : {})} />
        <span className="text-sm text-fg-3">(barre seule : l'app reçoit les critères)</span>
      </div>
      <output data-testid="sent" className="font-mono text-sm text-fg-2">{sent.map((c) => JSON.stringify(c)).join("\n")}</output>
    </div>
  );
}
const sent = (c: HTMLElement) => within(c).getByTestId("sent").textContent?.split("\n").filter(Boolean) ?? [];

export const ParDefaut: Story = { render: () => <Demo /> };
export const ChampSimple: Story = { render: () => <Demo tagMode={false} withSuggestions={false} /> };

/** Entrée : étiquette ; × la retire ; Retour arrière deux fois retire la dernière (D-071). */
export const Etiquettes: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox");
    await userEvent.type(input, "remb{Enter}");
    await expect(c.getByRole("group", { name: "Critères de recherche" })).toHaveTextContent("remb");
    await userEvent.type(input, "hugo{Enter}");
    await userEvent.click(c.getByRole("button", { name: "Retirer remb" }));
    await expect(c.queryByRole("button", { name: "Retirer remb" })).toBeNull();
    await userEvent.type(input, "{Backspace}{Backspace}");
    await expect(c.queryByRole("group", { name: "Critères de recherche" })).toBeNull();
  },
};

/** Critères envoyés après 300 ms sans frappe, à partir de 2 caractères ; jamais deux fois les mêmes (D-079, D-080). */
export const Envoi: Story = {
  render: () => <Demo tagMode={false} withSuggestions={false} />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox");
    await userEvent.type(input, "r");
    await new Promise((r) => setTimeout(r, 400));
    await expect(sent(canvasElement)).toHaveLength(0);
    await userEvent.type(input, "emb");
    await expect(sent(canvasElement)).toHaveLength(0);
    await waitFor(() => expect(sent(canvasElement)).toEqual(['{"text":"remb","tags":[]}']));
    await userEvent.keyboard("{Enter}");
    await expect(sent(canvasElement)).toHaveLength(1);
    await userEvent.keyboard("{Escape}");
    await expect(sent(canvasElement).at(-1)).toBe('{"text":"","tags":[]}');
  },
};

/** Suggestions par API : attente, éléments, choix au clavier (D-074, D-081). */
export const SuggestionsApi: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("combobox"), "acc");
    await waitFor(() => expect(body().getByText("Recherche…")).toBeVisible());
    // Une seule zone d'état, avec un texte : « Recherche en cours » (pas d'annonce en double).
    // (le <output> de la démo a lui aussi le rôle status : on l'écarte)
    const zones = () => body().getAllByRole("status").filter((z) => z.tagName !== "OUTPUT");
    await waitFor(() => expect(zones().map((z) => z.textContent)).toEqual(["Recherche en cours"]));
    // Deux roues `Spinner` décoratives de 14 px : dans le champ et dans la ligne « Recherche… » (D-360).
    const rings = [...document.body.querySelectorAll<HTMLElement>("[data-spinner]")];
    await expect(rings).toHaveLength(2);
    for (const r of rings) {
      await expect(r).toHaveAttribute("aria-hidden", "true");
      await expect((r as HTMLElement).offsetWidth).toBe(14); // taille avant rotation
    }
    await waitFor(() => expect(body().getAllByRole("option")).toHaveLength(4), { timeout: 2000 });
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(c.getByRole("group", { name: "Critères de recherche" })).toHaveTextContent("Demande d'accès au dossier Clients");
  },
};

/** Erreur des suggestions : une ligne avec « Réessayer » (D-082). */
export const ErreurSuggestions: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole("combobox"), "err");
    await waitFor(() => expect(body().getByRole("alert")).toHaveTextContent("Suggestions indisponibles"), { timeout: 2000 });
    await expect(body().getByRole("button", { name: "Réessayer" })).toBeVisible();
  },
};

/** Mod+F place le curseur dans la barre (D-083). */
export const Raccourci: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const mod = /mac/i.test(navigator.platform) ? "Meta" : "Control";
    await userEvent.keyboard(`{${mod}>}f{/${mod}}`);
    await expect(document.activeElement).toBe(within(canvasElement).getByRole("combobox"));
  },
};

/** Largeur fixe ; « +n » résume les étiquettes les plus anciennes (D-078). */
export const Debordement: Story = {
  render: () => <Demo withSuggestions={false} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox");
    for (const t of ["remboursement", "hugo", "compta", "urgent", "décembre"]) await userEvent.type(input, `${t}{Enter}`);
    const field = c.getByRole("search");
    await expect(Math.round(field.getBoundingClientRect().width)).toBe(320);
    await waitFor(() => expect(c.getByRole("button", { name: /autres critères/ })).toBeVisible());
  },
};

/** Dans une ligne avec un autre contrôle, la barre garde ses 320 px et son texte d'aide entier (D-078, D-659). */
export const LargeurFixeDansUneLigne: Story = {
  render: () => (
    <div className="flex w-[560px] min-w-0 items-center gap-3">
      <SearchInput label="les modules" onChange={() => {}} />
      <Button>Un bouton au libellé assez long pour serrer la ligne</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(Math.round(c.getByRole("search").getBoundingClientRect().width)).toBe(320);
    // Le texte d'aide tient dans le champ : sa largeur mesurée dans la police du champ.
    const input = c.getByRole("combobox") as HTMLInputElement;
    const ctx = document.createElement("canvas").getContext("2d")!;
    const style = getComputedStyle(input);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    await expect(ctx.measureText(input.placeholder).width).toBeLessThanOrEqual(input.clientWidth);
  },
};

/** `width="fit"` : la barre s'élargit à son texte d'aide entier, de 320 à 480 px ; ni le focus ni la frappe ne la changent (D-659). */
export const LargeurAuTexteDAide: Story = {
  render: () => (
    <div className="flex w-[720px] min-w-0 items-center gap-3">
      <SearchInput label="les modules proposés par vos sources" width="fit" onChange={() => {}} />
      <SearchInput label="les modules" width="fit" onChange={() => {}} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [long, short] = c.getAllByRole("search") as [HTMLElement, HTMLElement];
    const input = within(long).getByRole("combobox") as HTMLInputElement;
    const ctx = document.createElement("canvas").getContext("2d")!;
    const style = getComputedStyle(input);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const width = long.getBoundingClientRect().width;
    // Plus large que 320 px, et le texte d'aide tient.
    await expect(width).toBeGreaterThan(320);
    await expect(width).toBeLessThanOrEqual(480);
    await expect(ctx.measureText(input.placeholder).width).toBeLessThanOrEqual(input.clientWidth);
    // Un texte d'aide court garde 320 px.
    await expect(Math.round(short.getBoundingClientRect().width)).toBe(320);
    // Focus puis frappe : même largeur.
    await userEvent.click(input);
    await expect(long.getBoundingClientRect().width).toBe(width);
    await userEvent.type(input, "ja");
    await expect(long.getBoundingClientRect().width).toBe(width);
  },
};

/** Étiquette trop longue : coupée à 160 px, info-bulle au survol ou mise en avant au clavier. */
export const EtiquetteLongue: Story = {
  render: () => <Demo withSuggestions={false} />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("combobox");
    const long = "Remboursement des frais de déplacement";
    await userEvent.type(input, "hugo{Enter}");
    await userEvent.keyboard("{Backspace}");
    await new Promise((r) => setTimeout(r, 50));
    await expect(body().queryByRole("tooltip")).toBeNull(); // « hugo » n'est pas coupée
    await userEvent.keyboard("{Escape}");
    await userEvent.click(input);
    await userEvent.type(input, `${long}{Enter}`);
    await userEvent.keyboard("{Backspace}");
    await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent(long));
    await expect(within(canvasElement).getByText(long)).not.toHaveAttribute("title");
  },
};

function Pilote() {
  // L'app garde le texte (préférence enregistrée) et le journal de ce qu'elle reçoit.
  const [value, setValue] = useState("accès");
  const [log, setLog] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <SearchInput
          label="les demandes"
          value={value}
          inputRef={input}
          onChange={(c) => {
            setValue(c.text);
            setLog((l) => [...l, `envoi « ${c.text} »`]);
          }}
          onBlur={() => setLog((l) => [...l, "sortie"])}
        />
        <Button onPress={() => setValue("remboursement")}>Restaurer la recherche</Button>
        <Button onPress={() => setValue("")}>Réinitialiser les filtres</Button>
        <Button onPress={() => input.current?.focus()}>Rechercher (palette)</Button>
      </div>
      <output data-testid="log" className="font-mono text-sm whitespace-pre text-fg-2">
        {log.join("\n")}
      </output>
    </div>
  );
}
const log = (c: HTMLElement) => within(c).getByTestId("log").textContent?.split("\n").filter(Boolean) ?? [];

/**
 * Texte piloté par l'app (`value`, `inputRef`, `onBlur`) : restauré ou vidé depuis ailleurs sans rappeler
 * `onChange` ; la frappe garde son délai, son seuil, et l'écho de l'app ne retouche pas le texte (D-493).
 */
export const PiloteParLApp: Story = {
  render: () => <Pilote />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = c.getByRole("combobox");
    // Texte de départ : affiché, pas renvoyé à l'app.
    await expect(input).toHaveValue("accès");
    await expect(log(canvasElement)).toEqual([]);
    // Frappe : 300 ms, puis l'app reçoit et renvoie le texte ; l'espace final tapé ensuite reste.
    await userEvent.type(input, " vpn");
    await waitFor(() => expect(log(canvasElement)).toEqual(["envoi « accès vpn »"]));
    await userEvent.type(input, " ");
    await new Promise((r) => setTimeout(r, 400));
    await expect(input).toHaveValue("accès vpn ");
    await expect(log(canvasElement)).toEqual(["envoi « accès vpn »"]);
    // Vidé, puis restauré depuis ailleurs : le champ suit, sans envoi ; la sortie du champ est signalée.
    await userEvent.click(c.getByRole("button", { name: "Réinitialiser les filtres" }));
    await expect(input).toHaveValue("");
    await expect(log(canvasElement)).toEqual(["envoi « accès vpn »", "sortie"]);
    await userEvent.click(c.getByRole("button", { name: "Restaurer la recherche" }));
    await expect(input).toHaveValue("remboursement");
    // La commande de la palette donne le focus par `inputRef`.
    await userEvent.click(c.getByRole("button", { name: "Rechercher (palette)" }));
    await expect(input).toHaveFocus();
    // Sortie avant les 300 ms : l'envoi en attente part d'abord, puis `onBlur`.
    await userEvent.keyboard("{End} client");
    await userEvent.tab();
    await expect(log(canvasElement).slice(-2)).toEqual(["envoi « remboursement client »", "sortie"]);
    await expect(input).toHaveValue("remboursement client");
    await new Promise((r) => setTimeout(r, 400));
    await expect(log(canvasElement)).toHaveLength(4);
  },
};
