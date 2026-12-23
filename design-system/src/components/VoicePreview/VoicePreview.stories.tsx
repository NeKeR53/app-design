import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { VoicePreview } from "./VoicePreview";

const meta: Meta<typeof VoicePreview> = { title: "Composants/VoicePreview", component: VoicePreview, parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj<typeof VoicePreview>;

const changed = fn();
function Live() {
  const [isPlaying, setPlaying] = useState(false);
  return (
    <div className="max-w-3xl">
      <VoicePreview
        text="« Bonjour. Je suis à votre service. »"
        voice="grave"
        durationMs={3000}
        isPlaying={isPlaying}
        onPlayingChange={(on) => {
          changed(on);
          setPlaying(on);
        }}
      />
    </div>
  );
}

/** Le bouton lance, puis arrête ; l'onde se remplit pendant la durée du son. */
export const ParDefaut: Story = {
  render: () => <Live />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Écouter/ }));
    await expect(changed).toHaveBeenLastCalledWith(true);
    await expect(canvasElement.querySelector("[data-voice-progress]")).not.toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /^Arrêter la lecture/ }));
    await expect(changed).toHaveBeenLastCalledWith(false);
    await expect(canvasElement.querySelector("[data-voice-progress]")).toBeNull();
  },
};

/** En lecture, en préparation, désactivé. */
export const Etats: Story = {
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      <VoicePreview text="« Le son passe. »" voice="a" isPlaying onPlayingChange={fn()} />
      <VoicePreview text="« Le son se prépare. »" voice="b" isPlaying={false} isPending onPlayingChange={fn()} />
      <VoicePreview text="« Pas de voix. »" voice="c" isPlaying={false} isDisabled onPlayingChange={fn()} />
    </div>
  ),
};
