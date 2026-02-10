import { IsString, IsArray, IsNumber, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

// 1. Definimos cómo se ve UN miembro del equipo (el detalle)
export class CreateTeamMemberDto {
  @IsNumber()
  pokemonId: number;

  @IsString()
  @IsOptional()
  nickname?: string;

  @IsString()
  @IsOptional()
  ability?: string;

  @IsString()
  @IsOptional()
  nature?: string;

  @IsString()
  @IsOptional()
  heldItem?: string;

  // Los 4 movimientos son opcionales al principio
  @IsString() @IsOptional() move1?: string;
  @IsString() @IsOptional() move2?: string;
  @IsString() @IsOptional() move3?: string;
  @IsString() @IsOptional() move4?: string;

  @IsNumber()
  order: number; // Para saber en qué posición va (0, 1, 2...)
}

// 2. Definimos el Equipo completo
export class CreateTeamDto {
  @IsString()
  name: string;

  @IsArray()
  @ValidateNested({ each: true }) // Valida cada objeto dentro del array
  @Type(() => CreateTeamMemberDto) // Convierte el JSON a la clase Member
  members: CreateTeamMemberDto[];
}