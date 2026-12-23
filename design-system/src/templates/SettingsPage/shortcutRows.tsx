/* Raccourcis des Réglages : saisie d'une touche, clavier dessiné qui s'allume (D-463, D-700, D-838). Module interne de SettingsPage. */
import { createContext, memo, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import { KeyCaps } from "../../components/Keyboard/KeyCaps";
import { Keyboard } from "../../components/Keyboard/Keyboard";
import { RotateCcw } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { captureKeys } from "../../lib/keyCapture";
import { formatShortcut, isUsableShortcut, shortcutFromEvent, type ShortcutKeys } from "../../lib/shortcut";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { Row, useApplied } from "./parts";
import type { KeyboardSetting, SettingsSection, ShortcutSetting } from "./SettingsPage";

/* ---------- Clavier (D-838) ---------- */

/** Raccourci à montrer sur le clavier de la rubrique ; la liste ne se redessine pas quand il change. */
const LightContext = createContext<(shortcut: string | null) => void>(() => undefined);
const KeyboardContext = createContext<{ lit: string | null; used: readonly string[] }>({ lit: null, used: [] });

/** Relie les raccourcis d'une rubrique à son clavier dessiné. */
interface ShortcutLightProps {
  sections: readonly SettingsSection[];
  children: ReactNode;
}

function ShortcutLightView({ sections, children }: ShortcutLightProps) {
  const [lit, setLit] = useState<string | null>(null);
  const used = sections.flatMap((s) => s.settings ?? []).flatMap((s) => (s.type === "shortcut" && s.value && s.onChange ? [s.value] : []));
  return (
    <LightContext.Provider value={setLit}>
      <KeyboardContext.Provider value={{ lit, used }}>{children}</KeyboardContext.Provider>
    </LightContext.Provider>
  );
}

export const ShortcutLight: MemoExoticComponent<(props: ShortcutLightProps) => ReactNode> = memo(ShortcutLightView);
ShortcutLight.displayName = "ShortcutLight";

function KeyboardRowView({ setting }: { setting: KeyboardSetting }) {
  const { lit, used } = useContext(KeyboardContext);
  return (
    <div data-setting={setting.id}>
      <Keyboard used={used} active={lit} {...(setting.layout ? { layout: setting.layout } : {})} />
    </div>
  );
}

export const KeyboardRow: MemoExoticComponent<(props: { setting: KeyboardSetting }) => ReactNode> = memo(KeyboardRowView);
KeyboardRow.displayName = "KeyboardRow";

/* ---------- Une ligne ---------- */

interface ShortcutRowProps {
  setting: ShortcutSetting;
  narrow: boolean;
}

const noop = () => undefined;

/** Les modificateurs enfoncés, avant la touche qui finit le raccourci. */
function modifiersOf(e: ShortcutKeys, isMac: boolean): string | null {
  return [(isMac ? e.metaKey : e.ctrlKey) && "Mod", isMac && e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift"].filter(Boolean).join("+") || null;
}

/** Saisie d'un raccourci : un clic, puis les touches (D-463). */
function ShortcutRowView({ setting, narrow }: ShortcutRowProps) {
  const m = useMessages();
  const { isMac } = useSocle();
  const [value, apply] = useApplied<string | null>(setting.value, setting.onChange ?? noop);
  const light = useContext(LightContext);
  /** Ce qui est enfoncé pendant la saisie. */
  const [held, setHeld] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const hintId = useId();
  const stop = () => {
    setRecording(false);
    setProblem(null);
    setHeld(null);
    light(null);
  };
  const latest = useRef({ setting, value, apply });
  useLayoutEffect(() => {
    latest.current = { setting, value, apply };
  });
  // Pendant la saisie, aucune touche ne va plus loin : ni raccourci de l'app, ni retour hors des Réglages.
  useEffect(() => {
    if (!recording) return;
    const show = (keys: string | null) => {
      setHeld(keys);
      light(keys);
    };
    const finish = () => {
      setRecording(false);
      setProblem(null);
      show(null);
    };
    latest.current.setting.onRecordingChange?.(true);
    const release = captureKeys((e) => {
      const bare = !e.metaKey && !e.ctrlKey && !e.altKey;
      // Tab quitte la saisie : le clavier n'est jamais piégé.
      if (e.key === "Tab" && bare) {
        finish();
        return false;
      }
      if (e.repeat || e.isComposing) return true;
      const { setting: row, value: current, apply: save } = latest.current;
      if (e.key === "Escape" && bare) {
        finish();
        return true;
      }
      if ((e.key === "Backspace" || e.key === "Delete") && bare) {
        finish();
        if (current !== null) void save(null);
        return true;
      }
      const pressed = shortcutFromEvent(e, isMac);
      show(pressed ?? modifiersOf(e, isMac));
      if (!pressed) return true;
      if (!isUsableShortcut(pressed, row.isGlobal)) {
        const mod = formatShortcut("Mod", isMac, m);
        const alt = formatShortcut("Alt", isMac, m);
        setProblem(row.isGlobal ? m.shortcutNeedsGlobalModifier(mod, alt) : m.shortcutNeedsModifier(mod));
        return true;
      }
      const other = pressed === current ? null : row.usedBy?.(pressed);
      if (other) {
        setProblem(m.shortcutUsedBy(other));
        return true;
      }
      finish();
      if (pressed !== current) void save(pressed);
      return true;
    });
    return () => {
      release();
      latest.current.setting.onRecordingChange?.(false);
    };
  }, [recording, isMac, m, light]);

  const { icon } = setting;
  const lead = icon && (
    <span aria-hidden className="inline-flex shrink-0 text-fg-2 [&_svg]:size-4">
      {icon}
    </span>
  );
  const shown = value ? formatShortcut(value, isMac, m) : m.shortcutNone;
  const show = () => {
    if (!recording) light(value);
  };
  const hide = () => {
    if (!recording) light(null);
  };
  // Un raccourci fixe se lit, il ne se change pas (D-838).
  if (!setting.onChange)
    return (
      <div onMouseEnter={show} onMouseLeave={hide} data-setting={setting.id} className="flex min-h-[34px] min-w-0 items-center gap-2.5 text-fg-2">
        {lead}
        <span className="min-w-0 flex-1 truncate">{setting.label}</span>
        {value && <KeyCaps shortcut={value} tone="quiet" />}
      </div>
    );
  const text = recording ? m.shortcutRecording : shown;
  const changed = setting.defaultValue !== undefined && value !== setting.defaultValue;
  const face = recording ? held : value;
  return (
    <div onMouseEnter={show} onMouseLeave={hide} className="[--setting-py:5px]">
      <Row
        setting={setting}
        narrow={narrow}
        wraps
        lead={lead}
        below={
          recording ? (
            <div id={hintId} role="status" className={cx("max-w-[72ch] text-sm", problem ? "text-danger" : "text-fg-2")}>
              {problem ?? m.shortcutHint}
            </div>
          ) : undefined
        }
        control={
          <div className="flex items-center gap-1">
            {changed && !recording && (
              <IconButton
                icon={<RotateCcw />}
                label={m.shortcutReset(setting.label)}
                {...(setting.isDisabled ? { isDisabled: true } : {})}
                onPress={() => void apply(setting.defaultValue ?? null)}
              />
            )}
            <RACButton
              aria-label={`${text} : ${m.shortcutChange(setting.label)}`}
              {...(recording ? { "aria-describedby": hintId } : {})}
              isDisabled={Boolean(setting.isDisabled)}
              onPress={() => (recording ? stop() : setRecording(true))}
              onFocus={show}
              onBlur={stop}
              data-recording={recording || undefined}
              className={cx(
                buttonReset,
                "inline-flex min-h-[34px] cursor-default items-center rounded-md p-1 font-sans text-sm whitespace-nowrap transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:bg-hover data-disabled:opacity-40",
                recording ? "shadow-[0_0_0_2px_var(--accent-text)]" : focusRing,
              )}
            >
              {face ? (
                <KeyCaps shortcut={face} />
              ) : (
                <span className={cx("grid h-[26px] place-items-center rounded-sm px-2.5", recording ? "font-medium text-accent-text" : "border-[1.5px] border-dashed border-line-strong text-fg-2")}>{recording ? m.shortcutRecording : m.choose}</span>
              )}
            </RACButton>
          </div>
        }
      />
    </div>
  );
}

export const ShortcutRow: MemoExoticComponent<(props: ShortcutRowProps) => ReactNode> = memo(ShortcutRowView);
ShortcutRow.displayName = "ShortcutRow";
