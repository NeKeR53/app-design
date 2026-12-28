import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { loadOffice, makeDocx, makePptx, makeXlsx } from "../../../.storybook/story-office";
import { loadPdf, makePdf } from "../../../.storybook/story-pdf";
import { FloatingPill } from "../../components/FloatingPill/FloatingPill";
import { Markdown } from "../../components/Markdown/Markdown";
import { Mark } from "../../components/Mark/Mark";
import { MeetingTime, MeetingTranscript, type MeetingPassage } from "../../components/MeetingTranscript/MeetingTranscript";
import { Stack } from "../../components/Stack/Stack";
import { Text } from "../../components/Text/Text";
import type { SoundMeter } from "../../lib/soundMeter";
import { Copy, ExternalArrow, File, FileImage, FileSpreadsheet, FileText, Globe } from "../../icons";
import { PreviewOverlay, type PreviewSheet, type PreviewSheetsProps, type SheetDocumentSource } from "./PreviewOverlay";

/**
 * Dans l'app, la fenêtre est transparente et le système floute ce qui est derrière. Ici, un fond de bureau factice
 * passe sous le calque, flouté par la story seulement (le gabarit n'en pose aucun).
 */
const meta: Meta<typeof PreviewOverlay> = {
  title: "Templates/PreviewOverlay",
  component: PreviewOverlay,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="relative h-screen min-h-[640px] overflow-hidden bg-[linear-gradient(135deg,#5b7fa6,#8fa9c4_45%,#c9b79c)]">
        <div className="absolute inset-0 backdrop-blur-md" />
        <div className="absolute inset-0 [transform:translateZ(0)]">{Story()}</div>
      </div>
    ),
  ],
  args: {
    label: "Réponse à Paul",
    fields: [
      { label: "À", value: "Paul Martin" },
      { label: "Objet", value: "Re: Livraison du lot 3" },
    ],
    sources: { label: "Repris de la mémoire", items: ["compte rendu du 17 déc.", "ticket PRJ-412"] },
    onDismiss: fn(),
  },
  render: (args) => (
    <PreviewOverlay
      {...args}
      pill={
        <FloatingPill
          name="Alfred"
          state={{
            kind: "ask",
            message: "Je l'envoie ?",
            actions: [
              { id: "send", label: "Envoyer", isPrimary: true },
              { id: "edit", label: "Modifier" },
              { id: "cancel", label: "Annuler" },
            ],
            hint: "ou dites « envoie »",
          }}
        />
      }
    >
      <Stack gap={12}>
        <Text>Bonjour Paul,</Text>
        <Text>
          La livraison du lot 3 glisse à <Mark source="compte rendu du 17 déc.">mardi 23</Mark>. Les tests de recette ont révélé{" "}
          <Mark source="ticket PRJ-412">un défaut sur l'export</Mark>, corrigé hier.
        </Text>
        <Text>Je te confirme l'heure mardi matin.</Text>
        <Text>Alexandre</Text>
      </Stack>
    </PreviewOverlay>
  ),
};
export default meta;
type Story = StoryObj<typeof PreviewOverlay>;

/** Courriel préparé : champs, corps avec passages repris, sources en pied ; la pastille d'action en bas. */
export const Courriel: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const sheet = c.getByRole("article", { name: "Réponse à Paul" });
    await expect(sheet).toHaveAccessibleDescription("Repris de la mémoire : compte rendu du 17 déc. · ticket PRJ-412");
    await expect(within(sheet).getByText("Objet")).toBeInTheDocument();
    await expect(sheet.querySelectorAll("mark")).toHaveLength(2);
    // Le fond du calque reste transparent : le flou vient de la fenêtre.
    const overlay = sheet.closest(".fixed") as HTMLElement;
    await expect(getComputedStyle(overlay).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    // La pastille est sous la feuille, centrée.
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill.getBoundingClientRect().top).toBeGreaterThan(sheet.getBoundingClientRect().bottom);
    await userEvent.click(c.getByRole("button", { name: "Modifier" }));
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

/** Sans champs ni sources : la feuille montre le corps seul. */
export const TexteSeul: Story = {
  args: { label: "Résumé", fields: [], sources: { items: [] } },
  play: async ({ canvasElement }) => {
    const sheet = within(canvasElement).getByRole("article", { name: "Résumé" });
    await expect(sheet.querySelector("dl")).toBeNull();
    await expect(sheet).not.toHaveAttribute("aria-describedby");
  },
};

/** Contenu long : la feuille tient dans l'écran, son corps défile ; la pastille reste visible. */
export const ContenuLong: Story = {
  args: { label: "Compte rendu" },
  render: (args) => (
    <PreviewOverlay {...args} pill={<FloatingPill name="Alfred" state={{ kind: "ask", message: "Je l'envoie ?", actions: [{ id: "send", label: "Envoyer", isPrimary: true }] }} />}>
      <Stack gap={12}>
        {Array.from({ length: 30 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: paragraphes factices.
          <Text key={i}>Paragraphe {i + 1} du compte rendu, assez long pour remplir la feuille et la faire défiler.</Text>
        ))}
      </Stack>
    </PreviewOverlay>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const pill = c.getByRole("region", { name: "Alfred" });
    const frame = canvasElement.querySelector(".fixed") as HTMLElement;
    await expect(pill.getBoundingClientRect().bottom).toBeLessThanOrEqual(frame.getBoundingClientRect().bottom);
  },
};

