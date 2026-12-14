/**
 * Thèmes prêts (D-633). Un thème = un fichier de données dans ce dossier, inscrit dans la liste ci-dessous.
 * Ajouter un thème : docs/themes-et-langues.md. Les tests (Fondations/Thèmes prêts) vérifient chaque thème inscrit.
 */
import type { SocleTheme } from "../provider/theme";
import type { SocleMessages, SocleThemePresetNames } from "../i18n/messages";
import { ardoise } from "./ardoise";
import { contrasteEleve } from "./contraste-eleve";
import { foret } from "./foret";
import { neutre } from "./neutre";
import { sable } from "./sable";

/** Thèmes prêts, dans l'ordre où les proposer. Le premier, Neutre, est le rendu de base. */
export const SOCLE_THEMES: readonly SocleTheme[] = [neutre, contrasteEleve, ardoise, sable, foret];

/** Thème prêt par son `name`, ou `undefined`. */
export function findSocleTheme(name: string): SocleTheme | undefined {
  return SOCLE_THEMES.find((t) => t.name === name);
}

/**
 * Nom à afficher d'un thème (D-640). Un thème prêt, inchangé (même `name`, `label` d'origine ou absent), prend son
 * nom dans la langue des libellés (`messages.themePresetNames`). Tout autre thème garde son `label`, sinon son `name`.
 */
export function themeDisplayName(theme: SocleTheme, messages: Pick<SocleMessages, "themePresetNames">): string {
  const preset = findSocleTheme(theme.name);
  if (preset && (theme.label ?? preset.label) === preset.label) {
    const own = messages.themePresetNames?.[theme.name as keyof SocleThemePresetNames];
    if (own) return own;
  }
  return theme.label ?? theme.name;
}
