const Database = require('better-sqlite3');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {databasePath} = require('./db-path.cjs');
const migrationsDir = path.join(__dirname, 'migrations');
// Known checksums allow upgrading the old name-only history without silently accepting changed SQL.
const legacy = {'20261214000000_initial':'88e53c1b082fb7e9f00a43de2bf7bbdc42650d65b4433367302a10abd3a6c05a','20261214010000_unique_product_names':'99b99ce12f30b9d7d9e8935132c181f29385bf1757ddcaad5f9c5d5cba2d5b3c'};
let db;
try {
  const migrations = fs.readdirSync(migrationsDir,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort().map(name=>{const sql=fs.readFileSync(path.join(migrationsDir,name,'migration.sql'),'utf8');return {name,sql,checksum:crypto.createHash('sha256').update(sql).digest('hex')}});
  db = new Database(databasePath(),{timeout:5000});
  const newlyApplied=[];
  // Exclusive transaction serializes runners, including history inspection and upgrades.
  // SQLite table rebuilds require FK checks disabled outside the transaction; violations are checked before commit.
  db.pragma('foreign_keys = OFF');
  db.transaction(()=>{
    db.exec('CREATE TABLE IF NOT EXISTS _shi_migrations (name TEXT PRIMARY KEY, checksum TEXT)');
    if (!db.pragma('table_info(_shi_migrations)').some(column=>column.name==='checksum')) db.exec('ALTER TABLE _shi_migrations ADD COLUMN checksum TEXT');
    const applied=db.prepare('SELECT name, checksum FROM _shi_migrations ORDER BY name').all();
    for (const [i,row] of applied.entries()) {
      const file=migrations[i];
      if(!file || file.name!==row.name) throw new Error(`Migration history is inconsistent at ${row.name}.`);
      if(row.checksum===null) {
        if(!legacy[row.name] || legacy[row.name]!==file.checksum) throw new Error(`Cannot verify legacy migration ${row.name}.`);
        db.prepare('UPDATE _shi_migrations SET checksum = ? WHERE name = ?').run(file.checksum,row.name);
      } else if(row.checksum!==file.checksum) throw new Error(`Applied migration ${row.name} has been modified.`);
    }
    for(const migration of migrations.slice(applied.length)) {
      db.exec(migration.sql);
      db.prepare('INSERT INTO _shi_migrations (name, checksum) VALUES (?, ?)').run(migration.name,migration.checksum);
      newlyApplied.push(migration.name);
    }
    if(db.pragma('foreign_key_check').length) throw new Error('Migration would leave invalid foreign keys.');
  }).exclusive();
  db.pragma('foreign_keys = ON');
  for(const name of newlyApplied) console.log(`Applied ${name}`);
} catch(error) {
  const message=error instanceof Error ? error.message : '';
  if (/^(Migration history is inconsistent at |Cannot verify legacy migration |Applied migration .* has been modified|Migration would leave invalid foreign keys)/.test(message)) console.error(`Migration failed: ${message}`);
  else if (error && error.code === 'SQLITE_BUSY') console.error('Migration failed: database is busy; another operation may be running.');
  else console.error('Migration failed. Verify migration files and database availability.');
  process.exitCode=1;
} finally { if(db) db.close(); }
