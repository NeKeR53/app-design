/*
 * Recette « Création par la conversation » (D-814). Doc : GuidedCreation.recipe.md.
 * On dit ce que l'assistant doit faire, d'un clic ou avec ses mots. L'app le crée, sa fiche arrive à droite, et la
 * conversation propose de le lancer.
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatMessage } from "../../components/ChatTranscript/ChatMessage";
import { ChatTranscript } from "../../components/ChatTranscript/ChatTranscript";
import { ChoicePrompt } from "../../components/ChoicePrompt/ChoicePrompt";
import { StartPrompt } from "../../components/StartPrompt/StartPrompt";
import { BookOpen, CircleCheck, FileImage, FileText } from "../../icons";
import { Drawer, type DetailSection } from "../../patterns/Drawer/Drawer";
import { ChatPage } from "../../templates/ChatPage/ChatPage";
import { RecipeShell, resetStoredState } from "../../../.storybook/recipe-shell";

const SUGGESTIONS = [
  { id: "factures", label: "Suivre mes factures", icon: <FileText /> },
  { id: "photos", label: "Trier mes photos", icon: <FileImage /> },
  { id: "courses", label: "Préparer les courses", icon: <CircleCheck /> },
  { id: "presse", label: "Lire la presse", icon: <BookOpen /> },
];

interface Assistant {
  name: string;
  mission: string;
  schedule: string;
  first: string;
}
/** Ce que l'app comprend de la demande : ici, une règle simple ; dans une vraie app, un agent. */
const understand = (text: string): Assistant =>
  /photo/i.test(text)
    ? { name: "Photos", mission: "Trie vos photos et range les doublons.", schedule: "Chaque jour à 21 h", first: "Ranger les photos du jour" }
    : /presse/i.test(text)
      ? { name: "Presse", mission: "Lit la presse et garde ce qui vous concerne.", schedule: "Chaque jour à 7 h", first: "Lire la presse" }
      : /course/i.test(text)
        ? { name: "Courses", mission: "Prépare la liste des courses et les repas.", schedule: "Chaque jour à 18 h 30", first: "Proposer le repas" }
        : { name: "Factures", mission: "Suit vos factures et vous dit ce qui reste à payer.", schedule: "Chaque jour à 8 h", first: "Relever les factures" };

function GuidedCreation() {
  const [request, setRequest] = useState<string | null>(null);
  const [created, setCreated] = useState<Assistant | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const create = (text: string) => {
    if (request) return;
    setRequest(text);
    timer.current = setTimeout(() => setCreated(understand(text)), 700);
  };
  const sections: DetailSection[] = created
    ? [
        { id: "mission", note: created.mission },
        { id: "passages", title: "Passages", fields: [{ label: created.first, value: created.schedule }] },
        { id: "acces", title: "Accès", fields: [{ label: "Dossiers", value: ["Documents"], type: "tags" }] },
      ]
    : [];
  return (
    <RecipeShell
      page="assistants"
      pageTitle={created ? created.name : "Nouvel assistant"}
      {...(created ? { detail: <Drawer header={{ title: created.name, mark: true, status: { label: answer ?? "Prêt", tone: "success" } }} sections={sections} isArriving /> } : {})}
    >
      <ChatPage
        {...(created && !answer
          ? {
              question: (
                <ChoicePrompt
                  question="Je le lance maintenant ?"
                  allowOther={false}
                  options={[
                    { id: "lancer", label: "Lancer" },
                    { id: "plus-tard", label: "Plus tard" },
                  ]}
                  onChoose={(a) => setAnswer("id" in a && a.id === "lancer" ? "En cours" : "Prêt, pas lancé")}
                />
              ),
            }
          : {})}
        composer={<ChatComposer label={request ? "Message" : "Ce que l'assistant doit faire"} placeholder={request ? "Votre message" : "Ou dites-le avec vos mots"} onSubmit={create} isPending={request !== null && !created} />}
      >
        <ChatTranscript
          label="Création d'un assistant"
          empty={request ? undefined : <StartPrompt title="Que doit-il faire ?" suggestions={SUGGESTIONS} onSelect={(s) => create(s.label)} />}
        >
          {request ? <ChatMessage role="user">{request}</ChatMessage> : null}
          {created ? (
            <ChatMessage role="assistant">
              {`${created.name} est prêt. ${created.schedule.replace("Chaque jour", "Il passe chaque jour")}. Sa fiche est à droite : touchez ce que vous voulez changer.`}
            </ChatMessage>
          ) : null}
        </ChatTranscript>
      </ChatPage>
    </RecipeShell>
  );
}

const meta: Meta<typeof GuidedCreation> = {
  title: "Recettes/Création par la conversation",
  component: GuidedCreation,
  parameters: { layout: "fullscreen" },
  beforeEach: resetStoredState,
};
export default meta;
type Story = StoryObj<typeof GuidedCreation>;

/** Référence (captures) : la question, quatre réponses, la saisie. */
export const Reference: Story = {};

/** Un clic suffit : la demande devient un message, l'assistant est créé, sa fiche arrive, la conversation propose de le lancer. */
export const EnUnClic: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Trier mes photos" }));
    await waitFor(() => expect(c.queryByText("Que doit-il faire ?")).toBeNull());
    await waitFor(() => expect(c.getByText(/^Photos est prêt/)).toBeVisible(), { timeout: 3000 });
    await expect(c.getByText("Trie vos photos et range les doublons.")).toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Lancer" }));
    await waitFor(() => expect(c.getByText("En cours")).toBeInTheDocument());
    // La question se replie avant de partir (D-816).
    await waitFor(() => expect(c.queryByText("Je le lance maintenant ?")).toBeNull());
  },
};

/** Avec ses mots : la saisie fait la même chose. */
export const AvecSesMots: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const box = c.getByRole("textbox", { name: "Ce que l'assistant doit faire" });
    await userEvent.click(box);
    await userEvent.keyboard("Garde la presse locale{Enter}");
    await waitFor(() => expect(c.getByText(/^Presse est prêt/)).toBeVisible(), { timeout: 3000 });
    await expect(c.getByText("Garde la presse locale")).toBeVisible();
  },
};
