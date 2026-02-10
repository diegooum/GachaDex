import { Module } from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { PokemonController } from './pokemon.controller';
import { PrismaModule } from '../prisma/prisma.module'; // Usamos el Módulo, es más seguro
import { HttpModule } from '@nestjs/axios'; // Necesario para llamar a la PokéAPI

@Module({
  imports: [
    PrismaModule, // Conexión a BD
    HttpModule    // Conexión a Internet (PokéAPI)
  ],
  controllers: [PokemonController],
  providers: [
    PokemonService
  ],
  exports: [
    PokemonService // 👈 ¡ESTA ES LA CLAVE! Hacemos público el servicio
  ]
})
export class PokemonModule {}