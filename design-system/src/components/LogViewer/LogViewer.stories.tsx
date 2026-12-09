import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { EmptyState } from "../EmptyState/EmptyState";
import { Button } from "../Button/Button";
import { Select } from "../Select/Select";
import { LogViewer, type LogLine, type LogViewerHandle } from "./LogViewer";

const MESSAGES = [
  "GET /api/health \x1b[32m200\x1b[0m 3ms",
  "INFO cache prêt (412 clés)",
  "compilation de src/module.ts",
  "\x1b[33mWARN\x1b[0m option « legacy » obsolète",
  "\x1b[1;31mERROR\x1b[0m connexion refusée : db:5432 (timeout)",
  "GET /api/items \x1b[32m200\x1b[0m 18ms",
  "terminé en 1,42 s",
  'level=warn msg="requête lente" ms=812',
];
const START = Date.parse("2026-11-23T09:14:02.000Z");

function makeLines(count: number, from = 0): LogLine[] {
  return Array.from({ length: count }, (_, i) => {
    const n = from + i;
    return { text: MESSAGES[(n * 7 + (n % 5)) % MESSAGES.length]!, time: START + n * 137 };
  });
}

const viewport = (root: HTMLElement) => within(root).getByRole("log");
const status = (root: HTMLElement) => root.querySelector("section > div:last-child") as HTMLElement;

