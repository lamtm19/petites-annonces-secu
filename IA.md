# Utilisation de l'IA

## Entrée 0 – Planification (Claude, claude.ai, modèle Claude Opus 5.5)
- Date/heure : 16/12/2026 11:10
- Prompt exact : « Réalise ce projet final en suivant la consigne a la lettre. Pour le code redige les prompts à envoyer a Claude Code. Utilise Claude extension si besoin pour rédiger sur Google Docs ou autre. Et sert toi du support de cours. A chaque fin de message rédige moi un A FAIRE pour que je sache ce qu'il me reste à faire pour finir ce devoir » (+ consigne PDF et support de cours en pièces jointes)
- Réponse (résumé) : choix de la pile (Express/SQLite/EJS/Docker), plan des 5 phases, rédaction du prompt de build pour Claude Code.
- Pourquoi l'IA : journée chronométrée (build en 2 h 30). on voulait un plan clair des 5 phases et un prompt de build prêt vite. une recherche classique ne donne pas un plan adapté à cette consigne précise.
- Ce qu'on a adapté : on a vérifié le choix de pile avec la consigne (Node + Express + SQLite conseillé, comme LeoShop). on a relu le prompt avant de l'envoyer à Claude Code.
- Précautions : aucun secret ni mot de passe réel envoyé, seulement des comptes de test. En phase 3 on n'enverra pas le code de l'autre trinôme en entier à une IA, seulement de courts extraits.

## Entrée 0 bis – Création du dépôt GitHub (Claude, claude.ai + extension Claude in Chrome, modèle Claude Opus 5.5)
- Date/heure : 16/12/2026 12:12
- Prompt exact : « prends le controle de mon pc pour créer le depot Github »
- Réponse (résumé) : création du dépôt public lamtm19/petites-annonces-secu, vide (sans README/.gitignore/licence) pour éviter un conflit au premier push. La connexion à GitHub a été faite par moi, l'IA n'a pas eu le mot de passe.
- Pourquoi l'IA : gagner du temps pendant que Claude Code finissait le build.
- Ce qu'on a adapté : rien, on a vérifié le dépôt créé à la main.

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

**Pourquoi l'IA :** coder toute l'app dans le temps imparti. on connaissait déjà la pile grâce à LeoShop, donc on pouvait relire et comprendre le code produit.

**Ce qu'on a adapté :** on a relu le code route par route pour pouvoir l'expliquer à l'oral. on a vérifié les tests curl. docker n'avait pas été testé, donc on a demandé une vérification dans un 2e prompt.

## Entrée 2

**Date/heure :** 16/12/2026 12:51

**Outil et modèle :** Claude Code (extension VS Code), modèle Claude Opus 5.5 (claude-opus-5-5)

**Prompt :**

```
phase 1 suite. docker desktop est lancé.

1. vérifie que le démon tourne (docker info). lance `docker compose up --build -d`, attends le démarrage puis teste avec curl : GET /annonces (200), connexion alice, /admin refusé pour alice. montre moi les logs du conteneur. puis `docker compose down`. si ça plante, dis moi l'erreur exacte et corrige seulement ce qui bloque le lancement (rien d'autre).

2. dans IA.md, ajoute ces 2 entrées AVANT l'entrée 1, tel quel :

## Entrée 0 – Planification (Claude, claude.ai, modèle Claude Opus 5.5)
- Date/heure : 16/12/2026 11:10
- Prompt exact : « Réalise ce projet final en suivant la consigne a la lettre. Pour le code redige les prompts à envoyer a Claude Code. Utilise Claude extension si besoin pour rédiger sur Google Docs ou autre. Et sert toi du support de cours. A chaque fin de message rédige moi un A FAIRE pour que je sache ce qu'il me reste à faire pour finir ce devoir » (+ consigne PDF et support de cours en pièces jointes)
- Réponse (résumé) : choix de la pile (Express/SQLite/EJS/Docker), plan des 5 phases, rédaction du prompt de build pour Claude Code.
- Pourquoi l'IA : gain de temps sur une journée chronométrée ; la doc et le cours restent notre référence pour vérifier.
- Ce qu'on a adapté :
- Précautions : aucun secret ni mot de passe réel envoyé, seulement des comptes de test. En phase 3 on n'enverra pas le code de l'autre trinôme en entier à une IA, seulement de courts extraits.

## Entrée 0 bis – Création du dépôt GitHub (Claude, claude.ai + extension Claude in Chrome, modèle Claude Opus 5.5)
- Date/heure : 16/12/2026 12:12
- Prompt exact : « prends le controle de mon pc pour créer le depot Github »
- Réponse (résumé) : création du dépôt public lamtm19/petites-annonces-secu, vide (sans README/.gitignore/licence) pour éviter un conflit au premier push. La connexion à GitHub a été faite par moi, l'IA n'a pas eu le mot de passe.
- Pourquoi l'IA : gagner du temps pendant que Claude Code finissait le build.
- Ce qu'on a adapté : rien, on a vérifié le dépôt créé à la main.

3. ajoute aussi l'entrée pour ce prompt-ci comme d'habitude.

4. dans README.md, ajoute juste sous "Lancer avec Docker" : "Docker Desktop doit être démarré." et sous "Lancer sans Docker" remplace "Node.js 20 requis." par "Node.js 20 ou plus requis.".

5. commit "phase 1 : docker vérifié + IA.md" puis :
git remote add origin https://github.com/lamtm19/petites-annonces-secu.git
git branch -M main
git push -u origin main
si le push demande une connexion, arrête toi et dis le moi.

6. donne moi le résultat de chaque étape, et confirme avec `git ls-files` qu'aucun .db ni node_modules n'est poussé.
```

