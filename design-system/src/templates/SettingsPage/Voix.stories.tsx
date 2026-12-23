import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Alert } from "../../components/Alert/Alert";
import { ChoiceDrawing } from "../../components/ChoiceTiles/ChoiceDrawing";
import { LinkChain } from "../../components/LinkChain/LinkChain";
import { PauseScale, type Pause } from "../../components/PauseScale/PauseScale";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { SoundWave } from "../../components/SoundWave/SoundWave";
import { VoicePreview } from "../../components/VoicePreview/VoicePreview";
import { Bell, Bot, Clock, Mic, Pencil, Search, SquareTerminal } from "../../icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { SettingsPage, type SettingsCategory, type SettingsSection, type ShortcutSetting } from "./SettingsPage";

/* La voix et les raccourcis dans les Réglages (D-835 à D-840). */

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const I = {
  monitor: icon("M3 4h18v12H3zM8 20h8M12 16v4"),
  keyboard: icon("M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8"),
  volume: icon("M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"),
  wave: icon("M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3"),
  headphones: icon("M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"),
  send: icon("m22 2-7 20-4-9-9-4zM22 2 11 13"),
  plug: icon("M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"),
  video: icon("M3 6h12v12H3zM15 10l6-3v10l-6-3z"),
};

function Frame({ label, glyph, sections, tabs, width }: { label: string; glyph: ReactNode; sections: SettingsSection[]; tabs?: SettingsCategory["tabs"]; width?: number }) {
  const category: SettingsCategory = { id: "one", label, icon: glyph, sections, ...(tabs ? { tabs } : {}) };
  return (
    <SocleProvider platform={width ? "web" : "windows"} color="tinted" storageKey="voix" windowControls={{ onMinimize: fn(), onToggleMaximize: fn(), onClose: fn(), isMaximized: false }}>
      <div className={width ? "h-150 border border-line" : "fixed inset-0"} {...(width ? { style: { width } } : {})}>
        <SettingsPage groups={[{ id: "g", categories: [category] }]} selectedId="one" onBack={fn()} />
      </div>
    </SocleProvider>
  );
}