const meta: Meta<typeof LogViewer> = {
  title: "Composants/LogViewer",
  component: LogViewer,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof LogViewer>;

const big = makeLines(20_000);

/** Journal terminé de 20 000 lignes : seules les lignes visibles sont dans la page (D-285). */
export const Statique: Story = {
  render: () => <LogViewer label="Journal du build n° 42" lines={big} />,
  play: async ({ canvasElement }) => {
    const log = viewport(canvasElement);
    await expect(log.getAttribute("aria-label")).toMatch(/^Journal du build n° 42, 20\s000 lignes$/);
    await expect(log.querySelectorAll("[data-index]").length).toBeLessThan(200);
    await expect(status(canvasElement)).toHaveTextContent(/20\s000 lignes/);
    // Journal terminé : pas de bascule Suivre ; l'heure ISO passe dans la colonne de l'horodatage.
    await expect(within(canvasElement).queryByRole("button", { name: "Suivre la fin" })).toBeNull();
    await expect(log).toHaveTextContent(/\d{2}:\d{2}:\d{2}\.\d{3}/);
  },
};

/** Barre d'outils au clavier : flèches entre les contrôles ; dans la recherche, elles restent au curseur. */
export const BarreAuClavier: Story = {
  render: () => <LogViewer label="Journal" lines={makeLines(50)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toolbar = canvas.getByRole("toolbar", { name: "Outils du journal" });
    const wrap = within(toolbar).getByRole("button", { name: "Retour à la ligne" });
    wrap.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(wrap).not.toHaveFocus();
    await expect(toolbar).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(wrap).toHaveFocus();
    const search = canvas.getByRole("combobox", { name: "Rechercher dans le journal" });
    await userEvent.type(search, "ab");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(search).toHaveFocus();
    await expect((search as HTMLInputElement).selectionStart).toBe(1);
  },
};

/** Les couleurs ANSI viennent des tokens `--ansi-n` (D-281) ; les séquences ne produisent jamais de HTML. */
export const CouleursAnsi: Story = {
  render: () => (
    <LogViewer
      label="Couleurs"
      lines={["\x1b[31mrouge\x1b[0m \x1b[1;32mvert gras\x1b[0m \x1b[38;5;208morange 256\x1b[0m <b>pas du HTML</b>", "\x1b]8;;https://exemple.fr\x07lien\x1b]8;;\x07 \x1b[7minversé\x1b[0m"]}
      timestamps={false}
    />
  ),
  play: async ({ canvasElement }) => {
    const log = viewport(canvasElement);
    const red = within(log).getByText("rouge");
    const probe = document.createElement("span");
    log.append(probe);
    probe.style.color = "var(--ansi-1)";
    await expect(getComputedStyle(red).color).toBe(getComputedStyle(probe).color);
    probe.style.color = "var(--ansi-10)";
    await expect(getComputedStyle(within(log).getByText("vert gras")).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    await expect(log.querySelector("b")).toBeNull();
    await expect(log).toHaveTextContent("<b>pas du HTML</b>");
    await expect(log).toHaveTextContent("lien inversé");
  },
};

function Live({ levels = false }: { levels?: boolean }) {
  const ref = useRef<LogViewerHandle>(null);
  const count = useRef(0);
  useEffect(() => {
    ref.current?.append(makeLines(300));
    count.current = 300;
    const timer = setInterval(() => {
      ref.current?.append(makeLines(2, count.current));
      count.current += 2;
    }, 250);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex h-[420px] flex-col">
      <LogViewer ref={ref} label="Journal du conteneur web-01" live levels={levels} fill />
    </div>
  );
}

/** En direct : le journal suit la fin ; remonter met le suivi en pause et compte les nouvelles lignes (D-288). */
export const EnDirect: Story = {
  render: () => <Live />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const log = viewport(canvasElement);
    await waitFor(() => expect(log.scrollTop).toBeGreaterThan(0));
    await expect(status(canvasElement)).toHaveTextContent("En direct");
    const follow = canvas.getByRole("button", { name: "Suivre la fin" });
    await expect(follow).toHaveAttribute("aria-pressed", "true");
    fireEvent.wheel(log, { deltaY: -200 });
    log.scrollTop = 0;
    await waitFor(() => expect(status(canvasElement)).toHaveTextContent(/Suivi en pause · \d+ nouvelles? lignes?/), { timeout: 3000 });
    await expect(follow).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Revenir à la fin" }));
    await waitFor(() => expect(status(canvasElement)).not.toHaveTextContent("Suivi en pause"));
    await waitFor(() => expect(log.scrollHeight - log.scrollTop - log.clientHeight).toBeLessThan(4));
  },
};

const levelled = makeLines(400);

/** Niveaux : filtre par DropdownMenu à choix avec compteurs (D-286), liste des erreurs qui mène à la ligne (D-287). */
export const Niveaux: Story = {
  render: () => (
    <div className="flex h-[420px] flex-col">
      <LogViewer label="Journal du build n° 42" lines={levelled} levels fill />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const errors = levelled.filter((l) => typeof l !== "string" && l.text.includes("ERROR")).length;
    await expect(status(canvasElement)).toHaveTextContent(`${errors} erreurs`);
    await userEvent.click(canvas.getByRole("button", { name: "Niveau : Tous" }));
    await userEvent.click(await body.findByRole("menuitemradio", { name: `Erreurs (${errors})` }));
    await expect(canvas.getByRole("button", { name: "Niveau : Erreurs" })).toBeInTheDocument();
    const log = viewport(canvasElement);
    for (const row of log.querySelectorAll("[data-index]")) await expect(row).toHaveTextContent("ERROR");
    // Liste des erreurs : un clic remet toutes les lignes et marque la ligne.
    await userEvent.click(canvas.getByRole("button", { name: "Liste des erreurs" }));
    const list = canvas.getByRole("grid", { name: "Erreurs du journal" });
    const rows = within(list).getAllByRole("row");
    await expect(rows).toHaveLength(errors);
    await userEvent.click(rows[3]!);
    await expect(canvas.getByRole("button", { name: "Niveau : Tous" })).toBeInTheDocument();
    await waitFor(() => expect(log.querySelector(".bg-selected")).toHaveTextContent("ERROR"));
  },
};

/** Recherche : lignes gardées, texte surligné, « n sur N », Entrée et F3 au suivant (D-289). */
export const Recherche: Story = {
  render: () => (
    <div className="flex h-[420px] flex-col">
      <LogViewer label="Journal" lines={levelled} fill />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("combobox", { name: "Rechercher dans le journal" });
    await userEvent.type(search, "timeout");
    const total = levelled.filter((l) => typeof l !== "string" && l.text.includes("timeout")).length;
    await waitFor(() => expect(canvasElement).toHaveTextContent(`1 sur ${total}`));
    await expect(viewport(canvasElement).querySelector("mark")).toHaveTextContent("timeout");
    await userEvent.keyboard("{Enter}");
    await expect(canvasElement).toHaveTextContent(`2 sur ${total}`);
    await userEvent.keyboard("{F3}");
    await expect(canvasElement).toHaveTextContent(`3 sur ${total}`);
    await userEvent.keyboard("{Shift>}{F3}{/Shift}");
    await expect(canvasElement).toHaveTextContent(`2 sur ${total}`);
    await userEvent.click(canvas.getByRole("button", { name: "Résultat précédent" }));
    await expect(canvasElement).toHaveTextContent(`1 sur ${total}`);
    await expect(viewport(canvasElement).querySelector(".bg-selected")).toHaveTextContent("timeout");
  },
};

/** Copie : les lignes affichées, sans séquences ANSI ; « Copié » annoncé (D-289). */
export const Copie: Story = {
  render: () => <LogViewer label="Journal" lines={makeLines(5)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    let copied = "";
    const original = navigator.clipboard?.writeText;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void (copied = text) },
    });
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Copier le journal" }));
      await waitFor(() => expect(canvas.getByRole("button", { name: "Copié" })).toBeInTheDocument());
      await expect(copied.split("\n")).toHaveLength(5);
      await expect(copied).not.toContain("\x1b");
      await expect(copied).toContain("GET /api/health 200 3ms");
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: original } });
    }
  },
};

