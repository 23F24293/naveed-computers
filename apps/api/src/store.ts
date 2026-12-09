import fs from "node:fs";
import path from "node:path";
import { initialSeed, type StoreDatabase } from "@naveed/shared";

const DATA_DIR = path.resolve(__dirname, "../data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: StoreDatabase | null = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getDb(): StoreDatabase {
  if (cache) return cache;
  ensureDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      cache = JSON.parse(raw) as StoreDatabase;
      return cache;
    } catch {
      // fall through to re-seed if corrupted
    }
  }
  cache = structuredClone(initialSeed);
  saveDb(cache);
  return cache;
}

export function saveDb(next: StoreDatabase): StoreDatabase {
  ensureDir();
  cache = next;
  fs.writeFileSync(DB_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}

export function logActivity(actor: string, action: string, entity: string, detail: string) {
  const db = getDb();
  db.activityLogs.unshift({
    id: `log-${Date.now()}`,
    actor,
    action,
    entity,
    detail,
    createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
  });
  db.activityLogs = db.activityLogs.slice(0, 100);
  saveDb(db);
}
