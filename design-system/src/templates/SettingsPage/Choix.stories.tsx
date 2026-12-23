import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChoiceDrawing } from "../../components/ChoiceTiles/ChoiceDrawing";
import { KeyForm } from "../../components/KeyForm/KeyForm";
import { ThemePreview } from "../../components/ThemePreview/ThemePreview";
import { Bot, Folder, Globe, Pencil } from "../../icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { SettingsPage, type PlaceSetting, type SettingsCategory, type SettingsSection } from "./SettingsPage";

/* Les lignes à choix des Réglages (D-829 à D-834) : tuiles, segments, échelle, valeur imposée, place d'un travail. */

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  palette: icon("M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2.3a1.8 1.8 0 0 0-1.3 3 1.8 1.8 0 0 1-1.4 3H12M13.5 6.5h.01M17.5 10.5h.01M6.5 12.5h.01M8.5 7.5h.01"),
  chip: icon("M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"),
  laptop: icon("M5 5h14a1 1 0 0 1 1 1v9H4V6a1 1 0 0 1 1-1ZM2 19h20"),
  cloud: icon("M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"),
  sun: icon("M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"),
  moon: icon("M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"),
  half: icon("M12 3v18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"),
  text: icon("M3 5h18v14H3zM7 10h4M7 14h10M15 10h2"),
  wave: icon("M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3"),
  search: icon("M3 6h18M3 12h7M3 18h7M16 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM21 21l-2.9-2.9"),
  pen: icon("M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"),
  route: icon("M6 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM18 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"),
  down: icon("M12 3v12M7 10l5 5 5-5M4 21h16"),
};
const logo = (letter: string, color: string) => (
  <span style={{ background: color }} className="inline-grid size-5 place-items-center rounded-[5px] text-xs font-bold text-[#fff]">
    {letter}
  </span>
);

function Frame({ label, glyph, children, platform = "windows", width }: { label: string; glyph: ReactNode; children: SettingsSection[]; platform?: "windows" | "web"; width?: number }) {
  const category: SettingsCategory = { id: "one", label, icon: glyph, sections: children };
  return (
    <SocleProvider platform={platform} color="tinted" storageKey="choix" windowControls={{ onMinimize: fn(), onToggleMaximize: fn(), onClose: fn(), isMaximized: false }}>
      <div className={width ? "h-150 border border-line" : "fixed inset-0"} {...(width ? { style: { width } } : {})}>
        <SettingsPage groups={[{ id: "g", categories: [category] }]} selectedId="one" onBack={fn()} />
      </div>
    </SocleProvider>
  );
}

