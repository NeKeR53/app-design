import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Book, Folder, Mail, Package } from "../../../.storybook/story-icons";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import type { Hue } from "../../lib/hue";
import { SocleProvider } from "../../provider/SocleProvider";
import { ProfilePanel, type ProfileHour } from "./ProfilePanel";

const meta: Meta<typeof ProfilePanel> = {
  title: "Patterns/ProfilePanel",
  component: ProfilePanel,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof ProfilePanel>;

const onOpen = fn();
const onReset = fn();
const HOURS: ProfileHour[] = [
  { id: "evening", title: "Préparer demain", time: "18:00", onOpen },
  { id: "morning", title: "Relever les mails", time: "08:00", onOpen },
  { id: "arrival", title: "Ranger les pièces jointes", meta: "à l'arrivée" },
];

function Demo({ width = 400 }: { width?: number }) {
  const [mission, setMission] = useState("Lit, trie et prépare les réponses à vos mails.");
  const [color, setColor] = useState("#2a78d6");
  const [hours, setHours] = useState(HOURS);
  const [skills, setSkills] = useState(["Contacts", "Agenda"]);
  const [access, setAccess] = useState("Ne demande jamais");
  const [rules, setRules] = useState(["N'envoie rien sans demander.", "Signe avec le prénom."]);
  return (
    <div style={{ width }} className="border border-solid border-line bg-surface">
      <ProfilePanel
        name="Mails"
        icon={<Mail />}
        status="Au travail"
        description={mission}
        onDescriptionChange={setMission}
        color={color}
        onColorChange={setColor}
        gauge={{ label: "Session", value: 12, valueText: "12 tours, pleine à 12 %", action: { label: "Repartir à neuf", onPress: onReset } }}
      >
        <ProfilePanel.Hours
          label="Automatisations"
          items={hours}
          onTimeChange={(id, time) => setHours((list) => list.map((hour) => (hour.id === id ? { ...hour, time } : hour)))}
        />
        <ProfilePanel.Tags
          label="Modules et skills"
          items={skills.map((label) => ({
            id: label,
            label,
            icon: <Package />,
            menu: <DropdownMenu.Item label="Retirer" onAction={() => setSkills((list) => list.filter((each) => each !== label))} />,
          }))}
          addLabel="Ajouter un module"
          addMenu={<DropdownMenu.Item label="Devis" onAction={() => setSkills((list) => [...list, "Devis"])} />}
        />
        <ProfilePanel.Tags
          label="Dossiers, accès et modèle"
          items={[
            { id: "folder", label: "Son dossier", icon: <Folder /> },
            {
              id: "access",
              label: access,
              icon: <Book />,
              menu: ["Ne demande jamais", "Demande pour envoyer"].map((label) => (
                <DropdownMenu.Item key={label} label={label} onAction={() => setAccess(label)} />
              )),
            },
          ]}
        />
        <ProfilePanel.Rules label="Règles" rules={rules} onChange={setRules} />
      </ProfilePanel>
    </div>
  );
}

/** La fiche entière, réglable sur place. */
export const ParDefaut: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("region", { name: "Mails" })).toBeVisible();
    await expect(c.getByRole("meter", { name: "Session" })).toHaveAttribute("aria-valuetext", "12 tours, pleine à 12 %");
    await userEvent.click(c.getByRole("button", { name: "Repartir à neuf" }));
    await expect(onReset).toHaveBeenCalledOnce();
  },
};

/** Au plus étroit, rien ne déborde. */
export const Etroit: Story = {
  render: () => <Demo width={280} />,
  play: async ({ canvasElement }) => {
    const panel = within(canvasElement).getByRole("region", { name: "Mails" });
    await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth);
  },
};

/** La mission se modifie sur place ; la couleur change le trait de l'icône, sans fond (D-880). */
export const MissionEtCouleur: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Lit, trie et prépare les réponses à vos mails."));
    const field = await c.findByRole("textbox", { name: "Mission" });
    await userEvent.clear(field);
    await userEvent.type(field, "Trie les mails.");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await waitFor(() => expect(c.getByText("Trie les mails.")).toBeVisible());
    const swatches = within(c.getByRole("group", { name: "Couleur" })).getAllByRole("option");
    await userEvent.click(swatches[2]!);
    const face = canvasElement.querySelector(".socle-agent-face")!;
    await waitFor(() => expect(getComputedStyle(face).color).toBe("rgb(27, 175, 122)"));
    await expect(getComputedStyle(face).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  },
};

function HueDemo() {
  const [hue, setHue] = useState<Hue>("blue");
  return (
    <SocleProvider color="tinted" storageKey="storybook:fiche-teinte">
      <ProfilePanel name="Mails" icon={<Mail />} hue={hue} onHueChange={setHue} />
    </SocleProvider>
  );
}

/** Une teinte d'identité, la même que dans la bande, à la place d'une couleur libre. */
export const Teinte: Story = {
  render: () => <HueDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const face = canvasElement.querySelector(".socle-agent-face")!;
    const before = getComputedStyle(face).color;
    await userEvent.click(within(c.getByRole("radiogroup", { name: "Couleur" })).getByRole("radio", { name: "Vert" }));
    await waitFor(() => expect(face).toHaveAttribute("data-hue", "green"));
    await expect(getComputedStyle(face).color).not.toBe(before);
    await expect(getComputedStyle(face).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  },
};

