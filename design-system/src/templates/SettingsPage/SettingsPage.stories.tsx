import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Copy } from "../../../.storybook/story-icons";
import { Alert } from "../../components/Alert/Alert";
import { Button } from "../../components/Button/Button";
import { Modal } from "../../components/Modal/Modal";
import { Table } from "../../components/Table/Table";
import { createNotifications } from "../../components/Toast/notifications";
import { SocleProvider } from "../../provider/SocleProvider";
import { ListPage } from "../ListPage/ListPage";
import { SettingsPage, filterGroups, type SettingsGroup } from "./SettingsPage";

const body = () => within(document.body);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const Sliders = () => icon("M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6");
const Bell = () => icon("M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0");
const Server = () => icon("M3 4h18v7H3zM3 13h18v7H3zM7 8h.01M7 17h.01");
const Users = () => icon("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8");
const Key = () => icon("M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M11 11l8 8M16 16l2-2");

/** Données d'exemple ; `handlers` reçoit les appels pour les tests. */
function sampleGroups(h: Partial<Record<string, (...a: never[]) => unknown>> = {}, over: { envs?: boolean; loading?: boolean; error?: boolean } = {}): SettingsGroup[] {
  const call = (k: string) => (h[k] ?? (() => undefined)) as (...a: unknown[]) => unknown;
  const envs = over.envs === false ? [] : [
    { id: "prod", name: "Production", code: "prod", url: "https://app.exemple.fr", tags: [{ label: "Keycloak", tone: "success" as const }, { label: "Actif", tone: "success" as const }] },
    { id: "rec", name: "Recette", code: "rec", url: "https://recette.exemple.fr", tags: [{ label: "Certificat à renouveler", tone: "warning" as const }] },
    { id: "dev", name: "Développement local avec un nom très long qui passe à la ligne", code: "dev", url: "http://localhost:8080", tags: [{ label: "Hors ligne", tone: "neutral" as const }] },
  ];
  return [
    {
      id: "perso",
      categories: [
        {
          id: "general",
          label: "Général",
          icon: <Sliders />,
          keywords: ["apparence"],
          sections: [
            {
              id: "apparence",
              title: "Apparence",
              description: "S'applique à cet appareil.",
              settings: [
                {
                  type: "select",
                  id: "density",
                  label: "Densité",
                  description: "Quantité d'informations visibles à l'écran.",
                  value: "web",
                  options: [
                    { id: "web", label: "Confortable" },
                    { id: "desktop", label: "Compacte" },
                  ],
                  onChange: call("density"),
                },
                { type: "switch", id: "motion", label: "Animations réduites", description: "Coupe les animations, même si le système les autorise.", value: false, onChange: call("motion") },
                { type: "switch", id: "sounds", label: "Sons", description: "Un son bref à la fin d'une tâche longue.", value: true, onChange: call("sounds") },
              ],
            },
            {
              id: "refs",
              title: "Références",
              settings: [
                { type: "text", id: "prefix", label: "Préfixe des références", description: "Ajouté au début de chaque nouvelle référence.", value: "ACH-", width: "sm", onChange: call("prefix"), validate: (v) => (/^[A-Z0-9-]+$/.test(v) ? null : "Utilisez des majuscules, des chiffres et « - ».") },
                { type: "text", id: "mail", label: "Adresse de réponse", inputType: "email", value: "support@exemple.fr", onChange: call("mail") },
                { type: "info", id: "version", label: "Version", value: "2.4.1", isCode: true },
                { type: "action", id: "shortcuts", label: "Raccourcis clavier", description: "Liste de tous les raccourcis de l'app.", action: { id: "open", label: "Afficher", onPress: call("shortcuts") } },
                { type: "action", id: "reset", label: "Réinitialiser les préférences", description: "Revient aux réglages d'origine sur cet appareil.", action: { id: "reset", label: "Réinitialiser", danger: true, confirm: { title: "Réinitialiser les préférences ?", message: "Vos réglages d'affichage reviennent à leur valeur d'origine." }, onPress: call("reset") } },
              ],
            },
          ],
        },
        {
          id: "notif",
          label: "Notifications",
          icon: <Bell />,
          sections: [
            {
              id: "mail",
              title: "Par courriel",
              settings: [
                { type: "switch", id: "reminders", label: "Rappels par courriel", description: "Un message la veille de chaque échéance.", value: true, onChange: call("reminders") },
                { type: "switch", id: "digest", label: "Résumé hebdomadaire", description: "Le lundi matin, ce qui a changé la semaine passée.", value: false, onChange: call("digest") },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "admin",
      title: "Administration",
      categories: [
        {
          id: "env",
          label: "Environnements",
          icon: <Server />,
          keywords: ["serveur"],
          isLoading: Boolean(over.loading),
          hasError: Boolean(over.error),
          onRetry: call("retry"),
          sections: [
            {
              id: "list",
              title: "Environnements",
              description: "Les serveurs auxquels l'app peut se connecter.",
              actions: [{ id: "new", label: "Nouvel environnement", primary: true, onPress: call("newEnv") }],
              emptyMessage: "Aucun environnement.",
              settings: envs.map((e) => ({
                type: "item" as const,
                id: e.id,
                label: e.name,
                code: e.code,
                description: e.url,
                tags: e.tags,
                actions: [
                  { id: "copy", label: "Copier l'adresse", icon: <Copy />, onPress: call("copy") },
                  { id: "rename", label: "Renommer", onPress: call("rename") },
                  { id: "del", label: "Supprimer", danger: true, confirm: `Supprimer l'environnement « ${e.name} » ?`, onPress: call("delete") },
                ],
              })),
            },
            { id: "archived", title: "Archivés", emptyMessage: "Aucun environnement archivé.", settings: [] },
          ],
        },
        {
          id: "users",
          label: "Utilisateurs",
          icon: <Users />,
          sections: [
            {
              id: "table",
              title: "Utilisateurs",
              content: (
                <Table
                  label="Utilisateurs"
                  columns={[
                    { id: "name", label: "Nom" },
                    { id: "role", label: "Rôle", width: 200 },
                  ]}
                  rows={[
                    { id: "1", name: "Camille Martin", role: "Administratrice" },
                    { id: "2", name: "Noé Bernard", role: "Lecteur" },
                  ]}
                />
              ),
            },
          ],
        },
        { id: "keys", label: "Clés d'accès", icon: <Key />, sections: [{ id: "keys", title: "Clés d'accès", emptyMessage: "Aucune clé.", actions: [{ id: "newKey", label: "Nouvelle clé", primary: true, onPress: call("newKey") }] }] },
      ],
    },
  ];
}

const meta: Meta<typeof SettingsPage> = {
  title: "Gabarits/SettingsPage",
  component: SettingsPage,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof SettingsPage>;

const Box = ({ children, width, height = 640 }: { children: ReactNode; width?: number; height?: number }) => (
  <div style={{ height, width: width ?? "100%" }} className="border border-line bg-surface">
    {children}
  </div>
);

/** Dans un `Modal` `xl` : bureau et tablette (D-015, D-120). */
export const DansUneModale: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="p-4">
        <Button onPress={() => setOpen(true)}>Ouvrir les réglages</Button>
        <Modal isOpen={open} onOpenChange={setOpen} title="Réglages" size="xl">
          <SettingsPage groups={sampleGroups()} footerLink={{ label: "Centre d'aide", href: "https://exemple.fr/aide" }} />
        </Modal>
      </div>
    );
  },
  play: async () => {
    const dialog = await waitFor(() => body().getByRole("dialog", { name: "Réglages" }));
    await expect(within(dialog).getByRole("navigation", { name: "Rubriques des réglages" })).toBeInTheDocument();
    // Focus d'abord dans la recherche (D-125).
    await waitFor(() => expect(within(dialog).getByRole("combobox", { name: "Rechercher dans les réglages" })).toHaveFocus());
  },
};

/** En pleine page, dans la zone `main` (D-208). */
export const PleinePage: Story = {
  render: () => (
    <Box>
      <SettingsPage groups={sampleGroups()} footerLink={{ label: "Centre d'aide", href: "https://exemple.fr/aide" }} />
    </Box>
  ),
};

/** Navigation : rubrique courante, titre du contenu (D-201). */
export const Navigation: Story = {
  render: (args) => (
    <Box>
      <SettingsPage {...args} groups={sampleGroups()} />
    </Box>
  ),
  args: { onSelectionChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation", { name: "Rubriques des réglages" });
    await userEvent.click(within(nav).getByRole("button", { name: "Notifications" }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith("notif");
    await expect(within(nav).getByRole("button", { name: "Notifications" })).toHaveAttribute("aria-current", "page");
    await expect(c.getByRole("heading", { level: 2, name: "Notifications" })).toBeInTheDocument();
    await expect(within(nav).getByRole("group", { name: "Administration" })).toBeInTheDocument();
    // Retour à Général pour les autres stories (rubrique mémorisée, D-007).
    await userEvent.click(within(nav).getByRole("button", { name: "Général" }));
  },
};

/** Recherche : libellés de réglage, sans accents ; Entrée ouvre la première rubrique ; aucun résultat (D-202). */
export const Recherche: Story = {
  render: () => (
    <Box>
      <SettingsPage groups={sampleGroups()} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation", { name: "Rubriques des réglages" });
    const search = within(nav).getByRole("combobox", { name: "Rechercher dans les réglages" });
    await userEvent.type(search, "resume");
    await waitFor(() => expect(within(nav).queryByRole("button", { name: "Général" })).toBeNull());
    await expect(within(nav).getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("heading", { level: 2, name: "Notifications" })).toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, "zzz");
    await waitFor(() => expect(within(nav).getByText("Aucune rubrique trouvée.")).toBeInTheDocument());
    await userEvent.clear(search);
    await waitFor(() => expect(within(nav).getByRole("button", { name: "Général" })).toBeInTheDocument());
    await userEvent.click(within(nav).getByRole("button", { name: "Général" }));
    // La règle seule : mots-clés et titres de section comptent aussi.
    await expect(filterGroups(sampleGroups(), "serveur").flatMap((g) => g.categories.map((x) => x.id))).toEqual(["env"]);
    await expect(filterGroups(sampleGroups(), "Archivés").flatMap((g) => g.categories.map((x) => x.id))).toEqual(["env"]);
  },
};

/** Interrupteur et liste : appliqués tout de suite ; texte : Entrée applique, Échap rétablit, erreur de format (D-204). */
export const ApplicationImmediate: Story = {
  render: (args) => {
    const handlers = args as unknown as Record<string, (...a: never[]) => unknown>;
    const groups = useMemo(() => sampleGroups(handlers), [handlers]);
    return (
      <Box>
        <SettingsPage groups={groups} selectedId="general" />
      </Box>
    );
  },
  args: { motion: fn(), density: fn(), prefix: fn(), mail: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    const motion = c.getByRole("switch", { name: "Animations réduites" });
    await userEvent.click(motion);
    await expect(motion).toBeChecked();
    await expect(h.motion).toHaveBeenCalledWith(true);

    await userEvent.click(c.getByRole("button", { name: /Densité/ }));
    await userEvent.click(await waitFor(() => body().getByRole("option", { name: "Compacte" })));
    await expect(h.density).toHaveBeenCalledWith("desktop");

    const prefix = c.getByRole("textbox", { name: "Préfixe des références" });
    await userEvent.clear(prefix);
    await userEvent.type(prefix, "achat");
    await userEvent.keyboard("{Enter}");
    await expect(c.getByText("Utilisez des majuscules, des chiffres et « - ».")).toBeInTheDocument();
    await expect(h.prefix).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect(prefix).toHaveValue("ACH-");
    await userEvent.clear(prefix);
    await userEvent.type(prefix, "CMD-{Enter}");
    await expect(h.prefix).toHaveBeenCalledWith("CMD-");

    const mail = c.getByRole("textbox", { name: "Adresse de réponse" });
    await userEvent.clear(mail);
    await userEvent.type(mail, "pas-une-adresse");
    await userEvent.tab();
    await expect(c.getByText("Saisissez une adresse de la forme nom@domaine.fr.")).toBeInTheDocument();
    await expect(h.mail).not.toHaveBeenCalled();
  },
};

/** Échec d'enregistrement : la valeur revient, un toast le dit (D-204). */
export const Echec: Story = {
  render: () => {
    const notifications = useMemo(() => createNotifications(), []);
    const groups = useMemo(() => sampleGroups({ sounds: () => wait(100).then(() => Promise.reject(new Error("Le serveur ne répond pas."))) }), []);
    return (
      <SocleProvider notifications={notifications} storageKey="storybook-echec">
        <Box>
          <SettingsPage groups={groups} selectedId="general" />
        </Box>
      </SocleProvider>
    );
  },
  play: async ({ canvasElement }) => {
    const sounds = within(canvasElement).getByRole("switch", { name: "Sons" });
    await expect(sounds).toBeChecked();
    await userEvent.click(sounds);
    await expect(sounds).not.toBeChecked();
    await waitFor(() => expect(sounds).toBeChecked());
    await waitFor(() => expect(body().getByText("Le réglage n'a pas été enregistré.")).toBeInTheDocument());
    await expect(body().getByText("Le serveur ne répond pas.")).toBeInTheDocument();
  },
};

/** Réponses dans le désordre : un ancien échec ne rétablit pas une valeur dépassée (D-204). */
export const OrdreDesReponses: Story = {
  render: () => {
    const notifications = useMemo(() => createNotifications(), []);
    const groups = useMemo(() => {
      let calls = 0;
      // Premier envoi : échec lent ; les suivants : réussite rapide.
      const sounds = () => (++calls === 1 ? wait(300).then(() => Promise.reject(new Error("Délai dépassé."))) : wait(20));
      return sampleGroups({ sounds });
    }, []);
    return (
      <SocleProvider notifications={notifications} storageKey="storybook-ordre">
        <Box>
          <SettingsPage groups={groups} selectedId="general" />
        </Box>
      </SocleProvider>
    );
  },
  play: async ({ canvasElement }) => {
    const sounds = within(canvasElement).getByRole("switch", { name: "Sons" });
    await expect(sounds).toBeChecked();
    await userEvent.click(sounds);
    await userEvent.click(sounds);
    await userEvent.click(sounds);
    await expect(sounds).not.toBeChecked();
    await waitFor(() => expect(body().getByText("Délai dépassé.")).toBeInTheDocument());
    await expect(sounds).not.toBeChecked();
  },
};

/** Réglage « action » : bouton secondaire ; danger confirmé (D-205). */
export const Action: Story = {
  render: (args) => {
    const handlers = args as unknown as Record<string, (...a: never[]) => unknown>;
    const groups = useMemo(() => sampleGroups(handlers), [handlers]);
    return (
      <Box>
        <SettingsPage groups={groups} selectedId="general" />
      </Box>
    );
  },
  args: { shortcuts: fn(), reset: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Afficher" }));
    await expect(h.shortcuts).toHaveBeenCalledTimes(1);
    await userEvent.click(c.getByRole("button", { name: "Réinitialiser" }));
    const dialog = await waitFor(() => body().getByRole("alertdialog"));
    await expect(within(dialog).getByText("Réinitialiser les préférences ?")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Réinitialiser" }));
    await waitFor(() => expect(h.reset).toHaveBeenCalledTimes(1));
  },
};

/** Liste dans une section : code, étiquettes, une icône puis « … », danger confirmé ; section vide (D-206). */
export const Liste: Story = {
  render: (args) => {
    const handlers = args as unknown as Record<string, (...a: never[]) => unknown>;
    const groups = useMemo(() => sampleGroups(handlers), [handlers]);
    return (
      <Box>
        <SettingsPage groups={groups} selectedId="env" />
      </Box>
    );
  },
  args: { copy: fn(), delete: fn(), newEnv: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    await expect(c.getByText("prod")).toBeInTheDocument();
    await expect(c.getByText("Keycloak")).toBeInTheDocument();
    await expect(c.getByText("Aucun environnement archivé.")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Nouvel environnement" }));
    await expect(h.newEnv).toHaveBeenCalledTimes(1);
    const prod = c.getByRole("group", { name: "Actions sur Production" });
    await userEvent.click(within(prod).getByRole("button", { name: "Copier l'adresse" }));
    await expect(h.copy).toHaveBeenCalledTimes(1);
    await userEvent.click(within(prod).getByRole("button", { name: "Plus d'actions" }));
    await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: "Supprimer" })));
    const dialog = await waitFor(() => body().getByRole("alertdialog"));
    await expect(within(dialog).getByText("Supprimer l'environnement « Production » ?")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }));
    await waitFor(() => expect(h.delete).toHaveBeenCalledTimes(1));
  },
};

