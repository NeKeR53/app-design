/*
 * Assemblage du choix du modèle sous la saisie (D-450, remplace D-380) :
 * deux `ChatOptionButton`, chacun déclencheur d'un `DropdownMenu` à choix coché.
 * Démonstration seulement : le choix du modèle reste construit par l'app.
 * Validation : docs/validation/components/ChatModelChoice-v1.html.
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { Key } from "react-aria-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ChatComposer } from "./ChatComposer";
import { ChatOptionButton, ChatOptions } from "./ChatOptions";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { UsageRing } from "../UsageRing/UsageRing";

const meta: Meta = {
  title: "Simulations/Choix du modèle (D-450)",
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

interface Model {
  id: string;
  name: string;
  efforts: string[];
}
interface Provider {
  id: string;
  label: string;
  models: Model[];
}
interface Choice {
  provider: string;
  model: string | null;
  effort: string;
}

const PROVIDERS: Provider[] = [
  {
    id: "alpha",
    label: "Fournisseur A",
    models: [
      { id: "grand", name: "Modèle grand", efforts: ["low", "medium", "high", "xhigh"] },
      { id: "moyen", name: "Modèle moyen", efforts: ["low", "medium", "high"] },
      { id: "petit", name: "Modèle petit", efforts: [] },
    ],
  },
  {
    id: "beta",
    label: "Fournisseur B",
    models: [
      { id: "b1", name: "Modèle B1", efforts: ["low", "medium", "high"] },
      { id: "b2", name: "Modèle B2", efforts: [] },
    ],
  },
  { id: "gamma", label: "Fournisseur C", models: [{ id: "local", name: "Modèle local", efforts: [] }] },
];
const EFFORT: Record<string, string> = { "": "Par défaut", low: "Faible", medium: "Moyen", high: "Élevé", xhigh: "Très élevé" };
/** Clé d'un élément de modèle : fournisseur et modèle (vide : modèle par défaut du fournisseur). */
const keyOf = (provider: string, model: string | null) => `${provider}:${model ?? ""}`;

function find(choice: Choice) {
  const provider = PROVIDERS.find((p) => p.id === choice.provider)!;
  const model = provider.models.find((m) => m.id === choice.model);
  return { provider, model, efforts: model?.efforts ?? [] };
}

