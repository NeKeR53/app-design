import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "./IconButton";
import { SocleProvider } from "../../provider/SocleProvider";
import { Eye, Folder, Globe, ListDetail, PanelLeft, Search, Settings, X } from "../../icons";

const meta: Meta<typeof IconButton> = {
  title: "Composants/IconButton",
  component: IconButton,
  parameters: { layout: "padded" },
  args: { icon: <Search />, label: "Rechercher", shortcut: "Mod+K", onPress: fn() },
};
export default meta;
type Story = StoryObj<typeof IconButton>;
const body = () => within(document.body);

export const ParDefaut: Story = {};

/** Tous les états, côte à côte. */
export const Etats: Story = {
  render: () => (
    <div className="flex items-center gap-0.5">
      <IconButton icon={<PanelLeft />} label="Replier la sidebar" shortcut="Mod+B" />
      <IconButton icon={<ListDetail />} label="Panneau de détail" isSelected onChange={() => {}} />
      <IconButton icon={<Settings />} label="Réglages" />
      <IconButton icon={<X />} label="Fermer" isDisabled />
    </div>
  ),
};

/** L'info-bulle reprend le libellé et le raccourci (D-031, D-032). */
export const InfoBulle: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Rechercher" });
    await expect(button).toHaveAttribute("aria-keyshortcuts");
    await userEvent.tab();
    const tip = await waitFor(() => body().getByRole("tooltip"));
    await expect(tip.textContent).toMatch(/Rechercher(⌘K|Ctrl\+K)/);
  },
};

/** Sans raccourci, l'info-bulle répète le nom : elle n'est pas reliée en description, le nom n'est pas lu deux fois. */
export const InfoBulleSansDoublon: Story = {
  render: () => <IconButton icon={<Settings />} label="Réglages" />,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Réglages" });
    await userEvent.tab();
    const tip = await waitFor(() => body().getByRole("tooltip"));
    await expect(tip).toHaveTextContent("Réglages");
    await expect(button.getAttribute("aria-describedby") ?? "").not.toContain(tip.id);
    await expect(button).toHaveAccessibleDescription("");
  },
};

/** Avec un raccourci, l'info-bulle ajoute une information : elle reste la description du bouton. */
export const InfoBulleRaccourci: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Rechercher" });
    await userEvent.tab();
    const tip = await waitFor(() => body().getByRole("tooltip"));
    await expect(button.getAttribute("aria-describedby")).toContain(tip.id);
  },
};

/** Bascule : un clic inverse l'état et met à jour aria-pressed (D-034). */
export const Bascule: Story = {
  render: () => {
    const [on, setOn] = useState(true);
    return <IconButton icon={<ListDetail />} label="Panneau de détail" isSelected={on} onChange={setOn} />;
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Panneau de détail" });
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "false");
  },
};

/** Désactivé : ni action, ni info-bulle. */
export const Desactive: Story = {
  args: { isDisabled: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button");
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onPress).not.toHaveBeenCalled();
    await userEvent.hover(button, { pointerEventsCheck: 0 });
    await new Promise((r) => setTimeout(r, 700));
    await expect(body().queryByRole("tooltip")).toBeNull();
  },
};

/** Icône de l'app (D-011), ici « actualiser ». */
const RefreshIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
  </svg>
);

/** Chargement (D-107) : l'icône devient une roue, les clics sont ignorés, le focus et l'info-bulle restent. */
export const Chargement: Story = {
  render: (args) => {
    const [pending, setPending] = useState(false);
    return <IconButton icon={<RefreshIcon />} label="Actualiser" shortcut="F5" isPending={pending} onPress={() => { args.onPress?.(); setPending(true); }} />;
  },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: /Actualiser/ });
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-pending", "true"));
    await expect(button).toHaveFocus();
    await expect(within(button).getByRole("progressbar", { name: "Chargement…" })).toBeInTheDocument();
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    // Un clic ferme l'info-bulle ; elle revient au survol suivant.
    await userEvent.unhover(button);
    await userEvent.hover(button);
    await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Actualiser"), { timeout: 1500 });
  },
};

/** Inactif avec une raison : le nom reste `label`, la raison est la description ; focusable, sans action. */
export const InactifAvecRaison: Story = {
  render: (args) => <IconButton icon={<Settings />} label="Réglages" disabledReason="Réservé aux administrateurs." {...(args.onPress ? { onPress: args.onPress } : {})} />,
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Réglages" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleDescription("Réservé aux administrateurs.");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const tip = await waitFor(() => body().getByRole("tooltip"));
    await expect(tip).toHaveTextContent("Réglages");
    await expect(tip).toHaveTextContent("Réservé aux administrateurs.");
    await userEvent.keyboard("{Enter}");
    await userEvent.click(button);
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

/** Survol (D-476) : fond `--hover` et icône en couleur d'accent du thème. */
export const SurvolAccent: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Rechercher" });
    await userEvent.hover(button);
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim();
    const probe = document.createElement("span");
    probe.style.color = accent;
    document.body.appendChild(probe);
    const expected = getComputedStyle(probe).color;
    probe.remove();
    await waitFor(() => expect(getComputedStyle(button).color).toBe(expected));
  },
};

