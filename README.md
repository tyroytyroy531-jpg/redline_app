# Redline FA — application mobile

Application officielle du serveur FiveM **Redline FA**, optimisée pour iPhone (15 Pro et autres).

📲 **Installer sur iPhone** : ouvre le lien de l'app dans **Safari** → bouton **Partager** → **« Sur l'écran d'accueil »**.

## Fonctions
- Joueurs en ligne en direct
- Actualités, Twitch et TikTok (gérés depuis le panel du site)
- Règlement (RP de base, légal, illégal) et code pénal avec recherche
- Entreprises et groupes illégaux avec recherche et filtres
- Lore RP, candidature staff, streamers partenaires, boutique
- Fonctionne hors ligne (dernières données enregistrées)

## Modifier l'application
| Quoi | Fichier |
|---|---|
| Liens (Discord, FiveM, boutique…) et adresse du site | `js/config.js` |
| Règlement, code pénal, lore, prérequis | `js/content.js` |
| Couleurs et mise en page | `css/app.css` |

Après chaque modification, augmente `VERSION` dans `sw.js` **et** `RL_APP_VERSION` dans `js/config.js` (ex. `1.0.1`) : les téléphones afficheront « Nouvelle version disponible ».
