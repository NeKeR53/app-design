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
