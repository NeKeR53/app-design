# Recette : Atelier
Statut : validé (2026-12-08, demande d'Alexandre, choix délégués) — Version : depuis 1.85.0
Décision : D-597. Stories : « Recettes/Atelier ». Captures : [clair](Atelier-clair.png), [sombre](Atelier-sombre.png).

![Atelier, mode clair](Atelier-clair.png)

## Quand la prendre
- Un objet que l'utilisateur crée ou fait évoluer avec un assistant : une présentation en slides HTML, un rapport, un courriel, une page à publier ; l'objet en grand, l'assistant à côté, Publier ou Exporter en haut.
- Pas pour une conversation sans objet produit : `ChatPage` seule (ou la page agent d'une app).
- Pas pour des questions sur des documents existants : recette « Base de connaissances ».
- Pas pour une collection d'objets : recette « Liste et fiche » ; l'Atelier s'ouvre sur un objet (onglet fermable, D-021).

## Zones
Une zone de l'écran, une responsabilité (D-404, D-417). Ici, l'objet et son assistant sont **un seul usage** : créer l'objet. Ils partagent la page, l'objet domine.

| Zone | Sa responsabilité ici | Composant | Quand, pourquoi |
|---|---|---|---|
| Colonne principale (fluide, le reste de la largeur) | L'objet créé, en grand : ce que l'utilisateur regarde 80 % du temps | `ArtifactPreview` (`paging="sections"`, `aspect="16:9"` pour des slides) | Toujours. L'objet prend la place : c'est lui qu'on juge, page après page. |
| Colonne latérale (360 à 420 px) | L'assistant qui écrit et reprend l'objet | `ChatPage layout="container"` : `ChatTranscript`, `ChatComposer` | Toujours. On parle à l'assistant en regardant l'objet ; une colonne étroite suffit à une conversation (D-595). |
| Grille | Placer l'objet et l'assistant côte à côte, à pleine hauteur | `Page fill` puis `PageGrid columns="main-side"` | Toujours. Sous 840 px, l'assistant passe sous l'objet. |
| Barre du haut | Les actions sur l'objet : Publier (principale), Exporter, Nouvelle présentation | `ActionBar` zone `topbar` | Une action est toujours au même endroit, en haut (D-111) ; jamais un bouton dans la conversation ni sous l'aperçu. |
| Barre de l'aperçu | Feuilleter, plein écran | `ArtifactPreview` (navigation intégrée) | Dès qu'il y a plusieurs pages. |
| État vide de l'aperçu | Lancer la première version : sujets d'exemple | `EmptyState` avec `suggestions`, dans `empty` | Tant que rien n'est produit. Un clic envoie le sujet à l'assistant. |

## Actions
| Action | Où | Forme |
|---|---|---|
| Publier | Barre du haut | Action `primary`, à texte ; inactive sans objet |
| Exporter (HTML, PDF) | Barre du haut | Icône `Download` |
| Nouvelle présentation | Barre du haut | Icône `Plus` |
| Demander une modification | Colonne latérale | `ChatComposer` |
| Page suivante, précédente, plein écran | Barre de l'aperçu | Intégrées à `ArtifactPreview` |

## États
| État | Rendu |
|---|---|
| Rien encore | Aperçu : `EmptyState` « Décrivez votre présentation », phrase, trois sujets (`suggestions`) ; Publier et Exporter inactifs. Assistant : relevé vide, saisie prête. |
| Rédaction | Aperçu : la version affichée reste, barre de mise à jour (`isUpdating`). Assistant : la demande, puis `WorkStatus` « Rédaction des slides » ; la saisie montre l'attente (`isRunning`). |
| Prête | Aperçu à la première page, « 1 / 5 » ; l'assistant résume ce qu'il a fait. |
| Échec | `Alert` `danger` dans `alerts` de `ChatPage`, avec « Réessayer » ; la demande est gardée ; l'aperçu garde la dernière version. |
| Publiée | L'action devient « Publiée » ; un toast donne l'adresse. |

## Comportement
- L'assistant réécrit le document ; l'app passe le nouveau HTML à `ArtifactPreview`. La page affichée reste la même tant qu'elle existe.
- Une slide est une `<section>` du document, de `100vh` de haut : `paging="sections"` la montre seule, au format 16:9.
- Le document est isolé : ni script ni réseau, sauf si l'app le permet (`allowScripts`, `allowNetwork`).
- Publier ou Exporter agissent sur le document entier, pas sur la page affichée.

## Squelette
```tsx
<AppShell pageTitle={presentation.titre}
  actions={<ActionBar zone="topbar" actions={[nouvelle, exporter, { id: "publier", label: "Publier", primary: true, onPress: publier }]} />}>
  <Page fill>
    <PageGrid columns="main-side">
      <ArtifactPreview title={`Présentation : ${presentation.titre}`} html={presentation.html} paging="sections" aspect="16:9"
        isUpdating={enCours} empty={<EmptyState title="Décrivez votre présentation" suggestions={SUJETS} />} />
      <ChatPage layout="container" alerts={erreur && <Alert tone="danger" …/>}
        composer={<ChatComposer placeholder="Demandez une modification…" onSubmit={demander} isRunning={enCours} />}>
        <ChatTranscript>{messages}</ChatTranscript>
      </ChatPage>
    </PageGrid>
  </Page>
</AppShell>
```
Une app dont la coquille porte la conversation (Alfred : `AgentConversation`) la met dans la colonne latérale à la place de `ChatPage`. Les actions de la page montent dans sa barre du haut, ou dans le bandeau de la page sous un `TopBarActionsProvider`.

## À éviter
- L'objet et la conversation à parts égales (`PageGrid columns={2}`) : l'objet perd la moitié de sa place.
- La conversation en grand et l'aperçu dans le panneau de détail : le panneau sert à l'élément sélectionné, pas à l'objet qu'on crée.
- Un aperçu fait à la main (`iframe`, `HtmlContent` pour un HTML produit) : `ArtifactPreview`.
- Publier ou Exporter sous l'aperçu ou dans un message : barre du haut.
- Les slides empilées l'une sous l'autre dans la page : `paging="sections"`.

## Décisions
D-021, D-111, D-382, D-404, D-417, D-582, D-595, D-596, D-597.
