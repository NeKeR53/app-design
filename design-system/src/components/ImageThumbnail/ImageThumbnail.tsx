/*
 * Vignette d'image cliquable et galerie de vignettes (D-383). Spec : ImageThumbnail.spec.md.
 * Un clic affiche l'image seule, en grand, sur fond sombre (D-614) : ni en-tête, ni bouton, ni zoom.
 * ← → passent d'une image à l'autre : dans la suite de la vignette ou du groupe, ou dans tout un
 * `ImageViewerScope` (le fil d'une conversation). Chargement, erreur et « Réessayer » dans la tuile et dans la vue.
 */
import {
  createContext,
  memo,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type MemoExoticComponent,
  type ReactNode,
  type RefObject,
} from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Dialog } from "react-aria-components/Dialog";
import { Modal as RACModal, ModalOverlay } from "react-aria-components/Modal";
import { ImageOff } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { undeliveredBorder } from "../../lib/delivery";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { Skeleton, SkeletonGroup } from "../Skeleton/Skeleton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";

/** `wide` : 360 px, 4:3, image entière ; `square` : 160 px, carrée, recadrée ; `page` : 160 px, 16:10, haut de l'image. */
export type ImageShape = "wide" | "square" | "page";

export interface ImageSource {
  /** Adresse de l'image (`blob:`, `data:`, `https:`). Absente : l'app la lit encore (chargement). */
  src?: string | undefined;
  /** Texte de remplacement, et nom de la vue agrandie : « maquette.png ». */
  alt: string;
  /** Légende sous la vignette, sur une ligne, coupée avec info-bulle. */
  caption?: string | undefined;
  /** État imposé par l'app : `loading` pendant qu'elle lit l'image, `error` si la lecture a échoué. */
  status?: "loading" | "error" | undefined;
  /** « Réessayer » : l'app relit l'image. Sans lui, seule une image qui ne s'affiche pas se réessaie. */
  onRetry?: (() => void) | undefined;
}

export interface ImageThumbnailProps extends ImageSource {
  /** Forme de la vignette. Défaut : `wide`. */
  shape?: ImageShape;
  /** Sans effet depuis 2.2.0 : la vue agrandie n'a plus de bouton (D-614). Gardée pour ne rien casser. */
  onDownload?: () => void;
}

const WIDTH: Record<ImageShape, string> = { wide: "w-90", square: "w-40", page: "w-40" };
const RATIO: Record<ImageShape, string> = { wide: "aspect-[4/3]", square: "aspect-square", page: "aspect-[16/10]" };
const FIT: Record<ImageShape, string> = { wide: "object-contain", square: "object-cover", page: "object-cover object-top" };
/** Pointillés tant que le message qui la porte n'est pas remis (D-615). */
const TILE = `socle-box relative grid w-full place-items-center overflow-hidden rounded-md border border-line bg-surface-side ${undeliveredBorder}`;

