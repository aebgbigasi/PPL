import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL 환경 변수가 없습니다. (.env 또는 Vercel 환경 변수 확인)");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 5 }) });
}

// 개발 중 코드가 다시 로드돼도 DB 연결을 하나만 쓴다
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getDb() {
  return (globalForPrisma.prisma ??= createClient());
}