/** Contenu libre d'une section : une `Table` (D-200, D-207). */
export const ContenuLibre: Story = {
  render: () => (
    <Box>
      <SettingsPage groups={sampleGroups()} selectedId="users" />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("grid", { name: "Utilisateurs" })).toBeInTheDocument();
  },
};

/** Rubrique en chargement : squelettes ; en erreur : message et « Réessayer » (D-209). */
export const ChargementEtErreur: Story = {
  render: (args) => {
    const handlers = args as unknown as Record<string, (...a: never[]) => unknown>;
    return (
      <div className="flex flex-col gap-4">
        <Box height={420}>
          <SettingsPage groups={sampleGroups({}, { loading: true })} selectedId="env" />
        </Box>
        <Box height={420}>
          <SettingsPage groups={sampleGroups(handlers, { error: true })} selectedId="env" />
        </Box>
      </div>
    );
  },
  args: { retry: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    await expect(c.getByRole("status", { name: "Chargement des réglages" })).toHaveAttribute("aria-busy", "true");
    await expect(c.getByRole("alert")).toHaveTextContent("Impossible de charger ces réglages");
    await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
    await expect(h.retry).toHaveBeenCalledTimes(1);
  },
};

/** Sous 640 px de large : la liste, puis la rubrique avec « Retour » (D-015, D-208). */
export const PetiteLargeur: Story = {
  render: () => (
    <Box width={375} height={700}>
      <SettingsPage groups={sampleGroups()} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.queryByRole("heading", { level: 2 })).toBeNull());
    await userEvent.click(c.getByRole("button", { name: "Environnements" }));
    await expect(c.queryByRole("navigation")).toBeNull();
    await expect(c.getByRole("heading", { level: 2, name: /Environnements/ })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Retour aux rubriques" }));
    await expect(c.getByRole("navigation", { name: "Rubriques des réglages" })).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Général" }));
  },
};

