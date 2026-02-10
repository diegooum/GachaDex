import { Injectable, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PokemonService {
  
  constructor(private prisma: PrismaService) {}

  // --- MÉTODOS PÚBLICOS (API EXTERNA) ---

  async findAll(limit: number = 20, offset: number = 0) {
    const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
    
    return data.results.map((pokemon) => {
      const segments = pokemon.url.split('/');
      const id = segments[segments.length - 2];
      return {
        id: Number(id),
        name: pokemon.name,
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      };
    });
  }

  async searchByName(term: string) {
    const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon?limit=10000`);
    
    const filtered = data.results.filter((p: any) => 
      p.name.includes(term.toLowerCase())
    );

    const topResults = filtered.slice(0, 20);

    return topResults.map((pokemon: any) => {
      const segments = pokemon.url.split('/');
      const id = segments[segments.length - 2];
      return {
        id: Number(id),
        name: pokemon.name,
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      };
    });
  }

  // ✅ MÉTODO ACTUALIZADO PARA GUARDAR EN BD
  async findOne(term: string) {
    const termStr = term.toString().toLowerCase();

    // 1. Buscamos el Pokémon base en la API
    let pokemonData;
    try {
      const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${termStr}`);
      pokemonData = data;

      // 👇👇 AQUÍ ESTÁ EL ARREGLO MÁGICO 👇👇
      const exists = await this.prisma.pokemon.findUnique({ where: { id: pokemonData.id } });
      
      if (!exists) {
         await this.prisma.pokemon.create({
            data: {
              id: pokemonData.id,
              name: pokemonData.name,
              image: pokemonData.sprites.other['official-artwork'].front_default || pokemonData.sprites.front_default,
              types: pokemonData.types.map((t: any) => t.type.name),
              hp: pokemonData.stats[0].base_stat,
              attack: pokemonData.stats[1].base_stat,
              defense: pokemonData.stats[2].base_stat,
              spAttack: pokemonData.stats[3].base_stat,
              spDefense: pokemonData.stats[4].base_stat,
              speed: pokemonData.stats[5].base_stat,
            }
         });
      }
      // 👆👆 FIN DEL GUARDADO AUTOMÁTICO 👆👆

    } catch (error) {
      throw new NotFoundException(`Pokemon ${term} no encontrado`);
    }

    // 2. Buscamos la Especie
    let speciesData;
    try {
        const { data } = await axios.get(pokemonData.species.url);
        speciesData = data;
    } catch (error) {
        console.log("Error buscando especie:", error.message);
        speciesData = {}; 
    }

    // 3. Procesamos Descripciones
    const descriptions: any = {};
    if (speciesData.flavor_text_entries) {
      speciesData.flavor_text_entries.forEach((entry: any) => {
        const lang = entry.language.name;
        if (['es', 'en', 'de'].includes(lang)) {
            descriptions[lang] = entry.flavor_text.replace(/[\n\f]/g, ' '); 
        }
      });
    }

    // 4. Cadena Evolutiva (AHORA RECURSIVA PARA EEVEE) 🧬
    let evolutions: any[] = [];
    if (speciesData.evolution_chain) {
        try {
            const { data: evoData } = await axios.get(speciesData.evolution_chain.url);
            // Usamos la nueva función auxiliar para procesar el árbol completo
            evolutions = this.parseEvolutionChain(evoData.chain);
        } catch (error) {
            console.log("Error buscando evoluciones:", error.message);
        }
    }

    // 5. Devolvemos todo junto
    return {
      id: pokemonData.id,
      name: pokemonData.name,
      image: pokemonData.sprites.other['official-artwork'].front_default,
      types: pokemonData.types.map((t: any) => t.type.name),
      cry: pokemonData.cries.latest,
      stats: pokemonData.stats.map((s: any) => ({
        name: s.stat.name,
        value: s.base_stat,
      })),
      descriptions: descriptions, 
      evolutions: evolutions, // Ahora esto es una estructura de árbol, no un array plano
    };
  }

  async findByType(typeName: string) {
    const { data } = await axios.get(`https://pokeapi.co/api/v2/type/${typeName.toLowerCase()}`);
    
    return data.pokemon.map((entry: any) => {
      const pokemon = entry.pokemon;
      const segments = pokemon.url.split('/');
      const id = segments[segments.length - 2];

      return {
        id: Number(id),
        name: pokemon.name,
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      };
    });
  }

  // --- MÉTODOS PRIVADOS / DE USUARIO (REQUIEREN AUTH) ---

  async toggleFavorite(id: number, userId: string) {
    const pokemonExists = await this.prisma.pokemon.findUnique({ where: { id } });
    if (!pokemonExists) await this.findOne(id.toString());

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { favorites: true } 
    });

    if (!user) throw new NotFoundException('Usuario no encontrado');

    const isFavorite = user.favorites.some(p => p.id === id);

    if (isFavorite) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { favorites: { disconnect: { id } } },
      });
      return { message: 'Eliminado de favoritos', isFavorite: false };
    } else {
      await this.prisma.user.update({
        where: { id: userId },
        data: { favorites: { connect: { id } } },
      });
      return { message: 'Agregado a favoritos', isFavorite: true };
    }
  }

  async getFavorites(userId: string) {
    const userWithFavorites = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { favorites: { orderBy: { id: 'asc' } } }, 
    });

    if (!userWithFavorites) return [];

    return userWithFavorites.favorites.map(poke => ({
      id: poke.id,
      name: poke.name,
      image: poke.image 
    }));
  }

  // --- IA Y RECOMENDACIONES ---

  async getRecommendations(id: number) {
    const original = await this.findOne(id.toString());
    const type = original.types[0];
    const { data } = await axios.get(`https://pokeapi.co/api/v2/type/${type}`);
    
    const candidates = data.pokemon
      .map((p: any) => p.pokemon.name)
      .filter((name: string) => name !== original.name)
      .sort(() => 0.5 - Math.random())
      .slice(0, 8);

    const candidatesData = await Promise.all(
      candidates.map(async (name: string) => {
        const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${name}`);
        return {
            name: data.name,
            id: data.id,
            image: data.sprites.other['official-artwork'].front_default,
            stats: data.stats.map((s: any) => s.base_stat)
        };
      })
    );

    const originalStats = original.stats.map((s: any) => s.value);

    const recommendations = candidatesData.map(candidate => {
      let sumDiffSq = 0;
      for (let i = 0; i < 6; i++) {
        const diff = candidate.stats[i] - originalStats[i];
        sumDiffSq += diff * diff;
      }
      const distance = Math.sqrt(sumDiffSq);

      return { ...candidate, distance };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);

    return recommendations;
  }

  // 👇👇👇 NUEVO MÉTODO AUXILIAR RECURSIVO 👇👇👇
  // Este método convierte el árbol complejo de la API en una lista plana fácil de usar
  // 👇 MÉTODO CORREGIDO PARA VISUALIZACIÓN POR COLUMNAS 👇
  private parseEvolutionChain(chain: any): any[][] {
    const stages: any[][] = [];

    // Función auxiliar recursiva interna para recorrer el árbol
    const traverse = (node: any, level: number) => {
      // 1. Si no existe la "columna" para este nivel, la creamos
      if (!stages[level]) {
        stages[level] = [];
      }

      const urlParts = node.species.url.split('/');
      const id = urlParts[urlParts.length - 2];

      // 2. Agregamos el Pokémon a su columna correspondiente
      stages[level].push({
        id: Number(id),
        name: node.species.name,
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      });

      // 3. Seguimos bajando a los hijos (siguiente nivel/columna)
      if (node.evolves_to && node.evolves_to.length > 0) {
        node.evolves_to.forEach((child: any) => {
          traverse(child, level + 1);
        });
      }
    };

    // Iniciamos el recorrido
    traverse(chain, 0);

    return stages;
  }
}