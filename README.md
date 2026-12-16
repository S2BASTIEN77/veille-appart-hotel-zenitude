# Veille stratégique - Zenitude Hôtel-Résidences Narbonne-Centre

Application interne de veille stratégique, d'intelligence économique et d'archivage documentaire.

## Etat du projet

- **Phase 1 - Conception :** documentée dans [`docs/PHASE_1_CONCEPTION.md`](docs/PHASE_1_CONCEPTION.md).
- **Phase 2 - Construction :** première application fonctionnelle réalisée.
- **Phase 3 - Tests :** compilation, lint et test navigateur réalisés.
- **Phase 4 - Installation et utilisation :** guide de démarrage ci-dessous.

Le projet ne précharge aucune information fictive. Aucun concurrent, aucune source externe, aucune note de fiabilité et aucune décision ne sont présupposés.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:3000`.

## Fonctionnalités actuelles

- Tableau de bord à partir des données enregistrées.
- Quatre pages de veille avec recherche et filtres.
- Gestion des concurrents.
- Gestion des sources RSS ou API autorisées.
- Saisie terrain adaptée aux téléphones.
- Archives avec score manuel sur les cinq critères.
- Fiches de décision saisies par un responsable humain.
- Export Excel des informations, observations, décisions et sources.
- Collecte RSS ou Atom accessible manuellement.

## Limites actuelles

Les données sont conservées dans `localStorage` du navigateur. Cette première version n'est donc pas encore synchronisée entre appareils ni prête comme système interne multi-utilisateurs.

La base PostgreSQL, les comptes sécurisés, les sauvegardes centralisées, les notifications et le déclenchement automatique toutes les deux jours restent à installer avec les fournisseurs choisis dans la Phase 1.

Toute publication réelle doit être vérifiée par un humain avant qualification. Le système ne résume ni ne reformule les articles et ne prend aucune décision stratégique.
