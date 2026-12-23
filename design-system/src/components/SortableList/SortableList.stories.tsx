import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Eye, Folder, Globe } from "../../icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { IconButton } from "../IconButton/IconButton";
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

/** Des lignes à la hauteur de leurs boutons : les tuiles de teinte ne se touchent pas (D-862). */
export const TuilesDansUneListe: StoryObj = {
  render: () => (
    <SocleProvider color="tinted" density="desktop" storageKey="sortable-tiles">
      <div className="w-80">
        <SortableList
          label="Dans le menu"
          divided
          items={pages}
          itemLabel={(page) => `la page ${page.title}`}
          onReorder={fn()}
          renderItem={(page, { handle }) => (
            <div className="flex items-center gap-2">
              {handle}
              <IconButton icon={page.id === "b" ? <Folder /> : <Globe />} hue={page.id === "a" ? "orange" : page.id === "b" ? "blue" : "green"} label={`Changer l'icône de ${page.title}`} onPress={fn()} />
              <span className="flex-1">{page.title}</span>
              <IconButton icon={<Eye />} label={`Masquer ${page.title}`} onPress={fn()} />
            </div>
          )}
        />
      </div>
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const tiles = [...canvasElement.querySelectorAll<HTMLElement>("[data-hue]")];
    await expect(tiles.length).toBe(3);
    // La teinte s'arrête au bord du bouton.
    const tints = tiles.map((tile) => ({ top: tile.getBoundingClientRect().top + tile.clientTop, bottom: tile.getBoundingClientRect().bottom - tile.clientTop }));
    for (const [i, tint] of tints.entries()) if (i > 0) await expect(tint.top - (tints[i - 1]?.bottom ?? 0)).toBeGreaterThanOrEqual(4);
  },
};