const meta: Meta = { title: "Gabarits/SettingsPage/Choix", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

/* ---------- Tuiles, images, segments ---------- */

const editTheme = fn();

function Look() {
  const [mode, setMode] = useState("light");
  const [theme, setTheme] = useState("neutral");
  const [lines, setLines] = useState("wide");
  const dark = mode === "dark" ? "dark" : "light";
  const accents: [string, string, string | undefined][] = [["neutral", "Neutre", undefined], ["slate", "Ardoise", "#4d6374"], ["forest", "Forêt", "#2a6642"], ["sand", "Sable", "#8a5a14"], ["mine", "Mon atelier", "#a4476f"]];
  return (
    <Frame label="Apparence" glyph={I.palette}>
      {[
        {
          id: "look",
          settings: [
            {
              type: "choice",
              id: "mode",
              label: "Clair ou sombre",
              hideLabel: true,
              display: "pictures",
              columns: 3,
              value: mode,
              onChange: setMode,
              options: [
                { id: "light", label: "Clair", icon: I.sun, visual: <ThemePreview scheme="light" /> },
                { id: "dark", label: "Sombre", icon: I.moon, visual: <ThemePreview scheme="dark" /> },
                { id: "auto", label: "Comme l'ordinateur", icon: I.half, visual: <ThemePreview scheme="auto" /> },
              ],
            },
            {
              type: "choice",
              id: "theme",
              label: "Thème",
              hideLabel: true,
              display: "pictures",
              columns: 7,
              value: theme,
              onChange: setTheme,
              options: accents.map(([id, label, accent]) => ({
                id,
                label,
                visual: <ThemePreview scheme={dark} size="sm" {...(accent ? { accent } : {})} />,
                ...(id === "mine" ? { action: { label: "Modifier Mon atelier", icon: <Pencil />, onPress: editTheme } } : {}),
              })),
              create: { label: "Créer", onPress: fn() },
            },
            { type: "choice", id: "lines", label: "Lignes", display: "segments", value: lines, onChange: setLines, options: [{ id: "tight", label: "Serrées" }, { id: "wide", label: "Aérées" }] },
          ],
        },
      ]}
    </Frame>
  );
}

/** Vrai si toute règle `content-visibility: auto` attend un moteur qui laisse dépasser les cadres (D-864). */
function everySkipIsGuarded(rules: CSSRuleList, isGuarded = false): boolean {
  return [...rules].every((rule) => {
    const guarded = isGuarded || (rule instanceof CSSSupportsRule && rule.conditionText.includes("overflow-clip-margin"));
    if (rule instanceof CSSStyleRule && rule.style.getPropertyValue("content-visibility") === "auto" && !guarded) return false;
    return "cssRules" in rule ? everySkipIsGuarded(rule.cssRules as CSSRuleList, guarded) : true;
  });
}

/** Images à choisir, thèmes en petite taille, segments : le choix se voit avant de se lire. */
export const Apparence: Story = {
  render: () => <Look />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Ici, la section saute hors écran ; WebKit, sans marge de découpe, la dessine entière : le cadre n'est pas coupé.
    await expect(getComputedStyle(canvasElement.querySelector("[data-section]") as HTMLElement).contentVisibility).toBe("auto");
    await expect([...document.styleSheets].every((sheet) => everySkipIsGuarded(sheet.cssRules))).toBe(true);
    await userEvent.click(within(c.getByRole("radiogroup", { name: "Thème" })).getByText("Forêt"));
    await waitFor(() => expect(c.getByRole("radio", { name: "Forêt" })).toBeChecked());
    await userEvent.click(within(c.getByRole("radiogroup", { name: "Lignes" })).getByText("Serrées"));
    await waitFor(() => expect(c.getByRole("radio", { name: "Serrées" })).toBeChecked());
    await userEvent.click(c.getByRole("button", { name: "Modifier Mon atelier" }));
    await expect(editTheme).toHaveBeenCalled();
    // Les sept vignettes d'une rangée ont la même taille.
    const widths = new Set([...c.getByRole("radiogroup", { name: "Thème" }).querySelectorAll("[data-theme-preview]")].map((e) => Math.round(e.getBoundingClientRect().width)));
    await expect(widths.size).toBe(1);
  },
};

const right = (id: string, label: string, asked: [boolean, boolean]) => ({
  id,
  label,
  visual: <ChoiceDrawing type="path" icon={<Bot />} stops={[{ icon: <Folder />, isAsked: asked[0] }, { icon: <Globe />, isAsked: asked[1] }]} />,
});

/** Tuiles à bord, dans une section. */
export const Droits: Story = {
  render: () => (
    <Frame label="Agents" glyph={<Bot size={16} />}>
      {[
        {
          id: "rights",
          settings: [
            {
              type: "choice",
              id: "rights",
              label: "Un nouvel agent est",
              display: "tiles",
              value: "free",
              onChange: fn(),
              options: [right("ask", "Il demande tout", [true, true]), right("folders", "Libre dans ses dossiers", [false, true]), right("free", "Libre partout", [false, false])],
            },
            {
              type: "choice",
              id: "close",
              label: "Quand je ferme la fenêtre",
              display: "tiles",
              value: "stay",
              onChange: fn(),
              options: [
                { id: "stay", label: "L'assistant reste là", visual: <ChoiceDrawing type="window" window="closed" mark={<Bot />} /> },
                { id: "quit", label: "L'assistant s'arrête", visual: <ChoiceDrawing type="window" window="closed" /> },
              ],
            },
          ],
        },
      ]}
    </Frame>
  ),
};