**Résumé de la réponse :**

Le démon Docker ne répondait pas au départ : aucun processus Docker ne tournait. Claude Code a lancé Docker Desktop, puis `docker compose up --build -d`. Le build a échoué à `npm install` : `better-sqlite3` n'a pas de binaire précompilé pour Node 20 sous Linux et l'image `node:20-slim` n'a ni Python ni compilateur (`gyp ERR! find Python`). Seule correction : installation de `python3 make g++` dans le Dockerfile. Après la reconstruction, tests curl réussis dans le conteneur (GET /annonces 200, connexion alice 302, /admin 403 pour alice), logs affichés, puis `docker compose down`. Ajout des entrées 0, 0 bis et 2 dans IA.md, mise à jour du README, commit et push vers GitHub.

**Fichiers modifiés :** Dockerfile, IA.md, README.md

**Pourquoi l'IA :** l'erreur de build docker (gyp / Python introuvable pour better-sqlite3) n'était pas claire pour nous. l'IA a trouvé la cause plus vite qu'une recherche sur Stack Overflow.

**Ce qu'on a adapté :** on a gardé une correction minimale (ajout de python3, make, g++ dans le Dockerfile) et rien d'autre. le push a été fait par nous, car la connexion GitHub est personnelle.

## Entrée 3

**Date/heure :** 16/12/2026 13:55

**Outil et modèle :** Claude Code (extension VS Code), modèle Claude Opus 5.5 (claude-opus-5-5)

**Prompt :**

```
dans IA.md, remplis les lignes vides "Pourquoi l'IA :" et "Ce qu'on a adapté :" avec ces textes, tel quel. ne touche à rien d'autre dans le fichier.

entrée 0 :
- Pourquoi l'IA : journée chronométrée (build en 2 h 30). on voulait un plan clair des 5 phases et un prompt de build prêt vite. une recherche classique ne donne pas un plan adapté à cette consigne précise.
- Ce qu'on a adapté : on a vérifié le choix de pile avec la consigne (Node + Express + SQLite conseillé, comme LeoShop). on a relu le prompt avant de l'envoyer à Claude Code.

entrée 0 bis : déjà remplie, n'y touche pas.

entrée 1 :
- Pourquoi l'IA : coder toute l'app dans le temps imparti. on connaissait déjà la pile grâce à LeoShop, donc on pouvait relire et comprendre le code produit.
- Ce qu'on a adapté : on a relu le code route par route pour pouvoir l'expliquer à l'oral. on a vérifié les tests curl. docker n'avait pas été testé, donc on a demandé une vérification dans un 2e prompt.

entrée 2 :
- Pourquoi l'IA : l'erreur de build docker (gyp / Python introuvable pour better-sqlite3) n'était pas claire pour nous. l'IA a trouvé la cause plus vite qu'une recherche sur Stack Overflow.
- Ce qu'on a adapté : on a gardé une correction minimale (ajout de python3, make, g++ dans le Dockerfile) et rien d'autre. le push a été fait par nous, car la connexion GitHub est personnelle.

ajoute aussi l'entrée 3 pour ce prompt-ci, avec :
- Pourquoi l'IA : gagner du temps sur la mise en forme de la traçabilité. les textes ont été rédigés avec Claude (claude.ai, Claude Opus 5.5).
- Ce qu'on a adapté : textes relus et validés par le trinôme avant le commit.

puis commit "IA.md : justifications" et git push. donne moi le résultat du push.
```

**Résumé de la réponse :**

Remplissage des lignes « Pourquoi l'IA » et « Ce qu'on a adapté » des entrées 0, 1 et 2 avec les textes fournis, ajout de cette entrée 3, commit « IA.md : justifications » et push vers GitHub.

