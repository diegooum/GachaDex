/*
  Warnings:

  - You are about to drop the `_PokemonToTeam` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_PokemonToTeam" DROP CONSTRAINT "_PokemonToTeam_A_fkey";

-- DropForeignKey
ALTER TABLE "_PokemonToTeam" DROP CONSTRAINT "_PokemonToTeam_B_fkey";

-- DropTable
DROP TABLE "_PokemonToTeam";

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "pokemonId" INTEGER NOT NULL,
    "nickname" TEXT,
    "ability" TEXT,
    "nature" TEXT,
    "heldItem" TEXT,
    "move1" TEXT,
    "move2" TEXT,
    "move3" TEXT,
    "move4" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TeamMember_teamId_idx" ON "TeamMember"("teamId");

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_pokemonId_fkey" FOREIGN KEY ("pokemonId") REFERENCES "Pokemon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
