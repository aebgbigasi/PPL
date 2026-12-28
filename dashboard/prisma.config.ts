import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7은 .env를 자동으로 읽지 않는다. Vercel에는 .env가 없으므로 있을 때만 읽는다
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.ts",
  },
  datasource: {
    // 마이그레이션은 session pooler(5432)로 접속한다
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
