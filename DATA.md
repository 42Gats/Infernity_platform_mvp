# Données du jeu : source unique

Les données du jeu (artefacts, passifs, quêtes, catalogues de salles,
compagnons, classes/races déblocables, améliorations du hub) vivent à un
seul endroit : **`js/data/` dans ce dépôt**. C'est la source unique.

- Le wiki (dépôt `Infernity`) ne contient plus de copie JS des données.
  Ses pages *Codex des artefacts* et *Codex des passifs* sont **générées**
  depuis ces fichiers (voir plus bas) : ne pas les modifier à la main.
- Le *Codex des quêtes* du wiki reste rédigé à la main (il contient les
  échéances, absentes des données) : en cas de changement de récompense
  ou d'objectif, mettre à jour les deux.

## Ids stables

Chaque artefact (`art_001`…) et chaque passif (`pas_001`…) possède un id
stable, référencé par les sauvegardes des joueurs.

- **Ne jamais** modifier, réutiliser ou renuméroter un id existant, même
  en cas de renommage ou de suppression de l'élément.
- Renommer un élément = changer son `name`, garder son `id`.
- Nouvel élément = prochain numéro libre, ajouté en fin de liste.
- Les anciennes sauvegardes qui référencent les noms sont converties en
  ids automatiquement au chargement (`migrateNamesToIds` dans `js/app.js`).

## Workflow

Après toute modification de `js/data/` :

1. Valider : `node tools/check-data.js`
   (ids et noms uniques, raretés et récompenses cohérentes).
2. Régénérer le Codex du wiki :
   `node tools/generate-codex.js ../Infernity/content/Codex`
   (adapter le chemin vers le dépôt du wiki), puis committer le wiki.
