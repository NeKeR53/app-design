import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Champ de date et champ de plage de dates. Spec : DatePicker.spec.md.
 * Validation : docs/validation/components/Nouveaux-P1-v1.html (D1 à D4, options A).
 * Moteur : DatePicker, DateRangePicker, DateInput de React Aria. Dates en chaînes ISO à l'API.
 * D-483 : date et heure (`granularity="minute"`), valeur « AAAA-MM-JJTHH:mm ».
 * D-495 : le volet fermé, le focus revient aux segments, jamais au bouton du calendrier ; Entrée y remonte au formulaire.
 */
import { useContext, useEffect, useMemo, useRef } from "react";
import { DatePicker as RACDatePicker, DateInput, DateSegment } from "react-aria-components/DatePicker";
import { DateRangePicker as RACDateRangePicker, DateRangePickerStateContext } from "react-aria-components/DateRangePicker";
import { Button } from "react-aria-components/Button";
import { Dialog } from "react-aria-components/Dialog";
import { FieldError } from "react-aria-components/FieldError";
import { Group } from "react-aria-components/Group";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { Popover } from "react-aria-components/Popover";
import { Text } from "react-aria-components/Text";
import { Calendar } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { FieldLabel, ReadOnlyLock, defined, errorText, fieldBox, fieldRoot, fieldFocusBorder } from "../Field/Field";
import { RangeCalendar, SingleCalendar } from "./Calendar";
import { formatLong, toCalendarDate, toDateValue, toIso, toIsoValue } from "./dates";
import { PopoverTopLayer } from "../../lib/topLayer";
/** Cadre : anneau de focus quand un segment a le focus (D-130). */
const focusWithin = cx("outline-none", fieldFocusBorder("data-focus-within"));
const triggerClass = cx(buttonReset, "ml-auto grid size-6 shrink-0 cursor-default place-items-center rounded-sm text-fg-2", "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected", 
// Dans le cadre, qui porte déjà l'anneau : le bouton se signale par son fond, pas par un second anneau (D-425).
"outline-none data-focus-visible:bg-hover data-focus-visible:text-fg");
const inputClass = "flex min-w-0 items-center tabular-nums";
/** Segment JJ, MM, AAAA : accent quand il a le focus ; exemple en --fg-3 ; séparateurs discrets. */
const segmentClass = cx("rounded-[3px] px-px text-fg outline-none caret-transparent", "data-placeholder:text-fg-3 data-[type=literal]:px-0 data-[type=literal]:text-fg-3", "data-focused:bg-accent data-focused:text-accent-fg");
function Segments({ slot }) {
    return (_jsx(DateInput, { ...defined({ slot }), className: inputClass, children: (segment) => _jsx(DateSegment, { segment: segment, className: segmentClass }) }));
}
/**
 * Événement de React Aria envoyé à l'élément qui va recevoir le focus quand un volet se ferme ; annulable.
 * Il sert ici à rendre le focus aux segments plutôt qu'au bouton du calendrier (D-495).
 */
const RESTORE_FOCUS_EVENT = "react-aria-focus-scope-restore";
/**
 * Volet fermé (jour choisi, Échap, clic dehors) : le focus revient au premier segment, comme un champ de date de
 * bureau ; Entrée reste alors au formulaire au lieu de rouvrir le calendrier (D-495). Ouvert depuis un segment
 * (Alt + ↓), le volet rend déjà le focus à ce segment. Entrée dans un segment remonte aux parents.
 */
