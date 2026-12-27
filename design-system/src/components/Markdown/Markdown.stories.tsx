import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { splitMarkdownBlocks } from "../../lib/markdownBlocks";
import { Markdown, markdownBlocksRead } from "./Markdown";

const meta: Meta<typeof Markdown> = {
  title: "Composants/Markdown",
  component: Markdown,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-[640px]">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof Markdown>;

const DOC = `# Compte rendu du 12 mars

Présents : **Lina**, _Marc_ et l'équipe support. Voir la [procédure](https://example.com/procedure) et la [page interne](#suivi).

## Décisions
- Mise en ligne le \`lundi\`
- Gel des changements la veille
  - sauf correctifs ~~mineurs~~ urgents

1. Prévenir
2. Publier

## Suivi
- [x] Prévenir les clients
- [ ] Mettre à jour la FAQ

> Garder une marge d'une journée en cas de retour.

| Tâche | Responsable | Jours |
|---|:---:|---:|
| Tests | Lina | 2 |
| Documentation | Marc | 1 |

---

\`\`\`sh
npm run build && npm run deploy
\`\`\`
`;

/** Titres, listes, citation, code, tableau et trait au style de D-301. */
export const Document: Story = {
  args: { children: DOC },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const h = c.getByRole("heading", { name: "Compte rendu du 12 mars" });
    await expect(h.tagName).toBe("H2");
    await expect(getComputedStyle(h).fontWeight).toBe("600");
    const quote = canvasElement.querySelector("blockquote")!;
    await expect(getComputedStyle(quote).borderLeftWidth).toBe("3px");
    await expect(c.getByRole("separator")).toBeInTheDocument();
    await expect(c.getByText("lundi").tagName).toBe("CODE");
    await expect(c.getByText("mineurs").tagName).toBe("DEL");
    await expect(canvasElement.querySelector("ol")).not.toBeNull();
  },
};

/** La phrase dite est une étiquette dans sa ligne (D-900) : un seul cadre, gras compris ; longue, deux cadres entiers. */
export const PhraseDiteEtiquette: Story = {
  args: { children: "" },
  render: () => (
    <div style={{ width: 430 }}>
      <Markdown spoken={{ text: "celui de 8 h 12 est direct et le moins cher.", onReplay: fn() }}>{"J’ai comparé les trois horaires : celui de **8 h 12** est direct et le moins cher. Les deux autres ont un changement à Bordeaux."}</Markdown>
      <Markdown spoken={{ text: "Le devis de la toiture est arrivé ce matin, il est plus élevé que prévu, et l’entreprise attend votre accord avant vendredi." }}>{"Le devis de la toiture est arrivé ce matin, il est plus élevé que prévu, et l’entreprise attend votre accord avant vendredi. Le détail est dans le document."}</Markdown>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [short, long, ...others] = [...canvasElement.querySelectorAll<HTMLElement>("[data-said]")];
    await expect(others).toHaveLength(0);
    await expect(short?.querySelector("strong")).toHaveTextContent("8 h 12");
    await expect(getComputedStyle(short as HTMLElement).borderTopWidth).toBe("1px");
    await expect(parseFloat(getComputedStyle(short as HTMLElement).paddingLeft)).toBeGreaterThanOrEqual(8);
    // Coupée par la fin de la ligne : chaque morceau garde son cadre, et ils ne se touchent pas.
    for (const said of [short, long] as HTMLElement[]) {
      const rows = [...said.getClientRects()].sort((a, b) => a.top - b.top);
      for (const [at, row] of rows.entries()) if (at > 0) await expect(row.top - (rows[at - 1] as DOMRect).bottom).toBeGreaterThanOrEqual(1);
    }
    await expect((long as HTMLElement).getClientRects().length).toBeGreaterThan(1);
    await expect(getComputedStyle(long as HTMLElement).boxDecorationBreak).toBe("clone");
  },
};

