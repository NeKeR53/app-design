/* Lignes à choix des Réglages : choix visibles, menus, échelle, place d'un travail (D-451, D-452, D-829 à D-834). Module interne de SettingsPage. */
import { Fragment, memo, useEffect, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Button } from "../../components/Button/Button";
import { CheckTiles } from "../../components/CheckTiles/CheckTiles";
import { ChoiceTiles } from "../../components/ChoiceTiles/ChoiceTiles";
import { DropdownMenu, MenuFooterItem, MenuLoadingItem, PinnedMenu } from "../../components/DropdownMenu/DropdownMenu";
import { LevelScale } from "../../components/LevelScale/LevelScale";
import { ProgressBar } from "../../components/ProgressBar/ProgressBar";
import { RadioButtonGroup } from "../../components/RadioButtonGroup/RadioButtonGroup";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { defined } from "../../components/Field/Field";
import { Slider } from "../../components/Slider/Slider";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { ChevronDown, Lock } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import type { Action } from "../../patterns/ActionBar/ActionBar";
import { useMessages } from "../../provider/SocleProvider";
import { FieldRow, useApplied, useRunAction } from "./parts";
import type { Apply, ChecksSetting, ChoiceSetting, LevelSetting, PlaceSetting, SelectsSetting, SettingLevels, SettingMenuOption, SettingMenuSection, SettingPlaceDetail, SettingSelectPart, SliderSetting } from "./SettingsPage";

/* ---------- Choix visibles (D-451, D-829) ---------- */

/** Nombre de choix de chaque forme ; au-delà, `select`. */
const LIMITS = { list: [2, 5], segments: [2, 7], tiles: [2, 8], pictures: [2, 24] } as const;

interface FieldProps<T> {
  setting: T;
  untitled: boolean;
}

