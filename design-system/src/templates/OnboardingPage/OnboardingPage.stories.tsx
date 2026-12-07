import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Button } from "../../components/Button/Button";
import { OnboardingPage } from "./OnboardingPage";

const meta: Meta<typeof OnboardingPage> = { title: "Gabarits/OnboardingPage", component: OnboardingPage, parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj<typeof OnboardingPage>;

/** Panneau centré ; principal à droite du pied (D-581). */
export const ParDefaut: Story = {
  args: {
    title: "Bonjour",
    intro: "Je suis Alfred. Je prépare votre espace de travail.",
    onClose: fn(),
    secondaryActions: <Button variant="subtle">Retour</Button>,
    primaryAction: <Button variant="primary">Continuer</Button>,
  },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement);
    const region = page.getByRole("region", { name: "Bonjour" });
    await expect(region.getBoundingClientRect().width).toBeLessThanOrEqual(600);
    await expect(page.getByRole("button", { name: "Fermer" })).toBeInTheDocument();
  },
};
