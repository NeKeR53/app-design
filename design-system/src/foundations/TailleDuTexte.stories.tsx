import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { SocleProvider, TEXT_SCALE, clampTextScale, useSocle } from "../provider/SocleProvider";
import { Button } from "../components/Button/Button";
import { TextInput } from "../components/TextInput/TextInput";
import { Select } from "../components/Select/Select";
import { Slider } from "../components/Slider/Slider";
import { Table } from "../components/Table/Table";
import { Sidebar } from "../patterns/Sidebar/Sidebar";

/**
 * Taille du texte (D-632) : l'utilisateur agrandit ou réduit le texte de 90 % à 130 %. Les tailles `--fs-*` et
 * les hauteurs de ligne des contrôles (`--row-h`, `--row2-h`, `--bar-h`, `--btn-h-sm`) suivent, dans les deux densités.
 */
const meta: Meta = {
  title: "Fondations/Taille du texte",
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("text-demo")) localStorage.removeItem(k);
    return () => {
      document.documentElement.style.removeProperty("--text-scale");
    };
  },
};
export default meta;
type Story = StoryObj;

const ROWS = [
  { id: "1", name: "Rapport annuel", owner: "Camille" },
  { id: "2", name: "Budget prévisionnel", owner: "Hugo" },
];

function Controls() {
  const { textScale, setTextScale, messages } = useSocle();
  return (
    <div className="flex items-end gap-3">
      <Slider
        label={messages.textScaleLabel}
        value={textScale}
        onChange={setTextScale}
        minValue={TEXT_SCALE.min}
        maxValue={TEXT_SCALE.max}
        step={TEXT_SCALE.step}
        formatOptions={{ style: "percent" }}
        width="md"
      />
      <Button variant="secondary" onPress={() => setTextScale(null)}>
        Taille par défaut
      </Button>
    </div>
  );
}

function Demo({ textScale }: { textScale?: number }) {
  return (
    <SocleProvider storageKey="text-demo" {...(textScale !== undefined ? { textScale } : {})}>
      <div className="flex h-[520px]">
        <div className="w-(--side-w)">
          <Sidebar selectedId="docs" onSelectionChange={() => {}} account={<Sidebar.Account name="Camille Martin" detail="Admin" onSettings={() => {}} />}>
            <Sidebar.Item id="home" label="Accueil" />
            <Sidebar.Item id="docs" label="Documents" count={4} />
            <Sidebar.Item id="arch" label="Archives" />
          </Sidebar>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4">
          <Controls />
          <div className="flex items-end gap-2">
            <TextInput label="Titre" defaultValue="Rapport annuel" width="md" />
            <Select
              label="État"
              width="sm"
              defaultValue="draft"
              options={[
                { id: "draft", label: "Brouillon" },
                { id: "done", label: "Publié" },
              ]}
            />
            <Button>Enregistrer</Button>
            <Button size="sm" variant="secondary">
              Petit bouton
            </Button>
          </div>
          <Table
            label="Documents"
            columns={[
              { id: "name", label: "Nom" },
              { id: "owner", label: "Propriétaire", width: 180 },
            ]}
            rows={ROWS}
          />
        </div>
      </div>
    </SocleProvider>
  );
}

/** Taille d'un token de texte, calculée sur une sonde. */
function px(token: string): number {
  const probe = document.createElement("span");
  probe.style.fontSize = `var(${token})`;
  document.body.appendChild(probe);
  const v = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  return v;
}
const BASE_MD = () => (document.documentElement.dataset.density === "desktop" ? 13 : 14);

/** Défaut : aucune variable posée, rendu inchangé. */
export const ParDefaut: Story = {
  render: () => <Demo />,
  play: async () => {
    await expect(document.documentElement.style.getPropertyValue("--text-scale")).toBe("");
    await expect(px("--fs-md")).toBeCloseTo(BASE_MD(), 2);
  },
};

/** textScale 1,3 : texte à 130 %, hauteurs de ligne arrondies au pixel, contrôles alignés et sans débordement. */
export const Agrandi: Story = {
  render: () => <Demo textScale={1.3} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(document.documentElement.style.getPropertyValue("--text-scale")).toBe("1.3"));
    await expect(px("--fs-md")).toBeCloseTo(BASE_MD() * 1.3, 1);
    // Le texte tient dans chaque contrôle d'une ligne : bouton, champ, ligne de tableau, entrée de la sidebar.
    const fits = (el: Element) => expect(el.scrollHeight).toBeLessThanOrEqual(el.clientHeight + 1);
    const save = c.getByRole("button", { name: "Enregistrer" });
    await fits(save);
    await fits(c.getByRole("button", { name: "Petit bouton" }));
    await fits(c.getByRole("textbox", { name: /^Titre/ }));
    await fits(c.getAllByRole("row")[1]!);
    await fits(c.getByText("Accueil").closest("[role]")!);
    // Hauteur entière : pas de trait flou.
    await expect(save.getBoundingClientRect().height % 1).toBe(0);
    // Champ et bouton gardent la même hauteur côte à côte.
    const input = c.getByRole("textbox", { name: /^Titre/ });
    await expect(Math.abs(save.getBoundingClientRect().height - input.getBoundingClientRect().height)).toBeLessThanOrEqual(2);
  },
};

/** Réduit à 0,9. */
export const Reduit: Story = {
  render: () => <Demo textScale={0.9} />,
  play: async () => {
    await waitFor(() => expect(document.documentElement.style.getPropertyValue("--text-scale")).toBe("0.9"));
    await expect(px("--fs-md")).toBeCloseTo(BASE_MD() * 0.9, 1);
  },
};

/** Le choix de l'utilisateur est mémorisé (`storageKey:text-scale`) et passe avant le défaut de l'app. */
export const ChoixMemorise: Story = {
  render: () => <Demo textScale={0.9} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const slider = c.getAllByRole("slider")[0]!;
    await userEvent.click(slider);
    for (let i = 0; i < 4; i++) await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(localStorage.getItem("text-demo:text-scale")).toBe("1.1"));
    await expect(document.documentElement.style.getPropertyValue("--text-scale")).toBe("1.1");
    await userEvent.click(c.getByRole("button", { name: "Taille par défaut" }));
    await waitFor(() => expect(localStorage.getItem("text-demo:text-scale")).toBeNull());
    await expect(document.documentElement.style.getPropertyValue("--text-scale")).toBe("0.9");
  },
};

/** Bornes : 0,9 à 1,3, pas de 0,05 ; une valeur illisible rend 1. */
export const Bornes: Story = {
  render: () => <Demo />,
  play: async () => {
    await expect(clampTextScale(2)).toBe(1.3);
    await expect(clampTextScale(0.5)).toBe(0.9);
    await expect(clampTextScale(1.07)).toBe(1.05);
    await expect(clampTextScale(1.124)).toBe(1.1);
    await expect(clampTextScale(Number.NaN)).toBe(1);
  },
};
