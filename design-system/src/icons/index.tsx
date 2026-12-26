/**
 * Icônes internes de Socle (D-028). Elles servent uniquement aux composants
 * de Socle et ne sont pas exportées. Grille 24, trait `--icon-stroke`,
 * couleur `currentColor`. Tracés repris de Lucide (licence ISC).
 * Un thème d'organisation peut remplacer une icône par un tracé plein (D-338) :
 * le jeu arrive par le contexte `ThemeIconsContext`, posé par SocleProvider.
 */
import { createContext, useContext, type ReactNode, type SVGProps } from "react";

/** Noms des icônes internes ; un thème les cite pour les remplacer (`SocleTheme.icons`). */
export const ICON_NAMES = [
  "ChevronRight",
  "ArrowLeft",
  "ChevronLeft",
  "ChevronDown",
  "ChevronsUpDown",
  "X",
  "Check",
  "Minus",
  "Plus",
  "Search",
  "MoreHorizontal",
  "PanelLeft",
  "Maximize",
  "Minimize",
  "ListDetail",
  "ZoneRight",
  "ZoneBottom",
  "Settings",
  "ExternalArrow",
  "Lock",
  "AlertTriangle",
  "ArrowUp",
  "ArrowDown",
  "Bell",
  "CircleCheck",
  "MessageCircle",
  "MessageCircleQuestion",
  "CircleInfo",
  "CircleHelp",
  "CircleAlert",
  "Circle",
  "CircleDot",
  "ChevronUp",
  "Copy",
  "WrapText",
  "Clock",
  "ListX",
  "ArrowDownToLine",
  "Columns",
  "UnfoldVertical",
  "ZoomIn",
  "ZoomOut",
  "FitWidth",
  "FitPage",
  "Download",
  "Heading1",
  "Heading2",
  "Heading3",
  "Bold",
  "Italic",
  "CodeIcon",
  "LinkIcon",
  "ListOrdered",
  "TextQuote",
  "Eye",
  "EyeOff",
  "Calendar",
  "FileImage",
  "ImageOff",
  "FileText",
  "FileSpreadsheet",
  "FileArchive",
  "File",
  "Upload",
  "MicOff",
  "MonitorSpeaker",
  "Square",
  "Paperclip",
  "GripVertical",
  "Pencil",
  "SquareTerminal",
  "Terminal",
  "Bot",
  "BookOpen",
  "Brain",
  "Mic",
  "Wrench",
  "RotateCcw",
  "RefreshCw",
  "Shuffle",
  "Folder",
  "GitCommit",
  "GitPullRequest",
  "VolumeX",
  "Volume2",
  "ArrowRight",
  "Globe",
  "FolderInput",
  "Play",
  "Pause",
  "Settings2",
  "ArrowUpDown",
] as const;
export type IconName = (typeof ICON_NAMES)[number];

/** Jeu d'icônes du thème : `viewBox` commune et tracé plein par icône (D-338). */
export interface IconSet {
  viewBox: string;
  paths: Partial<Record<IconName, string>>;
}

