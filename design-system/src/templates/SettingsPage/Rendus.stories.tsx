import type { Meta, StoryObj } from "@storybook/react-vite";
import { Profiler, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { SocleProvider } from "../../provider/SocleProvider";
import type { SocleLocale } from "../../i18n/locales";
import { SettingsPage, type Setting, type SettingsGroup, type SettingsSection } from "./SettingsPage";

/* Ce qui se redessine quand l'app répond (D-841), et ce que le menu doit quand même voir. */

const meta: Meta = { title: "Gabarits/SettingsPage/Rendus", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

/** Rendus comptés : le gabarit (il parcourt `groups` une fois par rendu), sa barre (elle cherche une fois dans `sections`), une section (elle parcourt une fois `settings`), l'icône d'une rubrique fermée (le menu seul la montre), le contenu, les validations de React. */
const seen = { page: 0, bar: 0, section: 0, nav: 0, body: 0, commits: 0 };
const reset = () => Object.assign(seen, { page: 0, bar: 0, section: 0, nav: 0, body: 0, commits: 0 });
const countedSections = (sections: SettingsSection[]) =>
  Object.defineProperty(sections, "find", {
    value: (is: (section: SettingsSection) => boolean) => {
      seen.bar++;
      return sections.filter(is)[0];
    },
  });
const countedSettings = (settings: Setting[]) =>
  Object.defineProperty(settings, Symbol.iterator, {
    value: () => {
      seen.section++;
      return settings.values();
    },
  });
const counted = (groups: SettingsGroup[]) =>
  Object.defineProperty(groups, "flatMap", {
    value: (run: (group: SettingsGroup) => unknown) => {
      seen.page++;
      return groups.map(run).flat();
    },
  });
function Glyph() {
  seen.nav++;
  return <svg width="16" height="16" aria-hidden />;
}
function Body({ text }: { text: string }) {
  seen.body++;
  return <p data-body>{text}</p>;
}

interface AppState {
  tab: string;
  answers: number;
  count: number;
  done: number;
  label: string;
  setting: string;
  locale: SocleLocale;
  icon: string;
}
const START: AppState = { tab: "one", answers: 0, count: 0, done: 1, label: "Comptes", setting: "Clé de la forge", locale: "fr", icon: "a" };
let change: (next: Partial<AppState>) => void = () => undefined;
const chosen = fn();
const left = fn();
const asked = fn();

/** Une app ordinaire : elle refait ses groupes à chaque réponse, et change l'onglet un peu après le clic. */
function App({ isPiloted = true }: { isPiloted?: boolean }) {
  const [app, setApp] = useState(START);
  change = (next) => setApp((now) => ({ ...now, ...next }));
  const groups: SettingsGroup[] = [
    {
      id: "main",
      title: `Groupe ${app.label}`,
      categories: [
        {
          id: "models",
          label: "Modèles",
          icon: <svg width="16" height="16" aria-hidden />,
          tabs: [
            { id: "one", label: "Premier" },
            { id: "two", label: "Second" },
          ],
          ...(isPiloted ? { activeTab: app.tab } : {}),
          onTabChange: (tab) => {
            asked(tab, app.answers);
            setTimeout(() => setApp((now) => ({ ...now, tab })), 20);
          },
          sections: countedSections([
            { id: "first", tab: "one", content: <Body text={`Premier ${app.answers}`} /> },
            { id: "second", tab: "two", content: <Body text={`Second ${app.answers}`} />, settings: countedSettings([{ type: "info", id: "deep", label: "Réglage profond", value: "oui" }]) },
          ]),
        },
        { id: "accounts", label: app.label, icon: <Glyph />, count: app.count, sections: [{ id: "keys", settings: [{ type: "info", id: "key", label: app.setting, value: "oui" }] }] },
        { id: "start", label: "Bien démarrer", icon: <svg width="16" height="16" aria-hidden data-icon={app.icon} />, progress: { done: app.done, total: 5 }, sections: [] },
      ],
    },
  ];
  return (
    <SocleProvider platform="web" locale={app.locale} storageKey="rendus">
      <div className="fixed inset-0">
        <Profiler id="settings" onRender={() => void seen.commits++}>
          <SettingsPage groups={counted(groups)} onSelectionChange={(id) => chosen(id, app.answers)} onBack={() => left(app.answers)} searchFallback={{ label: "Demander", onPress: (text) => asked(text, app.answers) }} />
        </Profiler>
      </div>
    </SocleProvider>
  );
}
const settled = () => new Promise((done) => setTimeout(done, 150));

/** Changer d'onglet : le menu ne bouge pas, le nouveau contenu se dessine une fois, l'ancien jamais. */
export const ChangerOnglet: Story = {
  render: () => <App />,
  play: async ({ canvasElement, step }) => {
    const c = within(canvasElement);
    await settled();
    await step("un clic", async () => {
      reset();
      await userEvent.click(c.getByRole("tab", { name: "Second" }));
      await waitFor(() => expect(c.getByText("Second 0")).toBeInTheDocument());
      await settled();
      await expect(seen.bar).toBe(1);
      await expect(seen.section).toBe(1);
      // React peut rappeler le gabarit une fois de plus, à vide : rien dessous n'est alors redessiné.
      await expect(seen.page).toBeLessThanOrEqual(2);
      await expect(seen.commits).toBeLessThanOrEqual(8);
      await expect(seen.nav).toBe(0);
      await expect(seen.body).toBe(1);
      await expect(c.getByRole("tabpanel")).toHaveAccessibleName("Second");
    });
    await step("l'app répond", async () => {
      reset();
      for (const answers of [1, 2, 3]) {
        change({ answers });
        await waitFor(() => expect(c.getByText(`Second ${answers}`)).toBeInTheDocument());
      }
      await expect(seen.bar).toBe(3);
      await expect(seen.nav).toBe(0);
      await expect(seen.body).toBe(3);
    });
  },
};

/** Sans `activeTab`, le gabarit garde lui-même l'onglet. */
export const OngletGarde: Story = {
  render: () => <App isPiloted={false} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: "Second" }));
    await expect(c.getByText("Second 0")).toBeInTheDocument();
    await expect(c.getByRole("tab", { name: "Second" })).toHaveAttribute("aria-selected", "true");
  },
};

