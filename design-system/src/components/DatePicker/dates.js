/*
 * Conversion entre les dates de l'API (chaînes ISO « AAAA-MM-JJ », ou « AAAA-MM-JJTHH:mm » avec l'heure, D-483)
 * et les CalendarDate / CalendarDateTime de React Aria.
 * Module interne du dossier DatePicker.
 */
import { CalendarDate, CalendarDateTime, parseDate, parseDateTime } from "@internationalized/date";
/** Chaîne ISO → CalendarDate ; null si la chaîne est absente ou invalide. */
export function toCalendarDate(iso) {
    if (!iso)
        return null;
    try {
        return parseDate(iso);
    }
    catch {
        return null;
    }
}
/** CalendarDate (ou toute date React Aria) → chaîne ISO, jour seulement. */
export function toIso(date) {
    return new CalendarDate(date.year, date.month, date.day).toString();
}
/**
 * Chaîne ISO → date de la granularité du champ ; null si la chaîne est absente ou invalide (D-483).
 * Au jour, une heure éventuelle est ignorée ; à la minute, une date seule vaut 00:00.
 */
export function toDateValue(iso, granularity) {
    if (granularity === "day")
        return toCalendarDate(iso?.slice(0, 10));
    if (!iso)
        return null;
    try {
        return iso.length <= 10 ? toCalendarDateTime(parseDate(iso)) : toMinute(parseDateTime(iso));
    }
    catch {
        return null;
    }
}
/** Date et heure à la minute : secondes et millisecondes retirées. */
function toMinute(d) {
    return new CalendarDateTime(d.year, d.month, d.day, d.hour, d.minute);
}
function toCalendarDateTime(d) {
    return new CalendarDateTime(d.year, d.month, d.day, 0, 0);
}
const pad = (n) => String(n).padStart(2, "0");
/** Date React Aria → chaîne ISO de la granularité : « 2026-11-24 », ou « 2026-11-24T14:30 » comme `datetime-local` (D-483). */
export function toIsoValue(date, granularity) {
    if (granularity === "day")
        return toIso(date);
    const hour = "hour" in date ? date.hour : 0;
    const minute = "minute" in date ? date.minute : 0;
    return `${toIso(date)}T${pad(hour)}:${pad(minute)}`;
}
/** Date lisible dans la langue (« 24 novembre 2026 », avec l'heure si elle en a une : « 24 novembre 2026 à 14:30 »), pour les messages d'erreur. */
export function formatLong(date, locale) {
    if ("hour" in date) {
        return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(new Date(date.year, date.month - 1, date.day, date.hour, date.minute));
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(date.year, date.month - 1, date.day));
}
/** Mois et année du calendrier (« novembre 2026 »). */
export function formatMonthYear(date, locale) {
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(date.year, date.month - 1, 1));
}
