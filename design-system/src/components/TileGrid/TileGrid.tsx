/*
 * Des modules ou des agents, par leur icône. Spec : TileGrid.spec.md. Décision : D-849.
 * La tuile ouvre l'élément ; le bouton dessous fait la seule chose qu'il attend (mettre à jour, finir, installer).
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { ChevronRight } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { FilterField, useListFilter } from "../../lib/filterField";
import { ThingTile, type Thing } from "../../lib/thing";
import { useMessages } from "../../provider/SocleProvider";
import { usePendingPress } from "../BackgroundTasks/taskRows";
import { Button } from "../Button/Button";
import { ProgressBar } from "../ProgressBar/ProgressBar";
import { Skeleton, SkeletonGroup } from "../Skeleton/Skeleton";

export interface GridTile extends Thing {
  /** Une phrase courte sous le nom (`cards`) : « Trie et prépare les réponses ». */
  detail?: string;
  /** À la place de la tuile d'icône : `Avatar`. */
  visual?: ReactNode;
  /** Ouvre l'élément. Sans elle, la tuile se lit. */
  onPress?: () => void;
  /** Un travail en cours, de 0 à 100 : la barre prend la place du bouton. */
  progress?: number;
  /** La seule chose qu'il attend. Une promesse garde le bouton en attente. */
  action?: { label: string; icon?: ReactNode; onPress: () => void | Promise<unknown> };
}

export interface TileGridProps {
  /** Nom de la liste ; il ne s'écrit pas. */
  label: string;
  tiles: readonly GridTile[];
  /** `grid` : grande icône, nom dessous, bouton. `cards` : icône à gauche, nom et phrase, deux par rangée. */
  look?: "grid" | "cards";
  /** La liste n'est pas encore là : autant de tuiles en attente. */
  loading?: number;
  /** Au-delà de 12 éléments, un champ filtre sur place : « Trouver un module ». */
  filterLabel?: string;
}

function FootView({ tile }: { tile: GridTile }) {
  const { action, progress, label } = tile;
  const run = usePendingPress(action?.onPress);
  if (progress !== undefined)
    return (
      <span className="flex h-(--row-h) w-[70%] items-center">
        <ProgressBar label={label} hideLabel value={progress} />
      </span>
    );
  if (!action) return null;
  return (
    <Button {...(action.icon ? { icon: action.icon } : {})} isPending={run.isPending} onPress={run.press} aria-label={`${action.label}, ${label}`}>
      {action.label}
    </Button>
  );
}

const Foot: MemoExoticComponent<(props: { tile: GridTile }) => ReactNode> = memo(FootView);
Foot.displayName = "TileGrid.Foot";

const face = {
  grid: "flex w-full min-w-0 flex-col items-center gap-3 rounded-lg px-2 pt-4 pb-2.5 text-center",
  cards: "flex w-full min-w-0 items-center gap-3.5 rounded-lg px-3.5 py-3 text-left shadow-[inset_0_0_0_1px_var(--line)]",
} as const;

function TileView({ tile, look }: { tile: GridTile; look: "grid" | "cards" }) {
  const visual = tile.visual ?? <ThingTile icon={tile.icon} hue={tile.hue} isAgent={tile.isAgent} size={look === "grid" ? 52 : 44} />;
  const inside = (
    <>
      {visual}
      {look === "grid" ? (
        <span className="max-w-full truncate font-medium">{tile.label}</span>
      ) : (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{tile.label}</span>
          {tile.detail && <span className="truncate text-sm text-fg-2">{tile.detail}</span>}
        </span>
      )}
      {look === "cards" && tile.onPress && <ChevronRight size={16} className="shrink-0 text-fg-3" />}
    </>
  );
  return (
    <li data-tile={tile.id} className={cx("flex min-w-0 flex-col items-center", look === "grid" ? "gap-1" : "gap-2")}>
      {tile.onPress ? (
        <RACButton onPress={tile.onPress} className={cx(buttonReset, face[look], "cursor-default font-sans text-md text-fg transition-[background-color,box-shadow] duration-[var(--dur-fast)] ease-standard data-hovered:bg-soft", look === "cards" && "data-hovered:shadow-[inset_0_0_0_1px_var(--line-strong)]", focusRing)}>
          {inside}
        </RACButton>
      ) : (
        <span className={face[look]}>{inside}</span>
      )}
      <Foot tile={tile} />
    </li>
  );
}

const Tile: MemoExoticComponent<(props: { tile: GridTile; look: "grid" | "cards" }) => ReactNode> = memo(TileView);
Tile.displayName = "TileGrid.Tile";

const grid = {
  grid: "-mx-2 grid grid-cols-[repeat(auto-fill,minmax(min(130px,45%),1fr))] gap-x-3.5 gap-y-6.5",
  cards: "grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3",
} as const;

function TileGridView({ label, tiles, look = "grid", loading, filterLabel }: TileGridProps) {
  const m = useMessages();
  const filter = useListFilter(tiles, filterLabel, (t) => t.label);
  if (loading)
    return (
      <SkeletonGroup label={label}>
        <div className={grid[look]}>
          {Array.from({ length: loading }, (_, i) => (
            <span key={i} className={face[look]}>
              <Skeleton shape="rect" width={look === "grid" ? 52 : 44} height={look === "grid" ? 52 : 44} />
              <Skeleton width={62} />
            </span>
          ))}
        </div>
      </SkeletonGroup>
    );
  return (
    <div className="socle-box flex w-full min-w-0 flex-col gap-5 font-sans text-md text-fg">
      {filter.field && <FilterField {...filter.field} />}
      {filter.isEmpty && (
        <p role="status" className="m-0 text-fg-2">
          {m.noResults}
        </p>
      )}
      <ul aria-label={label} className={cx("m-0 list-none p-0", grid[look])}>
        {filter.shown.map((t) => (
          <Tile key={t.id} tile={t} look={look} />
        ))}
      </ul>
    </div>
  );
}

export const TileGrid: MemoExoticComponent<(props: TileGridProps) => ReactNode> = memo(TileGridView);
TileGrid.displayName = "TileGrid";