/** Page factice de 1 280 × 800 px, plus grande que la feuille. */
const MAQUETTE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800"><rect width="1280" height="800" fill="#f6f7f9"/><rect width="220" height="800" fill="#e6e9ee"/><rect x="252" y="32" width="320" height="28" rx="6" fill="#c9d0da"/><rect x="252" y="92" width="996" height="676" rx="8" fill="#ffffff" stroke="#d5dae2"/></svg>',
)}`;

const valider = (
  <FloatingPill
    name="Alfred"
    state={{ kind: "ask", message: "Valider ?", actions: [{ id: "ok", label: "Valider", isPrimary: true }, { id: "edit", label: "Modifier" }] }}
  />
);

/** Maquette à juger : la feuille s'élargit, l'image y tient en entier dans sa largeur (D-712). */
export const Maquette: Story = {
  args: { label: "Maquette : Builds", fields: [], sources: { items: [] }, image: { src: MAQUETTE, alt: "Maquette de la page Builds" } },
  render: (args) => (
    <PreviewOverlay {...args} pill={valider}>
      <Text>Une liste des builds, le journal à droite.</Text>
    </PreviewOverlay>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const img = await c.findByRole("img", { name: "Maquette de la page Builds" });
    const sheet = c.getByRole("article", { name: "Maquette : Builds" });
    await expect(sheet.getBoundingClientRect().width).toBeGreaterThan(720);
    await waitFor(() => expect(img.getBoundingClientRect().width).toBeGreaterThan(720));
    await expect(img.getBoundingClientRect().width).toBeLessThanOrEqual(sheet.getBoundingClientRect().width);
    const frame = canvasElement.querySelector(".fixed") as HTMLElement;
    const pill = c.getByRole("region", { name: "Alfred" });
    await expect(pill.getBoundingClientRect().bottom).toBeLessThanOrEqual(frame.getBoundingClientRect().bottom);
  },
};

/** L'app lit encore l'image : les actions sont déjà là. */
export const MaquetteEnLecture: Story = {
  args: { label: "Maquette : Builds", fields: [], sources: { items: [] }, image: { alt: "Maquette", status: "loading" } },
  render: (args) => <PreviewOverlay {...args} pill={valider} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(canvasElement.querySelector('[data-image-state="loading"]')).not.toBeNull();
    await expect(c.getByRole("button", { name: "Valider" })).toBeEnabled();
  },
};

const relire = fn();

/** Lecture en échec : dite dans la feuille, avec « Réessayer ». */
export const MaquetteEnEchec: Story = {
  args: { label: "Maquette : Builds", fields: [], sources: { items: [] }, image: { alt: "Maquette", status: "error", onRetry: relire } },
  render: (args) => <PreviewOverlay {...args} pill={valider} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    relire.mockClear();
    await userEvent.click(c.getByRole("button", { name: /Réessayer/ }));
    await expect(relire).toHaveBeenCalledOnce();
    await expect(c.getByRole("button", { name: "Valider" })).toBeEnabled();
  },
};

const MAIL: PreviewSheet = {
  id: "mail",
  caption: "Claire Fournier, aujourd'hui à 16:52",
  title: "Devis 2026-118 : deux points avant signature",
  children: (
    <Stack gap={12}>
      <Text>Bonjour,</Text>
      <Text>Merci pour le devis reçu hier. Le montant nous convient et nous voulons signer avant vendredi. Il reste deux points à régler.</Text>
      <Text>La formation compte une seule journée. Nous sommes douze : pouvez-vous en prévoir deux, par groupes de six ?</Text>
      <Text>Bonne fin de journée,</Text>
      <Text>Claire Fournier</Text>
    </Stack>
  ),
};
const REPONSE: PreviewSheet = {
  id: "reponse",
  caption: "Votre réponse à Claire Fournier, pas encore envoyée",
  title: "Re : Devis 2026-118 : deux points avant signature",
  children: (
    <Stack gap={12}>
      <Text>Bonjour Claire,</Text>
      <Text>C'est d'accord pour les deux points. Je vous envoie le devis corrigé demain avant midi.</Text>
      <Text>Bonne soirée,</Text>
      <Text>Alexandre</Text>
    </Stack>
  ),
};
/** Un courriel reçu, avec son en-tête, ses copies, une pièce jointe, la signature repliée et deux messages précédents. */
const RECU: PreviewSheet = {
  id: "recu",
  title: "RE: Devis 2026-118",
  excerpt: "C'est bon pour nous. Deux points à régler avant la signature.",
  message: {
    from: { name: "Claire Fournier", address: "claire.fournier@ateliervega.example" },
    to: [{ name: "Alexandre Dubois" }, { name: "Paul Morel" }],
    cc: [{ name: "Nadia Benali" }, { name: "Compta" }],
    date: "09:31",
    details: [
      { label: "De", value: "Claire Fournier <claire.fournier@ateliervega.example>" },
      { label: "Cc", value: "Nadia Benali <nadia.benali@ateliervega.example>, Compta <compta@ateliervega.example>" },
    ],
  },
  children: <Text>C'est bon pour nous. Deux points à régler avant la signature.</Text>,
  extras: [{ id: "signature", label: "Signature et mentions", children: <Text>Responsable achats, Atelier Vega</Text> }],
  earlier: [
    { id: "m2", author: "Alexandre Dubois", date: "22 déc. 18:04", excerpt: "Voici la version 3 du devis.", children: <Text>Voici la version 3 du devis, avec la maintenance à part.</Text> },
    { id: "m1", author: "Paul Morel", date: "22 déc. 11:20", excerpt: "Il manque une ligne.", children: <Text>Il manque la ligne « maintenance ».</Text> },
  ],
  files: [{ name: "Devis 2026-118 v3.pdf", size: "184 Ko" }],
};
/** La réponse préparée, pas encore partie. */
const A_ENVOYER: PreviewSheet = {
  id: "a-envoyer",
  title: "Re : Devis 2026-118",
  message: {
    isDraft: true,
    to: [{ name: "Claire Fournier", address: "claire.fournier@ateliervega.example" }],
    cc: [{ name: "Nadia Benali", address: "nadia.benali@ateliervega.example" }],
    bcc: [{ name: "Karim Haddad", address: "karim@inconnu.example", isAddressShown: true }],
  },
  children: (
    <Stack gap={12}>
      {Array.from({ length: 24 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: paragraphes factices.
        <Text key={i}>Paragraphe {i + 1} : la remise de 15 % s'applique à la maintenance.</Text>
      ))}
    </Stack>
  ),
  files: [
    { name: "Devis 2026-118 version 4, avec la maintenance.pdf", size: "186 Ko" },
    { name: "Planning janvier.xlsx", size: "24 Ko" },
  ],
};

const AGENDA: PreviewSheet = { id: "agenda", caption: "Votre calendrier", title: "Mardi 22 décembre", children: <Text>9:00 Point d'équipe</Text> };
const TICKETS: PreviewSheet[] = ["PORT-214", "PORT-187", "PORT-221"].map((id) => ({
  id,
  caption: `Ticket ${id}`,
  title: `Export du devis ${id}`,
  children: <Text>Attendu : le tableau continue sur la page suivante.</Text>,
}));

const fermer = fn();

/** Plein écran, comme dans l'app : la feuille de devant est tenue ici. */
function Feuilles({ frontId, ...props }: PreviewSheetsProps) {
  const [front, setFront] = useState(frontId);
  return <PreviewOverlay {...props} {...(front ? { frontId: front } : {})} onBrowse={setFront} onDismiss={fermer} />;
}

const front = (canvas: HTMLElement) => canvas.querySelectorAll('[data-place="front"]');

/** Un contenu : une feuille au centre, une petite ligne, un titre, le texte. Aucun bouton. Échap ferme, sans clic avant. */
export const UneFeuille: Story = {
  render: () => <Feuilles sheets={[MAIL]} />,
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    const c = within(canvasElement);
    await expect(c.getByRole("article", { name: MAIL.title })).toBeInTheDocument();
    await expect(c.getByRole("heading", { name: MAIL.title })).toBeInTheDocument();
    await expect(c.queryByRole("button")).toBeNull();
    // Le fond reste transparent : le flou vient de la fenêtre.
    await expect(getComputedStyle(canvasElement.querySelector(".socle-sheets") as HTMLElement).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.keyboard("{Escape}");
    await expect(fermer).toHaveBeenCalledOnce();
  },
};

/** Une seule fenêtre : le titre une fois et la croix, le contenu qui défile seul, les actions toujours en vue (D-892). */
const oneWindow = async (canvas: HTMLElement, question: string) => {
  const c = within(canvas);
  const win = c.getByRole("dialog", { name: question });
  const bar = c.getByRole("region", { name: question });
  await waitFor(() => expect(win.getAnimations({ subtree: true }).filter((a) => a.playState === "running")).toHaveLength(0));
  const frame = win.getBoundingClientRect();
  const foot = bar.getBoundingClientRect();
  await expect([win.contains(bar), Math.round(frame.bottom - foot.bottom), Math.round(foot.left - frame.left)]).toEqual([true, 1, 1]);
  await expect([frame.top >= 0, frame.bottom <= window.innerHeight]).toEqual([true, true]);
  await expect(c.getAllByText(question)).toHaveLength(1);
  // La dernière ligne du contenu se lit au-dessus de la barre.
  const zone = canvas.querySelector<HTMLElement>("[data-sheet-scroll]");
  if (zone) {
    zone.scrollTop = zone.scrollHeight;
    await expect(Math.floor(zone.getBoundingClientRect().bottom)).toBeLessThanOrEqual(foot.top);
  }
};
const LONG: PreviewSheet = {
  id: "long",
  title: "Compte rendu du chantier",
  children: (
    <Stack gap={12}>
      {Array.from({ length: 40 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: paragraphes factices.
        <Text key={i}>Paragraphe {i + 1} du compte rendu, assez long pour remplir la fenêtre et la faire défiler.</Text>
      ))}
    </Stack>
  ),
};
const juger = (question: string) => ({ question, answers: [{ id: "ok", label: "OK", hint: "Envoie la réponse telle quelle", isPrimary: true }], note: { label: "Votre note", send: "Envoyer la note" }, onAnswer: repondu, onNote: note });

const repondu = fn();
const note = fn();
/** À juger en grand : une fenêtre, la note et les réponses en bas (D-884, D-892). */
export const AJuger: Story = {
  render: () => <Feuilles sheets={[MAIL]} ask={juger("Cette réponse vous va ?")} />,
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    repondu.mockClear();
    note.mockClear();
    const c = within(canvasElement);
    await oneWindow(canvasElement, "Cette réponse vous va ?");
    await userEvent.click(c.getByRole("button", { name: "OK" }));
    await expect(repondu).toHaveBeenCalledWith("ok");
    await userEvent.type(c.getByRole("textbox", { name: "Votre note" }), "Plus court{Enter}");
    await expect(note).toHaveBeenCalledTimes(1);
    await expect(note).toHaveBeenCalledWith("Plus court");
    // Un clic dans la fenêtre ne ferme pas la vue ; la croix la ferme.
    await expect(fermer).not.toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Fermer" }));
    await expect(fermer).toHaveBeenCalledOnce();
  },
};

/** Un long contenu et une erreur : seul le milieu défile, l'erreur tient sur une ligne. */
export const AJugerLong: Story = {
  render: () => <Feuilles sheets={[LONG]} ask={{ ...juger("Je garde ce compte rendu ?"), problem: "Votre réponse n’est pas partie. Réessayez." }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const win = c.getByRole("dialog", { name: "Je garde ce compte rendu ?" });
    // La question en tête, le sujet dans le contenu : chacun une fois.
    await expect(c.getAllByRole("heading", { name: "Compte rendu du chantier" })).toHaveLength(1);
    await waitFor(() => expect(c.getByRole("alert")).toBeVisible());
    const bar = c.getByRole("region", { name: "Je garde ce compte rendu ?" });
    const zone = canvasElement.querySelector("[data-sheet-scroll]") as HTMLElement;
    await expect(zone.scrollHeight).toBeGreaterThan(zone.clientHeight);
    await expect(zone.getBoundingClientRect().height).toBeGreaterThan(win.getBoundingClientRect().height / 2);
    await expect(Math.floor(zone.getBoundingClientRect().bottom)).toBeLessThanOrEqual(bar.getBoundingClientRect().top);
    await expect(win.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
  },
};

/** Plusieurs contenus restent dans la même fenêtre : en pile, côte à côte, en liste, en rappel. */
const plusieurs = (arrangement: "stack" | "row" | "list" | "recall", sheets: PreviewSheet[]): Story => ({
  render: () => <Feuilles sheets={sheets} arrangement={arrangement} ask={juger("Lequel vous va ?")} />,
  play: async ({ canvasElement }) => {
    await oneWindow(canvasElement, "Lequel vous va ?");
    const win = within(canvasElement).getByRole("dialog").getBoundingClientRect();
    for (const sheet of canvasElement.querySelectorAll<HTMLElement>('[data-place="front"]')) {
      const box = sheet.getBoundingClientRect();
      await expect([box.height > 60, box.left >= win.left, box.right <= win.right, box.top >= win.top, box.bottom <= win.bottom]).toEqual([true, true, true, true, true]);
    }
  },
});
export const AJugerPile: Story = plusieurs("stack", [MAIL, REPONSE, AGENDA]);
export const AJugerCoteACote: Story = plusieurs("row", [MAIL, REPONSE]);
export const AJugerListe: Story = plusieurs("list", [MAIL, REPONSE, AGENDA]);
export const AJugerRappel: Story = plusieurs("recall", [RECU, REPONSE]);
export const AJugerImage: Story = plusieurs("stack", [{ id: "image", title: "Maquette de la page", image: { src: MAQUETTE, alt: "Maquette de la page Builds" } }]);

const choix = ["Fusionner et pousser", "Fusionner seulement", "Plus tard", "Fusionner la branche, la pousser, puis préparer tout de suite la version suivante avec les corrections de la semaine et celles de la précédente"];
/** Des choix qui ne tiennent pas sur une ligne : une ligne par choix, et la ligne est le bouton (D-897). */
export const AJugerReponsesEntieres: Story = {
  render: () => (
    <Feuilles
      sheets={[MAIL]}
      ask={{ question: "Je fusionne la branche dans main et je la pousse ?", answers: choix.map((label) => ({ id: label, label })), note: { label: "Votre note", send: "Envoyer la note" }, onAnswer: repondu, onNote: note }}
    />
  ),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("region", { name: /^Je fusionne/ });
    const frame = bar.getBoundingClientRect();
    const list = canvasElement.querySelector(".socle-sheets-options") as HTMLElement;
    for (const [rank, text] of choix.entries()) {
      await expect(list.textContent).toContain(text);
      const button = within(bar).getByRole("button", { name: `Option ${"ABCD"[rank]} : ${text}` });
      await expect(button.textContent).toBe(`${"ABCD"[rank]}${text}`);
      const box = button.getBoundingClientRect();
      await expect([box.left >= frame.left, box.right <= frame.right, button.scrollWidth - button.clientWidth]).toEqual([true, true, 0]);
    }
    // Rien n'est répété : aucun second bouton par choix.
    await expect(within(bar).getAllByRole("button")).toHaveLength(choix.length);
    repondu.mockClear();
    await userEvent.click(within(bar).getByRole("button", { name: "Option B : Fusionner seulement" }));
    await expect(repondu).toHaveBeenLastCalledWith("Fusionner seulement");
    await userEvent.keyboard("c");
    await expect(repondu).toHaveBeenLastCalledWith("Plus tard");
    // Dans la note, la touche écrit sa lettre.
    repondu.mockClear();
    await userEvent.type(within(bar).getByRole("textbox", { name: "Votre note" }), "a1");
    await expect(repondu).not.toHaveBeenCalled();
  },
};

/** La présentation d'un contenu seul porte la même barre ; un chiffre écrit la note (D-884). */
export const AJugerPresente: Story = {
  render: () => (
    <Feuilles
      sheets={[MAIL]}
      arrangement="present"
      ask={{ question: "Cette réponse vous va ?", answers: [{ id: "ok", label: "OK", isPrimary: true }], note: { label: "Votre note", send: "Envoyer la note" }, onAnswer: repondu, onNote: note }}
    />
  ),
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    const c = within(canvasElement);
    repondu.mockClear();
    note.mockClear();
    await oneWindow(canvasElement, "Cette réponse vous va ?");
    await userEvent.click(c.getByRole("button", { name: "OK" }));
    await expect(repondu).toHaveBeenCalledWith("ok");
    await userEvent.type(c.getByRole("textbox", { name: "Votre note" }), "Plus court 2{Enter}");
    await expect(note).toHaveBeenCalledTimes(1);
    await expect(note).toHaveBeenCalledWith("Plus court 2");
    // Un clic dans la barre ne ferme pas la vue.
    await expect(fermer).not.toHaveBeenCalled();
  },
};

/** À voir ensemble : deux feuilles côte à côte, même haut et même hauteur ; la place de la pastille reste libre. */
export const DeuxFeuilles: Story = {
  render: () => <Feuilles sheets={[MAIL, REPONSE]} arrangement="row" />,
  play: async ({ canvasElement }) => {
    const [a, b] = Array.from(front(canvasElement)).map((sheet) => sheet.getBoundingClientRect());
    if (!a || !b) throw new Error("Deux feuilles attendues");
    await expect(b.left).toBeGreaterThan(a.right);
    await expect(Math.abs(a.width - b.width)).toBeLessThan(1);
    await waitFor(() => expect(within(canvasElement).queryByRole("button")).toBeNull());
  },
};

/** Un message reçu : qui, quand, « + 2 en copie » ; l'en-tête, la signature et les messages précédents s'ouvrent sur place (D-867). */
/** La fenêtre se ferme : la feuille s'efface et laisse passer les clics (D-871). */
export const Fermeture: Story = {
  render: () => <Feuilles sheets={[MAIL]} isLeaving />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>(".socle-sheets");
    await expect(root).toHaveAttribute("data-leaving");
    await waitFor(() => expect(getComputedStyle(root as HTMLElement).opacity).toBe("0"));
    await expect(getComputedStyle(root as HTMLElement).pointerEvents).toBe("none");
  },
};

export const Message: Story = {
  render: () => <Feuilles sheets={[RECU]} />,
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("à Alexandre Dubois, Paul Morel · + 2 en copie")).toBeVisible());
    await waitFor(() => expect(c.getByText("Devis 2026-118 v3.pdf")).toBeVisible());
    // Ce qui est replié n'est pas monté.
    await expect(c.queryByText(/nadia\.benali@/)).toBeNull();
    await expect(c.queryByText("Responsable achats, Atelier Vega")).toBeNull();
    for (const button of c.getAllByRole("button")) await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(c.getByRole("button", { name: /Claire Fournier/ }));
    await waitFor(() => expect(c.getByText(/nadia\.benali@/)).toBeVisible());
    await userEvent.click(c.getByRole("button", { name: "Signature et mentions" }));
    await waitFor(() => expect(c.getByText("Responsable achats, Atelier Vega")).toBeVisible());
    const earlier = within(c.getByRole("list", { name: "Messages précédents" }));
    await expect(earlier.getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(earlier.getByRole("button", { name: /Paul Morel/ }));
    await waitFor(() => expect(c.getByText("Il manque la ligne « maintenance ».")).toBeVisible());
    // Déplier ne ferme pas le calque ; Échap le ferme.
    await expect(fermer).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect(fermer).toHaveBeenCalledOnce();
  },
};

/** Un message à envoyer : chaque destinataire et chaque pièce jointe restent visibles ; le reste défile, et s'efface en bas (D-867). */
export const MessageAEnvoyer: Story = {
  render: () => <Feuilles sheets={[A_ENVOYER]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const root = canvasElement.querySelector(".socle-sheets") as HTMLElement;
    const inside = (el: Element) => el.getBoundingClientRect().bottom <= root.getBoundingClientRect().bottom && el.getBoundingClientRect().top >= root.getBoundingClientRect().top;
    for (const text of ["Claire Fournier", "Nadia Benali", "Karim Haddad", "karim@inconnu.example", "Copie cachée", "Planning janvier.xlsx"]) await waitFor(() => expect(inside(c.getByText(text)), text).toBe(true));
    const file = c.getByText("Devis 2026-118 version 4, avec la maintenance.pdf");
    await expect(file.scrollWidth).toBeLessThanOrEqual(file.clientWidth + 1);
    const zone = canvasElement.querySelector("[data-sheet-scroll]") as HTMLElement;
    await waitFor(() => expect(zone).toHaveAttribute("data-goes-on", "end"));
    zone.scrollTo({ top: zone.scrollHeight });
    await waitFor(() => expect(zone).toHaveAttribute("data-goes-on", "start"));
    await expect(c.queryByText("claire.fournier@ateliervega.example")).toBeNull();
    await userEvent.click(c.getByRole("button", { name: "Adresses" }));
    await waitFor(() => expect(c.getByText("claire.fournier@ateliervega.example")).toBeVisible());
  },
};

/** Un tableau de six colonnes élargit sa feuille : il se lit entier, sans défiler de côté (D-874). */
export const GrandTableau: Story = {
  render: () => (
    <Feuilles
      sheets={[
        {
          id: "couts",
          title: "Coûts du chantier",
          children: (
            <Markdown>{"| Lot | Entreprise | Prévu | Engagé | Payé | Fin prévue |\n|---|---|---:|---:|---:|---|\n| Maçonnerie | Martin et fils | 18 200 € | 18 900 € | 18 900 € | 12 décembre |\n| Toiture | Toits du Rhône | 9 400 € | 9 400 € | 4 700 € | 20 décembre |"}</Markdown>
          ),
        },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const region = await c.findByRole("region", { name: "Tableau" });
    await waitFor(() => expect(region.closest(".socle-sheet")).toHaveAttribute("data-columns"));
    await expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth);
    await expect(region).not.toHaveAttribute("data-goes-on");
  },
};

/** Une réponse à juger, au centre ; le message reçu tient sur une ligne et s'ouvre à côté (D-868). */
export const Rappel: Story = {
  render: () => <Feuilles sheets={[RECU, A_ENVOYER]} arrangement="recall" mainId="a-envoyer" frontId="a-envoyer" />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const line = c.getByRole("button", { name: /Claire Fournier.*C'est bon pour nous/ });
    await expect(line).toHaveAttribute("aria-expanded", "false");
    await expect(c.queryByRole("article", { name: "RE: Devis 2026-118" })).toBeNull();
    const alone = c.getByRole("article", { name: "Re : Devis 2026-118" }).getBoundingClientRect();
    const { width } = alone;
    // Seul, le contenu à juger est au centre.
    await expect(Math.abs(alone.left + width / 2 - document.documentElement.clientWidth / 2)).toBeLessThan(1);
    await userEvent.click(line);
    const mail = await c.findByRole("article", { name: "RE: Devis 2026-118" });
    const reply = c.getByRole("article", { name: "Re : Devis 2026-118" });
    await waitFor(() => expect(reply.getBoundingClientRect().left).toBeGreaterThan(mail.getBoundingClientRect().right));
    await expect(reply.getBoundingClientRect().width).toBeLessThanOrEqual(width + 1);
    await userEvent.click(line);
    await expect(c.queryByRole("article", { name: "RE: Devis 2026-118" })).toBeNull();
    // Le clavier : gauche ouvre, droite referme, sans boucle.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(line).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(line).toHaveAttribute("aria-expanded", "false");
  },
};

/** Une suite de textes : la liste à gauche, un seul contenu à droite ; la feuille ne change pas de taille (D-869). */
export const Liste: Story = {
  render: () => <Feuilles sheets={[RECU, ...Array.from({ length: 30 }, (_, i) => ({ ...(TICKETS[i % 3] as PreviewSheet), id: `t${i}`, title: `Ticket ${i + 1}` }))]} arrangement="list" />,
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    const c = within(canvasElement);
    const list = c.getByRole("list", { name: "Contenus à lire" });
    const reading = () => c.getByRole("article").getAttribute("aria-label");
    const size = () => (canvasElement.querySelector(".socle-sheet-list") as HTMLElement).getBoundingClientRect().height;
    const before = size();
    const box = (canvasElement.querySelector(".socle-sheet-list") as HTMLElement).getBoundingClientRect();
    await expect(Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2)).toBeLessThan(1);
    await expect(reading()).toBe(RECU.title);
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(reading()).toBe("Ticket 2");
    await expect(size()).toBe(before);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    await expect(reading()).toBe(RECU.title);
    // La ligne du contenu lu reste visible dans une longue liste.
    for (let i = 0; i < 31; i++) await userEvent.keyboard("{ArrowRight}");
    await expect(reading()).toBe("Ticket 30");
    const row = within(list).getByRole("button", { current: true });
    await waitFor(() => expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(list.getBoundingClientRect().bottom + 1));
    await userEvent.click(within(list).getByRole("button", { name: /Ticket 29/ }));
    await expect(reading()).toBe("Ticket 29");
    await expect(fermer).not.toHaveBeenCalled();
  },
};

/** Trois contenus : trois feuilles sur un grand écran ; sinon deux, et la troisième dépasse derrière. Flèche droite : elle vient. */
export const TroisFeuilles: Story = {
  render: () => <Feuilles sheets={[MAIL, REPONSE, AGENDA]} arrangement="row" />,
  play: async ({ canvasElement }) => {
    const large = window.matchMedia("(min-width: 1920px)").matches;
    await expect(front(canvasElement)).toHaveLength(large ? 3 : 2);
    if (large) return;
    await expect(within(canvasElement).queryByRole("article", { name: "Mardi 22 décembre" })).toBeNull();
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(canvasElement).getByRole("article", { name: "Mardi 22 décembre" })).toBeInTheDocument();
  },
};

/** À parcourir : une devant, les autres derrière, leur texte caché. Flèches ou clic sur celle de derrière. */
export const Pile: Story = {
  render: () => <Feuilles sheets={TICKETS} />,
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    const shown = () => front(canvasElement)[0]?.getAttribute("aria-label");
    await expect(shown()).toBe("Export du devis PORT-214");
    await userEvent.keyboard("{ArrowRight}");
    await expect(shown()).toBe("Export du devis PORT-187");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(shown()).toBe("Export du devis PORT-214");
    await userEvent.click(canvasElement.querySelector('[data-place="after"]') as HTMLElement);
    await expect(shown()).toBe("Export du devis PORT-187");
    await expect(fermer).not.toHaveBeenCalled();
  },
};

/** Une photo dessinée, en image en ligne : aucun fichier ni réseau. */
function photo(index: number, portrait = false): string {
  const [w, h] = portrait ? [400, 600] : [600, 400];
  const skies = ["#9cc3e8", "#7fb2e5", "#f29a6b", "#1c2541", "#d7dde6"];
  const sky = skies[index % skies.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${sky}"/><path d="M0 ${h * 0.62} L${w * 0.2} ${h * 0.35} L${w * 0.45} ${h * 0.55} L${w * 0.7} ${h * 0.3} L${w} ${h * 0.58} V${h} H0Z" fill="#5d7a8c"/><path d="M0 ${h * 0.8} Q${w / 2} ${h * 0.68} ${w} ${h * 0.78} V${h} H0Z" fill="#3e5a4a"/><text x="24" y="56" font-size="40" font-family="sans-serif" fill="#fff">${index + 1}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const ALBUM: PreviewSheet[] = [
  "Le chalet au matin",
  "Boris au sommet",
  "Le lac de Roy",
  "Pique-nique",
  "Boris et Inès au lac",
  "La cascade",
  "Coucher de soleil",
  "Le feu de camp",
  "Brume sur la vallée",
  "Le retour",
].map((title, index) => ({
  id: `photo-${index + 1}`,
  title,
  caption: index < 8 ? "samedi" : "dimanche",
  image: { alt: title, src: photo(index, index === 5) },
}));

/** Une image seule : entière, sans cadre, son nom dessous. Une page très haute garde sa largeur et défile (D-867). */
export const ImageSeule: Story = {
  render: () => <Feuilles sheets={[ALBUM[5] as PreviewSheet]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const root = canvasElement.querySelector(".socle-sheets") as HTMLElement;
    const img = await c.findByRole("img", { name: "La cascade" });
    await waitFor(() => expect(img.getBoundingClientRect().height).toBeGreaterThan(200));
    const box = img.getBoundingClientRect();
    await expect(box.bottom).toBeLessThan(root.getBoundingClientRect().bottom - 64);
    await expect(Math.abs(box.width / box.height - 400 / 600)).toBeLessThan(0.02);
    await waitFor(() => expect(c.getByText("samedi")).toBeVisible());
  },
};
/** L'image se lit encore : son cadre et son nom se voient déjà, sur leur surface (la fenêtre est transparente). */
export const ImageEnLecture: Story = {
  render: () => <Feuilles sheets={[{ id: "photo", title: "La cascade", caption: "samedi", image: { alt: "La cascade" } }]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByRole("figure", { name: "La cascade" })).toBeVisible());
    await waitFor(() => expect(c.getByText("samedi")).toBeVisible());
    const box = canvasElement.querySelector(".socle-present-box") as HTMLElement;
    await expect(getComputedStyle(box).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await waitFor(() => expect((box.querySelector("i") as HTMLElement).getBoundingClientRect().height).toBeGreaterThan(200));
  },
};
const PAGE_HAUTE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="4000"><rect width="900" height="4000" fill="#f6f7f9"/><rect x="40" y="40" width="400" height="40" fill="#c9d0da"/></svg>')}`;
export const PageHaute: Story = {
  render: () => <Feuilles sheets={[{ id: "page", title: "Page Builds", image: { alt: "Page Builds", src: PAGE_HAUTE } }]} />,
  play: async ({ canvasElement }) => {
    const img = await within(canvasElement).findByRole("img", { name: "Page Builds" });
    await waitFor(() => expect(canvasElement.querySelector("[data-tall]")).not.toBeNull());
    await expect(img.getBoundingClientRect().width).toBeGreaterThan(600);
    await userEvent.keyboard("{PageDown}");
    await waitFor(() => expect((canvasElement.querySelector("[data-tall]") as HTMLElement).scrollTop).toBeGreaterThan(100));
  },
};

