/* Ce que porte une feuille à lire du calque (D-718, D-867). Spec : PreviewOverlay.spec.md. */
import type { ReactNode } from "react";
import type { SheetFileView } from "./sheetFile";
import type { PreviewOverlayImage } from "./SheetImage";

/** Une personne d'un message : son nom, ou son adresse si elle n'a pas de nom. */
export interface SheetPerson {
  name: string;
  /** Montrée d'un clic sur l'en-tête. */
  address?: string;
  /** L'adresse se lit d'office : personne inconnue, domaine inattendu. */
  isAddressShown?: boolean;
}

/** L'en-tête d'un message : qui écrit, à qui, quand. */
export interface SheetMessage {
  from?: SheetPerson;
  to?: readonly SheetPerson[];
  cc?: readonly SheetPerson[];
  bcc?: readonly SheetPerson[];
  /** Date courte : « 16:52 », « 22 déc. 18:04 ». */
  date?: string;
  /** Message pas encore parti : chaque destinataire, copie et copie cachée reste visible. */
  isDraft?: boolean;
  /** Message reçu : l'en-tête entier (adresses, date complète), ouvert d'un clic. */
  details?: readonly { label: string; value: ReactNode }[];
}

/** Une pièce jointe : son nom entier et sa taille. */
export interface SheetFile {
  name: string;
  size?: string;
}

/** Un message précédent : une ligne, qui s'ouvre sur place. */
export interface SheetEarlier {
  id: string;
  author: string;
  date?: string;
  excerpt?: string;
  children: ReactNode;
}

/** Ce qui se replie sous le contenu : « Signature et mentions », « Détails ». */
export interface SheetExtra {
  id: string;
  label: string;
  children: ReactNode;
}

/** Un contenu à lire : un courriel, un ticket, un plan, un calendrier. La feuille ne sait pas lequel. */
export interface PreviewSheet {
  id: string;
  title: string;
  /** Petite ligne sous le titre : « lancement.md, 22 décembre ». En direct : `MeetingTime`. */
  caption?: ReactNode;
  /** En-tête d'un message, au-dessus du titre (D-867). */
  message?: SheetMessage;
  /** Champs courts sous le titre, en colonnes : « Statut », « Priorité ». */
  fields?: readonly { label: string; value: ReactNode }[];
  /** Premiers mots du contenu : lus dans une liste ou une ligne de rappel. */
  excerpt?: string;
  /** Image à juger : la feuille s'élargit si elle est seule. */
  image?: PreviewOverlayImage;
  /** Vignette de la bande en présentation, plus légère que l'image. Défaut : l'image. */
  thumbnail?: string;
  children?: ReactNode;
  /** L'en-tête reste en place, le contenu défile seul : `MeetingTranscript` (D-860). */
  fill?: boolean;
  sources?: { label?: string; items: readonly string[] };
  /** Repliés sous le contenu, montés à l'ouverture. */
  extras?: readonly SheetExtra[];
  /** Messages précédents, du plus récent au plus ancien. */
  earlier?: readonly SheetEarlier[];
  /** Pièces jointes, toujours visibles en pied de feuille. */
  files?: readonly SheetFile[];
  /** Ce contenu est un fichier (D-876), en `present` : son nom et ses gestes sont au-dessus, il se montre selon son type. */
  file?: SheetFileView;
}