/* ---------- Modèle, réflexion, valeur imposée ---------- */

const MODELS = [
  { id: "large", label: "Grand", icon: logo("A", "#a4532f") },
  { id: "small", label: "Rapide", icon: logo("A", "#a4532f") },
  { id: "other", label: "Autre modèle", icon: logo("B", "#33363c") },
];
const LEVELS = ["Faible", "Moyenne", "Élevée", "Très élevée", "Maximale"].map((label, i) => ({ value: String(i), label }));

function Answers() {
  const [model, setModel] = useState<Record<string, string>>({ answer: "large", title: "small", page: "large" });
  const [level, setLevel] = useState("2");
  const menu = (id: string, label: string) => ({ id, label, value: model[id] ?? null, options: MODELS, onChange: (v: string) => setModel((s) => ({ ...s, [id]: v })) });
  return (
    <Frame label="Modèles" glyph={I.chip}>
      {[
        {
          id: "answer",
          settings: [{ type: "selects", id: "answer", label: "Pour vous répondre", selects: [menu("answer", "Modèle")], scale: { label: "Réflexion", value: level, levels: LEVELS, onChange: setLevel } }],
        },
        {
          id: "others",
          layout: "row",
          settings: [
            { type: "selects", id: "title", label: "Pour donner un titre", selects: [menu("title", "Modèle des titres")] },
            { type: "selects", id: "page", label: "Pour vos modules", selects: [menu("page", "Modèle des modules")] },
          ],
        },
        {
          id: "module",
          title: "L'agent de Courrier",
          settings: [
            {
              type: "selects",
              id: "agent",
              label: "L'agent de Courrier",
              selects: [
                { ...menu("answer", "Modèle de Courrier"), lockedReason: "Choisi par Courrier" },
                { id: "rights", label: "Autorisations", value: "free", meta: "comme partout", options: [{ id: "free", label: "Libre partout" }, { id: "ask", label: "Il demande tout" }], onChange: fn() },
              ],
            },
          ],
        },
      ]}
    </Frame>
  );
}

/** Un menu avec logo, son échelle sur la même rangée, deux menus côte à côte, et une valeur imposée. */
export const Modeles: Story = {
  render: () => <Answers />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Grand : Modèle" }));
    await userEvent.click(await within(document.body).findByRole("menuitemradio", { name: "Autre modèle" }));
    await waitFor(() => expect(c.getByRole("button", { name: "Autre modèle : Modèle" })).toBeVisible());
    await userEvent.click(c.getByTitle("Maximale"));
    await waitFor(() => expect(c.getByText("Réflexion maximale")).toBeVisible());
    // Imposée : elle se lit, elle ne s'ouvre pas.
    const locked = c.getByRole("button", { name: "Autre modèle : Modèle de Courrier, Choisi par Courrier" });
    await expect(locked).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(locked);
    await expect(within(document.body).queryByRole("menu")).toBeNull();
    // Deux menus courts sur la même rangée.
    const top = (name: string) => Math.round(c.getByRole("group", { name }).getBoundingClientRect().top);
    await expect(top("Pour donner un titre")).toBe(top("Pour vos modules"));
  },
};

