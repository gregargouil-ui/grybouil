import React, { useState } from 'react';
import { 
  Play, Plus, Info, Search, Bell, User, Wallet, 
  Clapperboard, PenTool, Layers, Mic, Settings, 
  Zap, Layout, Box, Film, ChevronRight, ChevronDown,
  Coins
} from 'lucide-react';
import { Series, Episode, GrybouilUser, Wallet as WalletType, ForensicSegment } from '../../../types';
import ForensicScanner from '../../../components/ForensicScanner';
import EpisodeEditor from '../../../components/EpisodeEditor';
import { enrichSegmentWithLinks, verifySegmentNetwork, segmentScriptStructure } from '../../../services/geminiService';

// --- MOCK DATA ---
const MOCK_USER: GrybouilUser = {
  id: 'u1',
  name: 'Greg',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Greg',
  myList: ['s1'],
  wallet: {
    balance: 2500,
    currency: 'GrybCoin',
    transactions: []
  }
};

const MOCK_PUBLIC_SERIES: Series[] = [
  {
    id: 'pub1',
    title: 'Neon Genesis',
    description: 'A cyberpunk masterpiece created by the community.',
    coverImage: 'https://picsum.photos/seed/neon/800/450',
    genre: ['Sci-Fi', 'Anime'],
    creatorId: 'u99',
    isPublic: true,
    seasons: [],
    bible: { characters: [], locations: [], style: { palette: [], dimensions: { width: 1920, height: 1080 }, mood: 'Dark' } },
    cartography: []
  },
  {
    id: 'pub2',
    title: 'The Last Kingdom',
    description: 'Medieval fantasy epic.',
    coverImage: 'https://picsum.photos/seed/kingdom/800/450',
    genre: ['Fantasy', 'Historical'],
    creatorId: 'u98',
    isPublic: true,
    seasons: [],
    bible: { characters: [], locations: [], style: { palette: [], dimensions: { width: 1920, height: 1080 }, mood: 'Epic' } },
    cartography: []
  }
];

const MOCK_SERIES: Series[] = [
  {
    id: 's1',
    title: 'Cyber Chronicles',
    description: 'A neon-soaked journey through a digital wasteland.',
    coverImage: 'https://picsum.photos/seed/cyber/800/450',
    genre: ['Sci-Fi', 'Action'],
    creatorId: 'u1',
    isPublic: true,
    seasons: [
      {
        id: 'sea1',
        number: 1,
        episodes: [
          { id: 'ep1', title: 'The Awakening', number: 1, thumbnail: 'https://picsum.photos/seed/ep1/300/170', status: 'PUBLISHED', duration: '24m', script: '', plans: [], cartography: [] },
          { id: 'ep2', title: 'Neon Rain', number: 2, thumbnail: 'https://picsum.photos/seed/ep2/300/170', status: 'DRAFT', duration: '0m', script: '', plans: [], cartography: [] }
        ]
      }
    ],
    bible: { characters: [], locations: [], style: { palette: [], dimensions: { width: 1920, height: 1080 }, mood: 'Dark' } },
    cartography: []
  },
  {
    id: 's2',
    title: 'Forest Whispers',
    description: 'Ancient spirits awaken in the deep woods.',
    coverImage: 'https://picsum.photos/seed/forest/800/450',
    genre: ['Fantasy', 'Drama'],
    creatorId: 'u2',
    isPublic: true,
    seasons: [],
    bible: { characters: [], locations: [], style: { palette: [], dimensions: { width: 1920, height: 1080 }, mood: 'Mystic' } },
    cartography: []
  }
];

// --- COMPONENTS ---

