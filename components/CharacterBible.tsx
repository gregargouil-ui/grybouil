
import React from 'react';

const CharacterBible: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center font-bold text-black">A</div>
          <h3 className="font-bold text-orange-400">@Char_Alex</h3>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Cheveux châtains mi-longs, veste casual chic. Intense, passionnée, obsessionnelle. 
          Vibe: Folle amoureuse attachante.
        </p>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center font-bold text-black">J</div>
          <h3 className="font-bold text-blue-400">@Char_John</h3>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Style décontracté, air fatigué ou stoïque. Subit l'amour d'Alex.
          Vibe: La victime consentante.
        </p>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center font-bold text-black">S</div>
          <h3 className="font-bold text-purple-400">@Style_Comic26</h3>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Ligne claire moderne, couleurs vives, webtoon premium. 
          Vibe: Cell Shading, pas de réalisme.
        </p>
      </div>
    </div>
  );
};

export default CharacterBible;
