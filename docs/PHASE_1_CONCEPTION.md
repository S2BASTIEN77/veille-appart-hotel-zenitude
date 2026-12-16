# Phase 1 - Conception, architecture et budget

**Projet :** système interne de veille stratégique pour le Zenitude Hôtel-Résidences Narbonne-Centre
**Périmètre :** France et international
**Date de la proposition :** 16 décembre 2026
**Etat :** conception uniquement - aucune donnée réelle n'a été collectée

> Ce document décrit les choix techniques proposés. Il ne constitue ni une collecte d'informations, ni une validation automatique d'une source, ni une recommandation stratégique. Toute décision reste exclusivement humaine.

## 1. Architecture technique proposée

### Choix principal recommandé

Une application web moderne hébergée dans le cloud, accompagnée d'une base PostgreSQL et de tâches planifiées.

| Composant | Technologie proposée | Justification |
|---|---|---|
| Interface web | Next.js avec React | Interface responsive, maintenable et adaptée aux tableaux, formulaires et exports |
| Hébergement applicatif | Vercel | Déploiement simple, HTTPS inclus et offre gratuite possible |
| Base de données | Supabase PostgreSQL | Authentification, stockage, sauvegardes, règles d'accès et API intégrés |
| Collecte planifiée | Supabase Edge Functions ou tâche planifiée cloud | Exécution hors-présence des utilisateurs |
| Flux RSS | Parsage côté serveur | Méthode privilégiée lorsque le flux est autorisé |
| API autorisées | Connecteurs HTTP dédiés | Pour les services fournissant une API publique ou contractuelle |
| Fichiers joints | Supabase Storage | Pièces jointes du formulaire terrain |
| E-mail | Service SMTP ou Resend | Récapitulatifs de collecte et notifications d'échec |
| Recherche | PostgreSQL avec index plein texte | Suffisant au démarrage |
| Exports | PDF côté application, Excel XLSX côté serveur ou générateur dédié | Export des données sélectionnées |
| Surveillance technique | Journal applicatif et journal Supabase | Détection des échecs et traçabilité |

Une autre solution entièrement simple pourrait être utilisée si l'établissement ne veut pas administrer plusieurs comptes cloud : un service tout-en-un comparable à Supabase, avec hébergement inclus. Toutefois, Next.js + Supabase conserve une séparation lisible entre l'application, les données et les collectes.

### Architecture logique

```mermaid
flowchart LR
    U[Responsable / salariés] --> W[Application Next.js]
    W --> A[Authentification]
    W --> DB[(PostgreSQL)]
    W --> ST[Stockage des pièces jointes]

    CR[Tâche planifiée toutes les 48 h] --> CF[Connecteurs RSS / API autorisées]
    CF --> N[Normalisation des publications]
    N --> DD[Détection des doublons]
    DD --> DB
    CF --> JL[Journal des collectes]
    JL --> DB
    JL --> EM[E-mails d'échec / récapitulatifs]

    DB --> ARCH[Archives conservées]
    DB --> NEWS[Flux des nouveautés]
    DB --> EXP[Exports PDF / Excel]
```

### Modèle de données minimal

Les données devront être séparées afin de préserver l'historique :

- `users` : utilisateurs, rôles et droits d'accès.
- `sources` : nom, URL, type, catégorie, pays, fréquence, état, dernière collecte.
- `items` : titre original, extrait original disponible, auteur, source, date de publication, lien, pays, veille, externalité, état.
- `item_versions` : historique des modifications de qualification.
- `reliability_scores` : cinq notes demi-points possibles, total calculé et historique.
- `improvement_axes` : axe concerné, domaine, priorité, état.
- `domains` : liste modifiable des domaines à perfectionner.
- `competitors` : liste modifiable des concurrents et informations publiques.
- `decisions` : intitulé, informations liées, sources, décision humaine, responsable, échéance, statut, commentaires.
- `field_observations` : observations terrain, contexte, pièce jointe.
- `collection_runs` : date, heure, statut réel, sources consultées, échecs et nombre de nouvelles entrées.
- `audit_log` : connexions, modifications, exports, suppression et actions administratives.
- `duplicates` : relations entre événements provenant de plusieurs sources, sans suppression des publications originales.

Chaque modification conserve une ancienne valeur, un nouvel état, l'auteur de la modification et l'heure. Les publications archivées ne sont jamais écrasées.

## 2. Outils nécessaires

### Outils proposés