const label = (canvas: HTMLElement) => canvas.querySelector(".socle-present-place")?.textContent;

/** Une suite : un élément en grand, la bande des numéros en haut, « 4 / 10 ». Flèches, Début et Fin, un numéro puis Entrée ; pas de boucle. */
export const Presentation: Story = {
  render: () => <Feuilles sheets={ALBUM} arrangement="present" />,
  play: async ({ canvasElement }) => {
    fermer.mockClear();
    const c = within(canvasElement);
    await expect(label(canvasElement)).toBe("1 / 10");
    await expect(c.getByRole("figure", { name: "Le chalet au matin" })).toBeInTheDocument();
    await expect(c.queryByRole("button")).toBeNull();
    await expect(canvasElement.querySelectorAll(".socle-present-thumb")).toHaveLength(10);
    await userEvent.keyboard("{ArrowRight}");
    await expect(label(canvasElement)).toBe("2 / 10");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(label(canvasElement)).toBe("1 / 10");
    await userEvent.keyboard("{End}{ArrowRight}");
    await expect(label(canvasElement)).toBe("10 / 10");
    await userEvent.keyboard("5{Enter}");
    await expect(c.getByRole("figure", { name: "Boris et Inès au lac" })).toBeInTheDocument();
    await userEvent.click(canvasElement.querySelectorAll(".socle-present-thumb")[1] as HTMLElement);
    await expect(label(canvasElement)).toBe("2 / 10");
    await expect(fermer).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect(fermer).toHaveBeenCalledOnce();
  },
};

