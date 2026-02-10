import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateTeamDto } from './dto/create-team.dto';
// import { UpdateTeamDto } from './dto/update-team.dto'; // Si lo usas
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

// --- PEGA ESTO ANTES DE @Injectable() ---

const NATURE_MODIFIERS: Record<string, { up: string; down: string }> = {
  Adamant: { up: 'attack', down: 'spAttack' },
  Brave: { up: 'attack', down: 'speed' },
  Lonely: { up: 'attack', down: 'defense' },
  Naughty: { up: 'attack', down: 'spDefense' },
  Bold: { up: 'defense', down: 'attack' },
  Relaxed: { up: 'defense', down: 'speed' },
  Impish: { up: 'defense', down: 'spAttack' },
  Lax: { up: 'defense', down: 'spDefense' },
  Modest: { up: 'spAttack', down: 'attack' },
  Mild: { up: 'spAttack', down: 'defense' },
  Quiet: { up: 'spAttack', down: 'speed' },
  Rash: { up: 'spAttack', down: 'spDefense' },
  Calm: { up: 'spDefense', down: 'attack' },
  Gentle: { up: 'spDefense', down: 'defense' },
  Sassy: { up: 'spDefense', down: 'speed' },
  Careful: { up: 'spDefense', down: 'spAttack' },
  Timid: { up: 'speed', down: 'attack' },
  Hasty: { up: 'speed', down: 'defense' },
  Jolly: { up: 'speed', down: 'spAttack' },
  Naive: { up: 'speed', down: 'spDefense' },
};

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) { }

  // 1. CREAR EQUIPO (VERSIÓN OPTIMIZADA - PARALELA)
  async create(createTeamDto: CreateTeamDto, userId: string) {
    const { members, name } = createTeamDto;

    // A. PASO PREVIO: Verificación y descarga en PARALELO (Evita el ECONNRESET)
    // Usamos Promise.all para que las 6 peticiones vuelen al mismo tiempo
    await Promise.all(members.map(async (member) => {
      const id = member.pokemonId;

      // 1. ¿Existe en mi BD?
      const exists = await this.prisma.pokemon.findUnique({ where: { id } });

      // 2. Si NO existe, lo traemos de la PokeAPI
      if (!exists) {
        try {
          const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${id}`);

          await this.prisma.pokemon.create({
            data: {
              id: data.id,
              name: data.name,
              image: data.sprites.other['official-artwork'].front_default || data.sprites.front_default, // Prioriza arte oficial
              types: data.types.map((t: any) => t.type.name),
              hp: data.stats[0].base_stat,
              attack: data.stats[1].base_stat,
              defense: data.stats[2].base_stat,
              spAttack: data.stats[3].base_stat,
              spDefense: data.stats[4].base_stat,
              speed: data.stats[5].base_stat,
            }
          });
          console.log(`Pokemon ${id} guardado localmente.`);
        } catch (error) {
          console.log(`Error buscando pokemon ${id}:`, error.message);
        }
      }
    }));

    // B. AHORA SÍ: Creamos el equipo
    return this.prisma.team.create({
      data: {
        name,
        userId, // Aquí usamos el ID que recibimos del controlador
        members: {
          create: members.map(member => ({
            pokemonId: member.pokemonId,
            nickname: member.nickname,
            ability: member.ability,
            nature: member.nature,
            heldItem: member.heldItem,
            move1: member.move1,
            move2: member.move2,
            move3: member.move3,
            move4: member.move4,
            order: member.order
          }))
        }
      },
      include: {
        members: true,
      },
    });
  }

  // 2. VER MIS EQUIPOS
  async findAll(userId: string) {
    return this.prisma.team.findMany({
      where: { userId },
      include: {
        members: {
          include: { pokemon: true }, // Traemos la info visual del Pokémon
          orderBy: { order: 'asc' }
        }
      }
    });
  }

  // 3. VER UN EQUIPO (Público)
  async findOne(id: string) {
    return this.prisma.team.findUnique({
      where: { id },
      include: {
        members: {
          include: { pokemon: true },
          orderBy: { order: 'asc' }
        }
      }
    });
  }

  // 👇👇👇 AQUÍ ESTÁ EL MÉTODO QUE FALTABA 👇👇👇
  async update(id: string, updateTeamDto: any) {
    const { members, ...teamData } = updateTeamDto;

    // 1. Si viene un nombre nuevo, actualizamos el nombre del equipo
    if (teamData.name) {
      await this.prisma.team.update({
        where: { id },
        data: { name: teamData.name }
      });
    }

    // 2. Si vienen miembros (para actualizar Shiny)
    if (members && Array.isArray(members)) {
      for (const member of members) {
        if (member.id) {
          await this.prisma.teamMember.update({
            where: { id: member.id },
            data: {
              isShiny: member.isShiny, // 👈 Esto guarda el estado Shiny
            }
          });
        }
      }
    }

    return this.findOne(id);
  }
  // 👆👆👆 FIN DEL NUEVO MÉTODO 👆👆👆

  // 5. ANÁLISIS DE EQUIPO
  async analyzeTeam(id: string) {
    // 1. Buscamos el equipo
    const team = await this.findOne(id);
    if (!team) throw new NotFoundException('Equipo no encontrado');

    const members = team.members;
    if (members.length === 0) return { teamName: team.name, warnings: ['El equipo está vacío'] };

    // Acumulador para el promedio del equipo
    let totalStats = { hp: 0, attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0 };

    // 2. Procesamos cada miembro (Cálculo de Stats Nivel 50)
    const processedMembers = members.map(member => {
      const base = member.pokemon;
      // Si la naturaleza es null (equipos viejos), asumimos 'Hardy' (Neutra) para que no explote
      const nature = member.nature || 'Hardy';

      // Función matemática de Pokémon
      const calc = (baseStat: number, isHp: boolean, statName: string) => {
        // Fórmula aprox: ((Base * 2 + IVs + EVs) * Level / 100) + 5
        // Asumimos 31 IVs y 63 EVs (balanceado)
        let val = Math.floor(((baseStat * 2 + 31 + 63) * 50) / 100) + (isHp ? 60 : 5);

        // Aplicar Naturaleza (+10% / -10%)
        if (!isHp && NATURE_MODIFIERS[nature]) {
          if (NATURE_MODIFIERS[nature].up === statName) val = Math.floor(val * 1.1);
          if (NATURE_MODIFIERS[nature].down === statName) val = Math.floor(val * 0.9);
        }
        return val;
      };

      // Calculamos los 6 stats reales
      const finalStats = {
        hp: calc(base.hp, true, 'hp'),
        attack: calc(base.attack, false, 'attack'),
        defense: calc(base.defense, false, 'defense'),
        spAttack: calc(base.spAttack, false, 'spAttack'),
        spDefense: calc(base.spDefense, false, 'spDefense'),
        speed: calc(base.speed, false, 'speed'),
      };

      // Sumamos al total del equipo
      totalStats.hp += finalStats.hp;
      totalStats.attack += finalStats.attack;
      totalStats.defense += finalStats.defense;
      totalStats.spAttack += finalStats.spAttack;
      totalStats.spDefense += finalStats.spDefense;
      totalStats.speed += finalStats.speed;

      return {
        ...member,
        // Agregamos info visual y stats calculados
        pokemonName: member.pokemon.name,
        pokemonImage: member.pokemon.image,
        finalStats,
        totalBaseStats: Object.values(finalStats).reduce((a, b) => a + b, 0)
      };
    });

    // 3. Promedios para el Gráfico de Radar
    const averageStats = {
      hp: Math.round(totalStats.hp / members.length),
      attack: Math.round(totalStats.attack / members.length),
      defense: Math.round(totalStats.defense / members.length),
      spAttack: Math.round(totalStats.spAttack / members.length),
      spDefense: Math.round(totalStats.spDefense / members.length),
      speed: Math.round(totalStats.speed / members.length),
    };

    // 4. Análisis de Tipos
    const typeCount: Record<string, number> = {};
    members.forEach(m => m.pokemon.types.forEach(t => typeCount[t] = (typeCount[t] || 0) + 1));

    const warnings: string[] = [];
    Object.entries(typeCount).forEach(([type, count]) => {
      if (count >= 3) warnings.push(`⚠️ ¡Cuidado! Tienes ${count} Pokémon débiles a lo mismo (Tipo ${type}).`);
    });
    if (warnings.length === 0) warnings.push('✅ Cobertura de tipos excelente.');

    // 5. MVP (El más fuerte según stats calculados)
    const mvp = processedMembers.reduce((prev, curr) => (prev.totalBaseStats > curr.totalBaseStats) ? prev : curr);

    return {
      teamName: team.name,
      averageStats, // <--- ESTO es lo que el gráfico necesita y antes no tenías
      typeDistribution: typeCount,
      warnings,
      mvp: {
        name: mvp.nickname || mvp.pokemon.name,
        image: mvp.pokemon.image,
        totalStats: mvp.totalBaseStats
      },
      members: processedMembers // Devolvemos la lista procesada
    };
  }

  async remove(id: string, userId: string) {
    // Usamos deleteMany para asegurar que solo el dueño pueda borrarlo
    return this.prisma.team.deleteMany({
      where: { id, userId }
    });
  }
}