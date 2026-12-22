import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../Button/Button";
import { FileThumbnail, FileThumbnailGrid, type FileThumbnailItem } from "./FileThumbnail";
import { fileKindOf } from "./fileKind";

const meta: Meta<typeof FileThumbnail> = {
  title: "Composants/FileThumbnail",
  component: FileThumbnail,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof FileThumbnail>;

const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#2f5fae"/><circle cx="120" cy="30" r="14" fill="#fff"/></svg>')}`;

/** Une vignette par sorte de fichier ; une image se montre elle-même. */
export const Sortes: Story = {
  render: () => (
    <div className="w-[360px]">
      <FileThumbnailGrid
        label="Fichiers produits"
        items={["Réponses.docx", "Devis Vega.pdf", "Tri de la semaine.xlsx", "Point du mois.pptx", "Logo.png", "Page Devis.html", "total.ts", "Relevé.mp3", "Archive.zip"].map((name) => ({
          id: name,
          name,
          onPress: () => undefined,
        }))}
      />
      <div className="mt-4">
        <FileThumbnail name="Affiche.png" src={PICTURE} size="sm" onPress={() => undefined} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const list = c.getByRole("list", { name: "Fichiers produits" });
    const tiles = within(list).getAllByRole("button");
    await expect(tiles).toHaveLength(9);
    // Deux colonnes dans 360 px, vignettes de 92 px.
    const [a, b, third] = tiles.map((t) => t.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
    await expect(a.top).toBe(b.top);
    await expect(third.top).toBeGreaterThan(a.top);
    await expect(tiles[0]!.firstElementChild!.getBoundingClientRect().height).toBe(92);
    await expect(c.getByRole("button", { name: "Affiche.png" }).querySelector("img")).not.toBeNull();
    await expect(fileKindOf("Rapport.PDF")).toBe("pdf");
    await expect(fileKindOf(".gitignore")).toBe("other");
  },
};

const open = fn();
/** Dans le fil : à droite du texte, 150 px ; un clic ou Entrée ouvre le fichier. */
export const ADroiteDuTexte: Story = {
  render: () => (
    <div className="flex w-[720px] items-start gap-5">
      <p className="m-0 min-w-0 flex-1">J'ai lu 42 mails et je les ai triés. Trois demandent une réponse. Je cherche encore le devis de Vega.</p>
      <FileThumbnail name="Tri de la semaine, avec les pièces jointes.xlsx" size="sm" onPress={open} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tile = within(canvasElement).getByRole("button", { name: /Tri de la semaine/ });
    await expect(tile.getBoundingClientRect().width).toBe(150);
    await userEvent.click(tile);
    tile.focus();
    await userEvent.keyboard("{Enter}");
    await expect(open).toHaveBeenCalledTimes(2);
    // Nom coupé : le nom complet est dans l'info-bulle, tout de suite au clavier.
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await waitFor(() => expect(within(document.body).getByRole("tooltip")).toHaveTextContent("Tri de la semaine, avec les pièces jointes.xlsx"));
  },
};

/** Ouverte à droite : trait à l'accent. Une image illisible laisse la place au dessin. */
export const Etats: Story = {
  render: () => (
    <div className="flex gap-4">
      <FileThumbnail name="Devis Vega.pdf" size="sm" isSelected onPress={() => undefined} />
      <FileThumbnail name="Sans action.pdf" size="sm" />
      <FileThumbnail name="Illisible.png" src="data:image/png;base64,AAAA" size="sm" onPress={() => undefined} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Devis Vega.pdf" })).toHaveAttribute("aria-current", "true");
    await expect(c.queryByRole("button", { name: "Sans action.pdf" })).toBeNull();
    await waitFor(() => expect(c.getByRole("button", { name: "Illisible.png" }).querySelector("svg")).not.toBeNull());
  },
};

function Growing() {
  const [items, setItems] = useState<FileThumbnailItem[]>([
    { id: "a", name: "Tri de la semaine.xlsx" },
    { id: "b", name: "Réponses.docx" },
  ]);
  return (
    <div className="flex w-[360px] flex-col gap-4">
      <Button onPress={() => setItems([{ id: "c", name: "Devis Vega.pdf" }, ...items])}>Produire</Button>
      <FileThumbnailGrid label="Fichiers" items={items} />
    </div>
  );
}

/** Un fichier produit se pose en tête ; les autres glissent à leur nouvelle place. */
export const Arrivee: Story = {
  render: () => <Growing />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const old = c.getByText("Tri de la semaine.xlsx").closest("li")!;
    await expect(old.getAnimations()).toHaveLength(0);
    await userEvent.click(c.getByRole("button", { name: "Produire" }));
    const first = c.getAllByRole("listitem")[0]!;
    await expect(first).toHaveTextContent("Devis Vega.pdf");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await expect(first.getAnimations().length).toBe(1);
      await expect(old.getAnimations().length).toBe(1);
    }
    await waitFor(() => expect(first.getAnimations()).toHaveLength(0), { timeout: 2000 });
  },
};
