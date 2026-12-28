import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { processSpecs } from "./process-data.ts";

// 기존 시안(lib/mock.ts)에 있던 라인 데이터
const lines = [
  { id: 1, name: "라인 1", yield: 97.4, temp: 74.0 },
  { id: 2, name: "라인 2", yield: 96.8, temp: 76.5 },
  { id: 3, name: "라인 3", yield: 95.9, temp: 79.0 },
  { id: 4, name: "라인 4", yield: 98.1, temp: 72.5 },
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  // 이미 있는 라인은 건드리지 않으므로 여러 번 실행해도 안전하다
  for (const line of lines) {
    await prisma.line.upsert({ where: { id: line.id }, update: {}, create: line });
  }
  // id를 직접 넣었으므로 다음 자동 번호를 마지막 id 뒤로 맞춘다
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('"Line"', 'id'), (SELECT MAX(id) FROM "Line"))::int`;
  for (const { labels, values, ...spec } of processSpecs) {
    const { id: specId } = await prisma.processSpec.upsert({ where: { key: spec.key }, update: {}, create: spec });
    await prisma.processReading.createMany({
      data: values.map((value, i) => ({ specId, seq: i + 1, label: labels[i], value })),
      skipDuplicates: true,
    });
  }
  console.log(`공정 항목 ${await prisma.processSpec.count()}개, 측정값 ${await prisma.processReading.count()}건이 DB에 있습니다.`);
  console.log(`라인 ${await prisma.line.count()}개가 DB에 있습니다.`);
} finally {
  await prisma.$disconnect();
}
