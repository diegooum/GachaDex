import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule], // Importamos Prisma para poder usar la BD
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService] // Lo exportamos por si Auth lo necesita en el futuro
})
export class UsersModule {}