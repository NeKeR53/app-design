/**
 * ThemeEditor (D-635) : compose un thème d'utilisateur à partir d'un thème prêt, avec un aperçu en direct.
 * Contrôlé : l'app garde le thème (`value`), le reçoit à chaque changement (`onChange`) et décide de l'enregistrer.
 * Les variables du thème ne sont posées que sur le cadre d'aperçu, jamais sur toute l'app.
 */
import { memo, useState, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { accentVariables } from "../../provider/SocleProvider";
import { themeContrastIssues, type SocleTheme, type ThemeMode, type ThemeToken } from "../../provider/theme";
import { accentIssues } from "../../provider/themeIO";
import { SOCLE_THEMES, findSocleTheme, themeDisplayName } from "../../themes";
import type { SocleMessages } from "../../i18n/messages";
import { Alert } from "../../components/Alert/Alert";
import { ColorPicker, type ColorOption } from "../../components/ColorPicker/ColorPicker";
import { Fieldset } from "../../components/Fieldset/Fieldset";
import { SegmentedControl, type SegmentedSingleProps } from "../../components/SegmentedControl/SegmentedControl";
import { Select } from "../../components/Select/Select";
import { TextInput } from "../../components/TextInput/TextInput";
import { cx } from "../../lib/cx";

export interface ThemeEditorProps {
  /** Thème édité. */
  value: SocleTheme;
  /** Nouveau thème, à chaque changement. */
  onChange: (theme: SocleTheme) => void;
  /** Mode montré dans l'aperçu, et dont les couleurs sont éditées. Sans lui, l'éditeur le garde (`defaultPreviewMode`). */
  previewMode?: ThemeMode;
  /** Mode d'aperçu de départ, sans `previewMode`. Défaut : `light`. */
  defaultPreviewMode?: ThemeMode;
  /** Appelé quand l'utilisateur change de mode d'aperçu. */
  onPreviewModeChange?: (mode: ThemeMode) => void;
  /** Thèmes de départ proposés. Défaut : `SOCLE_THEMES`. */
  themes?: readonly SocleTheme[];
}

/* Piles de polices proposées (D-635) : sûres pour parseTheme. « system » = pile de base, aucune valeur posée. */
export const THEME_FONT_STACKS = {
  system: undefined,
  segoe: '"Segoe UI Variable Text", "Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
  inter: '"Inter", "Inter Variable", system-ui, sans-serif',
  mono: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
} as const;
type FontId = keyof typeof THEME_FONT_STACKS;

const CORNERS = {
  square: { sm: "0", md: "0", lg: "0" },
  normal: undefined,
  round: { sm: "6px", md: "12px", lg: "16px" },
} as const;
type CornerId = keyof typeof CORNERS;

/* Valeurs neutres de base.css, pour un aperçu complet dans les deux modes, quel que soit le mode de l'app. */
const BASE: Record<ThemeMode, Partial<Record<ThemeToken, string>>> = {
  light: {
    surface: "#ffffff",
    "surface-side": "#f3f3f3",
    "surface-raised": "#ffffff",
    field: "#f2f2f2",
    hover: "#e9e9e9",
    selected: "#dedede",
    line: "#e4e4e4",
    "line-strong": "#cfcfcf",
    fg: "#1a1a1a",
    "fg-2": "#5c5c5c",
    "fg-3": "#6b6b6b",
    accent: "#1d4ed8",
    "accent-fg": "#ffffff",
    "accent-text": "#1d4ed8",
    success: "#15803d",
  },
  dark: {
    surface: "#181818",
    "surface-side": "#222222",
    "surface-raised": "#262626",
    field: "#2a2a2a",
    hover: "#303030",
    selected: "#3d3d3d",
    line: "#333333",
    "line-strong": "#4a4a4a",
    fg: "#ececec",
    "fg-2": "#ababab",
    "fg-3": "#8f8f8f",
    accent: "#5b8def",
    "accent-fg": "#0b1630",
    "accent-text": "#7da4f2",
    success: "#5cc98a",
  },
};

/**
 * Variables complètes de l'aperçu pour un mode : base neutre, valeurs du thème, puis rôles dérivés
 * (sidebar, bouton principal, focus) résolus ici, car un `var()` posé sur `<html>` ne suivrait pas l'aperçu.
 */
export function themePreviewVariables(theme: SocleTheme, mode: ThemeMode): Record<string, string> {
  const t: Partial<Record<ThemeToken, string>> = { ...BASE[mode], ...theme[mode] };
  const get = (k: ThemeToken, fallback: string) => t[k] ?? fallback;
  const fg = get("fg", "#1a1a1a");
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(t)) if (v) vars[`--${k}`] = v;
  const sideFg = get("side-fg", fg);
  Object.assign(vars, {
    "--side-bg": get("side-bg", get("surface-side", "#f3f3f3")),
    "--side-fg": sideFg,
    "--side-fg-2": get("side-fg-2", get("fg-2", fg)),
    "--side-selected": get("side-selected", get("selected", "#dedede")),
    "--side-selected-fg": get("side-selected-fg", sideFg),
    "--side-indicator": get("side-indicator", get("accent", "#1d4ed8")),
    "--side-line": get("side-line", get("line", "#e4e4e4")),
    "--primary": get("primary", fg),
    "--primary-fg": get("primary-fg", get("surface", "#ffffff")),
    "--focus": get("focus", get("accent", "#1d4ed8")),
    "--table-head-bg": get("table-head-bg", "transparent"),
    "color-scheme": mode,
  });
  if (theme.fonts?.sans) vars["--font-sans"] = theme.fonts.sans;
  for (const size of ["sm", "md", "lg"] as const) {
    const r = theme.radius?.[size];
    if (r) vars[`--radius-${size}`] = r;
  }
  if (theme.typography?.headingWeight) vars["--fw-heading"] = theme.typography.headingWeight;
  return vars;
}