/** La phrase dite a un fond doux et un haut-parleur qui la redit ; sans `onReplay` (voix éteinte), pas de bouton (D-885). */
export const PhraseDite: Story = {
  args: { children: "J’ai cherché chez **trois** marchands. Le chargeur est **dans le panier**. Il arrive jeudi.", spoken: { text: "Le chargeur est dans le panier.", onReplay: fn() } },
  render: (args) => (
    <>
      <Markdown {...args} />
      <Markdown spoken={{ text: "Il arrive jeudi.", isSpeaking: true }}>Il arrive jeudi.</Markdown>
    </>
  ),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const buttons = c.getAllByRole("button", { name: "Réécouter" });
    await expect(buttons).toHaveLength(1);
    await userEvent.click(buttons[0] as HTMLElement);
    await expect(args.spoken?.onReplay).toHaveBeenCalledOnce();
    await expect(canvasElement.querySelector("[data-speaking]")).toHaveTextContent("Il arrive jeudi.");
    await expect(canvasElement.querySelector("mark")).toBeNull();
  },
};

/** `headingLevel` règle le niveau HTML, pas la taille (D-302). */
export const NiveauDesTitres: Story = {
  args: { children: "# Titre\n\n## Sous-titre\n\n###### Petit", headingLevel: 3 },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Titre" }).tagName).toBe("H3");
    await expect(c.getByRole("heading", { name: "Sous-titre" }).tagName).toBe("H4");
    await expect(c.getByRole("heading", { name: "Petit" }).tagName).toBe("H6");
    const size = (n: string) => parseFloat(getComputedStyle(c.getByRole("heading", { name: n })).fontSize);
    await expect(size("Titre")).toBeGreaterThan(size("Sous-titre"));
  },
};

/** Liens : `Link`, externe avec flèche ; `onLinkPress` reçoit l'adresse sans naviguer (D-303). */
export const Liens: Story = {
  args: { children: "Lire la [procédure](https://example.com/procedure) ou la [note](notes/suivi.md).", onLinkPress: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const ext = c.getByRole("link", { name: /procédure.*S'ouvre dans le navigateur/ });
    await expect(ext).toHaveAttribute("href", "https://example.com/procedure");
    let prevented = false;
    const spy = (e: MouseEvent) => (prevented = e.defaultPrevented);
    canvasElement.addEventListener("click", spy);
    await userEvent.click(c.getByRole("link", { name: "note" }));
    canvasElement.removeEventListener("click", spy);
    await expect(args.onLinkPress).toHaveBeenCalledWith("notes/suivi.md");
    await expect(prevented).toBe(true);
    await userEvent.tab({ shift: true });
    await expect(ext).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onLinkPress).toHaveBeenCalledWith("https://example.com/procedure");
  },
};

/** Adresse `javascript:` retirée ; HTML écrit dans le texte ignoré (D-303). */
export const Securite: Story = {
  args: { children: 'Un [piège](javascript:alert(1)) et <b data-testid="html">du HTML</b> <script>alert(1)</script>.' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("link")).toBeNull();
    await expect(c.getByText(/piège/)).toBeInTheDocument();
    await expect(canvasElement.querySelector("[data-testid=html]")).toBeNull();
    await expect(canvasElement.querySelector("script")).toBeNull();
  },
};

/** Image : un lien sans `renderImage` ; le rendu de l'app avec (D-303). */
export const Images: Story = {
  args: { children: "![Schéma du réseau](https://example.com/reseau.png)\n\n![](https://example.com/sans-texte.png)" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(canvasElement.querySelector("img")).toBeNull();
    await expect(c.getByRole("link", { name: /Schéma du réseau/ })).toHaveAttribute("href", "https://example.com/reseau.png");
    await expect(c.getByRole("link", { name: /^Image/ })).toBeInTheDocument();
  },
};

/** Avec `renderImage`, l'app affiche l'image elle-même. */
export const ImagesParLApp: Story = {
  args: {
    children: "![Logo](logo.png)",
    renderImage: (src, alt) => <span data-testid="image">{`${alt} : ${src}`}</span>,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId("image")).toHaveTextContent("Logo : logo.png");
  },
};