const meta: Meta = { title: "Gabarits/SettingsPage/Voix", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

/* ---------- L'assistant parle ---------- */

const saved = fn();

function Speaks() {
  const [voice, setVoice] = useState("computer");
  const [isPlaying, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(160);
  const [when, setWhen] = useState<Record<string, boolean>>({ speak: true, write: false, notify: false });
  const reply = (id: string, label: string, glyph: ReactNode) => ({ type: "switch" as const, id, label, icon: glyph, value: Boolean(when[id]), onChange: (on: boolean) => setWhen((w) => ({ ...w, [id]: on })) });
  return (
    <Frame
      label="Voix"
      glyph={<Mic size={16} />}
      sections={[
        { id: "listen", content: <VoicePreview text="« Bonjour. Je suis à votre service. »" voice={voice} durationMs={3000} isPlaying={isPlaying} onPlayingChange={setPlaying} /> },
        {
          id: "voice",
          settings: [
            {
              type: "choice",
              id: "voice",
              label: "Voix",
              hideLabel: true,
              display: "tiles",
              value: voice,
              onChange: setVoice,
              options: [
                { id: "house", label: "L'assistant", description: "Une voix grave", visual: <ChoiceDrawing type="icon" icon={<Bot />} /> },
                { id: "computer", label: "L'ordinateur", description: "Paul", visual: <ChoiceDrawing type="icon" icon={I.monitor} /> },
                { id: "own", label: "Une voix à vous", description: "Un court enregistrement", visual: <ChoiceDrawing type="icon" icon={<Mic />} /> },
              ],
            },
            {
              type: "slider",
              id: "speed",
              label: "Vitesse de la voix",
              hideLabel: true,
              start: "Lente",
              end: "Rapide",
              hideValue: true,
              value: speed,
              minValue: 120,
              maxValue: 220,
              step: 20,
              formatValue: (v) => `${v} mots par minute`,
              onChange: (v) => {
                saved(v);
                setSpeed(v);
              },
            },
          ],
        },
        { id: "when", title: "Il répond à voix haute", settings: [reply("speak", "quand vous lui parlez", <Mic />), reply("write", "quand vous lui écrivez", I.keyboard), reply("notify", "quand une notification arrive", <Bell />)] },
      ]}
    />
  );
}

/** Écouter, choisir la voix, sa vitesse, et quand elle parle. */
export const ElleParle: Story = {
  render: () => <Speaks />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const slider = c.getByRole("slider", { name: "Vitesse de la voix" });
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(saved).toHaveBeenLastCalledWith(180);
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuetext", "180 mots par minute"));
  },
};

/* ---------- Vous parlez ---------- */

const LEVELS = Array.from({ length: 64 }, (_, i) => Math.max(0, Math.sin(i * 0.16) * (0.5 + 0.4 * Math.sin(i * 1.9))));

function Listens({ width }: { width?: number }) {
  const [isOn, setOn] = useState(true);
  const [language, setLanguage] = useState("fr");
  const [cut, setCut] = useState(true);
  const [idle, setIdle] = useState("never");
  const [pause, setPause] = useState<Record<string, Pause>>({ dictation: 1.5, talk: 0.9 });
  const row = (id: string) => ({ id, value: pause[id] ?? null, onChange: (v: Pause) => setPause((p) => ({ ...p, [id]: v })) });
  return (
    <Frame
      label="Voix"
      glyph={<Mic size={16} />}
      {...(width ? { width } : {})}
      sections={[
        {
          id: "dictation",
          settings: [
            {
              type: "switch",
              id: "dictation",
              label: "Dictée",
              icon: <Mic />,
              value: isOn,
              onChange: setOn,
              aside: (
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-7 gap-y-3">
                  <div className="min-w-30 flex-1">
                    <SoundWave levels={isOn ? LEVELS : []} tone={isOn ? "accent" : "muted"} />
                  </div>
                  <SegmentedControl label="Langue parlée" value={language} onChange={setLanguage} options={[{ value: "fr", label: "Français" }, { value: "en", label: "Anglais" }, { value: "both", label: "Les deux" }]} />
                </div>
              ),
            },
          ],
        },
        {
          id: "pause",
          title: "Votre phrase part après",
          content: (
            <PauseScale
              label="Votre phrase part après"
              manualLabel="au clic"
              endIcon={I.send}
              rows={[
                { ...row("dictation"), label: "Dictée", icon: <Mic />, stops: [1, 1.5, 2, 3, null] },
                { ...row("talk"), label: "Conversation", icon: I.wave, stops: [0.6, 0.8, 0.9, 1.2, 1.6] },
              ]}
            />
          ),
        },
        {
          id: "talk",
          title: "Conversation à la voix",
          settings: [
            { type: "switch", id: "cut", label: "Couper l'assistant en parlant, avec un casque", icon: I.headphones, value: cut, onChange: setCut },
            {
              type: "choice",
              id: "idle",
              label: "Elle s'arrête si personne ne parle",
              labelPlacement: "start",
              icon: <Clock />,
              display: "segments",
              value: idle,
              onChange: setIdle,
              options: [{ id: "15", label: "15 s" }, { id: "30", label: "30 s" }, { id: "60", label: "1 min" }, { id: "120", label: "2 min" }, { id: "never", label: "Jamais" }],
            },
          ],
        },
      ]}
    />
  );
}

/** Dictée avec son onde et sa langue, silences sur une même échelle, choix qui finit sa phrase. */
export const VousParlez: Story = {
  render: () => <Listens />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // L'onde et la langue sont sur la ligne de l'interrupteur.
    const mid = (e: Element) => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2);
    await expect(Math.abs(mid(c.getByRole("switch", { name: "Dictée" }).closest("label")!) - mid(c.getByRole("radiogroup", { name: "Langue parlée" })))).toBeLessThan(4);
  },
};

/** En étroit, on entre dans la rubrique ; rien ne dépasse. */
const openNarrow = (label: string): NonNullable<Story["play"]> => async ({ canvasElement }) => {
  await userEvent.click(within(canvasElement).getByRole("button", { name: new RegExp(label) }));
  const view = await waitFor(() => canvasElement.querySelector<HTMLElement>("[data-section]")!.parentElement!);
  await expect(view.scrollWidth).toBeLessThanOrEqual(view.clientWidth);
};

/** La même en fenêtre étroite. */
export const VousParlezEtroit: Story = { render: () => <Listens width={420} />, play: openNarrow("Voix") };

/* ---------- En réunion ---------- */

