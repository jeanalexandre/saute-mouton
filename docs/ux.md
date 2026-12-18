# Expérience : saute-mouton

## Contexte d'usage
L'auteur, seul, sur son navigateur de bureau, souris ou clavier. Sessions de quelques secondes à quelques minutes, pour le plaisir de cliquer. Sur téléphone, la page reste utilisable sans adaptation dédiée.

## Principes d'interaction
1. **Le chiffre d'abord** : le compteur change à l'instant du clic ; l'animation suit et ne bloque jamais une action.
2. **Un clic, un mouton** : chaque incrément lance son propre mouton, quel que soit le nombre de moutons déjà en l'air.
3. **Trajectoire dégagée** : rien d'interactif au-dessus de la ligne de sol ; les boutons sont dessous, jamais masqués par un mouton.
4. **Une seule action principale** : `+` est le seul élément en couleur `brand` et le plus gros ; reset est secondaire, en contour.
5. **Mouvement optionnel** : si le système demande de réduire les animations, aucun déplacement ; le retour visuel reste.
6. **Aucun état d'attente ni d'erreur** : tout est local et immédiat, il n'y a ni chargement ni message.

## Parcours
Un seul écran, `Counter`, pour les quatre besoins.

### increment
1. Je clique sur `+`.
2. Le chiffre passe à n+1 dans la même image.

Moment de vérité : le chiffre est à jour avant que le mouton ait décollé.

### sheep-jump
1. Au clic, un mouton entre par le bord gauche en courant sur la ligne de sol.
2. Il saute en arc par-dessus le chiffre (sommet à 150 px, au-dessus du chiffre).
3. Il retombe, sort par le bord droit et disparaît. Traversée complète : 1,8 s.

Des clics rapprochés donnent des moutons à la file, chacun sur sa propre traversée. Moment de vérité : trois clics rapides montrent trois moutons distincts, tous menés au bout.

Animations réduites : le mouton apparaît immobile au-dessus du chiffre, puis s'efface en fondu (proposé : 0,6 s).

### reset
1. Je clique sur « Remettre à zéro ».
2. Le chiffre passe à 0 aussitôt, sans confirmation.
3. Les moutons déjà en l'air terminent leur traversée.

### keyboard-shortcut
1. J'appuie sur la barre d'espace, où que soit le focus.
2. Même effet qu'un clic sur `+`, une seule fois par appui : pas de double incrément si `+` a le focus, pas de répétition tant que la touche reste enfoncée (proposé).

L'aide « Espace ajoute un mouton » est affichée en permanence sous les boutons.

## Écrans
### Counter — maquette : maquettes/counter.html
Seul écran. De haut en bas, centré :
- **Scène** : zone libre, puis le chiffre posé sur la ligne de sol. Les moutons y passent de gauche à droite, au-dessus du chiffre lors du saut.
- **Commandes**, sous le sol : bouton `+` (120 × 72 px), bouton « Remettre à zéro » (hauteur 44 px) à sa droite.
- **Aide clavier**, sous les commandes.

États :
- *Initial* : chiffre à 0, aucun mouton.
- *Sauts en cours* : chiffre à jour, un ou plusieurs moutons en traversée.
- *Animations réduites* : mouton en fondu au-dessus du chiffre.

Chiffres à largeur fixe, pour que le compteur ne tressaute pas. Au-delà de 3 chiffres, la taille du chiffre diminue pour tenir dans la largeur (proposé).

## Ton et accessibilité
Ton : presque muet. Trois textes seulement : « + », « Remettre à zéro », « Espace ajoute un mouton ». Pas de message de félicitation ni de palier.

Exigences minimales :
- Contraste AA : 4,5:1 pour le texte, 3:1 pour les contours et le focus.
- Focus visible sur les deux boutons (anneau `ink` 3 px, décalé de 3 px).
- Cibles d'au moins 44 × 44 px.
- `+` porte le nom accessible « Ajouter un mouton ».
- Le chiffre est annoncé aux lecteurs d'écran à chaque changement, sans interrompre ; les moutons sont décoratifs et ignorés.
- Respect de `prefers-reduced-motion`.

## Direction visuelle
Direction « pré » — référence : maquettes/direction-pre.html. Pastoral et doux : ciel clair, bande d'herbe, formes en pilule, mouton en aplats.

| Token | Valeur | Rôle |
|---|---|---|
| `surface` | `#EAF4FB` | Fond de page (ciel) |
| `ground` | `#7DB46C` | Bande de sol, 12 px |
| `ink` | `#1F2A37` | Chiffre, texte, anneau de focus (14,0:1 sur `surface`) |
| `muted` | `#5B6776` | Aide clavier (5,1:1 sur `surface`) |
| `brand` | `#2F6B3A` | Fond du bouton `+` |
| `on-brand` | `#FFFFFF` | Texte sur `brand` (6,4:1) |
| `border` | `#6F8496` | Contour de reset et de la touche (3,5:1 sur `surface`) |
| `sheep-wool` | `#FFFFFF` | Laine |
| `sheep-skin` | `#2B2F36` | Tête, pattes, contour de laine 1,5 px |

- **Police** : arrondie du système (`ui-rounded`, repli `system-ui`). Chiffre 96 px, graisse 800 ; `+` 40 px, graisse 800 ; reset 15 px ; aide 13 px.
- **Rayons** : 999 px (pilule) pour les boutons, 6 px pour la touche.
- **Densité** : 36 px entre le sol et les commandes, 16 px entre les deux boutons, 22 px entre les commandes et l'aide.
- **Mouton** : 64 × 48 px, tourné vers la droite, légère rotation (±14°) à la montée et à la descente.