/** Tuile de la vignette : chargement, image (bouton qui agrandit) ou erreur avec « Réessayer ». */
function ImageTile({ image, shape, onOpen }: { image: ImageSource; shape: ImageShape; onOpen: () => void }) {
  const m = useMessages();
  const { src, alt, status, onRetry } = image;
  const [failedSrc, setFailedSrc] = useState<string>();
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const failed = status === "error" || (!!src && failedSrc === src);
  const loaded = !!src && loadedSrc === src && status !== "loading";

  if (failed) {
    // Une image qui ne s'affiche pas se réessaie toujours ; une lecture de l'app, si elle donne `onRetry`.
    const canRetry = status === "error" ? !!onRetry : true;
    return (
      <div className={cx(TILE, RATIO[shape])} data-image-state="error">
        <div className="flex flex-col items-center gap-1.5 p-2 text-center font-sans text-sm text-fg-2">
          <ImageOff aria-hidden />
          <span>{m.imageUnavailable}</span>
          {canRetry && (
            <Button
              size="sm"
              aria-label={m.imageRetry(alt)}
              onPress={() => {
                setFailedSrc(undefined);
                setAttempt((value) => value + 1);
                onRetry?.();
              }}
            >
              {m.retry}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const img = src && status !== "loading" && (
    <img
      key={`${src}:${attempt}`}
      ref={(el) => {
        // Image déjà en cache : `load` a pu passer avant le branchement de l'écouteur.
        if (el?.complete && el.naturalWidth > 0 && loadedSrc !== src) setLoadedSrc(src);
      }}
      src={src}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => setLoadedSrc(src)}
      onError={() => setFailedSrc(src)}
      className={cx("block size-full", FIT[shape], !loaded && "opacity-0")}
    />
  );

  if (!loaded)
    return (
      <div className={cx(TILE, RATIO[shape])} data-image-state="loading">
        {img}
        <span className="absolute inset-0 [&>div]:size-full">
          <SkeletonGroup label={m.imageLoading(alt)}>
            <Skeleton shape="rect" width="100%" height="100%" />
          </SkeletonGroup>
        </span>
      </div>
    );

  return (
    <RACButton
      aria-label={m.imageEnlarge(alt)}
      onPress={onOpen}
      data-image-state="ready"
      className={cx(
        buttonReset,
        TILE,
        RATIO[shape],
        "cursor-zoom-in p-0 transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:border-line-strong",
        focusRing,
      )}
    >
      {img}
    </RACButton>
  );
}

/** Vignette et sa légende, à la largeur de la forme (jamais plus large que son conteneur). */
function Thumb({ image, shape, onOpen, rootRef }: { image: ImageSource; shape: ImageShape; onOpen: () => void; rootRef?: (el: HTMLElement | null) => void }) {
  const tile = <ImageTile image={image} shape={shape} onOpen={onOpen} />;
  if (!image.caption) return <div ref={rootRef} className={cx("max-w-full", WIDTH[shape])}>{tile}</div>;
  return (
    <figure ref={rootRef} className={cx("socle-box m-0 flex max-w-full flex-col gap-1", WIDTH[shape])}>
      {tile}
      <figcaption className="flex min-w-0 font-sans text-sm text-fg-2">
        <OverflowTooltip text={image.caption} textClass="block min-w-0 truncate" />
      </figcaption>
    </figure>
  );
}

/* ---------- Périmètre de la vue : quelles images ← → parcourent (D-614) ---------- */

/** Une image vue par la vue agrandie, avec la source qui l'a inscrite. */
interface ViewerItem {
  /** Clé unique dans le périmètre : `<source>/<image>`. */
  key: string;
  /** Suite d'images d'une vignette ou d'un groupe : sans périmètre posé par l'app, ← → n'en sortent pas. */
  part: string;
  image: ImageSource;
  /** L'image n'a pas d'adresse : l'app la lit (`onView`). */
  view?: (() => void) | undefined;
}

interface ViewerSnapshot {
  /** Images parcourues, dans l'ordre du document. */
  list: ReadonlyArray<ViewerItem>;
  /** Image montrée ; aucune : vue fermée. */
  open: string | undefined;
}

const CLOSED: ViewerSnapshot = { list: [], open: undefined };

/**
 * Registre des images d'un périmètre. Les vignettes et galeries s'inscrivent dans un effet ; l'ordre du document
 * (`compareDocumentPosition`) n'est calculé qu'à l'ouverture et pendant que la vue est ouverte, hors du rendu.
 */
class ViewerStore {
  private sources = new Map<string, { node: HTMLElement | null; items: ReadonlyArray<ViewerItem> }>();
  private listeners = new Set<() => void>();
  private snapshot: ViewerSnapshot = CLOSED;
  private part: string | undefined;

  /** `whole` : périmètre posé par l'app, ← → parcourent toutes ses images ; sinon la suite de l'image ouverte. */
  constructor(private readonly whole: boolean) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.snapshot;

  set(id: string, node: HTMLElement | null, items: ReadonlyArray<ViewerItem>) {
    this.sources.set(id, { node, items });
    if (this.snapshot.open) this.refresh(this.snapshot.open);
  }

  remove(id: string) {
    this.sources.delete(id);
    if (this.snapshot.open) this.refresh(this.snapshot.open);
  }

  item(key: string) {
    return this.snapshot.list.find((item) => item.key === key);
  }

  open(key: string) {
    if (!this.snapshot.open || !this.whole) {
      const item = [...this.sources.values()].flatMap((source) => source.items).find((i) => i.key === key);
      this.part = this.whole ? undefined : item?.part;
    }
    this.refresh(key);
  }

  close() {
    this.part = undefined;
    this.snapshot = CLOSED;
    this.emit();
  }

  private refresh(open: string) {
    const sources = [...this.sources.values()].sort((a, b) => {
      if (!a.node || !b.node || a.node === b.node) return 0;
      return a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    const all = sources.flatMap((source) => source.items);
    const list = this.part === undefined ? all : all.filter((item) => item.part === this.part);
    // L'image montrée a disparu (message retiré) : la vue se ferme.
    this.snapshot = list.some((item) => item.key === open) ? { list, open } : CLOSED;
    this.emit();
  }

  private emit() {
    for (const listener of this.listeners) listener();
  }
}

const ViewerContext = createContext<ViewerStore | null>(null);

/** Inscrit une suite d'images dans le périmètre ; `node` la place dans l'ordre du document. */
function useViewerSource(store: ViewerStore, id: string, node: RefObject<HTMLElement | null>, items: ReadonlyArray<ViewerItem>) {
  useEffect(() => {
    store.set(id, node.current, items);
  });
  useEffect(() => () => store.remove(id), [store, id]);
}

/** Périmètre et sa vue unique. */
function ViewerRoot({ whole, children }: { whole: boolean; children: ReactNode }) {
  const [store] = useState(() => new ViewerStore(whole));
  return (
    <ViewerContext.Provider value={store}>
      {children}
      <ImageViewer store={store} />
    </ViewerContext.Provider>
  );
}

/** Le périmètre posé par l'app, ou un périmètre propre à la vignette ou à la galerie. */
function InScope({ children }: { children: ReactNode }) {
  return useContext(ViewerContext) ? children : <ViewerRoot whole={false}>{children}</ViewerRoot>;
}

export interface ImageViewerScopeProps {
  /** Zone dont les images se parcourent ensemble : le fil d'une conversation. */
  children?: ReactNode;
}

/**
 * Périmètre de la vue agrandie (D-614) : les `ImageThumbnail` et `ImageGallery` qu'il contient forment une seule
 * suite, dans l'ordre du document, images derrière « + N » comprises. ← → passent d'un message à l'autre.
 */
function ImageViewerScopeView({ children }: ImageViewerScopeProps) {
  return <ViewerRoot whole>{children}</ViewerRoot>;
}

/* ---------- Vue agrandie : l'image seule, sur fond sombre (D-614) ---------- */

/** Écart entre l'image et le bord de la fenêtre : 32 px, 16 px sur mobile. */
const VIEW_MAX = "max-h-[calc(100dvh-4rem)] max-w-[calc(100vw-4rem)] max-tablet:max-h-[calc(100dvh-2rem)] max-tablet:max-w-[calc(100vw-2rem)]";
const VIEW_BOX = cx(
  "socle-box relative grid aspect-[4/3] w-120 place-items-center overflow-hidden rounded-lg border border-line bg-surface-raised",
  VIEW_MAX,
);

function ImageViewer({ store }: { store: ViewerStore }) {
  const { list, open } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const at = open ? list.findIndex((item) => item.key === open) : -1;
  if (at < 0) return null;
  return <ViewerOverlay store={store} list={list} at={at} />;
}

/** Calque plein écran : l'image entière, centrée. Échap ou un clic hors de l'image ferme ; ← → changent d'image. */
function ViewerOverlay({ store, list, at }: { store: ViewerStore; list: ReadonlyArray<ViewerItem>; at: number }) {
  const m = useMessages();
  const current = list[at]!;
  const { image } = current;
  const [failedSrc, setFailedSrc] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const failed = image.status === "error" || (!!image.src && failedSrc === image.src);
  const missing = !image.src && !failed;
  const dialog = useRef<HTMLElement>(null);

  // Image sans adresse : l'app la lit.
  useEffect(() => {
    if (missing) store.item(current.key)?.view?.();
  }, [store, current.key, missing]);

  // « Réessayer » disparu avec l'image précédente : le focus revient au calque, sinon Échap ne fermerait plus.
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.contains(document.activeElement)) el.focus();
  }, [current.key]);

  // ← → sur le calque : l'écouteur est posé sur la vue elle-même, pas sur `document` (D-571).
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const next = list[at + (event.key === "ArrowLeft" ? -1 : 1)];
      if (next) store.open(next.key);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [store, list, at]);

  const retry = () => {
    setFailedSrc(undefined);
    setAttempt((value) => value + 1);
    image.onRetry?.();
  };

  return (
    <ModalOverlay
      isOpen
      isDismissable
      onOpenChange={(isOpen) => !isOpen && store.close()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-media p-8 max-tablet:p-4 data-entering:animate-[socle-fade_var(--dur-slow)_var(--ease)] data-exiting:animate-[socle-fade_var(--dur-base)_var(--ease)_reverse]"
    >
      <RACModal className="flex max-h-full max-w-full outline-none">
        <Dialog
          ref={dialog}
          aria-label={image.alt}
          data-image-viewer=""
          className="flex max-h-full max-w-full font-sans text-md text-fg outline-none"
        >
          {failed ? (
            <div className={VIEW_BOX} data-image-state="error">
              <div className="flex flex-col items-center gap-1.5 p-4 text-center text-fg-2">
                <ImageOff aria-hidden />
                <span>{m.imageUnavailable}</span>
                {(image.status !== "error" || image.onRetry) && (
                  <Button size="sm" aria-label={m.imageRetry(image.alt)} onPress={retry}>
                    {m.retry}
                  </Button>
                )}
              </div>
            </div>
          ) : missing || image.status === "loading" ? (
            <div className={VIEW_BOX} data-image-state="loading">
              <span className="absolute inset-0 [&>div]:size-full">
                <SkeletonGroup label={m.imageLoading(image.alt)}>
                  <Skeleton shape="rect" width="100%" height="100%" />
                </SkeletonGroup>
              </span>
            </div>
          ) : (
            <img
              key={`${image.src}:${attempt}`}
              src={image.src}
              alt={image.alt}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailedSrc(image.src)}
              data-image-state="ready"
              className={cx("block rounded-md object-contain shadow-lg", VIEW_MAX)}
            />
          )}
          {list.length > 1 && (
            <span className="sr-only" aria-live="polite">
              {m.imagePosition(at + 1, list.length)}
            </span>
          )}
        </Dialog>
      </RACModal>
    </ModalOverlay>
  );
}

/* ---------- Vignette ---------- */

/** Vignette d'image : un clic l'affiche en grand, seule, sur fond sombre (D-383, D-614). */
function ImageThumbnailView(props: ImageThumbnailProps) {
  return (
    <InScope>
      <ThumbnailInScope {...props} />
    </InScope>
  );
}

function ThumbnailInScope({ shape = "wide", ...image }: ImageThumbnailProps) {
  const store = useContext(ViewerContext)!;
  const id = useId();
  const node = useRef<HTMLElement | null>(null);
  const key = `${id}/0`;
  useViewerSource(store, id, node, [{ key, part: id, image }]);
  return (
    <Thumb
      image={image}
      shape={shape}
      onOpen={() => store.open(key)}
      rootRef={(el) => {
        node.current = el;
      }}
    />
  );
}

export interface ImageGalleryItem extends ImageSource {
  /** Identifiant stable de l'image. */
  id: string;
}

export interface ImageGalleryGroup {
  /** Identifiant stable du groupe. */
  id: string;
  /** Nom du groupe : « exemple.com ». Il nomme la liste et la tuile « + N ». */
  label: string;
  /** Images, de la plus ancienne à la plus récente. */
  images: ReadonlyArray<ImageGalleryItem>;
}

type GallerySource =
  | { images: ReadonlyArray<ImageGalleryItem>; groups?: never }
  | { groups: ReadonlyArray<ImageGalleryGroup>; images?: never };

export type ImageGalleryProps = GallerySource & {
  /** Nom de la galerie : « Captures de l'agent ». */
  label: string;
  /** Forme des vignettes. Défaut : `square`. */
  shape?: ImageShape;
  /** Vignettes visibles par groupe, les plus récentes ; les autres derrière « + N ». Défaut : toutes. */
  visible?: number;
  /** Sans effet depuis 2.2.0 : la vue agrandie n'a plus de bouton (D-614). Gardée pour ne rien casser. */
  onDownload?: (image: ImageGalleryItem) => void;
  /** La vue agrandie montre une image sans `src` : l'app la lit, puis passe `src`. */
  onView?: (image: ImageGalleryItem) => void;
};

/** Galerie : vignettes en groupes, légendes, « + N » pour les plus anciennes ; ← → parcourent un groupe, ou tout le périmètre (D-383, D-614). */
function ImageGalleryView(props: ImageGalleryProps) {
  return (
    <InScope>
      <GalleryInScope {...props} />
    </InScope>
  );
}

function GalleryInScope(props: ImageGalleryProps) {
  const { label, shape = "square", visible, onView } = props;
  const m = useMessages();
  const store = useContext(ViewerContext)!;
  const id = useId();
  const node = useRef<HTMLElement | null>(null);
  const grouped = !!props.groups;
  const groups: ReadonlyArray<ImageGalleryGroup> = props.groups ?? [{ id: "", label, images: props.images ?? [] }];
  const keyOf = (group: ImageGalleryGroup, image: ImageGalleryItem) => `${id}/${group.id}/${image.id}`;
  const open = (group: ImageGalleryGroup, image: ImageGalleryItem | undefined) => image && store.open(keyOf(group, image));
  const rootRef = (el: HTMLElement | null) => {
    node.current = el;
  };

  // Toutes les images, cachées derrière « + N » comprises, dans l'ordre des groupes.
  useViewerSource(
    store,
    id,
    node,
    groups.flatMap((group) =>
      group.images.map((image) => ({
        key: keyOf(group, image),
        part: `${id}/${group.id}`,
        image,
        view: onView ? () => onView(image) : undefined,
      })),
    ),
  );

  const lists = groups
    .filter((group) => group.images.length)
    .map((group, n) => {
      const count = visible === undefined ? group.images.length : Math.max(0, Math.min(visible, group.images.length));
      const hidden = group.images.length - count;
      return (
        <ul key={group.id} ref={grouped || n > 0 ? undefined : rootRef} aria-label={group.label} className="m-0 flex min-w-0 list-none flex-wrap items-start gap-2 p-0">
          {hidden > 0 && (
            <li className={cx("max-w-full", WIDTH[shape])}>
              <RACButton
                aria-label={m.imageMoreLabel(hidden, group.label)}
                onPress={() => open(group, group.images[hidden - 1])}
                data-image-more=""
                className={cx(
                  buttonReset,
                  TILE,
                  RATIO[shape],
                  "cursor-default p-0 font-sans text-md text-fg-2 transition-colors duration-[var(--dur-fast)] ease-standard data-hovered:border-line-strong data-hovered:text-fg",
                  focusRing,
                )}
              >
                {m.imageMore(hidden)}
              </RACButton>
            </li>
          )}
          {group.images.slice(hidden).map((image) => (
            <li key={image.id} className="max-w-full min-w-0">
              <Thumb image={image} shape={shape} onOpen={() => open(group, image)} />
            </li>
          ))}
        </ul>
      );
    });
  if (!lists.length) return null;

  return grouped ? (
    <div ref={rootRef} role="group" aria-label={label} className="flex min-w-0 flex-wrap items-start gap-3">
      {lists}
    </div>
  ) : (
    lists[0]
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
export const ImageThumbnail: MemoExoticComponent<(props: ImageThumbnailProps) => ReactNode> = memo(ImageThumbnailView);
ImageThumbnail.displayName = "ImageThumbnail";
export const ImageGallery: MemoExoticComponent<(props: ImageGalleryProps) => ReactNode> = memo(ImageGalleryView);
ImageGallery.displayName = "ImageGallery";
export const ImageViewerScope: MemoExoticComponent<(props: ImageViewerScopeProps) => ReactNode> = memo(ImageViewerScopeView);
ImageViewerScope.displayName = "ImageViewerScope";
