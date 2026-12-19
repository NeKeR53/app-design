import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { FloatingPill } from "../../components/FloatingPill/FloatingPill";
import { Mark } from "../../components/Mark/Mark";
import { Stack } from "../../components/Stack/Stack";
import { Text } from "../../components/Text/Text";
import { PreviewOverlay } from "./PreviewOverlay";

/**
 * Dans l'app, la fenêtre est transparente et le système floute ce qui est derrière. Ici, un fond de bureau factice
 * passe sous le calque, flouté par la story seulement (le gabarit n'en pose aucun).
 */
const meta: Meta<typeof PreviewOverlay> = {
  title: "Templates/PreviewOverlay",
  component: PreviewOverlay,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="relative h-[640px] overflow-hidden bg-[linear-gradient(135deg,#5b7fa6,#8fa9c4_45%,#c9b79c)]">
        <div className="absolute inset-0 backdrop-blur-md" />
        <div className="absolute inset-0 [transform:translateZ(0)]">{Story()}</div>
      </div>
    ),
  ],
  args: {
    label: "Réponse à Paul",
    fields: [
      { label: "À", value: "Paul Martin" },
      { label: "Objet", value: "Re: Livraison du lot 3" },
    ],
    sources: { label: "Repris de la mémoire", items: ["compte rendu du 17 déc.", "ticket PRJ-412"] },
    onDismiss: fn(),
  },
  render: (args) => (
    <PreviewOverlay
      {...args}
      pill={
        <FloatingPill
          name="Alfred"
          state={{
            kind: "ask",
            message: "Je l'envoie ?",
            actions: [
              { id: "send", label: "Envoyer", isPrimary: true },
              { id: "edit", label: "Modifier" },
              { id: "cancel", label: "Annuler" },
            ],
            hint: "ou dites « envoie »",
          }}
        />
      }
    >
      <Stack gap={12}>
        <Text>Bonjour Paul,</Text>
        <Text>
          La livraison du lot 3 glisse à <Mark source="compte rendu du 17 déc.">mardi 23</Mark>. Les tests de recette ont révélé{" "}
          <Mark source="ticket PRJ-412">un défaut sur l'export</Mark>, corrigé hier.
        </Text>
        <Text>Je te confirme l'heure mardi matin.</Text>
        <Text>Alexandre</Text>
      </Stack>
    </PreviewOverlay>
  ),
};
export default meta;
type Story = StoryObj<typeof PreviewOverlay>;

/** Courriel préparé : champs, corps avec passages repris, sources en pied ; la pastille d'action en bas. */
export const Courriel: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const sheet = c.getByRole("article", { name: "Réponse à Paul" });
    await expect(sheet).toHaveAccessibleDescription("Repris de la mémoire : compte rendu du 17 déc. · ticket PRJ-412");
    await expect(within(sheet).getByText("Objet")).toBeInTheDocument();
    await expect(sheet.querySelectorAll("mark")).toHaveLength(2);
    // Le fond du calque reste transparent : le flou vient de la fenêtre.
    const overlay = sheet.closest(".fixed") as HTMLElement;
    await expect(getComputedStyle(overlay).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    // La pastille est sous la feuille, centrée.
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill.getBoundingClientRect().top).toBeGreaterThan(sheet.getBoundingClientRect().bottom);
    await userEvent.click(c.getByRole("button", { name: "Modifier" }));
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

/** Sans champs ni sources : la feuille montre le corps seul. */
export const TexteSeul: Story = {
  args: { label: "Résumé", fields: [], sources: { items: [] } },
  play: async ({ canvasElement }) => {
    const sheet = within(canvasElement).getByRole("article", { name: "Résumé" });
    await expect(sheet.querySelector("dl")).toBeNull();
    await expect(sheet).not.toHaveAttribute("aria-describedby");
  },
};

/** Contenu long : la feuille tient dans l'écran, son corps défile ; la pastille reste visible. */
export const ContenuLong: Story = {
  args: { label: "Compte rendu" },
  render: (args) => (
    <PreviewOverlay {...args} pill={<FloatingPill name="Alfred" state={{ kind: "ask", message: "Je l'envoie ?", actions: [{ id: "send", label: "Envoyer", isPrimary: true }] }} />}>
      <Stack gap={12}>
        {Array.from({ length: 30 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: paragraphes factices.
          <Text key={i}>Paragraphe {i + 1} du compte rendu, assez long pour remplir la feuille et la faire défiler.</Text>
        ))}
      </Stack>
    </PreviewOverlay>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    const frame = canvasElement.querySelector(".fixed") as HTMLElement;
    await expect(pill.getBoundingClientRect().bottom).toBeLessThanOrEqual(frame.getBoundingClientRect().bottom);
  },
};
