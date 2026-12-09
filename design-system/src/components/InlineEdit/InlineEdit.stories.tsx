import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { InlineEdit, type InlineEditProps } from "./InlineEdit";
import { Drawer, PropertyRow } from "../../patterns/Drawer/Drawer";
import { NumberField } from "../NumberField/NumberField";

/** Valeur tenue par l'histoire : `onSave` met la valeur à jour, puis appelle l'espion. */
function Live({ save, ...props }: Omit<InlineEditProps, "onSave"> & { save?: InlineEditProps["onSave"] }) {
  const [value, setValue] = useState(props.value);
  return (
    <InlineEdit
      {...props}
      value={value}
      onSave={async (v) => {
        await save?.(v);
        setValue(v);
      }}
    />
  );
}

/** Estimation tenue par l'histoire, saisie avec un NumberField (D-587). */
function Estimation({ save }: { save?: (value: number) => Promise<unknown> }) {
  const [value, setValue] = useState(3);
  return (
    <div className="w-72">
      <InlineEdit<number>
        value={value}
        label="Estimation"
        onSave={async (v) => {
          await save?.(v);
          setValue(v);
        }}
        renderEditor={({ value: draft, setValue: set, commit, label }) => (
          <NumberField
            label={label}
            value={draft}
            onChange={(v) => set(v ?? 0)}
            autoFocus
            // NumberField garde ses touches (D-480) : Entrée enregistre par `commit`, les autres remontent (Échap).
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              else e.continuePropagation();
            }}
          />
        )}
      >
        {`${value} jours`}
      </InlineEdit>
    </div>
  );
}

const meta: Meta<typeof InlineEdit<string>> = {
  title: "Composants/InlineEdit",
  component: InlineEdit,
  parameters: { layout: "padded" },
  args: { value: "Courses de la semaine", label: "Nom de la liste", onSave: fn() },
};
export default meta;
type Story = StoryObj<typeof InlineEdit<string>>;

/** Clic : saisie au même endroit ; Entrée enregistre ; le focus revient à la valeur (D-322, D-323). */
export const ParDefaut: Story = {
  render: (args) => <div className="w-72"><Live {...args} save={args.onSave} /></div>,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Courses de la semaine"));
    const field = c.getByRole("textbox", { name: "Nom de la liste" });
    await expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, "Courses du week-end{Enter}");
    await expect(args.onSave).toHaveBeenCalledWith("Courses du week-end");
    await waitFor(() => expect(c.getByText("Courses du week-end")).toBeVisible());
    await waitFor(() => expect(c.getByRole("button", { name: "Modifier « Nom de la liste »" })).toHaveFocus());
  },
};

/** Clavier : Tab puis Entrée ou F2 ouvrent ; Échap annule ; valeur inchangée : pas d'enregistrement (D-323). */
export const Clavier: Story = {
  render: (args) => <div className="w-72"><Live {...args} save={args.onSave} /></div>,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.tab();
    await expect(c.getByRole("button", { name: "Modifier « Nom de la liste »" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.type(c.getByRole("textbox"), " à jeter");
    await userEvent.keyboard("{Escape}");
    await expect(c.getByText("Courses de la semaine")).toBeVisible();
    await waitFor(() => expect(c.getByRole("button", { name: "Modifier « Nom de la liste »" })).toHaveFocus());
    await userEvent.keyboard("{F2}");
    await expect(c.getByRole("textbox")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSave).not.toHaveBeenCalled();
  },
};

/** Un clic à côté enregistre (D-323). */
export const ClicACote: Story = {
  render: (args) => <div className="flex w-72 flex-col gap-6"><Live {...args} save={args.onSave} /><p>À côté</p></div>,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Courses de la semaine"));
    await userEvent.type(c.getByRole("textbox"), " bio");
    await userEvent.click(c.getByText("À côté"));
    await expect(args.onSave).toHaveBeenCalledWith("Courses de la semaine bio");
  },
};

/** Enregistrement refusé : la saisie reste ouverte avec sa valeur et un message (D-323). */
export const Echec: Story = {
  render: (args) => (
    <div className="w-72">
      <Live {...args} save={async () => { await new Promise((r) => setTimeout(r, 150)); throw new Error("refus"); }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Courses de la semaine"));
    const field = c.getByRole("textbox");
    await userEvent.type(field, " 2{Enter}");
    await waitFor(() => expect(field).toHaveAttribute("aria-busy", "true"));
    await waitFor(() => expect(c.getByText("L'action a échoué. Réessayez.")).toBeVisible());
    await expect(c.getByRole("textbox")).toHaveValue("Courses de la semaine 2");
  },
};

/** Valeur obligatoire : une valeur vide est refusée, message sous le champ (D-132). */
export const Obligatoire: Story = {
  args: { isRequired: true, label: "Titre", value: "Plan de lancement" },
  render: (args) => <div className="w-72"><Live {...args} save={args.onSave} /></div>,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Plan de lancement"));
    await userEvent.clear(c.getByRole("textbox"));
    await userEvent.keyboard("{Enter}");
    await expect(c.getByText("Renseignez « Titre ».")).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
  },
};

/** Plusieurs lignes : Entrée passe à la ligne, Mod+Entrée enregistre (D-323). */
export const PlusieursLignes: Story = {
  args: { mode: "multiline", label: "Description", value: "", placeholder: "Ajouter une description" },
  render: (args) => <div className="w-72"><Live {...args} save={args.onSave} /></div>,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Ajouter une description"));
    await userEvent.type(c.getByRole("textbox"), "Première ligne{Enter}Deuxième ligne");
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await expect(args.onSave).toHaveBeenCalledWith("Première ligne\nDeuxième ligne");
  },
};

