-- Menu translation status and lock, one row per restaurant (lib/translate/run-guard.ts).

-- CreateEnum
CREATE TYPE "TranslationStatus" AS ENUM ('pending', 'running', 'done', 'failed');

-- CreateTable
CREATE TABLE "TranslationRun" (
    "restaurantId" TEXT NOT NULL,
    "status" "TranslationStatus" NOT NULL DEFAULT 'pending',
    "lockedUntil" TIMESTAMP(3),
    "rerun" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "lastError" TEXT NOT NULL DEFAULT '',
    "lastErrorAt" TIMESTAMP(3),
    "translated" INTEGER NOT NULL DEFAULT 0,
    "failedItems" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TranslationRun_pkey" PRIMARY KEY ("restaurantId")
);

-- AddForeignKey
ALTER TABLE "TranslationRun" ADD CONSTRAINT "TranslationRun_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Same as 20261214180000_lock_supabase_data_api: no rows through the Supabase Data API.
ALTER TABLE "TranslationRun" ENABLE ROW LEVEL SECURITY;
