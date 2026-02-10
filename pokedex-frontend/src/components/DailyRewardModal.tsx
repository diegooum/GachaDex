import { useState } from 'react';
import axios from 'axios';

// --- TRADUCCIONES ---
const translations = {
  es: {
    dailyCatch: 'Captura Diaria',
    availableThrow: '¡Tienes una tirada disponible!',
    throwPokeball: '¡Lanzar Pokébola!',
    saveToCollection: 'Guardar en Colección',
    shiny: 'SHINY',
  },
  en: {
    dailyCatch: 'Daily Catch',
    availableThrow: 'You have an available throw!',
    throwPokeball: 'Throw Pokéball!',
    saveToCollection: 'Save to Collection',
    shiny: 'SHINY',
  },
  de: {
    dailyCatch: 'Täglicher Fang',
    availableThrow: 'Du hast einen verfügbaren Wurf!',
    throwPokeball: 'Pokéball werfen!',
    saveToCollection: 'In Sammlung speichern',
    shiny: 'SCHILLERND',
  },
};

interface Props {
  user: any;
  onClose: () => void;
  apiUrl: string;
}

export default function DailyRewardModal({ user, onClose, apiUrl }: Props) {
  const [step, setStep] = useState<'intro' | 'opening' | 'result'>('intro');
  const [reward, setReward] = useState<any>(null);
  const [error, setError] = useState('');

  const language = (localStorage.getItem('language') || 'es') as 'es' | 'en' | 'de';
  const t = translations[language];

  const handleCatch = async () => {
    try {
      setStep('opening');
      await new Promise((r) => setTimeout(r, 2000));

      const { data } = await axios.post(
        `${apiUrl}/gamification/daily`,
        {},
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      const pokeData = await axios.get(`${apiUrl}/pokemon/${data.pokemonId}`);

      setReward({ ...data, image: pokeData.data.image, name: pokeData.data.name });
      setStep('result');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error desconocido');
      setStep('intro');
    }
  };

  if (!user) return null;

  return (
    <div className="fixed inset-0 bg-black/90 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl max-w-sm w-full border-8 border-blue-600 shadow-2xl p-6 text-center relative"
        onClick={(e) => e.stopPropagation()}
      >
        {step === 'intro' && (
          <>
            <h2 className="text-2xl font-black text-blue-600 mb-4 uppercase">{t.dailyCatch}</h2>
            <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center border-4 border-black animate-bounce">
              <div className="w-24 h-24 rounded-full bg-gradient-to-b from-red-500 to-white border-4 border-black relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white border-4 border-black rounded-full z-10"></div>
                <div className="absolute top-1/2 left-0 w-full h-1 bg-black -translate-y-1/2"></div>
              </div>
            </div>
            <p className="text-gray-600 font-bold mb-6">{t.availableThrow}</p>
            {error && <p className="text-red-500 text-xs font-bold mb-4">{error}</p>}
            <button
              onClick={handleCatch}
              className="bg-blue-600 text-white font-black py-3 px-8 rounded-full border-4 border-black hover:scale-105 transition-transform uppercase"
            >
              {t.throwPokeball}
            </button>
          </>
        )}

        {step === 'opening' && (
          <div className="animate-spin w-20 h-20 border-8 border-blue-600 border-t-transparent rounded-full mx-auto my-10"></div>
        )}

        {step === 'result' && reward && (
          <>
            <div className="absolute top-0 left-0 w-full h-full bg-yellow-400 opacity-20 animate-pulse rounded-xl"></div>
            <h2 className="text-xl font-black text-black mb-2 uppercase">{reward.message}</h2>
            <img
              src={reward.image}
              className={`w-48 h-48 mx-auto object-contain drop-shadow-xl ${
                reward.isShiny ? 'brightness-125 saturate-150' : ''
              }`}
              alt={reward.name}
            />
            <h3 className="text-3xl font-black uppercase mb-4">{reward.name}</h3>
            {reward.isShiny && (
              <span className="bg-yellow-400 text-black px-3 py-1 rounded font-bold text-xs border border-black">
                ✨ {t.shiny} ✨
              </span>
            )}
            <button onClick={onClose} className="mt-6 bg-gray-800 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-700 transition-colors">
              {t.saveToCollection}
            </button>
          </>
        )}
      </div>
    </div>
  );
}