/** Une longue suite de contenus à lire : la feuille habituelle en grand ; la bande garde 13 vignettes autour de celle de devant. */
export const PresentationLongue: Story = {
  render: () => (
    <Feuilles
      sheets={Array.from({ length: 30 }, (_, index) => ({ ...TICKETS[index % 3], id: `t${index}`, title: `Ticket ${index + 1}`, caption: "Une petite ligne ".repeat(20) }) as PreviewSheet)}
      arrangement="present"
      frontId="t20"
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(label(canvasElement)).toBe("21 / 30");
    // Une petite ligne très longue ne décale pas la feuille.
    const sheet = within(canvasElement).getByRole("article", { name: "Ticket 21" }).getBoundingClientRect();
    const root = (canvasElement.querySelector(".socle-sheets") as HTMLElement).getBoundingClientRect();
    await expect(Math.abs(sheet.left + sheet.width / 2 - (root.left + root.width / 2))).toBeLessThan(2);
    await expect(canvasElement.querySelectorAll(".socle-present-thumb:not([data-out])")).toHaveLength(13);
    await expect(within(canvasElement).getByRole("article", { name: "Ticket 21" })).toBeInTheDocument();
    await userEvent.keyboard("{Home}");
    await expect(label(canvasElement)).toBe("1 / 30");
  },
};

