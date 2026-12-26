#!/usr/bin/env node
/* Write a safe, consistent copy of the SQLite database and keep the newest backups. */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.resolve(process.cwd(), 'data');
const dbFile = path.join(dataDir, process.env.DB_FILE || 'ludo.sqlite');
if (!fs.existsSync(dbFile)) {
  console.error(`Database not found: ${dbFile}`);
  process.exit(1);
}
const backupDir = process.env.BACKUP_DIR
  ? path.resolve(process.env.BACKUP_DIR)
  : path.join(dataDir, 'backups');
fs.mkdirSync(backupDir, { recursive: true });
const keep = Math.max(1, Number(process.env.BACKUP_KEEP) || 14);
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const target = path.join(backupDir, `ludo-${stamp}.sqlite`);

const db = new DatabaseSync(dbFile);
try {
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
} catch (error) {
  console.error('Backup failed:', error instanceof Error ? error.message : error);
  process.exit(1);
} finally {
  db.close();
}

const check = new DatabaseSync(target, { readOnly: true });
let ok = false;
try {
  const row = check.prepare('PRAGMA integrity_check').get();
  ok = Boolean(row && Object.values(row)[0] === 'ok');
} finally {
  check.close();
}
if (!ok) {
  console.error('Backup failed the SQLite integrity check. The bad file was kept for inspection.');
  process.exit(1);
}

const files = fs
  .readdirSync(backupDir)
  .filter((name) => /^ludo-\d{8}T\d{6}Z\.sqlite$/.test(name))
  .sort();
for (const old of files.slice(0, Math.max(0, files.length - keep))) {
  fs.rmSync(path.join(backupDir, old), { force: true });
}
console.log(`Backup written: ${target}`);
