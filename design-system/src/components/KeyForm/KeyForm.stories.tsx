import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { KeyForm } from "./KeyForm";

const meta: Meta<typeof KeyForm> = { title: "Composants/KeyForm", component: KeyForm, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof KeyForm>;

const cancel = fn();
const submit = fn(async (key: string) => {
  await new Promise((r) => setTimeout(r, 60));
  if (key === "fausse") throw new Error("Le service refuse cette clé.");
});

function Live() {
  const [service, setService] = useState("a");
  return (
    <KeyForm
      label="Clé du service"
      placeholder="Sa clé"
      service={{ label: "Service", value: service, options: [{ id: "a", label: "Service A" }, { id: "b", label: "Celui de l'entreprise" }], onChange: setService }}
      submitLabel="Essayer et garder"
      onSubmit={submit}
      cancelLabel="Plus tard"
      onCancel={cancel}
    />
  );
}

/** Une clé refusée reste dans le champ, avec la raison ; une clé gardée s'efface de l'écran. */
export const ParDefaut: Story = {
  render: () => <Live />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const field = c.getByLabelText("Clé du service", { selector: "input" });
    await waitFor(() => expect(field).toHaveFocus());
    submit.mockClear();
    // Vide : rien ne part.
    await userEvent.keyboard("{Enter}");
    await expect(submit).not.toHaveBeenCalled();
    await userEvent.type(field, "fausse{Enter}");
    await expect(await c.findByRole("alert")).toHaveTextContent("Le service refuse cette clé.");
    await expect(field).toHaveValue("fausse");
    await userEvent.clear(field);
    await userEvent.type(field, "bonne{Enter}");
    await waitFor(() => expect(field).toHaveValue(""));
    await expect(submit).toHaveBeenLastCalledWith("bonne");
    await expect(c.queryByRole("alert")).toBeNull();
    await userEvent.click(field);
    await userEvent.keyboard("{Escape}");
    await expect(cancel).toHaveBeenCalled();
  },
};

/** Le champ seul, sans choix de service ni annulation. */
export const Seul: Story = { args: { label: "Clé", placeholder: "Sa clé", submitLabel: "Garder", onSubmit: fn() } };