/** Jeu d'icônes du thème actif ; null : tracés Lucide. */
export const ThemeIconsContext = createContext<IconSet | null>(null);

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function icon(paths: ReactNode, name: IconName) {
  function Icon({ size = 16, ...props }: IconProps) {
    const set = useContext(ThemeIconsContext);
    const d = set?.paths[name];
    if (d && set)
      return (
        <svg
          width={size}
          height={size}
          viewBox={set.viewBox}
          fill="currentColor"
          stroke="none"
          aria-hidden="true"
          focusable="false"
          className="shrink-0"
          data-icon-source="theme"
          {...props}
        >
          <path d={d} />
        </svg>
      );
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        style={{ strokeWidth: "var(--icon-stroke)" }}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="shrink-0"
        {...props}
      >
        {paths}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const ChevronRight = icon(<path d="m9 18 6-6-6-6" />, "ChevronRight");
export const ArrowLeft = icon(<path d="m12 19-7-7 7-7M19 12H5" />, "ArrowLeft");
export const ChevronLeft = icon(<path d="m15 18-6-6 6-6" />, "ChevronLeft");
export const ChevronDown = icon(<path d="m6 9 6 6 6-6" />, "ChevronDown");
export const ChevronsUpDown = icon(<path d="m7 15 5 5 5-5M7 9l5-5 5 5" />, "ChevronsUpDown");
export const X = icon(<path d="M18 6 6 18M6 6l12 12" />, "X");
export const Check = icon(<path d="M20 6 9 17l-5-5" />, "Check");
export const Minus = icon(<path d="M5 12h14" />, "Minus");
export const Plus = icon(<path d="M5 12h14M12 5v14" />, "Plus");
export const Search = icon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </>,
  "Search",
);
export const MoreHorizontal = icon(
  <>
    <circle cx="5" cy="12" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
  </>,
  "MoreHorizontal",
);
export const PanelLeft = icon(
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M9 3v18" />
  </>,
  "PanelLeft",
);
/** Icône du panneau de détail (liste). */
export const Maximize = icon(<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />, "Maximize");
export const Minimize = icon(<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />, "Minimize");
/**
 * Boutons d'affichage des zones d'un `Workspace` (D-598) : un carré coupé en deux, la moitié de la zone pleine quand
 * elle est affichée (bouton sélectionné), pâle sinon. L'opacité suit `--zone-fill`, posée par le bouton.
 */
export const ZoneRight = icon(
  <>
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4z" fill="currentColor" stroke="none" style={{ fillOpacity: "var(--zone-fill, 0.2)" }} />
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M15 3v18" />
  </>,
  "ZoneRight",
);
export const ZoneBottom = icon(
  <>
    <path d="M3 15h18v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="currentColor" stroke="none" style={{ fillOpacity: "var(--zone-fill, 0.2)" }} />
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 15h18" />
  </>,
  "ZoneBottom",
);
export const ListDetail = icon(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />, "ListDetail");
export const Settings = icon(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </>,
  "Settings",
);
/** Deux curseurs : régler l'objet dont le nom est à côté (D-765). La roue dentée reste aux réglages de l'app. */
export const Settings2 = icon(
  <>
    <path d="M14 17H5M19 7h-9" />
    <circle cx="17" cy="17" r="3" />
    <circle cx="7" cy="7" r="3" />
  </>,
  "Settings2",
);
export const ExternalArrow = icon(<path d="M7 17 17 7M7 7h10v10" />, "ExternalArrow");
export const Lock = icon(
  <>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </>,
  "Lock",
);
export const AlertTriangle = icon(
  <>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4M12 17h.01" />
  </>,
  "AlertTriangle",
);
export const ArrowUpDown = icon(<path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16" />, "ArrowUpDown");
export const ArrowUp = icon(<path d="M12 19V5M5 12l7-7 7 7" />, "ArrowUp");
export const ArrowRight = icon(<path d="M5 12h14M13 6l6 6-6 6" />, "ArrowRight");
export const ArrowDown = icon(<path d="M12 5v14M19 12l-7 7-7-7" />, "ArrowDown");
/* Notifications (D-152, D-157) */
export const Bell = icon(
  <>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </>,
  "Bell",
);
export const CircleCheck = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </>,
  "CircleCheck",
);
/* Conversation (D-628) : au repos, ou en attente d'une réponse. */
export const MessageCircle = icon(<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />, "MessageCircle");
export const MessageCircleQuestion = icon(
  <>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </>,
  "MessageCircleQuestion",
);
export const CircleInfo = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </>,
  "CircleInfo",
);
export const CircleHelp = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
  </>,
  "CircleHelp",
);
export const CircleAlert = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </>,
  "CircleAlert",
);

/* PlanTracker (D-610) : étape à faire, étape en cours. */
export const Circle = icon(<circle cx="12" cy="12" r="10" />, "Circle");
export const CircleDot = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </>,
  "CircleDot",
);