function ChoiceRowView({ setting, untitled }: FieldProps<ChoiceSetting>) {
  const [value, apply] = useApplied<string | null>(setting.value, setting.onChange as Apply<string | null>);
  const count = setting.options.length;
  const display = setting.display ?? "list";
  useEffect(() => {
    const [min, max] = LIMITS[display];
    if (count < min || count > max) console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${count} choix ; « choice » en prend ${min} à ${max} en « ${display} », sinon « select » (D-451, D-829).`);
  }, [count, display, setting.label]);
  const choose = (id: string) => {
    if (id !== value) void apply(id);
  };
  const disabled = setting.isDisabled ? { isDisabled: true } : {};
  const isStart = setting.labelPlacement === "start";
  const choices = (
    <>
      {display === "segments" ? (
        <SegmentedControl
          label={setting.label}
          options={setting.options.map((o) => ({ value: o.id, label: o.label, ...(o.icon ? { icon: o.icon } : {}), ...(o.isDisabled ? { isDisabled: true } : {}) }))}
          value={value ?? ""}
          onChange={choose}
          {...disabled}
        />
      ) : display === "list" ? (
        <RadioButtonGroup label={setting.label} hideLabel value={value} onChange={choose} {...disabled}>
          {setting.options.map((o) => (
            <RadioButtonGroup.Option key={o.id} value={o.id} {...(o.description ? { description: o.description } : {})} {...(o.isDisabled ? { isDisabled: true } : {})}>
              {o.label}
            </RadioButtonGroup.Option>
          ))}
        </RadioButtonGroup>
      ) : (
        <ChoiceTiles
          label={setting.label}
          hideLabel
          look={display === "tiles" ? "card" : "picture"}
          options={setting.options.map(({ id, visual, ...o }) => ({ ...o, value: id, visual }))}
          value={value}
          onChange={choose}
          {...(setting.columns ? { columns: setting.columns } : {})}
          {...(setting.create ? { create: setting.create } : {})}
          {...disabled}
        />
      )}
    </>
  );
  if (isStart)
    return (
      <div data-setting={setting.id} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        <span className="inline-flex min-w-0 items-center gap-2">
          {setting.icon && (
            <span aria-hidden className="inline-flex shrink-0 text-fg-2 [&_svg]:size-4">
              {setting.icon}
            </span>
          )}
          {setting.label}
        </span>
        {choices}
      </div>
    );
  return (
    <FieldRow setting={setting} untitled={untitled || Boolean(setting.hideLabel)}>
      {choices}
    </FieldRow>
  );
}

export const ChoiceRow: MemoExoticComponent<(props: FieldProps<ChoiceSetting>) => ReactNode> = memo(ChoiceRowView);
ChoiceRow.displayName = "ChoiceRow";

/* ---------- Menus (D-452) ---------- */

const isSectioned = (options: SettingMenuOption[] | SettingMenuSection[]): options is SettingMenuSection[] =>
  options.length > 0 && "options" in (options[0] as object);

function menuSections(options: SettingMenuOption[] | SettingMenuSection[]): SettingMenuSection[] {
  return isSectioned(options) ? options : [{ options }];
}

const valueClass = "inline-flex min-w-0 cursor-default items-center gap-2 rounded-md font-sans text-md whitespace-nowrap";
/** Bouton d'un menu : à cadre dans une ligne à champ, nu au bout d'une ligne de liste. */
const menuButton = {
  // La valeur a sa largeur, la précision la sienne : l'une ne coupe pas l'autre quand la rangée a la place (D-857).
  framed: cx(valueClass, "h-(--row-h) max-w-full border border-line-strong bg-surface px-2.5 font-medium text-fg data-disabled:data-hovered:bg-surface"),
  bare: cx(valueClass, "h-(--btn-h-sm) max-w-70 shrink-0 border-0 bg-transparent -ml-1.5 px-1.5 text-fg-2 data-hovered:text-fg"),
};

function PartFace({ icon, text, meta }: { icon?: ReactNode; text: string; meta?: string | undefined }) {
  return (
    <>
      {icon && (
        <span aria-hidden className="inline-flex shrink-0">
          {icon}
        </span>
      )}
      <span className="max-w-96 min-w-0 truncate">{text}</span>
      {meta && <span className="shrink-0 text-sm font-normal text-fg-2">{meta}</span>}
    </>
  );
}

function SelectPart({ part, isDisabled, look }: { part: SettingSelectPart; isDisabled: boolean; look: "framed" | "bare" }) {
  const m = useMessages();
  const [value, apply] = useApplied<string | null>(part.value, part.onChange as Apply<string | null>);
  const sections = menuSections(part.options);
  const all = sections.flatMap((s) => s.options);
  const chosen = all.find((o) => o.id === value);
  const text = chosen?.label ?? part.placeholder ?? m.choose;
  const face = <PartFace icon={chosen?.icon} text={text} meta={part.meta} />;
  // Imposée (D-834) : atteignable au clavier, pour que chacun lise qui l'a choisie.
  if (part.lockedReason)
    return (
      <Tooltip content={part.lockedReason}>
        <RACButton aria-label={`${text} : ${part.label}, ${part.lockedReason}`} aria-disabled="true" data-locked="" className={cx(buttonReset, valueClass, "h-(--row-h) max-w-full border-0 bg-soft px-2.5 font-medium text-fg", focusRing)}>
          {face}
          <Lock size={14} className="shrink-0 text-fg-2" />
        </RACButton>
      </Tooltip>
    );
  if (all.length === 0 && !part.onOpen) return null;
  return (
    // Sous le bouton, toujours (D-452) : la liste défile, l'action de pied reste visible (1.34.1).
    <PinnedMenu
      label={part.label}
      placement="bottom start"
      // Une liste qui s'allonge garde le même menu : son filtre est là dès l'ouverture (D-852).
      {...(part.onOpen ? { searchable: true, onOpenChange: (open: boolean) => open && part.onOpen?.() } : {})}
      isLoading={part.isLoading}
      trigger={
        <RACButton
          aria-label={`${text} : ${part.label}`}
          isDisabled={isDisabled}
          className={cx(buttonReset, menuButton[look], "transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:bg-hover aria-expanded:bg-hover data-disabled:opacity-40", focusRing)}
        >
          {face}
          <ChevronDown size={14} className="shrink-0 text-fg-2" />
        </RACButton>
      }
    >
      {sections.map((s, i) => (
        <Fragment key={s.title ?? i}>
          {i > 0 && <DropdownMenu.Separator />}
          <DropdownMenu.Section
            {...(s.title ? { title: s.title } : {})}
            selectionMode="single"
            selectedKeys={value === null ? [] : [value]}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined && String(next) !== value) void apply(String(next));
            }}
          >
            {s.options.map((o) => (
              <DropdownMenu.Item
                key={o.id}
                id={o.id}
                label={o.label}
                {...(o.icon ? { icon: <span aria-hidden className="inline-flex">{o.icon}</span> } : {})}
                {...(o.meta ? { meta: o.meta } : {})}
                {...(o.disabledReason ? { disabledReason: o.disabledReason } : o.isDisabled ? { isDisabled: true } : {})}
              />
            ))}
          </DropdownMenu.Section>
        </Fragment>
      ))}
      {part.isLoading && <MenuLoadingItem />}
      {part.footerAction && <MenuFooterItem label={part.footerAction.label} onAction={part.footerAction.onPress} />}
    </PinnedMenu>
  );
}

function SelectsRowView({ setting, untitled }: FieldProps<SelectsSetting>) {
  const count = setting.selects.length;
  useEffect(() => {
    if (count < 1 || count > 2) console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${count} parties ; « selects » en prend 1 ou 2 (D-452).`);
  }, [count, setting.label]);
  const isDisabled = Boolean(setting.isDisabled);
  return (
    <FieldRow setting={setting} untitled={untitled || Boolean(setting.hideLabel)}>
      <div role="group" aria-label={setting.label} className="flex min-w-0 flex-wrap items-center gap-x-7 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {setting.selects.slice(0, 2).map((p) => (
            <SelectPart key={p.id} part={p} isDisabled={isDisabled} look="framed" />
          ))}
        </div>
        {setting.scale && <Scale scale={setting.scale} isDisabled={isDisabled} />}
      </div>
    </FieldRow>
  );
}

