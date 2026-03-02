
import React, { useState } from 'react';
import { ForensicSegment, ForensicLink } from '../types';
import { Search, ShieldCheck, ShieldAlert, GitBranch, ArrowRight, Brain, Link2, AlertTriangle, CheckCircle2, CloudFog, Flame, Droplets, Clock, AlertOctagon, Trash2, Mic2, Eye, Heart, Anchor, Scale, Split, Box, Ghost, Network, Loader2, Sparkles, Check, FileText, Repeat, Timer, BookOpen, Fingerprint, Lock, Hourglass, Target, Copy, Tag, Triangle } from 'lucide-react';

interface Props {
  segments: ForensicSegment[];
  onSegment: (text: string) => void;
  onWeave: () => void;
  onVerify: () => void;
  isLoading: boolean;
  isAutoWeaving: boolean;
  isAutoVerifying: boolean;
  hasSegments: boolean;
}

const ForensicScanner: React.FC<Props> = ({ segments = [], onSegment, onWeave, onVerify, isLoading, isAutoWeaving, isAutoVerifying, hasSegments }) => {
  const [inputText, setInputText] = useState('');
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'ALL' | 'LINGUISTIC' | 'CONTEXT' | 'EMOTION' | 'CONSISTENCY' | 'INNOVATIONS' | 'LOCAL'>('ALL');

  // Sécurisation de activeSegment
  const validSegments = Array.isArray(segments) ? segments : [];
  const activeSegment = validSegments.find(s => s.id === activeSegmentId) || validSegments[0];

  const handleSegment = () => {
    if (inputText.trim()) onSegment(inputText);
  };

  const handleClear = () => {
    setInputText('');
  };

  const getVerdictIcon = (context: string) => {
    // INNOVATIONS V4000
    if (context.includes('SYMMETRIC')) return <Repeat size={16} className="text-indigo-400" />;
    if (context.includes('TEMPORAL_RELATIVE')) return <Timer size={16} className="text-orange-400" />;
    if (context.includes('LEXICON')) return <BookOpen size={16} className="text-emerald-400" />;
    if (context.includes('IDENTITY')) return <Fingerprint size={16} className="text-pink-400" />;
    if (context.includes('IMMUTABLE')) return <Lock size={16} className="text-zinc-400" />;
    if (context.includes('EPHEMERAL')) return <Hourglass size={16} className="text-yellow-400" />;
    if (context.includes('CHEKHOV')) return <Target size={16} className="text-red-400" />;
    if (context.includes('INSPIRATION')) return <Copy size={16} className="text-cyan-400" />;
    if (context.includes('FORENSIC')) return <Tag size={16} className="text-purple-400" />;
    if (context.includes('TRIANGULATION')) return <Triangle size={16} className="text-blue-400" />;

    switch (context) {
      case 'REALITY': return <CheckCircle2 size={16} className="text-green-500" />;
      case 'DREAM': return <CloudFog size={16} className="text-purple-500" />;
      case 'LIE': return <ShieldAlert size={16} className="text-red-500" />;
      case 'METAPHOR': return <Brain size={16} className="text-yellow-500" />;
      case 'FLASHBACK': return <Clock size={16} className="text-blue-500" />;
      case 'MODAL_POSSIBILITY': return <GitBranch size={16} className="text-zinc-500" />;
      default: return <Search size={16} className="text-zinc-500" />;
    }
  };

  const filterLinks = (links: ForensicLink[]) => {
      if (!links) return [];
      if (activeAnalysisTab === 'ALL') return links;
      if (activeAnalysisTab === 'LOCAL') return []; // Local analysis is handled separately
      return links.filter(l => {
          if (activeAnalysisTab === 'LINGUISTIC' && l.type.startsWith('LINGUISTIC')) return true;
          if (activeAnalysisTab === 'CONTEXT' && (l.type.startsWith('CONTEXT') || l.type.startsWith('TRUTH'))) return true;
          if (activeAnalysisTab === 'EMOTION' && (l.type.startsWith('EMOTION') || l.type.startsWith('RELATION'))) return true;
          if (activeAnalysisTab === 'CONSISTENCY' && (l.type.startsWith('CONSISTENCY') || l.type.startsWith('PHYSICAL'))) return true;
          if (activeAnalysisTab === 'INNOVATIONS' && (
              l.type.includes('SYMMETRIC') || l.type.includes('TEMPORAL') || l.type.includes('LEXICON') || 
              l.type.includes('IDENTITY') || l.type.includes('CHEKHOV') || l.type.includes('INSPIRATION') || 
              l.type.includes('FORENSIC') || l.type.includes('TRIANGULATION')
          )) return true;
          return false;
      });
  };

  const getStatusIcon = (status?: string) => {
      if (status === 'WEAVING' || status === 'VERIFYING') return <Loader2 size={12} className="text-orange-500 animate-spin"/>;
      if (status === 'WOVEN') return <Check size={12} className="text-green-500"/>;
      if (status === 'VERIFIED') return <ShieldCheck size={12} className="text-blue-500"/>;
      return <div className="w-2 h-2 rounded-full bg-zinc-700"/>; // PENDING
  };

  const allWoven = validSegments.length > 0 && validSegments.every(s => s.processingStatus === 'WOVEN' || s.processingStatus === 'VERIFIED' || s.processingStatus === 'VERIFYING');

  return (
    <div className="flex h-full bg-black text-zinc-200 font-mono">
      {/* Colonne 1 : Input & Segments */}
      <div className="w-1/3 border-r border-zinc-900 flex flex-col">
        <div className="p-6 border-b border-zinc-900 bg-zinc-950">
          <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-black uppercase text-zinc-500 tracking-[0.2em] flex items-center gap-2">
                <Search size={14}/> Source Text Input
              </h3>
              {inputText && (
                  <button onClick={handleClear} className="text-zinc-600 hover:text-red-500 transition-colors">
                      <Trash2 size={12}/>
                  </button>
              )}
          </div>
          <textarea 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full h-40 bg-black border border-zinc-800 rounded-xl p-4 text-xs text-zinc-300 focus:border-orange-600 outline-none resize-none mb-4"
            placeholder="Collez le script brut ici. Le Deep Decoder V1500 va le structurer..."
          />
          
          <div className="flex flex-col gap-2">
            {/* ETAPE 1: SAUVEGARDE & SEGMENTATION */}
            <button 
              onClick={handleSegment} 
              disabled={isLoading || !inputText.trim()}
              className="w-full bg-zinc-800 py-3 rounded-xl text-zinc-200 font-black uppercase text-xs hover:bg-zinc-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed border border-zinc-700"
            >
              <Split size={14} className={isLoading && !isAutoWeaving && !isAutoVerifying ? "animate-spin" : ""}/>
              {isLoading && !isAutoWeaving && !isAutoVerifying ? "Traitement..." : "1. Sauvegarder & Segmenter"}
            </button>
            
            {/* ETAPE 2: TISSAGE DE LIENS AUTO 1A1 */}
            <button 
              onClick={onWeave} 
              disabled={isLoading || !hasSegments}
              className={`
                w-full py-3 rounded-xl font-black uppercase text-xs flex items-center justify-center gap-2 transition-all shadow-lg
                ${hasSegments && !isAutoWeaving
                  ? 'bg-orange-600 text-black hover:bg-orange-500 shadow-orange-900/20' 
                  : isAutoWeaving ? 'bg-orange-900/50 text-orange-200 border border-orange-600/50 cursor-wait' : 'bg-zinc-900 text-zinc-700 cursor-not-allowed border border-zinc-800'}
              `}
            >
              <Network size={14} className={isAutoWeaving ? "animate-spin" : ""}/>
              {isAutoWeaving ? "Tissage Séquentiel en cours..." : "2. Tisser les Liens (1a1)"}
            </button>

             {/* ETAPE 3: VERIFICATION AUTO 1A1 */}
             <button 
              onClick={onVerify} 
              disabled={isLoading || !allWoven}
              className={`
                w-full py-3 rounded-xl font-black uppercase text-xs flex items-center justify-center gap-2 transition-all shadow-lg
                ${allWoven && !isAutoVerifying
                  ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-900/20' 
                  : isAutoVerifying ? 'bg-blue-900/50 text-blue-200 border border-blue-600/50 cursor-wait' : 'bg-zinc-900 text-zinc-700 cursor-not-allowed border border-zinc-800 opacity-50'}
              `}
            >
              <ShieldCheck size={14} className={isAutoVerifying ? "animate-spin" : ""}/>
              {isAutoVerifying ? "Audit & Vérification en cours..." : "3. Vérifier Liens (1a1)"}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
           <div className="flex justify-between items-center mb-2 px-2">
               <h4 className="text-[10px] font-black uppercase text-zinc-600">Segments Structurels</h4>
               <span className="text-[10px] bg-zinc-900 text-zinc-400 px-2 rounded-full">{validSegments.length}</span>
           </div>
           
           {validSegments.length === 0 && !isLoading && (
               <div className="text-center py-10 opacity-50 flex flex-col items-center gap-4 px-6 border border-dashed border-zinc-800 rounded-xl mx-4">
                   <AlertOctagon size={24} className="text-zinc-700"/>
                   <div>
                       <p className="text-[10px] font-bold text-zinc-500 mb-1">Aucun segment.</p>
                       <p className="text-[9px] text-zinc-700 italic">Entrez un texte et lancez l'étape 1.</p>
                   </div>
               </div>
           )}

           {validSegments.map((seg, index) => (
             <div 
               key={seg?.id || `fallback-key-${index}`} 
               onClick={() => seg?.id && setActiveSegmentId(seg.id)}
               className={`p-4 rounded-xl border cursor-pointer transition-all relative overflow-hidden ${activeSegmentId === seg?.id ? 'bg-zinc-900 border-orange-600/50' : 'bg-black border-zinc-900 hover:border-zinc-700'}`}
             >
               {activeSegmentId === seg?.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-600"/>}
               
               <div className="flex justify-between items-center mb-2">
                 <div className="flex items-center gap-2">
                     <span className="text-[9px] font-bold text-zinc-500 uppercase">
                         Lignes {seg.structural_meta?.source_line_start || '?'} - {seg.structural_meta?.source_line_end || '?'}
                     </span>
                     {seg.structural_meta?.method && (
                         <span className="text-[8px] bg-zinc-800 text-zinc-400 px-1.5 rounded uppercase border border-zinc-700">{seg.structural_meta.method}</span>
                     )}
                 </div>
                 <div className="flex items-center gap-2">
                     {getStatusIcon(seg.processingStatus)}
                 </div>
               </div>
               
               {/* MAIN LABEL (SUMMARY) */}
               <h4 className="text-sm font-black text-white italic mb-2">{seg.summary || "Segment sans titre"}</h4>

               {/* RAW TEXT PREVIEW */}
               <div className="bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/50">
                   <div className="flex items-center gap-2 mb-1 opacity-50">
                       <FileText size={10}/>
                       <span className="text-[8px] uppercase font-bold">Source Raw</span>
                   </div>
                   <p className="text-[10px] text-zinc-400 line-clamp-3 font-serif leading-relaxed">
                       "{seg?.text_chunk || 'Contenu manquant'}"
                   </p>
               </div>
               
               {/* Indicators Bar */}
               <div className="mt-3 flex items-center gap-4">
                  {seg.floating_fragments && seg.floating_fragments.length > 0 && (
                      <div className="flex items-center gap-1 text-yellow-500/70">
                          <Ghost size={10}/>
                          <span className="text-[8px] font-bold">{seg.floating_fragments.length}</span>
                      </div>
                  )}
                  {seg.sedimentary_links && seg.sedimentary_links.length > 0 ? (
                      <div className="flex items-center gap-1 text-green-500/70">
                          <Network size={10}/>
                          <span className="text-[8px] font-bold">{seg.sedimentary_links.length}</span>
                      </div>
                  ) : (
                       <span className="text-[8px] text-zinc-700 italic">En attente...</span>
                  )}
                  {seg.processingStatus === 'VERIFIED' && (
                      <span className="ml-auto text-[8px] text-blue-500 font-bold uppercase border border-blue-900 px-1 rounded">Vérifié</span>
                  )}
               </div>

               {/* PROGRESS OVERLAY FOR ACTIVE ITEM */}
               {(seg.processingStatus === 'WEAVING' || seg.processingStatus === 'VERIFYING') && (
                   <div className="absolute inset-0 bg-orange-600/5 animate-pulse pointer-events-none"/>
               )}
             </div>
           ))}
        </div>
      </div>

      {/* Colonne 2 : Analyse Deep Decoder (Tabs) */}
      <div className="w-2/3 border-r border-zinc-900 flex flex-col bg-zinc-950/30 relative">
         <div className="p-4 border-b border-zinc-900 flex items-center justify-between gap-4 overflow-x-auto">
             <button onClick={() => setActiveAnalysisTab('ALL')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase whitespace-nowrap ${activeAnalysisTab === 'ALL' ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}>
                 <Brain size={14}/> Tout
             </button>
             <button onClick={() => setActiveAnalysisTab('LINGUISTIC')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase whitespace-nowrap ${activeAnalysisTab === 'LINGUISTIC' ? 'bg-blue-900/30 text-blue-400 border border-blue-600/30' : 'text-zinc-600 hover:text-blue-400'}`}>
                 <Mic2 size={14}/> Linguistique
             </button>
             <button onClick={() => setActiveAnalysisTab('CONTEXT')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase whitespace-nowrap ${activeAnalysisTab === 'CONTEXT' ? 'bg-purple-900/30 text-purple-400 border border-purple-600/30' : 'text-zinc-600 hover:text-purple-400'}`}>
                 <Eye size={14}/> Contexte & Vérité
             </button>
             <button onClick={() => setActiveAnalysisTab('EMOTION')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase whitespace-nowrap ${activeAnalysisTab === 'EMOTION' ? 'bg-pink-900/30 text-pink-400 border border-pink-600/30' : 'text-zinc-600 hover:text-pink-400'}`}>
                 <Heart size={14}/> Émotion
             </button>
             <button onClick={() => setActiveAnalysisTab('CONSISTENCY')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase whitespace-nowrap ${activeAnalysisTab === 'CONSISTENCY' ? 'bg-green-900/30 text-green-400 border border-green-600/30' : 'text-zinc-600 hover:text-green-400'}`}>
                 <Anchor size={14}/> Cohérence
             </button>
             <button onClick={() => setActiveAnalysisTab('LOCAL')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase whitespace-nowrap ${activeAnalysisTab === 'LOCAL' ? 'bg-indigo-900/30 text-indigo-400 border border-indigo-600/30' : 'text-zinc-600 hover:text-indigo-400'}`}>
                 <Brain size={14}/> NGP-OS (Local)
             </button>
         </div>
         
         <div className="flex-1 overflow-y-auto p-6 space-y-4">
            
            {/* LOCAL ANALYSIS DISPLAY */}
            {activeAnalysisTab === 'LOCAL' && activeSegment?.localAnalysis && (
                <div className="space-y-4">
                    <div className="bg-indigo-900/10 border border-indigo-500/30 p-4 rounded-xl">
                        <h3 className="text-xs font-black uppercase text-indigo-400 mb-3 flex items-center gap-2">
                            <Brain size={14}/> Analyse Cerveau Local
                        </h3>
                        
                        {/* TRIGGERS */}
                        <div className="mb-4">
                            <h4 className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Déclencheurs Détectés</h4>
                            <div className="flex flex-wrap gap-2">
                                {activeSegment.localAnalysis.triggers?.map((t: string, i: number) => (
                                    <span key={i} className="px-2 py-1 bg-indigo-900/40 text-indigo-300 rounded text-[10px] border border-indigo-700/50">
                                        {t}
                                    </span>
                                ))}
                                {(!activeSegment.localAnalysis.triggers || activeSegment.localAnalysis.triggers.length === 0) && (
                                    <span className="text-[10px] text-zinc-600 italic">Aucun déclencheur</span>
                                )}
                            </div>
                        </div>

                        {/* RISKS */}
                        <div>
                            <h4 className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Risques & Alertes</h4>
                            <div className="space-y-2">
                                {activeSegment.localAnalysis.risks?.map((r: any, i: number) => (
                                    <div key={i} className="flex items-start gap-2 bg-red-900/10 p-2 rounded border border-red-900/30">
                                        <AlertTriangle size={12} className="text-red-500 mt-0.5"/>
                                        <div>
                                            <div className="text-[10px] font-bold text-red-400 uppercase">{r.type}: "{r.word}"</div>
                                            <div className="text-[10px] text-red-300/70">{r.message}</div>
                                        </div>
                                    </div>
                                ))}
                                {(!activeSegment.localAnalysis.risks || activeSegment.localAnalysis.risks.length === 0) && (
                                    <div className="flex items-center gap-2 text-green-500/70 text-[10px]">
                                        <CheckCircle2 size={12}/> Aucun risque détecté
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* DETECTED ENTITIES FROM LOCAL */}
                    <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
                        <h4 className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Entités (Local)</h4>
                        <div className="flex flex-wrap gap-2">
                            {activeSegment.localAnalysis.detectedEntities?.map((e: string, i: number) => (
                                <span key={i} className="px-2 py-1 bg-zinc-800 text-zinc-300 rounded text-[10px]">
                                    {e}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* RAW TEXT DISPLAY FOR ACTIVE SEGMENT */}
            {activeSegment && (
                <div className="mb-6 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl">
                    <h3 className="text-xs font-black uppercase text-zinc-500 mb-4 flex items-center gap-2"><FileText size={14}/> Texte Source (Raw)</h3>
                    <p className="text-sm text-zinc-200 font-serif leading-loose whitespace-pre-wrap">
                        {activeSegment.text_chunk}
                    </p>
                </div>
            )}

            {/* FLOATING FRAGMENTS SECTION */}
            {activeSegment?.floating_fragments && activeSegment.floating_fragments.length > 0 && (
                <div className="mb-6 bg-yellow-900/10 border border-yellow-700/30 p-4 rounded-xl">
                    <h4 className="text-[10px] font-black uppercase text-yellow-500 mb-3 flex items-center gap-2"><Ghost size={12}/> Fragments Orphelins (Non attribués)</h4>
                    <div className="space-y-2">
                        {activeSegment.floating_fragments.map((frag, i) => (
                            <div key={i} className="bg-black/50 p-3 rounded-lg border border-yellow-900/20 flex gap-3">
                                <div className="text-[9px] text-zinc-400 italic flex-1">"{frag.text}"</div>
                                <div className="text-[8px] text-yellow-600 font-bold uppercase">{frag.reason}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {filterLinks(activeSegment?.sedimentary_links || []).map((link, idx) => {
              if (!link) return null;
              const safeVerdict = link.verdict || { context: 'REALITY', is_fact: true, justification: 'Inferred', trigger_word: 'N/A' };
              const attrs = link.attributes || {};
              
              return (
              <div key={idx} className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-all group relative">
                 {/* Header Line */}
                 <div className="flex justify-between items-start mb-4 pb-4 border-b border-zinc-800/50">
                    <div className="flex items-center gap-3 flex-wrap">
                       <span className="text-sm font-black text-white">{link.source || 'Unknown'}</span>
                       <ArrowRight size={14} className="text-zinc-600"/>
                       <span className="text-sm font-black text-white">{link.target || 'Unknown'}</span>
                    </div>
                    <span className="text-[9px] bg-black px-2 py-1 rounded text-zinc-400 font-bold border border-zinc-900">{link.type}</span>
                 </div>

                 {/* Content Grid */}
                 <div className="grid grid-cols-2 gap-6">
                    {/* Source Evidence */}
                    <div className="space-y-2">
                       <span className="text-[9px] font-black uppercase text-zinc-600 flex items-center gap-2"><Search size={10}/> Preuve Textuelle</span>
                       <p className="text-xs text-zinc-300 italic bg-black/50 p-3 rounded-lg border border-zinc-900 leading-relaxed">
                         "{link.phrase_source || 'N/A'}"
                       </p>
                    </div>

                    {/* Verdict & Attributes */}
                    <div className="space-y-2">
                       <span className="text-[9px] font-black uppercase text-zinc-600 flex items-center gap-2"><Scale size={10}/> Verdict & Métadonnées</span>
                       <div className={`text-xs p-3 rounded-lg border flex flex-col gap-2 ${
                         safeVerdict.context === 'REALITY' ? 'bg-green-900/10 text-green-400 border-green-900/30' :
                         safeVerdict.context === 'LIE' ? 'bg-red-900/10 text-red-400 border-red-900/30' :
                         'bg-zinc-900/50 text-zinc-400 border-zinc-800'
                       }`}>
                          <div className="flex items-center gap-2 font-bold">
                             {getVerdictIcon(safeVerdict.context)}
                             <span>{safeVerdict.context}</span>
                             {safeVerdict.is_fact ? <span className="text-[9px] border border-current px-1 rounded">FACT</span> : <span className="text-[9px] border border-current px-1 rounded opacity-50">SUBJ</span>}
                          </div>
                          
                          <span className="text-[10px] italic opacity-80">{safeVerdict.justification}</span>

                          {/* Extra Attributes Badge Area */}
                          <div className="flex flex-wrap gap-2 mt-1">
                              {attrs.intensity !== undefined && (
                                  <span className="text-[9px] bg-black/30 px-2 py-0.5 rounded">Intensity: {attrs.intensity}/10</span>
                              )}
                              {attrs.proxemics_distance && (
                                  <span className="text-[9px] bg-black/30 px-2 py-0.5 rounded">Dist: {attrs.proxemics_distance}</span>
                              )}
                              {attrs.speech_act_type && (
                                  <span className="text-[9px] bg-black/30 px-2 py-0.5 rounded">Act: {attrs.speech_act_type}</span>
                              )}
                              {attrs.dominance_score !== undefined && (
                                  <span className="text-[9px] bg-black/30 px-2 py-0.5 rounded">Dom: {attrs.dominance_score}</span>
                              )}
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            )})}
            {filterLinks(activeSegment?.sedimentary_links || []).length === 0 && (
              <div className="text-center py-20 opacity-30">
                  <p className="text-sm font-black uppercase text-zinc-500">Aucune donnée pour ce filtre.</p>
                  <p className="text-xs text-zinc-600 mt-2">Cliquez sur "Tisser les Liens" pour générer les données.</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default ForensicScanner;
