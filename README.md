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

## Secret de session (optionnel)

Copier `.env.example` en `.env` et renseigner `SESSION_SECRET` (une longue chaîne aléatoire). Sans cette variable, un secret aléatoire est généré à chaque démarrage, et les sessions sont perdues au redémarrage.

Sans Docker, la variable doit être définie dans le terminal avant `npm start`.

## Accès

http://localhost:3000

La base `annonces.db` est créée et remplie automatiquement au premier démarrage.

## Comptes de test

| Identifiant | Mot de passe | Rôle  |
|-------------|--------------|-------|
| admin       | admin123     | admin |
| alice       | alice123     | user  |
| bob         | bob123       | user  |

Ces comptes sont créés par le seed. Pour les nouveaux comptes, le mot de passe doit faire au moins 8 caractères.

## Sécurité

Les corrections appliquées après l'audit sont décrites dans [SECURITE.md](SECURITE.md).
