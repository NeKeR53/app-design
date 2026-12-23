import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Modal, type ModalSize } from "./Modal";
import { useConfirm, type ConfirmOptions } from "./useConfirm";
import { Button } from "../Button/Button";
import { List } from "../List/List";
import { TextInput } from "../TextInput/TextInput";
import { X } from "../../icons";

const meta: Meta<typeof Modal> = {
  title: "Composants/Modal",
  component: Modal,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Modal>;
const body = () => within(document.body);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ---------- Exemples (données factices génériques) ---------- */

const fieldClass = "h-(--row-h) rounded-md border border-line-strong bg-surface px-2.5 font-sans text-md text-fg";

function Fields() {
  return (
    <>
      <label className="flex flex-col gap-1">
        <span className="font-medium">Nom</span>
        <input className={fieldClass} placeholder="Ex. Atelier d'automne" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-medium">Description</span>
        <textarea className={`${fieldClass} h-20 py-2`} />
      </label>
    </>
  );
}

function Rows({ n }: { n: number }) {
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          {["Nom", "Responsable", "Échéance"].map((h) => (
            <th key={h} className="border-b border-line px-2 py-1.5 text-left text-sm font-medium text-fg-3">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: n }, (_, i) => (
          <tr key={i}>
            <td className="border-b border-line px-2 py-1.5">Projet importé {i + 1}</td>
            <td className="border-b border-line px-2 py-1.5">{["Camille Martin", "Sam Leroy", "Noa Petit"][i % 3]}</td>
            <td className="border-b border-line px-2 py-1.5">{(i % 28) + 1}/12/2026</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Une modale ouverte par un bouton, avec Annuler et une action. */
function Demo({
  size = "md",
  label = "Nouveau projet",
  title = "Nouveau projet",
  description = "Il sera visible par toute l'équipe.",
  children = <Fields />,
  busy = false,
  defaultOpen = false,
  extra,
}: {
  size?: ModalSize;
  label?: string;
  title?: string;
  description?: ReactNode;
  children?: ReactNode;
  busy?: boolean;
  defaultOpen?: boolean;
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Button variant="primary" onPress={() => setOpen(true)}>
        {label}
      </Button>
      <Modal
        isOpen={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        size={size}
        isBusy={busy}
        footer={
          <>
            {extra}
            <Button onPress={() => setOpen(false)} isDisabled={busy}>
              Annuler
            </Button>
            <Button variant="primary" onPress={() => setOpen(false)} isPending={busy}>
              Créer
            </Button>
          </>
        }
      >
        {children}
      </Modal>
    </>
  );
}

async function openWith(canvasElement: HTMLElement, name: string) {
  const trigger = within(canvasElement).getByRole("button", { name });
  await userEvent.click(trigger);
  const dialog = await waitFor(() => body().getByRole("dialog"));
  return { trigger, dialog };
}

/* ---------- Stories d'apparence ---------- */

export const ParDefaut: Story = { render: () => <Demo defaultOpen /> };

/** Les quatre tailles (D-120) ; sur mobile, centrée ou plein écran (D-121). `xl` reçoit un gabarit, sans marge. */
export const Tailles: Story = {
  render: () => {
    const [size, setSize] = useState<ModalSize | null>(null);
    return (
      <div className="flex gap-2">
        {(["sm", "md", "lg", "xl"] as const).map((s) => (
          <Button key={s} onPress={() => setSize(s)}>
            {`Taille ${s}`}
          </Button>
        ))}
        <Modal
          isOpen={size !== null}
          onOpenChange={() => setSize(null)}
          title={`Taille ${size}`}
          size={size ?? "md"}
          {...(size === "xl" ? {} : { footer: <Button onPress={() => setSize(null)}>Fermer</Button> })}
        >
          {size === "xl" ? (
            <div className="grid h-full grid-cols-[220px_1fr]">
              <nav className="border-r border-line bg-surface-side p-2 text-fg-2">Dossiers</nav>
              <div className="p-(--dlg-pad)">Un gabarit, contre les bords.</div>
            </div>
          ) : size === "lg" ? (
            <Rows n={6} />
          ) : (
            <p className="m-0">Contenu d'exemple.</p>
          )}
        </Modal>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const widths: Record<string, number> = { sm: 400, md: 560, lg: 800 };
    for (const [s, w] of Object.entries(widths)) {
      await userEvent.click(within(canvasElement).getByRole("button", { name: `Taille ${s}` }));
      const dialog = await waitFor(() => body().getByRole("dialog"));
      // offsetWidth : mesure sans le zoom d'ouverture (97 %).
      const width = dialog.parentElement!.offsetWidth;
      // Mobile (D-121) : sm et md sur toute la largeur moins 16 px de marge, lg en plein écran.
      const vw = window.innerWidth;
      const expected = vw < 641 ? (s === "lg" ? vw : vw - 32) : Math.min(w, vw - 64);
      await expect(width).toBe(expected);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    }
  },
};

/** Toute la fenêtre, sans titre ni × : le contenu a sa barre et sa flèche de retour (D-825). */
export const TouteLaFenetre: Story = {
  render: () => {
    const [isOpen, setOpen] = useState(false);
    return (
      <>
        <Button onPress={() => setOpen(true)}>Ouvrir en grand</Button>
        <Modal isOpen={isOpen} onOpenChange={setOpen} title="Réglages" size="window">
          <div className="flex h-(--bar-h) items-center gap-2 border-b border-line px-3">
            <Button onPress={() => setOpen(false)}>Revenir</Button>
          </div>
          <div className="p-(--pad)">Contenu d'exemple.</div>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const open = within(canvasElement).getByRole("button", { name: "Ouvrir en grand" });
    await userEvent.click(open);
    const dialog = await waitFor(() => body().getByRole("dialog", { name: "Réglages" }));
    await expect(dialog.offsetWidth).toBe(document.documentElement.clientWidth);
    await expect(dialog.offsetHeight).toBe(window.innerHeight);
    await expect(within(dialog).queryByRole("button", { name: "Fermer" })).toBeNull();
    await userEvent.click(within(dialog).getByRole("button", { name: "Revenir" }));
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(open).toHaveFocus());
    await userEvent.click(open);
    await waitFor(() => body().getByRole("dialog"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
  },
};

/** Sur mobile (≤ 640 px) : `sm` et `md` centrées, `lg` et `xl` en plein écran (D-121). Choisir un format mobile dans la barre de Storybook. */
export const Mobile: Story = {
  render: () => <Demo size="lg" title="Aperçu de l'import" description="24 lignes lues dans le fichier." label="Aperçu" defaultOpen>{<Rows n={24} />}</Demo>,
};

/* ---------- Stories de comportement ---------- */

/** Échap et le × ferment ; le focus revient au déclencheur (D-125). */
export const Echap: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const { trigger } = await openWith(canvasElement, "Nouveau projet");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    await openWith(canvasElement, "Nouveau projet");
    await userEvent.click(body().getByRole("button", { name: "Fermer" }));
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  },
};

/** Clic hors : ferme ; après une saisie, la modale reste ouverte (D-122). */
export const ClicHors: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const overlay = () => body().getByRole("dialog").parentElement!.parentElement!;
    await openWith(canvasElement, "Nouveau projet");
    await userEvent.click(overlay());
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    await openWith(canvasElement, "Nouveau projet");
    await userEvent.type(body().getByLabelText("Nom"), "Atelier");
    await userEvent.click(overlay());
    await wait(300);
    await expect(body().getByRole("dialog")).toBeInTheDocument();
    await expect(body().getByLabelText("Nom")).toHaveValue("Atelier");
  },
};

/** Action en cours : ni Échap, ni clic hors, ni × ne ferment (D-122). */
export const Occupee: Story = {
  render: () => <Demo busy defaultOpen />,
  play: async () => {
    const dialog = await waitFor(() => body().getByRole("dialog"));
    await expect(dialog).toHaveAttribute("aria-busy", "true");
    await expect(body().getByRole("button", { name: "Fermer" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await wait(200);
    await expect(body().getByRole("dialog")).toBeInTheDocument();
  },
};

/** Focus sur le premier champ ; Tab et Maj+Tab restent dans la modale (D-125, D-008). */
export const FocusFormulaire: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    // Ouverte à la souris : la fenêtre a le focus, aucun champ n'est sélectionné d'avance (D-537).
    let { dialog } = await openWith(canvasElement, "Nouveau projet");
    await waitFor(() => expect(document.activeElement).toBe(dialog));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    // Ouverte au clavier : le premier champ, pour taper tout de suite (D-125).
    within(canvasElement).getByRole("button", { name: "Nouveau projet" }).focus();
    await userEvent.keyboard("{Enter}");
    dialog = await waitFor(() => body().getByRole("dialog"));
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByLabelText("Nom")));
    for (let i = 0; i < 6; i++) {
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 6; i++) {
      await userEvent.tab({ shift: true });
      await expect(dialog.contains(document.activeElement)).toBe(true);
    }
  },
};

/** Sans champ : le focus va à la modale, pas au × (D-125). */
export const FocusModale: Story = {
  render: () => <Demo title="À propos" description="Version 2.4.0" label="À propos">{<p className="m-0">Aucun champ ici.</p>}</Demo>,
  play: async ({ canvasElement }) => {
    const { dialog } = await openWith(canvasElement, "À propos");
    await waitFor(() => expect(document.activeElement).toBe(dialog));
  },
};

/** Traits seulement quand le corps défile (D-123). */
export const Defilement: Story = {
  render: () => <Demo size="lg" title="Aperçu de l'import" description="48 lignes lues dans le fichier." label="Aperçu">{<Rows n={48} />}</Demo>,
  play: async ({ canvasElement }) => {
    const { dialog } = await openWith(canvasElement, "Aperçu");
    const header = dialog.querySelector("header")!;
    const footer = dialog.querySelector("footer")!;
    const scroller = dialog.querySelector<HTMLElement>("[data-dialog-body]")!;
    await waitFor(() => expect(footer.className).toContain("border-t"));
    await expect(header.className).not.toContain("border-b");
    scroller.scrollTop = scroller.scrollHeight;
    scroller.dispatchEvent(new Event("scroll"));
    await waitFor(() => expect(header.className).toContain("border-b"));
    await waitFor(() => expect(footer.className).not.toContain("border-t"));
  },
};

/* ---------- Confirmation ---------- */

const onResult = fn();

function ConfirmDemo({ options, label = "Supprimer « Atelier »" }: { options?: Partial<ConfirmOptions>; label?: string }) {
  const confirm = useConfirm();
  const [result, setResult] = useState<string>("—");
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="danger"
        onPress={async () => {
          const ok = await confirm({
            title: "Supprimer « Atelier » ?",
            message: "Le projet et ses 12 tâches seront supprimés. Cette action est définitive.",
            confirmLabel: "Supprimer",
            ...options,
          });
          onResult(ok);
          setResult(ok ? "confirmé" : "annulé");
        }}
      >
        {label}
      </Button>
      <span data-testid="result">Résultat : {result}</span>
    </div>
  );
}

/** Focus sur Annuler ; Échap rend `false`, le bouton rend `true` (D-125, D-127). */
export const Confirmation: StoryObj = {
  render: () => <ConfirmDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
    const dialog = await waitFor(() => body().getByRole("alertdialog"));
    await expect(dialog).toHaveAccessibleName("Supprimer « Atelier » ?");
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Annuler" })));
    await expect(within(dialog).queryByRole("button", { name: "Fermer" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("annulé"));
    await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
    await userEvent.click(await waitFor(() => body().getByRole("button", { name: "Supprimer" })));
    await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("confirmé"));
    await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
  },
};

/** Une nouvelle demande annule la précédente (D-127). */
export const ConfirmationRemplacee: StoryObj = {
  render: () => {
    const confirm = useConfirm();
    const [log, setLog] = useState<string[]>([]);
    const ask = (n: number) => confirm({ title: `Question ${n}`, confirmLabel: "Supprimer" }).then((ok) => setLog((l) => [...l, `${n}:${ok}`]));
    return (
      <div className="flex items-center gap-3">
        <Button
          onPress={() => {
            void ask(1);
            void ask(2);
          }}
        >
          Deux demandes
        </Button>
        <span data-testid="log">{log.join(" ")}</span>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Deux demandes" }));
    await waitFor(() => expect(c.getByTestId("log")).toHaveTextContent("1:false"));
    await expect(await waitFor(() => body().getByRole("alertdialog"))).toHaveAccessibleName("Question 2");
    await userEvent.click(body().getByRole("button", { name: "Supprimer" }));
    await waitFor(() => expect(c.getByTestId("log")).toHaveTextContent("1:false 2:true"));
  },
};

/** Action longue : chargement, fermeture bloquée, puis fermeture et `true` (D-128). */
export const ConfirmationLongue: StoryObj = {
  render: () => <ConfirmDemo options={{ onConfirm: () => wait(600) }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
    const dialog = await waitFor(() => body().getByRole("alertdialog"));
    await userEvent.click(within(dialog).getByRole("button", { name: /Supprimer/ }));
    await waitFor(() => expect(dialog).toHaveAttribute("aria-busy", "true"));
    await expect(within(dialog).getByRole("button", { name: "Annuler" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await expect(body().getByRole("alertdialog")).toBeInTheDocument();
    await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("confirmé"), { timeout: 2000 });
    await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
  },
};

/** Échec : message sur place, bouton de nouveau actif (D-128). */
export const ConfirmationErreur: StoryObj = {
  render: () => (
    <ConfirmDemo
      options={{
        onConfirm: async () => {
          await wait(200);
          throw new Error("La suppression a échoué : le serveur ne répond pas.");
        },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
    const dialog = await waitFor(() => body().getByRole("alertdialog"));
    await userEvent.click(within(dialog).getByRole("button", { name: /Supprimer/ }));
    const alert = await waitFor(() => within(dialog).getByRole("alert"));
    await expect(alert).toHaveTextContent("le serveur ne répond pas");
    await expect(within(dialog).getByRole("button", { name: "Annuler" })).toBeEnabled();
    await waitFor(() => expect(dialog).not.toHaveAttribute("aria-busy"));
    await userEvent.click(within(dialog).getByRole("button", { name: "Annuler" }));
    await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("annulé"));
  },
};

/** Une confirmation au-dessus d'une modale : Échap ne ferme que la plus haute. */
export const Empilement: Story = {
  render: () => {
    function Inner() {
      const confirm = useConfirm();
      return (
        <Demo
          size="md"
          title="Réglages de l'espace"
          description="Espace « Équipe A »."
          label="Réglages de l'espace"
          extra={
            <Button variant="danger" onPress={() => void confirm({ title: "Supprimer l'espace ?", confirmLabel: "Supprimer l'espace" })}>
              Supprimer l'espace
            </Button>
          }
        >
          <p className="m-0">Nom, membres, droits.</p>
        </Demo>
      );
    }
    return <Inner />;
  },
  play: async ({ canvasElement }) => {
    await openWith(canvasElement, "Réglages de l'espace");
    await userEvent.click(body().getByRole("button", { name: "Supprimer l'espace" }));
    await waitFor(() => body().getByRole("alertdialog"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
    await expect(body().getByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
  },
};

/* ---------- Focus de repli : le déclencheur a disparu ---------- */

const TICKETS = [
  { id: "vpn", title: "Accès au VPN" },
  { id: "ecran", title: "Écran qui scintille" },
  { id: "badges", title: "Commande de badges" },
];

function DeleteFromList() {
  const confirm = useConfirm();
  const [items, setItems] = useState(TICKETS);
  return (
    <main className="max-w-[420px] font-sans text-md text-fg">
      <List
        label="Demandes"
        items={items}
        itemActions={(it) => [
          {
            icon: <X />,
            label: "Supprimer",
            onPress: async () => {
              if (await confirm({ title: `Supprimer « ${it.title} » ?`, confirmLabel: "Supprimer" })) setItems((all) => all.filter((x) => x.id !== it.id));
            },
          },
        ]}
      />
    </main>
  );
}

async function deleteRow(title: string) {
  const row = body().getByRole("row", { name: new RegExp(title) });
  // Ligne choisie : ses actions s'affichent (D-066).
  await userEvent.click(row);
  await userEvent.click(await waitFor(() => within(row).getByRole("button", { name: "Supprimer" })));
  const dialog = await waitFor(() => body().getByRole("alertdialog"));
  await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }));
  await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
}

/**
 * Le déclencheur supprimé : le focus va à la ligne suivante, sinon à la précédente, sinon à la liste
 * (WAI-ARIA APG, Dialog). Jamais sur `body`.
 */
export const FocusApresSuppression: StoryObj = {
  render: () => <DeleteFromList />,
  play: async () => {
    await deleteRow("Écran qui scintille");
    await waitFor(() => expect(document.activeElement).toBe(body().getByRole("row", { name: /Commande de badges/ })));
    // Dernière ligne : la précédente.
    await deleteRow("Commande de badges");
    await waitFor(() => expect(document.activeElement).toBe(body().getByRole("row", { name: /Accès au VPN/ })));
    // Dernière ligne restante : la liste, ou à défaut `main`.
    await deleteRow("Accès au VPN");
    await waitFor(() => expect(document.activeElement?.matches("[role=grid], main")).toBe(true));
  },
};

/** `returnFocusTo` remplace le déclencheur à la fermeture. */
export const RetourDuFocus: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex gap-2">
        <Button onPress={() => setOpen(true)}>Ouvrir</Button>
        <input aria-label="Recherche" className={fieldClass} />
        <Modal
          isOpen={open}
          onOpenChange={setOpen}
          title="Filtres"
          returnFocusTo={() => document.querySelector<HTMLElement>("input[aria-label=Recherche]")}
          footer={<Button onPress={() => setOpen(false)}>Fermer</Button>}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await openWith(canvasElement, "Ouvrir");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(canvasElement).getByRole("textbox", { name: "Recherche" })).toHaveFocus());
  },
};

function LogWindow() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3 p-4">
      <Button onPress={() => setOpen(true)}>Ouvrir le journal</Button>
      <TextInput label="Champ de la page" />
      <Modal title="Journal du déploiement" size="md" isOpen={open} onOpenChange={setOpen} isMovable isMaximizable storageId="story-journal">
        <p className="m-0">12:04 Démarrage…</p>
      </Modal>
    </div>
  );
}

/**
 * Fenêtre déplaçable (D-516) : non modale, sans fond ; l'en-tête se glisse, Alt+Maj+flèches la déplacent ;
 * « Agrandir » et double-clic ; Échap ferme, le focus revient au bouton.
 */
export const Deplacable: Story = {
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.includes("story-journal")) localStorage.removeItem(k);
  },
  render: () => <LogWindow />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const opener = c.getByRole("button", { name: "Ouvrir le journal" });
    await userEvent.click(opener);
    const win = await waitFor(() => body().getByRole("dialog", { name: "Journal du déploiement" }));
    await expect(win).toHaveAttribute("aria-modal", "false");
    // Le reste de la page reste utilisable.
    await userEvent.click(c.getByRole("textbox", { name: /^Champ de la page/ }));
    await userEvent.keyboard("ok");
    await expect(c.getByRole("textbox", { name: /^Champ de la page/ })).toHaveValue("ok");
    // Au clavier : Alt+Maj+flèche droite déplace de 16 px.
    win.focus();
    const left = win.getBoundingClientRect().left;
    await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
    await waitFor(() => expect(Math.round(win.getBoundingClientRect().left - left)).toBe(16));
    // Agrandir, puis restaurer.
    await userEvent.click(within(win).getByRole("button", { name: "Agrandir" }));
    await waitFor(() => expect(win.getBoundingClientRect().width).toBeGreaterThan(window.innerWidth - 20));
    await userEvent.click(within(win).getByRole("button", { name: "Restaurer" }));
    win.focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

