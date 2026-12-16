const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'annonces.db'));

module.exports = db;
