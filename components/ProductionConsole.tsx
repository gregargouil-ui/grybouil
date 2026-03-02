
import React, { useState, useRef } from 'react';
import { ForensicSegment, ProductionMode, ProductionShot, WorldBible, DirectorConfig } from '../types';
import { generateTechnicalSpecs, generateProductionFrame, generateProductionVideo } from '../services/geminiService';
import { 
  Clapperboard, BookOpen, PenTool, Layout, Camera, Mic2, 
  Aperture, Move, Sun, Music, Type, Grid, PaintBucket, 
  Layers, Video, Scissors, Wand2, Play, Download, GitGraph,
  Image as ImageIcon, FileVideo, FileJson, FileType, CheckCircle2,
  Sliders, Lightbulb, Activity, Zap, FileText
} from 'lucide-react';

interface Props {
  segments: ForensicSegment[];
  bible: WorldBible;
  onUpdateProduction: (shots: ProductionShot[]) => void;
  productionShots: ProductionShot[];
}

const ProductionConsole: React.FC<Props> = ({ segments, bible, onUpdateProduction, productionShots }) => {
  const [activeMode, setActiveMode] = useState<ProductionMode>('video');
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<'GRAPH' | 'VISUAL'>('VISUAL');
  
  // V2000 DIRECTOR STATE
  const [directorConfig, setDirectorConfig] = useState<DirectorConfig>({
      lens_mm: 50,
      lighting_kelvin: 5600,
      acting_intensity: 50,
      cam_shake: 0
  });

  const handleGenerateShot = async () => {
    if (!selectedSegmentId) return;
    const segment = segments.find(s => s.id === selectedSegmentId);
    if (!segment) return;

    setIsGenerating(true);
    const context = `Style global: ${bible.config.globalStyle}. Mode: ${activeMode}`;
    
    // Pass Director Config to Generator
    const newShots = await generateTechnicalSpecs(segment, activeMode, context, directorConfig);
    
    // Add default status
    const formattedShots = newShots.map(s => ({...s, status: 'PLANNED'}));

    const updated = [...productionShots];
    formattedShots.forEach(ns => {
        const existingIdx = updated.findIndex(s => s.segmentId === ns.segmentId && s.mode === activeMode);
        if (existingIdx >= 0) updated[existingIdx] = ns;
        else updated.push(ns);
    });
    
    onUpdateProduction(updated);
    setIsGenerating(false);
  };

  const handleGenerateFrame = async (shotId: string) => {
      const shot = productionShots.find(s => s.id === shotId);
      if (!shot) return;
      const url = await generateProductionFrame(shot);
      const updated = productionShots.map(s => s.id === shotId ? { ...s, assets: { ...s.assets, imageUrl: url }, status: 'FRAMED' } : s);
      onUpdateProduction(updated);
  };

  const handleGenerateVideo = async (shotId: string) => {
      const shot = productionShots.find(s => s.id === shotId);
      if (!shot) return;
      const url = await generateProductionVideo(shot);
      const updated = productionShots.map(s => s.id === shotId ? { ...s, assets: { ...s.assets, videoUrl: url }, status: 'RENDERED' } : s);
      onUpdateProduction(updated);
  };

  const handleDownload = (type: 'MP4' | 'PDF' | 'JSON' | 'PNG' | 'TNZ') => {
      alert(`Simulation Download: ${type} exported for ${activeMode} pipeline.`);
  };

  const currentShot = productionShots.find(s => s.segmentId === selectedSegmentId && s.mode === activeMode);

  // --- RENDER VISUAL COLUMNS (NEW V900) ---
  const renderVisualView = () => {
     if (!selectedSegmentId) return <div className="flex items-center justify-center h-full text-zinc-600 italic">Sélectionnez un segment pour voir la production.</div>;
     
     if (!currentShot) return (
         <div className="flex flex-col items-center justify-center h-full gap-4">
             <p className="text-zinc-500">Aucun plan de production pour ce segment en mode {activeMode}.</p>
             <button onClick={handleGenerateShot} disabled={isGenerating} className="bg-orange-600 text-white px-6 py-3 rounded-xl font-bold uppercase text-xs flex items-center gap-2">
                 {isGenerating ? <div className="animate-spin w-4 h-4 border-2 border-white rounded-full border-t-transparent"/> : <Wand2 size={16}/>}
                 Générer le Plan de Production
             </button>
         </div>
     );

     // VIDEO LAYOUT: 3 COLS (Script, Frame, Video)
     if (activeMode === 'video') {
         return (
             <div className="grid grid-cols-3 gap-6 p-10 h-full">
                 {/* COL 1: PLAN / SCRIPT */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                     <h3 className="text-xs font-black uppercase text-blue-500 mb-4 flex items-center gap-2"><FileText size={14}/> Script & Tech Specs</h3>
                     <div className="flex-1 overflow-y-auto space-y-4">
                         <div className="bg-black p-4 rounded-xl border border-zinc-800">
                             <span className="text-[9px] uppercase text-zinc-500 block mb-2">Director's Notes (V2000)</span>
                             <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-300">
                                <span className="flex items-center gap-1"><Aperture size={10}/> Lens: {currentShot.director_config?.lens_mm || 50}mm</span>
                                <span className="flex items-center gap-1"><Lightbulb size={10}/> Light: {currentShot.director_config?.lighting_kelvin || 5600}K</span>
                                <span className="flex items-center gap-1"><Activity size={10}/> Int: {currentShot.director_config?.acting_intensity || 50}%</span>
                             </div>
                         </div>
                         <div className="bg-black p-4 rounded-xl">
                             <span className="text-[9px] uppercase text-zinc-500 block">Description Visuelle</span>
                             <p className="text-sm text-zinc-300">{currentShot.description_visual}</p>
                         </div>
                         <div className="bg-black p-4 rounded-xl">
                             <span className="text-[9px] uppercase text-zinc-500 block">Audio & Dialogues</span>
                             <p className="text-sm text-zinc-300">{currentShot.description_audio}</p>
                         </div>
                     </div>
                     <button onClick={handleGenerateShot} className="mt-4 w-full bg-blue-900/20 text-blue-400 py-3 rounded-lg text-xs font-black uppercase hover:bg-blue-800/50">
                        Regénérer Plan
                     </button>
                 </div>

                 {/* COL 2: FRAME (Image) */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                     <h3 className="text-xs font-black uppercase text-blue-500 mb-4 flex items-center gap-2"><ImageIcon size={14}/> Key Frame</h3>
                     <div className="flex-1 bg-black rounded-xl border border-zinc-800 flex items-center justify-center relative overflow-hidden group">
                         {currentShot.assets.imageUrl ? (
                             <img src={currentShot.assets.imageUrl} className="w-full h-full object-cover"/>
                         ) : (
                             <div className="text-zinc-700 text-xs text-center px-10">Frame non générée.</div>
                         )}
                         <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                             <button onClick={() => handleGenerateFrame(currentShot.id)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-black uppercase shadow-xl hover:scale-105 transition-transform">
                                 <ImageIcon size={16} className="inline mr-2"/> Générer Frame
                             </button>
                         </div>
                     </div>
                     <div className="mt-4 flex justify-between">
                        <button onClick={() => handleDownload('PNG')} className="text-[10px] text-zinc-500 hover:text-white flex items-center gap-2 bg-zinc-950 px-3 py-2 rounded-lg border border-zinc-800"><Download size={12}/> Download PNG</button>
                     </div>
                 </div>

                 {/* COL 3: VIDEO (Result) */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                     <h3 className="text-xs font-black uppercase text-blue-500 mb-4 flex items-center gap-2"><Video size={14}/> Rendu Veo</h3>
                     <div className="flex-1 bg-black rounded-xl border border-zinc-800 flex items-center justify-center relative overflow-hidden group">
                         {currentShot.assets.videoUrl ? (
                             <video src={currentShot.assets.videoUrl} controls className="w-full h-full object-cover"/>
                         ) : (
                             <div className="text-zinc-700 text-xs text-center px-10">Vidéo non rendue.</div>
                         )}
                         {!currentShot.assets.videoUrl && (
                             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                 <button onClick={() => handleGenerateVideo(currentShot.id)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-black uppercase shadow-xl hover:scale-105 transition-transform">
                                     <Video size={16} className="inline mr-2"/> Générer Video
                                 </button>
                             </div>
                         )}
                     </div>
                     <div className="mt-4 flex justify-between">
                        <button onClick={() => handleDownload('MP4')} className="text-[10px] text-zinc-500 hover:text-white flex items-center gap-2 bg-zinc-950 px-3 py-2 rounded-lg border border-zinc-800"><Download size={12}/> Download MP4</button>
                     </div>
                 </div>
             </div>
         );
     }

     // COMIC LAYOUT: 2 COLS
     if (activeMode === 'comic') {
         return (
             <div className="grid grid-cols-2 gap-6 p-10 h-full">
                 <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                     <h3 className="text-xs font-black uppercase text-pink-500 mb-4 flex items-center gap-2"><BookOpen size={14}/> Script & Page Layout</h3>
                     <div className="flex-1 overflow-y-auto space-y-4">
                         <div className="bg-black p-4 rounded-xl">
                             <span className="text-[9px] uppercase text-zinc-500 block">Mise en Page (Layout)</span>
                             <p className="text-sm text-zinc-300">{currentShot.description_visual}</p>
                         </div>
                         <div className="bg-black p-4 rounded-xl">
                             <span className="text-[9px] uppercase text-zinc-500 block">Dialogues (Bulles)</span>
                             <p className="text-sm text-zinc-300">{currentShot.description_audio}</p>
                         </div>
                     </div>
                     <div className="mt-4">
                        <button onClick={() => handleGenerateShot()} className="w-full bg-pink-900/30 text-pink-400 py-3 rounded-lg text-xs font-black uppercase border border-pink-600/30 hover:bg-pink-600 hover:text-white transition-all">Regénérer Plan BD</button>
                     </div>
                 </div>
                 <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                      <h3 className="text-xs font-black uppercase text-pink-500 mb-4 flex items-center gap-2"><Layout size={14}/> Planche BD</h3>
                      <div className="flex-1 bg-white rounded-xl flex items-center justify-center border-4 border-black relative group">
                          {currentShot.assets.imageUrl ? (
                             <img src={currentShot.assets.imageUrl} className="w-full h-full object-contain filter grayscale contrast-125"/>
                          ) : (
                             <p className="text-black font-black uppercase opacity-20 rotate-45 text-4xl">PAGE VIDE</p>
                          )}
                           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                             <button onClick={() => handleGenerateFrame(currentShot.id)} className="bg-pink-600 text-white px-4 py-2 rounded-lg text-xs font-black uppercase shadow-xl hover:scale-105 transition-transform">
                                 <BookOpen size={16} className="inline mr-2"/> Générer Planche
                             </button>
                         </div>
                      </div>
                      <div className="mt-4 flex justify-between">
                        <button onClick={() => handleDownload('PDF')} className="text-[10px] text-zinc-500 hover:text-white flex items-center gap-2 bg-zinc-950 px-3 py-2 rounded-lg border border-zinc-800"><Download size={12}/> Export PDF</button>
                     </div>
                 </div>
             </div>
         );
     }
     
     // OPENTOONZ LAYOUT
     return (
         <div className="grid grid-cols-2 gap-6 p-10 h-full">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
                <h3 className="text-xs font-black uppercase text-green-500 mb-4">X-Sheet & Layers</h3>
                <div className="flex-1 bg-black rounded-xl p-4 font-mono text-[10px] text-green-400 overflow-y-auto">
                    {currentShot.technical_links.map((l, i) => (
                        <div key={i} className="mb-2">
                             <span className="text-zinc-500">{l.type}:</span> {l.value}
                        </div>
                    ))}
                </div>
                <div className="mt-4">
                    <button onClick={() => handleGenerateShot()} className="w-full bg-green-900/30 text-green-400 py-3 rounded-lg text-xs font-black uppercase border border-green-600/30 hover:bg-green-600 hover:text-white transition-all">Générer Plan XSheet</button>
                 </div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center">
                <h3 className="text-xs font-black uppercase text-green-500 mb-4">Exportation Projet</h3>
                <div className="flex-1 flex flex-col items-center justify-center gap-6">
                    <button onClick={() => handleDownload('TNZ')} className="bg-green-600 text-white px-8 py-4 rounded-xl font-black uppercase shadow-2xl hover:scale-105 transition-transform flex flex-col items-center">
                        <Download size={24} className="mb-2"/>
                        Download OpenToonz (.TNZ)
                    </button>
                    <button onClick={() => handleDownload('JSON')} className="bg-zinc-800 text-white px-8 py-4 rounded-xl font-black uppercase shadow-xl hover:bg-zinc-700 transition-transform flex flex-col items-center">
                        <FileJson size={24} className="mb-2"/>
                        Download Scene JSON
                    </button>
                </div>
            </div>
         </div>
     );
  };

  const renderGraphView = () => {
       return (
        <div className="relative w-full h-full overflow-hidden flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
             <div className="text-center">
                 <GitGraph size={64} className="text-zinc-700 mx-auto mb-4"/>
                 <p className="text-zinc-500 font-mono text-xs">Vue Cartographique V600 (Placeholder)</p>
                 <p className="text-zinc-600 text-[10px]">Utilisez les segments en haut pour naviguer.</p>
             </div>
        </div>
       );
  };

  return (
    <div className="flex h-full bg-[#050505] text-zinc-100 font-mono">
       {/* Sidebar Controls */}
       <div className="w-64 border-r border-zinc-900 bg-zinc-950 flex flex-col p-4 z-50 shadow-2xl overflow-y-auto">
           <div className="mb-8">
               <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-4">Production Mode</h3>
               <div className="flex flex-col gap-2">
                   <button onClick={() => setActiveMode('video')} className={`p-3 rounded-xl flex items-center gap-3 border transition-all ${activeMode === 'video' ? 'bg-blue-900/20 border-blue-600 text-blue-400' : 'bg-black border-zinc-800 text-zinc-600'}`}>
                       <Video size={18}/>
                       <span className="text-xs font-bold">VIDEO (Veo)</span>
                   </button>
                   <button onClick={() => setActiveMode('comic')} className={`p-3 rounded-xl flex items-center gap-3 border transition-all ${activeMode === 'comic' ? 'bg-pink-900/20 border-pink-600 text-pink-400' : 'bg-black border-zinc-800 text-zinc-600'}`}>
                       <BookOpen size={18}/>
                       <span className="text-xs font-bold">COMIC (Webtoon)</span>
                   </button>
                   <button onClick={() => setActiveMode('opentoonz')} className={`p-3 rounded-xl flex items-center gap-3 border transition-all ${activeMode === 'opentoonz' ? 'bg-green-900/20 border-green-600 text-green-400' : 'bg-black border-zinc-800 text-zinc-600'}`}>
                       <PenTool size={18}/>
                       <span className="text-xs font-bold">OPENTOONZ (2D)</span>
                   </button>
               </div>
           </div>

           {/* VIRTUAL DIRECTOR PANEL V2000 */}
           <div className="mb-8 p-4 bg-black rounded-xl border border-zinc-800">
               <h3 className="text-[9px] font-black uppercase text-orange-500 tracking-widest mb-4 flex items-center gap-2"><Clapperboard size={12}/> Director V2000</h3>
               
               {/* Lens Control */}
               <div className="mb-4">
                   <div className="flex justify-between text-[8px] text-zinc-500 mb-1 uppercase font-bold">
                       <span>Lens</span>
                       <span className="text-orange-400">{directorConfig.lens_mm}mm</span>
                   </div>
                   <input 
                       type="range" min="16" max="200" step="1" 
                       value={directorConfig.lens_mm} 
                       onChange={(e) => setDirectorConfig({...directorConfig, lens_mm: parseInt(e.target.value)})}
                       className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
                   />
                   <div className="flex justify-between text-[7px] text-zinc-600 mt-1">
                       <span>Wide</span>
                       <span>Portrait</span>
                       <span>Tele</span>
                   </div>
               </div>

               {/* Lighting Kelvin */}
               <div className="mb-4">
                   <div className="flex justify-between text-[8px] text-zinc-500 mb-1 uppercase font-bold">
                       <span>Kelvin</span>
                       <span className="text-blue-400">{directorConfig.lighting_kelvin}K</span>
                   </div>
                   <input 
                       type="range" min="2000" max="8000" step="100" 
                       value={directorConfig.lighting_kelvin} 
                       onChange={(e) => setDirectorConfig({...directorConfig, lighting_kelvin: parseInt(e.target.value)})}
                       className="w-full h-1 bg-gradient-to-r from-orange-500 via-white to-blue-500 rounded-lg appearance-none cursor-pointer accent-white"
                   />
               </div>

               {/* Acting Intensity */}
               <div className="mb-2">
                   <div className="flex justify-between text-[8px] text-zinc-500 mb-1 uppercase font-bold">
                       <span>Acting</span>
                       <span className="text-pink-400">{directorConfig.acting_intensity}%</span>
                   </div>
                   <input 
                       type="range" min="0" max="100" 
                       value={directorConfig.acting_intensity} 
                       onChange={(e) => setDirectorConfig({...directorConfig, acting_intensity: parseInt(e.target.value)})}
                       className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-pink-600"
                   />
               </div>
           </div>

           <div className="mb-8 flex-1 flex flex-col">
               <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-4">Segments Timeline</h3>
               <div className="flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar flex-1 h-[200px]">
                   {segments.map((seg, i) => (
                       <button 
                         key={seg.id} 
                         onClick={() => setSelectedSegmentId(seg.id)}
                         className={`p-3 rounded-lg text-left text-[10px] truncate transition-all font-medium border ${selectedSegmentId === seg.id ? 'bg-white text-black border-white shadow-lg' : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-white'}`}
                        >
                           <span className="font-black mr-2 opacity-50">#{i+1}</span>
                           {seg.text_chunk}
                       </button>
                   ))}
               </div>
           </div>
       </div>

       {/* Main Area */}
       <div className="flex-1 flex flex-col relative overflow-hidden">
           {/* Top Bar: View Toggle */}
           <div className="h-16 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between px-6">
                <div className="flex items-center gap-4">
                     <span className="text-xs font-black uppercase text-white flex items-center gap-2">
                        {activeMode === 'video' ? <Video size={14} className="text-blue-500"/> : activeMode === 'comic' ? <BookOpen size={14} className="text-pink-500"/> : <PenTool size={14} className="text-green-500"/>}
                        Studio: {activeMode.toUpperCase()}
                     </span>
                     {selectedSegmentId && <span className="bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded text-[10px]">Seg: {selectedSegmentId}</span>}
                </div>
                <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
                    <button onClick={() => setViewMode('VISUAL')} className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase ${viewMode === 'VISUAL' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>Visual</button>
                    <button onClick={() => setViewMode('GRAPH')} className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase ${viewMode === 'GRAPH' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>Graph</button>
                </div>
           </div>

           {/* Canvas */}
           <div className="flex-1 relative bg-[#0a0a0a]">
                {viewMode === 'VISUAL' ? renderVisualView() : renderGraphView()}
           </div>
       </div>
    </div>
  );
};

export default ProductionConsole;