function useDesktopFocus() {
    const box = useRef(null);
    useEffect(() => {
        const el = box.current;
        if (!el)
            return;
        const redirect = (e) => {
            if (!(e.target instanceof HTMLElement) || !e.target.matches("button"))
                return;
            const segment = el.querySelector('[role="spinbutton"]');
            if (!segment)
                return;
            e.preventDefault();
            segment.focus();
        };
        // Entrée dans un segment : React Aria la prend pour un appui sur le groupe et l'arrête, sans rien en faire.
        // Elle remonte ici aux parents (formulaire de l'app, Mod+Entrée qui envoie, D-196), comme depuis un champ (D-495).
        const forward = (e) => {
            if (e.key !== "Enter" || e.isComposing || !(e.target instanceof HTMLElement) || e.target.getAttribute("role") !== "spinbutton")
                return;
            const parent = el.parentElement;
            if (!parent)
                return;
            e.stopPropagation();
            const { key, code, location, repeat, ctrlKey, metaKey, shiftKey, altKey } = e;
            const copy = new KeyboardEvent("keydown", { key, code, location, repeat, ctrlKey, metaKey, shiftKey, altKey, bubbles: true, cancelable: true, composed: true });
            if (!parent.dispatchEvent(copy))
                e.preventDefault();
        };
        el.addEventListener(RESTORE_FOCUS_EVENT, redirect);
        el.addEventListener("keydown", forward);
        return () => {
            el.removeEventListener(RESTORE_FOCUS_EVENT, redirect);
            el.removeEventListener("keydown", forward);
        };
    }, []);
    return box;
}
function DateBox({ isReadOnly, children }) {
    const m = useMessages();
    const box = useDesktopFocus();
    return (_jsxs("div", { ref: box, className: "relative", children: [_jsxs(Group, { className: cx(fieldBox({ isReadOnly }), focusWithin, "flex h-(--row-h) items-center gap-1 pl-2.5", isReadOnly ? "pr-8" : "pr-1"), children: [children, !isReadOnly && (_jsx(Button, { className: triggerClass, "aria-label": m.openCalendar, children: _jsx(Calendar, {}) }))] }), isReadOnly && _jsx(ReadOnlyLock, {})] }));
}
/** Volet du calendrier : surface des menus, rayon 12 px, ombre (D-328). */
function CalendarPopover({ children }) {
    return (_jsx(PopoverTopLayer, { children: _jsx(Popover, { placement: "bottom start", offset: 4, containerPadding: 8, className: "socle-box max-w-[calc(100vw-16px)] overflow-auto rounded-lg border border-line bg-surface-raised font-sans text-md text-fg shadow-md outline-none", children: _jsx(Dialog, { className: "outline-none", children: children }) }) }));
}
/** Message sous le champ : date trop tôt, trop tard, indisponible, plage inversée, ou message de Field (D-132). */
function dateError(v, m, min, max, label, requiredMessage) {
    const d = v.validationDetails;
    if (d?.rangeUnderflow && d.rangeOverflow)
        return m.dateRangeReversed;
    if (d?.rangeUnderflow && min)
        return m.dateTooEarly(formatLong(min, m.locale));
    if (d?.rangeOverflow && max)
        return m.dateTooLate(formatLong(max, m.locale));
    if (d?.badInput)
        return m.dateUnavailable;
    return errorText(v, m, "text", label, requiredMessage);
}
function DateHelp({ description, error, label, requiredMessage, min, max, }) {
    const m = useMessages();
    return (_jsxs(_Fragment, { children: [description && (_jsx(Text, { slot: "description", className: "socle-desc text-sm text-fg-3 group-data-invalid/field:hidden", children: description })), _jsx(FieldError, { className: "text-sm text-danger", children: (v) => error ?? dateError(v, m, min, max, label, requiredMessage) })] }));
}
function useBounds(minValue, maxValue, isDateUnavailable, granularity = "day") {
    const min = useMemo(() => toDateValue(minValue, granularity), [minValue, granularity]);
    const max = useMemo(() => toDateValue(maxValue, granularity), [maxValue, granularity]);
    const unavailable = useMemo(() => (isDateUnavailable ? (d) => isDateUnavailable(toIso(d)) : undefined), [isDateUnavailable]);
    return { min, max, unavailable };
}
export function DatePicker({ label, hideLabel, description, error, isRequired, requiredMessage, isReadOnly, granularity = "day", width = granularity === "minute" ? "md" : "sm", labelPlacement = "top", value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, ...rest }) {
    const m = useMessages();
    const { min, max, unavailable } = useBounds(minValue, maxValue, isDateUnavailable, granularity);
    return (_jsx(I18nProvider, { locale: m.locale, children: _jsxs(RACDatePicker, { ...defined(rest), ...defined({
                isRequired,
                isReadOnly,
                isInvalid: error ? true : undefined,
                value: value === undefined ? undefined : toDateValue(value, granularity),
                defaultValue: defaultValue === undefined ? undefined : toDateValue(defaultValue, granularity),
                minValue: min ?? undefined,
                maxValue: max ?? undefined,
                isDateUnavailable: unavailable,
                onChange: onChange ? (d) => onChange(d ? toIsoValue(d, granularity) : null) : undefined,
            }), granularity: granularity, shouldCloseOnSelect: true, className: labelPlacement === "side"
                ? cx(
                // Libellé à gauche, champ à droite (D-544) ; l'aide et l'erreur sous le champ, alignées à droite.
                "socle-box group/field grid w-full min-w-0 items-center gap-x-3 gap-y-1 font-sans text-md text-fg data-disabled:opacity-40", granularity === "minute" ? "grid-cols-[minmax(0,1fr)_15rem]" : "grid-cols-[minmax(0,1fr)_10rem]", "[&>:nth-child(n+3)]:col-start-2")
                : fieldRoot(width), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }), _jsx(DateBox, { isReadOnly: isReadOnly, children: _jsx(Segments, {}) }), _jsx(DateHelp, { description: description, error: error, label: label, requiredMessage: requiredMessage, min: min, max: max }), _jsx(CalendarPopover, { children: _jsx(SingleCalendar, { minValue: min, maxValue: max }) })] }) }));
}
/** Colonne des raccourcis : un clic fixe la plage et ferme le volet (D-007). */
function Presets({ presets }) {
    const m = useMessages();
    const state = useContext(DateRangePickerStateContext);
    const current = state?.value?.start && state.value.end ? `${toIso(state.value.start)}/${toIso(state.value.end)}` : "";
    return (_jsx("div", { role: "group", "aria-label": m.datePresets, className: "flex min-w-36 flex-col gap-0.5 border-r border-line p-1.5 max-tablet:flex-row max-tablet:flex-wrap max-tablet:border-r-0 max-tablet:border-b", children: presets.map((p) => {
            const on = `${p.value.start}/${p.value.end}` === current;
            return (_jsx(Button, { slot: null, "aria-pressed": on, className: cx(buttonReset, "flex h-(--row-h) cursor-default items-center rounded-md px-2.5 text-left text-md whitespace-nowrap text-fg", "data-hovered:bg-hover data-pressed:bg-selected", on && "bg-selected font-medium", focusRing), onPress: () => {
                    const start = toCalendarDate(p.value.start);
                    const end = toCalendarDate(p.value.end);
                    if (!state || !start || !end)
                        return;
                    state.setValue({ start, end });
                    state.close();
                }, children: p.label }, p.label));
        }) }));
}
export function DateRangePicker({ label, hideLabel, description, error, isRequired, requiredMessage, isReadOnly, width = "md", value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, presets, ...rest }) {
    const m = useMessages();
    const { min, max, unavailable } = useBounds(minValue, maxValue, isDateUnavailable);
    const toRange = (r) => {
        const start = toCalendarDate(r?.start);
        const end = toCalendarDate(r?.end);
        return start && end ? { start, end } : null;
    };
    return (_jsx(I18nProvider, { locale: m.locale, children: _jsxs(RACDateRangePicker, { ...defined(rest), ...defined({
                isRequired,
                isReadOnly,
                isInvalid: error ? true : undefined,
                value: value === undefined ? undefined : toRange(value),
                defaultValue: defaultValue === undefined ? undefined : toRange(defaultValue),
                minValue: min ?? undefined,
                maxValue: max ?? undefined,
                isDateUnavailable: unavailable,
                onChange: onChange
                    ? (r) => onChange(r ? { start: toIso(r.start), end: toIso(r.end) } : null)
                    : undefined,
            }), granularity: "day", shouldCloseOnSelect: true, className: fieldRoot(width), children: [_jsx(FieldLabel, { isRequired: isRequired, hidden: hideLabel, children: label }), _jsxs(DateBox, { isReadOnly: isReadOnly, children: [_jsx(Segments, { slot: "start" }), _jsx("span", { "aria-hidden": "true", className: "px-1 text-fg-3", children: "\u2013" }), _jsx(Segments, { slot: "end" })] }), _jsx(DateHelp, { description: description, error: error, label: label, requiredMessage: requiredMessage, min: min, max: max }), _jsx(CalendarPopover, { children: _jsxs("div", { className: "flex max-tablet:flex-col", children: [presets && presets.length > 0 && _jsx(Presets, { presets: presets }), _jsx(RangeCalendar, { minValue: min, maxValue: max })] }) })] }) }));
}
