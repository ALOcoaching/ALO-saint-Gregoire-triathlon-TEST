# Rapport de recette automatisée

Dernière exécution réussie : 19 décembre 2026  
GitHub Actions : [run #6 — succès](https://github.com/ALOcoaching/ALO-saint-Gregoire-triathlon-TEST/actions/runs/50491942814)  
Commit testé : `6fa84bcdc1c5bdc70cc1fbacacf5751315b23e78`

## Résultat

**10 tests réussis — 0 échec.**

### Tests unitaires
- Présence des 7 pages, langue française, viewport, titre et H1.
- Unicité des identifiants HTML et validité des ancres.
- Existence des liens et ressources locales.
- Texte alternatif des images.
- Protection des liens externes ouverts dans un nouvel onglet.
- Présence du menu mobile et de ses dépendances.
- Synchronisation de `index.html` et `preview.html`.

### Tests d'intégration navigateur (Chromium)
- Réponse HTTP 200 et affichage des 7 pages.
- Ouverture, navigation et fermeture du menu mobile sur chaque page.
- Absence de débordement horizontal aux largeurs 360, 390, 768, 1024 et 1440 px.
- Absence d'exception JavaScript au chargement et à l'utilisation du menu.

## Corrections issues des tests
- Ajout du bouton de menu mobile et du script associé aux six pages secondaires.
- Extension du breakpoint responsive à 900 px pour éviter le débordement sur tablette.
- Correction du contrôle automatisé des attributs HTML.

## Périmètre et limites
Les tests sont exécutés sur un serveur HTTP local à partir du dépôt GitHub. Ils valident la structure, les ressources locales et les interactions navigateur. Ils ne certifient pas la disponibilité des sites tiers, le chargement de toutes les images externes, le rendu sur tous les appareils physiques, ni la propagation du dernier commit sur le domaine Cloudflare.
La validation éditoriale des contenus, contacts, droits photos, mentions légales et politique de confidentialité reste à effectuer avec le club.
