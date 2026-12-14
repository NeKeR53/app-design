import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { accentIssues, isSafeColor, isSafeFontStack, isSafeLength, parseTheme, serializeTheme, THEME_FORMAT } from "../provider/themeIO";
import { englishMessages } from "../i18n/locales/en";
import type { SocleTheme } from "../provider/theme";

/**
 * Thèmes de l'utilisateur (D-634) : `parseTheme` lit un JSON importé et ne garde que des valeurs sûres ;
 * `serializeTheme` l'écrit ; `accentIssues` dit pourquoi un accent libre est refusé.
 */
const meta: Meta = { title: "Fondations/Thèmes de l'utilisateur" };
export default meta;
type Story = StoryObj;

const Note = () => <p className="m-0 p-4 text-fg-2">Tests des fonctions pures : voir l'onglet Interactions.</p>;

/** Valeurs sûres : couleurs hex, rgb(), hsl() ; longueurs simples ; piles de polices de noms simples. */
export const ValeursSures: Story = {
  render: () => <Note />,
  play: async () => {
    for (const ok of ["#fff", "#1d4ed8", "#1d4ed8cc", "rgb(0 0 0 / 0.25)", "rgba(10, 20, 30, 0.5)", "hsl(210 40% 50%)", "transparent"])
      await expect(isSafeColor(ok)).toBe(true);
    for (const bad of ["red; } body { display:none", "url(x)", "var(--accent)", "expression(alert(1))", "#12345g", "rgb(calc(1),0,0)", "javascript:alert(1)"])
      await expect(isSafeColor(bad)).toBe(false);
    for (const ok of ["0", "4px", "0.5rem", "12px"]) await expect(isSafeLength(ok)).toBe(true);
    for (const bad of ["4px;", "calc(4px)", "-2px", "4vw", "9999px"]) await expect(isSafeLength(bad)).toBe(false);
    await expect(isSafeFontStack('-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif')).toBe(true);
    await expect(isSafeFontStack('"Inter"; } * { color: red')).toBe(false);
    await expect(isSafeFontStack("url(https://x.test/f.woff)")).toBe(false);
  },
};

/** parseTheme garde ce qui est sûr, ignore l'inconnu, refuse le dangereux, et le dit. */
export const LectureDUnThemeImporte: Story = {
  render: () => <Note />,
  play: async () => {
    const { theme, issues } = parseTheme({
      format: THEME_FORMAT,
      name: "  maison ",
      label: "Maison",
      light: { accent: "#0f766e", surface: "url(evil)", bogus: "#fff" },
      dark: { fg: "#eeeeee", "shadow-md": "0 6px 20px rgb(0 0 0 / 0.5)" },
      fonts: { sans: '"Inter", system-ui, sans-serif', mono: "x;y" },
      radius: { md: "6px", lg: "1e9px" },
      signature: { tabs: "underline", navIndicator: "glow", extra: true },
      typography: { headingWeight: 700 },
      script: "alert(1)",
    });
    await expect(theme).toEqual({
      name: "maison",
      label: "Maison",
      light: { accent: "#0f766e" },
      dark: { fg: "#eeeeee", "shadow-md": "0 6px 20px rgb(0 0 0 / 0.5)" },
      fonts: { sans: '"Inter", system-ui, sans-serif' },
      radius: { md: "6px" },
      signature: { tabs: "underline" },
      typography: { headingWeight: "700" },
    } satisfies SocleTheme);
    await expect(issues).toEqual(
      expect.arrayContaining([
        expect.stringContaining("« script »"),
        expect.stringContaining("« light.surface »"),
        expect.stringContaining("« light.bogus »"),
        expect.stringContaining("« fonts.mono »"),
        expect.stringContaining("« radius.lg »"),
        expect.stringContaining("« signature.navIndicator »"),
        expect.stringContaining("« signature.extra »"),
      ]),
    );
    await expect(issues).toHaveLength(7);
  },
};

/** Entrées refusées en bloc : pas un objet, pas de nom, JSON illisible. Les messages suivent la langue. */
export const EntreesRefusees: Story = {
  render: () => <Note />,
  play: async () => {
    await expect(parseTheme(null).theme).toBeNull();
    await expect(parseTheme([]).theme).toBeNull();
    await expect(parseTheme("{pas du json").theme).toBeNull();
    await expect(parseTheme({ light: {} })).toEqual({ theme: null, issues: ["Le thème n'a pas de nom (« name »)."] });
    await expect(parseTheme(42, englishMessages).issues).toEqual(["The file is not a theme: a JSON object is expected."]);
    // Une chaîne JSON est acceptée.
    await expect(parseTheme('{"name":"a"}').theme).toEqual({ name: "a" });
  },
};

/** serializeTheme : JSON lisible, ordre stable, format nommé ; relu à l'identique. */
export const Ecriture: Story = {
  render: () => <Note />,
  play: async () => {
    const theme: SocleTheme = { name: "t", light: { fg: "#111111", accent: "#1d4ed8" }, signature: { tabs: "pill" }, radius: {} };
    const text = serializeTheme(theme);
    const data = JSON.parse(text) as Record<string, unknown>;
    await expect(data.format).toBe(THEME_FORMAT);
    await expect(Object.keys(data.light as object)).toEqual(["fg", "accent"]);
    await expect("radius" in data).toBe(false);
    await expect(text).toContain('\n  "name": "t"');
    await expect(parseTheme(data).theme).toEqual({ name: "t", light: { fg: "#111111", accent: "#1d4ed8" }, signature: { tabs: "pill" } });
  },
};

/** accentIssues : même contrôle que l'accent de l'app (AA), raisons en clair, dans la langue des messages. */
export const AccentLibre: Story = {
  render: () => <Note />,
  play: async () => {
    await expect(accentIssues("#1d4ed8")).toEqual([]);
    await expect(accentIssues("pas une couleur")).toEqual(["Couleur illisible : saisissez une valeur au format #rrggbb."]);
    const pale = accentIssues("#7dd3fc");
    await expect(pale[0]).toMatch(/^Le texte blanc sur l'accent n'atteint que 1,\d+:1/);
    const darkBlue = accentIssues("#0a1f5c");
    await expect(darkBlue.some((i) => i.startsWith("En mode sombre"))).toBe(true);
    await expect(accentIssues("#7dd3fc", englishMessages)[0]).toMatch(/^White text on the accent only reaches 1\.\d+:1/);
  },
};
