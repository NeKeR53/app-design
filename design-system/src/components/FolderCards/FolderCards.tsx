/*
 * Des dossiers qu'on ouvre, dessinés. Spec : FolderCards.spec.md. Décisions : D-848, D-863.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Check } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { ThingRow, type Thing } from "../../lib/thing";
import { useMessages } from "../../provider/SocleProvider";
import { InlineEdit } from "../InlineEdit/InlineEdit";

export interface FolderCard {
  id: string;
  label: string;
  /** Où il est : « Documents ». */
  detail?: string;
  hue?: Hue;
  /** Ce qu'il contient ; cinq tuiles au plus se voient. */
  contents?: readonly Thing[];
  /** Le dossier ouvert en ce moment. */
  isCurrent?: boolean;
  onOpen: () => void;
  /** Le nom se change sur place. */
  onRename?: (name: string) => void | Promise<unknown>;
  /** Son nom s'ouvre à la saisie : un dossier qu'on vient de créer. */
  isRenaming?: boolean;
  onRenamingChange?: (isRenaming: boolean) => void;
  /** Ses boutons, toujours visibles : `Button`, `IconButton`. */
  actions?: ReactNode;
}

export interface FolderCardsProps {
  /** Nom de la liste ; il ne s'écrit pas. */
  label: string;
  folders: readonly FolderCard[];
}

const MAX_CONTENTS = 5;

/** `pt-4` : la place de l'onglet et de l'anneau. En marge du bouton, elle s'annulait dans une pile (D-863). */
function FolderView({ folder: f }: { folder: FolderCard }) {
  const m = useMessages();
  const { onRename } = f;
  return (
    <li data-folder={f.id} {...(f.isCurrent ? { "data-current": "" } : {})} className="flex min-w-0 flex-col gap-3 pt-4">
      <RACButton
        aria-label={f.isCurrent ? `${f.label}, ${m.folderCurrent}` : m.folderOpen(f.label)}
        onPress={f.onOpen}
        data-hue={f.hue}
        {...hueStyle(f.hue)}
        className={cx(buttonReset, "socle-folder relative flex h-33 w-full cursor-default items-end p-4", focusRing)}
      >
        {f.contents && <ThingRow things={f.contents.slice(0, MAX_CONTENTS)} size={24} describe={m.folderContents} />}
      </RACButton>
      <div className="flex min-w-0 items-baseline gap-2.5">
        <div className="min-w-0 font-semibold">
          {onRename ? (
            <InlineEdit value={f.label} label={m.folderName} isRequired onSave={onRename} {...(f.isRenaming === undefined ? {} : { isEditing: f.isRenaming })} {...(f.onRenamingChange ? { onEditingChange: f.onRenamingChange } : {})} />
          ) : (
            <span className="block truncate">{f.label}</span>
          )}
        </div>
        {f.detail && <span className="min-w-0 truncate text-sm text-fg-2">{f.detail}</span>}
      </div>
      {(f.isCurrent || f.actions) && (
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {f.isCurrent && (
            <span className="mr-1 inline-flex items-center gap-1.5 font-medium text-accent-text">
              <Check size={16} strokeWidth={2.4} />
              {m.folderCurrent}
            </span>
          )}
          {f.actions}
        </div>
      )}
    </li>
  );
}

const Folder: MemoExoticComponent<(props: { folder: FolderCard }) => ReactNode> = memo(FolderView);
Folder.displayName = "FolderCards.Folder";

function FolderCardsView({ label, folders }: FolderCardsProps) {
  return (
    <ul aria-label={label} className="socle-box m-0 grid w-full min-w-0 list-none grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-x-6 gap-y-6 p-0 font-sans text-md text-fg">
      {folders.map((f) => (
        <Folder key={f.id} folder={f} />
      ))}
    </ul>
  );
}

export const FolderCards: MemoExoticComponent<(props: FolderCardsProps) => ReactNode> = memo(FolderCardsView);
FolderCards.displayName = "FolderCards";
