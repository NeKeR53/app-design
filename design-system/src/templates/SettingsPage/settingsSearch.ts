/*
 * Recherche des Réglages (D-826) : la règle seule, sans rendu. Une rubrique, puis ses réglages trouvés.
 * Module interne de SettingsPage.
 */
import { norm } from "../../lib/results";
import type { SettingsCategory, SettingsGroup, SettingsSearchEntry } from "./SettingsPage";

/** Un réglage qu'on peut trouver : donné par l'app, ou lu dans les sections de la rubrique. */
export interface FoundSetting extends SettingsSearchEntry {
  /** Section qui porte le réglage, quand il vient des sections. */
  section?: string;
}

export interface SettingsHit {
  category: SettingsCategory;
  /** Le nom de la rubrique contient le texte. */
  isNamed: boolean;
  /** Réglages trouvés, six au plus. */
  entries: FoundSetting[];
}

/** Réglages montrés sous une rubrique. */
const MAX_ENTRIES = 6;

/** Réglages d'une rubrique : ceux de l'app d'abord, puis les titres et les libellés de ses sections, sans doublon. */
export function settingsOf(category: SettingsCategory): FoundSetting[] {
  const out: FoundSetting[] = [];
  const seen = new Set([norm(category.label)]);
  const add = (entry: FoundSetting) => {
    const key = norm(entry.label);
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(entry);
  };
  category.searchEntries?.forEach(add);
  for (const section of category.sections) {
    const place = { section: section.id, ...(section.tab ? { tab: section.tab } : {}) };
    if (section.title) add({ id: section.id, label: section.title, ...place });
    for (const setting of section.settings ?? []) add({ id: setting.id, label: setting.type === "item" && setting.detail ? `${setting.label} · ${setting.detail}` : setting.label, ...place });
  }
  return out;
}

/** Chaque mot tapé commence un mot du texte ; à partir de quatre lettres, il peut aussi être au milieu. */
export function matchesWords(query: string, words: readonly string[]): boolean {
  const text = norm(words.join(" "));
  const parts = text.split(/[^\p{L}\p{N}]+/u);
  return norm(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => parts.some((part) => part.startsWith(word)) || (word.length > 3 && text.includes(word)));
}

/** Rubriques trouvées : celles dont le nom répond, puis celles qui ont un réglage, puis celles d'un mot-clé (D-826). */
export function searchSettings(groups: SettingsGroup[], query: string): SettingsHit[] {
  if (!query.trim()) return [];
  const hits: (SettingsHit & { rank: number })[] = [];
  for (const category of groups.flatMap((g) => g.categories)) {
    const isNamed = matchesWords(query, [category.label]);
    const entries = settingsOf(category)
      .filter((e) => matchesWords(query, [e.label, ...(e.keywords ?? [])]))
      .slice(0, MAX_ENTRIES);
    if (isNamed || entries.length > 0 || matchesWords(query, category.keywords ?? [])) hits.push({ category, isNamed, entries, rank: isNamed ? 0 : entries.length > 0 ? 1 : 2 });
  }
  return hits.sort((a, b) => a.rank - b.rank).map(({ category, isNamed, entries }) => ({ category, isNamed, entries }));
}
