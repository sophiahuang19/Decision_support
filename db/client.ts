import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), 'data', 'decisions.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const migration = fs.readFileSync(
    path.join(process.cwd(), 'db', 'migrations', '001_initial.sql'),
    'utf-8'
  );
  db.exec(migration);

  // Migrations for new columns (idempotent)
  try { db.exec('ALTER TABLE sub_questions ADD COLUMN options_json TEXT'); } catch { /* already exists */ }

  return db;
}
