import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { SocleProvider } from "../../provider/SocleProvider";
import { SettingsPage, type SettingsCategory, type SettingsGroup, type SettingsPageProps } from "./SettingsPage";

/* Le cadre des Réglages (D-825, D-826) : menu, recherche, barre du haut, onglets, interrupteur de rubrique, page d'un élément. */

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  palette: icon("M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2.3a1.8 1.8 0 0 0-1.3 3 1.8 1.8 0 0 1-1.4 3H12M13.5 6.5h.01M17.5 10.5h.01M6.5 12.5h.01M8.5 7.5h.01"),
  menu: icon("M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 3v18"),
  mic: icon("M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"),
  keys: icon("M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 15h10M6 9h.01M10 9h.01M14 9h.01M18 9h.01"),
  bot: icon("M4 8h16v11H4zM12 4v4M9 13h.01M15 13h.01"),
  chip: icon("M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"),
  brain: icon("M12 5a3 3 0 0 0-6 .5A4 4 0 0 0 4 12a4 4 0 0 0 3 6.5A3 3 0 0 0 12 19ZM12 5a3 3 0 0 1 6 .5 4 4 0 0 1 2 6.5 4 4 0 0 1-3 6.5 3 3 0 0 1-5 .5Z"),
  clock: icon("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 6v6l4 2"),
  box: icon("m21 8-9-5-9 5v8l9 5 9-5ZM3 8l9 5 9-5M12 13v8"),
  key: icon("M2 18v3h4l1-1v-2h2v-2h2l1.4-1.4a6 6 0 1 0-4-4ZM16.5 7.5h.01"),
  archive: icon("M2 3h20v5H2zM4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"),
  power: icon("M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0"),
  pause: icon("M6 4h4v16H6zM14 4h4v16h-4z"),
  out: icon("M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"),
  mail: icon("M2 5h20v14H2zM2 7l10 7L22 7"),
  chart: icon("M3 3v18h18M8 17v-5M13 17V8M18 17v-8"),
};

const MODULES = [
  { id: "mail", label: "Courrier", icon: I.mail, hue: "blue" as const },
  { id: "quotes", label: "Devis", icon: I.chart, hue: "teal" as const },
];

interface FrameProps extends Partial<SettingsPageProps> {
  start?: string;
  platform?: "web" | "macos" | "windows";
  /** Largeur d'une fenêtre étroite ; sinon toute la fenêtre. */
  width?: number;
  onPause?: () => void;
  onVoice?: (on: boolean) => unknown;
}

