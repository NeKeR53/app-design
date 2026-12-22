/*
 * Fichier produit, en vignette (D-782). Spec : FileThumbnail.spec.md.
 * Le même objet dans le fil d'une conversation, à droite du texte (`size="sm"`), et dans le suivi (`FileThumbnailGrid`).
 * Un dessin dit la sorte de fichier ; une image se montre elle-même. Un clic ouvre le fichier à droite.
 */
import { memo, useRef, useState, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useListMotion } from "../../lib/listMotion";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { fileKindOf, type FileKind } from "./fileKind";

export interface FileThumbnailProps {
  /** Nom du fichier, extension comprise : « Devis Vega.pdf ». Coupé sur une ligne, nom complet en info-bulle. */
  name: string;
  /** Sorte de fichier : elle choisit le dessin. Défaut : tirée de l'extension du nom. */
  kind?: FileKind;
  /** Image à montrer à la place du dessin (`blob:`, `data:`, `https:`) : l'image produite, ou la première page. */
  src?: string;
  /** Ouvre le fichier, le plus souvent dans un onglet de la zone droite. Sans lui, la vignette n'est pas un bouton. */
  onPress?: () => void;
  /** Le fichier est ouvert à droite : trait à l'accent. */
  isSelected?: boolean;
  /** `md` (défaut) : toute la largeur de sa place, 92 px de haut. `sm` : 150 px de large, à droite d'un texte du fil. */
  size?: "sm" | "md";
}

/** Dessin par sorte, sur une grille de 100 × 70 : traits pâles de l'accent, un détail plein. */
const LINE = "stroke-[color-mix(in_oklab,var(--accent)_42%,var(--surface))]";
const FILL = "fill-[color-mix(in_oklab,var(--accent)_30%,var(--surface))]";
const DRAWINGS: Record<FileKind, ReactNode> = {
  document: <path d="M14 16h40M14 26h72M14 33h68M14 40h72M14 47h44" />,
  pdf: (
    <>
      <path d="M14 16h34" strokeWidth="4" />
      <path d="M14 30h44M74 30h12M14 38h38M74 38h12M14 48h72" />
      <path d="M62 57h24" strokeWidth="4" className="stroke-accent" />
    </>
  ),
  sheet: (
    <>
      <path d="M10 14h80v11H10z" className={FILL} />
      <path d="M10 14h80v44H10zM10 25h80M10 36h80M10 47h80M37 14v44M63 14v44" />
    </>
  ),
  slides: (
    <>
      <path d="M12 12h76v44H12z" />
      <path d="M20 21h30" strokeWidth="4" />
      <path d="M22 48V38h9v10zM36 48V32h9v16z" className={FILL} />
      <path d="M60 34h20M60 41h20M60 48h12" />
    </>
  ),
  image: (
    <>
      <path d="M12 12h76v46H12z" />
      <circle cx="68" cy="25" r="5" className={FILL} />
      <path d="m12 50 21-20 17 17 10-9 28 20" />
    </>
  ),
  page: (
    <>
      <path d="M10 12h80v46H10zM10 21h80" />
      <path d="M17 28h28v23H17z" className={FILL} />
      <path d="M54 31h28M54 39h28M54 47h18" />
    </>
  ),
  code: (
    <>
      <path d="M14 16h26M22 26h38M22 34h26M30 42h34M22 50h20" />
      <path d="M46 16h16M54 34h20" className="stroke-accent" />
    </>
  ),
  media: <path d="M14 31v8M22 26v18M30 18v34M38 28v14M46 12v46M54 23v24M62 29v12M70 17v36M78 26v18M86 32v6" />,
  other: <path d="M30 10h28l14 14v36H30zM58 10v14h14" />,
};

function FileThumbnailView({ name, kind, src, onPress, isSelected = false, size = "md" }: FileThumbnailProps) {
  // Une image qui ne charge pas laisse la place au dessin ; une nouvelle adresse a droit à son essai.
  const [broken, setBroken] = useState<string | null>(null);
  const small = size === "sm";
  const picture = src !== undefined && src !== broken;
  const content = (
    <>
      <span
        aria-hidden
        className={cx(
          "grid place-items-center overflow-hidden rounded-md border bg-bubble transition-colors duration-(--dur-fast) ease-standard",
          small ? "h-[78px]" : "h-[92px]",
          isSelected ? "border-accent" : "border-line group-data-hovered/file:border-accent",
        )}
      >
        {picture ? (
          <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(src)} className="block size-full object-cover object-top" />
        ) : (
          <svg viewBox="0 0 100 70" className={cx("fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]", LINE, small ? "h-[72px]" : "h-[84px]")}>
            {DRAWINGS[kind ?? fileKindOf(name)]}
          </svg>
        )}
      </span>
      <span className="mt-1.5 flex min-w-0">
        <OverflowTooltip text={name} />
      </span>
    </>
  );
  const box = cx("block min-w-0 rounded-md font-sans text-md font-medium text-fg", small ? "w-[150px] shrink-0" : "w-full");
  if (!onPress)
    return (
      <span data-file-thumbnail="" className={box}>
        {content}
      </span>
    );
  return (
    <Button
      data-file-thumbnail=""
      onPress={onPress}
      {...(isSelected ? { "aria-current": "true" as const } : {})}
      className={cx(buttonReset, "group/file cursor-default text-start", box, focusRing)}
    >
      {content}
    </Button>
  );
}

export interface FileThumbnailItem extends Omit<FileThumbnailProps, "size"> {
  /** Identifiant stable. */
  id: string;
}

export interface FileThumbnailGridProps {
  /** Nom accessible de la liste : « Fichiers produits ». */
  label: string;
  /** Les fichiers, le plus récent d'abord. */
  items: readonly FileThumbnailItem[];
}

function FileThumbnailGridView({ label, items }: FileThumbnailGridProps) {
  const ref = useRef<HTMLUListElement>(null);
  useListMotion(ref, items.map((item) => item.id), "drop");
  if (!items.length) return null;
  return (
    // Deux colonnes dans un panneau de 280 à 400 px ; plus, seulement s'il est plus large.
    <ul ref={ref} aria-label={label} className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,114px),1fr))] gap-x-3 gap-y-4 p-0">
      {items.map(({ id, ...file }) => (
        <li key={id} data-motion-id={id} className="flex min-w-0">
          <FileThumbnail {...file} />
        </li>
      ))}
    </ul>
  );
}

export const FileThumbnail: MemoExoticComponent<(props: FileThumbnailProps) => ReactNode> = memo(FileThumbnailView);
FileThumbnail.displayName = "FileThumbnail";

/** Vignettes côte à côte : les fichiers produits d'un suivi. */
export const FileThumbnailGrid: MemoExoticComponent<(props: FileThumbnailGridProps) => ReactNode> = memo(FileThumbnailGridView);
FileThumbnailGrid.displayName = "FileThumbnailGrid";