function WorkModal() {
  const [open, setOpen] = useState(true);
  return (
    <Modal
      title="Secrets du produit Atlas"
      size="xl"
      isOpen={open}
      onOpenChange={setOpen}
      toolbar={<TextInput label="Rechercher" hideLabel placeholder="Rechercher un secret" />}
      detail={<p className="m-0 p-4">Détail du secret choisi</p>}
    >
      <p className="m-0 p-4">Liste des secrets</p>
    </Modal>
  );
}

/** Modale de travail (D-521) : barre d'outils sous le titre, panneau de détail de 360 px à droite. */
/**
 * Marge du corps (D-638) : en `xl`, sans marge par défaut (gabarit, tableau) ; `bodyPadding="standard"` donne la marge
 * de `lg` à un contenu qui n'a pas la sienne (formulaire, ThemeEditor).
 */
export const MargeDuCorps: Story = {
  render: () => {
    const [open, setOpen] = useState<"lg" | "xl" | "xl-standard" | null>(null);
    return (
      <div className="flex gap-2">
        <Button onPress={() => setOpen("lg")}>Grande</Button>
        <Button onPress={() => setOpen("xl")}>Très grande</Button>
        <Button onPress={() => setOpen("xl-standard")}>Très grande avec marge</Button>
        <Modal
          isOpen={open !== null}
          onOpenChange={() => setOpen(null)}
          title="Thème"
          size={open === "lg" ? "lg" : "xl"}
          {...(open === "xl-standard" ? { bodyPadding: "standard" as const } : {})}
        >
          <Fields />
        </Modal>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const padding = async (name: string) => {
      await userEvent.click(c.getByRole("button", { name }));
      const dialog = await waitFor(() => body().getByRole("dialog"));
      const b = getComputedStyle(dialog.querySelector("[data-dialog-body]")!);
      const out = [b.paddingLeft, b.paddingRight, b.paddingBottom].join(" ");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
      return out;
    };
    const lg = await padding("Grande");
    await expect(lg).not.toBe("0px 0px 0px");
    await expect(await padding("Très grande")).toBe("0px 0px 0px");
    await expect(await padding("Très grande avec marge")).toBe(lg);
  },
};

export const ModaleDeTravail: Story = {
  render: () => <WorkModal />,
  play: async () => {
    const dlg = await waitFor(() => body().getByRole("dialog", { name: "Secrets du produit Atlas" }));
    await expect(within(dlg).getByRole("toolbar")).toContainElement(within(dlg).getByRole("textbox", { name: "Rechercher" }));
    const aside = within(dlg).getByRole("complementary", { name: "Panneau de détail" });
    // Largeur de mise en page : la fenêtre s'ouvre avec un léger zoom (socle-pop).
    await expect(aside.offsetWidth).toBe(360);
  },
};

/* ---------- Fenêtre d'un élément (D-661, D-662) ---------- */

function ElementModal({ onInstall }: { onInstall?: (id: string) => void }) {
  const [open, setOpen] = useState(true);
  const [installed, setInstalled] = useState<Record<string, boolean>>({ agenda: true });
  const items = [
    { id: "agenda", title: "Agenda", subtitle: "Rendez-vous et rappels" },
    { id: "factures", title: "Factures", subtitle: "Devis, factures et relances" },
    { id: "stock", title: "Stock", subtitle: "Articles, seuils et inventaires" },
    { id: "local", title: "Notes", subtitle: "Fait ici : déjà dans l'espace" },
  ];
  return (
    <>
      <Button onPress={() => setOpen(true)}>Ouvrir le catalogue</Button>
      <Modal
        isOpen={open}
        onOpenChange={setOpen}
        size="lg"
        bodyPadding="none"
        title="Catalogue de l'équipe"
        status={{ label: "À jour", tone: "success" }}
        description="4 éléments · synchronisé il y a 5 minutes"
        actions={[
          { id: "sync", label: "Synchroniser", primary: true, onPress: () => undefined },
          { id: "copy", label: "Copier le lien", kind: "copy", copyValue: "https://exemple.org/catalogue.git" },
          { id: "policy", label: "Politique de mise à jour", onPress: () => undefined },
          { id: "export", label: "Exporter la liste", onPress: () => undefined },
          { id: "rename", label: "Renommer", onPress: () => undefined },
          { id: "remove", label: "Retirer", danger: true, onPress: () => undefined },
        ]}
      >
        <List
          label="Éléments du catalogue"
          items={items}
          selectionMode="none"
          itemToggle={(item) => ({
            label: `Installer ${item.title}`,
            isSelected: item.id === "local" || Boolean(installed[item.id]),
            isDisabled: item.id === "local",
            onChange: (next) => {
              setInstalled({ ...installed, [item.id]: next });
              onInstall?.(item.id);
            },
          })}
        />
      </Modal>
    </>
  );
}

/** En-tête d'élément : état, description, boutons à texte visibles ; le reste et « Retirer » dans « … » (D-661, D-662). */
export const FenetreDUnElement: Story = {
  render: () => <ElementModal />,
  play: async () => {
    const dlg = await waitFor(() => body().getByRole("dialog", { name: "Catalogue de l'équipe" }));
    const d = within(dlg);
    await expect(d.getByText("À jour")).toBeInTheDocument();
    const group = d.getByRole("group", { name: "Actions sur Catalogue de l'équipe" });
    const g = within(group);
    // L'action principale et trois boutons à texte, visibles sans survol.
    for (const name of ["Synchroniser", "Copier le lien", "Politique de mise à jour", "Exporter la liste"]) await waitFor(() => expect(g.getByRole("button", { name })).toBeVisible());
    await expect(g.queryByRole("button", { name: "Renommer" })).toBeNull();
    await userEvent.click(g.getByRole("button", { name: "Plus d'actions" }));
    await waitFor(() => expect(body().getByRole("menuitem", { name: "Retirer" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await expect(d.getAllByRole("switch")).toHaveLength(4);
  },
};
