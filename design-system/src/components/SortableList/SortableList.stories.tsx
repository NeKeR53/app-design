import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Text } from "../Text/Text";
import { SortableList } from "./SortableList";

const pages = [
  { id: "a", title: "Tableau de bord" },
  { id: "b", title: "Clients" },
  { id: "c", title: "Factures" },
];

const meta: Meta = { title: "Composants/SortableList", parameters: { layout: "padded" } };
export default meta;

/** Poignées et clavier : Espace saisit, flèche bas déplace (D-585). */
export const Ranger: StoryObj<{ onReorder: (ids: string[], moved: string) => void }> = {
  args: { onReorder: fn() },
  render: (args) => (
    <SortableList
      label="Pages"
      items={pages}
      itemLabel={(page) => `la page ${page.title}`}
      onReorder={args.onReorder}
      renderItem={(page, { handle }) => (
        <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "8px 0" }}>
          {handle}
          <Text as="span">{page.title}</Text>
        </div>
      )}
    />
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("button", { name: "Déplacer la page Tableau de bord" });
    handle.focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(args.onReorder).toHaveBeenCalledWith(["b", "a", "c"], "a"));
  },
};
