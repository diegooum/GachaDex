import { Controller, Post, Get, UseGuards, Request } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('gamification')
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('daily')
  catchDaily(@Request() req) {
    // 🔍 Debug opcional: Si vuelve a fallar, descomenta esta línea para ver qué trae "req.user" en la consola
    // console.log('Usuario logueado:', req.user);

    // 👇 SOLUCIÓN: Usamos "id" en lugar de "userId"
    return this.gamificationService.executeDailyCatch(req.user.id); 
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('collection')
  getCollection(@Request() req) {
    // 👇 Aquí también usamos "id"
    return this.gamificationService.getUserCollection(req.user.id);
  }
}