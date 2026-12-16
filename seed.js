const db = require('./db');

function seed() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );
    CREATE TABLE IF NOT EXISTS annonces (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titre TEXT NOT NULL,
      description TEXT,
      prix REAL,
      user_id INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (count > 0) return;

  db.exec(`
    INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin');
    INSERT INTO users (username, password, role) VALUES ('alice', 'alice123', 'user');
    INSERT INTO users (username, password, role) VALUES ('bob', 'bob123', 'user');

    INSERT INTO annonces (titre, description, prix, user_id) VALUES ('Vélo de ville', 'Vélo en bon état, peu servi.', 120, 2);
    INSERT INTO annonces (titre, description, prix, user_id) VALUES ('Canapé 3 places', 'Canapé gris, à venir chercher sur place.', 200, 2);
    INSERT INTO annonces (titre, description, prix, user_id) VALUES ('iPhone 12', 'Écran intact, batterie à 85%.', 350, 3);
    INSERT INTO annonces (titre, description, prix, user_id) VALUES ('Lot de livres', 'Une vingtaine de romans policiers.', 25, 3);
  `);

  console.log('Base de données initialisée.');
}

module.exports = seed;
