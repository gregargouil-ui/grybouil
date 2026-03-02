
import React from 'react';
import { TextAnnotation } from '../types';
import { Target, Link2, ShieldAlert, EyeOff, Info, Zap, Sparkles } from 'lucide-react';

interface Props {
  text: string;
  annotations: TextAnnotation[];
}

const VisualHighlighter: React.FC<Props> = ({ text, annotations }) => {
  const renderContent = () => {
    if (!annotations || annotations.length === 0) {
      return <p className="text-zinc-700 italic font-mono leading-relaxed opacity-40">{text || "En attente du Big Bang..."}</p>;
    }

    const sortedAnns = [...annotations].sort((a, b) => b.text.length - a.text.length);
    let parts: (string | React.ReactNode)[] = [text || ""];

    sortedAnns.forEach(ann => {
      const newParts: (string | React.ReactNode)[] = [];
      parts.forEach(part => {
        if (typeof part !== 'string') {
          newParts.push(part);
          return;
        }

        const segments = part.split(ann.text);
        segments.forEach((seg, i) => {
          newParts.push(seg);
          if (i < segments.length - 1) {
            newParts.push(
              <span 
                key={`${ann.id}-${i}`} 
                className={`
                  relative group inline-flex items-center gap-2 px-3 py-0.5 rounded-lg mx-1 transition-all duration-300 border cursor-help
                  ${ann.type === 'ENTITY' ? 'bg-blue-600/10 text-blue-400 border-blue-500/30 hover:bg-blue-600/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : ''}
                  ${ann.type === 'MECHANICAL' ? 'bg-yellow-600/10 text-yellow-400 border-yellow-500/30 hover:bg-yellow-600/20 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : ''}
                  ${ann.type === 'INSPIRATION' ? 'bg-pink-600/10 text-pink-400 border-pink-500/30 hover:bg-pink-600/20 shadow-[0_0_15px_rgba(236,72,153,0.1)]' : ''}
                  ${ann.type === 'CENSURE' ? 'bg-red-600/30 text-red-500 border-red-500/60 blur-[2px] hover:blur-0' : ''}
                `}
              >
                <span className="font-black italic text-sm">{ann.text}</span>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 bg-black border border-zinc-800 p-6 rounded-[2rem] hidden group-hover:block z-[100] shadow-2xl animate-in zoom-in-95 pointer-events-none">
                   <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                         <span className="text-[8px] font-black uppercase text-zinc-500 tracking-widest">{ann.type} LINK</span>
                         <Zap size={10} className="text-orange-500"/>
                      </div>
                      <p className="text-[12px] text-white font-black italic">"{ann.targetName || ann.text}"</p>
                      <p className="text-[10px] text-zinc-500 italic leading-tight">"{ann.reason || 'Soudure neurale active.'}"</p>
                   </div>
                </div>
              </span>
            );
          }
        });
      });
      parts = newParts;
    });

    return <div className="leading-[2.5] font-mono text-[16px] text-zinc-400">{parts}</div>;
  };

  return (
    <div className="bg-zinc-950 p-12 rounded-[4rem] border border-zinc-900 shadow-inner relative group/high">
      <div className="absolute top-8 right-12 opacity-0 group-hover/high:opacity-100 transition-opacity">
         <span className="text-[8px] font-black text-zinc-800 uppercase tracking-widest">Neural Highlighter V102</span>
      </div>
      {renderContent()}
    </div>
  );
};

export default VisualHighlighter;
