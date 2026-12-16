const express = require('express');
const session = require('express-session');
const path = require('path');
const crypto = require('crypto');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const { doubleCsrf } = require('csrf-csrf');
const bcrypt = require('bcryptjs');
const db = require('./db');
const seed = require('./seed');

seed();

const app = express();

const secretSession = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      upgradeInsecureRequests: null
    }
  }
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(session({
  secret: secretSession,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    // passer à true quand le site est servi en https
    secure: false
  }
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

const { generateCsrfToken, doubleCsrfProtection } = doubleCsrf({
  getSecret: () => secretSession,
  getSessionIdentifier: (req) => req.session.id,
  cookieName: 'x-csrf-token',
  cookieOptions: {
    httpOnly: true,
    sameSite: 'strict',
    // passer à true quand le site est servi en https
    secure: false
  },
  getCsrfTokenFromRequest: (req) => req.body._csrf
});

app.use(doubleCsrfProtection);

function avecCsrf(req, res, next) {
  req.session.csrf = true;
  res.locals.csrfToken = generateCsrfToken(req, res);
  next();
}

app.get('/', (req, res) => {
  res.redirect('/annonces');
});

app.get('/inscription', avecCsrf, (req, res) => {
  res.render('inscription', { erreur: null });
});

app.post('/inscription', avecCsrf, (req, res) => {
  const { username, password } = req.body;
  if (!password || password.length < 8) {
    return res.render('inscription', { erreur: 'Le mot de passe doit faire au moins 8 caractères.' });
  }
  const existe = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (existe) {
    return res.render('inscription', { erreur: 'Ce nom est déjà pris.' });
  }
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'user')").run(username, bcrypt.hashSync(password, 12));
  res.redirect('/connexion');
});

app.get('/connexion', avecCsrf, (req, res) => {
  res.render('connexion', { erreur: null });
});

const limiteConnexion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.'
});

app.post('/connexion', limiteConnexion, avecCsrf, (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !password || !bcrypt.compareSync(password, user.password)) {
    console.log('Connexion échouée : utilisateur "' + username + '", ip ' + req.ip + ', le ' + new Date().toISOString());
    return res.status(401).render('connexion', { erreur: 'Identifiants incorrects.' });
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

app.get('/publier', avecCsrf, (req, res) => {
  if (!req.session.user) return res.redirect('/connexion');
  res.render('publier');
});

app.post('/publier', avecCsrf, (req, res) => {
  if (!req.session.user) return res.redirect('/connexion');
  const { titre, description, prix } = req.body;
  const result = db.prepare('INSERT INTO annonces (titre, description, prix, user_id) VALUES (?, ?, ?, ?)').run(titre, description, Number(prix), req.session.user.id);
  res.redirect('/annonces/' + result.lastInsertRowid);
});

app.get('/annonces/:id', (req, res) => {
  const annonce = db.prepare('SELECT annonces.*, users.username FROM annonces LEFT JOIN users ON annonces.user_id = users.id WHERE annonces.id = ?').get(req.params.id);
  if (!annonce) return res.status(404).send('Annonce introuvable');
  res.render('annonce', { annonce });
});

app.get('/recherche', (req, res) => {
  const q = req.query.q || '';
  const annonces = db.prepare('SELECT annonces.*, users.username FROM annonces LEFT JOIN users ON annonces.user_id = users.id WHERE titre LIKE ? OR description LIKE ?').all('%' + q + '%', '%' + q + '%');
  res.render('annonces', { annonces, titrePage: 'Résultats pour : ' + q });
});

app.get('/admin', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).send('Accès refusé');
  }
  const users = db.prepare('SELECT id, username, role FROM users').all();
  res.render('admin', { users });
});

app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).send('Formulaire expiré ou invalide, rechargez la page.');
  }
  console.error(err);
  res.status(500).send('Une erreur est survenue');
});

app.listen(3000, () => {
  console.log('Serveur lancé sur http://localhost:3000');
});
