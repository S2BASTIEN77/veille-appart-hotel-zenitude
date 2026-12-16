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

Une première version locale conserve les données dans `localStorage`. Une persistance PostgreSQL/Prisma est ajoutée pour les environnements Docker, avec sources, éléments, journaux de collecte et empreinte anti-doublon.

Les comptes sécurisés multi-utilisateurs, les notifications e-mail, les pièces jointes et les sauvegardes centralisées doivent être configurés avec les identifiants et la politique RGPD de l'établissement avant la mise en production.

Toute publication réelle doit être vérifiée par un humain avant qualification. Le système ne résume ni ne reformule les articles et ne prend aucune décision stratégique.

## Documentation

- [`Guide d'installation`](docs/GUIDE_INSTALLATION.md)
- [`Phase 1 - Conception`](docs/PHASE_1_CONCEPTION.md)
