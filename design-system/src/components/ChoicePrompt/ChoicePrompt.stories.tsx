import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChoicePrompt } from "./ChoicePrompt";

const meta: Meta<typeof ChoicePrompt> = {
  title: "Composants/ChoicePrompt",
  component: ChoicePrompt,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-[760px] bg-surface p-4">{Story()}</div>],
  args: {
    question: "Quelle base de données utiliser pour les tests ?",
    options: [
      { id: "sqlite", label: "SQLite en mémoire", description: "Rapide, sans service à lancer" },
      { id: "pg", label: "PostgreSQL dans un conteneur" },
      { id: "mock", label: "Données simulées" },
    ],
    onChoose: fn(),
  },
};
export default meta;
type Story = StoryObj<typeof ChoicePrompt>;

/** Question : options numérotées ; un clic ou Entrée sur une option répond. */
export const Question: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("region", { name: "Quelle base de données utiliser pour les tests ?" })).toBeInTheDocument();
    await expect(c.getByRole("img", { name: "Question de l'agent" })).toBeInTheDocument();
    const list = c.getByRole("listbox", { name: "Réponses proposées" });
    await expect(within(list).getAllByRole("option")).toHaveLength(3);
    await userEvent.click(c.getByRole("option", { name: /PostgreSQL/ }));
    await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "pg" });
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "mock" });
  },
};

/** Touches 1 à 9 : seulement quand le focus est dans la carte ; ailleurs, la touche reste au champ de saisie. */
export const Touches: Story = {
  render: (args) => (
    <>
      <input aria-label="Message" />
      <ChoicePrompt {...args} />
    </>
  ),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const onChoose = args.onChoose as ReturnType<typeof fn>;
    onChoose.mockClear();
    await userEvent.click(c.getByRole("textbox", { name: "Message" }));
    await userEvent.keyboard("2");
    await expect(onChoose).not.toHaveBeenCalled();
    await expect(c.getByRole("textbox", { name: "Message" })).toHaveValue("2");
    await userEvent.tab();
    await expect(c.getByRole("option", { name: /SQLite/ })).toHaveFocus();
    await expect(c.getByRole("option", { name: /SQLite/ })).toHaveAttribute("aria-keyshortcuts", "1");
    await userEvent.keyboard("2");
    await expect(onChoose).toHaveBeenLastCalledWith({ id: "pg" });
    await userEvent.keyboard("3");
    await expect(onChoose).toHaveBeenLastCalledWith({ id: "mock" });
    // Sans option 9 : rien.
    await userEvent.keyboard("9");
    await expect(onChoose).toHaveBeenCalledTimes(2);
  },
};

/** « Autre réponse… » devient un champ : Entrée envoie le texte, Échap referme ; les chiffres y sont du texte. */
export const AutreReponse: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const onChoose = args.onChoose as ReturnType<typeof fn>;
    onChoose.mockClear();
    await userEvent.click(c.getByRole("button", { name: "Autre réponse…" }));
    const field = c.getByRole("textbox", { name: "Votre réponse" });
    await expect(field).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(c.queryByRole("textbox")).toBeNull();
    await waitFor(() => expect(c.getByRole("button", { name: "Autre réponse…" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("MySQL 8");
    await expect(onChoose).not.toHaveBeenCalled();
    await expect(c.getByRole("textbox", { name: "Votre réponse" })).toHaveValue("MySQL 8");
    await userEvent.keyboard("{Enter}");
    await expect(onChoose).toHaveBeenCalledWith({ text: "MySQL 8" });
  },
};

/** Autorisation : détail en chasse fixe, pas de réponse libre. */
export const Autorisation: Story = {
  args: {
    kind: "permission",
    question: "Autoriser la commande suivante ?",
    detail: "rm -rf build/",
    options: [
      { id: "once", label: "Autoriser une fois" },
      { id: "always", label: "Toujours autoriser dans ce dossier" },
      { id: "deny", label: "Refuser" },
    ],
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "Autorisation demandée" })).toBeInTheDocument();
    await expect(c.getByText("rm -rf build/")).toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Autre réponse…" })).toBeNull();
  },
};

