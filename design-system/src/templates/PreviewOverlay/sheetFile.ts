/* Un fichier montré dans la présentation du calque : une page, un classeur, un son, une vidéo, ou sa fiche (D-876). */
import type { ReactNode } from "react";
import type { DocumentData } from "../../components/DocumentViewer/documentSource";
import type { OfficeEngine } from "../../components/DocumentViewer/office";
import type { PdfEngine } from "../../components/DocumentViewer/pdf";
import type { SheetWebSource } from "./webPage";

/** Un geste sur le fichier, à côté de son nom : l'ouvrir avec son application, le montrer dans son dossier, le copier. */
export interface SheetGesture {
  id: string;
  /** Nom accessible, info-bulle, et texte dans la fiche. */
  label: string;
  icon: ReactNode;
  onPress: () => void;
}

/** Un PDF, un document Word, une présentation, un classeur ou un CSV. Sans `src` ni `data` : l'app le prépare encore. */
export interface SheetDocumentSource {
  src?: string;
  data?: DocumentData;
  /** Nom du fichier : son extension choisit le format. */
  name: string;
  /** Type MIME, quand le nom ment : un PDF fait à partir d'une présentation. */
  type?: string;
  /** `() => import("pdfjs-dist")`. */
  loadPdf?: () => Promise<PdfEngine>;
  /** `() => import("socle-ui/office")`. */
  loadOffice?: () => Promise<OfficeEngine>;
  /** Page de devant, à partir de 1, quand le document est seul et se montre page par page. Défaut : le calque la suit. */
  page?: number;
  /** Flèches, vignettes, numéro tapé : la page à mettre devant. */
  onPageChange?: (page: number) => void;
  /** Le document est ouvert : son nombre de pages, s'il se montre page par page ; sinon 1. */
  onOpen?: (pages: number) => void;
}

/** Un son ou une vidéo, lu par le navigateur. */
export interface SheetMediaSource {
  kind: "audio" | "video";
  src: string;
  /** Change : la lecture commence ou s'arrête (« joue », « pause », dits à l'app). */
  isPlaying?: boolean;
  onPlayingChange?: (isPlaying: boolean) => void;
  /** Aller à `at` secondes (D-903). Un autre `token` rejoue la demande, même au même instant. */
  position?: { at: number; token: number };
  /** Position et durée en secondes, quatre fois par seconde au plus (D-903). Durée 0 : pas encore connue. */
  onProgress?: (progress: { position: number; duration: number }) => void;
  /** La lecture est arrivée au bout. */
  onEnded?: () => void;
  /** Ce poste ne lit pas le fichier : sa fiche est montrée. */
  onError?: () => void;
}

/** Ce qu'un fichier ajoute à sa feuille. Sans `document`, `media`, `page`, `image` ni contenu : sa fiche, avec ses gestes. */
export interface SheetFileView {
  /** Icône de son type : dans la bande et sur sa fiche. */
  icon: ReactNode;
  gestures?: readonly SheetGesture[];
  document?: SheetDocumentSource;
  media?: SheetMediaSource;
  /** Une page web (D-902) : entière si c'est une diapositive, à faire défiler si elle est longue. */
  page?: SheetWebSource;
  /** Contenu large : du code. */
  isWide?: boolean;
  /** Pourquoi il ne se montre pas : absent, trop lourd, protégé. */
  failure?: string;
}