const ouvrir = fn();
const tourner = fn();
const GESTES = [
  { id: "open", label: "Ouvrir avec l’application", icon: <ExternalArrow />, onPress: ouvrir },
  { id: "reveal", label: "Montrer dans le Finder", icon: <File />, onPress: fn() },
  { id: "copy", label: "Copier", icon: <Copy />, onPress: fn() },
];
const doc = (id: string, name: string, source: Partial<SheetDocumentSource>, icon = <FileText />): PreviewSheet => ({
  id,
  title: name,
  file: { icon, gestures: GESTES, document: { name, loadPdf, loadOffice, ...source } },
});
const octets = (text: string) => new TextEncoder().encode(text);
const CSV = octets('Lot;Entreprise;Prévu\nMaçonnerie;"Martin; et fils";18 200 €\nToiture;Toits du Rhône;9 400 €\n');

/** Une suite de tout type : chacun se montre selon son format, le format inconnu a sa fiche (D-876). */
export const SuiteMelangee: StoryObj<{ docx: Uint8Array; pptx: Uint8Array; xlsx: Uint8Array }> = {
  loaders: [async () => ({ docx: await makeDocx(), pptx: await makePptx(), xlsx: await makeXlsx() })],
  render: (_, { loaded }) => (
    <Feuilles
      arrangement="present"
      sheets={[
        { ...(ALBUM[0] as PreviewSheet), file: { icon: <FileImage />, gestures: GESTES } },
        doc("docx", "Rapport.docx", { data: loaded["docx"] }),
        doc("pptx", "Revue.pptx", { data: loaded["pptx"] }),
        doc("xlsx", "Budget.xlsx", { data: loaded["xlsx"] }, <FileSpreadsheet />),
        doc("csv", "Lots.csv", { data: CSV }, <FileSpreadsheet />),
        doc("casse", "Abimé.docx", { data: octets("pas un document") }),
        { id: "web", title: "Lettre.html", file: { icon: <Globe />, gestures: GESTES, isWide: true }, children: <Text>Une page</Text> },
        { id: "dwg", title: "Plan.dwg", caption: "4,2 Mo", file: { icon: <File />, gestures: GESTES } },
        { id: "absent", title: "Parti.pdf", file: { icon: <FileText />, gestures: GESTES, failure: "Ce fichier n’est plus là." } },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const next = () => userEvent.keyboard("{ArrowRight}");
    ouvrir.mockClear();
    await expect(label(canvasElement)).toBe("1 / 9");
    await userEvent.click(c.getByRole("button", { name: "Ouvrir avec l’application" }));
    await expect(ouvrir).toHaveBeenCalledOnce();
    await next();
    await waitFor(() => expect(c.getByRole("document", { name: /^Rapport.docx, \d+ page/ })).toBeVisible(), { timeout: 8000 });
    await next();
    // Dans une suite, les diapositives défilent : la bande reste celle des contenus.
    await waitFor(() => expect(c.getByRole("document", { name: /^Revue.pptx/ })).toBeVisible(), { timeout: 8000 });
    await expect(label(canvasElement)).toBe("3 / 9");
    await next();
    await waitFor(() => expect(within(c.getByRole("article", { name: "Budget.xlsx" })).getByRole("table")).toBeVisible(), { timeout: 8000 });
    await next();
    await waitFor(() => expect(c.getByText("Martin; et fils")).toBeVisible());
    await next();
    await waitFor(() => expect(c.getByText("Ce fichier est abîmé, ou son contenu ne se lit pas.")).toBeVisible());
    // L'icône cliquée au début est partie avec la fiche : les flèches répondent encore.
    await next();
    // Son nom est au-dessus : la feuille ne le répète pas.
    await waitFor(() => expect(label(canvasElement)).toBe("7 / 9"));
    await expect(within(c.getByRole("article", { name: "Lettre.html" })).queryByText("Lettre.html")).toBeNull();
    await next();
    await waitFor(() => expect(within(c.getByRole("article", { name: "Plan.dwg" })).getByRole("button", { name: "Montrer dans le Finder" })).toBeVisible());
    await next();
    await waitFor(() => expect(c.getByText("Ce fichier n’est plus là.")).toBeVisible());
    await expect(label(canvasElement)).toBe("9 / 9");
  },
};

const CENT = makePdf(Array.from({ length: 100 }, (_, index) => `Diapositive ${index + 1}`), true);

/** Cent diapositives d'un seul fichier : celle de devant d'abord, treize vignettes autour (D-876). */
export const CentDiapositives: Story = {
  render: () => <Feuilles arrangement="present" sheets={[doc("cent", "Bilan annuel.pptx", { data: CENT, type: "application/pdf", onPageChange: tourner })]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    tourner.mockClear();
    await waitFor(() => expect(label(canvasElement)).toBe("1 / 100"), { timeout: 8000 });
    await waitFor(() => expect(c.getByRole("img", { name: "Bilan annuel.pptx, Page 1" }).querySelector("canvas")).not.toBeNull(), { timeout: 8000 });
    await userEvent.keyboard("42{Enter}");
    await expect(label(canvasElement)).toBe("42 / 100");
    await expect(tourner).toHaveBeenLastCalledWith(42);
    await waitFor(() => expect(c.getByRole("img", { name: "Bilan annuel.pptx, Page 42" }).querySelector("canvas")).not.toBeNull(), { timeout: 8000 });
    // Devant et ses voisines, pas une de plus.
    await waitFor(() => expect(canvasElement.querySelectorAll(".socle-present-page")).toHaveLength(3));
    await expect(canvasElement.querySelectorAll(".socle-present-thumb:not([data-out])")).toHaveLength(13);
    await waitFor(() => expect(canvasElement.querySelectorAll(".socle-present-thumb canvas").length).toBeGreaterThan(12), { timeout: 8000 });
    await userEvent.keyboard("{End}{ArrowRight}");
    await expect(label(canvasElement)).toBe("100 / 100");
  },
};

const RECIT = "Côté coûts, la maçonnerie dépasse de sept cents euros. Les autres lots tiennent. La toiture est finie depuis le vingt décembre, et l’électricien revient lundi avec le tableau. Il reste la peinture : elle commence le cinq janvier.";
const REPRISE = RECIT.indexOf("La toiture");
const tale = (canvas: HTMLElement) => canvas.querySelector(".socle-tale") as HTMLElement;

/** Alfred raconte : les mots s'éclairent sous l'image, la vignette de devant se remplit (D-877). */
export const Racontee: Story = {
  render: () => <Feuilles arrangement="present" sheets={ALBUM} narration={{ text: RECIT, lasts: 4, state: "speaking" }} />,
  play: async ({ canvasElement }) => {
    const passages = () => [...canvasElement.querySelectorAll<HTMLElement>(".socle-tale-passage")];
    await expect(passages()).toHaveLength(2);
    await expect(getComputedStyle(passages()[0] as HTMLElement).opacity).toBe("1");
    await expect(getComputedStyle(passages()[1] as HTMLElement).opacity).toBe("0");
    await waitFor(() => expect(getComputedStyle(passages()[1] as HTMLElement).opacity).toBe("1"), { timeout: 6000 });
    await expect(getComputedStyle(passages()[0] as HTMLElement).opacity).toBe("0");
    await expect(canvasElement.querySelectorAll(".socle-tale-progress")).toHaveLength(1);
  },
};

/** Le son est coupé et le récit attend : deux icônes ; il reprend au début d'une phrase (D-877). */
export const RaconteeEnPause: Story = {
  render: () => <Feuilles arrangement="present" sheets={ALBUM} narration={{ text: RECIT, said: REPRISE, lasts: 8, state: "paused", isMuted: true }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("img", { name: "Son coupé" })).toBeVisible();
    await expect(c.getByRole("img", { name: "En pause" })).toBeVisible();
    const words = [...canvasElement.querySelectorAll(".socle-tale-word")];
    await expect(words.find((word) => !word.hasAttribute("data-said"))?.textContent).toBe("La ");
    await expect(getComputedStyle(tale(canvasElement).querySelector(".socle-tale-word:not([data-said])") as HTMLElement).animationPlayState).toBe("paused");
  },
};

const LIGNES = (count: number) => octets(`Lot;Prévu;Engagé\n${Array.from({ length: count }, (_, index) => `Lot ${index + 1};18 200 €;18 900 €`).join("\n")}\n`);
const zoomOf = (canvas: HTMLElement, name: string) => Number.parseFloat(getComputedStyle(within(within(canvas).getByRole("article", { name })).getByRole("table").parentElement as HTMLElement).zoom);

/** Un petit tableau grandit pour se lire de loin ; un grand garde sa taille et défile (D-877). */
export const PetitTableau: Story = {
  render: () => <Feuilles arrangement="present" sheets={[doc("petit", "Petit.csv", { data: LIGNES(4) }, <FileSpreadsheet />), doc("grand", "Grand.csv", { data: LIGNES(400) }, <FileSpreadsheet />)]} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByText("Lot 4")).toBeVisible(), { timeout: 8000 });
    const small = zoomOf(canvasElement, "Petit.csv");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(c.getByText("Lot 9")).toBeVisible(), { timeout: 8000 });
    await expect(small / zoomOf(canvasElement, "Grand.csv")).toBeGreaterThan(1.2);
  },
};

