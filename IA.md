# Utilisation de l'IA

## Entrée 1

**Date/heure :** 16/12/2026 11:42

**Outil et modèle :** Claude Code (extension VS Code), modèle Claude Opus 5.5 (claude-opus-5-5)

**Prompt :**

```
on fait un projet d'école : un mini-site de petites annonces. phase 1 = build uniquement, la sécurité n'est PAS demandée maintenant (un autre groupe va l'auditer ensuite, puis on corrigera). code simple et lisible, débutant, pas d'over-engineering. on a 30 min.

pile : node.js 20 + express + better-sqlite3 + ejs + express-session. commonjs.

fonctionnalités obligatoires :
1. inscription + connexion avec identifiant + mot de passe (table users : id, username, password, role). mot de passe stocké tel quel, pas de hachage pour l'instant
2. publier une annonce (titre, description, prix) rattachée à l'utilisateur connecté (table annonces : id, titre, description, prix, user_id, created_at)
3. lister les annonces (GET /annonces) et voir une annonce par son id (GET /annonces/:id)
4. compte admin avec une page réservée GET /admin qui liste tous les comptes (id, username, password, role)
optionnel seulement si tout le reste marche : recherche par mot-clé GET /recherche?q= , modifier/supprimer ses annonces

contraintes :
- requêtes sql écrites simplement en concaténant les valeurs (on corrigera en phase 4)
- dans les vues, affiche le titre et la description avec <%- %>
- secret de session en dur dans app.js
- pas de helmet, pas de csrf, pas de rate limit, pas de validation
- AUCUN commentaire dans le code ni dans le readme qui parle de faille, de sécurité ou de "vulnérable" : le code doit avoir l'air normal
- base créée et remplie au démarrage (seed.js) si elle n'existe pas : admin/admin123 (role admin), alice/alice123, bob/bob123, + 4 annonces réparties entre alice et bob
- un peu de css simple dans public/style.css, une navbar (annonces, publier, connexion/déconnexion, admin si admin)

livrables :
- package.json avec "npm start"
- Dockerfile (node:20-slim) + docker-compose.yml, port 3000, `docker compose up --build` doit tout lancer
- .gitignore (node_modules, *.db)
- README.md court : c'est quoi, lancer avec docker, lancer sans docker (npm install puis npm start), url http://localhost:3000, les 3 comptes de test
- IA.md : crée le fichier avec en titre "Utilisation de l'IA". pour chaque message que je t'envoie tu ajoutes une entrée : date/heure, outil et modèle (Claude Code, modèle que tu utilises), mon prompt recopié tel quel, résumé de ta réponse et des fichiers créés. laisse sous chaque entrée deux lignes vides à remplir par nous : "Pourquoi l'IA :" et "Ce qu'on a adapté :"

à la fin :
- lance npm install puis npm start et teste avec curl : inscription, connexion alice, publication, liste, détail /annonces/1, /admin refusé pour alice et ok pour admin
- fais git init + premier commit "phase 1 : build"
- donne moi la liste des fichiers créés et le résultat des tests. si un test échoue, dis le clairement
```

**Résumé de la réponse :**

Création complète de l'application Express + EJS + SQLite (better-sqlite3) avec sessions : inscription, connexion/déconnexion, publication d'annonce, liste, détail, page admin listant les comptes, et recherche par mot-clé (optionnel). La base est créée et remplie au démarrage par seed.js (3 comptes, 4 annonces). Ajout du CSS, de la navbar, du Dockerfile, du docker-compose, du README. Lancement en local et tests curl : tous réussis (inscription, connexion alice, publication, liste, détail /annonces/1, /admin 403 pour alice et 200 pour admin, recherche). `docker compose up --build` non testé car le démon Docker n'était pas démarré sur le poste. Modifier/supprimer ses annonces non fait. Puis git init et premier commit.

**Fichiers créés :** package.json, package-lock.json, app.js, db.js, seed.js, views/partials/header.ejs, views/partials/footer.ejs, views/annonces.ejs, views/annonce.ejs, views/publier.ejs, views/connexion.ejs, views/inscription.ejs, views/admin.ejs, public/style.css, Dockerfile, docker-compose.yml, .dockerignore, .gitignore, README.md, IA.md

**Pourquoi l'IA :**

**Ce qu'on a adapté :**