/** Inactive pendant que l'agent écrit : ni clic ni touche ne répondent. */
export const Inactive: Story = {
  args: { isDisabled: true },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const onChoose = args.onChoose as ReturnType<typeof fn>;
    onChoose.mockClear();
    await userEvent.click(c.getByRole("option", { name: /SQLite/ }));
    await expect(onChoose).not.toHaveBeenCalled();
    await expect(c.getByRole("button", { name: "Autre réponse…" })).toBeDisabled();
  },
};

/** Détail repliable au contenu riche (D-448) : l'agent propose de lancer un autre agent ; la mission se lit au dépli. */
export const DetailRepliable: Story = {
  args: {
    question: "Lancer un agent pour corriger le site ?",
    options: [
      { id: "launch", label: "Lancer l'agent" },
      { id: "ignore", label: "Ignorer" },
    ],
    allowOther: false,
    details: {
      label: "Mission proposée",
      content: (
        <>
          <p className="m-0 mb-2">Afficher l'erreur de date sous le champ, comme l'API la renvoie.</p>
          <ul className="m-0 ps-5">
            <li>Lire le code d'erreur 400.</li>
            <li>Ajouter un test du formulaire.</li>
          </ul>
        </>
      ),
    },
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const toggle = c.getByRole("button", { name: "Mission proposée" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(c.queryByText("Ajouter un test du formulaire.")).toBeNull();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(c.getByRole("region", { name: "Mission proposée" })).toBeInTheDocument();
    await expect(c.getByText("Ajouter un test du formulaire.")).toBeInTheDocument();
    // Les touches 1 à 9 répondent toujours depuis la carte.
    await userEvent.keyboard("1");
    await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "launch" });
  },
};

/** « ? » et « ! » (D-726) : l'encre est au centre de la pastille de 16 px, et une autre police n'y change rien. */
export const PastilleCentree: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <ChoicePrompt {...args} />
      <ChoicePrompt {...args} kind="permission" question="Autoriser la commande suivante ?" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const marks = [...canvasElement.querySelectorAll<SVGSVGElement>('section [role="img"] svg')];
    await expect(marks).toHaveLength(2);
    for (const font of ["", "Georgia, serif"]) {
      canvasElement.style.setProperty("--font-sans", font);
      for (const svg of marks) {
        const disc = (svg.parentElement as HTMLElement).getBoundingClientRect();
        const ink = (svg.querySelector("path") as SVGPathElement).getBoundingClientRect();
        await expect(disc.width).toBe(16);
        await expect(Math.abs(ink.left + ink.right - disc.left - disc.right) / 2).toBeLessThan(0.1);
        await expect(Math.abs(ink.top + ink.bottom - disc.top - disc.bottom) / 2).toBeLessThan(0.1);
      }
    }
    canvasElement.style.removeProperty("--font-sans");
  },
};

/** Un ou deux choix courts, sans détail : la question et ses boutons sur une ligne (D-745) ; 1 et 2 répondent. */
export const SurUneLigne: Story = {
  args: {
    question: "Refuser une date de fin passée ?",
    options: [
      { id: "yes", label: "Refuser", isPrimary: true },
      { id: "no", label: "Accepter" },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const line = c.getByRole("region", { name: "Refuser une date de fin passée ?" });
    await expect(line).toHaveAttribute("data-choice-line");
    await expect(line.getBoundingClientRect().height).toBeLessThan(56);
    await expect(c.queryByRole("listbox")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Accepter" }));
    await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "no" });
    await userEvent.keyboard("1");
    await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "yes" });
    // « Autre réponse… » ouvre le champ.
    await userEvent.click(c.getByRole("button", { name: "Autre réponse…" }));
    await expect(c.getByRole("textbox", { name: "Votre réponse" })).toHaveFocus();
  },
};
