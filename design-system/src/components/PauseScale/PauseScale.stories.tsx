import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent } from "storybook/test";
import { ArrowUp, Mic, MessageCircle } from "../../icons";
import { PauseScale, type Pause } from "./PauseScale";

const meta: Meta<typeof PauseScale> = { title: "Composants/PauseScale", component: PauseScale, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof PauseScale>;

const changed = fn();
function Live({ width }: { width?: number }) {
  const [value, setValue] = useState<Record<string, Pause>>({ dictation: 1.5, talk: 0.9 });
  const row = (id: string) => ({
    id,
    value: value[id] ?? null,
    onChange: (next: Pause) => {
      changed(id, next);
      setValue((v) => ({ ...v, [id]: next }));
    },
  });
  return (
    <div style={{ maxWidth: width ?? 832 }}>
      <PauseScale
        label="Votre phrase part après"
        manualLabel="au clic"
        endIcon={<ArrowUp />}
        rows={[
          { ...row("dictation"), label: "Dictée", icon: <Mic />, stops: [1, 1.5, 2, 3, null] },
          { ...row("talk"), label: "Conversation", icon: <MessageCircle />, stops: [0.6, 0.8, 0.9, 1.2, 1.6] },
        ]}
      />
    </div>
  );
}

/** Une même échelle pour toutes les lignes ; les flèches vont d'une valeur permise à l'autre. */
export const ParDefaut: Story = {
  render: () => <Live />,
  play: async ({ canvas, canvasElement }) => {
    const dictation = canvas.getByRole("slider", { name: "Dictée" });
    await expect(dictation).toHaveAttribute("aria-valuetext", expect.stringMatching(/^1,5\ss$/));
    dictation.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(changed).toHaveBeenLastCalledWith("dictation", 3);
    await userEvent.keyboard("{End}");
    await expect(changed).toHaveBeenLastCalledWith("dictation", null);
    await expect(dictation).toHaveAttribute("aria-valuetext", "au clic");
    // Rien ne part tout seul : l'icône d'envoi s'efface.
    await expect(canvasElement.querySelector('[data-pause="dictation"] [data-sends="false"]')).not.toBeNull();
    // Une valeur entre deux crans va au plus proche.
    fireEvent.change(canvas.getByRole("slider", { name: "Conversation" }), { target: { value: "1.45" } });
    await expect(changed).toHaveBeenLastCalledWith("talk", 1.6);
    // Le même temps est à la même place d'une ligne à l'autre.
    const lefts = [...canvasElement.querySelectorAll("input")].map((i) => Math.round(i.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
  },
};

/** En étroit : l'onde et l'icône d'envoi disparaissent, l'échelle reste. */
export const Etroit: Story = {
  render: () => <Live width={380} />,
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>("[role=group]")!;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
};