/** La valeur se lit en entier à côté de sa précision, quand la rangée a la place (D-857). */
export const ValeurEtPrecision: Story = {
  render: () => (
    <Frame label="Agenda" glyph={I.chip}>
      {[
        {
          id: "agent",
          settings: [
            { type: "selects", id: "model", label: "Le modèle", selects: [{ id: "model", label: "Modèle", value: "large", options: MODELS, onChange: fn() }] },
            {
              type: "selects",
              id: "rights",
              label: "Ce qu'il peut faire",
              selects: [{ id: "rights", label: "Autorisations", value: "folders", meta: "comme partout", options: [{ id: "folders", label: "Libre dans ses dossiers seulement" }, { id: "ask", label: "Il demande tout" }], onChange: fn() }],
            },
          ],
        },
      ]}
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const value = within(canvasElement).getByText("Libre dans ses dossiers seulement");
    await expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth);
    await waitFor(() => expect(within(canvasElement).getByText("comme partout")).toBeVisible());
  },
};

/* ---------- Sections qui arrivent ---------- */

function Late() {
  const [step, setStep] = useState(0);
  const text = (id: string) => ({ type: "text" as const, id, label: `Texte ${id}`, value: "", onChange: fn() });
  const section = (id: string, width?: "half") => ({ id, title: `Section ${id}`, ...(width ? { width } : {}), settings: [...(id === "c" && step > 0 ? [text("c0")] : []), text(id)] });
  return (
    <>
      <Frame label="Module" glyph={I.chip}>
        {[...(step > 0 ? [section("a")] : []), ...(step > 1 ? [section("x", "half")] : []), section("b", "half"), section("c"), section("d")]}
      </Frame>
      <button type="button" data-more="" onClick={() => setStep((now) => now + 1)}>
        Suite
      </button>
    </>
  );
}

/** Une section arrive devant, puis une autre se met en paire : celles d'après restent les mêmes, leurs lignes aussi, saisie et focus compris (D-856). */
export const SectionsQuiArrivent: Story = {
  render: () => <Late />,
  play: async ({ canvasElement }) => {
    const section = (id: string) => canvasElement.querySelector(`[data-section="${id}"]`) as HTMLElement;
    const kept = ["b", "c", "d"].map(section);
    const field = within(section("c")).getByRole("textbox", { name: "Texte c" });
    await userEvent.type(field, "en cours");
    const more = canvasElement.querySelector("[data-more]") as HTMLElement;
    for (const id of ["a", "x"]) {
      more.click();
      await waitFor(() => expect(section(id)).toBeVisible());
      await expect(["b", "c", "d"].map(section)).toEqual(kept);
      for (const [i, each] of ["b", "c", "d"].entries()) await expect(section(each)).toBe(kept[i]);
      await expect(field).toHaveFocus();
      await expect(field).toHaveValue("en cours");
    }
    // « x » et « b » sont côte à côte.
    await waitFor(() => expect(Math.abs(section("x").getBoundingClientRect().top - section("b").getBoundingClientRect().top)).toBeLessThan(1));
    await expect(section("x").getBoundingClientRect().right).toBeLessThan(section("b").getBoundingClientRect().left);
  },
};

/* ---------- Liste lue à l'ouverture ---------- */

const readModels = fn(() => new Promise<void>((done) => setTimeout(done, 300)));

/** La liste vient d'un service : elle se lit à la première ouverture. Le modèle actuel est déjà là. */
function Online() {
  const [model, setModel] = useState<Record<string, string | null>>({ write: "m-3", title: null });
  const [state, setState] = useState<"unread" | "reading" | "read">("unread");
  const known = [{ id: "m-3", label: "Modèle 3" }];
  const all = Array.from({ length: 24 }, (_, i) => ({ id: `m-${i + 1}`, label: `Modèle ${i + 1}` }));
  const read = () => {
    if (state !== "unread") return;
    setState("reading");
    void readModels().then(() => setState("read"));
  };
  const part = (id: string, label: string, first: typeof known) => ({
    id,
    label,
    value: model[id] ?? null,
    options: state === "read" ? all : first,
    onChange: (v: string) => setModel((s) => ({ ...s, [id]: v })),
    onOpen: read,
    isLoading: state === "reading",
    footerAction: { label: "Changer de clé…", onPress: fn() },
  });
  return (
    <Frame label="Modèles" glyph={I.chip}>
      {[
        {
          id: "online",
          settings: [
            { type: "place", id: "write", label: "Résumer et rédiger", icon: I.pen, value: "online", places: PLACES, onChange: fn(), detail: { type: "menu", menu: part("write", "Modèle de rédaction", known) } },
            { type: "selects", id: "title", label: "Pour donner un titre", selects: [part("title", "Modèle des titres", [])] },
          ],
        },
      ]}
    </Frame>
  );
}

