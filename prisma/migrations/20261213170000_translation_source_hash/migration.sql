-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN     "latinSourceHash" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "CategoryTranslation" ADD COLUMN     "sourceHash" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "DishTranslation" ADD COLUMN     "sourceHash" TEXT NOT NULL DEFAULT '';
