import fs from "node:fs";
import path from "node:path";
import { initialSeed, type StoreDatabase } from "@naveed/shared";
import { getPrisma } from "@naveed/db";

/*
 * Data store for the API.
 *
 * Routes work on one in-memory StoreDatabase via getDb()/saveDb(). Where it is persisted:
 *   - DATABASE_URL set (Neon Postgres): loaded from Postgres at startup (initDb), and every
 *     saveDb() writes only the rows that changed, in order, in the background.
 *   - DATABASE_URL not set: the legacy JSON file apps/api/data/db.json (local fallback).
 *
 * Run a single API instance against the database: the in-memory copy is the source of
 * truth while the process runs, so two instances would overwrite each other's changes.
 */

const DATA_DIR = path.resolve(__dirname, "../data");
const DB_FILE = path.join(DATA_DIR, "db.json");

for (const candidate of [path.resolve(__dirname, "../../../.env"), path.resolve(process.cwd(), ".env")]) {
  if (!process.env.DATABASE_URL && fs.existsSync(candidate)) process.loadEnvFile(candidate);
}

const usePostgres = Boolean(process.env.DATABASE_URL);

type ListKey = Exclude<keyof StoreDatabase, "homepage" | "policies" | "settings">;
type ConfigKey = "homepage" | "policies" | "settings";

// Collection -> Prisma model delegate name + primary key field.
const COLLECTIONS: { key: ListKey; model: string; id: string }[] = [
  { key: "categories", model: "category", id: "slug" },
  { key: "brands", model: "brand", id: "slug" },
  { key: "products", model: "product", id: "id" },
  { key: "builds", model: "prebuiltBuild", id: "id" },
  { key: "discounts", model: "discountRule", id: "id" },
  { key: "coupons", model: "coupon", id: "id" },
  { key: "bundles", model: "bundleDeal", id: "id" },
  { key: "orders", model: "order", id: "id" },
  { key: "customers", model: "customer", id: "id" },
  { key: "reviews", model: "review", id: "id" },
  { key: "cities", model: "cityDelivery", id: "id" },
  { key: "staff", model: "staffUser", id: "id" },
  { key: "activityLogs", model: "activityLog", id: "id" },
];
const CONFIG_KEYS: ConfigKey[] = ["homepage", "policies", "settings"];

type Row = Record<string, unknown>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Delegate = any;

let cache: StoreDatabase | null = null;

// What Postgres currently holds: per collection, id -> { position, serialized row }.
const persisted = new Map<string, Map<string, { position: number; json: string }>>();
const persistedConfig = new Map<string, string>();
let writeChain: Promise<void> = Promise.resolve();
let pendingSnapshot: StoreDatabase | null = null;

function delegate(model: string): Delegate {
  return (getPrisma() as unknown as Record<string, Delegate>)[model];
}

/** Drop the DB-only `position` column and turn SQL NULLs back into absent optional fields. */
function fromRow(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    if (k === "position" || v === null) continue;
    out[k] = v;
  }
  return out;
}

/** Make a plain JSON copy of an item (drops undefined fields), ready for Prisma. */
function toRow(item: unknown): Row {
  return JSON.parse(JSON.stringify(item)) as Row;
}

/* ---------------- startup ---------------- */