- Compte Vercel pour l'application.
- Compte Supabase pour PostgreSQL, l'authentification, le stockage et les fonctions.
- Compte GitHub pour le dépôt, les versions et les actions de mise à jour éventuelles.
- Domaine web personnalisé ou sous-domaine fourni par l'hébergeur.
- Service d'e-mail transactionnel pour les notifications.
- Compte Microsoft 365 ou Google Workspace uniquement si une adresse professionnelle est utilisée pour recevoir les notifications.
- Certificat HTTPS, normalement fourni gratuitement par Vercel.

### Comptes et responsabilités à créer

| Rôle | Responsabilité |
|---|---|
| Administrateur du site | Utilisateurs, rôles, sources, concurrents, domaines et sauvegardes |
| Responsable veille | Qualification, axes à perfectionner et décisions |
| Contributeur terrain | Formulaire de saisie |
| Lecture seule | Consultation et exports autorisés |

### Supervision quotidienne

Le responsable humain devra vérifier périodiquement :

- les échecs de collecte ;
- les éventuels changements de structure d'une source ;
- les nouveaux doublons ;
- les sources ajoutées ou désactivées ;
- les informations à noter ;
- les axes à perfectionner ;
- les décisions et échéances.

Le système ne propose aucune conclusion automatique.

## 3. Fonctionnement de l'automatisation

### Collecte toutes les deux jours

La collecte sera déclenchée dans le cloud indépendamment des connexions à l'application. Deux options peuvent être retenues :

1. **Supabase Edge Functions + planificateur PostgreSQL** : solution intégrée et simple à administrer.
2. **GitHub Actions** : peu coûteuse, mais son horaire de début peut être différé par GitHub lorsque les machines sont sollicitées.

Pour réduire les risques de retard ou d'échec, la solution recommandée est un planificateur géré par le fournisseur cloud. GitHub Actions pourra servir de contrôle secondaire ou de mécanisme de secours après validation.

### Procédure de collecte

1. Charger uniquement les sources actives et autorisées.
2. Respecter les restrictions techniques et les conditions d'utilisation.
3. Télécharger les nouvelles données publiées depuis les flux RSS ou les API.
4. Extraire les champs disponibles sans modifier le contenu original :
   - titre ;
   - extrait disponible ;
   - auteur ;
   - source ;
   - date ;
   - lien ;
   - pays si fourni par la source.
5. Enregistrer « Non communiqué » pour toute donnée absente.
6. Calculer une empreinte technique à partir du lien canonique, du titre et d'autres métadonnées disponibles.
7. Détecter les informations déjà présentes sans écraser les publications originales.
8. Relier les publications correspondantes provenant de plusieurs sources.
9. Conserver les nouveaux éléments dans le flux des nouveautés.
10. Conserver tous les éléments déjà collectés dans les archives.
11. Enregistrer un journal de collecte avec date, heure, source, réussite ou échec.
12. Envoyer une notification en cas d'échec et un récapitulatif à une adresse définie par l'établissement.

Une collecte n'est jamais considérée comme réussie si au moins une étape obligatoire échoue. Une erreur peut concerner une source précise sans invalider automatiquement les autres sources.

### Duplication

Le système ne supprimera jamais une publication originale. Il pourra créer une relation entre plusieurs éléments si leurs liens ou métadonnées indiquent clairement le même événement.

Les relations resteront révisables par un humain. Une détection heuristique ne pourra pas transformer deux publications distinctes en une seule entrée.

### Sources

Les sources seront ajoutées une à une avec une validation humaine des conditions d'accès. Les flux RSS, API autorisées, publications officielles et pages publiques seront privilégiés.

Les réseaux sociaux et pages HTML n'auront pas de connecteur automatique présumé. Leur automatisation sera confirmée source par source après vérification technique et juridique.

## 4. Stockage des données

### Principes

- PostgreSQL relationnel pour les données structurées.
- Stockage objet pour les pièces jointes.
- Sauvegardes automatiques selon le fournisseur et le niveau d'offre.
- Sauvegarde externe recommandée avant mise en production.
- Export complet périodique proposé aux responsables.
- Suppression ou anonymisation selon la durée de conservation validée par l'établissement.
- Séparation des données publiques collectées et des observations internes confidentielles.

### Historique

Les éléments archivés ne sont pas écrasés. Chaque modification conserve une version, notamment pour :

- les notes de fiabilité ;
- les axes à perfectionner ;
- les statuts ;
- les affectations ;
- les décisions ;
- les commentaires ;
- les informations concurrentielles ;
- les sources.

### Durée de conservation

La durée exacte sera définie avec l'établissement avant la mise en production. Une durée provisoire pourra être fixée dans les paramètres, mais aucune donnée ne sera supprimée automatiquement avant cette validation.

