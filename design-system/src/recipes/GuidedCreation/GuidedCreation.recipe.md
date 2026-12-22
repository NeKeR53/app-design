# Recette : Création par la conversation
Statut : validé (2026-12-22) — Version : depuis 8.0.0
Décision : D-814, validé par l'utilisateur le 2026-12-22 (maquette). Stories : « Recettes/Création par la conversation ». Captures : [clair](GuidedCreation-clair.png), [sombre](GuidedCreation-sombre.png).

![Création par la conversation, mode clair](GuidedCreation-clair.png)

## Quand la prendre
- On crée un assistant, une automatisation, un projet : l'utilisateur sait ce qu'il veut, pas quels champs remplir.
- L'app sait transformer une phrase en objet.
- Pas quand les champs sont connus et courts : `FormPage`. Pas pour poursuivre une conversation : `ChatPage` seule.

## Zones
Une zone de l'écran, une responsabilité (D-404, D-417) : chaque zone ci-dessous dit ce qu'elle porte dans cette page, avec quel composant, quand la prendre et pourquoi.

| Zone | Sa responsabilité ici | Composant | Quand, pourquoi |
|---|---|---|---|
| Barre du haut | « Nouvel assistant », puis le nom de l'objet créé | `AppShell` `pageTitle` | Le nom n'est écrit que là et dans la fiche. |
| Fil, avant la demande | La question et des réponses toutes prêtes | `ChatTranscript empty`, `StartPrompt` | Un clic suffit. Les réponses montrent aussi ce qu'on peut demander. |
| Saisie | Dire autre chose, avec ses mots | `ChatPage composer`, `ChatComposer` | Toujours là : les réponses n'enferment pas. |
| Fil, après la demande | La demande, puis ce que l'app a compris | `ChatMessage` | La création se relit et se corrige par un message. |
| Panneau de droite | La fiche de l'objet créé | `Drawer` déclaratif, `isArriving` | Il n'existe pas avant la création. La fiche arrive partie par partie, une fois. |
| Au-dessus de la saisie | Proposer la suite | `ChatPage question`, `ChoicePrompt` | Lancer reste un choix de l'utilisateur. |

## Actions
| Action | Où | Forme |
|---|---|---|
| Choisir une réponse | `StartPrompt` | Bouton |
| Écrire sa demande | Saisie | Entrée |
| Lancer ou attendre | Question | Deux options |
| Corriger l'objet | Sa fiche, ou un message | Selon le champ |

## États
| État | Rendu |
|---|---|
| Départ | Question et réponses au milieu, saisie en bas. |
| Création en cours | La demande est dans le fil ; la saisie attend (`isPending`). |
| Créé | Message, fiche à droite, question. |
| Demande pas comprise | L'assistant pose une question dans le fil ; rien n'est créé. |
| Échec | `Alert` au-dessus de la saisie ; la demande reste dans le fil. |

## Comportement
- Une réponse toute prête part comme un message : les deux chemins font la même chose.
- Rien ne se lance sans accord.
- La fiche n'arrive en mouvement qu'à la création (260 ms, 70 ms d'écart). Rouverte, elle est là d'un coup. Rien ne bouge si le système demande moins d'animations.

## Squelette
```tsx
<AppShell pageTitle={cree ? cree.nom : "Nouvel assistant"}
  detail={cree && <Drawer isArriving header={{ title: cree.nom, mark: true }} sections={sectionsDe(cree)} />}>
  <ChatPage composer={<ChatComposer placeholder="Ou dites-le avec vos mots" onSubmit={creer} isPending={enCours} />}
    question={cree && !lance && <ChoicePrompt question="Je le lance maintenant ?" allowOther={false} options={OPTIONS} onChoose={repondre} />}>
    <ChatTranscript empty={!demande && <StartPrompt title="Que doit-il faire ?" suggestions={REPONSES} onSelect={(r) => creer(r.label)} />}>
      {messages}
    </ChatTranscript>
  </ChatPage>
</AppShell>
```

## À éviter
- Un formulaire à côté de la question.
- Une phrase d'explication sous la question.
- Plus de six réponses, ou des réponses qui ne disent pas une action.
- Lancer l'objet sans le demander.

## Décisions
D-382, D-404, D-810, D-811, D-814.
