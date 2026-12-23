import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { Stack } from "./Stack";

const meta: Meta<typeof Stack> = { title: "Composants/Stack", component: Stack, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof Stack>;

/** Écarts de l'échelle : 8 px entre deux boutons d'une rangée, 12 px entre deux blocs (D-576). */
export const Ecarts: Story = {
  render: () => (
    <Stack gap={12} data-test="pile">
      <Text>Un texte très long qui se coupe au lieu d'élargir la page : /un/chemin/de/fichier/sans/espace/aucun</Text>
      <Stack direction="row" gap={8} justify="end">
        <Button>Annuler</Button>
        <Button variant="primary">Enregistrer</Button>
      </Stack>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector("[data-test=pile]") as HTMLElement;
    await expect(getComputedStyle(root).rowGap).toBe("12px");
    await expect(getComputedStyle(root).minWidth).toBe("0px");
  },
};

/** `fill` prend la hauteur restante ; `scroll` défile. */
export const Remplir: Story = {
  render: () => (
    <div style={{ height: 200, display: "flex", flexDirection: "column" }}>
      <Text>En-tête</Text>
      <Stack fill scroll data-test="zone">
        {Array.from({ length: 20 }, (_, i) => (
          <Text key={i}>Ligne {i + 1}</Text>
        ))}
      </Stack>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const zone = canvasElement.querySelector("[data-test=zone]") as HTMLElement;
    await expect(getComputedStyle(zone).overflowY).toBe("auto");
    await expect(zone.clientHeight).toBeLessThan(200);
  },
};

/** `fill` en ligne, dans une zone qui défile (bloc, pas flex) : la pile prend toute la hauteur de la zone. */
export const RemplirEnLigne: Story = {
  render: () => (
    <div style={{ height: 200, overflow: "auto" }}>
      <Stack fill direction="row" align="stretch" data-test="ligne">
        <Stack fill data-test="colonne">
          <Text>Conversation</Text>
        </Stack>
      </Stack>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const line = canvasElement.querySelector("[data-test=ligne]") as HTMLElement;
    const column = canvasElement.querySelector("[data-test=colonne]") as HTMLElement;
    await expect(line.getBoundingClientRect().height).toBe(200);
    await expect(column.getBoundingClientRect().height).toBe(200);
  },
};

/** `height="window"` : une page seule, sans `AppShell` autour, prend toute la fenêtre. */
export const TouteLaFenetre: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <Stack height="window" data-test="fenetre">
      <Stack fill scroll data-test="contenu">
        <Text>Conversation</Text>
      </Stack>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const page = canvasElement.querySelector("[data-test=fenetre]") as HTMLElement;
    const content = canvasElement.querySelector("[data-test=contenu]") as HTMLElement;
    await expect(page.getBoundingClientRect().height).toBe(window.innerHeight);
    await expect(content.getBoundingClientRect().height).toBe(window.innerHeight);
  },
};

/** `divided` : un trait entre deux lignes d'une liste. */
export const Lignes: Story = {
  render: () => (
    <Stack as="ul" divided aria-label="Tests">
      <Stack as="li">Lecture des tickets</Stack>
      <Stack as="li">Écriture d'un commentaire</Stack>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector("ul") as HTMLElement;
    await expect(getComputedStyle(list).listStyleType).toBe("none");
    await expect(list.children).toHaveLength(2);
  },
};

/** Une colonne `fill` dans une rangée prend toute sa hauteur : son contenu part du haut, ou se centre par `justify` (D-855). */
export const ColonneDansUneRangee: Story = {
  render: () => (
    <Stack direction="row" gap={16} data-test="rangee">
      <Stack fill data-test="haut">
        <Text>En haut</Text>
      </Stack>
      <Stack fill justify="center" data-test="centre">
        <Text>Au centre</Text>
      </Stack>
      <div style={{ width: 80, height: 80 }} />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const box = (name: string) => canvasElement.querySelector(`[data-test=${name}]`) as HTMLElement;
    const row = box("rangee").getBoundingClientRect();
    const text = (name: string) => (box(name).firstElementChild as HTMLElement).getBoundingClientRect();
    await expect(box("haut").getBoundingClientRect().height).toBe(80);
    await expect(text("haut").top).toBe(row.top);
    await expect(Math.abs((text("centre").top + text("centre").bottom) / 2 - (row.top + row.bottom) / 2)).toBeLessThanOrEqual(0.5);
  },
};
