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
  // Fold any WAL data into the main file first, so the safety copy is complete.
  let checkpointOk = false;
  try {
    const live = new DatabaseSync(dbFile);
    try {
      const result = live.prepare('PRAGMA wal_checkpoint(TRUNCATE)').get();
      checkpointOk = !result || Number(result.busy) === 0;
    } finally {
      live.close();
    }
  } catch (error) {
    console.error('Could not prepare a safety copy:', error instanceof Error ? error.message : error);
  }
  if (!checkpointOk) {
    console.error('The database is busy. Stop the server cleanly before running restore. Nothing was changed.');
    process.exit(1);
  }
  const safety = `${dbFile}.pre-restore-${Date.now()}.bak`;
  fs.copyFileSync(dbFile, safety);
  console.log(`Current database saved as: ${safety}`);
}
for (const suffix of ['-wal', '-shm']) {
  fs.rmSync(`${dbFile}${suffix}`, { force: true });
}
fs.copyFileSync(backup, dbFile);
console.log(`Restored ${backup} -> ${dbFile}. Start the server again.`);
