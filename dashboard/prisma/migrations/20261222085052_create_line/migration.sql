-- CreateTable
CREATE TABLE "Line" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "yield" DOUBLE PRECISION NOT NULL,
    "temp" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Line_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Line_name_key" ON "Line"("name");

-- Supabase의 공개 API로 테이블이 읽히거나 바뀌지 않게 잠근다 (Prisma는 테이블 주인이라 영향 없음)
ALTER TABLE "Line" ENABLE ROW LEVEL SECURITY;