function ModelChoice({
  initial,
  providerLocked = false,
  modelsError,
  harness = false,
}: {
  initial: Choice;
  providerLocked?: boolean;
  modelsError?: string;
  /** Nouvelle conversation : le harnais a sa pastille, avant le modèle (D-557). */
  harness?: boolean;
}) {
  const [choice, setChoice] = useState(initial);
  const [shown, setShown] = useState(0);
  const { provider, model, efforts } = find(choice);
  const modelName = model?.name ?? provider.label;
  const effortText = choice.effort ? EFFORT[choice.effort]! : "Effort par défaut";
  const pick = (keys: Set<Key>) => {
    const [next] = [...keys];
    if (next === undefined) return;
    const [p, m] = String(next).split(":");
    const target = PROVIDERS.find((x) => x.id === p)!.models.find((x) => x.id === m);
    // Changer de modèle garde l'effort s'il existe pour le nouveau modèle, sinon « Par défaut » (D-450).
    setChoice((c) => ({ provider: p!, model: m || null, effort: target?.efforts.includes(c.effort) ? c.effort : "" }));
  };
  const section = (p: Provider) => (
    <DropdownMenu.Section key={p.id} title={p.label} selectionMode="single" selectedKeys={[keyOf(choice.provider, choice.model)]} onSelectionChange={pick}>
      {modelsError && p.id === choice.provider
        ? [
            ...(model ? [<DropdownMenu.Item key="current" id={keyOf(p.id, model.id)} label={model.name} />] : []),
            <DropdownMenu.Item key="error" id="error" label="Autres modèles indisponibles" disabledReason={modelsError} />,
          ]
        : [
            <DropdownMenu.Item key="default" id={keyOf(p.id, null)} label="Par défaut" />,
            ...p.models.map((m) => <DropdownMenu.Item key={m.id} id={keyOf(p.id, m.id)} label={m.name} />),
          ]}
    </DropdownMenu.Section>
  );
  // Changer de harnais prend son modèle par défaut ; l'effort revient à « Par défaut » (D-557).
  const pickHarness = (keys: Set<Key>) => {
    const [next] = [...keys];
    if (next !== undefined && next !== choice.provider) setChoice({ provider: String(next), model: null, effort: "" });
  };
  return (
    <>
      {harness && (
        <DropdownMenu
          label="Harnais"
          placement="top end"
          trigger={<ChatOptionButton label={provider.label} aria-label={`${provider.label} : harnais de l'agent`} />}
        >
          <DropdownMenu.Section title="Harnais" selectionMode="single" selectedKeys={[choice.provider]} onSelectionChange={pickHarness}>
            {PROVIDERS.map((p) => (
              <DropdownMenu.Item key={p.id} id={p.id} label={p.label} />
            ))}
          </DropdownMenu.Section>
        </DropdownMenu>
      )}
      <DropdownMenu
        label="Modèle de l'agent"
        placement="top end"
        trigger={<ChatOptionButton label={modelName} aria-label={`${modelName} : modèle de l'agent`} />}
      >
        {providerLocked || harness ? section(provider) : PROVIDERS.map(section)}
        {providerLocked && (
          <DropdownMenu.Section title="Autres fournisseurs">
            {PROVIDERS.filter((p) => p.id !== provider.id).map((p) => (
              <DropdownMenu.Item key={p.id} id={`other:${p.id}`} label={p.label} disabledReason="Nouvelle conversation pour changer de fournisseur." />
            ))}
          </DropdownMenu.Section>
        )}
        <DropdownMenu.Separator />
        <DropdownMenu.Item label="Choisir les modèles affichés…" onAction={() => setShown((n) => n + 1)} />
      </DropdownMenu>
      {efforts.length > 0 && (
        <DropdownMenu label="Effort" placement="top end" trigger={<ChatOptionButton label={effortText} aria-label={`${effortText} : effort`} />}>
          <DropdownMenu.Section
            title="Effort"
            selectionMode="single"
            selectedKeys={[choice.effort || "default"]}
            onSelectionChange={(keys) => {
              const [next] = [...keys];
              if (next !== undefined) setChoice((c) => ({ ...c, effort: next === "default" ? "" : String(next) }));
            }}
          >
            {["", ...efforts].map((e) => (
              <DropdownMenu.Item key={e || "default"} id={e || "default"} label={EFFORT[e]!} />
            ))}
          </DropdownMenu.Section>
        </DropdownMenu>
      )}
      {shown > 0 && <span className="sr-only">Réglages des modèles affichés ouverts</span>}
    </>
  );
}

function Frame(props: Parameters<typeof ModelChoice>[0]) {
  return (
    <div className="mx-auto flex max-w-[760px] flex-col" style={{ paddingTop: 400 }}>
      <ChatComposer label="Message" placeholder="Écrire à l'agent…" onSubmit={() => {}} />
      <ChatOptions label="Réglages de la conversation" start={<span>3 fichiers modifiés</span>}>
        <ChatOptionButton label="Accord pour les commandes" />
        <ModelChoice {...props} />
        <UsageRing value={32} label="Contexte" />
      </ChatOptions>
    </div>
  );
}

const body = () => within(document.body);

