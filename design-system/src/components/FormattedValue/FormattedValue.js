import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Valeurs typées. Spec : FormattedValue.spec.md. Décisions : D-170 à D-172.
 * L'app déclare le type d'une donnée ; Socle fixe le format, l'alignement, la largeur et le tri.
 */
import { useCallback } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { Code } from "../Code/Code";
import { Link } from "../Link/Link";
import { Badge } from "../Badge/Badge";
const NUMERIC = new Set(["number", "money", "percent", "bytes", "duration"]);
const TEMPORAL = new Set(["date", "datetime", "relative"]);
/** Vide : `null`, `undefined`, `""`, liste vide (D-171). */
export function isEmptyValue(value) {
    return value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
}
function toNumber(value) {
    if (typeof value === "number")
        return Number.isFinite(value) ? value : null;
    if (typeof value === "string" && value.trim() !== "") {
        const n = Number(value);
        return Number.isFinite(n) ? n : null;
    }
    return null;
}
/** Date d'une valeur : `Date`, horodatage (secondes sous 10¹², sinon ms), `AAAA-MM-JJ` local, ISO. */
export function toDate(value) {
    let d = null;
    if (value instanceof Date)
        d = value;
    else if (typeof value === "number")
        d = new Date(Math.abs(value) < 1e12 ? value * 1000 : value);
    else if (typeof value === "string")
        d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
    return d && !Number.isNaN(d.getTime()) ? d : null;
}
const toBool = (value) => {
    if (value === true || value === 1 || value === "true" || value === "1")
        return true;
    if (value === false || value === 0 || value === "false" || value === "0")
        return false;
    return null;
};
const fixed = (decimals, max, min = 0) => decimals === undefined ? { minimumFractionDigits: min, maximumFractionDigits: max } : { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
const unit = (locale, n, u, decimals) => new Intl.NumberFormat(locale, { style: "unit", unit: u, unitDisplay: "short", ...fixed(decimals, 1) }).format(n);
function bytesText(n, locale, decimals) {
    const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"];
    let i = 0;
    let v = Math.abs(n);
    while (v >= 1000 && i < units.length - 1) {
        v /= 1000;
        i++;
    }
    return unit(locale, Math.sign(n) * v, units[i], i === 0 ? 0 : decimals);
}
function durationText(n, durationUnit, locale) {
    const total = Math.round(n * (durationUnit === "ms" ? 0.001 : durationUnit === "min" ? 60 : 1));
    if (total === 0)
        return unit(locale, 0, "second");
    const steps = [
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
        ["second", 1],
    ];
    let rest = Math.abs(total);
    const parts = [];
    for (const [u, size] of steps) {
        const q = Math.floor(rest / size);
        rest -= q * size;
        if (q > 0 || parts.length > 0)
            parts.push(q > 0 ? unit(locale, q, u) : "");
        if (parts.length === 2)
            break;
    }
    return (total < 0 ? "-" : "") + parts.filter(Boolean).join(" ");
}
function relativeText(date, locale, justNow) {
    const seconds = (date.getTime() - Date.now()) / 1000;
    const steps = [
        ["year", 31536000],
        ["month", 2592000],
        ["week", 604800],
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
    ];
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    for (const [u, size] of steps)
        if (Math.abs(seconds) >= size)
            return rtf.format(Math.round(seconds / size), u);
    return justNow;
}
/** Texte affiché d'une valeur, sans balise ; `""` si elle est vide. Fonction pure. */
export function formatValue(value, format, m) {
    if (isEmptyValue(value))
        return "";
    const type = format.type ?? "text";
    const locale = m.locale;
    const raw = Array.isArray(value) ? value.map(String).join(", ") : String(value);
    if (NUMERIC.has(type)) {
        const n = toNumber(value);
        if (n === null)
            return raw;
        switch (type) {
            case "money":
                return new Intl.NumberFormat(locale, { style: "currency", currency: format.currency ?? "EUR", signDisplay: "negative", ...(format.decimals !== undefined ? fixed(format.decimals, 2) : {}) }).format(n);
            case "percent":
                return new Intl.NumberFormat(locale, { style: "percent", signDisplay: "negative", ...fixed(format.decimals, 1) }).format(n);
            case "bytes":
                return bytesText(n, locale, format.decimals);
            case "duration":
                return durationText(n, format.durationUnit, locale);
            default:
                // Une valeur arrondie à zéro s'affiche « 0 », pas « -0 ».
                return new Intl.NumberFormat(locale, { signDisplay: "negative", ...fixed(format.decimals, 2) }).format(n);
        }
    }
    if (TEMPORAL.has(type)) {
        const d = toDate(value);
        if (!d)
            return raw;
        if (type === "relative")
            return relativeText(d, locale, m.justNow);
        return new Intl.DateTimeFormat(locale, { dateStyle: "medium", ...(type === "datetime" ? { timeStyle: "short" } : {}) }).format(d);
    }
    if (type === "boolean") {
        const b = toBool(value);
        return b === null ? raw : b ? m.yes : m.no;
    }
    if (type === "status")
        return format.statuses?.[raw]?.label ?? raw;
    return raw;
}
/** `(value, format) => string` : le texte affiché, dans la langue de SocleProvider. */
export function useFormatValue() {
    const m = useMessages();
    return useCallback((value, format = {}) => formatValue(value, format, m), [m]);
}
/**
 * Clé de tri (D-172) : nombre, horodatage, 0/1 pour un booléen ; sinon `null`,
 * et l'appelant compare le texte affiché. Une valeur vide rend toujours `null`.
 */
export function valueSortKey(value, format = {}) {
    if (isEmptyValue(value))
        return null;
    const type = format.type ?? "text";
    if (NUMERIC.has(type))
        return toNumber(value);
    if (TEMPORAL.has(type))
        return toDate(value)?.getTime() ?? null;
    if (type === "boolean") {
        const b = toBool(value);
        return b === null ? null : Number(b);
    }
    return null;
}
/** Alignement et largeur de colonne d'un type (D-172). Sans largeur : la place restante. */
export function valueLayout(type = "text") {
    const widths = {
        number: 110,
        money: 130,
        percent: 90,
        bytes: 90,
        date: 120,
        datetime: 160,
        relative: 130,
        duration: 100,
        boolean: 80,
        status: 140,
        code: 140,
    };
    const width = widths[type];
    return { align: NUMERIC.has(type) || TEMPORAL.has(type) ? "end" : "start", ...(width ? { width } : {}) };
}
/** Le type a un rendu propre (badge, lien, code) et pas seulement un texte. */
export function isRichValue(type = "text") {
    return type === "status" || type === "email" || type === "url" || type === "code";
}
/** « — » lu « vide » (D-171). */
export function EmptyValue() {
    const m = useMessages();
    return (_jsxs("span", { className: "text-fg-3", children: [_jsx("span", { "aria-hidden": true, children: "\u2014" }), _jsx("span", { className: "sr-only", children: m.emptyValue })] }));
}
/** Une donnée affichée d'après son type (D-170). */
export function FormattedValue({ value, ...format }) {
    const m = useMessages();
    if (isEmptyValue(value))
        return _jsx(EmptyValue, {});
    const type = format.type ?? "text";
    const text = formatValue(value, format, m);
    switch (type) {
        case "status": {
            const s = format.statuses?.[String(value)];
            return _jsx(Badge, { tone: s?.tone ?? "neutral", children: text });
        }
        case "email":
            return _jsx(Link, { href: `mailto:${String(value)}`, children: text });
        case "url":
            return _jsx(Link, { href: String(value), children: text });
        case "code":
            return _jsx(Code, { children: text });
        case "longtext":
            return _jsx("span", { className: "whitespace-pre-line", children: text });
        default: {
            if (TEMPORAL.has(type)) {
                const d = toDate(value);
                return d ? _jsx("time", { dateTime: d.toISOString(), children: text }) : text;
            }
            if (NUMERIC.has(type))
                return _jsx("span", { className: "tabular-nums", children: text });
            return text;
        }
    }
}
