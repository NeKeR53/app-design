/* Un son ou une vidéo de la présentation (D-876), lu par le navigateur. Un format que ce poste ne lit pas : `onFail`. */
import { type MemoExoticComponent, type MouseEvent, memo, type ReactNode, useEffect, useRef, useState } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { SoundWave } from "../../components/SoundWave/SoundWave";
import { Pause, Play } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import type { SheetMediaSource } from "./sheetFile";
import { useRoom } from "./useSheetDocument";

/** « 1:24 », « 1:02:08 ». */
function clock(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  const [h, min, sec] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, String(total % 60).padStart(2, "0")];
  return h > 0 ? `${h}:${String(min).padStart(2, "0")}:${sec}` : `${min}:${sec}`;
}

interface SheetMediaProps {
  media: SheetMediaSource;
  title: string;
  /** Ce poste ne sait pas le lire. */
  onFail: () => void;
}

function SheetMediaView({ media, title, onFail }: SheetMediaProps) {
  const m = useMessages();
  const { kind, src, isPlaying: wanted, onPlayingChange } = media;
  const player = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [isPlaying, setPlaying] = useState(false);
  const [length, setLength] = useState(0);
  const [at, setAt] = useState(0);
  // Le cadre d'une vidéo a ses proportions : ni bande noire, ni image coupée. Avant de la connaître, un cadre courant.
  const [size, setSize] = useState({ width: 960, height: 600 });
  const zone = useRef<HTMLDivElement>(null);
  const room = useRoom(zone);
  const play = (on: boolean) => {
    const element = player.current;
    if (!element) return;
    // Un navigateur peut refuser de lancer un son : le bouton reste, l'utilisateur appuie.
    if (on) void element.play().catch(() => undefined);
    else element.pause();
  };
  // Seulement quand l'app change d'avis : un clic de l'utilisateur n'est pas annulé au rendu suivant.
  useEffect(() => {
    const element = player.current;
    if (wanted === undefined || !element) return;
    if (wanted) void element.play().catch(() => undefined);
    else element.pause();
  }, [wanted]);
  const said = (on: boolean) => () => {
    setPlaying(on);
    onPlayingChange?.(on);
  };
  const events = {
    ref: player,
    src,
    preload: "metadata" as const,
    onLoadedMetadata: () => {
      const element = player.current;
      if (!element) return;
      // Une vidéo sans image : seul son son se décode ici.
      if (kind === "video" && element.videoWidth === 0) onFail();
      else setLength(element.duration);
      if (element.videoWidth > 0) setSize({ width: element.videoWidth, height: element.videoHeight });
    },
    onDurationChange: () => setLength(player.current?.duration ?? 0),
    onTimeUpdate: () => setAt(player.current?.currentTime ?? 0),
    onPlay: said(true),
    onPause: said(false),
    onError: onFail,
  };
  const seek = (event: MouseEvent<HTMLElement>) => {
    const element = player.current;
    const box = event.currentTarget.getBoundingClientRect();
    if (element && length > 0) element.currentTime = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * length;
  };
  const progress = length > 0 && Number.isFinite(length) ? Math.min(1, at / length) : 0;
  const bar = (children: ReactNode) => (
    <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={Math.round(length) || 0} aria-valuenow={Math.round(at)} aria-valuetext={`${clock(at)} / ${clock(length)}`} onClick={seek} className="socle-media-track">
      {children}
    </div>
  );
  const button = (
    <RACButton aria-label={`${isPlaying ? m.mediaPause : m.voicePlay} : ${title}`} onPress={() => play(!isPlaying)} className={cx(buttonReset, "socle-media-button", focusRing)}>
      {isPlaying ? <Pause size={22} /> : <Play size={22} />}
    </RACButton>
  );
  if (kind === "audio")
    return (
      <figure aria-label={title} data-place="front" className="socle-sheet socle-media-sound socle-box m-0 border border-solid border-line bg-surface-raised text-fg">
        <audio {...events} />
        {button}
        {bar(
          <>
            <SoundWave seed={title} bars={72} size="md" tone="muted" />
            <span className="socle-media-heard" style={{ clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` }}>
              <SoundWave seed={title} bars={72} size="md" />
            </span>
          </>,
        )}
        <span className="socle-media-time">{clock(isPlaying || at > 0 ? at : length)}</span>
      </figure>
    );
  const scale = room ? Math.min(1, room.width / size.width, room.height / size.height) : 0;
  return (
    <div ref={zone} className="socle-present-room">
      <figure
        aria-label={title}
        data-place="front"
        data-playing={isPlaying || undefined}
        className="socle-media-video m-0"
        style={{ width: Math.round(size.width * scale), height: Math.round(size.height * scale) }}
      >
        <video {...events} playsInline onClick={() => play(!isPlaying)} />
        {button}
        <figcaption className="socle-media-bar">
          <span>{clock(at)}</span>
          {bar(<i style={{ transform: `scaleX(${progress})` }} />)}
          <span>{clock(length)}</span>
        </figcaption>
      </figure>
    </div>
  );
}

/** Un son ou une vidéo, avec sa position. */
export const SheetMedia: MemoExoticComponent<(props: SheetMediaProps) => ReactNode> = memo(SheetMediaView);
SheetMedia.displayName = "SheetMedia";