/** Problèmes qui empêchent d'enregistrer un thème : contrastes du thème (`themeContrastIssues`) et de son accent clair. */
export function themeEditorIssues(theme: SocleTheme, messages?: SocleMessages): string[] {
  const accent = theme.light?.accent;
  const own = accent && /^#[0-9a-f]{6}$/i.test(accent) && !accentVariables(accent) ? accentIssues(accent, messages) : [];
  return [...own, ...themeContrastIssues(theme)];
}

/** Vrai si le thème peut être enregistré : aucun contraste sous AA (D-635). */
export function isThemeSavable(theme: SocleTheme): boolean {
  return themeEditorIssues(theme).length === 0;
}

function slug(label: string): string {
  return (
    label
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "theme"
  );
}

function fontOf(theme: SocleTheme): FontId {
  const sans = theme.fonts?.sans;
  const found = (Object.keys(THEME_FONT_STACKS) as FontId[]).find((k) => THEME_FONT_STACKS[k] === sans);
  return found ?? "system";
}

function cornersOf(theme: SocleTheme): CornerId {
  const md = theme.radius?.md;
  if (md === "0" || md === "0px") return "square";
  if (md && parseFloat(md) > 8) return "round";
  return "normal";
}

/** Nuancier d'un token : les valeurs des thèmes de départ pour ce mode, sans doublon. */
function swatches(themes: readonly SocleTheme[], token: ThemeToken, mode: ThemeMode, m: SocleMessages): ColorOption[] {
  const seen = new Set<string>();
  const out: ColorOption[] = [];
  const base = BASE[mode][token];
  if (base) {
    seen.add(base);
    out.push({ value: base, name: themes[0] ? themeDisplayName(themes[0], m) : "—" });
  }
  for (const t of themes) {
    const v = t[mode]?.[token];
    if (!v || !/^#[0-9a-f]{6}$/i.test(v) || seen.has(v.toLowerCase())) continue;
    seen.add(v.toLowerCase());
    out.push({ value: v, name: themeDisplayName(t, m) });
  }
  return out.slice(0, 12);
}

/* Aperçu : éléments dessinés avec les variables du thème, sans composant interactif (aucun arrêt de Tab). */
function Preview({ theme, mode, m }: { theme: SocleTheme; mode: ThemeMode; m: SocleMessages }) {
  const vars = themePreviewVariables(theme, mode) as CSSProperties;
  const sig = theme.signature ?? {};
  const nav = [0, 1, 2].map((i) => m.themeSampleNav(i));
  return (
    <div
      role="img"
      aria-label={m.themePreview}
      style={vars}
      className="flex min-h-64 overflow-hidden rounded-(--radius-lg) border border-(--line) bg-(--surface) font-(family-name:--font-sans) text-md text-(--fg)"
    >
      <div className="flex w-36 shrink-0 flex-col gap-0.5 border-r border-(--side-line) bg-(--side-bg) p-2 text-(--side-fg)">
        {nav.map((label, i) => (
          <span
            key={label}
            className={cx(
              "relative flex h-(--row-h) items-center rounded-(--radius-sm) px-2",
              i === 1 && "bg-(--side-selected) text-(--side-selected-fg)",
            )}
          >
            {i === 1 && sig.navIndicator === "bar" ? <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-full bg-(--side-indicator)" /> : null}
            {label}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <span className="text-lg font-(--fw-heading)">{m.themeSampleTitle}</span>
        <span className="text-(--fg-2)">{m.themeSampleText}</span>
        <div className="flex gap-1">
          {[0, 1].map((i) =>
            sig.tabs === "underline" ? (
              <span key={i} className={cx("relative px-2 py-1", i === 0 ? "text-(--accent-text)" : "text-(--fg-2)")}>
                {m.themeSampleTabs(i)}
                {i === 0 ? <span className="absolute right-1.5 bottom-0 left-1.5 h-[3px] rounded-[2px] bg-(--accent)" /> : null}
              </span>
            ) : (
              <span key={i} className={cx("rounded-(--radius-md) px-2.5 py-1", i === 0 ? "bg-(--selected) text-(--fg)" : "text-(--fg-2)")}>
                {m.themeSampleTabs(i)}
              </span>
            ),
          )}
        </div>
        <div className="flex flex-col text-sm">
          <div className={cx("flex border-b border-(--line) py-1.5 text-(--fg-3)", sig.tableHeader === "tinted" && "bg-(--table-head-bg)")}>
            <span className="flex-1 px-2">{m.themeSampleColumns(0)}</span>
            <span className="w-28 px-2">{m.themeSampleColumns(1)}</span>
          </div>
          {[0, 1].map((i) => (
            <div key={i} className={cx("flex border-b border-(--line) py-1.5", i === 0 && "bg-(--selected)")}>
              <span className="flex-1 px-2">{m.themeSampleRows(i)}</span>
              <span className="w-28 px-2 text-(--fg-2)">{m.themeSampleStatus}</span>
            </div>
          ))}
        </div>
        <span className="text-(--accent-text) underline">{m.themeSampleLink}</span>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <span className="flex h-(--row-h) items-center rounded-(--radius-md) bg-(--primary) px-3 font-medium text-(--primary-fg)">{m.themeSamplePrimary}</span>
          <span
            className={cx(
              "flex h-(--row-h) items-center rounded-(--radius-md) px-3 font-medium",
              sig.buttonSecondary === "outline" ? "text-(--accent-text) shadow-[inset_0_0_0_1px_var(--accent-text)]" : "bg-(--field) text-(--fg)",
            )}
          >
            {m.themeSampleSecondary}
          </span>
          {/* Bouton au focus clavier : épaisseur de l'anneau du thème. */}
          <span
            className={cx(
              "flex h-(--row-h) items-center rounded-(--radius-md) bg-(--field) px-3 font-medium outline-solid outline-(--focus)",
              sig.focusRing === "thick" ? "outline-2 -outline-offset-1" : "outline-1 -outline-offset-1",
            )}
          >
            {m.themeFocusRing}
          </span>
        </div>
      </div>
    </div>
  );
}

/** SegmentedControl avec son libellé affiché au-dessus (le contrôle seul ne l'affiche pas). */
function Choice(props: SegmentedSingleProps) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <span aria-hidden="true" className="text-sm font-medium text-fg">
        {props.label}
      </span>
      <SegmentedControl {...props} />
    </div>
  );
}

function ThemeEditorView({ value, onChange, previewMode, defaultPreviewMode = "light", onPreviewModeChange, themes = SOCLE_THEMES }: ThemeEditorProps) {
  const m = useMessages();
  const [ownMode, setOwnMode] = useState<ThemeMode>(defaultPreviewMode);
  const [nameTyped, setNameTyped] = useState(false);
  const mode = previewMode ?? ownMode;
  const setMode = (next: ThemeMode) => {
    if (previewMode === undefined) setOwnMode(next);
    onPreviewModeChange?.(next);
  };
  const issues = themeEditorIssues(value, m);
  const startFrom = themes.find((t) => t.name === value.name)?.name ?? null;

  const update = (patch: Partial<SocleTheme>) => onChange({ ...value, ...patch });
  // Une section vide est retirée du thème : il s'écrit et se relit à l'identique (serializeTheme).
  const setSection = <K extends "fonts" | "radius" | "typography">(key: K, section: SocleTheme[K] | undefined) => {
    const next = { ...value };
    if (section && Object.keys(section).length) next[key] = section;
    else delete next[key];
    onChange(next);
  };
  const setToken = (token: ThemeToken, hex: string) => update({ [mode]: { ...value[mode], [token]: hex } });
  const setSignature = <K extends keyof NonNullable<SocleTheme["signature"]>>(key: K, v: NonNullable<SocleTheme["signature"]>[K]) =>
    update({ signature: { ...value.signature, [key]: v } });
  const setAccent = (hex: string) => {
    const vars = accentVariables(hex);
    const strip = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.slice(2), v]));
    if (vars) update({ light: { ...value.light, ...strip(vars.light) }, dark: { ...value.dark, ...strip(vars.dark) } });
    // Accent refusé : gardé en clair pour que l'aperçu le montre ; les problèmes l'expliquent, le thème n'est pas enregistrable.
    else update({ light: { ...value.light, accent: hex, "accent-text": hex, info: hex, "accent-fg": "#ffffff" } });
  };
  const color = (token: ThemeToken) => value[mode]?.[token] ?? themePreviewVariables(value, mode)[`--${token}`] ?? "";

  const startOptions = themes.map((t) => ({ id: t.name, label: themeDisplayName(t, m) }));
  // Un thème prêt inchangé montre son nom dans la langue des libellés (D-640) ; le `label` enregistré ne change pas.
  // Dès que l'utilisateur tape un nom, le champ montre ce qu'il tape, même « Ardoise ».
  const shownName = nameTyped ? (value.label ?? "") : value.label !== undefined || findSocleTheme(value.name) ? themeDisplayName(value, m) : "";
  const fonts: Array<{ id: FontId; label: string }> = [
    { id: "system", label: m.themeFontSystem },
    { id: "segoe", label: "Segoe UI Variable" },
    { id: "inter", label: "Inter" },
    { id: "mono", label: m.themeFontMono },
  ];

  return (
    <div role="group" aria-label={m.themeEditor} className="grid grid-cols-1 gap-6 desktop:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-5">
        <Select
          label={m.themeStartFrom}
          options={startOptions}
          value={startFrom}
          onChange={(id) => {
            const preset = themes.find((t) => t.name === id);
            if (!preset) return;
            setNameTyped(false);
            onChange(structuredClone(preset));
          }}
        />
        <TextInput
          label={m.themeName}
          value={shownName}
          maxLength={64}
          onChange={(label) => {
            setNameTyped(true);
            update({ label, name: slug(label) });
          }}
        />
        <Choice
          label={m.themePreviewMode}
          value={mode}
          onChange={(v) => setMode(v === "dark" ? "dark" : "light")}
          options={[
            { value: "light", label: m.themeLight },
            { value: "dark", label: m.themeDark },
          ]}
        />
        <Fieldset legend={`${m.themeColors} · ${mode === "dark" ? m.themeDark : m.themeLight}`}>
          <ColorPicker
            label={m.themeAccent}
            colors={swatches(themes, "accent", "light", m)}
            value={value.light?.accent ?? BASE.light.accent ?? ""}
            onChange={setAccent}
            allowsCustom
          />
          <ColorPicker label={m.themeSurface} colors={swatches(themes, "surface", mode, m)} value={color("surface")} onChange={(v) => setToken("surface", v)} allowsCustom contrastWith={color("fg")} />
          <ColorPicker
            label={m.themeSurfaceSide}
            colors={swatches(themes, "surface-side", mode, m)}
            value={color("surface-side")}
            onChange={(v) => setToken("surface-side", v)}
            allowsCustom
            contrastWith={color("fg")}
          />
          <ColorPicker
            label={m.themeSideBg}
            colors={swatches(themes, "surface-side", mode, m)}
            value={value[mode]?.["side-bg"] ?? color("surface-side")}
            onChange={(v) => setToken("side-bg", v)}
            allowsCustom
            contrastWith={value[mode]?.["side-fg"] ?? color("fg")}
          />
          <ColorPicker
            label={m.themeSideFg}
            colors={swatches(themes, "fg", mode, m)}
            value={value[mode]?.["side-fg"] ?? color("fg")}
            onChange={(v) => setToken("side-fg", v)}
            allowsCustom
          />
        </Fieldset>
        <Fieldset legend={m.themeShape}>
          <Select
            label={m.themeFont}
            options={fonts}
            value={fontOf(value)}
            onChange={(id) => {
              const sans = THEME_FONT_STACKS[(id ?? "system") as FontId];
              const rest = { ...value.fonts };
              delete rest.sans;
              setSection("fonts", sans ? { ...rest, sans } : rest);
            }}
          />
          <Choice
            label={m.themeCorners}
            value={cornersOf(value)}
            onChange={(v) => {
              const r = CORNERS[v as CornerId];
              setSection("radius", r ? { ...r } : undefined);
            }}
            options={[
              { value: "square", label: m.themeCornersSquare },
              { value: "normal", label: m.themeCornersNormal },
              { value: "round", label: m.themeCornersRound },
            ]}
          />
          <Choice
            label={m.themeHeadingWeight}
            value={value.typography?.headingWeight ?? "600"}
            onChange={(v) => setSection("typography", v === "600" ? undefined : { headingWeight: v })}
            options={[
              { value: "500", label: m.themeWeightMedium },
              { value: "600", label: m.themeWeightSemibold },
              { value: "700", label: m.themeWeightBold },
            ]}
          />
        </Fieldset>
        <Fieldset legend={m.themeSignature}>
          <Choice
            label={m.themeTabs}
            value={value.signature?.tabs ?? "pill"}
            onChange={(v) => setSignature("tabs", v === "underline" ? "underline" : "pill")}
            options={[
              { value: "pill", label: m.themeTabsPill },
              { value: "underline", label: m.themeTabsUnderline },
            ]}
          />
          <Choice
            label={m.themeNavIndicator}
            value={value.signature?.navIndicator ?? "fill"}
            onChange={(v) => setSignature("navIndicator", v === "bar" ? "bar" : "fill")}
            options={[
              { value: "fill", label: m.themeNavFill },
              { value: "bar", label: m.themeNavBar },
            ]}
          />
          <Choice
            label={m.themeTableHeader}
            value={value.signature?.tableHeader ?? "plain"}
            onChange={(v) => setSignature("tableHeader", v === "tinted" ? "tinted" : "plain")}
            options={[
              { value: "plain", label: m.themeTablePlain },
              { value: "tinted", label: m.themeTableTinted },
            ]}
          />
          <Choice
            label={m.themeButtonSecondary}
            value={value.signature?.buttonSecondary ?? "fill"}
            onChange={(v) => setSignature("buttonSecondary", v === "outline" ? "outline" : "fill")}
            options={[
              { value: "fill", label: m.themeButtonFill },
              { value: "outline", label: m.themeButtonOutline },
            ]}
          />
          <Choice
            label={m.themeFocusRing}
            value={value.signature?.focusRing ?? "thin"}
            onChange={(v) => setSignature("focusRing", v === "thick" ? "thick" : "thin")}
            options={[
              { value: "thin", label: m.themeFocusThin },
              { value: "thick", label: m.themeFocusThick },
            ]}
          />
        </Fieldset>
      </div>
      <div className="flex min-w-0 flex-col gap-3 desktop:sticky desktop:top-0 desktop:self-start">
        <Preview theme={value} mode={mode} m={m} />
        {issues.length === 0 ? (
          <Alert tone="success" announce>
            {m.themeSavable}
          </Alert>
        ) : (
          <Alert tone="warning" title={m.themeNotSavable(issues.length)} announce>
            <ul className="list-disc pl-4">
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </Alert>
        )}
      </div>
    </div>
  );
}

export const ThemeEditor: MemoExoticComponent<(props: ThemeEditorProps) => ReactNode> = memo(ThemeEditorView);
ThemeEditor.displayName = "ThemeEditor";
