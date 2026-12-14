import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ThemeEditor, isThemeSavable } from "./ThemeEditor";
import { SocleProvider } from "../../provider/SocleProvider";
import { parseTheme, serializeTheme } from "../../provider/themeIO";
import type { SocleTheme, ThemeMode } from "../../provider/theme";
import { SOCLE_THEMES } from "../../themes";
import { Button } from "../../components/Button/Button";
import { Code } from "../../components/Code/Code";

const meta: Meta<typeof ThemeEditor> = {
  title: "Patterns/ThemeEditor",
  component: ThemeEditor,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof ThemeEditor>;

function Demo({ initial = SOCLE_THEMES[0]!, showJson = false }: { initial?: SocleTheme; showJson?: boolean }) {
  const [theme, setTheme] = useState<SocleTheme>(structuredClone(initial));
  const [mode, setMode] = useState<ThemeMode>("light");
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-4 p-4">
      <ThemeEditor value={theme} onChange={setTheme} previewMode={mode} onPreviewModeChange={setMode} />
      <div className="flex gap-2">
        <Button isDisabled={!isThemeSavable(theme)} onPress={() => setSaved(serializeTheme(theme))}>
          Enregistrer le thème
        </Button>
      </div>
      {showJson && saved ? <Code block label="JSON du thème">{saved}</Code> : null}
      <span data-testid="state" hidden>
        {JSON.stringify(theme)}
      </span>
    </div>
  );
}

const state = (c: HTMLElement) => JSON.parse(within(c).getByTestId("state").textContent ?? "{}") as SocleTheme;
const preview = (c: HTMLElement) => within(c).getByRole("img", { name: "Aperçu du thème" });

/** Départ : Neutre. Le thème est enregistrable. */
export const ParDefaut: Story = { render: () => <Demo showJson /> };

/** Partir d'un thème prêt : ses valeurs arrivent dans l'aperçu, et seulement dans l'aperçu. */
export const PartirDUnTheme: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /Partir du thème/ }));
    await userEvent.click((await within(document.body).findAllByRole("option", { name: "Sable" })).at(-1)!);
    await waitFor(() => expect(preview(canvasElement).style.getPropertyValue("--surface")).toBe("#fffdf9"));
    await expect(state(canvasElement).name).toBe("sable");
    // Aperçu local : rien n'est posé sur <html>.
    await expect(document.documentElement.style.getPropertyValue("--surface")).toBe("");
    await expect(c.getByText(/le thème peut être enregistré/)).toBeTruthy();
    // Aperçu sombre : valeurs du mode sombre.
    await userEvent.click(c.getByRole("radio", { name: "Sombre" }));
    await waitFor(() => expect(preview(canvasElement).style.getPropertyValue("--surface")).toBe("#1c1915"));
  },
};

/** Accent trop clair : l'éditeur dit pourquoi, et le thème n'est pas enregistrable. */
export const AccentRefuse: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const hex = c.getAllByRole("textbox", { name: "Code hexadécimal" })[0]!;
    await userEvent.clear(hex);
    await userEvent.type(hex, "#7dd3fc{Enter}");
    await waitFor(() => expect(c.getByText(/Le texte blanc sur l'accent n'atteint que/)).toBeTruthy());
    await expect(c.getByRole("button", { name: "Enregistrer le thème" })).toBeDisabled();
    // Un accent sombre et lisible : accepté, décliné en clair et en sombre.
    await userEvent.clear(hex);
    await userEvent.type(hex, "#0f766e{Enter}");
    await waitFor(() => expect(state(canvasElement).dark?.accent).toBeTruthy());
    await expect(state(canvasElement).light?.accent).toBe("#0f766e");
    await expect(c.getByRole("button", { name: "Enregistrer le thème" })).toBeEnabled();
  },
};

/** Forme et détails : police, coins, graisse des titres, variantes signature ; le JSON se relit à l'identique. */
export const FormeEtDetails: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Arrondis" }));
    await userEvent.click(c.getByRole("radio", { name: "Grasse" }));
    await userEvent.click(c.getByRole("radio", { name: "Souligné" }));
    await userEvent.click(c.getByRole("radio", { name: "Fond et barre" }));
    await userEvent.click(c.getByRole("radio", { name: "Épais" }));
    await userEvent.click(c.getByRole("button", { name: /Police/ }));
    await userEvent.click((await within(document.body).findAllByRole("option", { name: "Segoe UI Variable" })).at(-1)!);
    await userEvent.clear(c.getByRole("textbox", { name: /^Nom du thème/ }));
    await userEvent.type(c.getByRole("textbox", { name: /^Nom du thème/ }), "Mon thème");
    await waitFor(() => expect(state(canvasElement).label).toBe("Mon thème"));
    const t = state(canvasElement);
    await expect(t.name).toBe("mon-theme");
    await expect(t.radius).toEqual({ sm: "6px", md: "12px", lg: "16px" });
    await expect(t.typography).toEqual({ headingWeight: "700" });
    await expect(t.signature).toEqual({ tabs: "underline", navIndicator: "bar", focusRing: "thick" });
    await expect(t.fonts?.sans).toContain("Segoe UI Variable");
    await expect(preview(canvasElement).style.getPropertyValue("--radius-md")).toBe("12px");
    const back = parseTheme(JSON.parse(serializeTheme(t)));
    await expect(back.issues).toEqual([]);
    await expect(back.theme).toEqual(t);
  },
};

/** L'éditeur suit la langue de l'app (messages, D-089). */
export const EnAnglais: Story = {
  render: () => (
    <SocleProvider locale="en" storageKey="theme-editor-en">
      <Demo />
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "Theme preview" })).toBeTruthy();
    await expect(c.getByText(/the theme can be saved/)).toBeTruthy();
    // Noms des thèmes prêts dans la langue (D-640) ; le thème garde son name et son label d'origine.
    await expect(c.getByRole("textbox", { name: /^Theme name/ })).toHaveValue("Neutral");
    await userEvent.click(c.getByRole("button", { name: /Start from/ }));
    await userEvent.click((await within(document.body).findAllByRole("option", { name: "Slate" })).at(-1)!);
    await waitFor(() => expect(state(canvasElement).name).toBe("ardoise"));
    await expect(state(canvasElement).label).toBe("Ardoise");
    await expect(c.getByRole("textbox", { name: /^Theme name/ })).toHaveValue("Slate");
    // Un nom tapé par l'utilisateur est gardé tel quel.
    await userEvent.clear(c.getByRole("textbox", { name: /^Theme name/ }));
    await userEvent.type(c.getByRole("textbox", { name: /^Theme name/ }), "Ardoise maison");
    await waitFor(() => expect(state(canvasElement).label).toBe("Ardoise maison"));
    await expect(c.getByRole("textbox", { name: /^Theme name/ })).toHaveValue("Ardoise maison");
  },
};