/** Retour à la ligne et horodatage : deux bascules de la barre d'outils. */
export const Affichage: Story = {
  render: () => <LogViewer label="Journal" lines={[{ text: "x".repeat(400), time: START }, ...makeLines(3, 1)]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const log = viewport(canvasElement);
    await expect(log.scrollWidth).toBeGreaterThan(log.clientWidth);
    await userEvent.click(canvas.getByRole("button", { name: "Retour à la ligne" }));
    await waitFor(() => expect(log.scrollWidth).toBeLessThanOrEqual(log.clientWidth));
    await expect(log).toHaveTextContent(/\d{2}:14:02\.000/);
    await userEvent.click(canvas.getByRole("button", { name: "Horodatage" }));
    await expect(log).not.toHaveTextContent(/\d{2}:\d{2}:\d{2}\.\d{3}/);
  },
};

/** États vides : chargement, attente en direct, journal vide, état de l'app. */
export const Vide: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-3">
      <LogViewer label="Chargement" loading />
      <LogViewer label="Attente" live />
      <LogViewer label="Vide" lines={[]} />
      <LogViewer
        label="Erreur"
        empty={<EmptyState size="compact" title="Journal indisponible" description="Le service n'a pas répondu." action={<Button variant="primary">Réessayer</Button>} />}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const region = (name: string) => within(canvasElement).getByRole("region", { name });
    await expect(region("Chargement")).toHaveTextContent("Chargement du journal…");
    await expect(region("Attente")).toHaveTextContent("En attente des premières lignes…");
    await expect(region("Vide")).toHaveTextContent("Journal vide");
    await expect(region("Erreur")).toHaveTextContent("Journal indisponible");
  },
};

/** Flux brut : un morceau sans saut de ligne laisse la dernière ligne ouverte ; le suivant la complète. */
export const FluxBrut: Story = {
  render: () => {
    const Demo = () => {
      const ref = useRef<LogViewerHandle>(null);
      useEffect(() => {
        ref.current?.append("première ligne\ndeuxième ");
        ref.current?.append("moitié\ntroisième\n");
      }, []);
      return <LogViewer ref={ref} label="Flux" live timestamps={false} />;
    };
    return <Demo />;
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(status(canvasElement)).toHaveTextContent("3 lignes"));
    await expect(viewport(canvasElement)).toHaveTextContent("deuxième moitié");
  },
};

const followChanges = fn();

function NextSource() {
  const [job, setJob] = useState("build");
  return (
    <div className="flex h-[360px] flex-col">
      <LogViewer
        label={`Journal du job ${job}`}
        lines={levelled}
        levels
        live
        fill
        defaultErrorsOpen
        onFollowChange={followChanges}
        status={job === "build" ? <Button size="sm" variant="subtle" onPress={() => setJob("deploy")}>Suivre le job deploy</Button> : <span>Job deploy</span>}
      />
    </div>
  );
}

