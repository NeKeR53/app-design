import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { fillOf, toneOf } from "../../lib/logoTone";
import { Avatar, initials } from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Composants/Avatar",
  component: Avatar,
  parameters: { layout: "padded" },
  args: { name: "Camille Martin" },
};
export default meta;
type Story = StoryObj<typeof Avatar>;

const PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#94a3b8"/><circle cx="16" cy="13" r="6" fill="#e2e8f0"/></svg>');

export const ParDefaut: Story = {
  play: async ({ canvasElement }) => {
    const av = within(canvasElement).getByRole("img", { name: "Camille Martin" });
    await expect(av).toHaveTextContent("CM");
  },
};

/** Trois tailles : 24, 32 et 40 px (D-163). */
export const Tailles: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Camille Martin" size="sm" />
      <Avatar name="Camille Martin" size="md" />
      <Avatar name="Camille Martin" size="lg" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sizes = within(canvasElement)
      .getAllByRole("img")
      .map((e) => Math.round(e.getBoundingClientRect().width));
    await expect(sizes).toEqual([24, 32, 40]);
  },
};

/** Initiales : premier et dernier mot qui commencent par une lettre ; « ? » sinon (D-163). */
export const Initiales: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Jean-Baptiste de la Tour" />
      <Avatar name="Martin 5" />
      <Avatar name="2024" />
      <Avatar name="élodie" />
    </div>
  ),
  play: async () => {
    await expect(initials("Jean-Baptiste de la Tour")).toBe("JT");
    await expect(initials("Martin 5")).toBe("M");
    await expect(initials("2024")).toBe("?");
    await expect(initials("élodie")).toBe("É");
  },
};

const LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#e4572e"/><path d="M7 12h10M12 7v10" stroke="#fff" stroke-width="3"/></svg>')}`;

/** Image fournie ; une image qui ne charge pas laisse la place aux initiales. */
export const Image: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Hugo Petit" src={PHOTO} />
      <Avatar name="Léa Garnier" src="data:image/png;base64,invalide" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "Hugo Petit" }).querySelector("img")).not.toBeNull();
    await waitFor(() => expect(c.getByRole("img", { name: "Léa Garnier" })).toHaveTextContent("LG"));
  },
};

/** Au clic (D-552) : bouton rond, sans fond au survol ni à la pression ; Entrée lance l'action. */
export const AuClic: Story = {
  args: { name: "Camille Martin", size: "sm", label: "Responsable : Camille Martin, changer", onPress: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Responsable : Camille Martin, changer" });
    await userEvent.hover(button);
    await expect(getComputedStyle(button).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(getComputedStyle(button).borderRadius).not.toBe("0px");
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    button.blur();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(2);
  },
};

/** Icône à la place des initiales, et teinte imposée par l'app plutôt que tirée du nom (D-692). */
export const IconeEtTeinte: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar
        name="Assistant"
        size="sm"
        hue="teal"
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="12" cy="12" r="8" />
          </svg>
        }
      />
      <Avatar name="Veille clients" size="sm" hue="orange" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const assistant = c.getByRole("img", { name: "Assistant" });
    // L'icône remplace les initiales ; le nom reste le nom accessible.
    await expect(assistant).not.toHaveTextContent("A");
    await expect(assistant.querySelector("svg")).not.toBeNull();
    // La teinte imposée passe devant celle du nom.
    await expect(assistant.getAttribute("style")).toContain("--hue-teal");
    await expect(c.getByRole("img", { name: "Veille clients" }).getAttribute("style")).toContain("--hue-orange");
  },
};

