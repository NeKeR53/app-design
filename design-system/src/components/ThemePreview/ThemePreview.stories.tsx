import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { SOCLE_THEMES, themeDisplayName } from "../../themes";
import { useMessages } from "../../provider/SocleProvider";
import { ThemePreview } from "./ThemePreview";

const meta: Meta<typeof ThemePreview> = { title: "Composants/ThemePreview", component: ThemePreview, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof ThemePreview>;

/** Clair, sombre, et les deux coupés en biais. */
export const Modes: Story = {
  render: () => (
    <div className="grid max-w-3xl grid-cols-3 gap-5">
      <ThemePreview scheme="light" label="Clair" />
      <ThemePreview scheme="dark" label="Sombre" />
      <ThemePreview scheme="auto" label="Comme l'ordinateur" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const surface = (name: string) => getComputedStyle(c.getByRole("img", { name }).firstElementChild!).backgroundColor;
    // Chaque miniature garde ses couleurs, quel que soit le mode de la page.
    await expect(surface("Clair")).not.toBe(surface("Sombre"));
    await expect(c.getByRole("img", { name: "Comme l'ordinateur" }).children).toHaveLength(2);
  },
};

function Themes() {
  const m = useMessages();
  return (
    <div className="grid max-w-3xl grid-cols-5 gap-4">
      {SOCLE_THEMES.map((t) => (
        <ThemePreview key={t.name} theme={t} scheme="light" size="sm" label={themeDisplayName(t, m)} />
      ))}
      {SOCLE_THEMES.map((t) => (
        <ThemePreview key={`${t.name}-d`} theme={t} scheme="dark" size="sm" label={`${themeDisplayName(t, m)}, sombre`} />
      ))}
    </div>
  );
}

/** Les thèmes prêts, en petite taille : moins de traits. */
export const ThemesPrets: Story = { render: () => <Themes /> };

/** L'accent choisi passe avant celui du thème ; en sombre, il s'éclaircit comme dans l'app. */
export const Accent: Story = {
  render: () => (
    <div className="grid max-w-md grid-cols-2 gap-5">
      <ThemePreview scheme="light" accent="#6d4aa0" label="Violet clair" />
      <ThemePreview scheme="dark" accent="#6d4aa0" label="Violet sombre" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const accent = (name: string) => getComputedStyle(c.getByRole("img", { name }).firstElementChild!).getPropertyValue("--accent");
    await expect(accent("Violet clair")).toBe("#6d4aa0");
    await expect(accent("Violet sombre")).not.toBe("#6d4aa0");
  },
};
