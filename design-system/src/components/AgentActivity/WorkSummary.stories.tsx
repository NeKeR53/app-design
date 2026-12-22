import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { WorkSummary } from "./WorkSummary";
import { ActivityGroup, type ActivityItem } from "./AgentActivity";

const meta: Meta<typeof WorkSummary> = {
  title: "Composants/AgentActivity/WorkSummary",
  component: WorkSummary,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-[760px] bg-surface p-4">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof WorkSummary>;

const ITEMS: ActivityItem[] = [
  { id: "1", kind: "read", verb: "Lit", object: "dates.ts" },
  { id: "2", kind: "read", verb: "Lit", object: "form.ts" },
  { id: "3", kind: "edit", verb: "Modifie", object: "dates.ts" },
  { id: "4", kind: "command", verb: "Lance", object: "npm test" },
];

/** Tour fini : une ligne, une icône et un nombre par sorte, la durée ; elle s'ouvre sur tout le travail. */
export const Replie: Story = {
  render: () => (
    <WorkSummary durationMs={42000} items={ITEMS}>
      <p className="my-1 text-md">Je lis d'abord les deux fichiers.</p>
      <ActivityGroup items={ITEMS} />
    </WorkSummary>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const head = c.getByRole("button", { name: "A travaillé pendant 42 s · 4 outils appelés" });
    await expect(head).toHaveAttribute("aria-expanded", "false");
    await expect(head.getBoundingClientRect().height).toBe(28);
    await expect([...head.querySelectorAll("[data-work-kind]")].map((k) => k.textContent)).toEqual(["2", "", ""]);
    await expect(c.queryByText(/Je lis/)).toBeNull();
    await userEvent.click(head);
    await expect(c.getByText(/Je lis/)).toBeVisible();
  },
};

/** Sans contenu : la ligne ne s'ouvre pas. */
export const SansContenu: Story = {
  args: { durationMs: 3200, items: [] },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("group", { name: "A travaillé pendant 3 s · 0 outils appelés" })).toHaveTextContent("3 s");
    await expect(c.queryByRole("button")).toBeNull();
  },
};
