import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createTeamDto: CreateTeamDto, @Request() req) {
    // Capturamos el ID ya sea que venga como 'id', 'userId' o 'sub'
    const userId = req.user.id || req.user.userId || req.user.sub;
    
    if (!userId) {
        throw new Error("Error crítico: No se pudo identificar al usuario.");
    }

    return this.teamsService.create(createTeamDto, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Request() req) {
    return this.teamsService.findAll(req.user.userId);
  }

  // 👇👇👇 ESTE ES EL QUE FALTABA PARA QUE FUNCIONE EL NOMBRE Y SHINY 👇👇👇
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTeamDto: any) {
    return this.teamsService.update(id, updateTeamDto);
  }
  // 👆👆👆 FIN DEL BLOQUE FALTANTE 👆👆👆

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.teamsService.findOne(id);
  }

  @Get(':id/analysis')
  analyze(@Param('id') id: string) {
    return this.teamsService.analyzeTeam(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.teamsService.remove(id, req.user.userId);
  }
}