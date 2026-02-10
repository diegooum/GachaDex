import { useEffect, useState } from 'react';
import DailyRewardModal from './components/DailyRewardModal';
import axios from 'axios';
import {
  Radar, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from 'recharts';
import EditMemberModal from './components/EditMemberModal';
import TeamRadarChart from './components/TeamRadarChart';
import { useSearchParams, useNavigate } from 'react-router-dom';

// --- INTERFACES & DATOS ESTÁTICOS ---

interface PokemonSummary {
  id: number;
  name: string;
  image: string;
  isShiny?: boolean;
}

interface PokemonDetail extends PokemonSummary {
  types: string[];
  cry: string;
  stats: { name: string; value: number }[];
  descriptions: { [key: string]: string };
  evolutions: { id: number; name: string; image: string }[];
  baseStats?: { hp: number; atk: number; def: number; spa: number; spd: number; spe: number };
}

interface User {
  id: string;
  name: string;
  email: string;
  token: string;
}

interface TeamMember {
  uniqueId: string;
  pokemon: PokemonDetail;
  nickname?: string;
  item?: string;
  nature?: string;
  ability?: string;
  moves: (string | null)[];
}

interface TeamAnalysis {
  id?: string;
  teamName: string;
  averageStats: {
    hp: number; attack: number; defense: number;
    spAttack: number; spDefense: number; speed: number;
  };
  typeDistribution: { [key: string]: number };
  warnings: string[];
  mvp: {
    name: string;
    image: string;
    totalStats: number;
  };
  members: {
    id: number;
    name: string;
    pokemonName?: string;
    image: string;
    pokemonImage?: string;
    types: string[];
    item?: string;
    nature?: string;
    moves?: string[];
  }[];
}

// --- TRADUCCIONES COMPLETAS ---
const translations = {
  es: {
    pokedex: 'POKÉDEX',
    digitalEncyclopedia: 'ENCICLOPEDIA DIGITAL',
    logout: 'SALIR',
    login: 'INGRESAR',
    all: 'TODOS',
    favorites: 'FAVORITOS',
    collection: 'COLECCIÓN',
    searchPlaceholder: 'Buscar Pokémon...',
    filterByType: 'Filtrar por Tipo',
    addToTeam: '+ EQUIPO',
    loadMore: 'Cargar más Pokémon',
    myTeam: 'MI EQUIPO',
    analyze: 'ANALIZAR',
    analyzing: 'ANALIZANDO...',
    teamAnalysis: 'ANÁLISIS DE EQUIPO',
    poweredByAI: 'Powered by AI',
    mvp: 'MVP',
    totalStats: 'ESTADÍSTICAS TOTALES',
    teamBalance: 'Balance del Equipo',
    diagnosis: 'Diagnóstico',
    typeComposition: 'Composición de Tipos',
    signIn: 'INICIAR SESIÓN',
    createAccount: 'CREAR CUENTA',
    enterData: 'Ingresa tus datos',
    registerTrainer: 'Regístrate como entrenador',
    trainerName: 'Nombre de Entrenador',
    email: 'Correo Electrónico',
    password: 'Contraseña',
    enter: 'ENTRAR',
    register: 'REGISTRARSE',
    noAccount: '¿No tienes cuenta? Regístrate',
    hasAccount: '¿Ya tienes cuenta? Inicia sesión',
    sound: 'SONIDO',
    favorite: 'FAVORITO',
    save: 'GUARDAR',
    evolutionChain: 'Cadena Evolutiva',
    baseStats: 'Estadísticas Base',
    similarPokemon: 'Pokémon Similares',
    calculating: 'Calculando...',
    distance: 'Dist',
    pokemonBattle: 'BATALLA POKÉMON',
    player: 'JUGADOR',
    total: 'TOTAL',
    comparison: 'Comparación',
    teamFull: 'Equipo lleno - Máximo 6 Pokémon',
    exitBattle: 'SALIR VS',
    battle: 'BATALLA',
    noDescription: 'Sin descripción',
    daily: 'DIARIO',
    myProfile: 'MI PERFIL',
    share: 'COMPARTIR',
    simulateBattle: 'SIMULAR BATALLA',
    simulating: 'CALCULANDO...',
    teamLineup: 'Alineación del Equipo',
    shiny: 'SHINY',
    beta: 'Beta',
    result: 'Resultado',
    simulations: 'Simulaciones',
    reset: 'REINICIAR',
  },
  en: {
    pokedex: 'POKÉDEX',
    digitalEncyclopedia: 'DIGITAL ENCYCLOPEDIA',
    logout: 'LOGOUT',
    login: 'LOGIN',
    all: 'ALL',
    favorites: 'FAVORITES',
    collection: 'COLLECTION',
    searchPlaceholder: 'Search Pokémon...',
    filterByType: 'Filter by Type',
    addToTeam: '+ TEAM',
    loadMore: 'Load more Pokémon',
    myTeam: 'MY TEAM',
    analyze: 'ANALYZE',
    analyzing: 'ANALYZING...',
    teamAnalysis: 'TEAM ANALYSIS',
    poweredByAI: 'Powered by AI',
    mvp: 'MVP',
    totalStats: 'TOTAL STATS',
    teamBalance: 'Team Balance',
    diagnosis: 'Diagnosis',
    typeComposition: 'Type Composition',
    signIn: 'SIGN IN',
    createAccount: 'CREATE ACCOUNT',
    enterData: 'Enter your credentials',
    registerTrainer: 'Register as trainer',
    trainerName: 'Trainer Name',
    email: 'Email',
    password: 'Password',
    enter: 'ENTER',
    register: 'REGISTER',
    noAccount: "Don't have an account? Sign up",
    hasAccount: 'Already have an account? Sign in',
    sound: 'SOUND',
    favorite: 'FAVORITE',
    save: 'SAVE',
    evolutionChain: 'Evolution Chain',
    baseStats: 'Base Stats',
    similarPokemon: 'Similar Pokémon',
    calculating: 'Calculating...',
    distance: 'Dist',
    pokemonBattle: 'POKÉMON BATTLE',
    player: 'PLAYER',
    total: 'TOTAL',
    comparison: 'Comparison',
    teamFull: 'Team full - Max 6 Pokémon',
    exitBattle: 'EXIT VS',
    battle: 'BATTLE',
    noDescription: 'No description available',
    daily: 'DAILY',
    myProfile: 'MY PROFILE',
    share: 'SHARE',
    simulateBattle: 'SIMULATE BATTLE',
    simulating: 'CALCULATING...',
    teamLineup: 'Team Lineup',
    shiny: 'SHINY',
    beta: 'Beta',
    result: 'Result',
    simulations: 'Simulations',
    reset: 'RESET',
  },
  de: {
    pokedex: 'POKÉDEX',
    digitalEncyclopedia: 'DIGITALE ENZYKLOPÄDIE',
    logout: 'ABMELDEN',
    login: 'ANMELDEN',
    all: 'ALLE',
    favorites: 'FAVORITEN',
    collection: 'SAMMLUNG',
    searchPlaceholder: 'Pokémon suchen...',
    filterByType: 'Nach Typ filtern',
    addToTeam: '+ TEAM',
    loadMore: 'Mehr Pokémon laden',
    myTeam: 'MEIN TEAM',
    analyze: 'ANALYSIEREN',
    analyzing: 'ANALYSIERE...',
    teamAnalysis: 'TEAM-ANALYSE',
    poweredByAI: 'Unterstützt von KI',
    mvp: 'MVP',
    totalStats: 'GESAMTSTATISTIKEN',
    teamBalance: 'Team-Balance',
    diagnosis: 'Diagnose',
    typeComposition: 'Typ-Zusammensetzung',
    signIn: 'ANMELDEN',
    createAccount: 'KONTO ERSTELLEN',
    enterData: 'Geben Sie Ihre Daten ein',
    registerTrainer: 'Als Trainer registrieren',
    trainerName: 'Trainername',
    email: 'E-Mail',
    password: 'Passwort',
    enter: 'EINTRETEN',
    register: 'REGISTRIEREN',
    noAccount: 'Kein Konto? Registrieren',
    hasAccount: 'Bereits ein Konto? Anmelden',
    sound: 'TON',
    favorite: 'FAVORIT',
    save: 'SPEICHERN',
    evolutionChain: 'Evolutionskette',
    baseStats: 'Basis-Statistiken',
    similarPokemon: 'Ähnliche Pokémon',
    calculating: 'Berechnung läuft...',
    distance: 'Abst',
    pokemonBattle: 'POKÉMON-KAMPF',
    player: 'SPIELER',
    total: 'GESAMT',
    comparison: 'Vergleich',
    teamFull: 'Team voll - Max 6 Pokémon',
    exitBattle: 'KAMPF BEENDEN',
    battle: 'KAMPF',
    noDescription: 'Keine Beschreibung verfügbar',
    daily: 'TÄGLICH',
    myProfile: 'MEIN PROFIL',
    share: 'TEILEN',
    simulateBattle: 'KAMPF SIMULIEREN',
    simulating: 'BERECHNE...',
    teamLineup: 'Team-Aufstellung',
    shiny: 'SCHILLERND',
    beta: 'Beta',
    result: 'Ergebnis',
    simulations: 'Simulationen',
    reset: 'ZURÜCKSETZEN',
  },
};

// --- CONFIGURACIÓN ESTÉTICA ---
const typeColors: { [key: string]: string } = {
  fire: 'bg-orange-500', water: 'bg-blue-500', grass: 'bg-green-600',
  electric: 'bg-yellow-400', psychic: 'bg-pink-500', ice: 'bg-cyan-400',
  dragon: 'bg-purple-600', dark: 'bg-gray-800', fairy: 'bg-pink-300',
  normal: 'bg-gray-400', fighting: 'bg-red-700', flying: 'bg-blue-300',
  poison: 'bg-purple-500', ground: 'bg-yellow-600', rock: 'bg-yellow-800',
  bug: 'bg-lime-500', ghost: 'bg-purple-700', steel: 'bg-gray-500',
};

const statShortNames: { [key: string]: string } = {
  hp: 'HP', attack: 'ATK', defense: 'DEF',
  'special-attack': 'SPA', 'special-defense': 'SPD', speed: 'SPE',
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  // --- ESTADOS ---
  const [pokemons, setPokemons] = useState<PokemonSummary[]>([]);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetail | null>(null);
  const [language, setLanguage] = useState('es');
  const [isFavorite, setIsFavorite] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [showDaily, setShowDaily] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  // Auth
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  // UI Control
  const [offset, setOffset] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [viewMode, setViewMode] = useState<'all' | 'favorites' | 'collection'>('all');
  const [isRetro, setIsRetro] = useState(false);

  // Battle Mode
  const [isBattleMode, setIsBattleMode] = useState(false);
  const [contenders, setContenders] = useState<PokemonDetail[]>([]);
  const [battleResult, setBattleResult] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Team Management
  const [myTeam, setMyTeam] = useState<TeamMember[]>([]);
  const [analysis, setAnalysis] = useState<TeamAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Translation helper
  const t = translations[language as keyof typeof translations];

  // --- EFECTOS ---
  useEffect(() => {
    loadPokemons(0);
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      if (isSearching) {
        setIsSearching(false);
        loadPokemons(0);
      }
      return;
    }
    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const { data } = await axios.get(`${API_URL}/pokemon/search?term=${searchTerm.toLowerCase()}`);
        setPokemons(data);
      } catch (error) { console.error("Búsqueda sin resultados", error); setPokemons([]); }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const updateMember = (updatedMember: TeamMember) => {
    setMyTeam(prev => prev.map(m =>
      m.uniqueId === updatedMember.uniqueId ? updatedMember : m
    ));
    setEditingMember(null);
  };

  useEffect(() => {
    const sharedTeamId = searchParams.get('team_id');
    if (sharedTeamId) {
      const loadSharedAnalysis = async () => {
        setIsAnalyzing(true);
        try {
          const { data } = await axios.get(`${API_URL}/teams/${sharedTeamId}/analysis`);
          setAnalysis({ ...data, id: sharedTeamId });
          setSearchParams({});
        } catch (error) {
          console.error("Link inválido o expirado", error);
        } finally {
          setIsAnalyzing(false);
        }
      };
      loadSharedAnalysis();
    }
  }, [searchParams, setSearchParams]);

  // --- FUNCIONES LOGICAS ---
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const payload = authMode === 'login' ? { email, password } : { email, password, name };
      const { data } = await axios.post(`${API_URL}${endpoint}`, payload);
      setUser(data);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('user', JSON.stringify(data));
      setShowAuthModal(false);
      setEmail(''); setPassword(''); setName('');
    } catch (error) { alert("Error en autenticación"); }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setViewMode('all');
    setMyTeam([]);
    setAnalysis(null);
    loadPokemons(0);
  };

  const loadPokemons = async (currentOffset: number) => {
    try {
      const { data } = await axios.get(`${API_URL}/pokemon?limit=20&offset=${currentOffset}`);
      if (currentOffset === 0) setPokemons(data);
      else setPokemons((prev) => [...prev, ...data]);
      setOffset(currentOffset + 20);
    } catch (error) { console.error(error); }
  };

  const showFavorites = async () => {
    if (!user) { setAuthMode('login'); setShowAuthModal(true); return; }
    try {
      // 🛡️ Obtenemos el token directamente del storage para evitar el 401
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_URL}/pokemon/favorites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPokemons(data);
      setViewMode('favorites');
      setOffset(0);
    } catch (error) { console.error("Error en favoritos:", error); }
  };

  const showCollection = async () => {
    if (!user) { setAuthMode('login'); setShowAuthModal(true); return; }
    setIsSearching(true);
    try {
      const token = localStorage.getItem('token');
      const { data: collectionData } = await axios.get(`${API_URL}/gamification/collection`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const promises = collectionData.map(async (item: any) => {
        const { data: pokeDetails } = await axios.get(`${API_URL}/pokemon/${item.pokemonId}`);

        // ✨ Lógica GachaDex: Si es Shiny, forzamos la imagen variocolor oficial
        const baseUrl = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";
        const finalImage = item.isShiny
          ? `${baseUrl}/shiny/${item.pokemonId}.png`
          : pokeDetails.image;

        return {
          id: pokeDetails.id,
          name: pokeDetails.name,
          image: finalImage,
          isShiny: item.isShiny,
        };
      });

      const formattedCollection = await Promise.all(promises);
      setPokemons(formattedCollection);
      setViewMode('collection');
      setOffset(0);
    } catch (error) {
      console.error("Error cargando colección", error);
    } finally {
      setIsSearching(false);
    }
  };

  const showAll = () => {
    setViewMode('all');
    setSearchTerm('');
    loadPokemons(0);
  };

  const filterByType = async (type: string) => {
    setIsSearching(true);
    setSearchTerm('');
    try {
      const { data } = await axios.get(`${API_URL}/pokemon/type/${type}`);
      setPokemons(data);
    } catch (error) { console.error(error); }
  };

  const fetchPokemonDetail = async (id: number) => {
    try {
      setRecommendations([]);
      const { data } = await axios.get(`${API_URL}/pokemon/${id.toString()}`);
      setSelectedPokemon(data);
      setIsFavorite(false);
      axios.get(`${API_URL}/pokemon/${id}/recommendations`).then(res => setRecommendations(res.data));
    } catch (error) { console.error(error); }
  };

  const toggleFavorite = async () => {
    if (!selectedPokemon) return;
    if (!user) { setAuthMode('login'); setShowAuthModal(true); return; }
    try {
      const { data } = await axios.post(`${API_URL}/pokemon/favorite/${selectedPokemon.id}`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setIsFavorite(data.isFavorite);
    } catch (error) { console.error("Error favoritos", error); }
  };

  const playCry = () => {
    if (selectedPokemon?.cry) {
      const audio = new Audio(selectedPokemon.cry);
      audio.volume = 0.5;
      audio.play();
    }
  };

  const addToTeam = (pokemon: PokemonSummary) => {
    if (myTeam.length >= 6) {
      alert(t.teamFull);
      return;
    }
    const pokemonAsDetail: PokemonDetail = {
      ...pokemon,
      types: [],
      cry: '',
      stats: [],
      descriptions: {},
      evolutions: []
    } as PokemonDetail;
    const newMember: TeamMember = {
      uniqueId: crypto.randomUUID(),
      pokemon: pokemonAsDetail,
      moves: [null, null, null, null],
      item: undefined,
      nature: undefined,
      ability: undefined
    };
    setMyTeam([...myTeam, newMember]);
  };

  const removeFromTeam = (memberUniqueId: string) => {
    setMyTeam(prev => prev.filter(member => member.uniqueId !== memberUniqueId));
  };

  const isInTeam = (pokemonId: number) => {
    return myTeam.some(member => member.pokemon.id === pokemonId);
  };

  const saveAndAnalyzeTeam = async () => {
    if (!user) {
      setAuthMode('login');
      setShowAuthModal(true);
      return;
    }
    if (myTeam.length === 0) return;
    setIsAnalyzing(true);
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Tu sesión ha expirado. Por favor inicia sesión nuevamente.");
      setAuthMode('login');
      setShowAuthModal(true);
      setIsAnalyzing(false);
      return;
    }
    try {
      const teamPayload = {
        name: `Equipo de ${user.name}`,
        members: myTeam.map((member, index) => ({
          pokemonId: member.pokemon.id,
          order: index,
          nickname: member.nickname,
          item: member.item,
          nature: member.nature,
          ability: member.ability,
          move1: member.moves[0] || null,
          move2: member.moves[1] || null,
          move3: member.moves[2] || null,
          move4: member.moves[3] || null,
        }))
      };
      const { data: teamData } = await axios.post(
        `${API_URL}/teams`,
        teamPayload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { data: analysisData } = await axios.get(
        `${API_URL}/teams/${teamData.id}/analysis`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAnalysis({ ...analysisData, id: teamData.id });
    } catch (error) {
      console.error("Error al analizar:", error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        alert("Error de permisos (401). Intenta salir y volver a entrar.");
      } else {
        alert("Ocurrió un error al analizar. Revisa que el backend esté corriendo.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const shareTeam = async () => {
    if (!analysis) return;
    const shareUrl = `${window.location.origin}?team_id=${analysis.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      prompt("¡Link copiado! (Ctrl+V para pegar) o cópialo de aquí:", shareUrl);
    } catch (err) {
      console.error('Error al copiar', err);
      prompt('Copia este link:', shareUrl);
    }
  };

  const handlePokemonClick = async (id: number) => {
    if (!isBattleMode) { fetchPokemonDetail(id); return; }
    try {
      const { data } = await axios.get(`${API_URL}/pokemon/${id.toString()}`);
      setContenders((prev) => {
        const newList = [...prev, data];
        if (newList.length > 2) return [data];
        return newList;
      });
    } catch (error) { console.error(error); }
  };

  const exitBattleMode = () => {
    setIsBattleMode(false);
    setContenders([]);
  };

  const simulateBattle = async () => {
    if (contenders.length !== 2) return;
    setIsSimulating(true);
    setBattleResult(null);
    try {
      const { data } = await axios.post(`${API_URL}/battle/simulate`, {
        pokemon1Id: contenders[0].id,
        pokemon2Id: contenders[1].id
      });
      setBattleResult(data);
    } catch (error) {
      console.error("Error en la batalla", error);
      alert("Error simulando la batalla. Asegúrate que el backend esté corriendo.");
    } finally {
      setIsSimulating(false);
    }
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-white pb-32">

      {/* HEADER UNIFICADO */}
      <header className="bg-red-600 shadow-lg sticky top-0 z-40 border-b-4 border-red-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center gap-4">

          {/* LOGO */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none transition-transform hover:scale-105 group"
            onClick={() => navigate('/')}
          >
            <div className="relative w-12 h-12 flex items-center justify-center bg-red-600 rounded-full border-2 border-white shadow-md overflow-hidden">
              <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-900 transform -translate-y-1/2"></div>
              <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-white rounded-full border-4 border-gray-900 transform -translate-x-1/2 -translate-y-1/2 z-10"></div>
              <div className="absolute bottom-0 w-full h-1/2 bg-white"></div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black tracking-tighter italic text-white drop-shadow-md leading-none group-hover:text-yellow-100 transition-colors" style={{ fontFamily: 'Arial Black, sans-serif' }}>
                GACHA<span className="text-yellow-400">DEX</span>
              </h1>
              <p className="text-[10px] font-bold text-red-200 tracking-widest uppercase">
                {t.beta} v1.0
              </p>
            </div>
          </div>

          {/* CONTROLES DERECHA */}
          <div className="flex gap-2 items-center flex-wrap justify-end">

            {/* GRUPO 1: IDIOMA */}
            <div className="flex bg-white rounded-lg border-2 border-black overflow-hidden shadow-md h-9">
              {['es', 'en', 'de'].map(lang => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang as any)}
                  className={`px-3 text-xs font-bold uppercase transition-colors h-full ${language === lang ? 'bg-blue-600 text-white' : 'bg-white text-black hover:bg-gray-100'
                    }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* GRUPO 2: USUARIO */}
            {user ? (
              <div className="flex items-center gap-2 bg-yellow-400 px-3 py-2 rounded-lg border-2 border-black shadow-md h-9">
                <div className="w-5 h-5 bg-red-600 rounded-full border-2 border-black flex items-center justify-center">
                  <span className="text-white text-[10px] font-bold">{user.name.charAt(0)}</span>
                </div>
                <span className="text-xs font-bold text-black hidden sm:block">{user.name}</span>
                <button onClick={logout} className="text-[10px] font-bold text-red-700 underline">{t.logout}</button>
              </div>
            ) : (
              <button
                onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-yellow-400 text-black border-2 border-black shadow-md hover:bg-yellow-300 h-9"
              >
                {t.login}
              </button>
            )}

            {/* SEPARADOR VISUAL */}
            <div className="w-px h-6 bg-red-400 hidden md:block"></div>

            {/* GRUPO 3: ACCIONES */}
            {user && (
              <>
                <button
                  onClick={() => setShowDaily(true)}
                  className="group bg-green-600 text-white text-xs font-bold px-3 py-2 rounded-lg border-2 border-black hover:bg-green-500 transition-colors shadow-md h-9 flex items-center gap-1"
                >
                  <svg
                    className="w-3 h-3 animate-bounce"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M4 8h12v10H4V8z" />
                    <path d="M3 6h14v2H3V6z" />
                    <path d="M10 6v12" />
                    <path d="M7.5 6c-1.5 0-2.5-1-2.5-2s1-2 2.5-2C9 2 10 4 10 4s1-2 2.5-2c1.5 0 2.5 1 2.5 2s-1 2-2.5 2" />
                  </svg>

                  <span className="hidden sm:inline">{t.daily}</span>
                </button>


                <button
                  onClick={() => navigate(`/profile/${user.id}`)}
                  className="bg-purple-600 text-white text-xs font-bold px-3 py-2 rounded-lg border-2 border-black hover:bg-purple-500 transition-colors shadow-md h-9 flex items-center gap-1"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <span className="hidden sm:inline">{t.myProfile}</span>
                </button>
              </>
            )}

            {/* SEPARADOR VISUAL */}
            <div className="w-px h-6 bg-red-400 hidden md:block"></div>

            {/* GRUPO 4: MODOS */}
            <button
              onClick={() => setIsRetro(!isRetro)}
              className={`px-3 py-2 rounded-lg text-xs font-bold border-2 border-black shadow-md transition-colors h-9 ${isRetro ? 'bg-purple-500 text-white' : 'bg-white text-black hover:bg-gray-100'
                }`}
            >
              {isRetro ? '8-BIT' : 'HD'}
            </button>

            <button
              onClick={() => { setIsBattleMode(!isBattleMode); setContenders([]); }}
              className={`px-3 py-2 rounded-lg text-xs font-bold border-2 border-black shadow-md transition-colors h-9 flex items-center gap-1 ${isBattleMode ? 'bg-orange-500 text-white' : 'bg-white text-black hover:bg-gray-100'
                }`}
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
              </svg>
              <span className="hidden lg:inline">{isBattleMode ? t.exitBattle : t.battle}</span>
            </button>

          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">

        {/* BARRA CONTROL */}
        <div className="bg-blue-600 rounded-xl p-4 mb-6 border-4 border-blue-800 shadow-lg">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={showAll}
                className={`px-6 py-2 rounded-lg font-bold border-2 border-black shadow-md transition-colors ${viewMode === 'all' ? 'bg-yellow-400 text-black' : 'bg-white text-black hover:bg-gray-50'
                  }`}
              >
                {t.all}
              </button>
              <button
                onClick={showFavorites}
                className={`px-6 py-2 rounded-lg font-bold border-2 border-black shadow-md transition-colors ${viewMode === 'favorites' ? 'bg-yellow-400 text-black' : 'bg-white text-black hover:bg-gray-50'
                  }`}
              >
                {t.favorites}
              </button>
              <button
                onClick={showCollection}
                className={`px-6 py-2 rounded-lg font-bold border-2 border-black shadow-md flex items-center gap-2 transition-colors ${viewMode === 'collection' ? 'bg-purple-600 text-white' : 'bg-white text-black hover:bg-gray-50'
                  }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
                <span className="uppercase">{t.collection}</span>
              </button>
            </div>

            <div className="relative w-full md:w-96">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                className="w-full bg-white border-2 border-black rounded-lg px-4 py-2 text-black font-bold placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-yellow-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-2 text-black font-bold hover:text-red-600 transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* FILTROS DE TIPO */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase">{t.filterByType}</h3>
          <div className="flex flex-wrap gap-2">
            {Object.keys(typeColors).map((type) => (
              <button
                key={type}
                onClick={() => filterByType(type)}
                className={`${typeColors[type]} px-4 py-2 rounded-full text-xs font-black uppercase text-white border-2 border-black shadow-md hover:scale-105 transition-transform`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* GRID POKÉMON */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
          {pokemons.map((poke) => {
            const selectionIndex = contenders.findIndex(c => c.id === poke.id);
            const isSelected = selectionIndex !== -1;
            let borderColor = 'border-gray-300';
            if (selectionIndex === 0) borderColor = 'border-blue-600';
            else if (selectionIndex === 1) borderColor = 'border-red-600';
            else if (poke.isShiny) borderColor = 'border-yellow-400';
            const cardBg = poke.isShiny ? 'bg-yellow-50' : 'bg-white';

            return (
              <div
                key={`${poke.id}-${poke.isShiny ? 'shiny' : 'normal'}`}
                onClick={() => handlePokemonClick(poke.id)}
                className={`${cardBg} rounded-xl p-4 border-4 ${borderColor} shadow-lg cursor-pointer hover:scale-105 transition-transform relative group`}
              >
                {poke.isShiny && (
                  <div className="absolute -top-2 -right-2 bg-yellow-400 text-black text-[9px] font-black px-2 py-0.5 rounded-full border-2 border-black z-20 shadow-md">
                    {t.shiny}
                  </div>
                )}
                {isSelected && (
                  <div className={`absolute -top-2 -left-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white border-2 border-black shadow-lg z-10 ${selectionIndex === 0 ? 'bg-blue-600' : 'bg-red-600'
                    }`}>
                    {selectionIndex + 1}
                  </div>
                )}
                <div className="bg-gray-100 rounded-lg p-3 mb-2">
                  <img
                    src={isRetro
                      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${poke.id}.png`
                      : (poke.image || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${poke.id}.png`)
                    }
                    alt={poke.name}
                    className={`w-full h-24 object-contain ${isRetro ? 'rendering-pixelated' : ''}`}
                    style={{ imageRendering: isRetro ? 'pixelated' : 'auto' }}
                  />
                </div>
                <span className="text-gray-500 text-xs font-mono block text-center mb-1">
                  #{poke.id.toString().padStart(3, '0')}
                </span>
                <h3 className="text-sm font-black capitalize text-center text-black">
                  {poke.name}
                </h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isInTeam(poke.id)) {
                      const memberToRemove = myTeam.find(m => m.pokemon.id === poke.id);
                      if (memberToRemove) removeFromTeam(memberToRemove.uniqueId);
                    } else {
                      addToTeam(poke);
                    }
                  }}
                  className={`absolute top-2 left-2 w-7 h-7 rounded-full shadow-lg transition-all hover:scale-110 border-2 z-20 flex items-center justify-center ${isInTeam(poke.id)
                    ? 'bg-red-500 text-white border-red-700 hover:bg-red-600'
                    : 'bg-white text-gray-800 border-gray-300 hover:bg-blue-50'
                    }`}
                  title={isInTeam(poke.id) ? "Sacar del equipo" : "Agregar al equipo"}
                >
                  {isInTeam(poke.id) ? '✕' : '◉'}
                </button>
              </div>
            );
          })}
        </div>

        {/* CARGAR MÁS */}
        {!isSearching && viewMode === 'all' && (
          <div className="flex justify-center">
            <button
              onClick={() => loadPokemons(offset)}
              className="bg-yellow-400 hover:bg-yellow-300 text-black font-bold py-3 px-8 rounded-full border-4 border-black shadow-lg uppercase transition-colors"
            >
              {t.loadMore}
            </button>
          </div>
        )}
      </main>

      {/* TEAM DOCK */}
      <div className="fixed bottom-0 left-0 w-full bg-red-600 border-t-4 border-red-800 p-4 z-30 shadow-2xl">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-white font-black text-sm hidden md:block">{t.myTeam}</h3>
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4, 5].map(index => {
                const member = myTeam[index];
                return (
                  <div
                    key={index}
                    onClick={() => member && setEditingMember(member)}
                    className="w-14 h-14 rounded-lg bg-white border-2 border-black flex items-center justify-center relative group cursor-pointer hover:border-yellow-400 transition-colors"
                  >
                    {member ? (
                      <>
                        <img
                          src={member.pokemon.image}
                          className="w-full h-full object-contain p-1"
                          alt={member.pokemon.name}
                        />
                        <button
                          onClick={(e) => { e.stopPropagation(); removeFromTeam(member.uniqueId); }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 border border-black flex items-center justify-center transition-opacity"
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <span className="text-gray-400 text-xs font-bold">{index + 1}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-yellow-300 text-sm font-bold hidden md:block">{myTeam.length}/6</span>
            <button
              onClick={saveAndAnalyzeTeam}
              disabled={myTeam.length === 0 || isAnalyzing}
              className={`bg-yellow-400 text-black font-black py-3 px-6 rounded-full border-4 border-black shadow-lg uppercase transition-colors ${(myTeam.length === 0 || isAnalyzing) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-yellow-300'
                }`}
            >
              {isAnalyzing ? t.analyzing : t.analyze}
            </button>
          </div>
        </div>
      </div>

      {/* MODAL ANÁLISIS */}
      {analysis && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4" onClick={() => setAnalysis(null)}>
          <div className="bg-white rounded-xl max-w-6xl w-full border-8 border-yellow-400 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="bg-red-600 p-5 border-b-4 border-red-800 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white">{t.teamAnalysis}</h2>
                <p className="text-yellow-300 text-sm font-bold">{t.poweredByAI}</p>
              </div>
              <div className="flex gap-4 items-center">
                <button
                  onClick={shareTeam}
                  className="bg-yellow-400 text-black px-4 py-2 rounded-full text-xs font-black border-2 border-black hover:scale-105 transition-transform flex items-center gap-2"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                  </svg>
                  {t.share}
                </button>
                <button onClick={() => setAnalysis(null)} className="text-white font-bold text-2xl hover:text-yellow-400 transition-colors">✕</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 bg-blue-50">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="col-span-1 lg:col-span-3 bg-white rounded-xl p-4 border-4 border-black shadow-sm">
                  <h3 className="text-center text-sm font-black text-gray-500 mb-3 uppercase tracking-widest">{t.teamLineup}</h3>
                  <div className="flex flex-wrap justify-center gap-6">
                    {(analysis.members || []).map((member) => (
                      <div key={member.id} className="flex flex-col items-center group cursor-default">
                        <div className="w-12 h-12 bg-gray-100 rounded-full border-2 border-gray-300 flex items-center justify-center shadow-inner group-hover:border-blue-500 transition-colors">
                          <img
                            src={member.pokemonImage || member.image}
                            alt={member.pokemonName}
                            className="w-10 h-10 object-contain"
                          />
                        </div>
                        <div className="flex gap-1 mt-1">
                          {(member.types || []).map(t => (
                            <div key={t} className={`w-2 h-2 rounded-full ${typeColors[t] || 'bg-gray-400'}`}></div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-xl p-6 border-4 border-yellow-400 shadow-lg flex flex-col items-center relative overflow-hidden justify-center">
                  <div className="absolute top-0 right-0 bg-yellow-400 text-black text-[10px] font-black px-2 py-1 rounded-bl-lg">{t.mvp}</div>
                  {analysis.mvp && (
                    <>
                      <img src={analysis.mvp.image} className="w-32 h-32 object-contain mb-2 drop-shadow-md" alt={analysis.mvp.name} />
                      <h3 className="text-xl font-black text-black capitalize mb-1">{analysis.mvp.name}</h3>
                      <div className="bg-gray-100 text-gray-800 px-4 py-1 rounded-full border border-gray-300 mb-2">
                        <p className="text-xs font-bold">{t.total}: {analysis.mvp.totalStats}</p>
                      </div>
                    </>
                  )}
                </div>
                <div className="bg-white rounded-xl p-1 border-4 border-blue-600 shadow-lg flex flex-col justify-center h-80 min-h-[300px]">
                  <TeamRadarChart stats={analysis.averageStats || { hp: 0, attack: 0, defense: 0, spAttack: 0, spDefense: 0, speed: 0 }} />
                </div>
                <div className="bg-white rounded-xl p-4 border-4 border-green-500 shadow-lg flex flex-col">
                  <h3 className="text-xs font-black text-green-600 mb-3 uppercase text-center">{t.diagnosis}</h3>
                  <div className="space-y-2 mb-4 flex-1 overflow-y-auto pr-1 custom-scrollbar max-h-[200px]">
                    {(analysis.warnings || []).map((warn, i) => {
                      const isGood = warn.includes('✅');
                      return (
                        <div key={i} className={`p-2 rounded border-l-4 text-[10px] font-bold ${isGood ? 'bg-green-50 border-green-500 text-green-800' : 'bg-yellow-50 border-yellow-500 text-yellow-800'
                          }`}>
                          {warn}
                        </div>
                      );
                    })}
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <h4 className="text-[10px] font-black text-gray-400 mb-2 uppercase text-center">{t.typeComposition}</h4>
                    <div className="flex flex-wrap justify-center gap-1">
                      {Object.entries(analysis.typeDistribution || {}).map(([type, count]) => (
                        <div key={type} className={`px-2 py-0.5 rounded-full text-[10px] text-white font-bold capitalize shadow-sm ${typeColors[type] || 'bg-gray-500'}`}>
                          {type}: {count}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL AUTH */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4" onClick={() => setShowAuthModal(false)}>
          <div className="bg-white rounded-xl p-8 w-full max-w-md border-8 border-yellow-400 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-600 rounded-full mx-auto mb-4 border-4 border-black flex items-center justify-center">
                <div className="w-6 h-6 bg-white rounded-full"></div>
              </div>
              <h2 className="text-2xl font-black text-black mb-1">
                {authMode === 'login' ? t.signIn : t.createAccount}
              </h2>
              <p className="text-sm text-gray-600 font-bold">
                {authMode === 'login' ? t.enterData : t.registerTrainer}
              </p>
            </div>
            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === 'register' && (
                <input
                  type="text"
                  placeholder={t.trainerName}
                  required
                  className="w-full bg-gray-100 border-2 border-black rounded-lg p-3 font-bold"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              )}
              <input
                type="email"
                placeholder={t.email}
                required
                className="w-full bg-gray-100 border-2 border-black rounded-lg p-3 font-bold"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder={t.password}
                required
                className="w-full bg-gray-100 border-2 border-black rounded-lg p-3 font-bold"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3 rounded-full border-4 border-black shadow-lg uppercase transition-colors"
              >
                {authMode === 'login' ? t.enter : t.register}
              </button>
            </form>
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              className="mt-4 w-full text-center text-gray-600 font-bold text-sm underline hover:text-black transition-colors"
            >
              {authMode === 'login' ? t.noAccount : t.hasAccount}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DETALLE */}
      {selectedPokemon && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50 p-4" onClick={() => setSelectedPokemon(null)}>
          <div className="bg-white rounded-xl max-w-4xl w-full border-8 border-red-600 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="bg-red-600 p-4 border-b-4 border-red-800 flex justify-between items-center">
              <h2 className="text-2xl font-black text-white capitalize">{selectedPokemon.name}</h2>
              <button onClick={() => setSelectedPokemon(null)} className="text-white font-bold text-2xl hover:text-yellow-400 transition-colors">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-100 rounded-xl p-8 border-4 border-gray-300 flex flex-col items-center">
                  <img
                    src={isRetro
                      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${selectedPokemon.id}.png`
                      : (selectedPokemon.image || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${selectedPokemon.id}.png`)
                    }
                    className={`object-contain mb-4 ${isRetro ? 'w-48 h-48 rendering-pixelated' : 'w-64 h-64'}`}
                    style={{ imageRendering: isRetro ? 'pixelated' : 'auto' }}
                    alt={selectedPokemon.name}
                  />
                  <div className="flex gap-2 mb-4">
                    {selectedPokemon.types.map(t => (
                      <span key={t} className={`${typeColors[t]} px-4 py-2 rounded-full text-xs font-black uppercase text-white border-2 border-black`}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={playCry} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold border-2 border-black hover:bg-blue-500 transition-colors">
                      {t.sound}
                    </button>
                    <button onClick={toggleFavorite} className={`px-4 py-2 rounded-lg font-bold border-2 border-black transition-colors ${isFavorite ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-white text-black hover:bg-gray-100'
                      }`}>
                      {isFavorite ? t.favorite : t.save}
                    </button>
                  </div>
                </div>
                <div>
                  <div className="bg-yellow-400 p-3 rounded-lg border-2 border-black mb-4">
                    <span className="font-mono text-sm font-bold">ID: #{selectedPokemon.id.toString().padStart(3, '0')}</span>
                  </div>
                  <div className="mb-4">
                    <div className="flex gap-1 mb-2">
                      {['es', 'en', 'de'].map(lang => (
                        <button
                          key={lang}
                          onClick={() => setLanguage(lang)}
                          className={`px-3 py-1 text-xs font-bold uppercase rounded border-2 border-black transition-colors ${language === lang ? 'bg-blue-600 text-white' : 'bg-white text-black hover:bg-gray-100'
                            }`}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-gray-700 bg-gray-100 p-4 rounded-lg border-2 border-black font-bold italic">
                      "{selectedPokemon.descriptions?.[language] || t.noDescription}"
                    </p>
                  </div>
                  {/* ✅ VISUALIZACIÓN DE EVOLUCIONES (Blindada contra errores de tipo) */}
                  {selectedPokemon.evolutions?.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-xs font-black text-black mb-2 uppercase">{t.evolutionChain}</h3>

                      <div className="bg-gray-100 p-4 rounded-lg border-2 border-black flex flex-row items-center justify-start sm:justify-center gap-4 overflow-x-auto">

                        {/* 🔥 FIX: Forzamos el tipo con 'as any[]' y verificamos si es array */}
                        {(selectedPokemon.evolutions as any[]).map((item: any, index: number) => {

                          // 🛡️ SEGURIDAD: Si por alguna razón llega un objeto plano (backend viejo), lo convertimos en array
                          const stage = Array.isArray(item) ? item : [item];

                          return (
                            <div key={index} className="flex flex-row items-center flex-shrink-0">

                              {/* Flecha */}
                              {index > 0 && (
                                <div className="mr-4 text-gray-400">
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                  </svg>
                                </div>
                              )}

                              {/* Columna Vertical */}
                              <div className="flex flex-col gap-3">
                                {stage.map((poke: any) => (
                                  <div
                                    key={poke.id}
                                    onClick={() => fetchPokemonDetail(poke.id)}
                                    className="flex flex-col items-center bg-white p-2 rounded border-2 border-gray-200 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer w-20"
                                  >
                                    <img
                                      src={poke.image}
                                      alt={poke.name}
                                      className="w-10 h-10 object-contain mb-1"
                                    />
                                    <span className="text-[9px] font-bold capitalize text-gray-700 leading-tight text-center">
                                      {poke.name}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="h-48">
                    <h3 className="text-xs font-black text-black mb-2 uppercase">{t.baseStats}</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={selectedPokemon.stats}>
                        <PolarGrid stroke="#ddd" />
                        <PolarAngleAxis dataKey="name" tickFormatter={(v) => statShortNames[v] || v} tick={{ fill: '#000', fontWeight: 'bold', fontSize: 10 }} />
                        <PolarRadiusAxis domain={[0, 150]} tick={false} />
                        <Radar dataKey="value" stroke="#dc2626" strokeWidth={2} fill="#dc2626" fillOpacity={0.3} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-xs font-black text-black mb-2 uppercase">{t.similarPokemon}</h3>
                    {recommendations.length === 0 ? (
                      <p className="text-xs text-gray-500 italic">{t.calculating}</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {recommendations.map(rec => (
                          <div
                            key={rec.id}
                            onClick={() => fetchPokemonDetail(rec.id)}
                            className="bg-gray-100 p-2 rounded border-2 border-black cursor-pointer hover:bg-gray-200 text-center transition-colors"
                          >
                            <img src={rec.image} className="w-10 h-10 object-contain mx-auto mb-1" alt={rec.name} />
                            <p className="text-[10px] font-bold capitalize">{rec.name}</p>
                            <p className="text-[9px] text-gray-600">{t.distance}: {Math.round(rec.distance)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL BATALLA */}
      {contenders.length === 2 && (
        <div className="fixed inset-0 bg-black/90 flex justify-center items-center z-50 p-4" onClick={exitBattleMode}>
          <div className="bg-white rounded-xl max-w-5xl w-full border-8 border-orange-500 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-orange-500 p-4 border-b-4 border-orange-700 text-center relative">
              <h2 className="text-2xl font-black text-white">{t.pokemonBattle}</h2>
              <button onClick={exitBattleMode} className="absolute top-4 right-4 text-white font-bold text-2xl hover:scale-110 transition-transform">✕</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 p-6 gap-4 bg-blue-50 max-h-[80vh] overflow-y-auto">
              <div className="bg-white rounded-xl p-4 border-4 border-blue-600 text-center flex flex-col items-center">
                <div className="bg-blue-600 text-white font-black px-3 py-1 rounded-full text-xs mb-4 inline-block border-2 border-black">
                  {t.player} 1
                </div>
                <h3 className="text-xl font-black capitalize mb-2">{contenders[0].name}</h3>
                <img src={contenders[0].image} className="w-32 h-32 object-contain mb-4 drop-shadow-md" alt={contenders[0].name} />
                <div className="bg-blue-100 p-3 rounded-lg border-2 border-black w-full">
                  <p className="text-xs font-bold text-blue-800">{t.total}</p>
                  <p className="text-3xl font-black text-blue-600">
                    {contenders[0].stats.reduce((a, s) => a + s.value, 0)}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border-4 border-yellow-400 flex flex-col justify-between shadow-lg">
                <div className="flex-1 min-h-[200px]">
                  <h3 className="text-center text-xs font-black mb-2 uppercase text-gray-500">{t.comparison}</h3>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={contenders[0].stats.map((s, i) => ({
                      subject: statShortNames[s.name] || s.name,
                      A: s.value,
                      B: contenders[1].stats[i].value,
                    }))}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#000', fontWeight: 'bold', fontSize: 10 }} />
                      <PolarRadiusAxis domain={[0, 150]} tick={false} />
                      <Radar dataKey="A" stroke="#2563eb" strokeWidth={3} fill="#3b82f6" fillOpacity={0.3} />
                      <Radar dataKey="B" stroke="#dc2626" strokeWidth={3} fill="#ef4444" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 border-t-2 border-gray-100 pt-4 text-center">
                  {!battleResult ? (
                    <button
                      onClick={simulateBattle}
                      disabled={isSimulating}
                      className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-black py-3 rounded-xl border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all shadow-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSimulating ? t.simulating : t.simulateBattle}
                    </button>
                  ) : (
                    <div className="animate-pulse">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">{t.result} (500 {t.simulations})</p>
                      <div className={`p-2 rounded-lg border-2 text-white font-black text-xs shadow-sm mb-3 ${battleResult.winRateP1 > 50 ? 'bg-blue-500 border-blue-700' : 'bg-red-500 border-red-700'
                        }`}>
                        {battleResult.message}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-5 border-2 border-black overflow-hidden flex relative shadow-inner">
                        <div
                          className="bg-blue-600 h-full flex items-center justify-center text-[9px] text-white font-black transition-all duration-1000"
                          style={{ width: `${battleResult.winRateP1}%` }}
                        >
                          {battleResult.winRateP1 > 10 && `${battleResult.winRateP1}%`}
                        </div>
                        <div
                          className="bg-red-600 h-full flex items-center justify-center text-[9px] text-white font-black transition-all duration-1000"
                          style={{ width: `${100 - battleResult.winRateP1}%` }}
                        >
                          {(100 - battleResult.winRateP1) > 10 && `${100 - battleResult.winRateP1}%`}
                        </div>
                        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-black -skew-x-12 z-10 transform -translate-x-1/2"></div>
                      </div>
                      <button
                        onClick={() => setBattleResult(null)}
                        className="mt-3 text-[10px] font-bold text-gray-400 underline hover:text-red-500 transition-colors"
                      >
                        {t.reset}
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border-4 border-red-600 text-center flex flex-col items-center">
                <div className="bg-red-600 text-white font-black px-3 py-1 rounded-full text-xs mb-4 inline-block border-2 border-black">
                  {t.player} 2
                </div>
                <h3 className="text-xl font-black capitalize mb-2">{contenders[1].name}</h3>
                <img src={contenders[1].image} className="w-32 h-32 object-contain mb-4 drop-shadow-md" alt={contenders[1].name} />
                <div className="bg-red-100 p-3 rounded-lg border-2 border-black w-full">
                  <p className="text-xs font-bold text-red-800">{t.total}</p>
                  <p className="text-3xl font-black text-red-600">
                    {contenders[1].stats.reduce((a, s) => a + s.value, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDaily && user && (
        <DailyRewardModal
          user={user}
          onClose={() => setShowDaily(false)}
          apiUrl={API_URL}
        />
      )}

      {editingMember && (
        <EditMemberModal
          isOpen={!!editingMember}
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSave={updateMember}
          language={language}
        />
      )}
    </div>
  );
}

export default App;