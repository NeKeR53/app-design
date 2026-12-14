import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { SocleProvider, useMessages, useSocle } from "../provider/SocleProvider";
import { frenchMessages, type SocleMessages } from "../i18n/messages";
import { SOCLE_LOCALES, socleMessages, type SocleLocale } from "../i18n/locales";
import { Select } from "../components/Select/Select";
import { SearchInput } from "../components/SearchInput/SearchInput";
import { FormattedValue } from "../components/FormattedValue/FormattedValue";
import { Pagination } from "../components/Pagination/Pagination";
import { SOCLE_THEMES, themeDisplayName } from "../themes";

/**
 * Langues (D-636) : les libellés internes de socle-ui existent en français (référence), anglais, espagnol, italien
 * et allemand. Une langue = un fichier dans `src/i18n/locales/`, inscrit dans `src/i18n/locales/index.ts`.
 * Les tests ci-dessous passent sur chaque langue inscrite, sans rien ajouter.
 */
const meta: Meta = {
  title: "Fondations/Langues",
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("lang-demo")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj;

function LanguageChoice() {
  const { locale, setLocale, messages } = useSocle();
  return (
    <Select
      label={messages.languageLabel}
      width="sm"
      value={locale}
      options={SOCLE_LOCALES.map((l) => ({ id: l.id, label: l.label }))}
      onChange={(id) => setLocale(id as SocleLocale)}
    />
  );
}

function Sample() {
  const m = useMessages();
  return (
    <div className="flex flex-col gap-4">
      <LanguageChoice />
      <SearchInput label={m.searchIn("Documents")} onChange={() => {}} />
      <div className="flex gap-6">
        <span data-testid="number">
          <FormattedValue value={1234567.5} type="number" decimals={1} />
        </span>
        <span data-testid="date">
          <FormattedValue value="2026-12-14" type="date" />
        </span>
        <span data-testid="yes">
          <FormattedValue value type="boolean" />
        </span>
      </div>
      <Pagination page={2} pageCount={8} onPageChange={() => {}} />
    </div>
  );
}

function Demo({ locale, messages }: { locale?: SocleLocale; messages?: Partial<SocleMessages> }) {
  return (
    <SocleProvider storageKey="lang-demo" {...(locale ? { locale } : {})} {...(messages ? { messages } : {})}>
      <div className="p-4">
        <Sample />
      </div>
    </SocleProvider>
  );
}

/** Choisir une langue : les libellés, les nombres et les dates suivent ; le choix est mémorisé. */
export const ChoixDeLaLangue: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId("yes").textContent).toBe("Oui");
    await userEvent.click(c.getByRole("button", { name: /Langue/ }));
    await userEvent.click(await within(document.body).findByRole("option", { name: "Deutsch" }));
    await waitFor(() => expect(c.getByTestId("yes").textContent).toBe("Ja"));
    await expect(c.getByTestId("number").textContent).toBe("1.234.567,5");
    await expect(c.getByRole("button", { name: /Sprache/ })).toBeTruthy();
    await expect(document.documentElement.getAttribute("lang")).toBe("de-DE");
    await expect(localStorage.getItem("lang-demo:locale")).toBe("de");
    await userEvent.click(c.getByRole("button", { name: /Sprache/ }));
    await userEvent.click(await within(document.body).findByRole("option", { name: "English" }));
    await waitFor(() => expect(c.getByTestId("yes").textContent).toBe("Yes"));
    await expect(c.getByTestId("number").textContent).toBe("1,234,567.5");
    await expect(document.documentElement.getAttribute("lang")).toBe("en-US");

  },
};

/** Option `locale` de l'app, et `messages` qui passe avant la langue, entrée par entrée. */
export const LangueDeLApp: Story = {
  render: () => <Demo locale="it" messages={{ yes: "Certo" }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId("yes").textContent).toBe("Certo");
    await expect(c.getByRole("button", { name: /Lingua/ })).toBeTruthy();
    await expect(document.documentElement.getAttribute("lang")).toBe("it-IT");
  },
};

/** Sans `locale` ni choix : français, et l'attribut lang de la page n'est pas touché. */
export const SansLangue: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId("yes").textContent).toBe("Oui");
    await expect(localStorage.getItem("lang-demo:locale")).toBeNull();
  },
};

/** Chaque langue inscrite a exactement les clés du français, et chaque fonction prend les mêmes arguments. */
export const MemesClesPartout: Story = {
  render: () => <Demo />,
  play: async () => {
    const reference = Object.keys(frenchMessages).sort();
    await expect(SOCLE_LOCALES.map((l) => l.id)).toEqual(["fr", "en", "es", "it", "de"]);
    for (const { id } of SOCLE_LOCALES) {
      const messages = socleMessages(id) as unknown as Record<string, unknown>;
      await expect(Object.keys(messages).sort()).toEqual(reference);
      for (const key of reference) {
        const fr = (frenchMessages as unknown as Record<string, unknown>)[key];
        const own = messages[key];
        await expect(`${id}.${key}: ${typeof own}`).toBe(`${id}.${key}: ${typeof fr}`);
        if (typeof fr === "function") await expect(`${id}.${key}(${(own as () => unknown).length})`).toBe(`${id}.${key}(${fr.length})`);
      }
    }
  },
};

