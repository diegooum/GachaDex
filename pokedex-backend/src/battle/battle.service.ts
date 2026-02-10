import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BattleService {
  constructor(private prisma: PrismaService) {}

  // Constantes de simulación
  private readonly SIMULATIONS_COUNT = 500; // Haremos 50 peleas por petición
  private readonly MOVE_POWER = 90; // Asumimos un ataque fuerte genérico (ej: Thunderbolt)
  private readonly LEVEL = 50;

  async simulateBattle(pokemon1Id: number, pokemon2Id: number) {
    // 1. Buscamos a los contendientes
    const p1Base = await this.prisma.pokemon.findUnique({ where: { id: pokemon1Id } });
    const p2Base = await this.prisma.pokemon.findUnique({ where: { id: pokemon2Id } });

    if (!p1Base || !p2Base) throw new NotFoundException('Uno de los Pokémon no existe');

    // 2. Preparamos los datos de combate (Nivel 50)
    // Nota: Aquí usamos los stats base directos para simplificar la v1. 
    // En el futuro podemos sumar IVs/EVs si el usuario los tiene editados.
    const p1 = this.calculateBattleStats(p1Base);
    const p2 = this.calculateBattleStats(p2Base);

    let p1Wins = 0;
    let p2Wins = 0;

    // 3. ¡A PELEAR! Simulamos X veces
    for (let i = 0; i < this.SIMULATIONS_COUNT; i++) {
      const winner = this.runSingleBattle({ ...p1 }, { ...p2 }); // Pasamos copias para reiniciar HP
      if (winner === 'p1') p1Wins++;
      else p2Wins++;
    }

    // 4. Retornamos resultados
    return {
      pokemon1: { name: p1Base.name, image: p1Base.image, wins: p1Wins },
      pokemon2: { name: p2Base.name, image: p2Base.image, wins: p2Wins },
      winRateP1: Math.round((p1Wins / this.SIMULATIONS_COUNT) * 100),
      totalSimulations: this.SIMULATIONS_COUNT,
      message: p1Wins > p2Wins 
        ? `¡${p1Base.name} domina con un ${Math.round((p1Wins / this.SIMULATIONS_COUNT) * 100)}% de victorias!`
        : `¡${p2Base.name} lleva la ventaja!`
    };
  }

  // --- LÓGICA PRIVADA ---

  // Convierte stats base a stats reales de Nivel 50 (aprox)
  private calculateBattleStats(poke: any) {
    return {
      id: poke.id,
      name: poke.name,
      hp: Math.floor(((poke.hp * 2 + 31 + 63) * this.LEVEL) / 100) + 60,
      currentHp: Math.floor(((poke.hp * 2 + 31 + 63) * this.LEVEL) / 100) + 60,
      attack: Math.floor(((poke.attack * 2 + 31 + 63) * this.LEVEL) / 100) + 5,
      defense: Math.floor(((poke.defense * 2 + 31 + 63) * this.LEVEL) / 100) + 5,
      speed: Math.floor(((poke.speed * 2 + 31 + 63) * this.LEVEL) / 100) + 5,
    };
  }

  // Ejecuta UNA batalla hasta que alguien cae
  private runSingleBattle(fighter1: any, fighter2: any): string {
    let turn = 1;
    
    // El más rápido pega primero
    let first = fighter1.speed >= fighter2.speed ? fighter1 : fighter2;
    let second = fighter1.speed >= fighter2.speed ? fighter2 : fighter1;

    // Bucle de turnos
    while (fighter1.currentHp > 0 && fighter2.currentHp > 0) {
      if (turn > 20) break; // Evitar bucles infinitos (Metapod vs Metapod)

      // Turno del 1ro
      const damage1 = this.calculateDamage(first, second);
      second.currentHp -= damage1;
      if (second.currentHp <= 0) return first === fighter1 ? 'p1' : 'p2';

      // Turno del 2do
      const damage2 = this.calculateDamage(second, first);
      first.currentHp -= damage2;
      if (first.currentHp <= 0) return second === fighter1 ? 'p1' : 'p2';

      turn++;
    }
    
    // Si se acaba el tiempo, gana el que tenga más % de HP
    return (fighter1.currentHp / fighter1.hp) > (fighter2.currentHp / fighter2.hp) ? 'p1' : 'p2';
  }

  // LA FÓRMULA OFICIAL
  // Daño = (((2 * Nivel / 5 + 2) * Ataque * Poder / Defensa) / 50) + 2
  private calculateDamage(attacker: any, defender: any): number {
    // Factor aleatorio entre 0.85 y 1.00 (Esencia de Pokémon)
    const randomFactor = (Math.floor(Math.random() * 16) + 85) / 100;
    
    // Crítico (1/16 de probabilidad)
    const isCritical = Math.random() < 0.0625;
    const critFactor = isCritical ? 1.5 : 1;

    const baseDamage = Math.floor(
      Math.floor(
        Math.floor((2 * this.LEVEL) / 5 + 2) * attacker.attack * this.MOVE_POWER / defender.defense
      ) / 50
    ) + 2;

    return Math.floor(baseDamage * randomFactor * critFactor);
  }
}