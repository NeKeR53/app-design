import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Fieldset } from "./Fieldset";
import { TextInput } from "../TextInput/TextInput";
import { Select } from "../Select/Select";

const meta: Meta<typeof Fieldset> = {
  title: "Composants/Champs/Fieldset",
  component: Fieldset,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Fieldset>;

const Adresse = ({ isDisabled = false, error }: { isDisabled?: boolean; error?: string }) => (
  <Fieldset legend="Adresse de livraison" description="L'adresse figure sur le bon de livraison." isDisabled={isDisabled} {...(error ? { error } : {})}>
    <TextInput label="Rue" isRequired defaultValue="12 rue des Lilas" width="lg" />
    <div className="flex flex-wrap gap-3">
      <TextInput label="Code postal" isRequired width="xs" defaultValue="69003" />
      <TextInput label="Ville" isRequired width="md" defaultValue="Lyon" />
    </div>
    <Select label="Pays" isRequired width="md" defaultValue="fr" options={[{ id: "fr", label: "France" }, { id: "be", label: "Belgique" }]} />
  </Fieldset>
);

export const ParDefaut: Story = {
  render: () => <Adresse />,
  play: async ({ canvasElement }) => {
    const g = within(canvasElement).getByRole("group", { name: "Adresse de livraison" });
    await expect(g).toBeVisible();
    // D-559 : 8 px sous la légende, 16 px entre deux champs.
    const legend = g.querySelector("legend")!.getBoundingClientRect();
    const [first, second] = Array.from(g.querySelector("legend + div")!.children).map((el) => el.getBoundingClientRect());
    await expect(Math.round(first!.top - legend.bottom)).toBe(8);
    await expect(Math.round(second!.top - first!.bottom)).toBe(16);
  },
};

/** Désactivé : tous les champs du groupe le sont. */
export const Desactive: Story = {
  render: () => <Adresse isDisabled />,
  play: async ({ canvasElement }) => {
    for (const t of within(canvasElement).getAllByRole("textbox")) await expect(t).toBeDisabled();
  },
};

/** L'erreur du groupe est reliée au groupe et annoncée. */
export const ErreurGroupe: Story = {
  render: () => <Adresse error="Cette adresse est hors de la zone de livraison." />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const g = c.getByRole("group", { name: "Adresse de livraison" });
    await expect(g).toHaveAccessibleDescription("Cette adresse est hors de la zone de livraison.");
    await expect(c.getByRole("alert")).toBeVisible();
  },
};

export const GroupeFacultatif: Story = {
  render: () => (
    <Fieldset legend="Valeurs" isOptional>
      <TextInput label="Recette" />
      <TextInput label="Production" />
    </Fieldset>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByText("(facultatif)")).toHaveLength(1);
  },
};
