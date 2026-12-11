import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";

// DATABASE_URL lives in the repo-root .env (git-ignored). Load it whether the CLI
// is run from the repo root or from packages/db.
for (const candidate of [path.resolve(process.cwd(), ".env"), path.resolve(process.cwd(), "../../.env")]) {
  if (!process.env.DATABASE_URL && fs.existsSync(candidate)) process.loadEnvFile(candidate);
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
