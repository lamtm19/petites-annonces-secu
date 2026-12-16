# Journal de sécurisation

Chaque correction suit le même déroulé : test qui montre la faille, correction, même test après correction, commit.

## 1. Injection SQL

- **Gravité :** critique (connexion à n'importe quel compte, dont admin, sans mot de passe ; lecture et modification de la base)
- **Origine :** audit reçu (`' OR 1=1 --`)
- **Avant :** `app.js`, toutes les requêtes construites par concaténation, lignes 37, 41, 51, 78, 83 et 90. Exemple ligne 51 :
  ```js
  db.prepare("SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'").get();
  ```
- **Correction :** toutes les requêtes passent en requêtes préparées avec `?`, et les valeurs sont passées à part (`.get(username, password)`). Le prix est converti avec `Number(prix)`. Pour la recherche, les `%` du `LIKE` sont ajoutés côté JavaScript : `.all('%' + q + '%', '%' + q + '%')`.
- **Preuve :**
  ```
  curl -c c.txt --data-urlencode "username=admin' --" --data-urlencode "password=faux" http://localhost:3000/connexion
  ```
  - Avant : `302 -> /annonces`, puis la page affiche `Bonjour admin` et le lien `Admin` : connecté en admin avec un faux mot de passe.
  - Après : `200`, la page affiche `Identifiants incorrects`.
  - Non-régression : connexion d'alice (302), publication (302 vers /annonces/5), détail (200) et recherche « livres » (1 résultat) fonctionnent. La recherche `' OR 1=1 --` renvoie 0 résultat.

## 2. Mots de passe stockés en clair et affichés sur /admin

- **Gravité :** élevée (une fuite de la base ou un accès à /admin donne tous les mots de passe, souvent réutilisés ailleurs)
- **Origine :** audit reçu
- **Avant :**
  - `seed.js`, lignes 23-25 : comptes insérés avec le mot de passe en clair (`'admin', 'admin123'`).
  - `app.js`, ligne 41 : inscription qui stocke `password` tel quel.
  - `app.js`, ligne 51 : connexion qui compare le mot de passe en SQL (`AND password = ?`).
  - `app.js`, ligne 98 et `views/admin.ejs` : la colonne `password` est lue et affichée.
- **Correction :**
  - Utilisation de `bcryptjs`, coût 12. Hachage avec `bcrypt.hashSync(password, 12)` à l'inscription et dans `seed.js`.
  - La connexion cherche l'utilisateur par son identifiant, puis vérifie avec `bcrypt.compareSync(password, user.password)`.
  - La requête admin devient `SELECT id, username, role FROM users`, et la colonne « Mot de passe » est retirée de la vue.
  - `annonces.db` est supprimée pour que le seed se refasse avec des hachés.
  - `bcryptjs` est en JavaScript pur, donc rien à compiler dans Docker.
- **Preuve :**
  - `/admin` connecté en admin (`curl -b admin.txt http://localhost:3000/admin`) :
    - Avant : `<th>Mot de passe</th>` … `<td>admin</td><td>admin123</td>`, `<td>alice</td><td>alice123</td>`, `<td>bob</td><td>bob123</td>`
    - Après : seulement `ID | Identifiant | Rôle`, aucun mot de passe.
  - Base (`SELECT username, password FROM users`) :
    - Avant : `admin | admin123`, `alice | alice123`, `bob | bob123`
    - Après : `admin | $2b$12$ihblWF9nQbDr…`, `alice | $2b$12$AgKYvcxTgj.e…`, `bob | $2b$12$LyhUiuVkxtjZ…`
  - Non-régression :
    - connexion admin : 302 ;
    - inscription puis connexion d'un nouveau compte : 302 / 302 ;
    - mauvais mot de passe : « Identifiants incorrects ».

## 3. XSS stockée (titre et description des annonces)

- **Gravité :** élevée. Un script publié dans une annonce s'exécute chez tous les visiteurs, admin compris. Il peut faire des actions à leur place ou modifier la page.
- **Origine :** trouvée par nous, non vue par l'audit
- **Avant :** affichage brut, sans échappement, avec `<%- %>` :
  - `views/annonce.ejs`, ligne 3 : `<%- annonce.titre %>`
  - `views/annonce.ejs`, ligne 5 : `<%- annonce.description %>`
  - `views/annonces.ejs`, ligne 9 : `<%- a.titre %>`
- **Correction :** remplacement par `<%= %>`, qui échappe le HTML (`<` devient `&lt;`). Seuls les `<%- include(...) %>` gardent `<%-`, car ils insèrent nos propres gabarits.
- **Preuve :**
  ```
  curl -b alice.txt --data-urlencode "titre=<script>alert(1)</script>" -d "description=test xss&prix=1" http://localhost:3000/publier
  curl http://localhost:3000/annonces/5
  ```
  - Avant : `<h1><script>alert(1)</script></h1>` et, dans la liste, `<a href="/annonces/5"><script>alert(1)</script></a>`. Le script est exécuté.
  - Après : `<h1>&lt;script&gt;alert(1)&lt;/script&gt;</h1>`. Le texte est affiché, pas exécuté.

## 4. Configuration : secret de session, cookie, en-têtes HTTP

- **Gravité :** moyenne. Avec le secret en dur (visible sur le dépôt public), on peut forger un cookie de session valide. Sans en-têtes, l'app est exposée au clickjacking et au MIME sniffing. L'en-tête X-Powered-By révèle la techno utilisée.
- **Origine :** audit reçu (secret en dur ligne 17, cookie sans HttpOnly/SameSite, CSP / X-Frame-Options / X-Content-Type-Options manquants, X-Powered-By)
- **Avant :**
  - `app.js`, ligne 17 : `secret: 'petitesannonces2026'`.
  - Aucune option de cookie.
  - Pas de helmet.
- **Correction :**
  - Le secret vient de `process.env.SESSION_SECRET`. Si la variable n'existe pas, un secret aléatoire est généré au démarrage avec `crypto.randomBytes(32).toString('hex')`. Les sessions sont alors perdues à chaque redémarrage, ce qui est acceptable ici.
  - Ajout de `.env.example` (`SESSION_SECRET=`). `.env` est ajouté dans `.gitignore` et `.dockerignore`.
  - `docker-compose.yml` transmet `SESSION_SECRET` (lu depuis `.env` s'il existe).
  - Cookie : `httpOnly: true`, `sameSite: 'strict'`, `secure: false`, avec un commentaire indiquant de passer à `true` en https.
  - `app.use(helmet())` avec sa CSP par défaut, et `app.disable('x-powered-by')`.
  - Le CSS (`/style.css`, même origine) est toujours chargé : la CSP autorise `style-src 'self'`.
  - Retouche : la directive `upgrade-insecure-requests` de la CSP est désactivée (`upgradeInsecureRequests: null`), le reste de la CSP par défaut est gardé. Le site est servi en http local. Ouvert par une IP (`http://192.168.x.x:3000`), le navigateur demandait le CSS et l'envoi des formulaires en https, ce qui cassait l'affichage et les formulaires. À réactiver quand le site passera en https.
- **Preuve :**
  ```
  curl -I http://localhost:3000/annonces
  curl -i -d "username=alice&password=alice123" http://localhost:3000/connexion
  ```
  - Avant :
    - `X-Powered-By: Express` ;
    - aucun en-tête de sécurité ;
    - `Set-Cookie: connect.sid=…; Path=/; HttpOnly`. HttpOnly était déjà mis par défaut par express-session, mais il n'y avait pas de SameSite.
  - Après :
    - plus de `X-Powered-By` ;
    - `Content-Security-Policy: default-src 'self';…;frame-ancestors 'self';object-src 'none';script-src 'self';…`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, etc. ;
    - `Set-Cookie: connect.sid=…; Path=/; HttpOnly; SameSite=Strict`.
  - `GET /style.css` : `200`, `text/css`. Connexion et publication toujours OK.

## 5. Messages d'erreur trop détaillés

- **Gravité :** faible à moyenne. La pile d'appels montre au visiteur le type de base (SqliteError), les noms de colonnes, les chemins complets du serveur, les bibliothèques et les numéros de ligne. Ces informations aident à préparer une attaque.
- **Origine :** audit reçu
- **Avant :** aucun gestionnaire d'erreur dans `app.js`, donc Express affichait la pile complète. Le `Dockerfile` ne définissait pas `NODE_ENV`, donc l'app tournait en mode développement.
- **Correction :**
  - Middleware d'erreur à la fin de `app.js` : il écrit l'erreur dans les logs serveur (`console.error(err)`) et renvoie seulement `Une erreur est survenue` avec un code 500.
  - Ajout de `ENV NODE_ENV=production` dans le `Dockerfile`.
- **Preuve :**
  - L'audit utilisait `GET /annonces/abc`. Depuis la correction 1 (requête préparée), cette URL ne provoque plus d'erreur SQL et renvoie `404 Annonce introuvable`. Le test avant/après utilise donc deux requêtes qui provoquaient encore une erreur 500 :
    ```
    curl -b alice.txt -d "description=x&prix=1" http://localhost:3000/publier     (sans titre)
    curl -d "username=alice" http://localhost:3000/connexion                       (sans mot de passe)
    ```
  - Avant : HTTP 500 avec `<pre>SqliteError: NOT NULL constraint failed: annonces.titre<br> at C:\Users\…\TP Final\app.js:90:109<br> at Layer.handle … node_modules\express\lib\router\layer.js …`. Même chose avec `Error: Illegal arguments: undefined, string at Object.compareSync (…node_modules\bcryptjs…)`.
  - Après : HTTP 500 avec seulement `Une erreur est survenue`. L'erreur détaillée n'apparaît que dans les logs du serveur. `GET /annonces/abc` renvoie `404 Annonce introuvable`.

## 6. Force brute sur la connexion et mots de passe faibles

- **Gravité :** moyenne. Sans limite d'essais, on peut tester des milliers de mots de passe. Les mots de passe courts sont acceptés, et aucune trace des tentatives n'est gardée.
- **Origine :** audit reçu
- **Avant :**
  - `app.js`, route `POST /connexion` : aucune limite d'essais.
  - Route `POST /inscription` : aucun contrôle du mot de passe.
  - Aucun log des échecs de connexion.
- **Correction :**
  - `express-rate-limit` sur `POST /connexion` : 5 échecs par IP sur 15 minutes. Au-delà, réponse 429 avec le message « Trop de tentatives de connexion. Réessayez dans 15 minutes. ».
  - Un échec de connexion renvoie maintenant le code 401. Avec `skipSuccessfulRequests: true`, seuls les échecs comptent : des utilisateurs qui se connectent normalement derrière la même IP (réseau de l'école) ne sont pas bloqués.
  - À l'inscription, le mot de passe doit faire au moins 8 caractères, sinon le message « Le mot de passe doit faire au moins 8 caractères. » s'affiche. Ce contrôle évite aussi l'erreur 500 quand le mot de passe est absent.
  - Chaque échec de connexion est écrit dans les logs : `Connexion échouée : utilisateur "alice", ip ::1, le 2026-12-16T14:08:22.967Z`. Le mot de passe n'apparaît jamais.
  - Les comptes de test créés par le seed (`bob123` fait 6 caractères) sont gardés tels quels : le contrôle s'applique seulement à l'inscription.
- **Preuve :**
  ```
  for i in 1 2 3 4 5 6; do curl -s -d "username=alice&password=faux$i" http://localhost:3000/connexion; done
  curl -d "username=tom2&password=tom" http://localhost:3000/inscription
  ```
  - Avant :
    - les 6 essais renvoient `200 Identifiants incorrects`, sans aucun blocage ;
    - rien dans les logs ;
    - l'inscription `tom` / `tom` est acceptée (302), puis la connexion avec `tom` / `tom` marche.
  - Après :
    - essais 1 à 5 : `401 Identifiants incorrects` ;
    - essai 6 : `429 Trop de tentatives de connexion. Réessayez dans 15 minutes.` Un 7e essai avec le bon mot de passe est lui aussi bloqué (429) ;
    - 5 lignes `Connexion échouée : …` dans les logs, sans mot de passe ;
    - l'inscription avec le mot de passe `tom` affiche « Le mot de passe doit faire au moins 8 caractères. », alors que `tompass123` est accepté (302).

## 7. CSRF (falsification de requête intersite)

- **Gravité :** moyenne. Un site tiers peut faire envoyer un formulaire par le navigateur d'un utilisateur connecté, par exemple pour publier une annonce à sa place. Le cookie `SameSite=Strict` de la correction 4 limite déjà ce risque. Le jeton ajoute une seconde protection qui ne dépend pas du navigateur.
- **Origine :** trouvée par nous, non vue par l'audit
- **Avant :** les formulaires `views/publier.ejs`, `views/connexion.ejs` et `views/inscription.ejs` n'avaient pas de jeton. `POST /publier` acceptait toute requête qui portait le cookie de session.
- **Correction :**
  - `csrf-csrf` (double submit cookie) et `cookie-parser`.
  - Le jeton est lié à l'identifiant de session et signé avec le secret de session. Il est vérifié sur toutes les requêtes POST (`app.use(doubleCsrfProtection)`).
  - Champ caché `<input type="hidden" name="_csrf" value="<%= csrfToken %>">` dans les 3 formulaires. Le jeton est généré par le middleware `avecCsrf` sur les routes de ces formulaires.
  - Cookie du jeton : `httpOnly`, `sameSite: 'strict'`, `secure: false` (commentaire pour passer à `true` en https). Le nom `x-csrf-token` est utilisé à la place du nom par défaut `__Host-…`, qui exige https.
  - Un jeton absent ou faux renvoie `403 Formulaire expiré ou invalide, rechargez la page.`
- **Preuve :**
  ```
  curl -b alice.txt -d "titre=CSRF&description=publiee sans token&prix=1" http://localhost:3000/publier
  ```
  - Avant : `302 -> /annonces/7`. L'annonce est publiée sans jeton.
  - Après : `403 Formulaire expiré ou invalide, rechargez la page.` Avec un jeton faux (`_csrf=abc`), on obtient aussi 403. Avec le jeton lu dans la page `/publier` : `302 -> /annonces/8`.
  - Non-régression avec jeton : inscription (302), connexion (302), déconnexion puis reconnexion admin (302), `/admin` (200). Le contrôle des 8 caractères marche toujours.

## Avec plus de temps

- Stocker les sessions en base (par exemple dans SQLite) au lieu du MemoryStore. Le MemoryStore perd les sessions au redémarrage, sa mémoire grossit sans limite, et il ne marche pas avec plusieurs processus.
- Servir le site en HTTPS, avec le cookie `secure: true` (session et jeton CSRF), HSTS et la directive `upgrade-insecure-requests` réactivée.
- Ajouter une double authentification (2FA, par exemple TOTP), au moins pour le compte admin.
- Mettre en place une CI GitHub Actions qui lance `npm audit` à chaque push et bloque si une faille est trouvée.
