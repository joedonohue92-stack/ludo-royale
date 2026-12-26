#!/usr/bin/env node
/* Restore a backup file over the live SQLite database. Stop the server first. */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const source = process.argv[2];
if (!source) {
  console.error('Usage: npm run restore -- <backup-file>');
  process.exit(1);
}
const backup = path.resolve(source);
if (!fs.existsSync(backup)) {
  console.error(`Backup not found: ${backup}`);
  process.exit(1);
}

const check = new DatabaseSync(backup, { readOnly: true });
let ok = false;
try {
  const row = check.prepare('PRAGMA integrity_check').get();
  ok = Boolean(row && Object.values(row)[0] === 'ok');
} catch {
  ok = false;
} finally {
  check.close();
}
if (!ok) {
  console.error('Backup failed the SQLite integrity check. Nothing was changed.');
  process.exit(1);
}

const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.resolve(process.cwd(), 'data');
const dbFile = path.join(dataDir, process.env.DB_FILE || 'ludo.sqlite');
fs.mkdirSync(dataDir, { recursive: true });

if (fs.existsSync(dbFile)) {
  const safety = `${dbFile}.pre-restore-${Date.now()}.bak`;
  fs.copyFileSync(dbFile, safety);
  console.log(`Current database saved as: ${safety}`);
}
for (const suffix of ['-wal', '-shm']) {
  fs.rmSync(`${dbFile}${suffix}`, { force: true });
}
fs.copyFileSync(backup, dbFile);
console.log(`Restored ${backup} -> ${dbFile}. Start the server again.`);
