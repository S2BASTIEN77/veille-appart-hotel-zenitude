# Guide d'installation et d'utilisation

## 1. Installer le projet

1. Installer Node.js 20 ou supérieur.
2. Installer Docker Desktop.
3. Copier `.env.example` vers `.env.local`.
4. Remplacer tous les mots de passe temporaires.
5. Démarrer PostgreSQL :

```bash
docker compose up -d postgres
```

6. Préparer la base :

```bash
npx prisma migrate deploy
npx prisma generate
npm install
npm run dev
```

Ouvrir `http://localhost:3000`.

## 2. Ajouter une source

1. Ouvrir **Sources**.
2. Vérifier que les conditions d'utilisation autorisent la collecte.
3. Saisir le nom, l'adresse HTTPS, le type, la catégorie et le pays.
4. Enregistrer.
5. Utiliser **Collecter** pour tester la source.

Une source en échec doit être corrigée ou désactivée. Une collecte échoue clairement et ne remplace aucune archive.

## 3. Programmer une collecte toutes les deux jours

Dans le cloud Vercel, configurer une route Cron vers :

```text
/api/cron/collect
```

Avec le secret :

```text
Authorization: Bearer <CRON_SECRET>
```

Fréquence : toutes les 48 heures.

Cette programmation ne garantit pas que les conditions d'utilisation d'un site autorisent la collecte automatique. Vérifier chaque source séparément.

## 4. Utiliser les pages

- **Tableau de bord** : compte les données réellement enregistrées.
- **Veilles** : filtrent les informations par mots-clés, pays et externalité.
- **Concurrents** : ajoutent uniquement les établissements vérifiés.
- **Saisie terrain** : conserve les observations internes.
- **Archives** : conservent les publications et permettent la notation humaine.
- **Décisions** : créent les fiches prises exclusivement par un responsable.
- **Export** : produit un classeur Excel et permet l'impression PDF.

## 5. Noter une information

1. Ouvrir **Archives**.
2. Choisir **À noter** sur une information.
3. Attribuer 0, 0,5, 1, 1,5 ou 2 aux cinq critères.
4. Enregistrer.

Le total doit être compris entre 0 et 10. S'il manque un critère, le site affiche **À noter**.

## 6. Sauvegarder les données

Avec Docker :

```bash
docker compose exec postgres pg_dump -U zenitude zenitude_veille > sauvegarde.sql
```

Conserver les sauvegardes hors du serveur principal et tester régulièrement leur restauration.

## 7. Arrêter ou mettre à jour

```bash
docker compose down
docker compose pull
docker compose up -d --build
```

Ne jamais supprimer le volume `zenitude_postgres` pendant une mise à jour.
