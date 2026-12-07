import type { Meta, StoryObj } from "@storybook/react-vite";
import { Profiler, startTransition, useState } from "react";
import { expect, waitFor } from "storybook/test";
import { Table, type TableColumn } from "../components/Table/Table";
import { TreeView, type TreeNode } from "../components/TreeView/TreeView";

const meta: Meta = { title: "Mesures/Rendu", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

const COLS: TableColumn[] = [
  { id: "name", label: "Nom" },
  { id: "env", label: "Environnement", width: 140 },
  { id: "state", label: "État", width: 120 },
  { id: "owner", label: "Responsable", width: 160 },
];
const rows = (n: number, seed: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `r${seed}-${i}`, name: `ELEMENT_${seed}_${i}`, env: ["PROD", "REC", "DEV"][i % 3]!, state: i % 7 ? "Présent" : "Absent", owner: ["Camille", "Louis", "Hugo"][i % 3]! }));
const tree = (n: number, seed: number): TreeNode[] =>
  Array.from({ length: Math.ceil(n / 10) }, (_, d) => ({ id: `d${seed}-${d}`, label: `Dossier ${seed}-${d}`, children: Array.from({ length: 9 }, (_, f) => ({ id: `f${seed}-${d}-${f}`, label: `Fichier ${seed}-${d}-${f}.txt`, meta: "4 Ko" })) }));

/** Mesure : temps total et plus longue tâche quand l'app remplace les données dans une transition. */
async function measure(name: string, swap: () => void, done: () => boolean) {
  const tasks: number[] = [];
  const obs = new PerformanceObserver((list) => list.getEntries().forEach((e) => tasks.push(e.duration)));
  obs.observe({ type: "longtask", buffered: false });
  const start = performance.now();
  swap();
  await waitFor(() => expect(done()).toBe(true), { timeout: 20_000, interval: 5 });
  const total = performance.now() - start;
  await new Promise((r) => setTimeout(r, 100));
  obs.disconnect();
  console.log(`[mesure] ${name} : total ${Math.round(total)} ms, plus longue tâche ${Math.round(Math.max(0, ...tasks))} ms, ${tasks.length} tâches longues`);
}

function TableBench({ n }: { n: number }) {
  const [seed, setSeed] = useState(1);
  return (
    <div className="flex h-[700px] flex-col">
      <button type="button" data-swap onClick={() => startTransition(() => setSeed((s) => s + 1))}>Changer</button>
      <Profiler id={`table${n}`} onRender={(id, phase, actual) => { if (actual > 20) console.log(`[profil] ${id} ${phase} ${Math.round(actual)} ms`); }}>
        <Table label={`Mesure ${n}`} columns={COLS} rows={rows(n, seed)} storageId={`perf:${n}`} />
      </Profiler>
    </div>
  );
}
function TreeBench({ n }: { n: number }) {
  const [seed, setSeed] = useState(1);
  const nodes = tree(n, seed);
  return (
    <div className="flex h-[700px] w-[400px] flex-col">
      <button type="button" data-swap onClick={() => startTransition(() => setSeed((s) => s + 1))}>Changer</button>
      <TreeView aria-label="Mesure" nodes={nodes} expandedIds={nodes.map((d) => d.id)} />
    </div>
  );
}
const run = (label: string, seedText: (s: number) => string) => async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  for (let s = 2; s <= 4; s++)
    await measure(label, () => canvasElement.querySelector<HTMLButtonElement>("[data-swap]")!.click(), () => canvasElement.textContent!.includes(seedText(s)));
};

export const Table90: Story = { render: () => <TableBench n={90} />, play: run("Table 90 lignes", (s) => `ELEMENT_${s}_0`) };
export const Table400: Story = { render: () => <TableBench n={400} />, play: run("Table 400 lignes", (s) => `ELEMENT_${s}_0`) };
export const Table3000: Story = { render: () => <TableBench n={3000} />, play: run("Table 3000 lignes", (s) => `ELEMENT_${s}_0`) };
export const Arbre1000: Story = { render: () => <TreeBench n={1000} />, play: run("Arbre 1000 nœuds", (s) => `Dossier ${s}-0`) };

/** Montage : la page montre la table dans une transition (changement de vue). */
function MountBench({ n }: { n: number }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="flex h-[700px] flex-col">
      <button type="button" data-swap onClick={() => startTransition(() => setShown((s) => s + 1))}>Changer</button>
      {shown % 2 === 1 && <Table key={shown} label={`Montage ${n}`} columns={COLS} rows={rows(n, shown)} storageId={`perf:m${n}`} />}
    </div>
  );
}
export const MontageTable90: Story = { render: () => <MountBench n={90} /> };
