import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ScheduleGrid } from "./ScheduleGrid";

const meta: Meta<typeof ScheduleGrid> = {
  title: "Composants/ScheduleGrid",
  component: ScheduleGrid,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof ScheduleGrid>;

const DAYS = 14;
const onPerson = fn();

/** Deux semaines, deux personnes, un jalon, aujourd'hui (D-591). */
export const Planning: Story = {
  render: () => (
    <div className="p-4">
      <ScheduleGrid aria-label="Planning" days={DAYS} pannable>
        <ScheduleGrid.Corner>Personne</ScheduleGrid.Corner>
        <ScheduleGrid.Period span={DAYS}>Décembre</ScheduleGrid.Period>
        {Array.from({ length: DAYS }, (_, i) => (
          <ScheduleGrid.Day key={i} scale="days" isToday={i === 3}>
            {i + 1}
          </ScheduleGrid.Day>
        ))}
        <ScheduleGrid.Milestones label="Jalons">
          <ScheduleGrid.Milestone day={9} status="late" aria-label="Jalon Version 2">
            <span>Version 2</span>
          </ScheduleGrid.Milestone>
        </ScheduleGrid.Milestones>
        <ScheduleGrid.Band>Équipe</ScheduleGrid.Band>
        {["Alice", "Bruno"].map((name, row) => (
          <>
            <ScheduleGrid.Label key={`${name}-label`} onPress={() => onPerson(name)}>
              {name}
            </ScheduleGrid.Label>
            <ScheduleGrid.Track key={`${name}-track`} data-person={name}>
              {Array.from({ length: DAYS }, (_, i) => (
                <ScheduleGrid.Slot key={i} column={i} edge="week" status={i % 7 >= 5 ? "non-working" : row && i === 2 ? "absence" : "working"} />
              ))}
              <ScheduleGrid.Bar column={row ? 3 : 0} span={4} aria-label={`APP-${row + 1}`}>
                APP-{row + 1}
              </ScheduleGrid.Bar>
              <ScheduleGrid.Bar column={8} span={3} offset={0.5} duration={2} tone={row ? "history" : "remaining"} isLate={!row} aria-label={`APP-${row + 3}`}>
                APP-{row + 3}
              </ScheduleGrid.Bar>
            </ScheduleGrid.Track>
          </>
        ))}
        <ScheduleGrid.Marker day={9} kind="milestone" status="late" />
        <ScheduleGrid.Marker day={3} kind="today" />
      </ScheduleGrid>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const grid = c.getByRole("region", { name: "Planning" });
    const track = canvasElement.querySelector<HTMLElement>('[data-schedule="track"]')!;
    const day = track.getBoundingClientRect().width / DAYS;
    const bar = c.getByRole("button", { name: "APP-3" });
    // Demi-jour de décalage puis deux jours : la barre commence au milieu de son premier jour.
    await expect(bar.getBoundingClientRect().left - track.getBoundingClientRect().left).toBeCloseTo(8.5 * day + 1, 0);
    await expect(bar.getBoundingClientRect().width).toBeCloseTo(2 * day - 2, 0);
    await expect(grid.querySelector('[aria-current="date"]')).toHaveTextContent("4");
    await userEvent.click(c.getByRole("button", { name: "Alice" }));
    await expect(onPerson).toHaveBeenCalledWith("Alice");
  },
};

/** Élément le plus haut au point donné, repères compris (ils ne prennent pas le pointeur). */
function topAt(root: HTMLElement, x: number, y: number) {
  const markers = [...root.querySelectorAll<HTMLElement>('[data-schedule="grid"] > span[aria-hidden="true"]')];
  for (const m of markers) m.style.pointerEvents = "auto";
  const hit = document.elementFromPoint(x, y);
  for (const m of markers) m.style.pointerEvents = "";
  return hit;
}

/**
 * Les repères passent derrière les barres, prévues, passées, à planifier et choisie, mais restent visibles sur les
 * cases (travaillées, non travaillées, absence), les bandes et la ligne des jalons.
 */
export const ReperesDerriere: Story = {
  render: () => (
    <div className="p-4">
      <ScheduleGrid aria-label="Repères" days={DAYS}>
        <ScheduleGrid.Corner>Personne</ScheduleGrid.Corner>
        <ScheduleGrid.Period span={DAYS}>Décembre</ScheduleGrid.Period>
        {Array.from({ length: DAYS }, (_, i) => (
          <ScheduleGrid.Day key={i} scale="days" isToday={i === 5}>
            {i + 1}
          </ScheduleGrid.Day>
        ))}
        <ScheduleGrid.Milestones label="Jalons">
          <ScheduleGrid.Milestone day={1} status="on-track" aria-label="Jalon Lancement">
            <span>Lancement</span>
          </ScheduleGrid.Milestone>
        </ScheduleGrid.Milestones>
        <ScheduleGrid.Band>Équipe</ScheduleGrid.Band>
        {(["remaining", "history", "pool", "selected", "free"] as const).map((kind) => (
          <>
            <ScheduleGrid.Label key={`${kind}-label`}>{kind}</ScheduleGrid.Label>
            <ScheduleGrid.Track key={`${kind}-track`} data-row={kind} variant={kind === "pool" ? "pool" : "default"}>
              {Array.from({ length: DAYS }, (_, i) => (
                <ScheduleGrid.Slot key={i} column={i} edge="week" status={kind === "free" && i === 5 ? "absence" : i % 7 >= 5 ? "non-working" : "working"} />
              ))}
              {kind !== "free" && (
                <ScheduleGrid.Bar
                  column={4}
                  span={8}
                  tone={kind === "selected" ? "remaining" : kind}
                  aria-pressed={kind === "selected" ? true : undefined}
                  aria-label={`Barre ${kind}`}
                >
                  Un titre de ticket assez long pour passer sous les deux repères
                </ScheduleGrid.Bar>
              )}
            </ScheduleGrid.Track>
          </>
        ))}
        <ScheduleGrid.Marker day={9} kind="milestone" status="late" />
        <ScheduleGrid.Marker day={5} kind="today" />
      </ScheduleGrid>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const markers = [...canvasElement.querySelectorAll<HTMLElement>('[data-schedule="grid"] > span[aria-hidden="true"]')];
    await expect(markers).toHaveLength(2);
    for (const marker of markers) {
      const r = marker.getBoundingClientRect();
      const x = r.left + r.width / 2;
      // Sur chaque barre : la barre est devant le trait.
      for (const kind of ["remaining", "history", "pool", "selected"]) {
        const bar = c.getByRole("button", { name: `Barre ${kind}` });
        const b = bar.getBoundingClientRect();
        await expect(topAt(canvasElement, x, b.top + b.height / 2)).toBe(bar);
      }
      // Hors des barres : le trait est devant la case, la bande et la ligne des jalons.
      const free = canvasElement.querySelector<HTMLElement>('[data-row="free"]')!.getBoundingClientRect();
      await expect(topAt(canvasElement, x, free.top + free.height / 2)).toBe(marker);
      const band = canvasElement.querySelector<HTMLElement>('[data-schedule="band"]')!.getBoundingClientRect();
      await expect(topAt(canvasElement, x, band.top + band.height / 2)).toBe(marker);
      const pool = canvasElement.querySelector<HTMLElement>('[data-row="pool"]')!.getBoundingClientRect();
      await expect(topAt(canvasElement, x, pool.top + 3)).toBe(marker);
    }
    // Ligne des jalons, sous le repère du jalon (jour 10).
    const milestone = markers[0]!.getBoundingClientRect();
    const row = canvasElement.querySelector<HTMLElement>('[data-schedule="band"]')!.previousElementSibling!.getBoundingClientRect();
    await expect(topAt(canvasElement, milestone.left + milestone.width / 2, row.top + row.height / 2)).toBe(markers[0]);
  },
};
