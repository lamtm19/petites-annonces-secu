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
