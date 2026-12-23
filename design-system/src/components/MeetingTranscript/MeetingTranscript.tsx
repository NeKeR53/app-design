/*
 * Une réunion à lire, pendant qu'elle se dit puis après : ses phrases, ses voix, qui a parlé quand, son compte rendu.
 * Spec : MeetingTranscript.spec.md. Décisions : D-859, D-860. Suivi et montage : follow.ts. Données : meeting.ts.
 */
import { type MemoExoticComponent, memo, type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, FileText, Maximize, MicOff, MonitorSpeaker, Pencil, Square } from "../../icons";
import { cx, nativeInsetFocusRing } from "../../lib/cx";
import { hueStyle } from "../../lib/hue";
import { clockText, type SoundMeter, useMeterClock } from "../../lib/soundMeter";
import { useMessages } from "../../provider/SocleProvider";
import { Alert } from "../Alert/Alert";
import { Avatar } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { IconButton } from "../IconButton/IconButton";
import { Popover } from "../Popover/Popover";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import { SoundWave } from "../SoundWave/SoundWave";
import { TextInput } from "../TextInput/TextInput";
import { VoicePreview } from "../VoicePreview/VoicePreview";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import { FollowEngine } from "./follow";
import { type MeetingPassage, type MeetingPhase, type MeetingSample, type MeetingSpeaker, type MeetingSummary, turnsOf, type Voices, voiceKey, voiceNumber } from "./meeting";

export type { MeetingAction, MeetingPassage, MeetingPhase, MeetingSample, MeetingSpeaker, MeetingSummary } from "./meeting";

export interface MeetingTranscriptProps {
  title: string;
  phase: MeetingPhase;
  /** Les phrases, dans l'ordre où elles commencent. Une phrase qui ne change pas garde le même objet. */
  passages: readonly MeetingPassage[];
  speakers: readonly MeetingSpeaker[];
  /** `card` : dans une conversation ou une page. `sheet` : en grand, dans une feuille de `PreviewOverlay` ; à lire seulement. */
  variant?: "card" | "sheet";
  /** Le son en direct : l'onde et la durée se lisent là, sans nouveau rendu. Garder le même objet. */
  meter?: SoundMeter;
  /** Durée, une fois finie. Défaut : la fin de la dernière phrase. */
  durationMs?: number;
  /** Le micro ne donne plus de son : deux pistes, la vôtre et celle des autres. */
  mic?: "muted";
  micText?: string;
  otherText?: string;
  /** Une panne : « La transcription est en panne. Le son s'enregistre toujours. » */
  alert?: string;
  onStop?: () => void;
  onExpand?: () => void;
  /** Bouton « Compte rendu », une fois la réunion lue et tant que `summary` manque. */
  onSummary?: () => void;
  summary?: MeetingSummary | "writing";
  /** Vue pilotée par l'app. Défaut : le compte rendu dès qu'il existe ; dans une feuille, la transcription. */
  view?: MeetingView;
  onViewChange?: (view: MeetingView) => void;
  /** Nommer une voix, sur place. `keepVoice` : la case « Garder sa voix », décochée au départ. */
  onName?: (speakerId: string, name: string, keepVoice: boolean) => void;
  /** Noms déjà connus, proposés d'un clic. */
  knownNames?: readonly string[];
  sample?: MeetingSample;
  /** Écouter un extrait d'une voix. `passageId` : la phrase d'où la fiche s'est ouverte. Sans elle, la fiche n'a pas de lecture. */
  onSample?: (speakerId: string, play: boolean, passageId: string) => void;
}

export type MeetingView = "summary" | "transcript";

export interface MeetingTimeProps {
  meter: SoundMeter;
  /** « En direct » : devant la durée. */
  label?: string;
}

function MeetingTimeView({ meter, label }: MeetingTimeProps) {
  const clock = useMeterClock(meter);
  return <span className="tabular-nums">{label ? `${label} · ${clock}` : clock}</span>;
}

/** Durée d'un son en direct, à la seconde, sans rendu de la page : « En direct · 12:23 ». */
export const MeetingTime: MemoExoticComponent<(props: MeetingTimeProps) => ReactNode> = memo(MeetingTimeView);

