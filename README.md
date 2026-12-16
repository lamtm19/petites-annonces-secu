# Petites annonces

Mini-site de petites annonces réalisé en Node.js (Express, EJS, SQLite).
On peut s'inscrire, se connecter, publier une annonce, consulter les annonces et rechercher par mot-clé. Un compte administrateur a accès à la liste des comptes.

## Lancer avec Docker

Docker Desktop doit être démarré.

```
docker compose up --build
```

## Lancer sans Docker

Node.js 20 ou plus requis.

```
npm install
npm start
```

## Accès

http://localhost:3000

La base `annonces.db` est créée et remplie automatiquement au premier démarrage.

## Comptes de test

| Identifiant | Mot de passe | Rôle  |
|-------------|--------------|-------|
| admin       | admin123     | admin |
| alice       | alice123     | user  |
| bob         | bob123       | user  |
