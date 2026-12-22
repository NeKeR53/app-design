import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { BookOpen, CircleCheck, FileImage, FileText } from "../../icons";
import { StartPrompt } from "./StartPrompt";

const meta: Meta<typeof StartPrompt> = {
  title: "Composants/StartPrompt",
  component: StartPrompt,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof StartPrompt>;

const SUGGESTIONS = [
  { id: "factures", label: "Suivre mes factures", icon: <FileText /> },
  { id: "photos", label: "Trier mes photos", icon: <FileImage /> },
  { id: "courses", label: "Préparer les courses", icon: <CircleCheck /> },
  { id: "presse", label: "Lire la presse", icon: <BookOpen /> },
];
const onSelect = fn();

/** Une question, quatre réponses ; un clic ou Entrée la donne. */
export const ParDefaut: Story = {
  render: () => (
    <div className="h-[360px]">
      <StartPrompt title="Que doit-il faire ?" suggestions={SUGGESTIONS} onSelect={onSelect} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    onSelect.mockClear();
    const c = within(canvasElement);
    await expect(c.getByRole("region", { name: "Que doit-il faire ?" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Trier mes photos" }));
    await expect(onSelect).toHaveBeenLastCalledWith(SUGGESTIONS[1]);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(onSelect).toHaveBeenLastCalledWith(SUGGESTIONS[2]);
  },
};

/** Pendant l'envoi, rien ne part. */
export const Desactive: Story = {
  render: () => <StartPrompt title="Que doit-il faire ?" suggestions={SUGGESTIONS} onSelect={onSelect} isDisabled />,
  play: async ({ canvasElement }) => {
    for (const b of within(canvasElement).getAllByRole("button")) await expect(b).toBeDisabled();
  },
};