export const SelectsRow: MemoExoticComponent<(props: FieldProps<SelectsSetting>) => ReactNode> = memo(SelectsRowView);
SelectsRow.displayName = "SelectsRow";

/* ---------- Échelle (D-831) ---------- */

function Scale({ scale, isDisabled }: { scale: SettingLevels; isDisabled: boolean }) {
  const [value, apply] = useApplied<string | null>(scale.value, scale.onChange as Apply<string | null>);
  return <LevelScale label={scale.label} levels={scale.levels} value={value} onChange={(id) => void apply(id)} {...(scale.formatValue ? { formatValue: scale.formatValue } : {})} {...(isDisabled ? { isDisabled } : {})} />;
}

function LevelRowView({ setting, untitled }: FieldProps<LevelSetting>) {
  return (
    <FieldRow setting={setting} untitled={untitled}>
      <Scale scale={setting} isDisabled={Boolean(setting.isDisabled)} />
    </FieldRow>
  );
}

export const LevelRow: MemoExoticComponent<(props: FieldProps<LevelSetting>) => ReactNode> = memo(LevelRowView);
LevelRow.displayName = "LevelRow";

/* ---------- Curseur (D-835) ---------- */

function SliderRowView({ setting, untitled }: FieldProps<SliderSetting>) {
  const [value, apply] = useApplied(setting.value, setting.onChange);
  // Pendant le geste, la poignée suit ; la valeur s'enregistre au relâché.
  const [dragged, setDragged] = useState<number | null>(null);
  const { minValue, maxValue, step, formatValue, start, end, hideValue } = setting;
  return (
    <FieldRow setting={setting} untitled={untitled || Boolean(setting.hideLabel)}>
      <Slider
        label={setting.label}
        hideLabel
        layout="inline"
        value={dragged ?? value}
        onChange={(v) => {
          setDragged(v);
          setting.onPreview?.(v);
        }}
        onChangeEnd={(v) => {
          setDragged(null);
          if (v !== value) void apply(v);
        }}
        {...defined({ minValue, maxValue, step, formatValue, start, end, hideValue })}
        {...(setting.isDisabled ? { isDisabled: true } : {})}
      />
    </FieldRow>
  );
}

export const SliderRow: MemoExoticComponent<(props: FieldProps<SliderSetting>) => ReactNode> = memo(SliderRowView);
SliderRow.displayName = "SliderRow";

/* ---------- Place d'un travail (D-833) ---------- */

