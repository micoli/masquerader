# Plan — Tenues des joueurs

État : les 7 tranches sont livrées sur `feat/outfits`. Écarts avec le plan d'origine :

- Les cases de vêtements ont été relevées dans le maillage (torse + bras = principale, jambes + torse = secondaire) : même règle pour les 12 silhouettes, sans retouche de texture.
- Les parties à repeindre des accessoires sont des nœuds nommés `colour` et `tint` plutôt que des matériaux réservés ; le masque reçoit le matériau du joueur, lueur comprise.
- Les gants ne modélisent que la main gauche ; le jeu la reflète sur la main droite.
- Un chignon étroit tient dans la calotte des chapeaux ; seules les silhouettes aux cheveux hauts sur toute la tête relèvent le chapeau.
- Les tenues tirées au hasard n'utilisent pas l'aléa de la manche : un nouvel accessoire ne doit pas changer le jeu des bots.
- Seul le premier emplacement vide est proposé dans « Mes tenues ».

Termes : voir la section *Appearance* de [GLOSSARY.md](../../GLOSSARY.md) (colour, silhouette, accessory, mask, tint, outfit, ready-made outfit, saved outfit, portrait).

## Décisions retenues

- La **couleur** reste la seule marque d'identité : unique, portée par le masque, l'anneau du portrait, le disque au sol et l'étiquette du nom. Le joueur en exprime une préférence ; l'hôte l'accorde si elle est libre, sinon il en tire une libre. Dans le lobby, les couleurs prises sont grisées.
- La **tenue** (silhouette + accessoires + teintes) est libre, peut être en doublon, sans effet sur le jeu. Elle se change depuis l'accueil, dans le lobby, et par un joueur en attente ; elle est verrouillée pendant la manche.
- 12 **silhouettes** (les modèles actuels), présentées en vignettes sans étiquette. Peau et cheveux fixes.
- 4 emplacements d'**accessoires** : masque (obligatoire, 4 formes), chapeau (5), gants (3), cape (3). Générés par le script des props (ADR 0007), attachés aux os.
- **Teintes** : palette fixe (~12), une principale (vêtements) et une secondaire (vêtements secondaires et accessoires hors masque).
- 10 **tenues prêtes**, une par nom de bot ; chaque bot porte la sienne.
- 5 **tenues enregistrées** locales, nommées, couleur préférée incluse. Tenue courante mémorisée à part ; première visite : une tenue prête au hasard.
- Corps et fantôme gardent les accessoires, avec la même transparence.
- **Portrait** (buste fixe, anneau de couleur, mis en cache) sur les cartes de réunion et l'écran de fin ; pastille ailleurs (roster, chat, remarques, résultats du vote, lobby).

## Modèle

Nouveau module `src/shared/core/outfit.ts` (pur, partagé hôte/invité) :

```ts
export interface Outfit {
  silhouette: string
  mask: string
  hat: string | null
  gloves: string | null
  cape: string | null
  tints: [main: string, second: string]
}
```

- Catalogues : `SILHOUETTES` (remplace `CHARACTERS`), `MASKS`, `HATS`, `GLOVES`, `CAPES`, `TINTS` (id → hex).
- `READY_MADE_OUTFITS: Record<string, Outfit>` indexé par les `BOT_NAMES`.
- `sanitizeOutfit(raw: unknown): Outfit` : tout id inconnu retombe sur une valeur par défaut. L'hôte ne fait jamais confiance à ce qu'envoie un invité (version différente, client modifié).
- `PlayerInfo.character` et `PlayerSummary.character` → `outfit: Outfit`. Même chose dans `RoundRecord`.

## Réseau et règles (`World`, `HostSession`)

- Message `join` : ajoute `outfit` et `color` (préférée). `HostSession.join` les transmet à `World.add`.
- `World.add(id, name, bot, outfit?, preferredColor?)` :
  - couleur : `pickFree` prend la préférence si libre ;
  - plus de `pickFree` pour la silhouette ;
  - bot : `READY_MADE_OUTFITS[name]`, couleur libre au hasard.
- Nouvelle action `{ kind: 'dress'; outfit: Outfit; color: string }` :
  - acceptée en `lobby`, ou pour un joueur `waiting` à toute phase ; refusée sinon ;
  - traitée dans `World.act` **avant** le `if (player.waiting) return` ;
  - couleur changée seulement si libre, sinon conservée ; `revision++`.
- Arrivée des retardataires (`pickFree` à la reprise de manche, `world.ts:297`) : on ne recolore que si leur couleur est prise, en repartant de leur préférence. Il faut donc garder `preferredColor` sur `Player`.
- `WorldSave` / replica : l'outfit voyage avec le joueur ; vérifier la migration d'hôte (`worldSave.test.ts`).
- Point à vérifier : `roster` part dans chaque snapshot. Mesurer le surcoût de l'outfit (~6 chaînes × 10 joueurs). S'il est sensible, encoder les ids en index courts dans `replicaPacking`/codec, ou n'envoyer le roster qu'à changement de `revision`.

