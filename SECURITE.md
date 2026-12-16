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
