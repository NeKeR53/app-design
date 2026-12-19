import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Text } from "../Text/Text";
import { Mark } from "./Mark";

const meta: Meta<typeof Mark> = {
  title: "Composants/Mark",
  component: Mark,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Mark>;

/** Passages repris d'une source dans un texte : fond `--mark-bg`, source lue par les lecteurs d'écran. */
export const DansUnTexte: Story = {
  render: () => (
    <Text>
      La livraison du lot 3 glisse à <Mark source="compte rendu du 17 déc.">mardi 23</Mark>. Les tests de recette ont révélé{" "}
      <Mark source="ticket PRJ-412">un défaut sur l'export</Mark>, corrigé hier.
    </Text>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const marks = canvasElement.querySelectorAll("mark");
    await expect(marks).toHaveLength(2);
    await expect(marks[0]).toHaveTextContent("mardi 23 (repris de : compte rendu du 17 déc.)");
    await expect(c.getByText("(repris de : ticket PRJ-412)", { exact: false })).toHaveClass("sr-only");
    const style = getComputedStyle(marks[0] as Element);
    await expect(style.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  },
};

/** Sans source : le passage seul. */
export const SansSource: Story = {
  render: () => (
    <Text>
      Un <Mark>passage surligné</Mark> dans une phrase.
    </Text>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("mark")).toHaveTextContent(/^passage surligné$/);
  },
};