/** Volet des secrets ouvert depuis une carte : le bouton est l'ancre et reçoit le focus à la fermeture (D-485). */
function Carte() {
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex items-center gap-2 rounded-md border border-line px-3 py-1">
        <span>api-commandes</span>
        {/* Avec un raccourci, l'info-bulle pose aussi sa référence : celle de l'app est gardée. */}
        <IconButton buttonRef={opener} icon={<Settings />} label="Secrets de api-commandes" shortcut="Mod+J" onPress={() => setOpen(true)} />
      </div>
      {open && (
        <section aria-label="Secrets de api-commandes" className="flex items-center gap-2 rounded-md border border-line p-3">
          <output data-testid="tag">{opener.current?.tagName}</output>
          <IconButton icon={<X />} label="Fermer le volet" onPress={close} />
        </section>
      )}
    </div>
  );
}

/** Élément bouton pour l'app (`buttonRef`), gardé à côté de l'info-bulle et de son raccourci (D-485). */
export const ReferenceDuBouton: Story = {
  render: () => <Carte />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const opener = c.getByRole("button", { name: "Secrets de api-commandes" });
    // Le raccourci reste posé sur l'élément : la référence de l'info-bulle et celle de l'app coexistent.
    await expect(opener).toHaveAttribute("aria-keyshortcuts");
    await userEvent.click(opener);
    await expect(c.getByTestId("tag")).toHaveTextContent("BUTTON");
    await userEvent.click(c.getByRole("button", { name: "Fermer le volet" }));
    await waitFor(() => expect(opener).toHaveFocus());
    await expect(c.queryByRole("region", { name: "Secrets de api-commandes" })).toBeNull();
  },
};

/** Lecture en cours (l'icône bat) et micro ouvert (l'anneau suit le niveau), D-578. */
export const Activite: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16 }}>
      <IconButton icon={<Search />} label="Arrêter la lecture" activity="playing" onPress={fn()} />
      <IconButton icon={<X />} label="Terminer la dictée" activity="recording" level={0.6} onPress={fn()} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Arrêter la lecture" }).querySelector(".socle-pulse")).not.toBeNull();
    const ring = canvas.getByRole("button", { name: "Terminer la dictée" }).parentElement as HTMLElement;
    await expect(ring.style.getPropertyValue("--socle-level")).toBe("0.60");
    // L'anneau épouse le bouton : un anneau rond laisse voir un survol carré (D-881).
    await expect(getComputedStyle(ring).borderRadius).toBe(getComputedStyle(ring.firstElementChild as HTMLElement).borderRadius);
  },
};

const recolor = fn();
/** L'icône d'un élément, dans sa tuile : un clic la change (D-853). À côté, une action garde le bouton transparent. */
export const TuileDUnElement: Story = {
  render: () => (
    <SocleProvider color="tinted" storageKey="icon-button-tile">
      <div className="flex w-64 flex-col gap-2">
        {([["Courrier", "blue", <Globe key="i" />], ["Dossiers", "orange", <Folder key="i" />], ["Recherche", "teal", <Search key="i" />]] as const).map(([name, hue, icon]) => (
          <div key={name} className="flex items-center gap-2">
            <IconButton icon={icon} hue={hue} label={`Changer l'icône de ${name}`} onPress={recolor} />
            <span className="flex-1">{name}</span>
            <IconButton icon={<Eye />} label={`Masquer ${name}`} onPress={fn()} />
          </div>
        ))}
        <IconButton icon={<Globe />} hue="violet" label="Changer l'icône" disabledReason="Module désactivé" />
      </div>
    </SocleProvider>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    recolor.mockClear();
    const tile = c.getByRole("button", { name: "Changer l'icône de Courrier" });
    const plain = c.getByRole("button", { name: "Masquer Courrier" });
    // Même place que les autres boutons, 2 px d'air autour de la teinte, et l'air se clique (D-862).
    const [box, other] = [tile.getBoundingClientRect(), plain.getBoundingClientRect()];
    await expect([box.width, box.height, box.top]).toEqual([other.width, other.height, other.top]);
    await expect(tile.clientHeight).toBe(other.height - 4);
    await expect(getComputedStyle(tile).backgroundClip).toBe("padding-box");
    await expect(document.elementFromPoint(box.left + box.width / 2, box.top + 1)).toBe(tile);
    await expect(getComputedStyle(plain).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    const colors = [...canvasElement.querySelectorAll<HTMLElement>("[data-hue]")].map((el) => getComputedStyle(el).backgroundColor);
    await expect(new Set(colors).size).toBe(4);
    // La teinte reste au survol.
    await userEvent.hover(tile);
    await expect(getComputedStyle(tile).backgroundColor).toBe(colors[0]);
    await userEvent.click(tile);
    await expect(recolor).toHaveBeenCalledOnce();
  },
};