/** Logo de marque (D-722) : dans ses couleurs, à la taille d'une icône, sur un disque clair cerné ; en erreur, l'icône ou les initiales. */
export const Logo: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Service" size="sm" logo={LOGO} />
      <Avatar name="Service" size="md" logo={LOGO} />
      <Avatar name="Service lg" size="lg" logo={LOGO} />
      <Avatar name="Logo absent" size="md" logo="data:image/png;base64,invalide" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const [sm, md] = c.getAllByRole("img", { name: "Service" });
    const lg = c.getByRole("img", { name: "Service lg" });
    // Le logo garde sa taille d'icône, entier, centré : 14, 16 et 20 px.
    await expect(sm?.querySelector("img")?.getBoundingClientRect().width).toBe(14);
    await expect(md?.querySelector("img")?.getBoundingClientRect().width).toBe(16);
    await expect(lg.querySelector("img")?.getBoundingClientRect().width).toBe(20);
    await expect(md).toHaveAttribute("data-logo");
    await expect(getComputedStyle(md as Element).backgroundColor).toBe("rgb(255, 255, 255)");
    await waitFor(() => expect(c.getByRole("img", { name: "Logo absent" })).toHaveTextContent("LA"));
    await expect(c.getByRole("img", { name: "Logo absent" })).not.toHaveAttribute("data-logo");
  },
};

const image = (body: string) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>`);
const BLACK_MARK = image('<circle cx="16" cy="16" r="9" fill="#111"/>');
const BLACK_TILE = image('<rect width="32" height="32" fill="#000"/><rect x="10" y="10" width="12" height="12" fill="#fff"/>');
const COLOR_MARK = image('<circle cx="16" cy="16" r="9" fill="#2a9d4a"/>');

/** 4 × 4 pixels d'une seule valeur, dont `filled` sont opaques. */
const pixels = (value: [number, number, number], filled: number) =>
  Uint8ClampedArray.from(Array.from({ length: 16 }, (_, i) => [...value, i < filled ? 255 : 0]).flat());

/** Un agent n'a ni disque ni fond : un trait teinté, ou un logo sur toute la place (D-880). */
export const Agent: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Veille" size="md" isAgent hue="teal" icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="8" /></svg>} />
      <Avatar name="Marque noire" size="md" isAgent logo={BLACK_MARK} />
      <Avatar name="Image noire" size="md" isAgent src={BLACK_TILE} />
      <Avatar name="Marque verte" size="md" isAgent logo={COLOR_MARK} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    for (const each of c.getAllByRole("img")) await expect(getComputedStyle(each).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    const img = (name: string) => c.getByRole("img", { name }).querySelector("img")!;
    // Le dessin prend 85 % de l'ancien disque, comme un trait : la marge transparente de l'image est rattrapée.
    for (const [name, drawing] of [["Marque noire", 18 / 32], ["Image noire", 1], ["Marque verte", 18 / 32]] as const)
      await waitFor(() => expect(img(name).getBoundingClientRect().width * drawing).toBeCloseTo(0.85 * 32, 0));
    // L'image est lue une fois, à son chargement : une marque noire s'inverse en sombre, une image noire pleine se cerne.
    await waitFor(() => expect(img("Marque noire").dataset.tone).toBe("ink-dark"));
    await waitFor(() => expect(img("Image noire").dataset.tone).toBe("tile-dark"));
    await waitFor(() => expect(img("Marque verte").dataset.tone).toBe(""));
    await expect(toneOf(pixels([255, 255, 255], 8), 4)).toBe("ink-light");
    await expect(toneOf(pixels([255, 255, 255], 16), 4)).toBe("tile-light");
    await expect(toneOf(pixels([0, 0, 0], 0), 4)).toBe("");
    await expect(toneOf(pixels([200, 30, 30], 8), 4)).toBe("");
    // La place du dessin : une image vide reste telle quelle, une image large ne remplit que sa largeur.
    await expect(fillOf(pixels([0, 0, 0], 0), 4)).toBe(1);
    await expect(fillOf(pixels([0, 0, 0], 8), 4)).toBe(1);
    await expect(fillOf(pixels([0, 0, 0], 2), 4)).toBe(0.5);
    await expect(fillOf(pixels([0, 0, 0], 16), 4, 0.5)).toBe(1);
  },
};