/** Dans une modale, un réglage changé ne bloque pas le clic hors (D-208, D-122). */
export const ClicHorsModale: Story = {
  render: (args) => (
    <Modal isOpen onOpenChange={args.onSelectionChange as unknown as (o: boolean) => void} title="Réglages" size="xl">
      <SettingsPage groups={sampleGroups()} selectedId="general" />
    </Modal>
  ),
  args: { onSelectionChange: fn() },
  play: async ({ args }) => {
    const dialog = await waitFor(() => body().getByRole("dialog", { name: "Réglages" }));
    await userEvent.click(within(dialog).getByRole("switch", { name: "Sons" }));
    const overlay = dialog.parentElement!.parentElement!;
    await userEvent.pointer({ keys: "[MouseLeft]", target: overlay, coords: { clientX: 4, clientY: 4 } });
    await waitFor(() => expect(args.onSelectionChange).toHaveBeenCalledWith(false));
  },
};


/* ---------- 1.34.0 : choix visibles, pastilles, section en chargement (D-451 à D-454) ---------- */

const Bot = () => icon("M4 8h16v11H4zM12 4v4M9 13h.01M15 13h.01");
const Settings = () => icon("M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4");

/** Une rubrique « Assistant » : un modèle et un effort, une autonomie, des services qui se vérifient. */
function assistantGroups(h: Partial<Record<string, (...a: never[]) => unknown>> = {}, over: { checking?: boolean; statusColumn?: boolean } = {}): SettingsGroup[] {
  const call = (k: string) => (h[k] ?? (() => undefined)) as (...a: unknown[]) => unknown;
  const models = [
    { title: "Fournisseur A", options: [{ id: "a-fast", label: "Modèle rapide" }, { id: "a-adv", label: "Modèle avancé" }] },
    { title: "Fournisseur B", options: [{ id: "b-std", label: "Modèle standard", disabledReason: "Connectez Fournisseur B pour l'utiliser." }] },
  ];
  const efforts = [{ id: "default", label: "Effort par défaut" }, { id: "low", label: "Faible" }, { id: "mid", label: "Moyen" }, { id: "high", label: "Élevé" }];
  return [
    {
      id: "main",
      categories: [
        {
          id: "assistant",
          label: "Assistant",
          icon: <Bot />,
          sections: [
            {
              id: "services",
              title: "Services",
              hint: "Les fournisseurs branchés sur cet appareil.",
              isLoading: Boolean(over.checking),
              ...(over.statusColumn ? { statusColumn: true } : {}),
              settings: over.statusColumn
                ? [
                    { type: "item", id: "a", label: "Fournisseur A", code: "2.1.4", description: "3 modèles affichés.", tags: [{ label: "Connecté", tone: "success" }], actions: [{ id: "shown", label: "Modèles affichés…", icon: <Settings />, onPress: call("shown") }, { id: "logout", label: "Se déconnecter", onPress: call("logout") }] },
                    { type: "item", id: "b", label: "Fournisseur B", code: "0.9.0", description: "Connectez-vous pour l'utiliser.", tags: [{ label: "Non connecté", tone: "pending" }], actions: [{ id: "login", label: "Se connecter", onPress: call("login") }] },
                    { type: "item", id: "c", label: "Fournisseur C", description: "Pas trouvé sur cet appareil.", tags: [{ label: "Non installé", tone: "neutral" }], actions: [{ id: "install", label: "Comment l'installer", onPress: call("install") }] },
                    { type: "info", id: "check", label: "Dernière vérification", value: "il y a 2 minutes" },
                  ]
                : [
                    { type: "item", id: "a", label: "Fournisseur A", code: "2.1.4", tags: [{ label: "Connecté", tone: "success" }] },
                    { type: "item", id: "b", label: "Fournisseur B", code: "0.9.0", description: "Connectez-vous pour l'utiliser.", tags: [{ label: "Non connecté", tone: "pending" }] },
                  ],
            },
            {
              id: "defaults",
              title: "Par défaut",
              hint: "Pour toute nouvelle conversation ; chacune peut les changer.",
              settings: [
                {
                  type: "selects",
                  id: "conv",
                  label: "Conversations",
                  description: "Le modèle qui répond à l'ouverture.",
                  selects: [
                    { id: "model", label: "Modèle", value: "a-adv", options: models, onChange: call("model"), footerAction: { label: "Choisir les modèles affichés…", onPress: call("shown") } },
                    { id: "effort", label: "Effort", value: "high", options: efforts, onChange: call("effort") },
                  ],
                },
                {
                  type: "selects",
                  id: "summary",
                  label: "Résumés",
                  description: "Le modèle qui résume une conversation.",
                  selects: [
                    { id: "model", label: "Modèle", value: "same", options: [{ options: [{ id: "same", label: "Comme les conversations" }] }, ...models], onChange: call("summaryModel") },
                    { id: "effort", label: "Effort", value: null, options: [], onChange: call("summaryEffort") },
                  ],
                },
              ],
            },
            {
              id: "autonomy",
              title: "Autonomie",
              hint: "Ce que l'assistant fait sans vous demander.",
              settings: [
                {
                  type: "choice",
                  id: "autonomy",
                  label: "Autonomie par défaut",
                  description: "Chaque conversation peut la changer.",
                  value: "ask",
                  onChange: call("autonomy"),
                  options: [
                    { id: "ask", label: "Libre dans ses dossiers, accord ailleurs", description: "Il écrit seul dans ses dossiers et demande pour une commande, le réseau ou un autre dossier." },
                    { id: "auto", label: "Autonomie totale", description: "Il ne demande jamais : commandes, écritures et réseau, partout où son outil le permet." },
                    { id: "strict", label: "Accord à chaque action", description: "Il demande avant chaque écriture et chaque commande, même dans ses dossiers." },
                  ],
                },
              ],
            },
            {
              id: "editor",
              title: "Éditeur de texte",
              settings: [{ type: "text", id: "cmd", label: "Commande de lancement", description: "Placez {dossier} là où le chemin doit aller.", value: 'code "{dossier}"', width: "lg", onChange: call("cmd") }],
            },
          ],
        },
      ],
    },
  ];
}