/** Conversation commencée : fournisseur fixé, les autres en une ligne inactive chacun. */
export const Conversation: Story = {
  render: () => <Frame initial={{ provider: "alpha", model: "grand", effort: "high" }} providerLocked />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const modelButton = c.getByRole("button", { name: "Modèle grand : modèle de l'agent" });
    await expect(c.getByRole("button", { name: "Élevé : effort" })).toBeInTheDocument();
    await userEvent.click(modelButton);
    const menu = await body().findByRole("menu");
    // Un autre fournisseur : atteint, inactif, le menu reste ouvert.
    const other = within(menu).getByRole("menuitem", { name: "Fournisseur B" });
    await expect(other).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(other);
    await expect(body().getByRole("menu")).toBeInTheDocument();
    // Modèle moyen : l'effort « Élevé » existe, il reste.
    await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Modèle moyen" }));
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    await expect(c.getByRole("button", { name: "Élevé : effort" })).toBeInTheDocument();
    // Modèle petit : un seul niveau, la pastille d'effort disparaît.
    await userEvent.click(c.getByRole("button", { name: "Modèle moyen : modèle de l'agent" }));
    await userEvent.click(await body().findByRole("menuitemradio", { name: "Modèle petit" }));
    await waitFor(() => expect(c.queryByRole("button", { name: /: effort$/ })).toBeNull());
  },
};

/** Menu d'effort : « Par défaut » d'abord, puis les seuls niveaux du modèle ; au défaut, « Effort par défaut ». */
export const Effort: Story = {
  render: () => <Frame initial={{ provider: "alpha", model: "moyen", effort: "medium" }} providerLocked />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Moyen : effort" }));
    const menu = await body().findByRole("menu");
    const names = within(menu).getAllByRole("menuitemradio").map((x) => x.textContent?.trim());
    await expect(names).toEqual(["Par défaut", "Faible", "Moyen", "Élevé"]);
    await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Par défaut" }));
    await expect(await c.findByRole("button", { name: "Effort par défaut : effort" })).toBeInTheDocument();
  },
};

/** Conversation vide : tous les fournisseurs, une section chacun ; choisir un modèle d'un autre fournisseur change le fournisseur. */
export const NouvelleConversation: Story = {
  render: () => <Frame initial={{ provider: "alpha", model: "grand", effort: "high" }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Modèle grand : modèle de l'agent" }));
    await userEvent.click(await body().findByRole("menuitemradio", { name: "Modèle B1" }));
    await expect(await c.findByRole("button", { name: "Modèle B1 : modèle de l'agent" })).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Élevé : effort" })).toBeInTheDocument();
  },
};

/** Liste des modèles en erreur : le modèle choisi reste coché, une ligne inactive dit l'erreur. */
export const ListeEnErreur: Story = {
  render: () => (
    <Frame initial={{ provider: "alpha", model: "grand", effort: "high" }} providerLocked modelsError="Le fournisseur ne répond pas. Rouvrez le menu pour réessayer." />
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Modèle grand : modèle de l'agent" }));
    const menu = await body().findByRole("menu");
    await expect(within(menu).getByRole("menuitemradio", { name: "Modèle grand" })).toHaveAttribute("aria-checked", "true");
    await expect(within(menu).getByText("Le fournisseur ne répond pas. Rouvrez le menu pour réessayer.")).toBeInTheDocument();
  },
};

/**
 * Nouvel agent (D-557) : le harnais a sa pastille, avant le modèle ; le menu du modèle ne montre que les modèles de ce
 * harnais. Changer de harnais prend son modèle par défaut.
 */
export const NouvelAgentHarnais: Story = {
  render: () => <Frame initial={{ provider: "alpha", model: "grand", effort: "high" }} harness />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const buttons = c.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent);
    // La pastille du harnais vient avant celle du modèle.
    await expect(buttons.indexOf("Fournisseur A : harnais de l'agent")).toBeLessThan(buttons.indexOf("Modèle grand : modèle de l'agent"));
    await userEvent.click(c.getByRole("button", { name: "Modèle grand : modèle de l'agent" }));
    const menu = await body().findByRole("menu");
    await expect(within(menu).queryByRole("menuitemradio", { name: "Modèle B1" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    await userEvent.click(c.getByRole("button", { name: "Fournisseur A : harnais de l'agent" }));
    await userEvent.click(await body().findByRole("menuitemradio", { name: "Fournisseur B" }));
    await expect(await c.findByRole("button", { name: "Fournisseur B : modèle de l'agent" })).toBeInTheDocument();
    await expect(c.getByRole("button", { name: "Fournisseur B : harnais de l'agent" })).toBeInTheDocument();
  },
};
