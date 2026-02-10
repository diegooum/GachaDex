import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        // 1. Equipos (Ya estaba)
        teams: {
          include: {
            members: {
              include: { pokemon: true },
              orderBy: { order: 'asc' }
            }
          }
        },
        // 2. 👇 AQUÍ ESTÁ LA MAGIA NUEVA 👇
        collection: { 
          include: { 
            pokemon: true // Traemos la info del Pokémon (foto, nombre)
          },
          orderBy: {
            obtainedAt: 'desc' // Mostramos los más nuevos primero
          }
        } 
      }
    });

    if (!user) {
      throw new NotFoundException('Entrenador no encontrado');
    }

    // 3. Sanitización (Quitamos contraseña)
    const { password, ...publicData } = user;

    return publicData;
  }
}