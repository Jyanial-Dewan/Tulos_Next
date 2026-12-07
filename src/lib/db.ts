import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// SSL parameters in the connection string (e.g. `sslmode=require`) are parsed by
// `pg` and override the `ssl` option below. Recent `pg` versions treat
// `sslmode=require` as `verify-full`, which rejects Aiven's self-signed CA with
// "self-signed certificate in certificate chain". Strip them so the explicit
// `ssl` config below is what actually applies.
function buildConnectionString(raw: string | undefined): string | undefined {
  if (!raw) return raw;
  try {
    const url = new URL(raw);
    for (const param of [
      "sslmode",
      "sslcert",
      "sslkey",
      "sslrootcert",
      "uselibpqcompat",
    ]) {
      url.searchParams.delete(param);
    }
    return url.toString();
  } catch {
    return raw;
  }
}

const poolConfig = {
  connectionString: buildConnectionString(process.env.DATABASE_URLL),
  ssl: { rejectUnauthorized: false },
  max: 5,
};

// Reuse a single Prisma client across hot reloads in development. Creating a
// new client on every reload leaks a connection pool and can exhaust Postgres'
// available connection slots.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaPg(poolConfig) });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  }
}
