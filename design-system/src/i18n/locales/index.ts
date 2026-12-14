/**
 * Langues des libellés internes (D-636). Une langue = un fichier de ce dossier, inscrit dans `LOCALES` ci-dessous.
 * Le français (`../messages.ts`) est la référence : chaque langue a exactement ses clés (vérifié par
 * Fondations/Langues). Ajouter une langue : docs/themes-et-langues.md.
 */
import { frenchMessages, type SocleMessages } from "../messages";
import { germanMessages } from "./de";
import { englishMessages } from "./en";
import { spanishMessages } from "./es";
import { italianMessages } from "./it";

/** Une langue proposée : son code, son nom dans sa propre langue, et ses libellés. */
interface LocaleEntry {
  id: string;
  label: string;
  messages: SocleMessages;
}

const LOCALES = [
  { id: "fr", label: "Français", messages: frenchMessages },
  { id: "en", label: "English", messages: englishMessages },
  { id: "es", label: "Español", messages: spanishMessages },
  { id: "it", label: "Italiano", messages: italianMessages },
  { id: "de", label: "Deutsch", messages: germanMessages },
] as const satisfies readonly LocaleEntry[];

/** Code d'une langue livrée par socle-ui. */
export type SocleLocale = (typeof LOCALES)[number]["id"];

/** Langues livrées, dans l'ordre où les proposer : code et nom dans la langue elle-même (« Deutsch »). */
export const SOCLE_LOCALES: ReadonlyArray<{ id: SocleLocale; label: string }> = LOCALES.map(({ id, label }) => ({ id, label }));

/** Vrai si `value` est le code d'une langue livrée. */
export function isSocleLocale(value: unknown): value is SocleLocale {
  return typeof value === "string" && LOCALES.some((l) => l.id === value);
}

/** Libellés complets d'une langue livrée. Un code inconnu rend le français. */
export function socleMessages(locale: string): SocleMessages {
  return LOCALES.find((l) => l.id === locale)?.messages ?? frenchMessages;
}