/* Terminal et LogViewer (D-285) */
export const ChevronUp = icon(<path d="m18 15-6-6-6 6" />, "ChevronUp");
export const Copy = icon(
  <>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </>,
  "Copy",
);
export const WrapText = icon(<path d="M3 6h18M3 12h15a3 3 0 1 1 0 6h-4M16 16l-2 2 2 2M3 18h7" />, "WrapText");
export const Clock = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </>,
  "Clock",
);
export const ListX = icon(<path d="M11 12H3M16 6H3M16 18H3M19 10l-4 4M15 10l4 4" />, "ListX");
export const ArrowDownToLine = icon(<path d="M12 17V3M6 11l6 6 6-6M19 21H5" />, "ArrowDownToLine");
/** Deux colonnes : vue côte à côte (DiffView, D-291). */
export const Columns = icon(
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M12 4v16" />
  </>,
  "Columns",
);
/** Lignes inchangées dépliées (DiffView, D-295). Lucide « unfold-vertical ». */
export const UnfoldVertical = icon(
  <path d="M12 22v-6M12 8V2M4 12H2M10 12H8M16 12h-2M22 12h-2M15 19l-3 3-3-3M15 5l-3-3-3 3" />,
  "UnfoldVertical",
);
/* DocumentViewer (D-312) */
export const ZoomIn = icon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3M8 11h6M11 8v6" />
  </>,
  "ZoomIn",
);
export const ZoomOut = icon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3M8 11h6" />
  </>,
  "ZoomOut",
);
export const FitWidth = icon(<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />, "FitWidth");
/** Page entière dans la zone : une feuille et ses quatre coins (D-527). */
export const FitPage = icon(<path d="M8 4h8v16H8zM4 8V4h2M20 8V4h-2M4 16v4h2M20 16v4h-2" />, "FitPage");
export const Download = icon(<path d="M12 4v11M7 10l5 5 5-5M5 20h14" />, "Download");

