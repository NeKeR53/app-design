/*
 * Qui touche à quoi : un élément, un trait, ses accès. Spec : AccessList.spec.md. Décision : D-850.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { ThingTile, type Thing } from "../../lib/thing";
import { AccessChips, type Access } from "./AccessChips";

export interface AccessOwner extends Thing {
  accesses: readonly Access[];
}

export interface AccessListProps {
  /** Nom de la liste ; il ne s'écrit pas. */
  label: string;
  owners: readonly AccessOwner[];
}

function AccessListView({ label, owners }: AccessListProps) {
  return (
    <div className="socle-box @container w-full min-w-0 font-sans text-md text-fg">
      <ul aria-label={label} className="m-0 flex list-none flex-col gap-6.5 p-0">
        {owners.map((o) => (
          <li key={o.id} data-setting={o.id} className="grid min-w-0 items-center gap-x-5 gap-y-2.5 @[560px]:grid-cols-[180px_minmax(0,1fr)]">
            <span className="flex min-w-0 items-center gap-3">
              <ThingTile icon={o.icon} hue={o.hue} isAgent={o.isAgent} size={32} />
              <span className="min-w-0 truncate font-medium">{o.label}</span>
              <span aria-hidden className="hidden h-0.5 min-w-3 flex-1 bg-line @[560px]:block" />
            </span>
            <AccessChips label={o.label} accesses={o.accesses} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export const AccessList: MemoExoticComponent<(props: AccessListProps) => ReactNode> = memo(AccessListView);
AccessList.displayName = "AccessList";