/** Le menu ne garde jamais une valeur ancienne : nombre, avancement, noms, icône, langue, gestionnaires, recherche. */
export const MenuAJour: Story = {
  render: () => <App />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = (id: string) => canvasElement.querySelector<HTMLElement>(`nav [data-category="${id}"]`)!;
    change({ count: 3 });
    await waitFor(() => expect(row("accounts").textContent).toContain("3"));
    change({ done: 4 });
    await waitFor(() => expect(row("start").textContent).toContain("4/5"));
    change({ label: "Clés" });
    await waitFor(() => expect(row("accounts").textContent).toContain("Clés"));
    await expect(c.getByText("Groupe Clés")).toBeInTheDocument();
    change({ icon: "b" });
    await waitFor(() => expect(row("start").querySelector('[data-icon="b"]')).not.toBeNull());
    change({ locale: "en" });
    await waitFor(() => expect(c.getByRole("searchbox")).toHaveAttribute("placeholder", "Search"));
    change({ locale: "fr" });

    // Rien de visible ne change dans le menu : les gestionnaires appelés sont quand même les derniers.
    change({ answers: 7, setting: "Jeton de la forge" });
    await waitFor(() => expect(c.getByText("Premier 7")).toBeInTheDocument());
    await userEvent.click(c.getByRole("button", { name: /Retour|Quitter|Revenir/ }));
    await expect(left).toHaveBeenLastCalledWith(7);

    // La recherche voit les sections du moment, puis celles qui changent pendant qu'on cherche.
    const search = c.getByRole("searchbox");
    await userEvent.type(search, "forge");
    await expect(c.getByRole("button", { name: "Jeton de la forge" })).toBeInTheDocument();
    change({ setting: "Accès à la forge", answers: 8 });
    await waitFor(() => expect(c.getByRole("button", { name: "Accès à la forge" })).toBeInTheDocument());
    await userEvent.clear(search);
    await userEvent.type(search, "zzz");
    change({ answers: 9 });
    await userEvent.click(await c.findByRole("button", { name: "Demander" }));
    await expect(asked).toHaveBeenLastCalledWith("zzz", 9);

    // Un réglage d'un autre onglet, puis une autre rubrique.
    await userEvent.clear(search);
    await userEvent.type(search, "profond{Enter}");
    await expect(asked).toHaveBeenLastCalledWith("two", 9);
    await waitFor(() => expect(c.getByRole("tab", { name: "Second" })).toHaveAttribute("aria-selected", "true"));
    await userEvent.clear(search);
    await userEvent.click(row("accounts"));
    await expect(chosen).toHaveBeenLastCalledWith("accounts", 9);
    await expect(row("accounts")).toHaveAttribute("aria-current", "page");
  },
};