## 5. Sécurité

### Mesures recommandées

- HTTPS obligatoire.
- Authentification par courriel, mot de passe fort ou fournisseur d'identité selon validation.
- Authentification à deux facteurs pour les comptes administrateurs.
- Rôles et droits accessibles au moindre privilège.
- Politiques PostgreSQL RLS sur les données internes.
- Connexion serveur obligatoire pour les opérations sensibles.
- Secrets stockés hors du dépôt, notamment dans les variables d'environnement du fournisseur.
- Pièces jointes limitées en taille, type et droits d'accès.
- Journal complet des actions administratives et qualifications importantes.
- Export limité aux rôles autorisés.
- Sauvegardes testées.
- Validation des entrées utilisateur côté serveur.
- Limitation du nombre de tentatives de connexion.
- Surveillance des erreurs et des accès sensibles.
- Politique de conservation, d'anonymisation et de suppression documentée.
- Contrat ou termes d'utilisation vérifiés pour chaque source automatique.

### Droit d'auteur et RGPD

Le stockage doit privilégier les métadonnées, extraits brefs autorisés et liens vers les publications, plutôt que la copie intégrale d'articles protégés.

Les informations de salarié et les observations terrain seront limitées au strict nécessaire. Le nom ou la fonction doit rester facultatif.

Une procédure de demande d'accès, de correction et de suppression devra être documentée avant la mise en production.

## 6. Budget réel estimé

Les prix ci-dessous sont des fourchettes de planification au 16 décembre 2026. Ils ne sont pas contractuels et devront être vérifiés sur les pages tarifaires des fournisseurs au moment de l'abonnement.

### Déploiement initial

| Poste | Solution gratuite | Solution payante probable | Estimation |
|---|---|---|---|
| Application web | Vercel / offre gratuite | Offre évolutive Vercel | 0 EUR jusqu'à dépassement des quotas |
| Base et authentification | Supabase / offre gratuite | Supabase Pro | 0 EUR au démarrage, environ 25 USD/mois ensuite |
| Domaine | Sous-domaine gratuit | Domaine .fr ou autre | 10 à 25 EUR/an |
| E-mail | Fournisseur SMTP disponible | Resend ou SMTP professionnel | 0 à 25 EUR/mois selon le volume |
| Stockage des pièces jointes | Inclus dans les quotas initiaux | Selon Supabase | Inconnu sans volume estimé |
| Sauvegarde externe | Export manuel | Sauvegarde automatisée ou service tiers | 0 à 20 EUR/mois |
| Certificat HTTPS | Inclus | Inclus | 0 EUR |
| Développement | Phase réalisée progressivement | Sous-traitance éventuelle | Dépend du besoin |

### Budget mensuel conseillé

| Niveau | Montant indicatif | Usage |
|---|---:|---|
| Test | 0 à 15 EUR/mois | Quotas gratuits, domaine inclus ou sous-domaine |
| Usage hôtelier léger | 25 à 60 EUR/mois | Supabase payant, domaine, e-mails et export |
| Usage hôtelier standard | 60 à 120 EUR/mois | Quotas plus élevés, sauvegardes renforcées, stockage |

Les frais supplémentaires possibles sont :

- nom de domaine ;
- dépassement de bande passante ;
- dépassement de stockage ;
- dépassement d'e-mails ;
- souscription à une API commerciale ;
- service professionnel de sauvegarde ;
- accompagnement administratif ;
- audit de sécurité ou de conformité ;
- coût d'une ressource humaine pour le développement.

Avant toute souscription payante, les quotas exacts et les conditions seront vérifiés.

## 7. Limites techniques

- Aucun site web ne garantit une collecte complète de l'environnement.
- Certains sites peuvent ne fournir aucun flux RSS et refuser les automatisations.
- Certains réseaux sociaux imposent des restrictions commerciales ou techniques.
- Les pages HTML peuvent changer de structure et rompre un connecteur.
- Les API peuvent être payantes, limitées ou supprimées.
- Les pages accessibles à un utilisateur connecté ne peuvent pas être collectées sans autorisation adaptée.
- Une collecte programmatique peut être retardée par le fournisseur cloud.
- Le système ne peut pas authentifier automatiquement la véracité d'une publication.
- Les doublons proches mais formulés différemment nécessitent une vérification humaine.
- Les archives dépendent des sauvegardes et du choix de durée de conservation.
- Une panne d'une source ne signifie pas que les autres sources sont indisponibles.
- Les prix des fournisseurs peuvent évoluer.
- Les outils gratuits peuvent avoir des quotas d'exécution, de stockage ou d'e-mail.
- Les fichiers joints peuvent être volumineux ou sensibles.
- Les textes protégés ne doivent pas être dupliqués intégralement.
- Une mauvaise configuration des droits d'accès peut exposer des données internes.
- Les notifications peuvent être filtrées comme courriers indésirables.

