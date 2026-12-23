import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Bot, Folder, Globe, Pencil } from "../../icons";
import { ThemePreview } from "../ThemePreview/ThemePreview";
import { ChoiceDrawing } from "./ChoiceDrawing";
import { ChoiceTiles, type ChoiceTilesProps } from "./ChoiceTiles";

const meta: Meta<typeof ChoiceTiles> = { title: "Composants/ChoiceTiles", component: ChoiceTiles, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof ChoiceTiles>;

function Live({ start, onChange, ...rest }: Omit<ChoiceTilesProps, "value"> & { start: string }) {
  const [value, setValue] = useState<string | null>(start);
  return (
    <div className="max-w-4xl">
      <ChoiceTiles
        {...rest}
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
      />
    </div>
  );
}

const rights = [
  { value: "ask", label: "Il demande tout", visual: <ChoiceDrawing type="path" icon={<Bot />} stops={[{ icon: <Folder />, isAsked: true }, { icon: <Globe />, isAsked: true }]} /> },
  { value: "folders", label: "Libre dans ses dossiers", visual: <ChoiceDrawing type="path" icon={<Bot />} stops={[{ icon: <Folder /> }, { icon: <Globe />, isAsked: true }]} /> },
  { value: "free", label: "Libre partout", visual: <ChoiceDrawing type="path" icon={<Bot />} stops={[{ icon: <Folder /> }, { icon: <Globe /> }]} /> },
];

const changed = fn();

/** Où vit l'assistant : près de l'heure, ou avec les applications (D-868). */
export const BarreDesTaches: Story = {
  args: {
    label: "L'assistant vit",
    value: "clock",
    options: [
      { value: "clock", label: "Près de l'heure", visual: <ChoiceDrawing type="taskbar" mark={<Bot />} markAt="clock" /> },
      { value: "apps", label: "Avec mes applications", visual: <ChoiceDrawing type="taskbar" mark={<Bot />} markAt="apps" /> },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect([...canvasElement.querySelectorAll("[data-mark-at]")].map((node) => node.getAttribute("data-mark-at"))).toEqual(["clock", "apps"]);
  },
};

/** Tuiles à bord : le dessin dit la différence. Un clic, ou les flèches. */
export const Cartes: Story = {
  render: () => <Live label="Un nouvel agent est" options={rights} start="free" onChange={changed} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const group = c.getByRole("radiogroup", { name: "Un nouvel agent est" });
    await expect(within(group).getByRole("radio", { name: "Libre partout" })).toBeChecked();
    changed.mockClear();
    await userEvent.click(c.getByText("Il demande tout"));
    await expect(changed).toHaveBeenLastCalledWith("ask");
    await userEvent.keyboard("{ArrowRight}");
    await expect(changed).toHaveBeenLastCalledWith("folders");
    await expect(within(group).getByRole("radio", { name: "Libre dans ses dossiers" })).toHaveFocus();
    // Une question de moins à chaque choix.
    const asked = [...canvasElement.querySelectorAll('[data-drawing="path"]')].map((d) => d.querySelectorAll("[data-asked]").length);
    await expect(asked).toEqual([2, 1, 0]);
  },
};

/** Deux tuiles : la rangée s'arrête à 560 px. L'écran montre la fenêtre et ce qui reste près de l'heure. */
export const Ecrans: Story = {
  render: () => (
    <Live
      label="Quand je ferme la fenêtre"
      start="stay"
      onChange={fn()}
      options={[
        { value: "stay", label: "L'assistant reste là", visual: <ChoiceDrawing type="window" window="closed" mark={<Bot />} /> },
        { value: "quit", label: "L'assistant s'arrête", visual: <ChoiceDrawing type="window" window="closed" /> },
        { value: "open", label: "La fenêtre s'ouvre", visual: <ChoiceDrawing type="window" window="open" mark={<Bot />} /> },
        { value: "none", label: "Rien ne s'ouvre", visual: <ChoiceDrawing type="window" window="none" /> },
      ]}
      columns={2}
    />
  ),
};

const edit = fn();
const create = fn();

/** Le dessin est la tuile ; un choix à soi a son bouton ; la dernière tuile en crée un. */
export const Images: Story = {
  render: () => (
    <Live
      label="Thème"
      hideLabel
      look="picture"
      columns={7}
      start="mine"
      onChange={fn()}
      options={[
        { value: "neutral", label: "Neutre", visual: <ThemePreview scheme="light" size="sm" /> },
        { value: "violet", label: "Violet", visual: <ThemePreview scheme="light" size="sm" accent="#6d4aa0" /> },
        { value: "forest", label: "Forêt", visual: <ThemePreview scheme="light" size="sm" accent="#2a6642" /> },
        { value: "mine", label: "Mon atelier", visual: <ThemePreview scheme="light" size="sm" accent="#a4476f" />, action: { label: "Modifier Mon atelier", icon: <Pencil />, onPress: edit } },
      ]}
      create={{ label: "Créer", onPress: create }}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Modifier Mon atelier" }));
    await expect(edit).toHaveBeenCalled();
    await expect(c.getByRole("radio", { name: "Mon atelier" })).toBeChecked();
    await userEvent.click(c.getByRole("button", { name: "Créer" }));
    await expect(create).toHaveBeenCalled();
    // Cinq tuiles tiennent sur une rangée.
    const tops = new Set(c.getAllByRole("radio").map((r) => Math.round(r.closest("label")!.getBoundingClientRect().top)));
    await expect(tops.size).toBe(1);
  },
};

/** Icône et fait court sous le nom ; un choix inactif garde sa place. */
export const AvecDescription: Story = {
  render: () => (
    <Live
      label="Voix"
      hideLabel
      start="a"
      onChange={fn()}
      options={[
        { value: "a", label: "Maison", description: "Voix grave", visual: <ChoiceDrawing type="icon" icon={<Bot />} /> },
        { value: "b", label: "L'ordinateur", description: "Voix du système", visual: <ChoiceDrawing type="icon" icon={<Globe />} /> },
        { value: "c", label: "La vôtre", description: "Aucun extrait", visual: <ChoiceDrawing type="icon" icon={<Folder />} />, isDisabled: true },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("radio", { name: "Maison" })).toHaveAccessibleDescription("Voix grave");
    await expect(c.getByRole("radio", { name: "La vôtre" })).toBeDisabled();
  },
};

/** Peu de place : moins de tuiles par rangée, jamais un dessin écrasé. */
export const Etroit: Story = {
  render: () => (
    <div className="w-90">
      <Live label="Un nouvel agent est" options={rights} start="free" onChange={fn()} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const r of within(canvasElement).getAllByRole("radio")) await expect(r.closest("label")!.getBoundingClientRect().width).toBeGreaterThanOrEqual(149);
  },
};

/** Icône de l'app : un dessin à elle, en `svg` (il suit la couleur du texte) ou en `img` (il garde les siennes). */
const Own = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2 22 20H2z" />
  </svg>
);
const OWN_SRC = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24"><path fill="#7c3aed" d="M12 2 22 20H2z"/></svg>')}`;

/** L'icône de l'app dans sa tuile, en `svg` comme en `img`, à la taille des autres (D-854). */
export const IconeDeLApp: Story = {
  render: () => (
    <Live
      label="Voix"
      start="own"
      onChange={fn()}
      options={[
        { value: "own", label: "L'assistant", description: "Une voix grave", visual: <ChoiceDrawing type="icon" icon={<Own />} /> },
        { value: "img", label: "Son image", description: "Une voix grave", visual: <ChoiceDrawing type="icon" icon={<img src={OWN_SRC} alt="" />} /> },
        { value: "bot", label: "L'ordinateur", description: "Paul", visual: <ChoiceDrawing type="icon" icon={<Bot />} /> },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("img")?.complete).toBe(true));
    const sizes = [...canvasElement.querySelectorAll("[data-drawing] :is(svg, img)")].map((el) => el.getBoundingClientRect()).map((r) => [r.width, r.height]);
    await expect(sizes).toEqual([[24, 24], [24, 24], [24, 24]]);
  },
};