function Meeting() {
  const [on, setOn] = useState({ bot: true, mic: true });
  const state = (isOn: boolean) => (isOn ? ("on" as const) : ("off" as const));
  return (
    <Frame
      label="Voix"
      glyph={<Mic size={16} />}
      sections={[
        {
          id: "chain",
          content: (
            <LinkChain
              label="Ce que la réunion entend"
              isActive
              steps={[
                [
                  { id: "mic", label: "Votre micro", icon: <Mic />, state: state(on.mic) },
                  { id: "bot", label: "L'assistant", icon: <Bot />, state: state(on.bot) },
                ],
                { id: "cable", label: "Micro virtuel", icon: I.plug },
                { id: "call", label: "Votre réunion", icon: I.video },
              ]}
            />
          ),
        },
        {
          id: "what",
          settings: [
            { type: "switch", id: "bot", label: "La réunion entend l'assistant", icon: I.volume, value: on.bot, onChange: (bot) => setOn((s) => ({ ...s, bot })) },
            { type: "switch", id: "mic", label: "Envoyer mon micro", icon: <Mic />, value: on.mic, onChange: (mic) => setOn((s) => ({ ...s, mic })) },
          ],
        },
        { id: "how", content: <Alert tone="info">Dans l'app de réunion, prenez « Micro virtuel » comme micro.</Alert> },
      ]}
    />
  );
}

/** Deux entrées, un passage : couper une entrée éteint son lien. */
export const EnReunion: Story = {
  render: () => <Meeting />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const lit = () => [...canvasElement.querySelectorAll("[data-link]")].map((l) => l.getAttribute("data-link"));
    await userEvent.click(c.getByText("Envoyer mon micro"));
    await waitFor(() => expect(lit()).toEqual(["off", "on", "on"]));
    await userEvent.click(c.getByText("Envoyer mon micro"));
    await waitFor(() => expect(lit()).toEqual(["on", "on", "on"]));
  },
};

/* ---------- Raccourcis ---------- */

function Shortcuts({ width }: { width?: number }) {
  const [keys, setKeys] = useState<Record<string, string | null>>({ dictate: "Alt+Space", other: null, write: "Alt+Shift+E", search: "Mod+K", open: "Mod+N", message: "Mod+Shift+D", rename: "F2" });
  const row = (id: string, label: string, glyph: ReactNode, isGlobal = false): ShortcutSetting => ({ type: "shortcut", id, label, icon: glyph, value: keys[id] ?? null, isGlobal, onChange: (v) => setKeys((k) => ({ ...k, [id]: v })) });
  const fixed = (label: string, value: string): ShortcutSetting => ({ type: "shortcut", id: value, label, value });
  return (
    <Frame
      label="Raccourcis"
      glyph={I.keyboard}
      {...(width ? { width } : {})}
      sections={[
        { id: "keyboard", settings: [{ type: "keyboard", id: "keyboard", label: "Clavier" }] },
        { id: "everywhere", title: "Partout sur l'ordinateur", width: "half", settings: [row("dictate", "Dicter", <Mic />, true), row("other", "Dicter, autre touche", <Mic />, true), row("write", "Écrire à l'assistant", <Pencil />, true)] },
        { id: "inside", title: "Dans l'app", width: "half", settings: [row("search", "Rechercher", <Search />), row("open", "Ouvrir l'assistant", <Bot />), row("message", "Dicter un message", <Mic />), row("rename", "Renommer", <SquareTerminal />)] },
        { id: "fixed", columns: 3, settings: [fixed("Chercher dans la page", "Mod+F"), fixed("Actualiser", "Mod+R"), fixed("Copier", "Mod+C"), fixed("Coller", "Mod+V"), fixed("Annuler", "Mod+Z")] },
      ]}
    />
  );
}

/** Un clavier, deux colonnes de raccourcis, puis ceux qui ne changent pas. */
export const Raccourcis: Story = {
  render: () => <Shortcuts />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const lit = () => [...new Set([...canvasElement.querySelectorAll("[data-lit]")].map((k) => k.getAttribute("data-key")))].sort();
    // La ligne survolée s'allume sur le clavier.
    await userEvent.hover(c.getByText("Dicter un message"));
    await waitFor(() => expect(lit()).toEqual(["D", "Mod", "Shift"]));
    await userEvent.unhover(c.getByText("Dicter un message"));
    await waitFor(() => expect(lit()).toEqual([]));
    // En saisie, les touches enfoncées s'allument une à une.
    await userEvent.click(c.getByRole("button", { name: /Changer le raccourci : Dicter, autre touche/ }));
    const press = (init: KeyboardEventInit) => window.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
    press({ key: "Alt", code: "AltLeft", altKey: true });
    await waitFor(() => expect(lit()).toEqual(["Alt"]));
    press({ key: "g", code: "KeyG", altKey: true });
    await waitFor(() => expect(c.getByRole("button", { name: /Alt\+G : .*Dicter, autre touche/ })).toBeVisible());
    // Un raccourci fixe n'a pas de bouton.
    await expect(c.queryByRole("button", { name: /Copier/ })).toBeNull();
    const left = (name: string) => c.getByRole("region", { name }).getBoundingClientRect();
    await expect(left("Partout sur l'ordinateur").top).toBe(left("Dans l'app").top);
    await userEvent.hover(c.getByText("Dicter"));
  },
};

/** En étroit : pas de clavier dessiné, une seule colonne. */
export const RaccourcisEtroits: Story = { render: () => <Shortcuts width={420} />, play: openNarrow("Raccourcis") };