/** Valeur vide : texte d'invite en gris (D-322). */
export const Vide: Story = { args: { value: "", placeholder: "Ajouter un sous-titre", label: "Sous-titre" } };

/** Désactivé : texte simple, sans saisie. */
export const Desactive: Story = {
  args: { isDisabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button")).toBeNull();
  },
};

/** Titre et valeurs du panneau de détail (D-324) : la saisie garde la police du titre. */
export const DansLePanneau: Story = {
  render: () => (
    <div className="w-[300px] border border-line">
      <div className="border-b border-line px-(--pad) py-3 text-xl font-semibold">
        <Live value="Refonte du site" label="Nom" isRequired />
      </div>
      <Drawer>
        <Drawer.Section id="story-inline" title="Propriétés">
          <PropertyRow label="Responsable" value={<Live value="Camille Martin" label="Responsable" />} />
          <PropertyRow label="Échéance" value="15 mars" />
          <PropertyRow label="Description" value={<Live value="" label="Description" mode="multiline" placeholder="Ajouter une description" />} />
        </Drawer.Section>
      </Drawer>
    </div>
  ),
};

/** Limite dépassable : la saisie continue ; au-delà, compteur en erreur et enregistrement refusé (D-343). */
export const LimiteDepassable: Story = {
  args: { label: "Titre", value: "Plan", maxLength: 12 },
  render: (args) => <div className="w-72"><Live {...args} save={args.onSave} /></div>,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Plan"));
    const field = c.getByRole("textbox", { name: "Titre" });
    await expect(field).not.toHaveAttribute("maxlength");
    await userEvent.type(field, " de lancement");
    await expect(field).toHaveValue("Plan de lancement");
    await expect(c.getByText("5 caractères en trop")).toHaveClass("text-danger");
    await userEvent.keyboard("{Enter}");
    await expect(c.getByText("Saisissez 12 caractères au plus.")).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
    await expect(field).toBeInTheDocument();
  },
};

/** `requiredMessage` remplace le message construit à partir du libellé (D-344). */
export const MessageObligatoire: Story = {
  args: { isRequired: true, label: "Titre", value: "Plan", requiredMessage: "Donnez un titre à la liste." },
  render: (args) => <div className="w-72"><Live {...args} save={args.onSave} /></div>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Plan"));
    await userEvent.clear(c.getByRole("textbox"));
    await userEvent.keyboard("{Enter}");
    await expect(c.getByText("Donnez un titre à la liste.")).toBeVisible();
  },
};

/** Saisie fournie par l'app : un nombre ; Entrée enregistre la valeur typée, Échap annule (D-587). */
export const SaisieFournie: Story = {
  render: () => <Estimation />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("3 jours"));
    const field = c.getByRole("textbox", { name: /Estimation/ });
    await expect(field).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(c.getByText("3 jours")).toBeVisible();
    await userEvent.click(c.getByText("3 jours"));
    const again = c.getByRole("textbox", { name: /Estimation/ });
    await userEvent.clear(again);
    await userEvent.type(again, "5{Enter}");
    await waitFor(() => expect(c.getByText("5 jours")).toBeVisible());
  },
};

/** Saisie fournie refusée : elle reste ouverte avec un message (D-587, D-323). */
export const SaisieFournieEchec: Story = {
  render: () => <Estimation save={async () => { throw new Error("refus"); }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole("button", { name: "Modifier « Estimation »" }).focus();
    await userEvent.keyboard("{F2}");
    const field = await c.findByRole("textbox", { name: /Estimation/ });
    await expect(field).toHaveFocus();
    await userEvent.keyboard("{Control>}a{/Control}4{Enter}");
    await waitFor(() => expect(c.getByRole("alert")).toBeVisible());
    await expect(c.getByRole("textbox", { name: /Estimation/ })).toHaveValue("4");
  },
};

/** Affichage fourni avec un lien : le lien garde son action, un clic sur le texte ouvre la saisie (D-587). */
export const AffichageAvecLien: Story = {
  render: () => {
    const open = fn();
    return (
      <div className="w-72">
        <InlineEdit value="Voir la maquette" label="Description" onSave={fn()}>
          <p>
            Voir la{" "}
            <a href="#maquette" onClick={(e) => { e.preventDefault(); open(); }}>
              maquette
            </a>
          </p>
        </InlineEdit>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("link", { name: "maquette" }));
    await expect(c.queryByRole("textbox")).toBeNull();
    await userEvent.click(c.getByText(/Voir la/));
    await expect(await c.findByRole("textbox", { name: "Description" })).toHaveFocus();
  },
};

/** Rendu riche en plusieurs lignes : les retours à la ligne entre les blocs ne font pas de lignes vides (D-604). */
export const PlusieursLignesRendu: Story = {
  render: () => (
    <div className="w-72">
      <InlineEdit mode="multiline" value={"Premier paragraphe\n\nSecond paragraphe"} label="Description" onSave={fn()}>
        <p data-testid="p1">Premier paragraphe</p>
        {"\n"}
        <p data-testid="p2">Second paragraphe</p>
      </InlineEdit>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const p1 = c.getByTestId("p1").getBoundingClientRect();
    const p2 = c.getByTestId("p2").getBoundingClientRect();
    // Seule la marge du paragraphe sépare les blocs : le nœud texte « \n » ne prend pas de hauteur.
    const margin = Number.parseFloat(getComputedStyle(c.getByTestId("p1")).marginBottom);
    await expect(Math.round(p2.top - p1.bottom)).toBeLessThanOrEqual(Math.round(margin) + 1);
    await expect(getComputedStyle(c.getByTestId("p1").parentElement!).whiteSpace).not.toBe("pre-wrap");
  },
};
