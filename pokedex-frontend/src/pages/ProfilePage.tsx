import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

// --- TRADUCCIONES ---
const translations = {
  es: {
    loading: 'Cargando Perfil...',
    error: 'No se pudo cargar el perfil.',
    pokemonTrainer: 'Entrenador Pokémon',
    combatTeams: 'Equipos de Combate',
    noTeams: 'Sin equipos registrados',
    renameTeam: 'Renombrar equipo',
    showdown: 'SHOWDOWN',
    viewAnalysis: 'VER ANÁLISIS',
    deleteTeam: 'Eliminar equipo',
    toggleShiny: 'Alternar Shiny',
    cardCollection: 'Colección de Cartas',
    backToPokedex: 'Volver a la Pokédex',
    deleteConfirm: '¿Borrar equipo permanentemente?',
    deleteError: 'Error al borrar',
    renameError: 'Error al renombrar',
    newTeamName: 'Nuevo nombre para el equipo:',
    copiedToClipboard: '¡Equipo copiado al portapapeles para Showdown!',
    shiny: 'SHINY',
  },
  en: {
    loading: 'Loading Profile...',
    error: 'Could not load profile.',
    pokemonTrainer: 'Pokémon Trainer',
    combatTeams: 'Battle Teams',
    noTeams: 'No teams registered',
    renameTeam: 'Rename team',
    showdown: 'SHOWDOWN',
    viewAnalysis: 'VIEW ANALYSIS',
    deleteTeam: 'Delete team',
    toggleShiny: 'Toggle Shiny',
    cardCollection: 'Card Collection',
    backToPokedex: 'Back to Pokédex',
    deleteConfirm: 'Permanently delete team?',
    deleteError: 'Error deleting',
    renameError: 'Error renaming',
    newTeamName: 'New team name:',
    copiedToClipboard: 'Team copied to clipboard for Showdown!',
    shiny: 'SHINY',
  },
  de: {
    loading: 'Profil wird geladen...',
    error: 'Profil konnte nicht geladen werden.',
    pokemonTrainer: 'Pokémon-Trainer',
    combatTeams: 'Kampfteams',
    noTeams: 'Keine Teams registriert',
    renameTeam: 'Team umbenennen',
    showdown: 'SHOWDOWN',
    viewAnalysis: 'ANALYSE ANSEHEN',
    deleteTeam: 'Team löschen',
    toggleShiny: 'Schillernd umschalten',
    cardCollection: 'Kartensammlung',
    backToPokedex: 'Zurück zum Pokédex',
    deleteConfirm: 'Team dauerhaft löschen?',
    deleteError: 'Fehler beim Löschen',
    renameError: 'Fehler beim Umbenennen',
    newTeamName: 'Neuer Teamname:',
    copiedToClipboard: 'Team für Showdown in Zwischenablage kopiert!',
    shiny: 'SCHILLERND',
  },
};

// --- INTERFACES ---
interface ProfileData {
  id: string;
  name: string;
  email: string;
  teams: Team[];
  collection: CollectionItem[];
}

interface CollectionItem {
  id: string;
  isShiny: boolean;
  obtainedAt: string;
  pokemon: {
    id: number;
    name: string;
    image: string;
  };
}

interface Team {
  id: string;
  name: string;
  members: TeamMember[];
}

interface TeamMember {
  id: string;
  nickname?: string;
  nature?: string;
  heldItem?: string;
  ability?: string;
  move1?: string;
  move2?: string;
  move3?: string;
  move4?: string;
  isShiny?: boolean;
  pokemon: {
    id: number;
    name: string;
    image: string;
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isMyProfile, setIsMyProfile] = useState(false);
  const [language, setLanguage] = useState('es');

  const t = translations[language as keyof typeof translations];

  const getCardStyle = (isShiny: boolean) =>
    isShiny
      ? 'border-yellow-400 bg-yellow-50 shadow-yellow-200'
      : 'border-gray-200 bg-white hover:border-blue-400';