function readJsonFile(): StoreDatabase | null {
  if (!fs.existsSync(DB_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf-8")) as StoreDatabase;
  } catch {
    return null;
  }
}

async function loadFromPostgres(): Promise<StoreDatabase | null> {
  const prisma = getPrisma();
  const productCount = await prisma.product.count();
  const categoryCount = await prisma.category.count();
  if (productCount === 0 && categoryCount === 0) return null; // empty database

  const db = {} as Record<string, unknown>;
  for (const c of COLLECTIONS) {
    const rows: Row[] = await delegate(c.model).findMany({ orderBy: { position: "asc" } });
    const snap = new Map<string, { position: number; json: string }>();
    db[c.key] = rows.map((r) => {
      const item = fromRow(r);
      snap.set(String(r[c.id]), { position: Number(r.position), json: JSON.stringify(toRow(item)) });
      return item;
    });
    persisted.set(c.key, snap);
  }
  const configs = await prisma.siteConfig.findMany();
  for (const key of CONFIG_KEYS) {
    const found = configs.find((x) => x.key === key);
    db[key] = found ? found.value : structuredClone(initialSeed[key]);
    if (found) persistedConfig.set(key, JSON.stringify(found.value));
  }
  return db as unknown as StoreDatabase;
}

/** Load data before the API starts serving. Copies db.json (or the seed) into an empty database. */
export async function initDb(): Promise<void> {
  if (!usePostgres) {
    getDb();
    console.log("[store] DATABASE_URL not set: using apps/api/data/db.json");
    return;
  }
  const loaded = await loadFromPostgres();
  if (loaded) {
    cache = loaded;
    console.log(`[store] Loaded from Postgres: ${loaded.products.length} products, ${loaded.orders.length} orders`);
    return;
  }
  const source = readJsonFile() ?? structuredClone(initialSeed);
  console.log(`[store] Postgres is empty: importing ${source.products.length} products from ${fs.existsSync(DB_FILE) ? "db.json" : "seed"}...`);
  cache = source;
  try {
    await persist(source);
  } catch (err) {
    // Don't leave a half-imported database behind: the next start would load it as-is.
    console.error("[store] Import failed; clearing partial data so the next start retries cleanly.");
    for (const c of [...COLLECTIONS].reverse()) await delegate(c.model).deleteMany({});
    await getPrisma().siteConfig.deleteMany({});
    persisted.clear();
    persistedConfig.clear();
    throw err;
  }
  console.log("[store] Import complete.");
}

/* ---------------- persistence ---------------- */

async function persist(db: StoreDatabase): Promise<void> {
  const prisma = getPrisma();
  // Build all operations first, then run them in batched transactions. One op may need
  // several statements (e.g. delete + re-insert); they always share a transaction.
  const ops: { run: () => unknown[]; commit: () => void }[] = [];

  for (const c of COLLECTIONS) {
    const items = (db[c.key] as unknown[]) ?? [];
    const snap = persisted.get(c.key) ?? new Map<string, { position: number; json: string }>();
    persisted.set(c.key, snap);
    const positions = [...snap.values()].map((s) => s.position);
    let minPos = positions.length ? Math.min(...positions) : 0;
    let maxPos = positions.length ? Math.max(...positions) : -1;
    const seen = new Set<string>();
    const creates: { row: Row; id: string; position: number; json: string }[] = [];
    const updates: { row: Row; id: string; position: number; json: string; prevJson: string }[] = [];

    items.forEach((item, index) => {
      const row = toRow(item);
      const id = String(row[c.id]);
      seen.add(id);
      const json = JSON.stringify(row);
      const prev = snap.get(id);
      if (!prev) {
        // New items keep their place: prepended ones go before everything, others after.
        const position = snap.size === 0 ? index : index === 0 ? --minPos : ++maxPos;
        creates.push({ row: { ...row, position }, id, position, json });
      } else if (prev.json !== json) {
        updates.push({ row, id, position: prev.position, json, prevJson: prev.json });
      }
    });

    if (updates.length > 10) {
      // Bulk change (e.g. bulk publish / bulk stock): replace the rows in large chunks.
      // Per-row updates are one network round trip each, which is slow against a remote DB.
      for (let i = 0; i < updates.length; i += 200) {
        const chunk = updates.slice(i, i + 200);
        const ids = chunk.map((u) => u.id);
        ops.push({
          run: () => [
            delegate(c.model).deleteMany({ where: { [c.id]: { in: ids } } }),
            delegate(c.model).createMany({ data: chunk.map((u) => ({ ...u.row, position: u.position })) }),
          ],
          commit: () => chunk.forEach((u) => snap.set(u.id, { position: u.position, json: u.json })),
        });
      }
    } else {
      for (const u of updates) {
        ops.push({
          // upsert (not update) so a row missing from the DB is recreated instead of failing forever.
          run: () => [
            delegate(c.model).upsert({
              where: { [c.id]: u.id },
              create: { ...u.row, position: u.position },
              update: nullMissing(u.row, u.prevJson),
            }),
          ],
          commit: () => snap.set(u.id, { position: u.position, json: u.json }),
        });
      }
    }

    for (let i = 0; i < creates.length; i += 200) {
      const chunk = creates.slice(i, i + 200);
      ops.push({
        run: () => [delegate(c.model).createMany({ data: chunk.map((x) => x.row), skipDuplicates: true })],
        commit: () => chunk.forEach((x) => snap.set(x.id, { position: x.position, json: x.json })),
      });
    }

    const removed = [...snap.keys()].filter((id) => !seen.has(id));
    if (removed.length) {
      ops.push({
        run: () => [delegate(c.model).deleteMany({ where: { [c.id]: { in: removed } } })],
        commit: () => removed.forEach((id) => snap.delete(id)),
      });
    }
  }

  for (const key of CONFIG_KEYS) {
    const json = JSON.stringify(db[key]);
    if (persistedConfig.get(key) === json) continue;
    const value = JSON.parse(json);
    ops.push({
      run: () => [prisma.siteConfig.upsert({ where: { key }, create: { key, value }, update: { value } })],
      commit: () => persistedConfig.set(key, json),
    });
  }

  // Run in ordered batches; each batch is one transaction.
  for (let i = 0; i < ops.length; i += 25) {
    const batch = ops.slice(i, i + 25);
    await prisma.$transaction(batch.flatMap((op) => op.run()) as never[]);
    batch.forEach((op) => op.commit());
  }
}

/** Optional fields removed from an item must be cleared in the row too. */
function nullMissing(row: Row, prevJson: string): Row {
  const prev = JSON.parse(prevJson) as Row;
  const data: Row = { ...row };
  for (const k of Object.keys(prev)) if (!(k in data)) data[k] = null;
  return data;
}

function schedulePersist(db: StoreDatabase) {
  pendingSnapshot = db;
  writeChain = writeChain.then(async () => {
    const snapshot = pendingSnapshot;
    pendingSnapshot = null;
    if (!snapshot) return; // already covered by a newer write
    try {
      await persist(snapshot);
    } catch (err) {
      // The snapshot map only advances on success, so the next save retries these changes.
      console.error("[store] Failed to write to Postgres; will retry on next save:", err);
    }
  });
}

/** Wait for all queued database writes (used on shutdown and in scripts). */
export function flushDb(): Promise<void> {
  return writeChain;
}

/* ---------------- public API used by routes ---------------- */

export function getDb(): StoreDatabase {
  if (cache) return cache;
  if (usePostgres) throw new Error("Store not initialised: call initDb() before handling requests");
  const fromFile = readJsonFile();
  if (fromFile) {
    cache = fromFile;
    return cache;
  }
  cache = structuredClone(initialSeed);
  saveDb(cache);
  return cache;
}

export function saveDb(next: StoreDatabase): StoreDatabase {
  cache = next;
  if (usePostgres) {
    schedulePersist(next);
  } else {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(next, null, 2), "utf-8");
  }
  return next;
}

export function logActivity(actor: string, action: string, entity: string, detail: string) {
  const db = getDb();
  db.activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    actor,
    action,
    entity,
    detail,
    createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
  });
  db.activityLogs = db.activityLogs.slice(0, 100);
  saveDb(db);
}
