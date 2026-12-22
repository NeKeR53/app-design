# Recette : Tableau de bord
Statut : validé (2026-11-26, par délégation de l'utilisateur ; refaite en 8.0.0, validé par l'utilisateur le 2026-12-22, maquette) — Version : depuis 1.21.0 ; refaite en 8.0.0
Décision : D-407 ; D-427 (UI d'abord), D-812 (barres et carrés), D-813 (décisions), D-815 (le graphique porte son chiffre). Stories : « Recettes/Tableau de bord ». Captures : [clair](Dashboard-clair.png), [sombre](Dashboard-sombre.png).

![Tableau de bord, mode clair](Dashboard-clair.png)

## Quand la prendre
- Une vue d'ensemble d'une activité : une évolution, ce qui la compose, ce qui demande une action.
- Tout tient sur un écran de bureau (1440 × 900), sans défiler.
- Pas pour une collection à parcourir : `ListPage`. Pas pour un rapport à lire : `DetailPage`.

## Zones
Une zone de l'écran, une responsabilité (D-404, D-417) : chaque zone ci-dessous dit ce qu'elle porte dans cette page, avec quel composant, quand la prendre et pourquoi.

| Zone | Sa responsabilité ici | Composant | Quand, pourquoi |
|---|---|---|---|
| Barre du haut | Le nom de la page, la période, « Exporter » | `AppShell` `actions` : `SegmentedControl`, `ActionBar zone="topbar"` | Le nom n'est écrit que là. La période vaut pour toute la page ; elle s'applique tout de suite. |
| Contenu, bloc 1 | L'évolution et son chiffre | `PageSection label` sans titre, `Chart` avec `figure` et `reference` | Le chiffre qui compte est le premier lu. Le graphique le porte : pas de carte à côté, pas d'axe. |
| Contenu, bloc 2, à gauche | Ce qui compose le chiffre | `PageGrid columns={2}`, `PageSection title="Clients"`, `BarList` | Cinq à dix éléments, du plus grand au plus petit. Une ligne ouvre l'élément dans un onglet. |
| Contenu, bloc 2, à droite | Une part d'un tout | `PageSection title="Devis"`, `UnitGrid` | Quand la question est « combien sur combien ». La phrase dessous garde le nombre exact. |
| Contenu, bloc 3 (facultatif) | Ce qui attend une décision | `PageSection label` sans titre, `DecisionList` | Quand un élément demande une réponse. Elle se donne sur place. Cinq lignes au plus. |
| Onglet (facultatif) | L'élément ouvert depuis le classement | Vue fermable de la barre du haut | La barre d'onglets n'existe qu'à partir de deux onglets. |

Trois blocs au plus.

## Actions
| Action | Où | Forme |
|---|---|---|
| Changer la période | Barre du haut | `SegmentedControl` (2 à 4 périodes), appliqué tout de suite |
| Exporter | Barre du haut | Icône |
| Lire un mois | Le graphique | Survol, focus ou flèches : le chiffre change |
| Ouvrir un client | Sa ligne | Toute la ligne |
| Répondre | La ligne de l'élément | Un ou deux boutons à texte |

## États
| État | Rendu |
|---|---|
| Premier chargement | UI d'abord (D-427) : la barre et les titres tout de suite ; chaque bloc attend son contenu (`PageSection state="loading"`). Jamais `Page state="loading"`. |
| Relecture | Tout reste affiché : `Page isRefreshing` (D-426). |
| Échec de la page | `Page state="error"` et `onRetry`, seulement quand rien ne peut s'afficher. |
| Échec d'un bloc | `PageSection state="error"` et `onRetry` : les autres blocs restent. |
| Période sans données | Le premier bloc en `empty`, avec l'action qui élargit la période ; les autres ne s'affichent pas. |
| Rien n'attend | Pas de bloc 3. |

## Comportement
- La période s'applique tout de suite ; elle est gardée par la page. Le chiffre, les barres et la comparaison changent ensemble.
- Accepter un devis répond sur sa ligne et remplit un carré de plus.
- Sous 504 px de large, les deux blocs du milieu passent l'un sous l'autre (`PageGrid`, D-403).

## Squelette
```tsx
<AppShell pageTitle="Ventes" actions={<>
  <SegmentedControl label="Période" options={PERIODES} value={periode} onChange={setPeriode} />
  <ActionBar zone="topbar" subject="Ventes" actions={[exporter]} />
</>}>
  <Page isRefreshing={relecture}>
    <PageSection label="Chiffre d'affaires" state={ventes ? "ready" : "loading"}>
      <Chart type="bar" label="Chiffre d'affaires, 12 mois, de 29 000 à 86 000 €" categories={MOIS}
        series={[{ id: "ca", label: "Chiffre d'affaires", values: ventes.parMois }]} formatValue={euros}
        figure={{ value: euros(ventes.total), delta: "+18 % en un an" }}
        reference={{ label: "L'an dernier", values: ventes.avant }} />
    </PageSection>
    <PageGrid columns={2}>
      <PageSection title="Clients"><BarList label="Clients par chiffre d'affaires" items={clients} type="money" decimals={0} onOpen={ouvrir} /></PageSection>
      <PageSection title="Devis">
        <UnitGrid value={29} total={48} label="29 devis acceptés sur 48"><b>29</b> acceptés sur 48, réponse en 9 jours</UnitGrid>
      </PageSection>
    </PageGrid>
    {attente.length > 0 && <PageSection label="Devis en attente"><DecisionList label="Devis en attente" items={attente} type="money" decimals={0} /></PageSection>}
  </Page>
</AppShell>
```

## À éviter
- Une rangée de cartes de chiffres au-dessus du graphique : le graphique porte le sien. `Card variant="metric"` reste pour des chiffres de sujets différents, sans graphique.
- Un titre de page dans la page, une phrase sous un titre (D-810).
- Deux axes sur un même graphique ; une couleur d'état pour une série ; une librairie de graphiques à côté de `Chart`.
- `Page state="loading"` au premier chargement (D-427).
- Une recherche ou des filtres de liste dans la barre : la liste a sa vue.

## Décisions
D-021, D-111, D-403, D-404, D-407, D-417, D-426, D-427, D-428, D-810, D-812, D-813, D-815.