/** « Copier le bloc » : copie sans le retour final, coche et « Bloc copié » (D-304). */
export const CopierLeBloc: Story = {
  args: { children: "```\nnpm run build\n```" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const write = fn().mockResolvedValue(undefined);
    const original = navigator.clipboard.writeText;
    Object.defineProperty(navigator.clipboard, "writeText", { value: write, configurable: true });
    try {
      await expect(c.getByRole("region", { name: "Extrait de code" })).toHaveTextContent("npm run build");
      await userEvent.click(c.getByRole("button", { name: "Copier le bloc" }));
      await expect(write).toHaveBeenCalledWith("npm run build");
      await waitFor(() => expect(c.getByRole("button", { name: "Bloc copié" })).toBeInTheDocument());
    } finally {
      Object.defineProperty(navigator.clipboard, "writeText", { value: original, configurable: true });
    }
  },
};

/** `renderCode` remplace un bloc d'un langage ; les autres blocs restent (D-304). */
export const RenduDeCode: Story = {
  args: {
    children: "```schema\nA -> B\n```\n\n```js\nconst a = 1;\n```",
    renderCode: (language, text) => (language === "schema" ? <div data-testid="schema">{`Schéma : ${text}`}</div> : undefined),
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId("schema")).toHaveTextContent("Schéma : A -> B");
    await expect(c.getAllByRole("region", { name: "Extrait de code" })).toHaveLength(1);
  },
};

/** Tableau statique dans une région « Tableau », alignement GFM (D-304). */
export const Tableau: Story = {
  args: { children: "| Tâche | Jours |\n|---|---:|\n| Tests de bout en bout sur tous les navigateurs | 2 |" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const region = c.getByRole("region", { name: "Tableau" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(c.queryByRole("grid")).toBeNull();
    await expect(getComputedStyle(c.getByRole("columnheader", { name: "Jours" })).textAlign).toBe("end");
  },
};

/** Tableau large dans une petite place : aucun mot ne se coupe, le tableau défile seul (D-874). */
export const TableauLarge: Story = {
  args: {
    children:
      "| Lot | Entreprise | Contact | Avancement | Montant |\n|---|---|---|---|---:|\n| Maçonnerie | Établissements Delacroix | contact@delacroix.example | Terminé, réserves levées le 12 décembre | 18 200 € |\n| Électricité | Lumen | bonjour@lumen.example | En cours | 9 450 € |",
  },
  render: (args) => (
    <div style={{ width: 360 }}>
      <Markdown {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const region = c.getByRole("region", { name: "Tableau" });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(region.clientWidth).toBeLessThanOrEqual(360);
    // Un fondu dit qu'il continue à droite, puis à gauche.
    await waitFor(() => expect(region).toHaveAttribute("data-goes-on", "end"));
    region.scrollLeft = region.scrollWidth;
    await waitFor(() => expect(region).toHaveAttribute("data-goes-on", "start"));
    // Une seule ligne : le mot et le montant sont entiers.
    for (const text of ["Maçonnerie", "contact@delacroix.example", "18 200 €"]) {
      const range = document.createRange();
      range.selectNodeContents(c.getByText(text));
      await expect(range.getClientRects().length).toBe(1);
    }
  },
};

/** Cases statiques, nommées « Fait » ou « À faire » (D-304). */
export const Taches: Story = {
  args: { children: "- [x] Prévenir les clients\n- [ ] Mettre à jour la FAQ" },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("checkbox")).toBeNull();
    await expect(c.getByRole("img", { name: "Fait" })).toBeInTheDocument();
    await expect(c.getByRole("img", { name: "À faire" })).toBeInTheDocument();
  },
};

/**
 * Image rendue par l'app en bloc (vignette faite de `div`) : son paragraphe devient un `div`, jamais un `p`
 * qui contiendrait un `div` (avertissement de React) ; les paragraphes sans image restent des `p` (D-494).
 */
export const ImageEnBloc: Story = {
  args: {
    children: "Avant l'image.\n\n![Schéma du réseau](reseau.png)\n\nTexte avec ![Logo](logo.png) dans la phrase.\n\nUn paragraphe sans image.",
    renderImage: (src, alt) => (
      <div data-testid="vignette" className="inline-block rounded-md border border-line p-2 text-sm">
        <div>{alt}</div>
        <div className="text-fg-3">{src}</div>
      </div>
    ),
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId("vignette")).toHaveLength(2);
    await expect(canvasElement.querySelector("p div")).toBeNull();
    await expect(c.getByText("Avant l'image.").tagName).toBe("P");
    await expect(c.getByText("Un paragraphe sans image.").tagName).toBe("P");
    await expect(c.getByText(/Texte avec/).tagName).toBe("DIV");
  },
};