/** Journal d'un échec : liste des erreurs ouverte au départ, texte de l'app dans la barre d'état, suivi signalé à l'app (D-564). */
export const SourceSuivante: Story = {
  beforeEach: () => followChanges.mockClear(),
  render: () => <NextSource />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("grid", { name: "Erreurs du journal" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Liste des erreurs" })).toHaveAttribute("aria-pressed", "true");
    const log = viewport(canvasElement);
    await waitFor(() => expect(log.scrollTop).toBeGreaterThan(0));
    fireEvent.wheel(log, { deltaY: -200 });
    await waitFor(() => expect(followChanges).toHaveBeenCalledWith(false));
    await userEvent.click(canvas.getByRole("button", { name: "Revenir à la fin" }));
    await waitFor(() => expect(followChanges).toHaveBeenLastCalledWith(true));
    await userEvent.click(canvas.getByRole("button", { name: "Suivre le job deploy" }));
    await expect(status(canvasElement)).toHaveTextContent("Job deploy");
  },
};

/** À plat dans une zone déjà encadrée (D-605) : ni cadre ni barre d'état ; « En direct » et l'état dans le bandeau d'options. */
export const APlat: Story = {
  render: () => (
    <div className="flex h-[320px] flex-col">
      <LogViewer label="Journal du conteneur" lines={makeLines(40)} live appearance="flat" status="Mis à jour à 09:14" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const section = canvasElement.querySelector<HTMLElement>("section")!;
    await expect(getComputedStyle(section).borderTopWidth).toBe("0px");
    const toolbar = within(canvasElement).getByRole("toolbar", { name: "Outils du journal" });
    await expect(toolbar).toHaveTextContent("En direct");
    await expect(toolbar).toHaveTextContent("Mis à jour à 09:14");
    // Contrôles au rayon standard du socle, pas carrés (D-621).
    for (const el of toolbar.querySelectorAll<HTMLElement>("button.socle-btn"))
      await expect(getComputedStyle(el).borderTopLeftRadius).not.toBe("0px");
    // Pas de barre d'état en bas : le journal va jusqu'au bord.
    const log = viewport(canvasElement).getBoundingClientRect();
    await expect(Math.round(section.getBoundingClientRect().bottom - log.bottom)).toBeLessThanOrEqual(1);
    await expect(section).not.toHaveTextContent(/40 lignes/);
  },
};

const onJob = fn();

function JobsLog() {
  const [job, setJob] = useState("build");
  return (
    <div className="flex h-[420px] flex-col">
      <LogViewer
        label="Journal du job"
        lines={makeLines(60)}
        levels
        live
        appearance="flat"
        status={<span>Actualisé à 09:14</span>}
        tools={<Select label="Lignes" hideLabel isRequired width="xs" value="500" options={[{ id: "500", label: "500" }, { id: "1000", label: "1 000" }]} onChange={() => {}} />}
        sources={[
          {
            label: "Jobs",
            selectedId: job,
            onSelect: (id) => {
              onJob(id);
              setJob(id);
            },
            items: [
              { id: "build", label: "build", meta: "1 min 12 s", status: { label: "Terminé", tone: "success" } },
              { id: "test", label: "test", meta: "3 min 40 s", status: { label: "En échec", tone: "danger" } },
              { id: "deploy", label: "deploy", status: { label: "En cours", tone: "running" } },
            ],
          },
          {
            label: "Pipelines appelés",
            onSelect: onJob,
            items: [{ id: "front", label: "front / main", status: { label: "Terminé", tone: "success" } }],
          },
        ]}
      />
    </div>
  );
}

/** Log CI (D-618) : jobs et pipelines appelés à droite, au-dessus des erreurs ; état centré ; flèches de recherche seulement pendant une recherche. */
export const PanneauDesJobs: Story = {
  globals: { density: "desktop" },
  render: () => <JobsLog />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Panneau ouvert au départ : les listes de l'app d'abord, les erreurs ensuite.
    const panel = c.getByRole("complementary", { name: "Panneau latéral" });
    const headings = within(panel).getAllByRole("heading").map((h) => h.textContent);
    await expect(headings[0]).toBe("Jobs");
    await expect(headings[1]).toBe("Pipelines appelés");
    await expect(headings[2]).toMatch(/^Erreurs/);
    await expect(c.getByRole("button", { name: "Panneau latéral" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(within(panel).getByText("test"));
    await expect(onJob).toHaveBeenCalledWith("test");
    // « En direct » et l'état, même corps, centrés comme les contrôles de la barre.
    const bar = c.getByRole("toolbar", { name: "Outils du journal" }).getBoundingClientRect();
    const state = canvasElement.querySelector<HTMLElement>("[data-log-state]")!.getBoundingClientRect();
    const search = c.getByRole("combobox", { name: "Rechercher dans le journal" }).closest<HTMLElement>(".socle-box")!.getBoundingClientRect();
    await expect(Math.abs(state.top + state.height / 2 - (search.top + search.height / 2))).toBeLessThanOrEqual(0.5);
    await expect(state.bottom).toBeLessThanOrEqual(bar.bottom);
    // Les deux textes sur la même ligne, au pixel près.
    const textBox = (text: string) => {
      const walker = document.createTreeWalker(canvasElement, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode())
        if (n.textContent?.includes(text)) {
          const range = document.createRange();
          range.selectNodeContents(n);
          return range.getBoundingClientRect();
        }
      throw new Error(text);
    };
    const liveText = textBox("En direct");
    const updated = textBox("Actualisé");
    await expect([liveText.top, liveText.bottom]).toEqual([updated.top, updated.bottom]);
    // Pas de vide réservé après la recherche hors recherche (D-621) ; la recherche est centrée comme les boutons.
    const field = c.getByRole("combobox", { name: "Rechercher dans le journal" }).closest<HTMLElement>(".socle-box")!;
    await expect(Math.round(state.left - field.getBoundingClientRect().right)).toBeLessThanOrEqual(8);
    const button = c.getByRole("button", { name: /Niveau/ }).getBoundingClientRect();
    await expect(Math.abs(search.top + search.height / 2 - (button.top + button.height / 2))).toBeLessThanOrEqual(0.5);
    // Flèches précédente et suivante : seulement pendant une recherche.
    await expect(c.queryByRole("button", { name: /précédent/ })).toBeNull();
    await userEvent.type(c.getByRole("combobox", { name: "Rechercher dans le journal" }), "GET");
    await waitFor(() => expect(c.getByRole("button", { name: /précédent/ })).toBeVisible());
  },
};
