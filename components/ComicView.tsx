
import React from 'react';
import { ProductionScript, WorldBible } from '../types';
import { Layout, Maximize2, Download, Zap } from 'lucide-react';

interface Props {
  script: ProductionScript;
  bible: WorldBible;
}

const ComicView: React.FC<Props> = ({ script, bible }) => {
  if (script.shots.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-800 gap-10 opacity-20">
        <Layout size={160} />
        <p className="text-5xl font-black uppercase tracking-[1em]">Comic Engine Offline</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-32 py-20 pb-60">
      <header className="flex justify-between items-center mb-20 px-10">
         <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">Alex & John: <span className="text-pink-500">The Neural Strip</span></h2>
         <div className="flex gap-6">
            <button className="flex items-center gap-3 px-8 py-3 bg-zinc-900 rounded-2xl border border-zinc-800 text-[10px] font-black uppercase text-zinc-400 hover:text-white transition-all"><Download size={18}/> Export PDF</button>
            <button className="flex items-center gap-3 px-8 py-3 bg-pink-600 rounded-2xl shadow-2xl text-[10px] font-black uppercase text-white hover:scale-105 transition-all"><Zap size={18}/> Re-Layout All</button>
         </div>
      </header>

      {/* Comic Page 1 */}
      <div className="grid grid-cols-12 gap-10">
         {script.shots.map((shot, idx) => {
            const isLarge = idx % 5 === 0;
            const isMedium = idx % 3 === 0 && !isLarge;
            
            return (
              <div 
                key={shot.id} 
                className={`
                  relative border-4 border-black bg-black rounded-3xl overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.5)] group hover:scale-[1.02] transition-all duration-500 cursor-pointer
                  ${isLarge ? 'col-span-12 aspect-[21/9]' : isMedium ? 'col-span-8 aspect-video' : 'col-span-4 aspect-square'}
                `}
              >
                {shot.frame_url ? (
                  <img src={shot.frame_url} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-zinc-950 flex items-center justify-center text-zinc-900 font-black italic text-2xl">
                    SHOT #{idx + 1}
                  </div>
                )}

                {/* Bubble Engine */}
                <div className={`absolute ${idx % 2 === 0 ? 'top-10 left-10' : 'bottom-20 right-10'} max-w-[60%]`}>
                   <div className="bg-white p-6 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] relative">
                      <span className="block text-[10px] font-black uppercase text-black mb-2 opacity-30">{shot.dialogue.speaker}</span>
                      <p className="text-black text-xl font-black leading-tight italic">"{shot.dialogue.text}"</p>
                      {/* Tail */}
                      <div className={`absolute -bottom-6 ${idx % 2 === 0 ? 'left-10' : 'right-10'} w-8 h-8 bg-white border-r-4 border-b-4 border-black rotate-45 shadow-[4px_4px_0_rgba(0,0,0,1)]`}/>
                   </div>
                </div>

                <div className="absolute inset-0 bg-pink-600/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button className="p-3 bg-white rounded-xl text-black shadow-2xl"><Maximize2 size={20}/></button>
                </div>
              </div>
            );
         })}
      </div>
    </div>
  );
};

export default ComicView;