/** Textes où une coupure mal placée changerait le rendu : liste espacée, code dans une liste, notes, définitions, HTML. */
const DECOUPES: [name: string, text: string, blocks: number][] = [
  ["document", DOC, 0],
  ["paragraphes", "Un.\n\nDeux.\n\n\nTrois.", 3],
  ["liste espacée", "- a\n\n- b\n\n  suite de b\n\n- c\n\nAprès la liste.", 2],
  ["liste numérotée", "1. un\n\n2. deux\n\n10. dix\n\nFin.", 2],
  ["code avec lignes vides", "Avant.\n\n```js\nconst a = 1;\n\nconst b = 2;\n```\n\nAprès.", 3],
  ["code pas encore fermé", "Avant.\n\n```js\nconst a = 1;\n\nconst b", 2],
  ["code dans une liste", "- a\n\n  ```\n  x\n\n  y\n  ```\n\nAprès.", 2],
  ["code indenté", "Avant.\n\n    x\n\n    y\n\nAprès.", 2],
  ["clôtures de tailles différentes", "````md\n```js\n\na\n```\n\n````\n\nAprès.", 2],
  ["définition de lien", "Voir [le guide].\n\nTexte.\n\n[le guide]: https://example.com", 1],
  ["note", "Texte[^1].\n\nSuite.\n\n[^1]: La note.", 1],
  ["commentaire HTML", "Avant.\n\n<!-- a\n\nb -->\n\nAprès.", 1],
  ["code collé à une balise", "<div>\n```js\n\na\n```\n\nAprès.\n\nFin.", 1],
  ["citation, tableau, trait", "> a\n\n> b\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n---\n\nFin.", 5],
];

/** Découpé en blocs, un texte donne le même HTML que lu d'un seul tenant, à chaque étape de son écriture (D-655). */
export const RenduParBlocs: Story = {
  args: { children: "" },
  render: () => (
    <>
      {DECOUPES.flatMap(([name, text]) =>
        [1, 0.75, 0.5, 0.25].map((part) => {
          const written = text.slice(0, Math.ceil(text.length * part));
          return (
            <div key={`${name}-${part}`} data-case={`${name}, ${part * 100} %`}>
              <div data-whole="">
                <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>
                  {written}
                </ReactMarkdown>
              </div>
              <div data-blocks="">
                {splitMarkdownBlocks(written).map((block, index) => (
                  <ReactMarkdown key={index} remarkPlugins={[remarkGfm]} skipHtml>
                    {block}
                  </ReactMarkdown>
                ))}
              </div>
            </div>
          );
        }),
      )}
    </>
  ),
  play: async ({ canvasElement }) => {
    // Seuls les retours à la ligne entre deux blocs, invisibles, peuvent différer.
    const html = (element: Element | null) => element?.innerHTML.replace(/>\n+</g, "><").trim();
    const cases = canvasElement.querySelectorAll("[data-case]");
    await expect(cases).toHaveLength(DECOUPES.length * 4);
    for (const one of cases)
      await expect(html(one.querySelector("[data-blocks]")), one.getAttribute("data-case") ?? "").toBe(html(one.querySelector("[data-whole]")));
    for (const [name, text, count] of DECOUPES) {
      const blocks = splitMarkdownBlocks(text);
      await expect(blocks.join(""), name).toBe(text);
      if (count) await expect(blocks, name).toHaveLength(count);
    }
  },
};

const drawn = fn();
const drawSchema = (language: string, text: string) => {
  if (language !== "schema") return undefined;
  drawn(text);
  return <div data-testid="schema">{text}</div>;
};

