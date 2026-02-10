import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PokemonModule } from './pokemon/pokemon.module';
import { PrismaModule } from './prisma/prisma.module'; 
import { AuthModule } from './auth/auth.module';
import { TeamsModule } from './teams/teams.module';
import { GamificationModule } from './gamification/gamification.module';
import { UsersModule } from './users/users.module';

// 👇 Importaciones de tu nuevo Motor de Batalla
import { BattleController } from './battle/battle.controller';
import { BattleService } from './battle/battle.service';

@Module({
  imports: [
    PokemonModule, 
    PrismaModule, 
    AuthModule, 
    TeamsModule, 
    GamificationModule,
    UsersModule

  ],
  controllers: [
    AppController, 
    BattleController // 👈 AGREGAR AQUÍ: Para que la ruta /battle/simulate funcione
  ],
  providers: [
    AppService, 
    BattleService // 👈 AGREGAR AQUÍ: Para que la lógica matemática esté disponible
  ], 
})
export class AppModule {}