/**
 * `onOpen` : rien n'est lu avant l'ouverture ; le menu montre le modèle actuel et « Chargement… », puis la liste arrive
 * dans le même menu, le filtre garde le focus et la saisie (D-852).
 */
export const ListeLueALOuverture: Story = {
  render: () => <Online />,
  play: async ({ canvasElement }) => {
    readModels.mockClear();
    const c = within(canvasElement);
    const body = within(document.body);
    // Sans option encore lue, la pastille reste.
    await waitFor(() => expect(c.getByRole("button", { name: "Choisir… : Modèle des titres" })).toBeVisible());
    await expect(readModels).not.toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Modèle 3 : Modèle de rédaction" }));
    const menu = await body.findByRole("menu");
    await expect(readModels).toHaveBeenCalledOnce();
    await expect(within(menu).getByRole("menuitemradio", { name: "Modèle 3" })).toHaveAttribute("aria-checked", "true");
    await expect(within(menu).getByText("Chargement…")).toBeInTheDocument();
    const filter = body.getByRole("searchbox", { name: "Filtrer le menu" });
    await waitFor(() => expect(filter).toHaveFocus());
    await userEvent.keyboard("24");
    // La saisie d'avant la réponse trouve ce que la réponse apporte.
    const last = await within(menu).findByRole("menuitemradio", { name: "Modèle 24" });
    await expect(filter).toHaveFocus();
    await expect(filter).toHaveValue("24");
    await expect(within(menu).queryByText("Chargement…")).toBeNull();
    await userEvent.click(last);
    await waitFor(() => expect(c.getByRole("button", { name: "Modèle 24 : Modèle de rédaction" })).toBeVisible());
    // L'autre menu a la liste déjà lue : l'app décide de relire ou non.
    await userEvent.click(c.getByRole("button", { name: "Choisir… : Modèle des titres" }));
    await waitFor(() => expect(within(body.getByRole("menu")).getAllByRole("menuitemradio")).toHaveLength(24));
    await expect(readModels).toHaveBeenCalledOnce();
    await userEvent.keyboard("{Escape}");
  },
};

/* ---------- Place d'un travail ---------- */

const PLACES = [
  { id: "here", label: "Ici", icon: I.laptop },
  { id: "online", label: "En ligne", icon: I.cloud },
];
const giveKey = fn(() => new Promise((r) => setTimeout(r, 40)));

