import { Module } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { GamificationController } from './gamification.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { PokemonModule } from '../pokemon/pokemon.module'; // 👈 1. Importamos el archivo

@Module({
  imports: [
    PrismaModule, 
    PokemonModule // 👈 2. Lo agregamos a la lista de imports
  ],
  controllers: [GamificationController],
  providers: [GamificationService],
})
export class GamificationModule {}