**Fichiers modifiés :** IA.md

**Pourquoi l'IA :** gagner du temps sur la mise en forme de la traçabilité. les textes ont été rédigés avec Claude (claude.ai, Claude Opus 5.5).

**Ce qu'on a adapté :** textes relus et validés par le trinôme avant le commit.

## Entrée 4

**Date/heure :** 16/12/2026 15:05

**Outil et modèle :** Claude Code (extension VS Code), modèle Claude Opus 5.5 (claude-opus-5-5)

**Prompt :**

```
phase 4 : corrections après l'audit reçu. gel du dépôt à 16h00 donc on va vite et on fait solide. une correction = un test avant (montre que la faille marche), le fix, un test après, une entrée dans SECURITE.md, un commit + git push. si une étape casse l'app, tu reviens en arrière et tu passes à la suivante.

crée SECURITE.md (titre "Journal de sécurisation") avec pour chaque correction : la faille + gravité, d'où elle vient (audit reçu ou "trouvée par nous, non vue par l'audit"), le fichier/ligne avant, ce qu'on a changé, la preuve avant/après (commande curl + résultat).

1. injection sql (audit : ' OR 1=1 --) : toutes les requêtes de app.js passent en requêtes préparées avec ? (db.prepare(...).get(a, b)). prix converti avec Number(). avant/après : connexion avec username=admin' -- et un mot de passe faux.

2. mots de passe (audit : stockés en clair + affichés sur /admin) : utilise bcryptjs (pas bcrypt, pour ne pas avoir de compilation dans docker), coût 12. hachage à l'inscription et dans seed.js, bcrypt.compare à la connexion. retire la colonne mot de passe de la page admin et de la requête. supprime annonces.db en local pour que le seed se refasse. avant/après : contenu de /admin et un SELECT password dans la base.

3. xss (non vue par l'audit) : remplace tous les <%- %> d'affichage de données par <%= %> (garde <%- include(...) %>). avant/après : publier une annonce avec le titre <script>alert(1)</script> et montrer le html renvoyé.

4. config (audit : secret en dur ligne 17, cookie sans HttpOnly/SameSite, CSP/X-Frame-Options/X-Content-Type-Options manquants, X-Powered-By) :
- secret = process.env.SESSION_SECRET ou, s'il n'existe pas, crypto.randomBytes(32).toString('hex') généré au démarrage. ajoute .env.example avec SESSION_SECRET= et .env dans .gitignore
- cookie : httpOnly: true, sameSite: 'strict', secure: false (on est en http local, mets un commentaire qui dit de passer à true en https)
- helmet avec sa CSP par défaut, et app.disable('x-powered-by')
- vérifie que le css s'affiche toujours avec la CSP
avant/après : curl -I sur /annonces et le Set-Cookie de /connexion.

5. erreurs bavardes (audit) : middleware d'erreur à la fin qui log l'erreur côté serveur et renvoie juste "Une erreur est survenue" en 500. ajoute ENV NODE_ENV=production dans le Dockerfile. avant/après : GET /annonces/abc.

6. force brute + mdp faible (audit) : express-rate-limit sur POST /connexion (5 essais / 15 min par ip, message clair). à l'inscription, mot de passe de 8 caractères minimum sinon message d'erreur. log des connexions ratées avec console.log (username + ip + date, jamais le mot de passe). avant/après : 6 connexions ratées de suite, et inscription avec "tom".

7. seulement si tout le reste est fait et poussé : csrf avec csrf-csrf (token caché _csrf dans les formulaires publier, connexion, inscription). avant/après : POST /publier sans token = 403.

à la fin :
- npm audit (0 vulnérabilité attendue), docker compose up --build -d puis les tests de base (liste, connexion alice, publication, /admin 403 pour alice et 200 pour admin), puis docker compose down
- mets à jour README.md si besoin (mot de passe des comptes de test inchangés : admin123, alice123, bob123 — ils font moins de 8 caractères mais ils sont créés par le seed, laisse les)
- vérifie que le pdf de l'audit reçu est bien dans le dossier audit/ du dépôt (fais git pull d'abord). s'il n'y est pas, dis le moi
- entrée dans IA.md pour ce prompt (pourquoi l'IA / ce qu'on a adapté laissés vides)
- donne moi un tableau récap : correction, fait ou pas, résultat du test après, hash du commit
```

**Résumé de la réponse :**

Les 7 corrections ont été faites, chacune avec un test avant (faille démontrée), la correction, un test après, une entrée dans SECURITE.md et un commit. Le push n'a pas pu être fait par Claude Code (pas d'identifiants GitHub dans son terminal), il est fait par nous.

