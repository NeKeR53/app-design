/*
 * Écouter une voix avant de la choisir : un bouton, la phrase dite, son onde. Spec : VoicePreview.spec.md. Décision : D-836.
 * L'app joue le son ; le composant montre où il en est.
 */
import { memo, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Play, Square } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { SoundWave } from "../SoundWave/SoundWave";
import { Spinner } from "../Spinner/Spinner";

export interface VoicePreviewProps {
  /** La phrase dite. */
  text: string;
  /** Nom de la voix : il choisit la forme de l'onde. */
  voice?: string;
  isPlaying: boolean;
  /** Le bouton : lancer, ou arrêter. */
  onPlayingChange: (isPlaying: boolean) => void;
  /** Durée du son : l'onde se remplit pendant ce temps. Sans elle, l'onde est pleine tant que le son passe. */
  durationMs?: number;
  /** Le son se prépare. */
  isPending?: boolean;
  /** Vrais niveaux du son, de 0 à 1. */
  levels?: readonly number[];
  isDisabled?: boolean;
}

const BARS = 110;

function VoicePreviewView({ text, voice = "", isPlaying, onPlayingChange, durationMs, isPending, levels, isDisabled }: VoicePreviewProps) {
  const m = useMessages();
  const wave = { bars: BARS, seed: voice, ...(levels ? { levels } : {}) };
  return (
    <div data-voice-preview={isPlaying ? "playing" : "idle"} className="socle-box flex w-full min-w-0 items-center gap-5 font-sans text-fg">
      <RACButton
        aria-label={`${isPlaying ? m.voiceStop : m.voicePlay} : ${text}`}
        isDisabled={Boolean(isDisabled)}
        onPress={() => {
          if (!isPending) onPlayingChange(!isPlaying);
        }}
        className={cx(
          buttonReset,
          "grid size-14 shrink-0 cursor-default place-items-center rounded-lg bg-accent text-accent-fg [--spinner-fg:var(--accent-fg)] transition-colors duration-[var(--dur-fast)] ease-standard",
          "data-hovered:bg-[color-mix(in_srgb,var(--accent)_86%,var(--fg))] data-disabled:opacity-40",
          focusRing,
        )}
      >
        {isPending ? <Spinner size="md" /> : isPlaying ? <Square size={22} /> : <Play size={22} />}
      </RACButton>
      <div className="min-w-0 flex-1">
        <p className="m-0 text-lg font-medium [overflow-wrap:anywhere]">{text}</p>
        <div className="relative">
          <SoundWave {...wave} tone="muted" />
          {isPlaying && (
            <div data-voice-progress className={cx("absolute inset-0", durationMs !== undefined && "socle-voice-progress")} {...(durationMs ? { style: { "--voice-duration": `${durationMs}ms` } as CSSProperties } : {})}>
              <SoundWave {...wave} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const VoicePreview: MemoExoticComponent<(props: VoicePreviewProps) => ReactNode> = memo(VoicePreviewView);
VoicePreview.displayName = "VoicePreview";
