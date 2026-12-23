/* L'image d'une feuille du calque (D-712) : chargement, image, ou échec. */
import { type MemoExoticComponent, type ReactNode, memo, useState } from "react";
import { Button } from "../../components/Button/Button";
import type { ImageSource } from "../../components/ImageThumbnail/ImageThumbnail";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { ImageOff } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";

/** L'image montrée : sans `src`, l'app la lit encore ; `status: "error"` et `onRetry` disent un échec. */
export type PreviewOverlayImage = Omit<ImageSource, "caption">;

interface SheetImageProps extends PreviewOverlayImage {
  /** Taille réelle, connue quand l'image est lue. */
  onSize?: (width: number, height: number) => void;
}

/** L'image à la largeur de la feuille, jamais agrandie au-delà de sa taille : chargement, image, ou échec. */
function SheetImageView({ src, alt, status, onRetry, onSize }: SheetImageProps) {
  const m = useMessages();
  const [failedSrc, setFailedSrc] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const failed = status === "error" || (!!src && failedSrc === src);
  if (failed) {
    const retry = () => {
      setFailedSrc(undefined);
      setAttempt((value) => value + 1);
      onRetry?.();
    };
    return (
      <div data-image-state="error" className="flex flex-col items-center gap-1.5 px-4 py-8 text-center text-fg-2">
        <ImageOff aria-hidden />
        <span>{m.imageUnavailable}</span>
        {(status !== "error" || onRetry) && (
          <Button size="sm" aria-label={m.imageRetry(alt)} onPress={retry}>
            {m.retry}
          </Button>
        )}
      </div>
    );
  }
  if (!src || status === "loading")
    return (
      <div data-image-state="loading" className="aspect-[16/10] w-full [&>div]:size-full">
        <SkeletonGroup label={m.imageLoading(alt)}>
          <Skeleton shape="rect" width="100%" height="100%" />
        </SkeletonGroup>
      </div>
    );
  return (
    <img
      key={`${src}:${attempt}`}
      src={src}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      onLoad={onSize && ((event) => onSize(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight))}
      data-image-state="ready"
      className="mx-auto block h-auto max-w-full"
    />
  );
}

/** L'image d'une feuille : chargement, image, ou échec avec « Réessayer ». */
export const SheetImage: MemoExoticComponent<(props: SheetImageProps) => ReactNode> = memo(SheetImageView);
SheetImage.displayName = "SheetImage";
