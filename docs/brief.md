# Brief : saute-mouton

## Problème
Projet jouet, fait pour le plaisir : une page web où l'on compte des moutons, chaque incrément étant récompensé par un mouton qui saute par-dessus le compteur. Aucun enjeu d'usage réel ; l'intérêt est d'avoir un petit objet fini et agréable à manipuler.

## Cible
L'auteur du projet, sur son propre navigateur. Pas de profil secondaire.

## Besoins
- **increment** : Quand je clique sur le bouton +, je veux que le compteur augmente de 1 immédiatement, pour voir le compte à jour sans attendre la fin d'une animation.
- **sheep-jump** : Quand j'incrémente, je veux qu'un mouton saute par-dessus le compteur, pour que chaque clic ait un retour visuel amusant. Des clics rapprochés lancent chacun leur mouton : plusieurs moutons peuvent être en l'air en même temps.
- **reset** : Quand je clique sur le bouton reset, je veux que le compteur revienne à 0, pour recommencer. Sans confirmation ; les moutons déjà en l'air terminent leur saut (proposé).
- **keyboard-shortcut** : Quand j'appuie sur la barre d'espace, je veux incrémenter comme avec le bouton +, pour compter sans souris (touche : proposé).

## Non-objectifs
- Pas de persistance : recharger la page remet le compteur à 0.
- Pas de bouton − ni de saisie directe de la valeur.
- Pas de son.
- Pas de compteur partagé, de comptes, de classement ni de serveur.
- Pas de mode « aide à l'endormissement » (thème sombre, minuterie) ni de mode enfant.
- Pas de raccourci clavier pour reset (proposé).
- Pas de réglages : vitesse, apparence du mouton, pas d'incrément (proposé).
- Pas d'optimisation spécifique mobile : la page doit rester utilisable sur téléphone, sans plus (proposé).

## Hypothèses risquées
| Hypothèse | Comment la vérifier |
|---|---|
| L'animation reste fluide avec de nombreux moutons simultanés (proposé) | Cliquer 30 fois en 5 secondes et observer : pas de saccade, chaque mouton va au bout de son saut |
| La barre d'espace ne déclenche pas un double incrément quand le bouton + a le focus (proposé) | Cliquer sur +, puis appuyer une fois sur espace : le compteur n'augmente que de 1 |

## Critère de succès
Vingt clics rapides sur + donnent un compteur à 20 et vingt moutons qui ont chacun terminé leur saut, sans saccade visible ; reset ramène ensuite le compteur à 0 (proposé).

## Pour la stack
Rien de noté. Contraintes implicites du brief : page unique, aucun serveur, état en mémoire.
