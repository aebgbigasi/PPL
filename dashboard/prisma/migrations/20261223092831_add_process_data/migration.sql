-- CreateTable
CREATE TABLE "ProcessSpec" (
    "id" SERIAL NOT NULL,
    "process" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "cycle" TEXT NOT NULL,
    "min" DOUBLE PRECISION,
    "max" DOUBLE PRECISION,
    "owner" TEXT NOT NULL,

    CONSTRAINT "ProcessSpec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessReading" (
    "id" SERIAL NOT NULL,
    "specId" INTEGER NOT NULL,
    "seq" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ProcessReading_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProcessSpec_key_key" ON "ProcessSpec"("key");

-- CreateIndex
CREATE UNIQUE INDEX "ProcessReading_specId_seq_key" ON "ProcessReading"("specId", "seq");

-- AddForeignKey
ALTER TABLE "ProcessReading" ADD CONSTRAINT "ProcessReading_specId_fkey" FOREIGN KEY ("specId") REFERENCES "ProcessSpec"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Supabase 공개 API에서 잠근다
ALTER TABLE "ProcessSpec" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProcessReading" ENABLE ROW LEVEL SECURITY;