/** Ligne `choice` : 2 à 5 choix visibles, chacun avec sa phrase, appliqués tout de suite (D-451). */
export const ChoixVisibles: Story = {
  render: (args) => {
    const handlers = args as unknown as Record<string, (...a: never[]) => unknown>;
    const groups = useMemo(() => assistantGroups(handlers), [handlers]);
    return (
      <Box height={760}>
        <SettingsPage groups={groups} selectedId="assistant" />
      </Box>
    );
  },
  args: { autonomy: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    const group = c.getByRole("radiogroup", { name: "Autonomie par défaut" });
    await expect(within(group).getByRole("radio", { name: /Libre dans ses dossiers/ })).toBeChecked();
    await userEvent.click(within(group).getByText("Accord à chaque action"));
    await expect(h.autonomy).toHaveBeenLastCalledWith("strict");
    await expect(within(group).getByRole("radio", { name: /Accord à chaque action/ })).toBeChecked();
    // Les flèches changent le choix et l'appliquent.
    await userEvent.keyboard("{ArrowUp}");
    await expect(h.autonomy).toHaveBeenLastCalledWith("auto");
    await expect(within(group).getByRole("radio", { name: /Autonomie totale/ })).toHaveAccessibleDescription(/Il ne demande jamais/);
  },
};

/** Ligne `selects` : une ou deux pastilles à cadre, chacune ouvre un menu à choix coché (D-452). */
export const ListesEnPastilles: Story = {
  render: (args) => {
    const handlers = args as unknown as Record<string, (...a: never[]) => unknown>;
    const groups = useMemo(() => assistantGroups(handlers), [handlers]);
    return (
      <Box height={760}>
        <SettingsPage groups={groups} selectedId="assistant" />
      </Box>
    );
  },
  args: { model: fn(), effort: fn(), shown: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    const conv = c.getByRole("group", { name: "Conversations" });
    await userEvent.click(within(conv).getByRole("button", { name: "Modèle avancé : Modèle" }));
    const menu = await waitFor(() => body().getByRole("menu"));
    await expect(within(menu).getByRole("menuitemradio", { name: "Modèle avancé" })).toHaveAttribute("aria-checked", "true");
    // Un modèle inactif reste atteignable, ne se choisit pas et garde le menu ouvert (D-340).
    await userEvent.click(within(menu).getByRole("menuitemradio", { name: /Modèle standard/ }));
    await expect(h.model).not.toHaveBeenCalled();
    await expect(body().getByRole("menu")).toBeInTheDocument();
    await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Modèle rapide" }));
    await expect(h.model).toHaveBeenCalledWith("a-fast");
    await expect(within(conv).getByRole("button", { name: "Modèle rapide : Modèle" })).toBeInTheDocument();

    await userEvent.click(within(conv).getByRole("button", { name: "Élevé : Effort" }));
    await userEvent.click(await waitFor(() => body().getByRole("menuitemradio", { name: "Moyen" })));
    await expect(h.effort).toHaveBeenCalledWith("mid");

    await userEvent.click(within(conv).getByRole("button", { name: "Modèle rapide : Modèle" }));
    await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: "Choisir les modèles affichés…" })));
    await expect(h.shown).toHaveBeenCalledTimes(1);

    // Une partie sans option disparaît : « Résumés » n'a que sa pastille de modèle.
    const summary = c.getByRole("group", { name: "Résumés" });
    await expect(within(summary).getAllByRole("button")).toHaveLength(1);
    await expect(within(summary).getByRole("button", { name: "Comme les conversations : Modèle" })).toBeInTheDocument();
  },
};

/**
 * Ligne `selects` à longue liste, basse dans la page (correctif 1.34.1) : le menu s'ouvre sous la pastille, sans se
 * retourner, défile dans la place disponible, et son action de pied reste visible en bas.
 */
