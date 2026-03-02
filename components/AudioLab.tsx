
import React, { useState } from 'react';
import { ProductionScript } from '../types';
import { Volume2, Play, Mic2, Music, Waves, Download, RefreshCw, Zap, Trash2 } from 'lucide-react';
import { generateDialogueAudio } from '../services/geminiService';

interface Props {
  script: ProductionScript;
  setScript: (s: ProductionScript) => void;
}

const AudioLab: React.FC<Props> = ({ script, setScript }) => {
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  const generateSingleVoice = async (shotId: string) => {
    const shot = script.shots.find(s => s.id === shotId);
    if (!shot) return;
    setIsGenerating(shotId);
    const audio = await generateDialogueAudio(shot.dialogue.text, shot.dialogue.speaker);
    setScript({
      ...script,
      shots: script.shots.map(s => s.id === shotId ? { ...s, dialogue: { ...s.dialogue, audio_url: audio } } : s)
    });
    setIsGenerating(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-20 py-20 pb-60">
       <header className="flex justify-between items-center mb-20 px-10">
          <div className="space-y-4">
             <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">Audio <span className="text-purple-500">Lab V103</span></h2>
             <p className="text-zinc-600 text-sm font-black uppercase tracking-widest">Multi-Speaker Neural TTS Cockpit</p>
          </div>
          <div className="flex gap-6">
             <button className="flex items-center gap-4 px-10 py-4 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 text-[11px] font-black uppercase text-zinc-500 hover:text-white transition-all"><Waves size={22}/> Generate Atmos</button>
             <button className="flex items-center gap-4 px-10 py-4 bg-purple-600 rounded-[2.5rem] shadow-[0_0_50px_rgba(147,51,234,0.3)] text-[11px] font-black uppercase text-white hover:scale-105 transition-all"><Zap size={22}/> Generate All VO</button>
          </div>
       </header>

       <div className="grid grid-cols-1 gap-10">
          {script.shots.map((shot, idx) => (
            <div key={shot.id} className="bg-zinc-950 p-10 rounded-[4rem] border border-zinc-900 grid grid-cols-12 gap-10 hover:border-purple-600/30 transition-all shadow-2xl relative overflow-hidden group">
               <div className="col-span-1 flex flex-col items-center justify-center border-r border-zinc-900 pr-10">
                  <span className="text-4xl font-black italic text-zinc-900">#{idx + 1}</span>
               </div>
               
               <div className="col-span-7 flex flex-col justify-center gap-4">
                  <div className="flex items-center gap-4">
                     <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border ${shot.dialogue.speaker.toLowerCase().includes('alex') ? 'bg-orange-600/10 text-orange-500 border-orange-500/30' : 'bg-blue-600/10 text-blue-500 border-blue-500/30'}`}>
                        {shot.dialogue.speaker}
                     </span>
                     <span className="text-zinc-700 text-[9px] font-black uppercase tracking-widest">Acting: Sarcastic / Obsessive</span>
                  </div>
                  <h3 className="text-2xl font-black italic text-zinc-100 leading-tight">"{shot.dialogue.text}"</h3>
               </div>

               <div className="col-span-4 flex items-center justify-end gap-6">
                  {shot.dialogue.audio_url ? (
                    <div className="flex items-center gap-4 animate-in fade-in duration-500">
                       <button className="p-6 bg-purple-600 rounded-full shadow-2xl hover:scale-110 transition-transform"><Play size={24} className="ml-1 text-white"/></button>
                       <div className="flex flex-col gap-2">
                          <button onClick={() => generateSingleVoice(shot.id)} className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-600 hover:text-white transition-all"><RefreshCw size={18}/></button>
                          <button className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-600 hover:text-red-500 transition-all"><Trash2 size={18}/></button>
                       </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => generateSingleVoice(shot.id)}
                      disabled={isGenerating === shot.id}
                      className="flex items-center gap-4 px-10 py-5 bg-zinc-900 border border-zinc-800 rounded-[2.5rem] text-[10px] font-black uppercase text-zinc-500 hover:text-purple-500 hover:border-purple-600/50 transition-all shadow-inner disabled:opacity-50"
                    >
                      {isGenerating === shot.id ? <Loader2 size={24} className="animate-spin" /> : <Mic2 size={24} />}
                      <span>{isGenerating === shot.id ? 'Synthesizing...' : 'Synthesize Voice'}</span>
                    </button>
                  )}
               </div>

               {shot.dialogue.audio_url && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-600/20">
                     <div className="h-full bg-purple-600 w-[60%] shadow-[0_0_20px_rgba(147,51,234,0.8)]"/>
                  </div>
               )}
            </div>
          ))}
       </div>
    </div>
  );
};

export default AudioLab;
