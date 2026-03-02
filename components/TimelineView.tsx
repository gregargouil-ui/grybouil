
import React, { useState } from 'react';
import { ProductionScript, ScriptShot } from '../types';
import { Play, Pause, SkipBack, SkipForward, Clock, Film, Layers, Scissors, Plus, Trash2 } from 'lucide-react';

interface Props {
  script: ProductionScript;
  setScript: (s: ProductionScript) => void;
}

const TimelineView: React.FC<Props> = ({ script, setScript }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const totalDuration = script.shots.reduce((acc, s) => acc + (s.duration || 3), 0);

  return (
    <div className="flex-1 flex flex-col bg-black">
      {/* Viewer Stage */}
      <div className="flex-1 flex items-center justify-center p-20">
         <div className="max-w-5xl w-full aspect-video bg-zinc-950 rounded-[4rem] border border-zinc-900 shadow-[0_50px_100px_rgba(0,0,0,0.8)] relative overflow-hidden group">
            {script.shots.length > 0 ? (
               <img src={script.shots[0].frame_url} className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-10 text-zinc-900">
                 <Film size={120} />
                 <p className="text-3xl font-black uppercase tracking-[0.5em]">Timeline Empty</p>
              </div>
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-20 opacity-0 group-hover:opacity-100 transition-opacity">
               <h3 className="text-5xl font-black italic text-white mb-4">"Scene 01 Preview"</h3>
               <p className="text-zinc-400 text-xl max-w-2xl">Visualisation du flux narratif V103.</p>
            </div>
         </div>
      </div>

      {/* Timeline Controls */}
      <div className="h-[400px] bg-zinc-950 border-t border-zinc-900 flex flex-col shadow-2xl">
         <div className="h-16 border-b border-zinc-900 flex items-center px-10 justify-between bg-black/40">
            <div className="flex items-center gap-8">
               <div className="flex gap-4">
                  <button className="text-zinc-500 hover:text-white transition-all"><SkipBack size={24}/></button>
                  <button onClick={() => setIsPlaying(!isPlaying)} className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center shadow-2xl hover:scale-105 transition-all">
                     {isPlaying ? <Pause size={24}/> : <Play size={24} className="ml-1"/>}
                  </button>
                  <button className="text-zinc-500 hover:text-white transition-all"><SkipForward size={24}/></button>
               </div>
               <div className="flex items-center gap-4 text-orange-500 font-mono text-xl font-bold">
                  <span>{Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')}</span>
                  <span className="text-zinc-700">/</span>
                  <span className="text-zinc-600 font-black">{Math.floor(totalDuration / 60)}:{(totalDuration % 60).toString().padStart(2, '0')}</span>
               </div>
            </div>
            <div className="flex gap-6">
               <button className="flex items-center gap-3 text-xs font-black uppercase text-zinc-500 hover:text-white"><Layers size={18}/> Tracks</button>
               <button className="flex items-center gap-3 text-xs font-black uppercase text-zinc-500 hover:text-white"><Scissors size={18}/> Slice</button>
               <button className="flex items-center gap-3 text-xs font-black uppercase text-orange-500"><Plus size={18}/> Add Shot</button>
            </div>
         </div>

         <div className="flex-1 overflow-x-auto overflow-y-hidden p-10 flex items-center gap-4 custom-scrollbar bg-black/20">
            {script.shots.map((shot, idx) => (
              <div 
                key={shot.id} 
                className="min-w-[300px] h-full bg-zinc-900 rounded-[2.5rem] border border-zinc-800 flex flex-col overflow-hidden group/shot relative hover:border-orange-600/50 transition-all cursor-move shadow-lg"
                style={{ width: `${(shot.duration || 3) * 100}px` }}
              >
                 <div className="flex-1 bg-black/60 relative overflow-hidden">
                    {shot.frame_url && <img src={shot.frame_url} className="w-full h-full object-cover opacity-50 group-hover/shot:opacity-100 transition-opacity" />}
                    <div className="absolute top-4 left-4 flex gap-2">
                       <span className="bg-black/80 px-3 py-1 rounded-full text-[8px] font-black uppercase border border-zinc-800">#{idx + 1}</span>
                       <span className="bg-orange-600/80 px-3 py-1 rounded-full text-[8px] font-black uppercase border border-orange-500/30">{shot.duration || 3}s</span>
                    </div>
                 </div>
                 <div className="p-5 border-t border-zinc-800 bg-zinc-900">
                    <p className="text-[10px] font-black text-zinc-500 uppercase truncate mb-1">{shot.dialogue.speaker}</p>
                    <p className="text-[11px] text-zinc-400 italic truncate">"{shot.dialogue.text}"</p>
                 </div>
                 <button className="absolute top-4 right-4 p-2 bg-red-950/80 text-red-500 rounded-lg opacity-0 group-hover/shot:opacity-100 transition-opacity"><Trash2 size={12}/></button>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default TimelineView;