const TopNav = ({ user, activeMode, setMode }: { user: GrybouilUser, activeMode: 'STREAM' | 'STUDIO', setMode: (m: 'STREAM' | 'STUDIO') => void }) => (
  <nav className="fixed top-0 w-full z-50 bg-gradient-to-b from-black/90 to-transparent px-8 py-4 flex items-center justify-between">
    <div className="flex items-center gap-8">
      <h1 className="text-3xl font-black text-red-600 tracking-tighter cursor-pointer" onClick={() => setMode('STREAM')}>GRYBOUIL</h1>
      <div className="flex gap-6 text-sm font-medium text-gray-300">
        <button onClick={() => setMode('STREAM')} className={`hover:text-white transition ${activeMode === 'STREAM' ? 'text-white font-bold' : ''}`}>Accueil</button>
        <button onClick={() => setMode('STUDIO')} className={`hover:text-white transition ${activeMode === 'STUDIO' ? 'text-red-500 font-bold' : ''}`}>Mon Studio</button>
      </div>
    </div>
    <div className="flex items-center gap-6 text-white">
      <Search className="w-5 h-5 cursor-pointer hover:text-gray-300" />
      <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800 cursor-pointer hover:bg-zinc-800 transition">
        <Coins className="w-4 h-4 text-yellow-500" />
        <span className="text-sm font-mono text-yellow-500">{user.wallet.balance} GC</span>
      </div>
      <Bell className="w-5 h-5 cursor-pointer hover:text-gray-300" />
      <img src={user.avatar} alt="Profile" className="w-8 h-8 rounded bg-zinc-800 cursor-pointer" />
    </div>
  </nav>
);

const Billboard = ({ series, onPlay }: { series: Series, onPlay: () => void }) => (
  <div className="relative h-[80vh] w-full">
    <img src={series.coverImage} className="w-full h-full object-cover" alt="Hero" />
    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
    <div className="absolute bottom-0 left-0 p-12 w-1/2 space-y-6">
      <h1 className="text-6xl font-black text-white leading-tight">{series.title}</h1>
      <p className="text-lg text-gray-200 line-clamp-3">{series.description}</p>
      <div className="flex gap-4">
        <button onClick={onPlay} className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded font-bold hover:bg-gray-200 transition">
          <Play className="fill-black" /> Lecture
        </button>
        <button className="flex items-center gap-2 bg-gray-500/50 text-white px-8 py-3 rounded font-bold hover:bg-gray-500/70 transition backdrop-blur-sm">
          <Info /> Plus d'infos
        </button>
      </div>
    </div>
  </div>
);