function Frame({ start = "voice", platform = "windows", width, onPause, onVoice, ...rest }: FrameProps) {
  const [selected, setSelected] = useState(start);
  const [tab, setTab] = useState("you");
  const [voice, setVoice] = useState(true);
  const [language, setLanguage] = useState("fr");
  const [open, setOpen] = useState<string | null>(null);
  const module = MODULES.find((x) => x.id === open);
  const plain = (id: string, label: string, ic: ReactNode): SettingsCategory => ({ id, label, icon: ic, sections: [{ id: "all", settings: [{ type: "switch", id: "on", label: "Actif", value: true, onChange: () => undefined }] }] });
  const groups: SettingsGroup[] = [
    {
      id: "you",
      title: "Vous",
      categories: [
        plain("look", "Apparence", I.palette),
        plain("menu", "Menu", I.menu),
        {
          id: "voice",
          label: "Voix",
          icon: I.mic,
          keywords: ["micro"],
          tabs: [
            { id: "speaks", label: "Il parle" },
            { id: "you", label: "Vous parlez" },
            { id: "meeting", label: "En réunion" },
          ],
          activeTab: tab,
          onTabChange: setTab,
          mainSwitch: {
            label: "Voix",
            value: voice,
            onChange: async (on) => {
              await onVoice?.(on);
              setVoice(on);
            },
            onText: "Activée",
            offText: "Coupée",
          },
          sections: [
            { id: "speed", tab: "speaks", title: "Vitesse", settings: [{ type: "select", id: "speed", label: "Vitesse", value: "1", options: [{ id: "1", label: "Normale" }, { id: "2", label: "Rapide" }], width: "sm", onChange: () => undefined }] },
            {
              id: "dictation",
              tab: "you",
              settings: [{ type: "switch", id: "dictation", label: "Dictée", value: true, onChange: () => undefined }],
              content: <SegmentedControl label="Langue parlée" options={[{ value: "fr", label: "Français" }, { value: "en", label: "Anglais" }, { value: "both", label: "Les deux" }]} value={language} onChange={setLanguage} />,
            },
            { id: "talk", tab: "you", title: "Conversation à la voix", settings: [{ type: "switch", id: "cut", label: "Le couper en parlant, avec un casque", value: true, onChange: () => undefined }] },
            { id: "room", tab: "meeting", settings: [{ type: "switch", id: "hears", label: "La réunion l'entend", value: false, onChange: () => undefined }, { type: "switch", id: "mic", label: "Envoyer mon micro", value: true, onChange: () => undefined }] },
          ],
        },
        plain("keys", "Raccourcis", I.keys),
      ],
    },
    {
      id: "assistant",
      title: "Assistant",
      categories: [
        plain("agents", "Agents", I.bot),
        plain("models", "Modèles", I.chip),
        {
          id: "memory",
          label: "Mémoire",
          icon: I.brain,
          actions: [{ id: "pause", label: "Mettre en pause", icon: I.pause, onPress: () => onPause?.() }],
          mainSwitch: { label: "Mémoire", value: true, onChange: () => undefined, onText: "Activée", offText: "Coupée" },
          sections: [{ id: "keep", title: "Il retient ce qui se passe dans", settings: MODULES.map((x) => ({ type: "switch" as const, id: x.id, label: x.label, value: true, onChange: () => undefined })) }],
        },
        plain("jobs", "Automatisations", I.clock),
      ],
    },
    {
      id: "home",
      title: "Maison",
      categories: [
        {
          id: "modules",
          label: "Modules",
          icon: I.box,
          count: 2,
          searchEntries: MODULES.map((x) => ({ id: x.id, label: x.label, onSelect: () => setOpen(x.id) })),
          ...(module
            ? {
                page: { id: module.id, title: module.label, icon: module.icon, hue: module.hue, backLabel: "Tous les modules", onBack: () => setOpen(null), actions: [{ id: "open", label: "Ouvrir", icon: I.out, onPress: () => undefined }] },
                sections: [{ id: module.id, title: "Notifications", settings: [{ type: "switch" as const, id: "notify", label: "Quand un message arrive", value: true, onChange: () => undefined }] }],
              }
            : { sections: [{ id: "list", settings: MODULES.map((x) => ({ type: "item" as const, id: x.id, label: x.label, icon: x.icon, hue: x.hue, actions: [{ id: "see", label: "Régler", primary: true, onPress: () => setOpen(x.id) }] })) }] }),
        },
        plain("accounts", "Comptes", I.key),
        plain("backups", "Sauvegardes", I.archive),
      ],
    },
    { id: "computer", title: "Ordinateur", categories: [plain("system", "Système", I.power)] },
  ];
  return (
    <SocleProvider platform={platform} density="desktop" color="tinted" storageKey="reglages-cadre" {...(platform === "windows" ? { windowControls: { onMinimize: () => undefined, onToggleMaximize: () => undefined, onClose: () => undefined } } : {})}>
      <div style={width === undefined ? { position: "fixed", inset: 0 } : { height: "100vh", width }}>
        <SettingsPage onBack={() => undefined} groups={groups} selectedId={selected} onSelectionChange={setSelected} {...rest} />
      </div>
    </SocleProvider>
  );
}

const meta: Meta<typeof Frame> = {
  title: "Gabarits/SettingsPage/Cadre",
  component: Frame,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof Frame>;

/** Toute la fenêtre : le nom une seule fois, les onglets et l'interrupteur de la rubrique dans la barre du haut (D-825). */
export const Onglets: Story = {
  render: (args) => <Frame {...args} />,
  args: { onVoice: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const bar = canvasElement.querySelector("header")!;
    await expect(c.getAllByRole("heading", { name: "Voix" })).toHaveLength(1);
    // Le menu et la barre ont la même hauteur en haut : un seul trait d'un bord à l'autre.
    const search = c.getByRole("search").getBoundingClientRect();
    const box = bar.getBoundingClientRect();
    await expect(Math.abs(search.top + search.height / 2 - (box.top + (box.height - 1) / 2))).toBeLessThanOrEqual(1);
    await expect(within(bar).getByRole("tab", { name: "Vous parlez" })).toHaveAttribute("aria-selected", "true");
    await expect(c.getByRole("tabpanel", { name: "Vous parlez" })).toContainElement(c.getByRole("switch", { name: "Dictée" }));
    await userEvent.click(within(bar).getByRole("tab", { name: "En réunion" }));
    await expect(await c.findByRole("switch", { name: "Envoyer mon micro" })).toBeInTheDocument();
    await expect(c.queryByRole("switch", { name: "Dictée" })).toBeNull();
    // L'interrupteur de la rubrique dit son état ; coupée, elle s'estompe et reste réglable.
    const main = within(bar).getByRole("switch", { name: "Voix" });
    await expect(bar).toHaveTextContent("Activée");
    await userEvent.click(main);
    await expect(args.onVoice).toHaveBeenCalledWith(false);
    await waitFor(() => expect(bar).toHaveTextContent("Coupée"));
    await expect(c.getByRole("switch", { name: "Envoyer mon micro" })).toBeEnabled();
    await userEvent.click(main);
    // Une autre rubrique : ses propres boutons, sans onglets.
    await userEvent.click(c.getByRole("button", { name: "Mémoire" }));
    await expect(within(bar).queryByRole("tab")).toBeNull();
    await expect(within(bar).getByRole("button", { name: "Mettre en pause" })).toBeVisible();
  },
};

/** La recherche ouvre la rubrique, son onglet, puis entoure le réglage ; Mod+F y va (D-826). */
export const ReglageTrouve: Story = {
  render: (args) => <Frame {...args} start="look" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.keyboard("{Control>}f{/Control}");
    const search = c.getByRole("searchbox", { name: "Rechercher un réglage" });
    await expect(search).toHaveFocus();
    await userEvent.type(search, "casque{Enter}");
    const row = await waitFor(() => {
      const el = canvasElement.querySelector<HTMLElement>('[data-setting="cut"]');
      expect(el).toHaveAttribute("data-found");
      return el!;
    });
    await expect(c.getByRole("tab", { name: "Vous parlez" })).toHaveAttribute("aria-selected", "true");
    await expect(row).toBeVisible();
    // Un réglage d'un autre onglet.
    await userEvent.clear(search);
    await userEvent.type(search, "mon micro{Enter}");
    await waitFor(() => expect(c.getByRole("tab", { name: "En réunion" })).toHaveAttribute("aria-selected", "true"));
    await waitFor(() => expect(canvasElement.querySelector('[data-setting="mic"]')).toHaveAttribute("data-found"));
    // Le trait s'efface seul.
    await waitFor(() => expect(canvasElement.querySelector("[data-found]")).toBeNull(), { timeout: 3500 });
  },
};

