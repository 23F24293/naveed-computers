import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

export { PrismaClient };
export type * from "./generated/prisma/client";

let client: PrismaClient | null = null;

/** Shared Prisma client for the Neon Postgres database (reads DATABASE_URL). */
export function getPrisma(): PrismaClient {
  if (client) return client;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add it to the repo-root .env file.");
  }
  client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    // The Neon region is far from the shop, so each round trip is slow: give batched
    // writes more time than Prisma's 5 s default.
    transactionOptions: { maxWait: 20_000, timeout: 120_000 },
  });
  return client;
}