const SeriesRow = ({ title, seriesList, onSelect }: { title: string, seriesList: Series[], onSelect: (s: Series) => void }) => (
  <div className="px-12 py-8 space-y-4">
    <h2 className="text-xl font-bold text-white hover:text-red-500 cursor-pointer transition-colors inline-flex items-center gap-2">
      {title} <ChevronRight size={16} />
    </h2>
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
      {seriesList.map(s => (
        <div 
          key={s.id} 
          onClick={() => onSelect(s)}
          className="flex-none w-64 aspect-video bg-zinc-800 rounded-md overflow-hidden relative group cursor-pointer transition-transform hover:scale-105 hover:z-10 duration-300"
        >
          <img src={s.coverImage} className="w-full h-full object-cover" alt={s.title} />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Play className="text-white fill-white w-12 h-12 drop-shadow-lg" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white font-bold text-sm">{s.title}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// --- STUDIO COMPONENTS ---

const StudioSidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
  <aside className="w-64 bg-black border-r border-zinc-900 h-full flex flex-col">
    <div className="p-6">
      <h2 className="text-xl font-black text-white flex items-center gap-2">
        <Clapperboard className="text-red-600" /> STUDIO
      </h2>
    </div>
    <nav className="flex-1 px-4 space-y-2">
      {[
        { id: 'projects', label: 'Mes Projets', icon: Layout },
        { id: 'bible', label: 'Bible & Lore', icon: Box },
        { id: 'forensic', label: 'Forensic Scanner', icon: Search },
        { id: 'cartography', label: 'Cartographie', icon: Zap },
        { id: 'characters', label: 'Personnages', icon: User },
        { id: 'voice', label: 'Studio Voix', icon: Mic },
        { id: 'wallet', label: 'Porte-monnaie', icon: Wallet },
      ].map(item => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-red-600 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}
        >
          <item.icon size={18} />
          {item.label}
        </button>
      ))}
    </nav>
    <div className="p-4 border-t border-zinc-900">
      <button className="w-full flex items-center gap-2 text-zinc-500 hover:text-white text-sm">
        <Settings size={16} /> Paramètres
      </button>
    </div>
  </aside>
);

const ProjectGrid = ({ projects, onSelect, onNewProject }: { projects: Series[], onSelect: (s: Series) => void, onNewProject: () => void }) => (
  <div className="p-8">
    <div className="flex justify-between items-center mb-8">
      <h2 className="text-2xl font-bold text-white">Mes Séries</h2>
      <button onClick={onNewProject} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition">
        <Plus size={18} /> Nouvelle Série
      </button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {projects.map(p => (
        <div key={p.id} onClick={() => onSelect(p)} className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-600 cursor-pointer group transition-all">
          <div className="aspect-video relative">
            <img src={p.coverImage} className="w-full h-full object-cover" alt={p.title} />
            <div className="absolute top-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded border border-zinc-700">
              Saison {p.seasons.length}
            </div>
          </div>
          <div className="p-4">
            <h3 className="text-lg font-bold text-white group-hover:text-red-500 transition-colors">{p.title}</h3>
            <p className="text-zinc-500 text-sm mt-1 line-clamp-2">{p.description}</p>
            <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
              <span>{p.genre.join(', ')}</span>
              <span>Modifié il y a 2j</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const EpisodeEditor_Deprecated = ({ series, onBack }: { series: Series, onBack: () => void }) => {
  const [selectedSeason, setSelectedSeason] = useState(series.seasons[0]?.id);
  const [view, setView] = useState<'LIST' | 'EDITOR'>('LIST');
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);

  const activeSeason = series.seasons.find(s => s.id === selectedSeason);

  if (view === 'EDITOR' && currentEpisode) {
    return (
      <div className="h-full flex flex-col bg-[#1a1a1a]">
        {/* Editor Header */}
        <header className="h-14 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <button onClick={() => setView('LIST')} className="text-zinc-400 hover:text-white">
              <ChevronRight className="rotate-180" />
            </button>
            <h3 className="text-white font-bold">{series.title} <span className="text-zinc-500">/</span> {currentEpisode.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button className="bg-purple-600/20 text-purple-400 border border-purple-600/50 px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2 hover:bg-purple-600/30 transition">
              <Zap size={14} /> GÉNÉRER EPISODE (IA)
            </button>
            <button className="bg-red-600 text-white px-4 py-1.5 rounded text-sm font-bold hover:bg-red-700 transition">
              Rendu Final
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <div className="flex-1 flex overflow-hidden">
          {/* Timeline / Plans */}
          <div className="w-1/4 bg-zinc-900 border-r border-zinc-800 flex flex-col">
            <div className="p-3 border-b border-zinc-800 font-bold text-zinc-400 text-xs uppercase tracking-wider flex justify-between">
              <span>Plans (Shots)</span>
              <Plus size={14} className="cursor-pointer hover:text-white"/>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="bg-zinc-800 p-3 rounded border border-zinc-700 hover:border-zinc-500 cursor-pointer group">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono text-zinc-500">PLAN {i.toString().padStart(2, '0')}</span>
                    <span className="text-xs text-zinc-500">3.5s</span>
                  </div>
                  <p className="text-sm text-zinc-300 line-clamp-2">Camera pan right, hero enters frame looking anxious.</p>
                </div>
              ))}
            </div>
          </div>

          {/* Canvas / Viewport */}
          <div className="flex-1 bg-[#111] relative flex flex-col">
            <div className="flex-1 flex items-center justify-center relative overflow-hidden">
              {/* Placeholder for Canvas */}
              <div className="w-[80%] aspect-video bg-zinc-800 border border-zinc-700 shadow-2xl relative">
                <div className="absolute inset-0 flex items-center justify-center text-zinc-600 font-mono">
                  VIEWPORT PREVIEW
                </div>
                {/* Overlay UI for "OpenToonz" style controls */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-zinc-900/80 p-2 rounded-full backdrop-blur-md border border-zinc-700">
                   <button className="p-2 hover:bg-white/10 rounded-full text-white"><Play size={16}/></button>
                   <button className="p-2 hover:bg-white/10 rounded-full text-white"><Layers size={16}/></button>
                   <button className="p-2 hover:bg-white/10 rounded-full text-white"><PenTool size={16}/></button>
                </div>
              </div>
            </div>
            
            {/* Timeline Bottom */}
            <div className="h-48 bg-zinc-900 border-t border-zinc-800 p-2">
               <div className="text-xs text-zinc-500 mb-2">TIMELINE (FRAMES)</div>
               <div className="flex gap-1 overflow-x-auto pb-2">
                 {Array.from({length: 20}).map((_, i) => (
                   <div key={i} className="w-8 h-24 bg-zinc-800 border border-zinc-700 flex-none rounded-sm hover:bg-zinc-700 cursor-pointer relative group">
                      <span className="absolute bottom-1 left-1 text-[8px] text-zinc-500">{i+1}</span>
                   </div>
                 ))}
               </div>
            </div>
          </div>

          {/* Inspector / Bible Context */}
          <div className="w-64 bg-zinc-900 border-l border-zinc-800 flex flex-col">
            <div className="p-3 border-b border-zinc-800 font-bold text-zinc-400 text-xs uppercase tracking-wider">
              Contexte & Bible
            </div>
            <div className="p-4 space-y-4">
               <div className="bg-zinc-800 p-3 rounded border border-zinc-700">
                 <div className="text-xs text-zinc-500 mb-1">PERSONNAGE ACTIF</div>
                 <div className="font-bold text-white">Cyber-Punk Hero</div>
                 <div className="mt-2 h-20 bg-zinc-700 rounded overflow-hidden">
                    <img src="https://picsum.photos/seed/char1/200/200" className="w-full h-full object-cover opacity-50" />
                 </div>
                 <button className="w-full mt-2 bg-zinc-700 text-xs py-1 rounded hover:bg-zinc-600">Modifier (Dessin)</button>
               </div>

               <div className="bg-zinc-800 p-3 rounded border border-zinc-700">
                 <div className="text-xs text-zinc-500 mb-1">LUMIÈRE & AMBIANCE</div>
                 <div className="flex gap-2 mt-1">
                   <div className="w-6 h-6 rounded-full bg-purple-500 ring-2 ring-white/20"></div>
                   <div className="w-6 h-6 rounded-full bg-blue-500 ring-2 ring-white/20"></div>
                 </div>
                 <p className="text-xs text-zinc-400 mt-2">Néon sombre, pluie acide.</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 h-full overflow-y-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-zinc-400 hover:text-white mb-6">
        <ChevronRight className="rotate-180" /> Retour aux projets
      </button>
      
      <div className="flex items-start gap-8 mb-8">
        <img src={series.coverImage} className="w-48 aspect-[2/3] object-cover rounded-lg shadow-2xl" />
        <div>
          <h1 className="text-4xl font-black text-white mb-2">{series.title}</h1>
          <p className="text-zinc-400 max-w-2xl">{series.description}</p>
          <div className="flex gap-3 mt-6">
            <button className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded flex items-center gap-2">
              <Box size={18} /> Bible de Série
            </button>
            <button className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded flex items-center gap-2">
              <Zap size={18} /> Cartographie Globale
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-4 border-b border-zinc-800 pb-4">
        <h2 className="text-xl font-bold text-white">Saisons & Épisodes</h2>
        <select 
          value={selectedSeason} 
          onChange={(e) => setSelectedSeason(e.target.value)}
          className="bg-zinc-900 text-white border border-zinc-700 rounded px-3 py-1 outline-none focus:border-red-600"
        >
          {series.seasons.map(s => <option key={s.id} value={s.id}>Saison {s.number}</option>)}
        </select>
        <button className="ml-auto bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-bold flex items-center gap-2">
          <Plus size={14} /> Nouvel Épisode
        </button>
      </div>

      <div className="space-y-4">
        {activeSeason?.episodes.map(ep => (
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
               <button className="bg-zinc-800 text-white px-3 py-2 rounded hover:bg-zinc-700 border border-zinc-700">
                 <Settings size={16} />
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CharacterCreator = () => (
  <div className="p-8 h-full overflow-y-auto">
    <h2 className="text-2xl font-bold text-white mb-6">Créateur de Personnages</h2>
    <div className="grid grid-cols-3 gap-8 h-[600px]">
      <div className="col-span-2 bg-zinc-900 rounded-xl border border-zinc-800 relative overflow-hidden flex flex-col">
         <div className="absolute top-4 right-4 flex gap-2 z-10">
            <button className="bg-black/50 hover:bg-black/80 text-white p-2 rounded backdrop-blur"><Layout size={20}/></button>
            <button className="bg-black/50 hover:bg-black/80 text-white p-2 rounded backdrop-blur"><Zap size={20}/></button>
         </div>
         <div className="flex-1 bg-gradient-to-br from-zinc-800 to-black flex items-center justify-center">
            <div className="text-zinc-600 font-mono text-center">
               <User size={64} className="mx-auto mb-4 opacity-20"/>
               <p>ZONE DE RENDU 3D / DESSIN</p>
               <p className="text-xs mt-2">Utilisez les outils pour sculpter ou dessiner</p>
            </div>
         </div>
         <div className="h-16 bg-zinc-950 border-t border-zinc-800 flex items-center justify-center gap-4">
            <button className="text-zinc-400 hover:text-white flex flex-col items-center text-[10px] gap-1">
               <PenTool size={18}/> DESSINER
            </button>
            <div className="w-[1px] h-8 bg-zinc-800"/>
            <button className="text-zinc-400 hover:text-white flex flex-col items-center text-[10px] gap-1">
               <Box size={18}/> SCULPT 3D
            </button>
            <div className="w-[1px] h-8 bg-zinc-800"/>
            <button className="text-zinc-400 hover:text-white flex flex-col items-center text-[10px] gap-1">
               <User size={18}/> HUMAIN
            </button>
            <button className="text-zinc-400 hover:text-white flex flex-col items-center text-[10px] gap-1">
               <Zap size={18}/> ALIEN
            </button>
         </div>
      </div>
      <div className="space-y-4">
         <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
            <h3 className="text-white font-bold mb-4">Description & Prompt</h3>
            <textarea 
              className="w-full h-32 bg-black border border-zinc-700 rounded p-3 text-zinc-300 text-sm resize-none focus:border-red-600 outline-none"
              placeholder="Décrivez votre personnage (ex: Un guerrier cyborg avec un bras mécanique rouillé et une cicatrice néon...)"
            ></textarea>
            <button className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded font-bold text-sm flex items-center justify-center gap-2">
               <Zap size={14}/> GÉNÉRER (50 GC)
            </button>
         </div>
         <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
            <h3 className="text-white font-bold mb-4">Traits & Voix</h3>
            <div className="space-y-2">
               <div className="flex justify-between items-center bg-black p-2 rounded border border-zinc-800">
                  <span className="text-zinc-400 text-sm">Voix</span>
                  <span className="text-white text-sm">Deep Synth</span>
               </div>
               <div className="flex justify-between items-center bg-black p-2 rounded border border-zinc-800">
                  <span className="text-zinc-400 text-sm">Style</span>
                  <span className="text-white text-sm">Cartoon 3D</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  </div>
);

// --- MAIN APP ---

export default function GrybouilApp() {
  const [mode, setMode] = useState<'STREAM' | 'STUDIO'>('STREAM');
  const [activeStudioTab, setActiveStudioTab] = useState('projects');
  const [selectedProject, setSelectedProject] = useState<Series | null>(null);
  const [projects, setProjects] = useState<Series[]>(MOCK_SERIES);

  const handleNewProject = () => {
    const newSeries: Series = {
      id: `s${Date.now()}`,
      title: 'Nouvelle Série',
      description: 'Description de votre nouvelle série...',
      coverImage: `https://picsum.photos/seed/${Date.now()}/800/450`,
      genre: ['Genre'],
      creatorId: MOCK_USER.id,
      isPublic: false,
      seasons: [],
      bible: { characters: [], locations: [], style: { palette: [], dimensions: { width: 1920, height: 1080 }, mood: 'Neutral' } },
      cartography: []
    };
    setProjects([newSeries, ...projects]);
    setSelectedProject(newSeries);
  };

  // FORENSIC STATE
  const [forensicSegments, setForensicSegments] = useState<ForensicSegment[]>([]);
  const [isForensicLoading, setIsForensicLoading] = useState(false);
  const [isAutoWeaving, setIsAutoWeaving] = useState(false);
  const [isAutoVerifying, setIsAutoVerifying] = useState(false);

  const handleForensicSegment = async (text: string) => {
      setIsForensicLoading(true);
      try {
          const segments = await segmentScriptStructure(text, 'EPISODE_EVENT');
          setForensicSegments(segments);
      } catch (e) {
          console.error(e);
      } finally {
          setIsForensicLoading(false);
      }
  };

  const handleForensicWeave = async () => {
      setIsAutoWeaving(true);
      const newSegments = [...forensicSegments];
      for (let i = 0; i < newSegments.length; i++) {
          newSegments[i].processingStatus = 'WEAVING';
          setForensicSegments([...newSegments]);
          try {
              const enriched = await enrichSegmentWithLinks(newSegments[i], { entities: [] } as any, 'EPISODE_EVENT');
              newSegments[i] = { ...enriched, processingStatus: 'WOVEN' };
          } catch (e) {
              newSegments[i].processingStatus = 'ERROR';
          }
          setForensicSegments([...newSegments]);
      }
      setIsAutoWeaving(false);
  };

  const handleForensicVerify = async () => {
      setIsAutoVerifying(true);
      const newSegments = [...forensicSegments];
      for (let i = 0; i < newSegments.length; i++) {
          if (newSegments[i].processingStatus !== 'WOVEN') continue;
          newSegments[i].processingStatus = 'VERIFYING';
          setForensicSegments([...newSegments]);
          try {
              const verified = await verifySegmentNetwork(newSegments[i]);
              newSegments[i] = { ...verified, processingStatus: 'VERIFIED' };
          } catch (e) {
              newSegments[i].processingStatus = 'ERROR';
          }
          setForensicSegments([...newSegments]);
      }
      setIsAutoVerifying(false);
  };

  // --- RENDER: STREAMING MODE ---
  if (mode === 'STREAM') {
    return (
      <div className="min-h-screen bg-[#141414] text-white font-sans selection:bg-red-600">
        <TopNav user={MOCK_USER} activeMode={mode} setMode={setMode} />
        
        <div className="pb-20">
          <Billboard series={MOCK_PUBLIC_SERIES[0]} onPlay={() => console.log('Play')} />
          
          <div className="-mt-32 relative z-10 space-y-8">
            <SeriesRow title="Mes Séries" seriesList={projects} onSelect={(s) => { setMode('STUDIO'); setSelectedProject(s); setActiveStudioTab('projects'); }} />
            <SeriesRow title="Séries de la Communauté" seriesList={MOCK_PUBLIC_SERIES} onSelect={() => {}} />
            <SeriesRow title="Tendances Actuelles" seriesList={[...MOCK_PUBLIC_SERIES].reverse()} onSelect={() => {}} />
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER: STUDIO MODE ---
  return (
    <div className="h-screen bg-[#0a0a0a] text-white font-sans flex overflow-hidden">
      <StudioSidebar activeTab={activeStudioTab} setActiveTab={(t) => { setActiveStudioTab(t); setSelectedProject(null); }} />
      
      <main className="flex-1 overflow-hidden relative">
        {/* Top Bar Studio */}
        <div className="absolute top-4 right-8 flex items-center gap-4 z-50">
           <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800 shadow-lg">
              <Wallet className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-bold text-yellow-500">{MOCK_USER.wallet.balance} GC</span>
              <button className="ml-2 bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500 hover:text-black text-xs px-2 py-0.5 rounded transition">
                 +
              </button>
           </div>
           <button onClick={() => setMode('STREAM')} className="bg-black/50 hover:bg-white/10 text-zinc-400 p-2 rounded-full backdrop-blur">
              <Layout size={20}/>
           </button>
        </div>

        {activeStudioTab === 'projects' && !selectedProject && (
          <ProjectGrid projects={projects} onSelect={setSelectedProject} onNewProject={handleNewProject} />
        )}

        {activeStudioTab === 'projects' && selectedProject && (
          <EpisodeEditor series={selectedProject} onBack={() => setSelectedProject(null)} deductCoins={deductCoins} />
        )}

        {activeStudioTab === 'characters' && (
           <CharacterCreator />
        )}

        {activeStudioTab === 'forensic' && (
           <ForensicScanner 
              segments={forensicSegments}
              onSegment={handleForensicSegment} 
              onWeave={handleForensicWeave} 
              onVerify={handleForensicVerify}
              isLoading={isForensicLoading}
              isAutoWeaving={isAutoWeaving}
              isAutoVerifying={isAutoVerifying}
              hasSegments={forensicSegments.length > 0}
           />
        )}
        
        {/* Placeholders for other tabs */}
        {['bible', 'cartography', 'voice', 'wallet'].includes(activeStudioTab) && (
           <div className="flex items-center justify-center h-full text-zinc-600 font-mono">
              MODULE {activeStudioTab.toUpperCase()} EN CONSTRUCTION
           </div>
        )}
      </main>
    </div>
  );
}
