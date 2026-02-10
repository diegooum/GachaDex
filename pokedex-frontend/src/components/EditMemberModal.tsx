import { useState, useEffect } from 'react';
import axios from 'axios';

// --- TRADUCCIONES ---
const UI_TEXTS: any = {
  es: {
    title: 'Editando a',
    nickname: 'Apodo',
    item: 'Objeto',
    nature: 'Naturaleza',
    moves: 'Movimientos',
    empty: '-- Vacío --',
    none: '-- Ninguno --',
    cancel: 'Cancelar',
    save: 'Guardar Cambios',
    loading: 'Cargando...',
    stab: 'STAB',
    power: 'Poder',
    accuracy: 'Prec',
    physical: 'Físico',
    special: 'Especial',
    status: 'Estado',
  },
  en: {
    title: 'Editing',
    nickname: 'Nickname',
    item: 'Held Item',
    nature: 'Nature',
    moves: 'Moveset',
    empty: '-- Empty --',
    none: '-- None --',
    cancel: 'Cancel',
    save: 'Save Changes',
    loading: 'Loading...',
    stab: 'STAB',
    power: 'Power',
    accuracy: 'Acc',
    physical: 'Physical',
    special: 'Special',
    status: 'Status',
  },
  de: {
    title: 'Bearbeiten von',
    nickname: 'Spitzname',
    item: 'Trageobjekt',
    nature: 'Wesen',
    moves: 'Attacken',
    empty: '-- Leer --',
    none: '-- Keines --',
    cancel: 'Abbrechen',
    save: 'Speichern',
    loading: 'Laden...',
    stab: 'STAB',
    power: 'Kraft',
    accuracy: 'Genau',
    physical: 'Physisch',
    special: 'Spezial',
    status: 'Status',
  },
};

const TYPE_COLORS: any = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  grass: 'bg-green-500',
  electric: 'bg-yellow-400',
  ice: 'bg-cyan-300',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-300',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-yellow-800',
  ghost: 'bg-purple-800',
  dragon: 'bg-indigo-600',
  dark: 'bg-gray-800',
  steel: 'bg-gray-500',
  fairy: 'bg-pink-300',
};

const NATURE_TRANSLATIONS: any = {
  Hardy: { es: 'Fuerte (Neutro)', en: 'Hardy (Neutral)', de: 'Robust (Neutral)' },
  Lonely: { es: 'Huraña (+Atk -Def)', en: 'Lonely (+Atk -Def)', de: 'Solo (+Atk -Def)' },
  Brave: { es: 'Audaz (+Atk -Spe)', en: 'Brave (+Atk -Spe)', de: 'Mutig (+Atk -Spe)' },
  Adamant: { es: 'Firme (+Atk -SpA)', en: 'Adamant (+Atk -SpA)', de: 'Hart (+Atk -SpA)' },
  Naughty: { es: 'Pícara (+Atk -SpD)', en: 'Naughty (+Atk -SpD)', de: 'Frech (+Atk -SpD)' },
  Bold: { es: 'Osada (+Def -Atk)', en: 'Bold (+Def -Atk)', de: 'Kühn (+Def -Atk)' },
  Docile: { es: 'Dócil (Neutro)', en: 'Docile (Neutral)', de: 'Sanft (Neutral)' },
  Relaxed: { es: 'Plácida (+Def -Spe)', en: 'Relaxed (+Def -Spe)', de: 'Locker (+Def -Spe)' },
  Impish: { es: 'Agitada (+Def -SpA)', en: 'Impish (+Def -SpA)', de: 'Pfiffig (+Def -SpA)' },
  Lax: { es: 'Floja (+Def -SpD)', en: 'Lax (+Def -SpD)', de: 'Lasch (+Def -SpD)' },
  Timid: { es: 'Miedosa (+Spe -Atk)', en: 'Timid (+Spe -Atk)', de: 'Scheu (+Spe -Atk)' },
  Hasty: { es: 'Activa (+Spe -Def)', en: 'Hasty (+Spe -Def)', de: 'Hastig (+Spe -Def)' },
  Serious: { es: 'Seria (Neutro)', en: 'Serious (Neutral)', de: 'Ernst (Neutral)' },
  Jolly: { es: 'Alegre (+Spe -SpA)', en: 'Jolly (+Spe -SpA)', de: 'Froh (+Spe -SpA)' },
  Naive: { es: 'Ingenua (+Spe -SpD)', en: 'Naive (+Spe -SpD)', de: 'Naiv (+Spe -SpD)' },
  Modest: { es: 'Modesta (+SpA -Atk)', en: 'Modest (+SpA -Atk)', de: 'Mäßig (+SpA -Atk)' },
  Mild: { es: 'Mansa (+SpA -Def)', en: 'Mild (+SpA -Def)', de: 'Mild (+SpA -Def)' },
  Quiet: { es: 'Mansa (+SpA -Spe)', en: 'Quiet (+SpA -Spe)', de: 'Ruhig (+SpA -Spe)' },
  Bashful: { es: 'Tímida (Neutro)', en: 'Bashful (Neutral)', de: 'Zaghaft (Neutral)' },
  Rash: { es: 'Alocada (+SpA -SpD)', en: 'Rash (+SpA -SpD)', de: 'Hitzig (+SpA -SpD)' },
  Calm: { es: 'Serena (+SpD -Atk)', en: 'Calm (+SpD -Atk)', de: 'Still (+SpD -Atk)' },
  Gentle: { es: 'Amable (+SpD -Def)', en: 'Gentle (+SpD -Def)', de: 'Zart (+SpD -Def)' },
  Sassy: { es: 'Grosera (+SpD -Spe)', en: 'Sassy (+SpD -Spe)', de: 'Forsch (+SpD -Spe)' },
  Careful: { es: 'Cauta (+SpD -SpA)', en: 'Careful (+SpD -SpA)', de: 'Sacht (+SpD -SpA)' },
  Quirky: { es: 'Rara (Neutro)', en: 'Quirky (Neutral)', de: 'Kauzig (Neutral)' },
};