/** Qui a parlé quand : une couleur par personne, hachuré tant que la voix n'a pas de nom. */
const Ribbon = memo(function Ribbon({ passages, voices, isSearching }: { passages: readonly MeetingPassage[]; voices: Voices; isSearching: boolean }) {
  const turns = turnsOf(passages, voices);
  return (
    <div aria-hidden="true" data-searching={isSearching || undefined} className="socle-mt-ribbon">
      {turns.map(({ id, from, to, hue }) => (
        <i key={id} data-unknown={hue ? undefined : ""} style={{ ...hueStyle(hue ?? undefined).style, left: `${(from * 100).toFixed(3)}%`, width: `max(2px, calc(${((to - from) * 100).toFixed(3)}% - 1px))` }} />
      ))}
    </div>
  );
});

interface RowProps {
  passage: MeetingPassage;
  /** Nom de la voix ; absent tant qu'elle n'est pas reconnue. */
  name: string | undefined;
  isNamed: boolean;
  /** Même voix que la phrase d'avant : ni visage, ni nom, ni heure. */
  isNext: boolean;
  /** L'utilisateur lit plus haut : l'en-tête d'une phrase déjà là ne disparaît pas sous ses yeux. */
  isAway: boolean;
  isLarge: boolean;
  position: number;
  onAsk: ((passage: MeetingPassage, button: HTMLButtonElement | null) => void) | undefined;
}

const Row = memo(function Row({ passage, name, isNamed, isNext, isAway, isLarge, position, onAsk }: RowProps) {
  const m = useMessages();
  const button = useRef<HTMLButtonElement>(null);
  const [follows, setFollows] = useState(isNext);
  if (follows !== isNext && !isAway) setFollows(isNext);
  // Le nom vient d'être donné : il s'éclaire une fois. Pas une voix reconnue d'office.
  const [before, setBefore] = useState({ hasVoice: name !== undefined, isNamed, isTaken: false });
  const hasVoice = name !== undefined;
  if (before.hasVoice !== hasVoice || before.isNamed !== isNamed) setBefore({ hasVoice, isNamed, isTaken: before.hasVoice && !before.isNamed && isNamed });
  return (
    <div role="listitem" aria-setsize={-1} aria-posinset={position} data-passage={passage.id} data-next={follows || undefined} className="socle-mt-row">
      {!follows && (
        <>
          <span aria-hidden="true" className="socle-mt-face">
            {name === undefined ? <span className="socle-mt-unknown" data-waiting="" /> : isNamed ? <Avatar name={name} size={isLarge ? "md" : "sm"} /> : <span className="socle-mt-unknown">{voiceNumber(name)}</span>}
          </span>
          <span className="socle-mt-who">
            {name === undefined ? (
              <span className="socle-mt-blank">
                <VisuallyHidden>{m.meetingUnknownVoice}</VisuallyHidden>
              </span>
            ) : !isNamed && onAsk ? (
              <Button size="sm" variant="subtle" icon={<Pencil size={12} />} aria-label={m.meetingNameVoice(name)} buttonRef={button} onPress={() => onAsk(passage, button.current)}>
                {name}
              </Button>
            ) : (
              <span className="socle-mt-name" data-unnamed={isNamed ? undefined : ""} data-taken={before.isTaken || undefined}>
                {name}
              </span>
            )}
          </span>
          <time className="socle-mt-time">{clockText(passage.startMs)}</time>
        </>
      )}
      {passage.isMissing ? <p className="socle-mt-text socle-mt-missing">{m.meetingMissing}</p> : <p className="socle-mt-text">{passage.text}</p>}
    </div>
  );
});