export const ListeLongueEnPastilles: Story = {
  render: (args) => {
    const h = args as unknown as Record<string, (...a: never[]) => unknown>;
    const providers = ["Fournisseur A", "Fournisseur B", "Fournisseur C"];
    const groups: SettingsGroup[] = [
      {
        id: "g",
        categories: [
          {
            id: "assistant",
            label: "Assistant",
            icon: <span />,
            sections: [
              {
                id: "filler",
                title: "Avant",
                settings: Array.from({ length: 6 }, (_, i) => ({ type: "switch" as const, id: `s${i}`, label: `Réglage ${i + 1}`, value: false, onChange: () => {} })),
              },
              {
                id: "defaults",
                title: "Par défaut",
                settings: [
                  {
                    type: "selects",
                    id: "conv",
                    label: "Conversations",
                    selects: [
                      {
                        id: "model",
                        label: "Modèle",
                        value: "a-0",
                        options: providers.map((title, p) => ({
                          title,
                          options: Array.from({ length: 8 }, (_, i) => ({ id: `${"abc"[p]}-${i}`, label: `Modèle ${title.slice(-1)}${i + 1}` })),
                        })),
                        footerAction: { label: "Choisir les modèles affichés…", onPress: h.shown as () => void },
                        onChange: h.model as (id: string) => void,
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
    return (
      <Box height={560}>
        <SettingsPage groups={groups} selectedId="assistant" />
      </Box>
    );
  },
  args: { model: fn(), shown: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const pill = within(canvasElement).getByRole("button", { name: "Modèle A1 : Modèle" });
    await userEvent.click(pill);
    const menu = await waitFor(() => body().getByRole("menu"));
    const popover = menu.closest("[data-trigger]") ?? menu.parentElement ?? menu;
    // Sous la pastille, pas au-dessus.
    await expect(popover.getBoundingClientRect().top).toBeGreaterThanOrEqual(pill.getBoundingClientRect().bottom);
    // La liste défile ; l'action de pied reste dans la partie visible du menu.
    const footer = within(menu).getByRole("menuitem", { name: "Choisir les modèles affichés…" });
    await expect(popover.scrollHeight).toBeGreaterThan(popover.clientHeight);
    await expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(popover.getBoundingClientRect().bottom + 1);
    await userEvent.click(footer);
    await expect(h.shown).toHaveBeenCalledTimes(1);
  },
};

/** `isLoading` d'une section : son titre reste, ses lignes attendent ; le reste se règle déjà (D-453, D-426). */
export const SectionEnChargement: Story = {
  render: () => (
    <Box height={760}>
      <SettingsPage groups={assistantGroups({}, { checking: true })} selectedId="assistant" />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const services = c.getByRole("region", { name: "Services" });
    await expect(within(services).getByRole("heading", { name: "Services" })).toBeInTheDocument();
    await expect(within(services).getByRole("status", { name: "Chargement des réglages" })).toHaveAttribute("aria-busy", "true");
    await expect(within(services).queryByText("Fournisseur A")).not.toBeInTheDocument();
    // Sa phrase reste : la page ne bouge pas à l'arrivée des lignes.
    await expect(within(services).getByRole("button", { name: "Les fournisseurs branchés sur cet appareil." })).toBeInTheDocument();
    await expect(c.getByRole("radiogroup", { name: "Autonomie par défaut" })).toBeInTheDocument();
  },
};

/**
 * `statusColumn` d'une section : l'étiquette d'état des lignes `item` passe à droite, avant les actions,
 * alignée d'une ligne à l'autre ; les autres lignes gardent leur forme. Sous 640 px, elle revient sous la description (D-456).
 */
export const EtatEnColonne: Story = {
  render: () => (
    <Box height={760}>
      <SettingsPage groups={assistantGroups({}, { statusColumn: true })} selectedId="assistant" />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const services = c.getByRole("region", { name: "Services" });
    const cells = [...services.querySelectorAll("[data-status-cell]")];
    await expect(cells.map((e) => e.textContent)).toEqual(["Connecté", "Non connecté", "Non installé"]);
    // Même bord gauche d'une ligne à l'autre, malgré des actions de largeurs différentes.
    const lefts = cells.map((e) => Math.round(e.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
    // L'état est entre le texte et les actions.
    const row = services.querySelector('[data-setting="c"]')!;
    const action = within(row as HTMLElement).getByRole("group", { name: "Actions sur Fournisseur C" });
    await expect(cells[2]!.getBoundingClientRect().right).toBeLessThanOrEqual(action.getBoundingClientRect().left);
    await expect(within(row as HTMLElement).getByText("Pas trouvé sur cet appareil.").getBoundingClientRect().right).toBeLessThanOrEqual(cells[2]!.getBoundingClientRect().left);
    // Une ligne d'un autre type garde sa forme.
    await expect(within(services).getByText("il y a 2 minutes")).toBeVisible();
  },
};

/** Sans `statusColumn`, l'étiquette reste sous la description (D-206) : le défaut ne change pas. */
export const EtatSousLaDescription: Story = {
  render: () => (
    <Box height={760}>
      <SettingsPage groups={assistantGroups()} selectedId="assistant" />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const services = within(canvasElement).getByRole("region", { name: "Services" });
    await expect(services.querySelectorAll("[data-status-cell]").length).toBe(0);
    const row = services.querySelector('[data-setting="b"]') as HTMLElement;
    const desc = within(row).getByText("Connectez-vous pour l'utiliser.");
    await expect(within(row).getByText("Non connecté").getBoundingClientRect().top).toBeGreaterThanOrEqual(desc.getBoundingClientRect().bottom - 1);
  },
};

/* ---------- 1.37.0 : raccourci clavier (D-463) ---------- */

function ShortcutBox({ onChange, onAppKey }: { onChange: (id: string, v: string | null) => void; onAppKey: () => void }) {
  const [keys, setKeys] = useState<Record<string, string | null>>({ palette: "Mod+K", create: "Mod+N", voice: "Mod+Shift+D", rename: null });
  const names: Record<string, string> = { palette: "Palette de commandes", create: "Nouvel élément", voice: "Dictée", rename: "Renommer" };
  const defaults: Record<string, string | null> = { palette: "Mod+K", create: "Mod+N", voice: "Mod+Shift+D", rename: "F2" };
  useEffect(() => {
    window.addEventListener("keydown", onAppKey);
    return () => window.removeEventListener("keydown", onAppKey);
  }, [onAppKey]);
  const groups: SettingsGroup[] = [
    {
      id: "main",
      categories: [
        {
          id: "keys",
          label: "Raccourcis",
          icon: <Key />,
          sections: [
            {
              id: "app",
              title: "Application",
              hint: "Cliquez sur un raccourci, puis appuyez sur les touches.",
              settings: Object.keys(keys).map((id) => ({
                type: "shortcut" as const,
                id,
                label: names[id] as string,
                value: keys[id] ?? null,
                defaultValue: defaults[id] ?? null,
                usedBy: (s: string) => names[Object.keys(keys).find((k) => k !== id && keys[k] === s) ?? ""],
                onChange: (v: string | null) => {
                  onChange(id, v);
                  setKeys((k) => ({ ...k, [id]: v }));
                },
              })),
            },
          ],
        },
      ],
    },
  ];
  return (
    <Box height={520}>
      <SettingsPage groups={groups} selectedId="keys" />
    </Box>
  );
}

const press = (init: KeyboardEventInit) =>
  (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));

/** Ligne `shortcut` : un clic, puis les touches ; conflit, retrait, retour au défaut (D-463). */
export const RaccourciClavier: Story = {
  render: (args) => (
    <SocleProvider platform="windows">
      <ShortcutBox {...(args as unknown as { onChange: () => void; onAppKey: () => void })} />
    </SocleProvider>
  ),
  args: { onChange: fn(), onAppKey: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    const button = (label: string) => c.getByRole("button", { name: new RegExp(`Changer le raccourci : ${label}`) });
    await expect(button("Dictée")).toHaveTextContent("Ctrl+Maj+D");
    await userEvent.click(button("Dictée"));
    await expect(button("Dictée")).toHaveTextContent("Appuyez sur les touches…");
    h.onAppKey?.mockClear();
    // Une lettre seule gênerait la frappe ; un raccourci pris est nommé.
    press({ key: "g", code: "KeyG" });
    await expect(await c.findByText(/Ajoutez Ctrl/)).toBeVisible();
    press({ key: "k", code: "KeyK", ctrlKey: true });
    await expect(await c.findByText("Déjà pris par « Palette de commandes ». Choisissez d'autres touches.")).toBeVisible();
    await expect(h.onChange).not.toHaveBeenCalled();
    press({ key: "G", code: "KeyG", ctrlKey: true, altKey: true });
    await expect(h.onChange).toHaveBeenLastCalledWith("voice", "Mod+Alt+G");
    await waitFor(() => expect(button("Dictée")).toHaveTextContent("Ctrl+Alt+G"));
    // Rien n'a atteint l'app pendant la saisie.
    await expect(h.onAppKey).not.toHaveBeenCalled();
    await userEvent.click(c.getByRole("button", { name: "Rétablir le raccourci par défaut de Dictée" }));
    await expect(h.onChange).toHaveBeenLastCalledWith("voice", "Mod+Shift+D");
    // Échap annule ; Retour arrière retire.
    h.onChange?.mockClear();
    await userEvent.click(button("Nouvel élément"));
    press({ key: "Escape", code: "Escape" });
    await waitFor(() => expect(button("Nouvel élément")).toHaveTextContent("Ctrl+N"));
    await expect(h.onChange).not.toHaveBeenCalled();
    await userEvent.click(button("Nouvel élément"));
    press({ key: "Backspace", code: "Backspace" });
    await expect(h.onChange).toHaveBeenLastCalledWith("create", null);
    await waitFor(() => expect(button("Nouvel élément")).toHaveTextContent("Aucun"));
    await userEvent.click(button("Renommer"));
    press({ key: "F2", code: "F2" });
    await expect(h.onChange).toHaveBeenLastCalledWith("rename", "F2");
  },
};

/* ---------- 4.2.0 : raccourci global (D-700) ---------- */

function GlobalShortcutBox({ onChange, onRecordingChange }: { onChange: (v: string | null) => void; onRecordingChange: (on: boolean) => void }) {
  const [value, setValue] = useState<string | null>("Mod+Shift+K");
  return (
    <Box height={320}>
      <SettingsPage
        selectedId="keys"
        groups={[
          {
            id: "main",
            categories: [
              {
                id: "keys",
                label: "Raccourcis",
                icon: <Key />,
                sections: [
                  {
                    id: "global",
                    title: "Partout sur l'ordinateur",
                    settings: [
                      {
                        type: "shortcut",
                        id: "assistant",
                        label: "Assistant",
                        value,
                        defaultValue: "Alt+Space",
                        isGlobal: true,
                        onRecordingChange,
                        onChange: (v) => {
                          onChange(v);
                          setValue(v);
                        },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ]}
      />
    </Box>
  );
}

/** Raccourci pris hors de l'app : Alt suffit ; l'app sait quand la saisie commence et finit (D-700). */
export const RaccourciGlobal: Story = {
  render: (args) => (
    <SocleProvider platform="macos">
      <GlobalShortcutBox {...(args as unknown as { onChange: () => void; onRecordingChange: () => void })} />
    </SocleProvider>
  ),
  args: { onChange: fn(), onRecordingChange: fn() } as never,
  play: async ({ canvasElement, args }) => {
    const h = args as unknown as Record<string, ReturnType<typeof fn>>;
    const c = within(canvasElement);
    const button = () => c.getByRole("button", { name: /Changer le raccourci : Assistant/ });
    await userEvent.click(button());
    await waitFor(() => expect(h.onRecordingChange?.mock.calls).toEqual([[true]]));
    // Maj seule gênerait la frappe.
    press({ key: "G", code: "KeyG", shiftKey: true });
    await expect(await c.findByText(/Ajoutez ⌘ ou ⌥/)).toBeVisible();
    await expect(h.onChange).not.toHaveBeenCalled();
    // ⌥ Espace : macOS donne une espace insécable.
    press({ key: "\u00a0", code: "Space", altKey: true });
    await expect(h.onChange).toHaveBeenLastCalledWith("Alt+Space");
    await waitFor(() => expect(h.onRecordingChange?.mock.calls).toEqual([[true], [false]]));
    await userEvent.click(button());
    press({ key: "Escape", code: "Escape" });
    await waitFor(() => expect(h.onRecordingChange).toHaveBeenLastCalledWith(false));
    await expect(h.onChange).toHaveBeenCalledTimes(1);
  },
};

/* ---------- 2.16.0 : sections avancées (D-643) ---------- */

/** Une rubrique dont une partie des sections est avancée : l'essentiel d'abord, le reste sous « Avancé ». */
function advancedGroups(): SettingsGroup[] {
  return [
    {
      id: "g",
      categories: [
        {
          id: "ia",
          label: "Intelligence artificielle",
          icon: <Server />,
          sections: [
            {
              id: "where",
              title: "Où tourne l'IA",
              settings: [
                {
                  type: "choice",
                  id: "where",
                  label: "Emplacement",
                  value: "local",
                  options: [
                    { id: "local", label: "Sur cet appareil", description: "Privé. Gratuit." },
                    { id: "online", label: "Service en ligne", description: "Plus rapide. Demande une clé." },
                  ],
                  onChange: () => {},
                },
              ],
            },
            {
              id: "features",
              title: "Par fonctionnalité",
              advanced: true,
              settings: [
                { type: "select", id: "ocr", label: "Lecture des images", value: "auto", options: [{ id: "auto", label: "Par défaut" }, { id: "fast", label: "Rapide" }], onChange: () => {} },
              ],
            },
            {
              id: "storage",
              title: "Stockage",
              advanced: true,
              settings: [{ type: "info", id: "used", label: "Espace utilisé", value: "2,1 Go" }],
            },
          ],
        },
        {
          id: "simple",
          label: "Sans avancé",
          icon: <Sliders />,
          sections: [{ id: "s", title: "Affichage", settings: [{ type: "switch", id: "x", label: "Mode compact", value: false, onChange: () => {} }] }],
        },
      ],
    },
  ];
}

/**
 * `advanced` d'une section (D-643) : les sections avancées d'une rubrique se rangent sous un repli « Avancé », en
 * bas, replié par défaut ; elles ne sont créées qu'à l'ouverture. Une rubrique sans section avancée n'a pas de repli.
 */
export const SectionsAvancees: Story = {
  render: () => (
    <Box height={700}>
      <SettingsPage groups={advancedGroups()} selectedId="ia" />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // L'essentiel est visible ; l'avancé n'est pas créé.
    await expect(c.getByRole("radiogroup", { name: "Emplacement" })).toBeInTheDocument();
    await expect(c.queryByRole("heading", { name: "Par fonctionnalité" })).not.toBeInTheDocument();
    const toggle = c.getByRole("button", { name: "Avancé" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // Le repli vient après les sections essentielles.
    const essential = c.getByRole("region", { name: "Où tourne l'IA" });
    await expect(essential.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Ouvert : les sections avancées, dans leur ordre.
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const titles = [...canvasElement.querySelectorAll("h3")].map((e) => e.textContent);
    await expect(titles).toEqual(["Où tourne l'IA", "Par fonctionnalité", "Stockage"]);
    await expect(c.getByText("2,1 Go")).toBeVisible();
    // Au clavier : Entrée replie.
    toggle.focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.queryByRole("heading", { name: "Stockage" })).not.toBeInTheDocument();
  },
};

/** Sans section avancée, aucun repli : le défaut ne change pas (D-643). */
export const SansSectionAvancee: Story = {
  render: () => (
    <Box height={400}>
      <SettingsPage groups={advancedGroups()} selectedId="simple" />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("switch", { name: "Mode compact" })).toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Avancé" })).not.toBeInTheDocument();
  },
};

/* ---------- 2.17.0 : rubrique pleine (D-644) ---------- */

const plugins = [
  { id: "jira", name: "Jira", version: "1.4.0", status: "Actif" },
  { id: "notes", name: "Réunions", version: "2.0.1", status: "Actif" },
  { id: "drive", name: "Drive", version: "0.9.0", status: "À configurer" },
];

/** Une rubrique à sections, puis une rubrique pleine qui montre une `ListPage`. */
function fullGroups(): SettingsGroup[] {
  return [
    {
      id: "g",
      categories: [
        {
          id: "general",
          label: "Général",
          icon: <Sliders />,
          sections: [{ id: "s", title: "Affichage", settings: [{ type: "switch", id: "x", label: "Mode compact", value: false, onChange: () => {} }] }],
        },
        {
          id: "modules",
          label: "Modules",
          icon: <Server />,
          keywords: ["extensions"],
          sections: [],
          content: (
            <ListPage
              title="Modules"
              rows={plugins}
              columns={[
                { id: "name", label: "Nom" },
                { id: "version", label: "Version" },
                { id: "status", label: "État" },
              ]}
              itemName={{ one: "module", other: "modules" }}
              empty={{ title: "Aucun module" }}
            />
          ),
        },
      ],
    },
  ];
}

/**
 * Une section du même nom que sa rubrique ne l'écrit pas une seconde fois ; son « ? » suit le titre de la rubrique,
 * et elle garde son nom pour les lecteurs d'écran (D-810).
 */
export const NomEcritUneFois: Story = {
  render: () => (
    <Box height={420}>
      <SettingsPage
        groups={[
          {
            id: "g",
            categories: [
              {
                id: "memory",
                label: "Mémoire",
                icon: <Server />,
                sections: [
                  {
                    id: "memory",
                    title: "Mémoire",
                    hint: "Ce que l'assistant retient d'une conversation à l'autre.",
                    settings: [{ type: "switch", id: "x", label: "Retenir les échanges", value: true, onChange: () => {} }],
                  },
                  { id: "sources", title: "Sources", settings: [{ type: "switch", id: "y", label: "Documents", value: true, onChange: () => {} }] },
                ],
              },
            ],
          },
        ]}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("heading", { name: "Mémoire" })).toHaveLength(1);
    await expect(c.getByRole("heading", { name: "Sources" })).toBeInTheDocument();
    const section = c.getAllByRole("region", { name: "Mémoire" }).at(-1)!;
    await expect(within(section).getByRole("switch", { name: "Retenir les échanges" })).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Ce que l'assistant retient d'une conversation à l'autre." })).toBeInTheDocument();
  },
};

/**
 * `content` d'une rubrique (D-644) : une liste qu'on cherche prend toute la zone, sous le même en-tête et sur le même
 * fond que les autres rubriques (D-824) ; la liste n'écrit pas de titre, ses actions vont au bout de sa barre d'outils.
 * La recherche des rubriques la trouve par son nom et ses mots-clés.
 */
export const RubriquePleine: Story = {
  render: () => (
    <Box height={560}>
      <SettingsPage groups={fullGroups()} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // Une rubrique à sections a son en-tête centré (D-675) ; la marge de la rubrique pleine est `--settings-pad` (D-671).
    const general = await c.findByRole("region", { name: "Général" });
    const pad = Number.parseFloat(getComputedStyle(canvasElement).getPropertyValue("--settings-pad"));
    await expect(pad).toBeGreaterThan(20);
    const inset = getComputedStyle(general).backgroundColor;
    const head = within(general).getByRole("heading", { name: "Général", level: 2 }).getBoundingClientRect();
    await userEvent.click(c.getByRole("button", { name: "Modules" }));
    // La liste, sa recherche et ses actions sont là.
    const region = await c.findByRole("region", { name: "Modules" });
    await waitFor(() => expect(within(region).getByText("Réunions")).toBeVisible());
    await expect(within(region).getByRole("search")).toBeInTheDocument();
    // Un seul titre : celui de la rubrique, à la même place que dans les autres (D-824).
    await expect([...region.querySelectorAll("h1, h2")].map((e) => e.textContent)).toEqual(["Modules"]);
    const title = within(region).getByRole("heading", { name: "Modules", level: 2 }).getBoundingClientRect();
    await expect(Math.round(title.top)).toBe(Math.round(head.top));
    await expect(Math.abs(title.left + title.width / 2 - (head.left + head.width / 2))).toBeLessThan(1);
    // Le même fond d'un bord à l'autre : aucune surface posée entre la rubrique et le tableau.
    await expect(getComputedStyle(region).backgroundColor).toBe(inset);
    const table = within(region).getByRole("grid").closest<HTMLElement>("[data-edge-content]")!;
    for (let el = table.parentElement!; el !== region; el = el.parentElement!) {
      await expect(getComputedStyle(el).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    }
    // La liste prend toute la hauteur de la zone, avec la marge de la rubrique (D-671) dans la colonne commune (D-702).
    await expect(region.getBoundingClientRect().height).toBeGreaterThan(400);
    const zone = region.querySelector(":scope > div")!.getBoundingClientRect();
    const box = table.getBoundingClientRect();
    await expect(Math.round(box.left - zone.left)).toBe(Math.round(pad));
    await expect(Math.round(zone.right - box.right)).toBe(Math.round(pad));
  },
};

/**
 * Changer de rubrique ne décale rien (D-702) : une rubrique courte, une longue qui défile et une rubrique pleine ont la
 * même colonne, au même centre ; la navigation garde sa position de défilement.
 */
export const MemeColonne: Story = {
  render: () => (
    <Box height={420}>
      <SettingsPage
        groups={[
          {
            id: "g",
            categories: [
              { id: "short", label: "Courte", icon: null, sections: [{ id: "s", settings: [{ type: "info", id: "i", label: "Version", value: "1" }] }] },
              {
                id: "long",
                label: "Longue",
                icon: null,
                sections: [{ id: "s", settings: Array.from({ length: 30 }, (_, i) => ({ type: "info" as const, id: `i${i}`, label: `Ligne ${i + 1}`, value: "1" })) }],
              },
              { id: "full", label: "Pleine", icon: null, sections: [], content: <p>Contenu plein</p> },
              ...Array.from({ length: 20 }, (_, i) => ({ id: `r${i}`, label: `Rubrique ${i + 1}`, icon: null, sections: [] })),
            ],
          },
        ]}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const nav = c.getByRole("navigation");
    const column = async (label: string) => {
      await userEvent.click(within(nav).getByRole("button", { name: label }));
      const box = (await c.findByRole("region", { name: label })).querySelector(":scope > div")!.getBoundingClientRect();
      return [Math.round(box.left), Math.round(box.right)];
    };
    const short = await column("Courte");
    await expect(await column("Longue")).toEqual(short);
    await expect(await column("Pleine")).toEqual(short);
    nav.scrollTop = 200;
    await expect(nav.scrollTop).toBeGreaterThan(0);
    const before = nav.scrollTop;
    await userEvent.click(within(nav).getByRole("button", { name: "Rubrique 12" }));
    await c.findByRole("region", { name: "Rubrique 12" });
    await expect(nav.scrollTop).toBe(before);
  },
};

const services = [
  { id: "a", name: "Annuaire", owner: "Équipe Socle", since: "12 mars" },
  { id: "b", name: "Messagerie", owner: "Équipe Outils", since: "3 juin" },
  { id: "c", name: "Stockage", owner: "Équipe Socle", since: "21 sept." },
];

function joinedGroups(joined: boolean): SettingsGroup[] {
  return [
    {
      id: "g",
      categories: [
        {
          id: "access",
          label: "Accès",
          icon: <Server />,
          sections: [
            {
              id: "grants",
              title: "Accès accordés",
              description: "Les services qui lisent vos données.",
              actions: [{ id: "add", label: "Ajouter", onPress: () => {} }],
              joined,
              content: (
                <>
                  <Alert tone="warning">La dernière lecture date d'hier.</Alert>
                  <Table
                    label="Accès accordés"
                    rows={services}
                    columns={[
                      { id: "name", label: "Service" },
                      { id: "owner", label: "Responsable", grow: true },
                      { id: "since", label: "Depuis", width: 120 },
                    ]}
                  />
                </>
              ),
            },
            {
              id: "other",
              title: "Dossiers",
              settings: [{ type: "switch", id: "share", label: "Partager les dossiers", value: true, onChange: () => {} }],
            },
          ],
        },
      ],
    },
  ];
}

/**
 * Un tableau dans une section garde la marge de la rubrique, aligné sur le titre (D-671). `joined` (déprécié) est sans
 * effet : rien ne touche les bords des Réglages.
 */
export const TableauDansUneSection: Story = {
  render: () => (
    <Box height={520}>
      <SettingsPage groups={joinedGroups(true)} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const region = await c.findByRole("region", { name: "Accès" });
    const zone = { left: region.getBoundingClientRect().left, right: region.getBoundingClientRect().left + region.clientWidth };
    const table = c.getByRole("grid").closest<HTMLElement>("[data-edge-content]")!.getBoundingClientRect();
    const title = c.getByRole("heading", { name: "Accès accordés", level: 3 }).getBoundingClientRect();
    // Le tableau s'aligne sur le bord des groupes ; le titre de section est en retrait de `--island-px` (D-673, D-674).
    const inset = Number.parseFloat(getComputedStyle(canvasElement).getPropertyValue("--island-px"));
    await expect(Math.round(title.left - table.left)).toBe(Math.round(inset));
    await expect(table.left - zone.left).toBeGreaterThan(20);
    await expect(zone.right - table.right).toBeGreaterThan(20);
  },
};

/** En étroit (D-208), même chose avec la marge de 16 px. */
export const TableauDansUneSectionEtroite: Story = {
  render: () => (
    <Box height={520} width={480}>
      <SettingsPage groups={joinedGroups(true)} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole("button", { name: /Accès/ }));
    const region = await c.findByRole("region", { name: "Accès" });
    const zone = region.getBoundingClientRect();
    const table = c.getByRole("grid").closest<HTMLElement>("[data-edge-content]")!.getBoundingClientRect();
    await expect(Math.round(table.left - zone.left)).toBe(16);
  },
};

/* ---------- Îlots (D-673 à D-678) ---------- */

const Folder = () => icon("M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z");
const Archive = () => icon("M2 3h20v5H2zM4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4");
const ListChecks = () => icon("M3 17l2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8");
const Pencil = () => icon("M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z");

/** Rubriques en îlots : en-tête à tuile teintée, groupes arrondis, éléments à tuile, parcours d'étapes. */
function islandGroups(h: { onStep?: (id: string) => void; onOpen?: (id: string) => void } = {}): SettingsGroup[] {
  const step = (id: string) => () => h.onStep?.(id);
  return [
    {
      id: "start",
      categories: [
        {
          id: "start",
          label: "Bien démarrer",
          icon: <ListChecks />,
          hue: "orange",
          intro: "Quelques étapes pour que l'outil travaille pour vous. Chacune se reprend plus tard.",
          progress: { done: 2, total: 4 },
          sections: [
            {
              id: "steps",
              settings: [
                { type: "step", id: "account", label: "Créer votre compte", state: "done", action: { id: "account", label: "Revoir le compte", onPress: step("account") } },
                { type: "step", id: "team", label: "Inviter votre équipe", state: "done", action: { id: "team", label: "Revoir l'équipe", onPress: step("team") } },
                { type: "step", id: "source", label: "Brancher une source de données", description: "Une source alimente vos tableaux de bord. Vous en avez trois à choisir.", state: "current", action: { id: "source", label: "Choisir une source", onPress: step("source") } },
                { type: "step", id: "alerts", label: "Régler les alertes", description: "Recevez un message quand un seuil est dépassé.", state: "todo", action: { id: "alerts", label: "Régler", onPress: step("alerts") } },
              ],
            },
            {
              id: "optional",
              title: "Facultatif",
              settings: [{ type: "step", id: "theme", label: "Choisir un thème", description: "Clair, sombre ou selon le système.", state: "optional", action: { id: "theme", label: "Choisir", onPress: step("theme") } }],
            },
          ],
        },
      ],
    },
    {
      id: "work",
      title: "Cet espace",
      categories: [
        {
          id: "projects",
          label: "Projets",
          icon: <Folder />,
          hue: "blue",
          intro: "Chaque projet garde ses tableaux, ses sources et son historique.",
          status: { label: "« Ventes » est ouvert", tone: "success" },
          sections: [
            {
              id: "list",
              title: "Vos projets",
              actions: [{ id: "new", label: "Nouveau projet…", primary: true, onPress: () => h.onOpen?.("new") }],
              settings: [
                { type: "item", id: "sales", label: "Ventes", description: "4 tableaux", icon: <Folder />, hue: "green", tags: [{ label: "Ouvert", tone: "success" }], actions: [{ id: "rename", label: "Renommer", icon: <Pencil />, onPress: () => h.onOpen?.("rename") }] },
                { type: "item", id: "stock", label: "Stocks", description: "Ouvert le 3 décembre", icon: <Folder />, hue: "steel", actions: [{ id: "open", label: "Ouvrir", primary: true, onPress: () => h.onOpen?.("stock") }, { id: "rename", label: "Renommer", icon: <Pencil />, onPress: () => h.onOpen?.("rename") }] },
              ],
            },
            {
              id: "display",
              title: "Affichage",
              description: "S'applique à tous les projets.",
              settings: [
                { type: "switch", id: "compact", label: "Mode compact", description: "Plus de lignes à l'écran.", value: false, onChange: () => undefined },
                { type: "select", id: "start", label: "Page d'accueil", value: "last", options: [{ id: "last", label: "Dernier projet" }, { id: "list", label: "Liste des projets" }], width: "sm", onChange: () => undefined },
              ],
            },
          ],
        },
        {
          id: "backups",
          label: "Sauvegardes",
          icon: <Archive />,
          count: 2,
          hue: "teal",
          intro: "Une copie chaque jour, et avant chaque changement important.",
          status: { label: "Sauvegardé ce matin, sur cet appareil seulement", tone: "warning" },
          sections: [{ id: "keep", title: "Réglage", settings: [{ type: "action", id: "copy", label: "Copie dans un autre dossier", description: "Un disque externe vous protège d'une panne.", action: { id: "choose", label: "Choisir un dossier…", onPress: () => h.onOpen?.("choose") } }] }],
        },
      ],
    },
  ];
}

const tinted = (children: ReactNode) => (
  <SocleProvider color="tinted" storageKey="ilots-demo" density="desktop">
    {children}
  </SocleProvider>
);

/** Îlots : colonne centrée, en-tête à tuile teintée et état, groupes arrondis, contrôle dans le groupe (D-673 à D-676). */
export const Ilots: Story = {
  render: (args) => tinted(
    <Box height={720}>
      <SettingsPage groups={islandGroups({ onOpen: args.onSelectionChange as (id: string) => void })} selectedId="projects" />
    </Box>,
  ),
  args: { onSelectionChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const region = c.getByRole("region", { name: "Projets" });
    await expect(within(region).getByRole("heading", { level: 2, name: "Projets" })).toBeInTheDocument();
    await expect(within(region).getByText("Chaque projet garde ses tableaux, ses sources et son historique.")).toBeInTheDocument();
    await expect(within(region).getByRole("status")).toHaveTextContent("« Ventes » est ouvert");
    // Colonne bornée, centrée (D-673).
    const column = region.firstElementChild as HTMLElement;
    const max = Number.parseFloat(getComputedStyle(column).maxWidth);
    await expect(column.getBoundingClientRect().width).toBeLessThanOrEqual(max);
    await expect(max).toBeLessThanOrEqual(800);
    // Tuile teintée de l'en-tête, et d'un élément (D-676).
    const tiles = region.querySelectorAll(".socle-tile[data-hue]");
    await expect(tiles.length).toBe(3);
    await expect(getComputedStyle(tiles[0] as Element).color).toBe("rgb(255, 255, 255)");
    // Groupe arrondi : lignes dans le groupe, trait entre elles (D-674).
    const groups = region.querySelectorAll(".socle-island");
    await expect(groups.length).toBe(2);
    await expect(groups[0]?.querySelectorAll("[data-setting]").length).toBe(2);
    // Le contrôle reste dans le groupe, proche du libellé.
    const toggle = within(region).getByRole("switch", { name: "Mode compact" });
    const group = groups[1] as HTMLElement;
    await expect(toggle.getBoundingClientRect().right).toBeLessThanOrEqual(group.getBoundingClientRect().right);
    // L'action principale d'un élément est un bouton à texte visible, avant ses icônes (D-679).
    const open = within(region).getByRole("button", { name: "Ouvrir" });
    await expect(open).toHaveTextContent("Ouvrir");
    await userEvent.click(open);
    await waitFor(() => expect(args.onSelectionChange).toHaveBeenCalledWith("stock"));
    // Le compteur de la rubrique est dans le menu, à droite du libellé (D-680).
    const entry = canvasElement.querySelector('[data-category="backups"]') as HTMLElement;
    await expect(entry).toHaveTextContent(/^Sauvegardes\s*2$/);
  },
};

/** Parcours « Bien démarrer » : progression, étapes faites, en cours, à faire, facultative (D-677). */
export const BienDemarrer: Story = {
  render: (args) => tinted(
    <Box height={760}>
      <SettingsPage groups={islandGroups({ onStep: args.onSelectionChange as (id: string) => void })} selectedId="start" />
    </Box>,
  ),
  args: { onSelectionChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const region = c.getByRole("region", { name: "Bien démarrer" });
    const progress = within(region).getByRole("progressbar", { name: "2 étapes sur 4 faites" });
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    // Étape en cours : bouton principal sous le texte ; l'état se lit avant le libellé.
    await expect(within(region).getByText("À faire maintenant :", { exact: false })).toBeInTheDocument();
    await userEvent.click(within(region).getByRole("button", { name: "Choisir une source" }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith("source");
    // Étape faite : un chevron qui y mène.
    await userEvent.click(within(region).getByRole("button", { name: "Revoir l'équipe" }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith("team");
    // Étape à faire et facultative : bouton secondaire à droite.
    await expect(within(region).getByRole("button", { name: "Régler" })).toBeInTheDocument();
    await expect(region.querySelector('[data-step="optional"]')).not.toBeNull();
    await expect(within(region).getByRole("heading", { level: 3, name: "Facultatif" })).toBeInTheDocument();
  },
};

/** Îlots en petite largeur : retour aux rubriques au-dessus de l'en-tête, contrôles sous le texte (D-208). */
export const IlotsEtroits: Story = {
  render: () => tinted(
    <Box width={420} height={720}>
      <SettingsPage groups={islandGroups()} />
    </Box>,
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole("button", { name: /^Sauvegardes/ }));
    // L'en-tête garde le libellé seul, sans le compteur du menu (D-680).
    await expect(c.getByRole("heading", { level: 2 })).toHaveTextContent(/^Sauvegardes$/);
    await expect(c.getByRole("button", { name: "Retour aux rubriques" })).toBeInTheDocument();
  },
};

/** Rubrique large (D-681) : la colonne s'élargit pour un tableau de plusieurs colonnes ; champ texte à sa largeur (D-682). */
export const RubriqueLarge: Story = {
  render: () => {
    const groups: SettingsGroup[] = [
      {
        id: "principal",
        categories: [
          {
            id: "outils",
            label: "Outils connectés",
            icon: <Server />,
            intro: "Une connexion par outil, partagée par tous vos produits.",
            wide: true,
            sections: [
              {
                id: "liste",
                actions: [{ id: "ajouter", label: "Ajouter un outil", primary: true, onPress: () => undefined }],
                content: (
                  <Table
                    label="Connexions"
                    columns={[
                      { id: "name", label: "Outil", width: 180 },
                      { id: "url", label: "Adresse", grow: true, width: 180 },
                      { id: "products", label: "Produits", align: "end", width: 90 },
                      { id: "environments", label: "Environnements", align: "end", width: 130 },
                      { id: "state", label: "État", width: 120 },
                    ]}
                    rows={[
                      { id: "gitlab", name: "GitLab", url: "gitlab.exemple.fr", products: "3", environments: "—", state: "Connectée" },
                      { id: "bao", name: "OpenBao prod", url: "bao-prod.exemple.fr", products: "—", environments: "1", state: "Connectée" },
                    ]}
                  />
                ),
              },
            ],
          },
          {
            id: "editeur",
            label: "Préférences",
            icon: <Sliders />,
            sections: [
              {
                id: "editeur",
                title: "Éditeur de texte",
                settings: [
                  {
                    type: "text",
                    id: "commande",
                    label: "Commande de lancement",
                    value: "",
                    placeholder: 'code --reuse-window "{{directory}}"',
                    width: "lg",
                    onChange: () => undefined,
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
    const [selected, setSelected] = useState("outils");
    return (
      <Box width={1100}>
        <SettingsPage groups={groups} selectedId={selected} onSelectionChange={setSelected} />
      </Box>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole("grid", { name: "Connexions" });
    // Plus large que la colonne des îlots (620 px, marges comprises) : le tableau tient sans défiler.
    await waitFor(() => expect(grid.getBoundingClientRect().width).toBeGreaterThan(700));
    await userEvent.click(canvas.getByRole("button", { name: "Préférences" }));
    const field = await waitFor(() => canvas.getByRole("textbox", { name: "Commande de lancement" }));
    // Largeur `lg` (360 px), pas celle du texte d'exemple.
    await waitFor(() => expect(field.getBoundingClientRect().width).toBeGreaterThan(300));
  },
};
