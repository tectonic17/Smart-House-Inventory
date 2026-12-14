const Database = require('better-sqlite3');
const fs = require('node:fs');
const path = require('node:path');
const dir = __dirname;
const db = new Database(process.env.SHI_DB ? path.resolve(process.env.SHI_DB) : path.join(dir, 'shi.db'));
db.pragma('foreign_keys = ON');
db.exec('CREATE TABLE IF NOT EXISTS _shi_migrations (name TEXT PRIMARY KEY)');
for (const name of fs.readdirSync(path.join(dir, 'migrations')).filter(n => fs.statSync(path.join(dir, 'migrations', n)).isDirectory()).sort()) {
  if (!db.prepare('SELECT name FROM _shi_migrations WHERE name = ?').get(name)) {
    db.transaction(() => { db.exec(fs.readFileSync(path.join(dir, 'migrations', name, 'migration.sql'), 'utf8')); db.prepare('INSERT INTO _shi_migrations (name) VALUES (?)').run(name); })();
    console.log(`Applied ${name}`);
  }
}
db.close();