/** Ce qu'il faut encore faire : « Télécharger », « Ajouter une clé ». */
function PlaceAction({ action, isDisabled }: { action: Action; isDisabled: boolean }) {
  const [pending, run] = useRunAction(action);
  if (action.isHidden) return null;
  return (
    <Button size="sm" isPending={pending} isDisabled={Boolean(action.isDisabled || isDisabled)} onPress={() => void run()} {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})} {...(action.icon ? { icon: action.icon } : {})}>
      {action.label}
    </Button>
  );
}

function PlaceDetail({ detail, isDisabled, subject }: { detail: SettingPlaceDetail; isDisabled: boolean; subject: string }) {
  if (detail.type === "menu") return <SelectPart part={detail.menu} isDisabled={isDisabled} look="bare" />;
  if (detail.type === "action") return <PlaceAction action={detail.action} isDisabled={isDisabled} />;
  return (
    <span className="flex w-full items-center gap-3 text-sm whitespace-nowrap text-fg-2 tabular-nums">
      <span className="min-w-15 flex-1">
        <ProgressBar label={subject} hideLabel value={detail.value} max={detail.max ?? 100} valueText={detail.text} />
      </span>
      <span aria-hidden>{detail.text}</span>
    </span>
  );
}

interface PlaceRowProps {
  setting: PlaceSetting;
  narrow: boolean;
}

function PlaceRowView({ setting, narrow }: PlaceRowProps) {
  const { places, detail, below } = setting;
  const [value, apply] = useApplied<string>(setting.value, setting.onChange ?? (() => undefined));
  const only = places.length === 1 ? places[0] : undefined;
  const isDisabled = Boolean(setting.isDisabled);
  return (
    <div data-setting={setting.id} className={cx("grid items-center gap-x-3.5", narrow ? "grid-cols-[20px_minmax(0,1fr)] gap-y-2 py-3" : "min-h-[62px] grid-cols-[20px_minmax(0,1fr)_minmax(190px,auto)_232px]")}>
      <span aria-hidden className="inline-flex text-accent-text [&_svg]:size-[18px]">
        {setting.icon}
      </span>
      <div className="min-w-0">
        <div className="font-medium text-fg [overflow-wrap:anywhere]">{setting.label}</div>
        {setting.description && <div className="text-sm text-fg-2">{setting.description}</div>}
      </div>
      <div className={cx("flex min-w-0", narrow && "col-start-2")}>
        {only ? (
          <span data-only-place className={cx("inline-flex items-center gap-2 text-fg-2 [&_svg]:size-4", !narrow && "pl-3")}>
            <span aria-hidden className="inline-flex">
              {only.icon}
            </span>
            {only.label}
          </span>
        ) : (
          <SegmentedControl
            label={setting.label}
            options={places.map((p) => ({ value: p.id, label: p.label, icon: p.icon }))}
            value={value}
            onChange={(id) => {
              if (id !== value) void apply(id);
            }}
            {...(isDisabled ? { isDisabled } : {})}
          />
        )}
      </div>
      <div className={cx("flex min-w-0 items-center", narrow && "col-start-2")}>{detail && <PlaceDetail detail={detail} isDisabled={isDisabled} subject={setting.label} />}</div>
      {below && <div className={cx("col-start-2 -col-end-1", narrow ? "pt-1" : "pt-2 pb-4")}>{below}</div>}
    </div>
  );
}

export const PlaceRow: MemoExoticComponent<(props: PlaceRowProps) => ReactNode> = memo(PlaceRowView);
PlaceRow.displayName = "PlaceRow";

/* ---------- Plusieurs choix (D-845) ---------- */

function ChecksRowView({ setting, untitled }: FieldProps<ChecksSetting>) {
  const [value, apply] = useApplied<string[]>(setting.value, setting.onChange);
  return (
    <FieldRow setting={setting} untitled={untitled}>
      <CheckTiles label={setting.label} hideLabel options={setting.options} value={value} onChange={(next) => void apply(next)} {...(setting.isDisabled ? { isDisabled: true } : {})} />
    </FieldRow>
  );
}

export const ChecksRow: MemoExoticComponent<(props: FieldProps<ChecksSetting>) => ReactNode> = memo(ChecksRowView);
ChecksRow.displayName = "ChecksRow";