function Works({ width }: { width?: number }) {
  const [place, setPlace] = useState<Record<string, string>>({ speech: "here", voice: "here", search: "online", photo: "here" });
  const [hasKey, setHasKey] = useState(false);
  const [asking, setAsking] = useState<string | null>(null);
  const [model, setModel] = useState("medium");
  const [service, setService] = useState("a");
  const work = (id: string, label: string, description: string, glyph: ReactNode, rest: Partial<PlaceSetting>): PlaceSetting => ({
    type: "place",
    id,
    label,
    description,
    icon: glyph,
    places: PLACES,
    value: place[id] ?? "here",
    onChange: (to) => {
      setPlace((s) => ({ ...s, [id]: to }));
      setAsking(to === "online" && !hasKey ? id : null);
    },
    ...rest,
    ...(asking === id
      ? {
          detail: undefined as never,
          below: (
            <KeyForm
              label="Clé du service"
              service={{ label: "Service", value: service, options: [{ id: "a", label: "Service A" }, { id: "b", label: "Service B" }], onChange: setService }}
              placeholder="Sa clé"
              submitLabel="Essayer et garder"
              onSubmit={async () => {
                await giveKey();
                setHasKey(true);
                setAsking(null);
              }}
              cancelLabel="Rester ici"
              onCancel={() => {
                setPlace((s) => ({ ...s, [id]: "here" }));
                setAsking(null);
              }}
            />
          ),
        }
      : {}),
  });
  return (
    <Frame label="Modèles" glyph={I.chip} {...(width ? { width, platform: "web" } : {})}>
      {[
        {
          id: "works",
          settings: [
            work("speech", "Transcrire votre voix", "Dictée et réunions", I.text, {
              detail: { type: "menu", menu: { id: "m", label: "Modèle de transcription", value: model, options: [{ id: "small", label: "Petit", meta: "0,5 Go" }, { id: "medium", label: "Moyen", meta: "1,5 Go" }], onChange: setModel } },
            }),
            work("voice", "Lire à voix haute", "La voix de l'assistant", I.wave, { detail: { type: "progress", value: 1.1, max: 2.9, text: "1,1 / 2,9 Go" } }),
            work("photo", "Comprendre une photo", "Dire ce qu'elle montre", I.search, { detail: { type: "action", action: { id: "get", label: "Télécharger, 1,8 Go", icon: I.down, onPress: fn() } } }),
            { type: "place", id: "write", label: "Résumer et rédiger", description: "Dans vos modules", icon: I.pen, value: "online", places: [{ id: "online", label: "Toujours en ligne", icon: I.cloud }], detail: { type: "action", action: { id: "key", label: "Ajouter une clé", onPress: fn() } } },
            { type: "place", id: "route", label: "Choisir le bon agent", icon: I.route, value: "here", places: [{ id: "here", label: "Toujours ici", icon: I.laptop }] },
          ],
        },
      ]}
    </Frame>
  );
}

/** Chaque travail dit où il se fait ; sans clé, elle se donne sous la ligne. Les colonnes s'alignent. */
export const Travaux: Story = {
  render: () => <Works />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const speech = c.getByRole("radiogroup", { name: "Transcrire votre voix" });
    const x = () => c.getAllByRole("radiogroup").map((g) => Math.round(g.getBoundingClientRect().left));
    await expect(new Set(x()).size).toBe(1);
    await userEvent.click(within(speech).getByText("En ligne"));
    // Le champ s'ouvre sous la ligne, prêt à taper ; Échap y renonce, sans quitter les Réglages.
    const field = await c.findByLabelText("Clé du service", { selector: "input" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(speech).getByRole("radio", { name: "Ici" })).toBeChecked());
    await userEvent.click(within(speech).getByText("En ligne"));
    await userEvent.type(await c.findByLabelText("Clé du service", { selector: "input" }), "abc{Enter}");
    await waitFor(() => expect(c.queryByRole("form")).toBeNull());
    await expect(giveKey).toHaveBeenCalled();
    await expect(within(speech).getByRole("radio", { name: "En ligne" })).toBeChecked();
    // Une seule place : écrite, sans choix.
    await expect(c.queryByRole("radiogroup", { name: "Choisir le bon agent" })).toBeNull();
    await expect(c.getByText("Toujours ici")).toBeVisible();
  },
};

/** Le champ de la clé, ouvert. */
export const CleDemandee: Story = {
  render: () => <Works />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(within(c.getByRole("radiogroup", { name: "Transcrire votre voix" })).getByText("En ligne"));
    await c.findByLabelText("Clé du service", { selector: "input" });
    // À qui est la clé : le choix du service vient avant le champ.
    await expect(c.getByRole("button", { name: /Service A/ })).toBeVisible();
  },
};

/** Fenêtre étroite : la place et le modèle passent sous le nom. */
export const TravauxEtroits: Story = {
  render: () => <Works width={420} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /Modèles/ }));
    const row = canvasElement.querySelector<HTMLElement>('[data-setting="speech"]')!;
    await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
  },
};
