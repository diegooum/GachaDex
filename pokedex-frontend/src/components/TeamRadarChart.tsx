import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface TeamRadarChartProps {
  stats: {
    hp: number;
    attack: number;
    defense: number;
    spAttack: number;
    spDefense: number;
    speed: number;
  };
}

const translations = {
  es: {
    teamStats: 'Estadísticas del Equipo',
    yourTeam: 'Tu Equipo',
    average: 'Promedio',
  },
  en: {
    teamStats: 'Team Statistics',
    yourTeam: 'Your Team',
    average: 'Average',
  },
  de: {
    teamStats: 'Team-Statistiken',
    yourTeam: 'Dein Team',
    average: 'Durchschnitt',
  },
};

export default function TeamRadarChart({ stats }: TeamRadarChartProps) {
  const language = (localStorage.getItem('language') || 'es') as 'es' | 'en' | 'de';
  const t = translations[language];

  const data = [
    { subject: 'HP', A: stats.hp, fullMark: 255 },
    { subject: 'Atk', A: stats.attack, fullMark: 255 },
    { subject: 'Def', A: stats.defense, fullMark: 255 },
    { subject: 'SpA', A: stats.spAttack, fullMark: 255 },
    { subject: 'SpD', A: stats.spDefense, fullMark: 255 },
    { subject: 'Spe', A: stats.speed, fullMark: 255 },
  ];

  return (
    <div className="w-full h-72 bg-white rounded-xl shadow-lg p-4 border-2 border-gray-100 flex flex-col items-center justify-center relative">
      <h3 className="absolute top-2 left-4 text-xs font-black text-gray-400 uppercase tracking-widest">
        {t.teamStats}
      </h3>

      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="53%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12, fontWeight: '900' }} />
          <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />

          <Radar name={t.yourTeam} dataKey="A" stroke="#ef4444" strokeWidth={3} fill="#ef4444" fillOpacity={0.5} />

          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            }}
            itemStyle={{ color: '#ef4444', fontWeight: 'bold' }}
            formatter={(value: any) => [`${value} pts`, t.average]}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}