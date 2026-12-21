import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Copy } from "../../../.storybook/story-icons";
import { ProfilePanel } from "./ProfilePanel";

const onCard = fn();
const onSee = fn();

const meta: Meta<typeof ProfilePanel> = {
  title: "Patterns/ProfilePanel",
  component: ProfilePanel,
  parameters: { layout: "padded" },
  decorators: [(S) => <div className="w-[272px] border border-solid border-line">{S()}</div>],
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.includes("profile:open")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj<typeof ProfilePanel>;

const Demo = () => (
  <ProfilePanel
    name="Camille"
    icon={<Copy />}
    status="Au travail"
    caption="Assistant"
    description="Trie les demandes et prépare les réponses."
    gauge={{ label: "Session", value: 30, valueText: "12 tours, pleine à 30 %" }}
    action={{ label: "Fiche", onPress: onCard }}
  >
    <ProfilePanel.Section title="Travaux en cours">
      <ProfilePanel.Items
        items={[
          { id: "q", title: "Une question attend", meta: "Dans le fil", isPending: true, action: { label: "Voir", onPress: onSee } },
          { id: "p", title: "Classer par urgence", meta: "Étape 2 sur 3", progress: 33, details: "Les trois étapes" },
        ]}
      />
    </ProfilePanel.Section>
    <ProfilePanel.Section title="Automatisations">
      <ProfilePanel.Schedule
        items={[
          { id: "m", time: "8:00", title: "Relevé du matin", meta: "demain", error: "Le service n'a pas répondu.", details: "Chaque jour à 8 h" },
          { id: "e", title: "À l'arrivée d'un courriel", meta: "Pas encore lancé" },
        ]}
      />
    </ProfilePanel.Section>
    <ProfilePanel.More
      label="Plus sur Camille"
      items={[
        { id: "notes", label: "Carnet", meta: "14 notes", content: "Dernière note" },
        { id: "week", label: "Sept derniers jours", meta: "Non lu", isError: true, content: <ProfilePanel.Stats items={[{ id: "t", value: "46", label: "Tours" }]} /> },
      ]}
    />
  </ProfilePanel>
);

/** Condensé : identité et mission, travaux, rendez-vous, puis le reste en lignes. */
export const ParDefaut: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const hero = c.getByRole("region", { name: "Camille" });
    await expect(within(hero).getByRole("meter", { name: "Session" })).toHaveAttribute("aria-valuetext", "12 tours, pleine à 30 %");
    await userEvent.click(within(hero).getByRole("button", { name: "Fiche" }));
    await expect(onCard).toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Voir : Une question attend" }));
    await expect(onSee).toHaveBeenCalled();
    const panel = canvasElement.querySelector(".socle-profile")!;
    await expect(panel.scrollWidth).toBe(panel.clientWidth);
  },
};

/** Lignes à détails : dépliées sur place ; l'échec se lit sans déplier. */
export const LigneDepliable: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button", { name: /Relevé du matin/ });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await expect(c.getByText("Le service n'a pas répondu.")).toBeVisible();
    await userEvent.click(row);
    await expect(c.getByText("Chaque jour à 8 h")).toBeVisible();
  },
};

/** Le reste : fermé, le contenu n'est pas monté ; le dépli est mémorisé. */
export const Reste: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByText("Dernière note")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: /Carnet/ }));
    await expect(c.getByRole("region", { name: "Carnet" })).toHaveTextContent("Dernière note");
    await expect(Object.keys(localStorage).some((k) => k.includes("profile:open"))).toBe(true);
  },
};
