import React, { useState } from 'react';
import { Series, Episode } from '../types';
import { Zap, Plus, Play, Layers, PenTool, ChevronRight, Settings, Box, Layout, Film, Scissors, Wand2, Palette, Grid, Move } from 'lucide-react';

import AnimStudio from '../src/components/AnimStudio';

interface Props {
  series: Series;
  onBack: () => void;
  deductCoins: (amount: number, reason: string) => boolean;
}

const EpisodeEditor: React.FC<Props> = ({ series, onBack, deductCoins }) => {
  const [selectedSeason, setSelectedSeason] = useState(series.seasons?.[0]?.id || '');
  const [view, setView] = useState<'LIST' | 'EDITOR'>('LIST');
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);

  const activeSeason = series.seasons.find(s => s.id === selectedSeason);

  if (view === 'EDITOR' && currentEpisode) {
    return (
        <AnimStudio onBack={() => setView('LIST')} deductCoins={deductCoins} />
    );
  }

  // LIST VIEW
  return (
      <div className="p-8 h-full overflow-y-auto">
        <div className="mb-6 flex items-center gap-4 border-b border-zinc-800 pb-4">
            <button onClick={onBack} className="text-zinc-400 hover:text-white mr-4"><ChevronRight className="rotate-180"/></button>
            <h2 className="text-xl font-bold text-white">Saisons & Épisodes</h2>
            <select 
            value={selectedSeason} 
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="bg-zinc-900 text-white border border-zinc-700 rounded px-3 py-1 outline-none focus:border-red-600"
            >
            {series.seasons.length > 0 ? (
                series.seasons.map(s => <option key={s.id} value={s.id}>Saison {s.number}</option>)
            ) : (
                <option value="">Aucune saison</option>
            )}
            </select>
            <button className="ml-auto bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-bold flex items-center gap-2">
            <Plus size={14} /> Nouvel Épisode
            </button>
        </div>

        <div className="space-y-4">
            {activeSeason?.episodes ? (
                activeSeason.episodes.map(ep => (
            <div key={ep.id} className="bg-zinc-900 p-4 rounded-lg border border-zinc-800 flex items-center gap-4 hover:border-zinc-600 transition group">
                <div className="w-32 aspect-video bg-zinc-800 rounded overflow-hidden relative">
                <img src={ep.thumbnail} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Play className="text-white opacity-0 group-hover:opacity-100 drop-shadow-md" size={24} />
                </div>
                </div>
                <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                    <span className="text-zinc-500 font-mono text-sm">EP{ep.number}</span>
                    <h3 className="text-white font-bold">{ep.title}</h3>
                    {ep.status === 'PUBLISHED' && <span className="text-[10px] bg-green-900 text-green-400 px-2 py-0.5 rounded border border-green-800">PUBLIÉ</span>}
                    {ep.status === 'DRAFT' && <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded border border-zinc-700">BROUILLON</span>}
                </div>
                <p className="text-zinc-500 text-sm">{ep.duration} • Modifié il y a 1h</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                <button 
                    onClick={() => { setCurrentEpisode(ep); setView('EDITOR'); }}
                    className="bg-white text-black px-4 py-2 rounded font-bold text-sm hover:bg-gray-200"
                >
                    Éditer
                </button>
                <button className="bg-zinc-800 text-white px-3 py-2 rounded hover:bg-zinc-700 border border-zinc-700 flex items-center gap-2 text-sm font-bold">
                    <Layers size={16} /> Cartographie
                </button>
                <button className="bg-zinc-800 text-white px-3 py-2 rounded hover:bg-zinc-700 border border-zinc-700">
                    <Settings size={16} />
                </button>
                </div>
            </div>
            ))
            ) : (
                <div className="text-zinc-500 text-center py-8">
                    Aucun épisode. Créez une saison ou un épisode pour commencer.
                </div>
            )}
        </div>
    </div>
  );
};

export default EpisodeEditor;
