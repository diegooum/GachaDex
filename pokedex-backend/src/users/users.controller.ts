import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 🔓 PERFIL PÚBLICO
  // Ruta: GET /users/:id/profile
  // Ejemplo: http://localhost:3000/users/UUID-DEL-USUARIO/profile
  @Get(':id/profile')
  getProfile(@Param('id') id: string) {
    return this.usersService.getPublicProfile(id);
  }
}