/** Page d'un élément : son nom et ses boutons prennent la barre ; la flèche ou l'entrée du menu ramènent à la liste (D-825). */
export const PageDUnElement: Story = {
  render: (args) => <Frame {...args} start="modules" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation");
    const entry = within(nav).getByRole("button", { name: /^Modules/ });
    // Ce qui attend l'utilisateur est en accent, et se lit.
    await expect(entry).toHaveAccessibleName(/2 à voir$/);
    await userEvent.click(c.getAllByRole("button", { name: "Régler" })[0]!);
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Courrier");
    await expect(entry).toHaveAttribute("aria-current", "page");
    await expect(c.getByRole("button", { name: "Ouvrir" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Tous les modules" }));
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Modules");
    // La recherche ouvre la page d'un élément ; l'entrée du menu en sort.
    const search = c.getByRole("searchbox", { name: "Rechercher un réglage" });
    await userEvent.type(search, "devis");
    await userEvent.click(within(within(nav).getByRole("group", { name: "Modules" })).getByRole("button", { name: "Devis" }));
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Devis");
    await userEvent.clear(search);
    await userEvent.click(within(nav).getByRole("button", { name: /^Modules/ }));
    await expect(c.getByRole("heading", { level: 1 })).toHaveTextContent("Modules");
  },
};

/** macOS : la place des feux en haut du menu, la recherche dessous ; Échap et la flèche quittent (D-020, D-825). */
export const Mac: Story = {
  render: (args) => <Frame {...args} platform="macos" start="memory" />,
  args: { onBack: fn(), onPause: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation").getBoundingClientRect();
    await expect(c.getByRole("search").getBoundingClientRect().top - nav.top).toBeGreaterThanOrEqual(40);
    // Toute la barre et le haut du menu déplacent la fenêtre.
    await expect(canvasElement.querySelectorAll('[data-tauri-drag-region="deep"]')).toHaveLength(3);
    await userEvent.click(c.getByRole("button", { name: "Mettre en pause" }));
    await expect(args.onPause).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    await expect(args.onBack).toHaveBeenCalledTimes(1);
    await userEvent.click(c.getByRole("button", { name: "Revenir" }));
    await expect(args.onBack).toHaveBeenCalledTimes(2);
  },
};

/** Fenêtre étroite : le menu seul, puis la rubrique ; ses onglets ont leur ligne sous le nom (D-208). */
export const Etroite: Story = {
  render: (args) => <Frame {...args} platform="web" start="look" width={420} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole("button", { name: "Voix" }));
    await expect(c.queryByRole("navigation")).toBeNull();
    const bar = canvasElement.querySelector("header")!.getBoundingClientRect();
    await expect(c.getByRole("tab", { name: "Vous parlez" }).getBoundingClientRect().top).toBeGreaterThanOrEqual(bar.bottom);
    await userEvent.click(c.getByRole("button", { name: "Retour aux rubriques" }));
    await expect(c.getByRole("navigation")).toBeInTheDocument();
  },
};