/** Un son que ce poste ne lit pas : sa fiche, comme un format inconnu (D-876). */
export const SonIllisible: Story = {
  render: () => <Feuilles arrangement="present" sheets={[{ id: "son", title: "Appel.m4a", file: { icon: <File />, gestures: GESTES, media: { kind: "audio", src: "data:audio/mp4;base64,AAAA" } } }]} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(within(canvasElement).getByText("Ce poste ne sait pas lire ce fichier.")).toBeVisible(), { timeout: 8000 });
  },
};

/** Un son de `secondes` s, muet : PCM 8 bits, 8 kHz, en `data:`. */
const silence = (secondes: number) => {
  const taille = secondes * 8000;
  const vue = new DataView(new ArrayBuffer(44 + taille));
  const texte = (a: number, mot: string) => [...mot].forEach((c, i) => vue.setUint8(a + i, c.charCodeAt(0)));
  texte(0, "RIFF");
  vue.setUint32(4, 36 + taille, true);
  texte(8, "WAVEfmt ");
  for (const [a, n] of [[16, 16], [24, 8000], [28, 8000]] as const) vue.setUint32(a, n, true);
  for (const [a, n] of [[20, 1], [22, 1], [32, 1], [34, 8]] as const) vue.setUint16(a, n, true);
  texte(36, "data");
  vue.setUint32(40, taille, true);
  new Uint8Array(vue.buffer, 44).fill(128);
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...new Uint8Array(vue.buffer)))}`;
};
const SILENCE = silence(3);
const avance = fn();
const fini = fn();

function Pilote() {
  const [demande, setDemande] = useState({ at: 2, token: 1 });
  const [joue, setJoue] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setDemande({ at: 0.5, token: 2 })}>Reculer</button>
      <button type="button" onClick={() => setJoue(true)}>Lire</button>
      <Feuilles
        arrangement="present"
        sheets={[{ id: "son", title: "Appel.wav", file: { icon: <File />, media: { kind: "audio", src: SILENCE, position: demande, isPlaying: joue, onPlayingChange: setJoue, onProgress: avance, onEnded: fini } } }]}
      />
    </>
  );
}

/** L'app va à un instant et sait où la lecture en est, jusqu'au bout (D-903). */
export const SonPilote: Story = {
  render: () => <Pilote />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const barre = c.getByRole("progressbar", { name: "Appel.wav" });
    // La demande faite avant les métadonnées s'applique dès qu'elles arrivent.
    await waitFor(() => expect(barre).toHaveAttribute("aria-valuenow", "2"), { timeout: 8000 });
    await waitFor(() => expect(avance).toHaveBeenCalledWith({ position: 2, duration: 3 }));
    await userEvent.click(c.getByRole("button", { name: "Reculer" }));
    await waitFor(() => expect(avance).toHaveBeenLastCalledWith({ position: 0.5, duration: 3 }));
    await userEvent.click(c.getByRole("button", { name: "Lire" }));
    await waitFor(() => expect(fini).toHaveBeenCalled(), { timeout: 8000 });
    // Quatre fois par seconde au plus : 2,5 s de lecture, moins de vingt appels en tout.
    await expect(avance.mock.calls.length).toBeLessThan(20);
  },
};

const suivre = fn();
const ouvrirFichier = fn();
const HAUT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='%231B7F5A'/%3E%3C/svg%3E";
/** Une diapositive qui suit sa fenêtre, avec une image en bas à droite, un lien, et des scripts qui ne tournent pas. */
const DIAPOSITIVE = `<!doctype html><html lang="fr"><head><style>
html,body{margin:0;height:100%;background:#0B1620}
body{display:flex;align-items:center;justify-content:center;width:100vw;height:100vh;overflow:hidden;font-family:sans-serif}
.slide{position:relative;width:min(100vw,calc(100vh * 16 / 9));height:min(100vh,calc(100vw * 9 / 16));background:#FAFAF7;color:#0E2A47}
h1{position:absolute;left:5vw;top:5vw;margin:0;font-size:4vw}
a{position:absolute;left:5vw;top:20vw;font-size:3vw}
img{position:absolute;right:0;bottom:0;width:20vw;height:20vw}
@keyframes rise{from{opacity:0}to{opacity:1}} h1{animation:rise .3s ease-out}
</style></head><body onload="parent.sali = true"><div class="slide"><h1>Le volant</h1><a href="https://example.com/regles">Les règles</a><img alt="Volant" src="photos/volant.svg"></div>
<script>parent.sali = true</script><meta http-equiv="refresh" content="0;url=https://example.com/"></body></html>`;
/** Une diapositive aux dimensions fixes. */
const FIXE = `<!doctype html><html><head><style>body{margin:0;overflow:hidden}
.slide{position:relative;width:1920px;height:1080px;background:#123;color:#fff;font:64px sans-serif}
.coin{position:absolute;right:0;bottom:0;width:200px;height:200px;background:#1B7F5A}</style></head>
<body><div class="slide">Diapositive 1920 × 1080<div class="coin"></div></div></body></html>`;
/** Un bloc qui monte en entrant dépasse au départ, pas à l'arrivée. */
const ENTREE = `<style>html,body{margin:0;overflow:hidden}@keyframes monte{from{transform:translateY(200px)}}
.slide{height:100vh;background:#eef;animation:monte 2s ease-out}</style><div class="slide">Bienvenue</div>`;
/** Une page à lire. */
const LONGUE = `<h1>Compte rendu</h1>${Array.from({ length: 80 }, (_, i) => `<p>Paragraphe ${i + 1} : le chantier avance, la toiture est posée.</p>`).join("")}<p><a href="#fin">Aller à la fin</a></p><p id="fin">Fin.</p>`;

const web = (id: string, html: string): PreviewSheet => ({ id, title: `${id}.html`, file: { icon: <Globe />, gestures: GESTES, page: { html, onLink: suivre, onLocalLink: ouvrirFichier, resolveImage: (src) => (src === "photos/volant.svg" ? HAUT : null) } } });

/** La page montrée, une fois mesurée : son cadre, sa boîte dessinée, son document. */
async function pageOf(canvas: HTMLElement, kind: "slide" | "read") {
  const view = await waitFor(() => {
    const found = canvas.querySelector<HTMLElement>(`.socle-present-web[data-ready][data-page-kind="${kind}"]`);
    expect(found).not.toBeNull();
    return found as HTMLElement;
  });
  await waitFor(() => expect(view.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0));
  const frame = view.querySelector("iframe") as HTMLIFrameElement;
  return { view, frame, page: frame.contentDocument as Document, box: view.getBoundingClientRect(), stage: (view.parentElement as HTMLElement).getBoundingClientRect() };
}

/** Rien n'est coupé : le bloc tient dans la fenêtre de la page, et le cadre dans la place. */
async function entier(canvas: HTMLElement, width: number) {
  const { frame, page, box, stage } = await pageOf(canvas, "slide");
  const slide = (page.querySelector(".slide") as HTMLElement).getBoundingClientRect();
  await expect(frame.style.width).toBe(`${width}px`);
  await expect([slide.left >= -1, slide.top >= -1, slide.right <= width + 1, slide.bottom <= (width * 9) / 16 + 1]).toEqual([true, true, true, true]);
  await expect([box.left >= stage.left - 1, box.right <= stage.right + 1, box.top >= stage.top - 1, box.bottom <= stage.bottom + 1]).toEqual([true, true, true, true]);
  await expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);
}

/** Une diapositive web se voit entière, avec son image ; ses liens partent à l'app, ses scripts ne tournent pas (D-902). */
export const PageDiapositive: Story = {
  render: () => <Feuilles arrangement="present" sheets={[web("volant", DIAPOSITIVE), web("fixe", FIXE)]} />,
  play: async ({ canvasElement }) => {
    suivre.mockClear();
    ouvrirFichier.mockClear();
    fermer.mockClear();
    await entier(canvasElement, 1280);
    const { view, frame, page, box } = await pageOf(canvasElement, "slide");
    await expect(frame.getAttribute("sandbox")).toBe("allow-same-origin");
    await expect(frame.srcdoc).not.toMatch(/<script|http-equiv="refresh"|onload/i);
    await expect((window as unknown as { sali?: boolean }).sali).toBeUndefined();
    await expect((page.querySelector("img") as HTMLImageElement).naturalWidth).toBe(40);
    const link = (page.querySelector("a") as HTMLElement).getBoundingClientRect();
    const scale = box.width / 1280;
    const layer = view.querySelector(".socle-present-web-touch") as HTMLElement;
    const at = { clientX: box.left + (link.left + 4) * scale, clientY: box.top + (link.top + 4) * scale };
    await fireEvent.mouseMove(layer, at);
    await waitFor(() => expect(getComputedStyle(layer).cursor).toBe("pointer"));
    await userEvent.click(layer);
    await fireEvent.click(layer, at);
    await expect(suivre).toHaveBeenCalledWith("https://example.com/regles");
    // Un fichier part tel qu'écrit (D-903) ; un schéma qui exécute ne part nulle part.
    for (const href of ["videos/film.mp4#t=5", "file:///tmp/film.mp4", "C:\\Films\\film.mp4", "javascript:alert(1)", "data:text/html,x"]) {
      (page.querySelector("a") as HTMLElement).setAttribute("href", href);
      await fireEvent.click(layer, at);
    }
    await expect(ouvrirFichier.mock.calls.map(([href]) => href)).toEqual(["videos/film.mp4#t=5", "file:///tmp/film.mp4", "C:\\Films\\film.mp4"]);
    // Un clic sur la page ne ferme pas la vue ; les flèches restent à la vue.
    await expect(fermer).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(label(canvasElement)).toBe("2 / 2"));
    await entier(canvasElement, 1920);
  },
};

/** Une animation d'entrée ne fait pas d'une diapositive une page à lire (D-902). */
export const PageAnimee: Story = {
  render: () => <Feuilles arrangement="present" sheets={[web("entree", ENTREE)]} />,
  play: async ({ canvasElement }) => {
    const { page } = await pageOf(canvasElement, "slide");
    await expect(page.getAnimations()).toHaveLength(1);
  },
};

/** Une page longue se lit à l'échelle 1 et défile : molette, flèches, Page, ancres (D-902). */
export const PageLongue: Story = {
  render: () => <Feuilles arrangement="present" sheets={[web("compte-rendu", LONGUE)]} />,
  play: async ({ canvasElement }) => {
    const { view, frame, page, box, stage } = await pageOf(canvasElement, "read");
    const root = page.scrollingElement as Element;
    await expect([Math.round(box.width), Math.round(box.height)]).toEqual([Math.round(stage.width), Math.round(stage.height)]);
    await expect(frame.style.transform).toBe("scale(1)");
    await userEvent.keyboard("{PageDown}");
    await waitFor(() => expect(root.scrollTop).toBeGreaterThan(100));
    await userEvent.keyboard("{ArrowUp}");
    const before = root.scrollTop;
    await fireEvent.wheel(view.querySelector(".socle-present-web-touch") as HTMLElement, { deltaY: 200, clientX: box.left + 50, clientY: box.top + 50 });
    await waitFor(() => expect(root.scrollTop).toBeGreaterThan(before));
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
};

const VOICES = [
  { id: "claire", name: "Claire Fournier", isNamed: true },
  { id: "thomas", name: "Thomas Leroy", isNamed: true },
  { id: "v2", name: "Locuteur 2", isNamed: false },
];
const SAID = ["On commence par la façade. L’échafaudage est monté depuis lundi.", "Les vitres arrivent jeudi matin. J’y serai à huit heures, avec les clés.", "Je préviens le gardien pour l’entrée sud.", "Le devis passe à 48 200 €, livraison comprise. La date reste le 16 février.", "Il reste la formation. Je propose deux groupes de six, le même jour."];
const PASSAGES: MeetingPassage[] = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, startMs: i * 12_000, endMs: i * 12_000 + 5000 + ((i * 7919) % 6) * 1000, text: SAID[i % SAID.length] as string, speaker: i === 59 ? null : (["claire", "v2", "thomas", "v2", "claire", "thomas"][i % 6] as string) }));
const METER: SoundMeter = { subscribe: () => () => {}, read: () => ({ elapsedMs: 740_000, levels: Array.from({ length: 64 }, (_, i) => 0.15 + 0.7 * Math.abs(Math.sin(i * 0.55) * Math.sin(i * 0.13 + 1))) }) };
const MEETING = { title: "Chantier de la médiathèque", passages: PASSAGES, speakers: VOICES };

/** Une réunion en direct, en grand : l'en-tête reste, les phrases défilent seules et suivent la fin (D-860). */
export const Reunion: Story = {
  args: { sheets: [{ id: "live", title: MEETING.title, caption: <MeetingTime meter={METER} label="En direct" />, fill: true, children: <MeetingTranscript {...MEETING} variant="sheet" phase="live" meter={METER} /> }], onDismiss: fn() } as PreviewSheetsProps,
  play: async ({ canvasElement }) => {
    const sheet = canvasElement.querySelector(".socle-sheet") as HTMLElement;
    const zone = sheet.querySelector("[data-sheet-scroll]") as HTMLElement;
    await waitFor(() => expect(zone.scrollHeight - zone.clientHeight - zone.scrollTop).toBeLessThan(2));
    await expect(zone.scrollHeight).toBeGreaterThan(zone.clientHeight);
    // La feuille elle-même ne défile pas, et ne dépasse pas.
    await expect(sheet.scrollHeight - sheet.clientHeight).toBeLessThanOrEqual(1);
    await expect(zone.getBoundingClientRect().bottom).toBeLessThanOrEqual(sheet.getBoundingClientRect().bottom);
    await waitFor(() => expect(within(canvasElement).getByText("En direct · 12:20")).toBeVisible());
    await expect(within(sheet).queryByRole("button")).toBeNull();
    // Les touches du calque remontent dans les phrases : le direct ne les reprend pas.
    await userEvent.keyboard("{PageUp}");
    await waitFor(() => expect(within(canvasElement).getByRole("button", { name: "Revenir au direct" })).toBeVisible());
  },
};

/** Après : le compte rendu et la transcription, côte à côte. */
export const ReunionEtCompteRendu: Story = {
  args: {
    arrangement: "row",
    sheets: [
      {
        id: "summary",
        title: MEETING.title,
        caption: "Compte rendu",
        children: (
          <MeetingTranscript
            {...MEETING}
            variant="sheet"
            view="summary"
            phase="ready"
            summary={{ text: "La façade avance comme prévu. Le mobilier arrive le 16 février, pour 48 200 €.", decisions: ["Livraison du mobilier le 16 février", "Formation en deux groupes de six"], actions: [{ task: "Ouvrir pour la pose des vitres", owner: "Paul Meunier", due: "jeudi, 8 h" }, { task: "Envoyer l’invitation à la formation", owner: "Thomas Leroy", due: "demain" }] }}
          />
        ),
      },
      { id: "text", title: "Transcription", caption: "12:31 · 3 personnes", fill: true, children: <MeetingTranscript {...MEETING} variant="sheet" phase="ready" /> },
    ],
    onDismiss: fn(),
  } as PreviewSheetsProps,
  play: async ({ canvasElement }) => {
    const [left, right] = [...canvasElement.querySelectorAll<HTMLElement>(".socle-sheet")] as [HTMLElement, HTMLElement];
    await waitFor(() => expect(within(left).getByRole("list", { name: "Décisions" })).toBeVisible());
    await expect(within(right).getByRole("list", { name: "Phrases" })).toBeVisible();
    await expect(Math.round(left.getBoundingClientRect().height)).toBe(Math.round(right.getBoundingClientRect().height));
  },
};

const QUESTION_LONGUE = "Je fusionne la branche dans main, je la pousse, puis je prépare la version suivante avec les corrections de la semaine ? ".repeat(8).trim();
const BEAUCOUP = Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, label: `Choix numéro ${i + 1} : préparer la version avec les corrections de la semaine` }));
/** Une très longue question et douze choix : la tête et les boutons défilent, avec un fondu ; le contenu reste (D-894). */
export const AJugerTresLong: Story = {
  render: () => <Feuilles sheets={[LONG]} ask={{ question: QUESTION_LONGUE, answers: BEAUCOUP, onAnswer: repondu }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const win = c.getByRole("dialog", { name: QUESTION_LONGUE });
    const title = c.getByRole("heading", { name: QUESTION_LONGUE });
    const list = await waitFor(() => canvasElement.querySelector(".socle-sheets-options") as HTMLElement);
    await waitFor(() => expect(list).toHaveAttribute("data-more"));
    await expect(title).toHaveAttribute("data-more");
    await expect(title.clientHeight).toBeLessThanOrEqual(Math.ceil(parseFloat(getComputedStyle(title).lineHeight) * 6));
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight * 0.4);
    await waitFor(() => expect(c.getByRole("button", { name: `Option L : ${BEAUCOUP[11]?.label}` })).toBeVisible());
    await expect(win.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
  },
};