/** Chaque langue rend un texte pour les mêmes arguments que le français, sans « undefined » ni « NaN » de plus. */
export const FonctionsSansTrou: Story = {
  render: () => <Demo />,
  play: async () => {
    const samples: unknown[] = ["Élément", 3, "2", 1];
    const run = (fn: unknown): unknown => {
      try {
        return (fn as (...a: unknown[]) => unknown)(...samples.slice(0, (fn as () => unknown).length));
      } catch {
        return null; // Certaines fonctions attendent un objet précis : leur forme est vérifiée par les types.
      }
    };
    const hole = (v: unknown) => typeof v === "string" && /undefined|NaN/.test(v);
    const fr = frenchMessages as unknown as Record<string, unknown>;
    for (const { id } of SOCLE_LOCALES) {
      const messages = socleMessages(id) as unknown as Record<string, unknown>;
      for (const [key, fn] of Object.entries(messages)) {
        if (typeof fn !== "function" || hole(run(fr[key]))) continue;
        const out = run(fn);
        await expect(`${id}.${key}: ${hole(out) ? String(out) : typeof out}`).toBe(`${id}.${key}: ${typeof run(fr[key])}`);
      }
    }
  },
};

/**
 * Noms des thèmes prêts (D-640) : chaque langue nomme chaque thème de `SOCLE_THEMES`. Un thème de l'utilisateur,
 * même parti d'un thème prêt, garde son `label`.
 */
export const NomsDesThemes: Story = {
  render: () => <Demo />,
  play: async () => {
    for (const { id } of SOCLE_LOCALES) {
      const m = socleMessages(id);
      await expect(Object.keys(m.themePresetNames).sort()).toEqual(SOCLE_THEMES.map((t) => t.name).sort());
      for (const t of SOCLE_THEMES) await expect(`${id}.${t.name}: ${themeDisplayName(t, m).length > 0}`).toBe(`${id}.${t.name}: true`);
    }
    await expect(SOCLE_THEMES.map((t) => themeDisplayName(t, frenchMessages))).toEqual(SOCLE_THEMES.map((t) => t.label));
    const en = socleMessages("en");
    await expect(SOCLE_THEMES.map((t) => themeDisplayName(t, en))).toEqual(["Neutral", "High contrast", "Slate", "Sand", "Forest"]);
    await expect(themeDisplayName(SOCLE_THEMES[2]!, socleMessages("de"))).toBe("Schiefer");
    await expect(themeDisplayName({ ...SOCLE_THEMES[2]!, label: "Mon ardoise" }, en)).toBe("Mon ardoise");
    await expect(themeDisplayName({ name: "maison", label: "Maison" }, en)).toBe("Maison");
    await expect(themeDisplayName({ name: "sans-nom" }, en)).toBe("sans-nom");
  },
};

/** Composants (fonction, classe, forwardRef, memo) entre un élément et le SocleProvider le plus proche. */
function componentsUnderProvider(el: Element): string[] {
  const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
  type F = { tag: number; type: unknown; return: F | null };
  let fiber = key ? ((el as unknown as Record<string, F>)[key] ?? null) : null;
  const names: string[] = [];
  while (fiber && fiber.type !== SocleProvider) {
    if ([0, 1, 11, 15].includes(fiber.tag)) {
      const t = fiber.type as { displayName?: string; name?: string } | null;
      names.push(t?.displayName ?? t?.name ?? "?");
    }
    fiber = fiber.return;
  }
  return names;
}

/**
 * Langue et taille du texte ne coûtent aucun composant (D-637) : entre le contenu et SocleProvider, les mêmes
 * composants avec ou sans `locale`, `textScale` ou un choix de l'utilisateur. Plus d'I18nProvider à la racine.
 */
export const SansComposantDePlus: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <SocleProvider storageKey="lang-demo-a">
        <span data-testid="plain">Sans option</span>
      </SocleProvider>
      <SocleProvider storageKey="lang-demo-b" locale="de" textScale={1.2}>
        <span data-testid="options">Mit Optionen</span>
      </SocleProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const plain = componentsUnderProvider(c.getByTestId("plain"));
    const options = componentsUnderProvider(c.getByTestId("options"));
    await expect(options).toEqual(plain);
    await expect(plain.some((n) => n.includes("I18n"))).toBe(false);
    await expect(plain.length).toBeLessThanOrEqual(2);
  },
};