/** Les heures se règlent sur l'échelle : au clavier, ou en glissant le repère. */
export const Heures: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const list = () => within(c.getByRole("group", { name: "Automatisations" })).getAllByRole("listitem").map((row) => row.textContent);
    // Rangées par heure ; sans heure, à la fin et sans repère.
    await expect(list()).toEqual(["8:00Relever les mails", "18:00Préparer demain", "Ranger les pièces jointesà l'arrivée"]);
    await expect(c.getAllByRole("slider")).toHaveLength(2);
    const morning = c.getByRole("slider", { name: "Heure de Relever les mails" });
    await expect(morning).toHaveAttribute("aria-valuetext", "8:00");
    morning.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(list()[0]).toBe("8:15Relever les mails");
    await userEvent.keyboard("{PageUp}");
    await expect(list()[0]).toBe("9:15Relever les mails");

    const scale = morning.parentElement!.getBoundingClientRect();
    const point = (hour: number) => ({ clientX: scale.left + (scale.width * hour) / 24, clientY: scale.top + 3, pointerId: 1, button: 0, buttons: 1, bubbles: true });
    morning.dispatchEvent(new PointerEvent("pointerdown", point(9.25)));
    window.dispatchEvent(new PointerEvent("pointermove", point(20.02)));
    // Pendant le geste, l'heure suit et les lignes gardent leur place.
    await waitFor(() => expect(list()[0]).toBe("20:00Relever les mails"));
    window.dispatchEvent(new PointerEvent("pointerup", point(20.02)));
    await waitFor(() => expect(list()).toEqual(["18:00Préparer demain", "20:00Relever les mails", "Ranger les pièces jointesà l'arrivée"]));
    await userEvent.click(c.getByRole("button", { name: "Préparer demain" }));
    await expect(onOpen).toHaveBeenCalled();
  },
};

/** Une étiquette ouvre son menu ; « + » en ajoute une. */
export const Etiquettes: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const page = within(document.body);
    const skills = () => within(c.getByRole("list", { name: "Modules et skills" })).getAllByRole("listitem").map((tag) => tag.textContent);
    await userEvent.click(c.getByRole("button", { name: "Contacts" }));
    await userEvent.click(await page.findByRole("menuitem", { name: "Retirer" }));
    await waitFor(() => expect(skills()).toEqual(["Agenda", ""]));
    await userEvent.click(c.getByRole("button", { name: "Ajouter un module" }));
    await userEvent.click(await page.findByRole("menuitem", { name: "Devis" }));
    await waitFor(() => expect(skills()).toEqual(["Agenda", "Devis", ""]));
    await expect(c.queryByRole("button", { name: "Son dossier" })).not.toBeInTheDocument();
  },
};

/** Une règle se modifie sur place ; vidée, elle disparaît ; « + » en ajoute une. */
export const Regles: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rules = () => within(c.getByRole("list", { name: "Règles" })).getAllByRole("listitem").map((rule) => rule.querySelector("span > span")?.textContent);
    await userEvent.click(c.getByText("Signe avec le prénom."));
    await userEvent.clear(await c.findByRole("textbox", { name: "Règle 2" }));
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await waitFor(() => expect(rules()).toEqual(["N'envoie rien sans demander."]));
    await userEvent.click(c.getByRole("button", { name: "Ajouter une règle" }));
    await userEvent.type(await c.findByRole("textbox", { name: "Règle 2" }), "Réponds dans la journée.");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await waitFor(() => expect(rules()).toEqual(["N'envoie rien sans demander.", "Réponds dans la journée."]));
    // Abandonnée, la règle ajoutée ne laisse pas de ligne.
    await userEvent.click(c.getByRole("button", { name: "Ajouter une règle" }));
    await c.findByRole("textbox", { name: "Règle 3" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(rules()).toHaveLength(2));
  },
};

/** En lecture seule : aucun réglage, un contenu propre à l'app sous un titre discret. */
export const LectureSeule: Story = {
  render: () => (
    <div className="w-[400px] border border-solid border-line bg-surface">
      <ProfilePanel name="Camille" icon={<Mail />} status="Au repos" description="Prépare les devis.">
        <ProfilePanel.Hours label="Automatisations" items={[{ id: "a", title: "Relever les prix", time: "09:00", error: "Le site n'a pas répondu" }]} />
        <ProfilePanel.Rules label="Règles" rules={["Arrondit à l'euro."]} />
        <ProfilePanel.Section title="Carnet">Quatorze notes, la dernière hier.</ProfilePanel.Section>
      </ProfilePanel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button")).not.toBeInTheDocument();
    await expect(c.queryByRole("slider")).not.toBeInTheDocument();
    await expect(c.getByText("Le site n'a pas répondu")).toBeVisible();
    await expect(c.getByRole("region", { name: "Carnet" })).toBeVisible();
  },
};