/** La fiche de nom : l'écouter, puis une voix connue ou un nouveau nom. */
function NameForm({
  voice,
  passage,
  knownNames,
  sample,
  onSample,
  onGive,
}: {
  voice: MeetingSpeaker;
  passage: MeetingPassage;
  knownNames: readonly string[] | undefined;
  sample: MeetingSample | undefined;
  onSample: MeetingTranscriptProps["onSample"];
  onGive: (name: string, keepVoice: boolean) => void;
}) {
  const m = useMessages();
  const [name, setName] = useState("");
  const [keep, setKeep] = useState(false);
  const own = sample?.speaker === voice.id ? sample : undefined;
  const give = (given: string) => {
    if (given.trim()) onGive(given.trim(), keep);
  };
  return (
    <div className="flex flex-col gap-3">
      {onSample && (
        <VoicePreview
          text={own?.text ?? passage.text}
          voice={voice.name}
          isPlaying={own?.isPlaying ?? false}
          onPlayingChange={(play) => onSample(voice.id, play, passage.id)}
          {...(own?.isPending ? { isPending: true } : {})}
          {...(own?.durationMs === undefined ? {} : { durationMs: own.durationMs })}
        />
      )}
      {knownNames && knownNames.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {knownNames.map((known) => (
            <Button key={known} size="sm" onPress={() => give(known)}>
              {known}
            </Button>
          ))}
        </div>
      )}
      <TextInput
        label={m.meetingNewName}
        hideLabel
        placeholder={m.meetingNewName}
        value={name}
        onChange={setName}
        onKeyDown={(event) => {
          if (event.key === "Enter") give(name);
          // Échap doit atteindre la fiche.
          else event.continuePropagation();
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <Checkbox isSelected={keep} onChange={setKeep}>
          {m.meetingKeepVoice}
        </Checkbox>
        <Button size="sm" variant="primary" isDisabled={!name.trim()} onPress={() => give(name)}>
          {m.meetingName}
        </Button>
      </div>
    </div>
  );
}

interface PhrasesProps {
  passages: readonly MeetingPassage[];
  voices: Voices;
  isLive: boolean;
  isLarge: boolean;
  meter: SoundMeter | undefined;
  onName: MeetingTranscriptProps["onName"];
  knownNames: readonly string[] | undefined;
  sample: MeetingSample | undefined;
  onSample: MeetingTranscriptProps["onSample"];
}

/** Les phrases : seules celles de l'écran sont montées, et la vue suit la dernière. */
function Phrases({ passages, voices, meter, isLive, isLarge, onName, knownNames, sample, onSample }: PhrasesProps) {
  const m = useMessages();
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [engine] = useState(() => new FollowEngine(passages.length, isLive));
  const view = useSyncExternalStore(engine.subscribe, engine.getView, engine.getView);
  const anchor = useRef<HTMLElement | null>(null);
  const [asked, setAsked] = useState<{ passage: MeetingPassage; speaker: string } | null>(null);

  useLayoutEffect(() => (scroller.current && list.current ? engine.mount(scroller.current, list.current) : undefined), [engine]);
  useLayoutEffect(() => engine.sync(passages, isLive));

  const voice = asked ? voices.get(asked.speaker) : undefined;
  const isAsking = Boolean(asked && voice && !voice.isNamed);
  const heldId = isAsking && asked ? asked.passage.id : null;
  // La phrase reste sous sa fiche : le direct attend.
  useEffect(() => (heldId === null ? undefined : engine.hold(heldId)), [engine, heldId]);

  const isPlaying = Boolean(asked && sample?.isPlaying && sample.speaker === asked.speaker);
  const close = () => {
    if (asked && isPlaying) onSample?.(asked.speaker, false, asked.passage.id);
    setAsked(null);
  };
  // Stable : une phrase ajoutée ne rend que cette phrase.
  const onAsk = useCallback((passage: MeetingPassage, button: HTMLButtonElement | null) => {
    anchor.current = button;
    if (passage.speaker) setAsked({ passage, speaker: passage.speaker });
  }, []);

  const count = passages.length;
  const isPinned = isLive && !view.isAway && heldId === null;
  const end = isPinned ? count - 1 : Math.min(view.end, count - 1);
  const start = Math.max(0, Math.min(view.start, end));
  const rows: ReactNode[] = [];
  for (let i = start; i <= end; i++) {
    const passage = passages[i];
    if (!passage) continue;
    const speaker = passage.speaker ? voices.get(passage.speaker) : undefined;
    const key = voiceKey(passage, voices);
    rows.push(
      <Row
        key={passage.id}
        passage={passage}
        name={speaker?.name}
        isNamed={speaker?.isNamed ?? false}
        isNext={key !== null && key === voiceKey(passages[i - 1], voices)}
        isAway={view.isAway || heldId !== null}
        isLarge={isLarge}
        position={i + 1}
        onAsk={onName ? onAsk : undefined}
      />,
    );
  }
  return (
    <div className="socle-mt-body">
      {/* biome-ignore lint/a11y/noStaticElementInteractions: les gestes de défilement, le clavier y est aussi. */}
      <div
        ref={scroller}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: zone qui défile, lue au clavier.
        tabIndex={0}
        data-sheet-scroll=""
        className={cx("socle-mt-scroll", nativeInsetFocusRing)}
        onScroll={engine.onScroll}
        onWheel={engine.onWheel}
        onKeyDown={engine.onKeyDown}
        onPointerDown={engine.onPointerDown}
      >
        <div ref={list} role="list" aria-label={m.meetingPhrases}>
          <div aria-hidden="true" style={{ height: view.before }} />
          {rows}
          <div aria-hidden="true" style={{ height: isPinned ? 0 : view.after }} />
        </div>
        {isLive && meter && (
          <div aria-hidden="true" className="socle-mt-tail">
            <SoundWave meter={meter} bars={34} size="sm" tone="muted" />
          </div>
        )}
      </div>
      {view.isAway && (
        <div className="socle-mt-back">
          <Button
            size="sm"
            onPress={() => {
              engine.back();
              engine.focus();
            }}
          >
            {view.fresh > 0 ? m.meetingFresh(view.fresh) : m.meetingBackToLive}
          </Button>
        </div>
      )}
      {isAsking && asked && voice && (
        <Popover label={m.meetingWho(voice.name)} width="md" placement="bottom start" anchorRef={anchor} isOpen onOpenChange={(open) => !open && close()}>
          <NameForm
            voice={voice}
            passage={asked.passage}
            knownNames={knownNames}
            sample={sample}
            onSample={onSample}
            onGive={(name, keepVoice) => {
              close();
              onName?.(asked.speaker, name, keepVoice);
              // Le bouton « Locuteur 2 » disparaît : le focus reste dans la réunion.
              requestAnimationFrame(engine.focus);
            }}
          />
        </Popover>
      )}
    </div>
  );
}

const SKELETON = [96, 88, 52, 0, 60, 44];

const Summary = memo(function Summary({ summary, isLarge }: { summary: MeetingSummary | "writing"; isLarge: boolean }) {
  const m = useMessages();
  if (summary === "writing")
    return (
      <div role="status" aria-label={m.meetingWriting} className="socle-mt-summary">
        {SKELETON.map((width, i) =>
          width ? <div key={width} className="socle-mt-bone" style={{ width: `${width}%`, animationDelay: `${i * 90}ms` }} /> : <div key={width} className="socle-mt-line" />,
        )}
      </div>
    );
  const { text, decisions, actions } = summary;
  const late = (i: number) => ({ animationDelay: `${Math.min(i, 8) * 90}ms` });
  return (
    <div className="socle-mt-summary">
      <p>{text}</p>
      {decisions.length > 0 && (
        <>
          <div className="socle-mt-line" />
          <ul aria-label={m.meetingDecisions}>
            {decisions.map((decision, i) => (
              <li key={decision} style={late(i)}>
                <Check size={18} />
                <span>{decision}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {actions.length > 0 && (
        <>
          <div className="socle-mt-line" />
          <ul aria-label={m.meetingActions}>
            {actions.map(({ task, owner, due }, i) => (
              <li key={`${task}${owner ?? ""}`} style={late(decisions.length + i)}>
                {owner ? <Avatar name={owner} size={isLarge ? "md" : "sm"} /> : <span />}
                <span>{task}</span>
                {due && <span className="socle-mt-due">{due}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
});

function MeetingTranscriptView(props: MeetingTranscriptProps) {
  const { title, phase, passages, speakers, variant = "card", meter, durationMs, mic, micText, otherText, alert, onStop, onExpand, onSummary, summary, view, onViewChange, onName, knownNames, sample, onSample } = props;
  const m = useMessages();
  const isLarge = variant === "sheet";
  const isLive = phase === "live" || phase === "opening";
  const [ownView, setOwnView] = useState<MeetingView>(isLarge ? "transcript" : "summary");
  const shown = summary ? (view ?? ownView) : "transcript";
  const voices: Voices = useMemo(() => new Map(speakers.map((speaker) => [speaker.id, speaker])), [speakers]);
  const last = passages.reduce((end, passage) => Math.max(end, passage.endMs), 0);
  const showsText = shown === "transcript";
  return (
    <section aria-label={title} data-variant={variant} data-phase={phase} className="socle-mt socle-box font-sans text-md text-fg">
      {!isLarge && (
        <header className="socle-mt-head flex">
          {isLive && meter ? (
            <span className="socle-mt-wave">
              <SoundWave meter={meter} bars={26} size="sm" />
            </span>
          ) : (
            <FileText size={18} />
          )}
          <span className="socle-mt-clock">{isLive && meter ? <MeetingTime meter={meter} /> : clockText(durationMs ?? last)}</span>
          <span className="socle-mt-title" role="status">
            {phase === "separating" ? m.meetingSeparating : title}
          </span>
          {summary ? (
            <SegmentedControl
              label={m.meetingView}
              value={shown}
              onChange={(next) => {
                setOwnView(next as MeetingView);
                onViewChange?.(next as MeetingView);
              }}
              options={[
                { value: "summary", label: m.meetingSummary },
                { value: "transcript", label: m.meetingTranscript },
              ]}
            />
          ) : (
            phase === "ready" &&
            onSummary && (
              <Button size="sm" onPress={onSummary}>
                {m.meetingSummary}
              </Button>
            )
          )}
          {onExpand && <IconButton icon={<Maximize />} label={m.meetingExpand} onPress={onExpand} />}
          {isLive && onStop && (
            <Button size="sm" icon={<Square size={12} fill="currentColor" />} onPress={onStop}>
              {m.meetingStop}
            </Button>
          )}
        </header>
      )}
      {showsText && <Ribbon passages={passages} voices={voices} isSearching={phase === "separating"} />}
      {showsText && isLive && mic === "muted" && (
        <div role="status" className="socle-mt-tracks">
          <MicOff className="text-danger" />
          <span className="socle-mt-wave">
            <SoundWave levels={[]} bars={26} size="sm" tone="muted" />
          </span>
          <span className="text-danger">{micText ?? m.meetingMuted}</span>
          {otherText && (
            <>
              <MonitorSpeaker />
              <span className="socle-mt-wave">{meter && <SoundWave meter={meter} bars={26} size="sm" />}</span>
              <span>{otherText}</span>
            </>
          )}
        </div>
      )}
      {showsText && alert && (
        <div className="socle-mt-alert">
          <Alert tone="warning" announce>
            {alert}
          </Alert>
        </div>
      )}
      {!showsText && summary ? (
        <Summary summary={summary} isLarge={isLarge} />
      ) : passages.length > 0 ? (
        <Phrases passages={passages} voices={voices} meter={meter} isLive={isLive} isLarge={isLarge} onName={isLarge ? undefined : onName} knownNames={knownNames} sample={sample} onSample={onSample} />
      ) : (
        <div role="status" className="socle-mt-empty">
          <span className="socle-mt-wide">{isLive && meter ? <SoundWave meter={meter} /> : <SoundWave levels={[]} tone="muted" />}</span>
          {phase === "opening" ? m.meetingOpening : isLive ? m.meetingListening : phase === "separating" ? m.meetingSeparating : m.meetingMissing}
        </div>
      )}
    </section>
  );
}

/** Une réunion à lire, en direct puis après (D-859). Spec : MeetingTranscript.spec.md. */
export const MeetingTranscript: MemoExoticComponent<(props: MeetingTranscriptProps) => ReactNode> = memo(MeetingTranscriptView);

MeetingTranscript.displayName = "MeetingTranscript";
MeetingTime.displayName = "MeetingTime";
Ribbon.displayName = "MeetingTranscript.Ribbon";
Row.displayName = "MeetingTranscript.Row";
Phrases.displayName = "MeetingTranscript.Phrases";
NameForm.displayName = "MeetingTranscript.NameForm";
Summary.displayName = "MeetingTranscript.Summary";