1. Requêtes SQL préparées.
2. bcryptjs coût 12 et mots de passe retirés de /admin.
3. `<%= %>` dans les vues.
4. Secret de session par variable d'environnement, cookie SameSite=Strict, helmet, X-Powered-By désactivé.
5. Gestionnaire d'erreur générique et NODE_ENV=production. `/annonces/abc` ne plantait plus après la correction 1, donc la preuve utilise un POST incomplet.
6. Limite de 5 échecs de connexion par IP sur 15 min (seuls les échecs comptent), 8 caractères minimum à l'inscription, log des échecs.
7. CSRF avec csrf-csrf et cookie-parser.

npm audit : 0 vulnérabilité. Tests Docker OK. README mis à jour (secret de session, règle des 8 caractères, lien vers SECURITE.md). Le dossier audit/ n'existe pas dans le dépôt.

**Fichiers créés ou modifiés :** app.js, seed.js, views/annonce.ejs, views/annonces.ejs, views/admin.ejs, views/publier.ejs, views/connexion.ejs, views/inscription.ejs, Dockerfile, docker-compose.yml, .gitignore, .dockerignore, .env.example, package.json, package-lock.json, README.md, SECURITE.md, IA.md

**Pourquoi l'IA :** appliquer vite les corrections du cours (requêtes préparées, bcrypt, helmet, csrf-csrf, rate limit) sur toute l'app avant le gel de 16h, avec un test avant/après pour chacune.

**Ce qu'on a adapté :** on a imposé l'ordre par gravité et un commit par correction. on a accepté 3 ajustements proposés par l'IA après les avoir compris : bcryptjs au lieu de bcrypt (pas de compilation dans docker), limite d'essais qui compte seulement les échecs (sinon toute la classe derrière la même ip serait bloquée), preuve de la correction 5 sur un POST sans champ.

## Entrée 5

**Date/heure :** 16/12/2026 15:16

**Outil et modèle :** Claude Code (extension VS Code), modèle Claude Opus 5.5 (claude-opus-5-5)

**Prompt :**

```
dernières retouches avant le gel, petites et ciblées :

1. SECURITE.md, correction 7 (csrf) : origine = "trouvée par nous, non vue par l'audit". vérifie que la correction 3 (xss) a bien la même origine.

2. helmet : désactive seulement la directive upgrade-insecure-requests (upgradeInsecureRequests: null dans contentSecurityPolicy.directives, en gardant le reste par défaut). teste que /annonces et /style.css répondent 200 et que la CSP est toujours présente. ajoute une ligne dans SECURITE.md sous la correction 4 pour expliquer pourquoi (site en http local, sinon le css et les formulaires cassent si on ouvre le site par une ip).

3. ajoute à la fin de SECURITE.md une section "Avec plus de temps" : stockage des sessions en base au lieu du MemoryStore, HTTPS + cookie secure + HSTS, 2FA, une CI GitHub Actions qui bloque si npm audit trouve une faille.

4. IA.md : entrée pour ce prompt. et dans l'entrée 4, remplis :
- Pourquoi l'IA : appliquer vite les corrections du cours (requêtes préparées, bcrypt, helmet, csrf-csrf, rate limit) sur toute l'app avant le gel de 16h, avec un test avant/après pour chacune.
- Ce qu'on a adapté : on a imposé l'ordre par gravité et un commit par correction. on a accepté 3 ajustements proposés par l'IA après les avoir compris : bcryptjs au lieu de bcrypt (pas de compilation dans docker), limite d'essais qui compte seulement les échecs (sinon toute la classe derrière la même ip serait bloquée), preuve de la correction 5 sur un POST sans champ.

5. git add audit/Audit_1.pdf et le reste, un seul commit "phase 4 : audit reçu + retouches finales". ne fais pas de push, je le fais moi.
```

**Résumé de la réponse :**

- Origine de la correction 7 mise à « trouvée par nous, non vue par l'audit ». La correction 3 avait déjà cette origine.
- Directive CSP `upgrade-insecure-requests` désactivée dans helmet, le reste de la CSP par défaut est gardé. Tests : /annonces 200, /style.css 200, CSP toujours présente sans cette directive, connexion OK. Une ligne d'explication est ajoutée sous la correction 4.
- Section « Avec plus de temps » ajoutée à SECURITE.md.
- Lignes de l'entrée 4 remplies et entrée 5 ajoutée.
- Le fichier audit/Audit_1.pdf n'était pas dans le dossier du projet. Le commit est donc fait par nous après l'ajout du PDF.

**Fichiers modifiés :** app.js, SECURITE.md, IA.md

**Pourquoi l'IA :**

**Ce qu'on a adapté :**
