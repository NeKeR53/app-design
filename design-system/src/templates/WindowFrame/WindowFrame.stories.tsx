import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { WindowFrame } from "./WindowFrame";
import { LogViewer } from "../../components/LogViewer/LogViewer";
import { SocleProvider } from "../../provider/SocleProvider";
import { Workspace } from "../../patterns/Workspace/Workspace";
import { Button } from "../../components/Button/Button";
import { SearchInput } from "../../components/SearchInput/SearchInput";
import { List } from "../../components/List/List";
import type { Platform } from "../../provider/SocleProvider";

const meta: Meta<typeof WindowFrame> = {
  title: "Templates/WindowFrame",
  component: WindowFrame,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof WindowFrame>;

const lines = Array.from({ length: 80 }, (_, i) => (i === 41 ? "ERROR Test en échec : PaymentServiceTest" : `[INFO] Étape ${i + 1} terminée`));
const TITLE = "Log CI · paiement #128";

function Demo({ platform, isFullscreen = false, onAction }: { platform: Platform; isFullscreen?: boolean; onAction?: (a: string) => void }) {
  const [maximized, setMaximized] = useState(false);
  return (
    <SocleProvider
      platform={platform}
      isFullscreen={isFullscreen}
      storageKey="storybook:window"
      windowControls={{
        onMinimize: () => onAction?.("minimize"),
        onToggleMaximize: () => {
          onAction?.("toggle-maximize");
          setMaximized((v) => !v);
        },
        onClose: () => onAction?.("close"),
        isMaximized: maximized,
      }}
    >
      <WindowFrame title={TITLE}>
        <LogViewer label="Log de paiement #128" lines={lines} levels fill />
      </WindowFrame>
    </SocleProvider>
  );
}

/** Zone de la barre : le titre et les boutons sont dedans. */
const barOf = (el: HTMLElement) => el.closest<HTMLElement>("[data-socle-zone='bar']")!;
const centerX = (r: DOMRect) => r.left + r.width / 2;

export const Windows: Story = {
  render: () => <Demo platform="windows" onAction={(a) => ((window as unknown as { __winActions?: string[] }).__winActions ??= []).push(a)} />,
  play: async ({ canvasElement }) => {
    const w = window as unknown as { __winActions?: string[] };
    w.__winActions = [];
    const c = within(canvasElement);
    const title = c.getByText(TITLE);
    const bar = barOf(title);
    // Toute la barre déplace la fenêtre ; les boutons, jamais (D-458).
    await expect(bar).toHaveAttribute("data-tauri-drag-region", "deep");
    await expect(bar.querySelector("[data-socle-window-controls]")).toHaveAttribute("data-tauri-drag-region", "false");
    // Titre au centre de la fenêtre, malgré les boutons à droite.
    const box = bar.getBoundingClientRect();
    await expect(Math.abs(centerX(title.getBoundingClientRect()) - centerX(box))).toBeLessThan(1);
    // Boutons de 46 px, toute la hauteur de la barre, collés au bord droit, hors de la tabulation.
    const close = c.getByRole("button", { name: "Fermer" });
    for (const b of [c.getByRole("button", { name: "Réduire" }), c.getByRole("button", { name: "Agrandir" }), close]) {
      const r = b.getBoundingClientRect();
      await expect(r.width).toBe(46);
      await expect(r.height).toBe(box.height - 1);
      await expect(b).toHaveAttribute("tabindex", "-1");
    }
    await expect(Math.round(close.getBoundingClientRect().right)).toBe(Math.round(box.right));
    await userEvent.click(c.getByRole("button", { name: "Agrandir" }));
    await expect(c.getByRole("button", { name: "Restaurer" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Réduire" }));
    await userEvent.click(close);
    await expect(w.__winActions).toEqual(["toggle-maximize", "minimize", "close"]);
    // Le contenu remplit la place sous la barre.
    await expect(c.getByRole("log", { name: /^Log de paiement #128/ })).toBeInTheDocument();
  },
};

export const Mac: Story = {
  render: () => <Demo platform="macos" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const title = c.getByText(TITLE);
    const bar = barOf(title);
    // 78 px réservés aux boutons du système, des deux côtés pour garder le titre au centre ; aucun bouton dessiné.
    await expect(getComputedStyle(bar).paddingLeft).toBe("78px");
    await expect(getComputedStyle(bar).paddingRight).toBe("78px");
    await expect(c.queryByRole("button", { name: "Fermer" })).toBeNull();
    await expect(bar).toHaveAttribute("data-tauri-drag-region", "deep");
    await expect(Math.abs(centerX(title.getBoundingClientRect()) - centerX(bar.getBoundingClientRect()))).toBeLessThan(1);
  },
};

export const MacPleinEcran: Story = {
  render: () => <Demo platform="macos" isFullscreen />,
  play: async ({ canvasElement }) => {
    const bar = barOf(within(canvasElement).getByText(TITLE));
    // Plein écran : aucune place réservée, la barre ne déplace plus la fenêtre (D-370).
    await expect(getComputedStyle(bar).paddingLeft).toBe("8px");
    await expect(bar).not.toHaveAttribute("data-tauri-drag-region");
  },
};

export const Web: Story = {
  render: () => <Demo platform="web" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Le navigateur dessine sa barre : pas de titre ni de boutons ajoutés, le contenu commence en haut.
    await expect(c.queryByText(TITLE)).toBeNull();
    await expect(canvasElement.querySelector("[data-socle-zone='bar']")).toBeNull();
    await expect(c.getByRole("log", { name: /^Log de paiement #128/ })).toBeInTheDocument();
  },
};

/** Titre plus long que la place : il se coupe avec des points de suspension, sans passer sous les boutons. */
export const TitreLong: Story = {
  render: () => (
    <SocleProvider platform="windows" storageKey="storybook:window" windowControls={{ onMinimize() {}, onToggleMaximize() {}, onClose() {} }}>
      <WindowFrame title={"Log CI · ".concat("pipeline-de-livraison-continue-".repeat(12))}>
        <LogViewer label="Log" lines={lines} fill />
      </WindowFrame>
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const title = c.getByText(/^Log CI ·/);
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    await expect(title.getBoundingClientRect().right).toBeLessThanOrEqual(c.getByRole("button", { name: "Réduire" }).getBoundingClientRect().left);
  },
};


/**
 * Le shell de la fenêtre principale dans une fenêtre secondaire (D-620) : barre de titre, bandeau des actions, contenu
 * au centre, zone droite et zone du bas affichables (boutons au bout du bandeau) ou fixes, tout accolé.
 */
export const ShellComplet: Story = {
  render: () => (
    <SocleProvider platform="windows" storageKey="storybook:window-shell" windowControls={{ onMinimize: () => {}, onToggleMaximize: () => {}, onClose: () => {}, isMaximized: false }}>
      <WindowFrame
        title="Ticket PAY-128"
        contentBar={<SearchInput label="Rechercher dans le ticket" onChange={() => {}} />}
        contentBarActions={
          <>
            <Button size="sm">Copier la clé</Button>
            <Button size="sm">Ouvrir dans Jira</Button>
          </>
        }
      >
        <Workspace id="story-window-shell">
          <Workspace.Zone placement="center" label="Ticket" header={false}>
            <div data-testid="centre" className="h-full p-(--pad)">Description du ticket</div>
          </Workspace.Zone>
          <Workspace.Zone placement="right" label="Détails">
            <List label="Champs" items={[{ id: "t", title: "Type", meta: "Bug" }, { id: "a", title: "Assigné à", meta: "Camille Martin" }]} />
          </Workspace.Zone>
          <Workspace.Zone placement="bottom" label="Journal">
            <LogViewer label="Journal" lines={lines} appearance="flat" />
          </Workspace.Zone>
        </Workspace>
      </WindowFrame>
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const bar = barOf(c.getByText("Ticket PAY-128")).getBoundingClientRect();
    const band = c.getByRole("toolbar", { name: "Outils de la page" });
    const b = band.getBoundingClientRect();
    // Le bandeau est juste sous la barre de titre, carré, sur toute la largeur.
    await expect(Math.round(b.top)).toBe(Math.round(bar.bottom));
    await expect(Math.round(b.left)).toBe(Math.round(bar.left));
    await expect(Math.round(b.right)).toBe(Math.round(bar.right));
    await expect(getComputedStyle(band).borderTopLeftRadius).toBe("0px");
    // Actions, puis les boutons d'affichage des zones, au bout du bandeau.
    const actions = within(band).getAllByRole("button").map((el) => el.getAttribute("aria-label") ?? el.textContent);
    await expect(actions.slice(-2).every((name) => /Journal|Détails/.test(name ?? ""))).toBe(true);
    // Le centre touche le bandeau ; la zone droite touche le bord droit.
    const centre = c.getByTestId("centre").getBoundingClientRect();
    await expect(Math.round(centre.top)).toBe(Math.round(b.bottom));
    const right = canvasElement.querySelector<HTMLElement>('[data-workspace-zone="right"]')!;
    await expect(Math.round(right.getBoundingClientRect().right)).toBe(Math.round(b.right));
    // Masquer la zone droite depuis le bandeau.
    await userEvent.click(within(band).getByRole("button", { name: /Détails/ }));
    await expect(canvasElement.querySelector('[data-workspace-zone="right"]')).toBeNull();
  },
};
