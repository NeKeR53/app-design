import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/*
 * Gabarit des réglages. Spec : SettingsPage.spec.md (D-015, D-200 à D-209, D-451 à D-453, D-463).
 * L'app décrit ses rubriques et ses réglages par des données ; le gabarit dessine les contrôles,
 * applique chaque changement tout de suite (D-007) et rétablit la valeur en cas d'échec.
 */
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Button } from "../../components/Button/Button";
import { Code } from "../../components/Code/Code";
import { DropdownMenu, MenuFooterItem, PinnedMenu } from "../../components/DropdownMenu/DropdownMenu";
import { IconButton } from "../../components/IconButton/IconButton";
import { RadioButtonGroup } from "../../components/RadioButtonGroup/RadioButtonGroup";
import { SearchInput } from "../../components/SearchInput/SearchInput";
import { Select } from "../../components/Select/Select";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { Badge } from "../../components/Badge/Badge";
import { Toggle } from "../../components/Toggle/Toggle";
import { TextInput } from "../../components/TextInput/TextInput";
import { ChevronLeft, ChevronRight, ExternalArrow, RotateCcw } from "../../icons";
import { useConfirmFn } from "../../lib/confirm";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { CenterMessage, RetryButton, norm } from "../../lib/results";
import { ActionBar, confirmRequest } from "../../patterns/ActionBar/ActionBar";
import { formatShortcut, isUsableShortcut, shortcutFromEvent } from "../../lib/shortcut";
import { useMessages, useNotify, useSocle, useStoredState } from "../../provider/SocleProvider";
/* ---------- Règles pures ---------- */
/** Une rubrique reste si son libellé, ses mots-clés, un titre de section ou un libellé de réglage contient le texte (D-202). */
export function matchesCategory(category, text) {
    const q = norm(text.trim());
    if (!q)
        return true;
    const words = [
        category.label,
        ...(category.keywords ?? []),
        ...category.sections.flatMap((s) => [s.title ?? "", ...(s.settings ?? []).map((r) => r.label)]),
    ];
    return words.some((w) => norm(w).includes(q));
}
/** Les groupes filtrés ; un groupe vide disparaît (D-202). */
export function filterGroups(groups, text) {
    return groups
        .map((g) => ({ ...g, categories: g.categories.filter((c) => matchesCategory(c, text)) }))
        .filter((g) => g.categories.length > 0);
}
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/\S+$/;
function errorText(error) {
    if (error instanceof Error && error.message)
        return error.message;
    if (typeof error === "string" && error)
        return error;
    return undefined;
}
/* ---------- Application immédiate (D-204) ---------- */
/** Valeur affichée : suit la valeur de l'app, change tout de suite, revient si l'enregistrement échoue. */
function useApplied(value, onChange) {
    const m = useMessages();
    const notify = useNotify();
    const [shown, setShown] = useState(value);
    const [source, setSource] = useState(value);
    // Dernière valeur enregistrée, et numéro du dernier envoi : les réponses peuvent
    // arriver dans le désordre quand l'utilisateur change vite plusieurs fois.
    const saved = useRef(value);
    const sent = useRef(0);
    const settled = useRef(0);
    if (!Object.is(value, source)) {
        setSource(value);
        saved.current = value;
        // Pendant un envoi, la valeur affichée reste celle que l'utilisateur a choisie.
        if (settled.current === sent.current)
            setShown(value);
    }
    const apply = async (next) => {
        const id = ++sent.current;
        setShown(next);
        try {
            await onChange(next);
            if (id === sent.current)
                saved.current = next;
        }
        catch (error) {
            // Seul l'échec du dernier envoi rétablit la dernière valeur enregistrée.
            if (id === sent.current)
                setShown(saved.current);
            const description = errorText(error);
            notify({ tone: "danger", title: m.settingNotSaved, ...(description ? { description } : {}) });
            return false;
        }
        finally {
            settled.current = Math.max(settled.current, id);
        }
        return true;
    };
    return [shown, apply];
}
/* ---------- Lignes (D-203) ---------- */
function Row({ setting, title, below, control, wraps, stack, narrow, status, }) {
    const id = useId();
    if (stack) {
        return (_jsxs("div", { "data-setting": setting.id, className: "flex flex-col gap-2.5 border-b border-line py-(--setting-py)", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("div", { id: `${id}-label`, className: "flex flex-wrap items-center gap-1.5 text-md text-fg [overflow-wrap:anywhere]", children: title ?? setting.label }), setting.description && (_jsx("div", { id: `${id}-desc`, className: "max-w-[72ch] text-sm text-fg-2", children: setting.description }))] }), control] }));
    }
    if (status !== undefined) {
        return (_jsxs("div", { "data-setting": setting.id, className: "col-span-full grid grid-cols-subgrid items-center border-b border-line py-(--setting-py)", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("div", { id: `${id}-label`, className: "flex flex-wrap items-center gap-1.5 text-md text-fg [overflow-wrap:anywhere]", children: title ?? setting.label }), setting.description && (_jsx("div", { id: `${id}-desc`, className: "max-w-[72ch] text-sm text-fg-2", children: setting.description }))] }), _jsx("div", { "data-status-cell": true, className: "flex min-w-0 items-center text-sm", children: status }), _jsx("div", { className: "flex items-center justify-end", children: control })] }));
    }
    return (_jsxs("div", { "data-setting": setting.id, className: cx("flex items-center gap-4 border-b border-line py-(--setting-py)", wraps && narrow && "flex-wrap"), children: [_jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("div", { id: `${id}-label`, className: "flex flex-wrap items-center gap-1.5 text-md text-fg [overflow-wrap:anywhere]", children: title ?? setting.label }), setting.description && (_jsx("div", { id: `${id}-desc`, className: "max-w-[72ch] text-sm text-fg-2", children: setting.description })), below] }), _jsx("div", { className: cx("flex shrink-0 items-center", wraps && narrow && "w-full [&>*]:w-full"), children: control })] }));
}
function SwitchRow({ setting, narrow }) {
    const [on, apply] = useApplied(setting.value, setting.onChange);
    return (_jsx(Row, { setting: setting, narrow: narrow, control: _jsx(Toggle, { hideLabel: true, isSelected: on, onChange: (v) => void apply(v), ...(setting.isDisabled ? { isDisabled: true } : {}), children: setting.label }) }));
}
function SelectRow({ setting, narrow }) {
    const [value, apply] = useApplied(setting.value, setting.onChange);
    return (_jsx(Row, { setting: setting, narrow: narrow, wraps: true, control: _jsx(Select, { label: setting.label, hideLabel: true, width: narrow ? "full" : (setting.width ?? "md"), options: setting.options, value: value, onChange: (id) => {
                if (id !== null && id !== value)
                    void apply(id);
            }, ...(setting.isDisabled ? { isDisabled: true } : {}) }) }));
}
function TextRow({ setting, narrow }) {
    const m = useMessages();
    const [saved, apply] = useApplied(setting.value, setting.onChange);
    const [draft, setDraft] = useState(saved);
    const [error, setError] = useState(null);
    const [source, setSource] = useState(saved);
    if (saved !== source) {
        setSource(saved);
        setDraft(saved);
        setError(null);
    }
    const check = (text) => {
        if (!text)
            return setting.isRequired ? m.requiredField : null;
        if (setting.inputType === "email" && !EMAIL.test(text))
            return m.invalidEmail;
        if (setting.inputType === "url" && !URL_RE.test(text))
            return m.invalidUrl;
        return setting.validate?.(text) ?? null;
    };
    const commit = () => {
        const text = draft.trim();
        if (text === saved) {
            setDraft(saved);
            setError(null);
            return;
        }
        const problem = check(text);
        setError(problem);
        if (!problem)
            void apply(text);
    };
    const onKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            commit();
        }
        else if (e.key === "Escape" && (draft !== saved || error)) {
            // Premier Échap : rétablit la valeur ; le suivant ferme la modale.
            e.stopPropagation();
            e.preventDefault();
            setDraft(saved);
            setError(null);
        }
    };
    return (_jsx(Row, { setting: setting, narrow: narrow, wraps: true, control: _jsx("div", { onKeyDown: onKeyDown, className: "flex", children: _jsx(TextInput, { label: setting.label, hideLabel: true, width: narrow ? "full" : (setting.width ?? "md"), type: setting.inputType ?? "text", value: draft, onChange: (v) => {
                    setDraft(v);
                    if (error)
                        setError(null);
                }, onBlur: commit, ...(error ? { error } : {}), ...(setting.placeholder ? { placeholder: setting.placeholder } : {}), ...(setting.isDisabled ? { isDisabled: true } : {}) }) }) }));
}
function ActionRow({ setting, narrow }) {
    const m = useMessages();
    const confirm = useConfirmFn();
    const notify = useNotify();
    const [pending, setPending] = useState(false);
    const { action } = setting;
    const run = async () => {
        if (pending || action.isDisabled)
            return;
        const request = confirmRequest(action, m.confirmQuestion);
        if (request && !(await confirm(request)))
            return;
        setPending(true);
        try {
            await action.onPress?.();
        }
        catch (error) {
            const description = errorText(error);
            notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
        }
        finally {
            setPending(false);
        }
    };
    if (action.isHidden)
        return null;
    return (_jsx(Row, { setting: setting, narrow: narrow, control: _jsx(Button, { isPending: pending, isDisabled: Boolean(action.isDisabled || setting.isDisabled), onPress: () => void run(), ...(action.icon ? { icon: action.icon } : {}), children: action.label }) }));
}
function ItemRow({ setting, narrow, statusColumn = false }) {
    const m = useMessages();
    const notify = useNotify();
    const tagCount = setting.tags?.length ?? 0;
    useEffect(() => {
        if (statusColumn && tagCount > 1)
            console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${tagCount} étiquettes ; la colonne d'état en montre une, la plus grave, en premier (D-454, D-456).`);
    }, [statusColumn, tagCount, setting.label]);
    const first = setting.tags?.[0];
    // Colonne d'état (D-456) : une étiquette, à droite, avant les actions.
    const inColumn = statusColumn && !narrow;
    return (_jsx(Row, { setting: setting, narrow: narrow, ...(inColumn ? { status: first ? _jsx(Badge, { tone: first.tone ?? "neutral", children: first.label }) : null } : {}), title: _jsxs(_Fragment, { children: [_jsx("span", { children: setting.label }), setting.code && _jsx(Code, { children: setting.code })] }), below: !inColumn && setting.tags?.length ? (_jsx("div", { className: "mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-sm", children: setting.tags.map((t) => (_jsx(Badge, { tone: t.tone ?? "neutral", children: t.label }, t.label))) })) : undefined, control: setting.actions?.length ? (_jsx(ActionBar, { actions: setting.actions, zone: "row", subject: setting.label, onError: (_a, error) => {
                const description = errorText(error);
                notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
            } })) : null }));
}
function InfoRow({ setting, narrow }) {
    return _jsx(Row, { setting: setting, narrow: narrow, control: setting.isCode ? _jsx(Code, { children: setting.value }) : _jsx("span", { className: "text-fg-2", children: setting.value }) });
}
function ChoiceRow({ setting, narrow }) {
    const [value, apply] = useApplied(setting.value, setting.onChange);
    const count = setting.options.length;
    useEffect(() => {
        if (count < 2 || count > 5)
            console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${count} choix ; « choice » en prend 2 à 5, sinon « select » (D-451).`);
    }, [count, setting.label]);
    return (_jsx(Row, { setting: setting, narrow: narrow, stack: true, control: _jsx(RadioButtonGroup, { label: setting.label, hideLabel: true, value: value, onChange: (id) => {
                if (id !== value)
                    void apply(id);
            }, ...(setting.isDisabled ? { isDisabled: true } : {}), children: setting.options.map((o) => (_jsx(RadioButtonGroup.Option, { value: o.id, ...(o.description ? { description: o.description } : {}), ...(o.isDisabled ? { isDisabled: true } : {}), children: o.label }, o.id))) }) }));
}
const isSectioned = (options) => options.length > 0 && "options" in options[0];
function menuSections(options) {
    return isSectioned(options) ? options : [{ options }];
}
/** Pastille à cadre (D-452) : texte de `ChatOptionButton`, cadre de champ, sans chevron. */
const pillClass = cx(buttonReset, "inline-flex h-(--btn-h-sm) max-w-60 min-w-0 shrink-0 cursor-default items-center rounded-md border border-line-strong bg-surface px-2 font-sans text-sm whitespace-nowrap text-fg", "transition-colors duration-[var(--dur-fast)] ease-standard", "data-hovered:bg-hover aria-expanded:bg-hover data-disabled:opacity-40 data-disabled:data-hovered:bg-surface", focusRing);
function SelectPart({ part, isDisabled }) {
    const m = useMessages();
    const [value, apply] = useApplied(part.value, part.onChange);
    const sections = menuSections(part.options);
    const all = sections.flatMap((s) => s.options);
    if (all.length === 0)
        return null;
    const text = all.find((o) => o.id === value)?.label ?? part.placeholder ?? m.choose;
    return (_jsxs(PinnedMenu, { label: part.label, placement: "bottom end", trigger: _jsx(RACButton, { "aria-label": `${text} : ${part.label}`, isDisabled: isDisabled, className: pillClass, children: _jsx("span", { className: "min-w-0 truncate", children: text }) }), children: [sections.map((s, i) => (_jsxs(Fragment, { children: [i > 0 && _jsx(DropdownMenu.Separator, {}), _jsx(DropdownMenu.Section, { ...(s.title ? { title: s.title } : {}), selectionMode: "single", selectedKeys: value === null ? [] : [value], onSelectionChange: (keys) => {
                            const next = [...keys][0];
                            if (next !== undefined && String(next) !== value)
                                void apply(String(next));
                        }, children: s.options.map((o) => (_jsx(DropdownMenu.Item, { id: o.id, label: o.label, ...(o.disabledReason ? { disabledReason: o.disabledReason } : o.isDisabled ? { isDisabled: true } : {}) }, o.id))) })] }, s.title ?? i))), part.footerAction && _jsx(MenuFooterItem, { label: part.footerAction.label, onAction: part.footerAction.onPress })] }));
}
function SelectsRow({ setting, narrow }) {
    const count = setting.selects.length;
    useEffect(() => {
        if (count < 1 || count > 2)
            console.warn(`[socle-ui] SettingsPage : la ligne « ${setting.label} » a ${count} parties ; « selects » en prend 1 ou 2 (D-452).`);
    }, [count, setting.label]);
    return (_jsx(Row, { setting: setting, narrow: narrow, wraps: true, control: _jsx("div", { role: "group", "aria-label": setting.label, className: "flex min-w-0 flex-wrap items-center gap-1", children: setting.selects.slice(0, 2).map((p) => (_jsx(SelectPart, { part: p, isDisabled: Boolean(setting.isDisabled) }, p.id))) }) }));
}
/** Saisie d'un raccourci : un clic, puis les touches (D-463). */
function ShortcutRow({ setting, narrow }) {
    const m = useMessages();
    const { isMac } = useSocle();
    const [value, apply] = useApplied(setting.value, setting.onChange);
    const [recording, setRecording] = useState(false);
    const [problem, setProblem] = useState(null);
    const hintId = useId();
    const stop = () => {
        setRecording(false);
        setProblem(null);
    };
    const latest = useRef({ setting, value, apply });
    latest.current = { setting, value, apply };
    // Pendant la saisie, aucune touche ne va plus loin : ni raccourci de l'app, ni fermeture de la modale.
    useEffect(() => {
        if (!recording)
            return;
        const swallow = (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
        };
        const onKeyDown = (e) => {
            const bare = !e.metaKey && !e.ctrlKey && !e.altKey;
            // Tab quitte la saisie : le clavier n'est jamais piégé.
            if (e.key === "Tab" && bare)
                return stop();
            swallow(e);
            if (e.repeat || e.isComposing)
                return;
            const { setting: row, value: current, apply: save } = latest.current;
            if (e.key === "Escape" && bare)
                return stop();
            if ((e.key === "Backspace" || e.key === "Delete") && bare) {
                stop();
                if (current !== null)
                    void save(null);
                return;
            }
            const pressed = shortcutFromEvent(e, isMac);
            if (!pressed)
                return;
            if (!isUsableShortcut(pressed))
                return setProblem(m.shortcutNeedsModifier(formatShortcut("Mod", isMac, m)));
            const other = pressed === current ? null : row.usedBy?.(pressed);
            if (other)
                return setProblem(m.shortcutUsedBy(other));
            stop();
            if (pressed !== current)
                void save(pressed);
        };
        window.addEventListener("keydown", onKeyDown, true);
        window.addEventListener("keyup", swallow, true);
        return () => {
            window.removeEventListener("keydown", onKeyDown, true);
            window.removeEventListener("keyup", swallow, true);
        };
    }, [recording, isMac, m]);
    const shown = value ? formatShortcut(value, isMac, m) : m.shortcutNone;
    const text = recording ? m.shortcutRecording : shown;
    const changed = setting.defaultValue !== undefined && value !== setting.defaultValue;
    return (_jsx(Row, { setting: setting, narrow: narrow, wraps: true, below: recording ? (_jsx("div", { id: hintId, role: "status", className: cx("max-w-[72ch] text-sm", problem ? "text-danger" : "text-fg-3"), children: problem ?? m.shortcutHint })) : undefined, control: _jsxs("div", { className: "flex items-center gap-1", children: [changed && !recording && (_jsx(IconButton, { icon: _jsx(RotateCcw, {}), label: m.shortcutReset(setting.label), ...(setting.isDisabled ? { isDisabled: true } : {}), onPress: () => void apply(setting.defaultValue ?? null) })), _jsx(RACButton, { "aria-label": `${text} : ${m.shortcutChange(setting.label)}`, ...(recording ? { "aria-describedby": hintId } : {}), isDisabled: Boolean(setting.isDisabled), onPress: () => (recording ? stop() : setRecording(true)), onBlur: stop, "data-recording": recording || undefined, className: cx(recording ? pillClass.replace("border-line-strong", "border-accent") : pillClass, "min-w-24 justify-center", recording && "text-fg-2", !recording && !value && "text-fg-3"), children: text })] }) }));
}
function SettingLine({ setting, narrow, statusColumn }) {
    switch (setting.type) {
        case "switch":
            return _jsx(SwitchRow, { setting: setting, narrow: narrow });
        case "select":
            return _jsx(SelectRow, { setting: setting, narrow: narrow });
        case "text":
            return _jsx(TextRow, { setting: setting, narrow: narrow });
        case "action":
            return _jsx(ActionRow, { setting: setting, narrow: narrow });
        case "item":
            return _jsx(ItemRow, { setting: setting, narrow: narrow, statusColumn: statusColumn ?? false });
        case "info":
            return _jsx(InfoRow, { setting: setting, narrow: narrow });
        case "choice":
            return _jsx(ChoiceRow, { setting: setting, narrow: narrow });
        case "selects":
            return _jsx(SelectsRow, { setting: setting, narrow: narrow });
        case "shortcut":
            return _jsx(ShortcutRow, { setting: setting, narrow: narrow });
    }
}
/* ---------- Contenu (D-207, D-209) ---------- */
/** Ligne de squelette : libellé, description, contrôle (D-209, D-453). */
function SkeletonLine({ width }) {
    return (_jsxs("div", { className: "flex items-center gap-4 border-b border-line py-4", children: [_jsxs("div", { className: "flex flex-1 flex-col gap-2", children: [_jsx(Skeleton, { width: `${width}%` }), _jsx(Skeleton, { width: `${width - 20}%`, height: 8 })] }), _jsx(Skeleton, { shape: "rect", width: 120, height: 20 })] }));
}
function Section({ section, narrow }) {
    const m = useMessages();
    const notify = useNotify();
    const settings = section.settings ?? [];
    const hasHead = Boolean(section.title || section.description || section.actions?.length);
    return (_jsxs("section", { className: "mt-7 first:mt-4", "aria-label": section.title, children: [hasHead && (_jsxs("div", { className: "flex items-start gap-3 border-b border-line pb-2", children: [_jsxs("div", { className: "min-w-0 flex-1", children: [section.title && _jsx("h3", { className: "m-0 text-md font-heading text-fg", children: section.title }), section.description && _jsx("p", { className: "m-0 mt-0.5 max-w-[72ch] text-sm text-fg-2", children: section.description })] }), section.actions?.length ? (_jsx(ActionBar, { actions: section.actions, zone: "section", ...(section.title ? { subject: section.title } : {}), onError: (_a, error) => {
                            const description = errorText(error);
                            notify({ tone: "danger", title: m.actionFailed, ...(description ? { description } : {}) });
                        } })) : null] })), section.isLoading ? (_jsx(SkeletonGroup, { label: m.loadingSettings, children: [45, 60, 50].map((w, i) => (_jsx(SkeletonLine, { width: w }, i))) })) : (_jsxs(_Fragment, { children: [section.statusColumn && !narrow ? (_jsx("div", { className: "grid grid-cols-[minmax(0,1fr)_max-content_max-content] gap-x-4", children: settings.map((s) => s.type === "item" ? (_jsx(SettingLine, { setting: s, narrow: narrow, statusColumn: true }, s.id)) : (_jsx("div", { className: "col-span-full min-w-0", children: _jsx(SettingLine, { setting: s, narrow: narrow }) }, s.id))) })) : (settings.map((s) => _jsx(SettingLine, { setting: s, narrow: narrow, statusColumn: section.statusColumn ?? false }, s.id))), settings.length === 0 && section.emptyMessage && !section.content && (_jsx("p", { className: "m-0 border-b border-line py-3 text-sm text-fg-3", children: section.emptyMessage })), section.content && _jsx("div", { className: "mt-3", children: section.content })] }))] }));
}
function CategoryBody({ category, narrow }) {
    const m = useMessages();
    if (category.hasError) {
        return (_jsx("div", { className: "py-12", children: _jsx(CenterMessage, { alert: true, title: m.settingsLoadError, text: m.settingsLoadErrorText, action: _jsx(RetryButton, { onRetry: category.onRetry }) }) }));
    }
    if (category.isLoading) {
        return (_jsx("div", { className: "mt-4", children: _jsx(SkeletonGroup, { label: m.loadingSettings, children: [40, 70, 55, 65].map((w, i) => (_jsx(SkeletonLine, { width: w }, i))) }) }));
    }
    return (_jsx(_Fragment, { children: category.sections.map((s) => (_jsx(Section, { section: s, narrow: narrow }, s.id))) }));
}
/* ---------- Navigation (D-201, D-202) ---------- */
const navItem = cx("socle-btn flex h-(--row-h) w-full min-w-0 shrink-0 cursor-default items-center gap-2 rounded-md px-2 text-left text-md text-fg-2 outline-none select-none", "hover:bg-hover hover:text-fg aria-[current=page]:bg-selected aria-[current=page]:text-fg", "focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid");
/** Largeur du gabarit : la requête de conteneur de D-208. */
function useNarrow(ref, limit = 640) {
    const [narrow, setNarrow] = useState(false);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const update = () => {
            const w = el.getBoundingClientRect().width;
            setNarrow(w > 0 && w < limit);
        };
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
    }, [ref, limit]);
    return narrow;
}
/** Gabarit des réglages : navigation par rubriques et lignes à application immédiate (D-015, D-200). */
export function SettingsPage({ groups, selectedId, onSelectionChange, footerLink }) {
    const m = useMessages();
    const titleId = useId();
    const rootRef = useRef(null);
    const contentRef = useRef(null);
    const narrow = useNarrow(rootRef);
    const [stored, setStored] = useStoredState("settings:category", null);
    const [query, setQuery] = useState("");
    const [view, setView] = useState("nav");
    const all = groups.flatMap((g) => g.categories);
    const pick = (id) => (id ? all.find((c) => c.id === id) : undefined);
    const current = pick(selectedId) ?? pick(stored) ?? all[0];
    const shownGroups = filterGroups(groups, query);
    const open = (id) => {
        setView("content");
        if (id === current?.id)
            return;
        if (selectedId === undefined)
            setStored(id);
        onSelectionChange?.(id);
    };
    // Changer de rubrique remonte le contenu en haut (D-207).
    useEffect(() => {
        contentRef.current?.scrollTo?.({ top: 0 });
    }, [current?.id]);
    const onSearchKey = (e) => {
        if (e.key !== "Enter" || !(e.target instanceof HTMLInputElement))
            return;
        const first = filterGroups(groups, e.target.value)[0]?.categories[0];
        if (first)
            open(first.id);
    };
    const showNav = !narrow || view === "nav";
    const showContent = !narrow || view === "content";
    return (_jsxs("div", { ref: rootRef, "data-socle-immediate": "", className: cx("socle-box flex h-full min-h-0 w-full font-sans text-md text-fg", !narrow && "grid grid-cols-[var(--settings-nav-w)_minmax(0,1fr)]"), children: [showNav && (_jsxs("nav", { "aria-label": m.settingsSections, className: cx("socle-focus-scroll flex min-h-0 min-w-0 flex-col gap-0.5 overflow-auto px-2 py-3", narrow ? "w-full bg-surface" : "border-r border-line bg-surface-side"), children: [_jsx("div", { className: "mb-2.5 min-w-0 shrink-0 [&_[role=search]]:w-full", onKeyDown: onSearchKey, children: _jsx(SearchInput, { label: m.settingsSearchScope, onChange: (c) => setQuery(c.text) }) }), shownGroups.length === 0 && _jsx("p", { className: "m-0 px-2 py-1.5 text-sm text-fg-3", children: m.noSettingsFound }), shownGroups.map((g, i) => (_jsxs(Fragment, { children: [i > 0 && _jsx("hr", { "aria-hidden": true, className: "mx-2 my-2 shrink-0 border-0 border-t border-line" }), _jsxs("div", { role: "group", "aria-label": g.title, className: "flex flex-col gap-0.5", children: [g.title && _jsx("div", { className: "px-2 pt-1.5 pb-0.5 text-sm font-medium text-fg-3", children: g.title }), g.categories.map((c) => (_jsxs("button", { type: "button", "data-category": c.id, "aria-current": c.id === current?.id && !narrow ? "page" : undefined, onClick: () => open(c.id), className: cx(navItem, narrow && "h-11"), children: [_jsx("span", { "aria-hidden": true, className: "flex size-4 shrink-0 items-center justify-center [&_svg]:size-4", children: c.icon }), _jsx("span", { className: "min-w-0 flex-1 truncate", children: c.label }), narrow && _jsx(ChevronRight, { size: 16, className: "shrink-0 text-fg-3" })] }, c.id)))] })] }, g.id))), footerLink && (_jsx("div", { className: "mt-auto shrink-0 pt-2", children: _jsxs("a", { href: footerLink.href, target: "_blank", rel: "noopener noreferrer", className: cx(navItem, "text-sm no-underline"), children: [_jsx("span", { className: "min-w-0 flex-1 truncate", children: footerLink.label }), _jsx(ExternalArrow, { size: 14, className: "shrink-0" })] }) }))] })), showContent && current && (_jsxs("section", { ref: contentRef, "aria-labelledby": titleId, className: cx("socle-focus-scroll min-h-0 min-w-0 flex-1 overflow-auto pb-8", narrow ? "px-4 pt-3" : "px-(--settings-pad) pt-5"), children: [_jsxs("h2", { id: titleId, className: "m-0 flex items-center gap-1.5 text-lg font-heading [overflow-wrap:anywhere]", children: [narrow && _jsx(IconButton, { icon: _jsx(ChevronLeft, {}), label: m.backToSections, onPress: () => setView("nav") }), current.label] }), _jsx(CategoryBody, { category: current, narrow: narrow })] }))] }));
}
