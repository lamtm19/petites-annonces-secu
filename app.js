const express = require('express');
const session = require('express-session');
const path = require('path');
const db = require('./db');
const seed = require('./seed');

seed();

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'petitesannonces2026',
  resave: false,
  saveUninitialized: false
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.get('/', (req, res) => {
  res.redirect('/annonces');
});

app.get('/inscription', (req, res) => {
  res.render('inscription', { erreur: null });
});

app.post('/inscription', (req, res) => {
  const { username, password } = req.body;
  const existe = db.prepare("SELECT * FROM users WHERE username = '" + username + "'").get();
  if (existe) {
    return res.render('inscription', { erreur: 'Ce nom est déjà pris.' });
  }
  db.prepare("INSERT INTO users (username, password, role) VALUES ('" + username + "', '" + password + "', 'user')").run();
  res.redirect('/connexion');
});

app.get('/connexion', (req, res) => {
  res.render('connexion', { erreur: null });
});

app.post('/connexion', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'").get();
  if (!user) {
    return res.render('connexion', { erreur: 'Identifiants incorrects.' });
  }
  req.session.user = { id: user.id, username: user.username, role: user.role };
  res.redirect('/annonces');
});

app.get('/deconnexion', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/annonces');
  });
});

app.get('/annonces', (req, res) => {
  const annonces = db.prepare('SELECT annonces.*, users.username FROM annonces LEFT JOIN users ON annonces.user_id = users.id ORDER BY annonces.id DESC').all();
  res.render('annonces', { annonces, titrePage: 'Toutes les annonces' });
});

app.get('/publier', (req, res) => {
  if (!req.session.user) return res.redirect('/connexion');
  res.render('publier');
});

app.post('/publier', (req, res) => {
  if (!req.session.user) return res.redirect('/connexion');
  const { titre, description, prix } = req.body;
  const result = db.prepare("INSERT INTO annonces (titre, description, prix, user_id) VALUES ('" + titre + "', '" + description + "', " + prix + ", " + req.session.user.id + ")").run();
  res.redirect('/annonces/' + result.lastInsertRowid);
});

app.get('/annonces/:id', (req, res) => {
  const annonce = db.prepare('SELECT annonces.*, users.username FROM annonces LEFT JOIN users ON annonces.user_id = users.id WHERE annonces.id = ' + req.params.id).get();
  if (!annonce) return res.status(404).send('Annonce introuvable');
  res.render('annonce', { annonce });
});

app.get('/recherche', (req, res) => {
  const q = req.query.q || '';
  const annonces = db.prepare("SELECT annonces.*, users.username FROM annonces LEFT JOIN users ON annonces.user_id = users.id WHERE titre LIKE '%" + q + "%' OR description LIKE '%" + q + "%'").all();
  res.render('annonces', { annonces, titrePage: 'Résultats pour : ' + q });
});

app.get('/admin', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).send('Accès refusé');
  }
  const users = db.prepare('SELECT id, username, password, role FROM users').all();
  res.render('admin', { users });
});

app.listen(3000, () => {
  console.log('Serveur lancé sur http://localhost:3000');
});
