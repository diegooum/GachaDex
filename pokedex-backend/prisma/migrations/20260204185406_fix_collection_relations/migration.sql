/*
  Warnings:

  - You are about to drop the column `caughtAt` on the `UserCollection` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserCollection" DROP COLUMN "caughtAt",
ADD COLUMN     "obtainedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AddForeignKey
ALTER TABLE "UserCollection" ADD CONSTRAINT "UserCollection_pokemonId_fkey" FOREIGN KEY ("pokemonId") REFERENCES "Pokemon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