/** Pendant l'écriture d'une réponse, un bloc fini n'est ni relu ni redessiné : seul le dernier change (D-655). */
export const EcritureEnCours: Story = {
  args: { children: "" },
  render: function Ecriture() {
    const [text, setText] = useState("Début.\n\n```schema\nA -> B\n```\n\nLa suite");
    return (
      <>
        <button type="button" onClick={() => setText((before) => `${before} arrive`)}>
          Écrire
        </button>
        <Markdown renderCode={drawSchema}>{text}</Markdown>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const first = c.getByText("Début.");
    drawn.mockClear();
    for (let i = 0; i < 3; i += 1) await userEvent.click(c.getByRole("button", { name: "Écrire" }));
    await expect(c.getByText("La suite arrive arrive arrive")).toBeInTheDocument();
    await expect(c.getByText("Début.")).toBe(first);
    await expect(drawn).not.toHaveBeenCalled();
  },
};

/**
 * Un bloc déjà lu n'est pas relu : remonté (relevé qui défile, conversation rouverte), il reprend son rendu en mémoire.
 * Les rendus de chaque instance (`renderImage`, `headingLevel`) restent les siens (D-699).
 */
export const BlocDejaLu: Story = {
  args: { children: "" },
  render: function DejaLu() {
    const [shown, setShown] = useState(true);
    const text = "## Bloc déjà lu\n\nUn paragraphe avec ![un schéma](schema.png) dedans.";
    return (
      <>
        <button type="button" onClick={() => setShown((v) => !v)}>
          Basculer
        </button>
        {shown && (
          <>
            <div data-testid="a">
              <Markdown headingLevel={2} renderImage={(src) => <span>{`Image A : ${src}`}</span>}>
                {text}
              </Markdown>
            </div>
            <div data-testid="b">
              <Markdown headingLevel={4} renderImage={(src) => <span>{`Image B : ${src}`}</span>}>
                {text}
              </Markdown>
            </div>
          </>
        )}
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Même texte, deux instances : chacune avec son niveau de titre (`##` vaut le niveau suivant) et son rendu d'image.
    await expect(within(c.getByTestId("a")).getByRole("heading", { level: 3, name: "Bloc déjà lu" })).toBeInTheDocument();
    await expect(within(c.getByTestId("b")).getByRole("heading", { level: 5, name: "Bloc déjà lu" })).toBeInTheDocument();
    await expect(within(c.getByTestId("a")).getByText("Image A : schema.png")).toBeInTheDocument();
    await expect(within(c.getByTestId("b")).getByText("Image B : schema.png")).toBeInTheDocument();
    // Démonté puis remonté : aucun bloc n'est relu.
    const read = markdownBlocksRead();
    await userEvent.click(c.getByRole("button", { name: "Basculer" }));
    await userEvent.click(c.getByRole("button", { name: "Basculer" }));
    await expect(within(c.getByTestId("b")).getByText("Image B : schema.png")).toBeInTheDocument();
    await expect(markdownBlocksRead()).toBe(read);
  },
};

/** Passages surlignés dans un texte mis en forme : à leur première place, à travers le gras ; la liste reste une liste (D-870). */
export const PassagesSurlignes: Story = {
  args: {
    children: "La remise s'applique : **2 040 €** par an, au lieu de 2 400 €.\n\n1. le devis signé ;\n2. les accès au serveur, le 18 janvier.\n\nRendez-vous le 18 janvier.",
    marks: [{ text: "**2 040 €** par an", source: "ticket PRJ-412" }, { text: "18 janvier" }, { text: "absent du texte" }],
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const marks = [...canvasElement.querySelectorAll("mark")];
    await expect(marks.map((mark) => mark.firstChild?.textContent)).toEqual(["2 040 €", " par an", "18 janvier"]);
    await expect(marks[0]?.closest("strong")).not.toBeNull();
    await expect(c.getAllByRole("listitem")).toHaveLength(2);
    await expect(marks[2]?.closest("li")).not.toBeNull();
    await expect(canvasElement.textContent).toContain("au lieu de 2 400 €");
  },
};