/* Markdown et MarkdownEditor (D-304, D-307) */
export const Heading1 = icon(<path d="M4 12h8M4 18V6M12 18V6M17 12l3-2v8" />, "Heading1");
export const Heading2 = icon(<path d="M4 12h8M4 18V6M12 18V6M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" />, "Heading2");
export const Heading3 = icon(
  <path d="M4 12h8M4 18V6M12 18V6M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2" />,
  "Heading3",
);
export const Bold = icon(<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />, "Bold");
export const Italic = icon(<path d="M19 4h-9M14 20H5M15 4 9 20" />, "Italic");
export const CodeIcon = icon(<path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />, "CodeIcon");
export const LinkIcon = icon(
  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />,
  "LinkIcon",
);
export const ListOrdered = icon(<path d="M10 12h11M10 18h11M10 6h11M4 10h2M4 6h1v4M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />, "ListOrdered");
export const TextQuote = icon(<path d="M17 6H3M21 12H8M21 18H8M3 12v6" />, "TextQuote");
export const Eye = icon(
  <>
    <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
    <circle cx="12" cy="12" r="3" />
  </>,
  "Eye",
);
export const EyeOff = icon(
  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M9.88 9.88a3 3 0 1 0 4.24 4.24M2 2l20 20" />,
  "EyeOff",
);

/* DatePicker (D-354) */
export const Calendar = icon(
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </>,
  "Calendar",
);

/* FileUpload et FileList (D-357) */
const PAGE = <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z M14 2v4a2 2 0 0 0 2 2h4" />;
export const FileImage = icon(
  <>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </>,
  "FileImage",
);
/* ImageThumbnail : image indisponible (D-383) */
export const ImageOff = icon(
  <>
    <path d="M2 2l20 20" />
    <path d="M10.41 10.41a2 2 0 1 1-2.83-2.83" />
    <path d="M13.5 13.5 6 21" />
    <path d="M18 12l3 3" />
    <path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59" />
    <path d="M21 15V5a2 2 0 0 0-2-2H9" />
  </>,
  "ImageOff",
);
export const FileText = icon(
  <>
    {PAGE}
    <path d="M10 9H8M16 13H8M16 17H8" />
  </>,
  "FileText",
);
/* PreviewOverlay : une feuille de calcul jointe (D-867) */
export const FileSpreadsheet = icon(
  <>
    {PAGE}
    <path d="M8 13h2M14 13h2M8 17h2M14 17h2" />
  </>,
  "FileSpreadsheet",
);
export const FileArchive = icon(
  <>
    {PAGE}
    <path d="M10 6h2M10 10h2M10 14h2M10 18h2" />
  </>,
  "FileArchive",
);
export const File = icon(PAGE, "File");
/** Zone de dépôt : flèche vers le haut. */
export const Upload = icon(<path d="M12 3v12M7 8l5-5 5 5M5 21h14" />, "Upload");

/* ChatComposer, MessageQueue, AttachmentChip (D-371, D-373, D-374) */
/** Arrêter : carré plein aux coins arrondis. */
export const Square = icon(<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />, "Square");
export const Paperclip = icon(
  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />,
  "Paperclip",
);
/** Poignée de réordonnancement : deux colonnes de trois points. */
export const GripVertical = icon(
  <>
    <circle cx="9" cy="5" r="1" />
    <circle cx="9" cy="12" r="1" />
    <circle cx="9" cy="19" r="1" />
    <circle cx="15" cy="5" r="1" />
    <circle cx="15" cy="12" r="1" />
    <circle cx="15" cy="19" r="1" />
  </>,
  "GripVertical",
);
export const Pencil = icon(
  <path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5zM15 5l4 4" />,
  "Pencil",
);

/* ChatTranscript, MessageActions, AgentActivity (D-375, D-376) */
/** Commande : invite dans un cadre. */
export const SquareTerminal = icon(
  <>
    <path d="m7 11 2-2-2-2M11 13h4" />
    <rect width="18" height="18" x="3" y="3" rx="2" />
  </>,
  "SquareTerminal",
);
/** Commande lancée, sur la ligne de travail : invite seule (D-741). */
export const Terminal = icon(
  <path d="m5 17 5.5-5.5L5 6M12.5 18.5H19" />,
  "Terminal",
);
/** Sous-agent : tête de robot (BackgroundTasks, D-401). */
export const Bot = icon(
  <>
    <path d="M12 8V4H8" />
    <rect width="16" height="12" x="4" y="8" rx="2" />
    <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
  </>,
  "Bot",
);
/** Lecture d'un fichier. */
export const BookOpen = icon(
  <path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />,
  "BookOpen",
);
/** Réflexion de l'agent. */
export const Brain = icon(
  <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18ZM12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18ZM15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18" />,
  "Brain",
);
/** Micro ouvert : enregistrement en cours (FloatingPill, D-714). */
export const Mic = icon(
  <>
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
  </>,
  "Mic",
);
/** Outil sans type connu. */
export const Wrench = icon(
  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  "Wrench",
);
/** Relancer un message. */
export const RotateCcw = icon(<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5" />, "RotateCcw");
/** Actualiser (action normée `refresh`, D-499). */
export const RefreshCw = icon(<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M3 21v-5h5" />, "RefreshCw");
/** Repartir d'ici : nouvelle conversation à partir d'un message. */
export const Shuffle = icon(
  <path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />,
  "Shuffle",
);
/** Espace de travail (Sidebar.Workspace, D-379) : dossier. */
export const Folder = icon(
  <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />,
  "Folder",
);
/** Commit annoncé dans un compte rendu d'agent (AgentReport, D-447). */
export const GitCommit = icon(<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 12h6M15 12h6" />, "GitCommit");
/** Pull request annoncée dans un compte rendu d'agent (AgentReport, D-447). */
export const GitPullRequest = icon(
  <path d="M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM13 6h3a2 2 0 0 1 2 2v7M6 9v12" />,
  "GitPullRequest",
);
/** Voix coupée : l'assistant se tait (FloatingPill, D-723). */
export const VolumeX = icon(
  <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM22 9l-6 6M16 9l6 6" />,
  "VolumeX",
);
/** Une phrase dite : la réécouter (Markdown, D-885). */
export const Volume2 = icon(<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6M19.364 18.364a9 9 0 0 0 0-12.728" />, "Volume2");

/** Consultation d'une page du Web par un agent (D-741). */
export const Globe = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
  </>,
  "Globe",
);
/** Rangement par un agent (D-741). */
export const FolderInput = icon(
  <path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1M2 13h10m-3 3 3-3-3-3" />,
  "FolderInput",
);
/** Reprise d'un travail arrêté (D-742). */
/** Pause : deux barres. */
export const Pause = icon(
  <>
    <rect x="5.5" y="4" width="4.5" height="16" rx="1" />
    <rect x="14" y="4" width="4.5" height="16" rx="1" />
  </>,
  "Pause",
);
export const Play = icon(<path d="M6 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L7.5 3.64A1 1 0 0 0 6 4.5z" />, "Play");
/** Un micro qui ne donne plus de son (D-859, D-861). */
export const MicOff = icon(
  <path d="M12 19v3M15 9.34V5a3 3 0 0 0-5.68-1.33M16.95 16.95A7 7 0 0 1 5 12v-2M18.89 13.23A7 7 0 0 0 19 12v-2M2 2l20 20M9 9v3a3 3 0 0 0 5.12 2.12" />,
  "MicOff",
);
/** Le son de l'ordinateur : ce que disent les autres (D-859). */
export const MonitorSpeaker = icon(
  <>
    <path d="M5.5 20H8M17 9h.01" />
    <rect width="10" height="16" x="12" y="4" rx="2" />
    <path d="M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4" />
    <circle cx="17" cy="15" r="1" />
  </>,
  "MonitorSpeaker",
);
