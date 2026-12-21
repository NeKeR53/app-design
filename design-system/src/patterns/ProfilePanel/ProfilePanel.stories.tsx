import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Copy } from "../../../.storybook/story-icons";
import { ProfilePanel } from "./ProfilePanel";

const onCard = fn();
const onRenew = fn();
const onSee = fn();

const meta: Meta<typeof ProfilePanel> = {
  title: "Patterns/ProfilePanel",
  component: ProfilePanel,
  parameters: { layout: "padded" },
  decorators: [(S) => <div className="w-[272px] border border-solid border-line">{S()}</div>],
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.includes("profile:view")) localStorage.removeItem(k);
  },
};
export default meta;
type Story = StoryObj<typeof ProfilePanel>;

const Demo = ({ pending }: { pending?: boolean }) => (
  <ProfilePanel
    name="Camille"
    icon={<Copy />}
    caption="Assistant · modèle rapide"
    description="Trie les demandes et prépare les réponses."
    action={{ label: "Fiche", onPress: onCard }}
    gauge={{
      label: "Session",
      value: 30,
      valueText: "12 tours sur 40",
      action: { label: "Recommencer", onPress: onRenew, ...(pending ? { disabledReason: "Déjà demandé" } : {}) },
    }}
    views={[
      {
        id: "now",
        label: "En cours",
        content: (
          <>
            <ProfilePanel.Section title="Maintenant">
              <ProfilePanel.Items
                items={[
                  { id: "q", icon: <Copy />, title: "Une question attend", meta: "Dans le fil", isHighlighted: true, action: { label: "Voir", onPress: onSee } },
                  { id: "a", icon: <Copy />, title: "Relevé du matin", meta: "Échec · 8 h 00", error: "Le service n'a pas répondu.", details: "Tous les jours à 8 h" },
                ]}
              />
            </ProfilePanel.Section>
            <ProfilePanel.Section title="Sept derniers jours" meta="1 erreur">
              <ProfilePanel.Stats
                items={[
                  { id: "t", value: "46", label: "Tours" },
                  { id: "w", value: "2 h 10", label: "Travail" },
                ]}
              />
            </ProfilePanel.Section>
          </>
        ),
      },
      {
        id: "profile",
        label: "Profil",
        content: (
          <ProfilePanel.Section title="Accès">
            <ProfilePanel.Chips label="Outils" items={["Courrier", "Agenda", "Documents"]} />
          </ProfilePanel.Section>
        ),
      },
    ]}
  />
);

/** En-tête plein de l'accent, vues, sections. La vue choisie est gardée ; seule la vue affichée est montée. */
export const ParDefaut: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const hero = c.getByRole("region", { name: "Camille" });
    const probe = document.createElement("i");
    probe.style.color = "var(--accent)";
    canvasElement.append(probe);
    await expect(getComputedStyle(hero).backgroundColor).toBe(getComputedStyle(probe).color);
    probe.remove();
    await userEvent.click(within(hero).getByRole("button", { name: "Fiche" }));
    await expect(onCard).toHaveBeenCalled();
    await userEvent.click(within(hero).getByRole("button", { name: "Recommencer" }));
    await expect(onRenew).toHaveBeenCalled();
    await expect(within(hero).getByRole("meter", { name: "Session" })).toHaveAttribute("aria-valuetext", "12 tours sur 40");
    await userEvent.click(c.getByRole("button", { name: "Voir : Une question attend" }));
    await expect(onSee).toHaveBeenCalled();
    await userEvent.click(c.getByRole("tab", { name: "Profil" }));
    await expect(c.getByRole("tabpanel", { name: "Profil" })).toBeVisible();
    await expect(c.getByRole("list", { name: "Outils" })).toBeVisible();
    await expect(c.queryByText("Maintenant")).toBeNull();
    await userEvent.click(c.getByRole("tab", { name: "En cours" }));
  },
};

/** Une ligne à détails se déplie sur place ; l'échec reste lisible repliée. */
export const LigneDepliable: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole("button", { name: /Relevé du matin/ });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await expect(c.getByText("Le service n'a pas répondu.")).toBeVisible();
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(c.getByText("Tous les jours à 8 h")).toBeVisible();
  },
};

/** Action de la jauge inactive : elle garde le focus et dit sa raison. */
export const ActionInactive: Story = {
  render: () => <Demo pending />,
  play: async ({ canvasElement }) => {
    onRenew.mockClear();
    const button = within(canvasElement).getByRole("button", { name: "Recommencer" });
    await expect(button).toHaveAccessibleDescription("Déjà demandé");
    await userEvent.click(button);
    await expect(onRenew).not.toHaveBeenCalled();
  },
};
