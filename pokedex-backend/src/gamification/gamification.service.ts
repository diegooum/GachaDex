import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PokemonService } from '../pokemon/pokemon.service';

@Injectable()
export class GamificationService {
  constructor(
    private prisma: PrismaService,
    private pokemonService: PokemonService
  ) {}

  async executeDailyCatch(userId: string) {
    // 1. Verificar si ya jugó hoy
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const hasPlayed = await this.prisma.userCollection.findFirst({
      where: {
        userId,
        source: 'daily',
        obtainedAt: { gte: today },
      },
    });

    if (hasPlayed) {
      throw new BadRequestException('¡Ya usaste tu Pokébola diaria! Vuelve mañana.');
    }

    // 2. Lotería: Elegir ID (1 a 151)
    const randomId = Math.floor(Math.random() * 151) + 1;

    // 🛡️ ARREGLO: Convertimos el número a texto con .toString()
    await this.pokemonService.findOne(randomId.toString());

    // 3. Lotería: ¿Es Shiny?
    const isShiny = Math.random() < 0.05;

    // 4. Guardar en la colección
    const newCatch = await this.prisma.userCollection.create({
      data: {
        userId,
        pokemonId: randomId,
        isShiny,
        source: 'daily',
      },
    });

    return {
      message: isShiny ? '¡✨ INCREÍBLE! ¡Es Shiny! ✨' : '¡Atrapado!',
      pokemonId: randomId,
      isShiny,
      data: newCatch
    };
  }

  async getUserCollection(userId: string) {
    return this.prisma.userCollection.findMany({
      where: { userId },
      orderBy: { obtainedAt: 'desc' },
    });
  }
}