## Rendu 3D

- **Teintes** : la texture BaseColor de chaque silhouette est une palette de 8×3 cases unies (128×48). Une table `silhouettes.ts` donne, par silhouette, les indices des cases `main` et `second`. Au chargement, on recopie la texture dans un canvas, on remplit ces cases avec les teintes et on en fait une `CanvasTexture`, mise en cache par `(silhouette, tints)`.
  - Travail manuel : repérer les cases de vêtements des 12 silhouettes (avec `npm run glb-viewer`). Risque : une case partagée entre vêtement et cheveux ou peau.
- **Accessoires** : `tools/props/models/accessories/*.ts` → `public/models/accessories/<id>.glb`, sur le kit existant. Deux matériaux réservés que le runtime remplace : `colour` (couleur du joueur, pour le masque) et `tint` (teinte secondaire).
  - Masque : remplace `createMask` ; os `head`.
  - Chapeau : os `head`. Vérifier qu'il ne traverse pas les cheveux sur les 12 silhouettes ; prévoir un décalage par silhouette si besoin.
  - Gants : deux pièces au bout de `arm-left` / `arm-right`.
  - Cape : rigide sur `torso`, assez courte pour ne pas traverser les jambes en marchant.
- `PlayerMesh` reçoit l'outfit au lieu de `character`. Les matériaux des accessoires rejoignent `skins` pour le fondu fantôme et l'ombre.

## Portrait

- `src/game/portrait.ts` : un `WebGLRenderer` hors écran partagé, caméra de face cadrée sur le buste, rendu en `dataURL` mis en cache par `(outfit, colour)`.
- Hook `usePortrait(player)` ; composant `Portrait` (anneau de couleur en CSS).
- Utilisé dans `PlayerCard` (réunion) et `SummaryRow` (écran de fin). Le style `.dead` existant s'applique au portrait.

## Interface

Un composant par fichier, dans `src/ui/outfit/` :

- `OutfitDialog` : rangée des tenues prêtes et des emplacements, aperçu, onglets.
- `OutfitPreview` : canvas Three.js, personnage qui tourne lentement en `idle`.
- `OutfitShelf` : tenues prêtes + 5 emplacements (enregistrer, renommer, écraser, vider).
- `SilhouettePicker`, `AccessoryPicker`, `TintPicker`, `ColourPicker`. À l'accueil, aucune couleur n'est grisée (on ne connaît pas encore la partie) ; dans le lobby, celles des autres joueurs le sont.
- Ouverture : bouton sur `Home`, bouton dans `LobbyPanel`, et pour un joueur en attente pendant une manche. Valider envoie `dress` (en partie) et enregistre la tenue courante.
- `storage.ts` : `loadOutfit`/`saveOutfit` (tenue courante + couleur préférée, tenue prête au hasard au premier passage, puis `sanitizeOutfit`), `loadSavedOutfits`/`saveSavedOutfits` (5 emplacements nommés).
- i18n `en`/`fr` : libellés des emplacements, des accessoires et des teintes. Les noms des tenues prêtes restent tels quels.
- Écrans de debug (`MeetingPreview`, `EndgamePreview`) et fixtures de test (`roundWatcher.test.ts`) : remplacer `character` par une tenue.

## Tranches (dans l'ordre, chacune jouable)

1. **Traceur — silhouette et couleur choisies.** Type `Outfit` (silhouette seule utilisée), `join` + action `dress`, règles du `World`, bots en tenue prête (silhouette seulement), `OutfitDialog` minimal (silhouette + couleur) sur l'accueil et le lobby, stockage de la tenue courante. Tests : `sanitizeOutfit`, `dress` accepté/refusé selon la phase, couleur prise conservée, retardataire, migration d'hôte.
2. **Teintes.** Table des cases par silhouette, recoloration de la texture, `TintPicker`. Test : chaque silhouette déclare des cases valides (0–23) et sans recouvrement entre `main` et `second`.
3. **Masques.** 4 formes générées, matériau `colour`, suppression de `createMask`.
4. **Chapeaux, gants, capes.** Génération, attachement, fondu fantôme, contrôle visuel sur les 12 silhouettes.
5. **Tenues prêtes et enregistrées.** Les 10 tenues complètes, `OutfitShelf`, première visite au hasard.
6. **Portraits.** Rendu, cache, cartes de réunion et écran de fin.
7. **Finitions.** i18n, aperçu qui tourne, écrans de debug, section *Appearance* dans `docs/rules.md`.

## Risques

- Cases de palette partagées entre vêtements et peau/cheveux sur certaines silhouettes : il faudrait alors retoucher la texture du GLB.
- Taille du snapshot avec l'outfit dans le roster à chaque tick.
- Accessoires qui traversent le modèle (chapeau/cheveux, cape/jambes) : décalages par silhouette à prévoir.
- Coût du rendu des portraits au début d'une réunion (10 rendus) : les préparer dès le lobby ou en tâche de fond.