const ITEMS = [
  'Leftovers',
  'Life Orb',
  'Choice Scarf',
  'Choice Band',
  'Choice Specs',
  'Focus Sash',
  'Rocky Helmet',
  'Assault Vest',
  'Sitrus Berry',
  'Lum Berry',
  'Eviolite',
  'Heavy-Duty Boots',
];

interface MoveDetail {
  name: string;
  type: string;
  power: number | null;
  accuracy: number | null;
  damage_class: string;
}

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: any;
  onSave: (updatedMember: any) => void;
  language: string;
}

export default function EditMemberModal({ isOpen, onClose, member, onSave, language }: EditModalProps) {
  if (!isOpen || !member) return null;

  const currentLang = (language === 'es' || language === 'de' ? language : 'en') as 'es' | 'en' | 'de';
  const t = UI_TEXTS[currentLang];

  const [movesList, setMovesList] = useState<string[]>([]);
  const [loadingMoves, setLoadingMoves] = useState(false);
  const [moveDetailsCache, setMoveDetailsCache] = useState<Record<string, MoveDetail>>({});

  const [nickname, setNickname] = useState(member.nickname || '');
  const [heldItem, setHeldItem] = useState(member.item || '');
  const [nature, setNature] = useState(member.nature || 'Hardy');

  const initialMoves = member.moves && member.moves.length === 4 ? member.moves : [null, null, null, null];

  const [selectedMoves, setSelectedMoves] = useState<(string | null)[]>(initialMoves);

  useEffect(() => {
    if (!member || !member.pokemon) return;

    const fetchMovesList = async () => {
      setLoadingMoves(true);
      try {
        const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${member.pokemon.id}`);
        const moves = data.moves.map((m: any) => m.move.name).sort();
        setMovesList(moves);
      } catch (error) {
        console.error('Error loading moves list', error);
      } finally {
        setLoadingMoves(false);
      }
    };
    fetchMovesList();
  }, [member.pokemon.id]);

  useEffect(() => {
    selectedMoves.forEach((moveName) => {
      if (moveName && !moveDetailsCache[moveName]) {
        fetchMoveDetail(moveName);
      }
    });
  }, [selectedMoves]);

  const fetchMoveDetail = async (moveName: string) => {
    try {
      const { data } = await axios.get(`https://pokeapi.co/api/v2/move/${moveName}`);
      const detail: MoveDetail = {
        name: moveName,
        type: data.type.name,
        power: data.power,
        accuracy: data.accuracy,
        damage_class: data.damage_class.name,
      };
      setMoveDetailsCache((prev) => ({ ...prev, [moveName]: detail }));
    } catch (error) {
      console.error(`Error loading detail for ${moveName}`, error);
    }
  };

  const handleSave = () => {
    onSave({ ...member, nickname, item: heldItem, nature, moves: selectedMoves });
    onClose();
  };

  const updateMove = (index: number, moveName: string) => {
    const newMoves = [...selectedMoves];
    newMoves[index] = moveName;
    setSelectedMoves(newMoves);
  };

  const renderMoveInfo = (moveName: string | null) => {
    if (!moveName || !moveDetailsCache[moveName]) return null;

    const info = moveDetailsCache[moveName];
    const isStab = member.pokemon.types.includes(info.type);

    const damageClassLabel =
      info.damage_class === 'physical' ? t.physical : info.damage_class === 'special' ? t.special : t.status;

    return (
      <div className="mt-2 text-xs flex flex-wrap gap-2 items-center">
        <span
          className={`px-2 py-1 rounded text-white font-bold uppercase ${TYPE_COLORS[info.type] || 'bg-gray-400'}`}
        >
          {info.type}
        </span>

        <span className="bg-gray-200 px-2 py-1 rounded font-mono text-gray-700">
          {t.power}: <b>{info.power || '-'}</b>
        </span>
        <span className="bg-gray-200 px-2 py-1 rounded font-mono text-gray-700">
          {t.accuracy}: <b>{info.accuracy ? info.accuracy + '%' : '-'}</b>
        </span>

        <span title={info.damage_class} className="bg-gray-100 px-2 py-1 rounded border border-gray-300 text-[10px]">
          {damageClassLabel}
        </span>

        {isStab && info.power && (
          <span
            className="bg-yellow-300 text-black px-2 py-1 rounded font-black border border-yellow-500 animate-pulse shadow-sm"
            title="Same Type Attack Bonus (x1.5 Damage)"
          >
            {t.stab}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border-4 border-yellow-400">
        {/* HEADER */}
        <div className="bg-red-600 p-4 text-white flex justify-between items-center sticky top-0 z-10 border-b-4 border-red-800">
          <h2 className="text-xl font-black uppercase flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {t.title} {member.pokemon.name}
          </h2>
          <button onClick={onClose} className="text-2xl font-bold hover:text-yellow-300 transition-colors">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* NICKNAME & ITEM */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t.nickname}</label>
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={member.pokemon.name}
                className="w-full border-2 border-gray-300 rounded p-2 focus:border-red-500 outline-none font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t.item}</label>
              <select
                value={heldItem}
                onChange={(e) => setHeldItem(e.target.value)}
                className="w-full border-2 border-gray-300 rounded p-2 focus:border-blue-500 font-bold"
              >
                <option value="">{t.none}</option>
                {ITEMS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* NATURALEZA */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t.nature}</label>
            <select
              value={nature}
              onChange={(e) => setNature(e.target.value)}
              className="w-full border-2 border-gray-300 rounded p-2 font-bold"
            >
              {Object.keys(NATURE_TRANSLATIONS).map((natKey) => (
                <option key={natKey} value={natKey}>
                  {NATURE_TRANSLATIONS[natKey][currentLang]}
                </option>
              ))}
            </select>
          </div>

          {/* ATAQUES */}
          <div className="bg-gray-100 p-4 rounded-lg border-2 border-gray-200">
            <h3 className="font-bold text-gray-700 mb-3 flex justify-between">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z"
                    clipRule="evenodd"
                  />
                </svg>
                {t.moves}
              </span>
              {loadingMoves && <span className="text-xs text-blue-500 animate-pulse">{t.loading}</span>}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                  <label className="text-xs font-bold text-gray-400 block mb-1">
                    {t.moves} {i + 1}
                  </label>
                  <select
                    value={selectedMoves[i] || ''}
                    onChange={(e) => updateMove(i, e.target.value)}
                    disabled={loadingMoves}
                    className="w-full border border-gray-300 rounded p-2 text-sm bg-white font-medium"
                  >
                    <option value="">{t.empty}</option>
                    {movesList.map((move) => (
                      <option key={move} value={move}>
                        {move}
                      </option>
                    ))}
                  </select>

                  {renderMoveInfo(selectedMoves[i])}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t bg-gray-50 flex justify-end gap-3 sticky bottom-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-200 rounded transition-colors"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-green-500 text-white font-bold rounded shadow-lg hover:bg-green-600 transform hover:scale-105 transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
            </svg>
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
}