  const getPokemonImage = (id: number, isShiny: boolean = false) => {
    const baseUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';
    return isShiny ? `${baseUrl}/shiny/${id}.png` : `${baseUrl}/${id}.png`;
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('language') || 'es';
    setLanguage(savedLang);
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/users/${id}/profile`);
      setProfile(data);

      const currentUserStr = localStorage.getItem('user');
      if (currentUserStr) {
        const currentUser = JSON.parse(currentUserStr);
        if (currentUser.id === data.id) setIsMyProfile(true);
      }
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const handleRenameTeam = async (teamId: string, currentName: string) => {
    const newName = prompt(t.newTeamName, currentName);
    if (!newName || newName.trim() === '' || newName === currentName) return;

    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_URL}/teams/${teamId}`,
        { name: newName },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              teams: prev.teams.map((t) => (t.id === teamId ? { ...t, name: newName } : t)),
            }
          : null
      );
    } catch (error) {
      alert(t.renameError);
    }
  };

  const handleToggleShiny = async (teamId: string, memberId: string, currentStatus: boolean) => {
    if (!isMyProfile) return;

    setProfile((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        teams: prev.teams.map((t) => {
          if (t.id !== teamId) return t;
          return {
            ...t,
            members: t.members.map((m) => (m.id === memberId ? { ...m, isShiny: !currentStatus } : m)),
          };
        }),
      };
    });

    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_URL}/teams/${teamId}`,
        { members: [{ id: memberId, isShiny: !currentStatus }] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Error guardando shiny', error);
      fetchProfile();
    }
  };

  const handleExportShowdown = (team: Team) => {
    let exportText = '';
    team.members.forEach((m) => {
      const nameLine = `${m.nickname || m.pokemon.name} (${m.pokemon.name})`;
      exportText += m.heldItem ? `${nameLine} @ ${m.heldItem}\n` : `${nameLine}\n`;

      if (m.ability) exportText += `Ability: ${m.ability}\n`;
      if (m.isShiny) exportText += `Shiny: Yes\n`;
      if (m.nature) exportText += `Nature: ${m.nature}\n`;

      if (m.move1) exportText += `- ${m.move1}\n`;
      if (m.move2) exportText += `- ${m.move2}\n`;
      if (m.move3) exportText += `- ${m.move3}\n`;
      if (m.move4) exportText += `- ${m.move4}\n`;

      exportText += '\n';
    });
    navigator.clipboard.writeText(exportText);
    alert(t.copiedToClipboard);
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!window.confirm(t.deleteConfirm)) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/teams/${teamId}`, { headers: { Authorization: `Bearer ${token}` } });
      setProfile((prev) => (prev ? { ...prev, teams: prev.teams.filter((t) => t.id !== teamId) } : null));
    } catch (error) {
      alert(t.deleteError);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-xl animate-pulse">
        {t.loading}
      </div>
    );
  if (error)
    return <div className="min-h-screen flex items-center justify-center text-red-600 font-bold">{error}</div>;
  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      {/* HEADER */}
      <div className="bg-red-600 pb-24 pt-12 text-center border-b-4 border-red-800 relative shadow-lg">
        <div className="w-32 h-32 bg-white rounded-full mx-auto border-8 border-black flex items-center justify-center shadow-2xl absolute -bottom-16 left-1/2 transform -translate-x-1/2 z-10">
          <span className="text-5xl font-black text-red-600 uppercase">{profile.name.charAt(0)}</span>
        </div>
        <h1 className="text-4xl font-black text-white drop-shadow-md">{profile.name}</h1>
        <p className="text-red-200 font-bold tracking-widest text-sm uppercase">{t.pokemonTrainer}</p>

        {/* SELECTOR DE IDIOMA */}
        <div className="absolute top-4 right-4 flex bg-white rounded-lg border-2 border-black overflow-hidden shadow-md">
          {['es', 'en', 'de'].map((lang) => (
            <button
              key={lang}
              onClick={() => {
                setLanguage(lang);
                localStorage.setItem('language', lang);
              }}
              className={`px-3 py-1 text-xs font-bold uppercase transition-colors ${
                language === lang ? 'bg-blue-600 text-white' : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-20">
        {/* EQUIPOS */}
        <div className="mb-12">
          <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z"
                clipRule="evenodd"
              />
            </svg>
            {t.combatTeams}
          </h2>

          {profile.teams.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border-2 border-dashed border-gray-300">
              <p className="text-gray-400 font-bold">{t.noTeams}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {profile.teams.map((team) => (
                <div
                  key={team.id}
                  className="bg-white rounded-xl p-6 border-4 border-gray-200 shadow-sm relative group"
                >
                  <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b border-gray-100 pb-4 gap-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-xl text-gray-800 uppercase">{team.name}</h3>
                      {isMyProfile && (
                        <button
                          onClick={() => handleRenameTeam(team.id, team.name)}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                          title={t.renameTeam}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleExportShowdown(team)}
                        className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full font-bold text-xs hover:bg-purple-200 transition-colors flex items-center gap-2 border-2 border-purple-300"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                          <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                        </svg>
                        {t.showdown}
                      </button>
                      <Link
                        to={`/?team_id=${team.id}`}
                        className="bg-blue-600 text-white text-xs font-black px-4 py-2 rounded-full hover:bg-blue-700 transition-colors shadow-md border-2 border-blue-800 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                        </svg>
                        {t.viewAnalysis}
                      </Link>
                      {isMyProfile && (
                        <button
                          onClick={() => handleDeleteTeam(team.id)}
                          className="bg-red-100 text-red-600 px-3 py-2 rounded-full hover:bg-red-200 transition-colors font-bold border-2 border-red-300"
                          title={t.deleteTeam}
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {team.members.map((member, i) => (
                      <div
                        key={i}
                        className={`flex rounded-lg p-3 border-2 gap-3 items-center relative transition-all ${
                          member.isShiny ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        {isMyProfile && (
                          <button
                            onClick={() => handleToggleShiny(team.id, member.id, !!member.isShiny)}
                            className={`absolute top-1 right-1 text-lg transition-all ${
                              member.isShiny
                                ? 'opacity-100'
                                : 'opacity-20 hover:opacity-100 grayscale hover:grayscale-0'
                            }`}
                            title={t.toggleShiny}
                          >
                            ✨
                          </button>
                        )}

                        <div className="w-16 h-16 bg-white rounded-full border-2 border-gray-300 flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                          <img
                            src={getPokemonImage(member.pokemon.id, !!member.isShiny)}
                            alt={member.pokemon.name}
                            className="w-12 h-12 object-contain"
                          />
                          {member.heldItem && (
                            <span
                              className="absolute -bottom-1 -right-1 bg-yellow-400 text-[8px] px-1 rounded border border-black font-bold"
                              title={member.heldItem}
                            >
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                                <path
                                  fillRule="evenodd"
                                  d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </span>
                          )}
                        </div>

                        <div className="flex-1 overflow-hidden">
                          <p className="font-black text-sm capitalize text-gray-800 truncate">
                            {member.nickname || member.pokemon.name}
                          </p>
                          <div className="flex gap-2 text-[10px] text-gray-500 font-bold uppercase mb-1">
                            {member.nature && (
                              <span className="bg-green-100 text-green-700 px-1 rounded">{member.nature}</span>
                            )}
                            {member.isShiny && (
                              <span className="bg-yellow-400 text-black px-1 rounded border border-black">
                                {t.shiny}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-1">
                            {[member.move1, member.move2, member.move3, member.move4].map(
                              (m, idx) =>
                                m ? (
                                  <div
                                    key={idx}
                                    className="bg-white border border-gray-200 text-[9px] px-1 rounded text-gray-600 truncate"
                                  >
                                    {m}
                                  </div>
                                ) : null
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* COLECCIÓN */}
        <div>
          <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path
                fillRule="evenodd"
                d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                clipRule="evenodd"
              />
            </svg>
            {t.cardCollection}
            <span className="bg-yellow-400 text-black text-xs px-2 py-1 rounded-full border border-black">
              {profile.collection.length}
            </span>
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {profile.collection.map((item) => (
              <div
                key={item.id}
                className={`rounded-lg p-2 border-2 flex flex-col items-center hover:scale-105 transition-transform shadow-sm relative overflow-hidden ${getCardStyle(
                  item.isShiny
                )}`}
              >
                {item.isShiny && (
                  <div className="absolute top-0 right-0 bg-yellow-400 text-[8px] font-black px-1 border-l border-b border-black text-black z-10">
                    ✨
                  </div>
                )}

                <img
                  src={getPokemonImage(item.pokemon.id, item.isShiny)}
                  alt={item.pokemon.name}
                  className="w-16 h-16 object-contain mb-1 drop-shadow-sm"
                />

                <p className="text-[10px] font-bold text-gray-500 font-mono">#{item.pokemon.id}</p>
                <p className="text-xs font-black capitalize truncate w-full text-center">{item.pokemon.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center mt-12">
        <Link
          to="/"
          className="inline-block bg-white text-black font-bold py-3 px-8 rounded-full border-2 border-black shadow-lg hover:bg-gray-50 transition-colors"
        >
          ← {t.backToPokedex}
        </Link>
      </div>
    </div>
  );
}