## 8. Alternatives comparées

| Solution | Avantages | Inconvénients | Verdict |
|---|---|---|---|
| Next.js + Supabase + Vercel | Moderne, maintenable, cloud, PostgreSQL, RLS, authentification intégrée | Plusieurs fournisseurs à administrer | **Recommandée** |
| WordPress avec extensions | Installation rapide, interface connue | Sécurité plus variable, plugins coûteux ou peu maintenus, automatisation moins structurée | Possible uniquement avec hébergement maîtrisé |
| Notion/Airtable + automatisation | Mise en place rapide | Historique, droits RGPD, stockage de fichiers et exports moins adaptés | Rejetée pour le système principal |
| Application locale | Contrôle maximal | Inaccessible hors établissement, sauvegardes et automatisation dépendantes d'un PC | Rejetée |
| Excel/SharePoint uniquement | Faible coût initial | Pas de véritable moteur de collecte, de journal fiable ni de RLS propre | Rejetée comme solution principale |
| Plateforme SaaS de veille | Rapide, sources intégrées | Coût récurrent, dépendance fournisseur, collecte peu configurable | À étudier si l'établissement souhaite externaliser |
| Solution sur mesure sans base cloud | Contrôle technique total | Serveur à administrer, sauvegardes, sécurité et disponibilité plus complexes | Recommandée seulement si l'hébergement interne est obligatoire |

## 9. Comparaison des possibilités d'hébergement

### Vercel + Supabase

**Avantages :**
- Déploiement rapide.
- HTTPS et domaine géré.
- Base PostgreSQL structurée.
- Authentification et droits accessibles.
- Coût initial faible.

**Inconvénients :**
- Dépendance à deux fournisseurs.
- Quotas gratuits à suivre.
- Nécessité de gérer les sauvegardes selon l'offre.

### Hébergement mutualisé

**Avantages :**
- Service potentiellement plus simple pour une petite structure.
- Coût parfois faible.

**Inconvénients :**
- Tâches planifiées moins standardisées.
- Performances variables.
- Sauvegardes selon l'offre.
- Mises à jour et sécurité plus lourdes.

### Hébergement interne

**Avantages :**
- Contrôle local des données.

**Inconvénients :**
- Serveur disponible 24 h/24.
- Maintenance, sauvegarde, mise à jour, HTTPS et sécurité à administrer.
- Coût matériel et humain supérieur.

## 10. Décision d'architecture proposée

**Retenir :** Next.js + Supabase PostgreSQL + Vercel + planificateur cloud + service d'e-mail.

Cette combinaison offre le meilleur compromis initial entre coût, simplicité d'administration, sécurité des données et maintien d'une automatisation hors de l'établissement.

La solution restera évolutive : les connecteurs pourront être ajoutés progressivement, chaque source ayant son propre statut, sa fréquence et son journal.

## 11. Critères de validation avant la Phase 2

Avant de commencer le développement, confirmer :

1. que les rôles administrateur, responsable, contributeur et lecture seule conviennent ;
2. la durée de conservation des données ;
3. le domaine ou sous-domaine à utiliser ;
4. l'adresse destinataire des notifications ;
5. les heures préférées pour les collectes ;
6. les listes initiales de sources autorisées ;
7. la présence ou non d'un compte fournisseur existant ;
8. l'utilisation d'un fournisseur d'identité professionnel ;
9. la destination des pièces jointes terrain ;
10. les limites financières mensuelles ;
11. les conditions d'accès aux sources sociales ou commerciales ;
12. l'utilisation éventuelle d'une API de veille payante.

## 12. Hors périmètre de cette phase

Cette phase ne réalise pas :

- la collecte d'articles ;
- l'intégration de flux RSS ;
- la création de comptes concurrents ;
- la rédaction de recommandations ;
- la notation automatique ;
- la création de décisions ;
- l'affichage de données fictives ;
- le développement des pages ;
- la mise en production.

Aucun chiffre du tableau de bord n'est encore affichable en production.

---

**Validation attendue :**

L'accord sur cette architecture doit précéder la Phase 2. Les modifications, si nécessaires, seront intégrées à ce document avant toute construction.
