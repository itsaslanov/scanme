-- AlterTable
ALTER TABLE "Dish" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "MenuEvent_type_createdAt_idx" ON "MenuEvent"("type", "createdAt");
