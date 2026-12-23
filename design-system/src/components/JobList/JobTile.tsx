/* Icône de qui fait le travail, 22 px. Module interne de JobList. */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { hueStyle } from "../../lib/hue";
import type { Job } from "./JobList";

function JobTileView({ job }: { job: Job }) {
  return (
    <span aria-hidden data-hue={job.hue} {...hueStyle(job.hue)} className="socle-tile inline-grid size-[22px] shrink-0 place-items-center rounded-md [&_svg]:size-3.5">
      {job.icon}
    </span>
  );
}

export const JobTile: MemoExoticComponent<(props: { job: Job }) => ReactNode> = memo(JobTileView);
JobTile.displayName = "JobList.Tile";
