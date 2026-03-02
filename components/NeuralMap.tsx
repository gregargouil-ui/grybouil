
import React, { useRef, useState, useEffect } from 'react';
import { ForensicSegment, ForensicLink, SpiderNode, SpiderState } from '../types';
import { analyzeSpiderWord } from '../services/geminiService';
import { ZoomIn, ZoomOut, Move, LocateFixed, GitGraph, Share2, Layers, CheckCircle2, CloudFog, FileText, Warehouse, Clock, Zap, Flame, Droplets, Scan, Search, Bug, Play, Pause, HelpCircle, BookOpen, Brain, AlertTriangle } from 'lucide-react';

interface Props {
  segments: ForensicSegment[];
  onSelectSegment: (id: string) => void;
  fullScriptText: string;
  spiderState: SpiderState; // Received from App for persistence
  onToggleSpider: () => void;
}

const NODE_WIDTH = 300;
const NODE_HEIGHT = 150;
const GAP_Y = 250;
const SPREAD_X = 600;

const getLinkColor = (type: string) => {
  if (!type) return '#52525b';
  if (type.includes('PHYSICAL')) return '#ef4444'; 
  if (type.includes('ARCHITECT') || type.includes('SPATIAL') || type.includes('LOCATION')) return '#0ea5e9'; 
  if (type.includes('PSYCH') || type.includes('RELATION')) return '#e879f9'; 
  if (type.includes('TRUTH')) return '#facc15'; 
  return '#f97316';
};

const NeuralMap: React.FC<Props> = ({ segments, onSelectSegment, fullScriptText, spiderState, onToggleSpider }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [position, setPosition] = useState({ x: 0, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // MAP CONTROLS
  const [activeLayer, setActiveLayer] = useState<'ALL' | 'PHYSICAL' | 'PSYCH' | 'ARCHITECT' | 'LOCAL_BRAIN'>('ALL');
  const [timelineValue, setTimelineValue] = useState(100); 
  const [mapMode, setMapMode] = useState<'STANDARD' | 'XRAY' | 'INVESTIGATOR'>('STANDARD');
  const [investigatorTarget, setInvestigatorTarget] = useState<string | null>(null);

  // MAP GENERATION (Combined Standard + Spider + Local Brain)
  const { nodes: mappedNodes, edges: mappedEdges } = React.useMemo(() => {
    const nodes: any[] = [];
    const edges: any[] = [];
    const rootId = "ROOT_SCRIPT_SOURCE";
    const rootX = 0; const rootY = -400;
    
    // ROOT NODE (The Text) - ALWAYS RENDER IF TEXT EXISTS
    if (fullScriptText) {
        nodes.push({ id: rootId, type: 'ROOT_NODE', x: rootX, y: rootY, label: "SCRIPT SOURCE ORIGINAL", fullText: fullScriptText });
    }

    // SPIDER NODES (Dynamic Layer from Props)
    spiderState.nodes.forEach(sn => {
        nodes.push({ id: sn.id, type: sn.type, x: sn.x, y: sn.y, label: sn.label, subLabel: sn.detail });
        // Link to nearest logic (simplified)
        edges.push({ id: `edge_${sn.id}`, sourceX: sn.x - 50, sourceY: sn.y, targetX: sn.x, targetY: sn.y, label: 'CRAWL', color: '#dc2626' });
        
        // Dynamic Linking to Entities if matches
        if (sn.type === 'GRAMMAR_DEF' && sn.detail) {
            // We can't access mappedNodes here as it's being created. 
            // We need to check against nodes already pushed or do a second pass.
            // For simplicity, we skip this dynamic linking or do it in a second pass if needed.
            // But the original code used mappedNodes state which might be stale or from previous render.
            // Let's iterate over segments to find matches instead.
             const safeSegments = Array.isArray(segments) ? segments : [];
             safeSegments.forEach(seg => {
                 (seg.sedimentary_links || []).forEach(link => {
                     if (link.target.toLowerCase().includes(sn.detail?.toLowerCase() || '')) {
                         // Find the target node ID if possible, or just link to segment
                         // This is complex to replicate exactly without the state.
                         // Let's skip this specific spider link for now or simplify it.
                     }
                 });
             });
        }
    });

    const safeSegments = Array.isArray(segments) ? segments : [];
    const visibleSegmentCount = Math.floor((timelineValue / 100) * safeSegments.length);
    const visibleSegments = safeSegments.slice(0, Math.max(1, visibleSegmentCount));

    visibleSegments.forEach((seg, index) => {
      if (!seg) return;
      
      const centerX = 0;
      const centerY = index * GAP_Y;
      const segId = seg.id || `temp_${index}`;

      nodes.push({ id: segId, type: 'SCRIPT_CHUNK', x: centerX, y: centerY, data: seg });

      if (index === 0 && fullScriptText) {
          edges.push({ id: `root_link_${segId}`, sourceX: rootX + 250, sourceY: rootY + 200, targetX: centerX + (NODE_WIDTH / 2), targetY: centerY, label: 'SEGMENTATION', color: '#ea580c' });
      } else if (index > 0) {
           const prevY = (index - 1) * GAP_Y;
           edges.push({ id: `spine_${index}`, sourceX: centerX + (NODE_WIDTH / 2), sourceY: prevY + NODE_HEIGHT, targetX: centerX + (NODE_WIDTH / 2), targetY: centerY, label: 'NEXT', color: '#3f3f46' });
      }

      // --- GEMINI ANALYSIS LINKS ---
      (seg.sedimentary_links || []).forEach((link, lIdx) => {
        if (!link || !link.target) return;
        if (activeLayer === 'PHYSICAL' && !link.type.includes('PHYSICAL') && !link.type.includes('SPATIAL')) return;
        if (activeLayer === 'PSYCH' && !link.type.includes('PSYCH') && !link.type.includes('RELATION')) return;
        if (activeLayer === 'ARCHITECT' && !link.type.includes('ARCHITECT')) return;
        if (activeLayer === 'LOCAL_BRAIN') return; // Hide standard links in Local Brain mode

        const side = lIdx % 2 === 0 ? -1 : 1;
        const spreadMultiplier = 1 + (lIdx * 0.2); 
        const targetX = centerX + (SPREAD_X * side * spreadMultiplier) + (Math.random() * 100 - 50);
        const targetY = centerY + (Math.random() * 200 - 100);
        const targetId = `${segId}_${link.target.replace(/[^a-zA-Z0-9]/g, '')}_${lIdx}`;

        let nodeType = 'ENTITY_NODE';
        if (link.type.includes('SPATIAL')) nodeType = 'LOCATION_SUB_NODE';
        if (link.type.includes('PHYSICAL')) nodeType = 'PHYSICAL_NODE';
        if (link.type.includes('PSYCH')) nodeType = 'PSYCH_NODE';

        nodes.push({
          id: targetId,
          type: nodeType,
          x: targetX,
          y: targetY,
          label: link.target,
          subLabel: link.phrase_source,
          verdict: link.verdict,
          linkType: link.type
        });

        edges.push({
          id: `edge_${targetId}`,
          sourceX: centerX + (NODE_WIDTH / 2),
          sourceY: centerY + (NODE_HEIGHT / 2),
          targetX: targetX + (side === 1 ? (nodeType === 'LOCATION_SUB_NODE' ? 100 : 200) : 0),
          targetY: targetY + 25,
          label: link.type,
          color: getLinkColor(link.type)
        });
      });
      
      // --- LOCAL BRAIN (NGP-OS) INTEGRATION ---
      if (seg.localAnalysis && (activeLayer === 'ALL' || activeLayer === 'LOCAL_BRAIN')) {
          const localNodes = seg.localAnalysis.nodes || [];
          const localLinks = seg.localAnalysis.links || [];

          // 1. Render Local Nodes (Micro-Analysis Grid)
          localNodes.forEach((ln: any, lnIdx: number) => {
              // Grid Layout relative to segment center
              const cols = 5;
              const row = Math.floor(lnIdx / cols);
              const col = lnIdx % cols;
              
              const offsetX = 600 + (col * 120); // Start 600px right of center
              const offsetY = centerY + (row * 80) - 100;
              
              const localNodeId = `${segId}_local_${ln.id}`;
              
              // Determine Visual Type
              let visualType = 'LOCAL_STANDARD';
              if (ln.type === 'VIGILANCE') visualType = 'LOCAL_VIGILANCE';
              if (ln.type === 'PONCTUATION') visualType = 'LOCAL_PUNCTUATION';
              if (ln.type === 'NEGATION') visualType = 'LOCAL_NEGATION';

              nodes.push({
                  id: localNodeId,
                  type: visualType,
                  x: offsetX,
                  y: offsetY,
                  label: ln.label,
                  subLabel: ln.data?.type_presume || ln.type,
                  detail: ln.definition,
                  questions: ln.data?.questions // Pass micro-analysis questions
              });

              // Link to Segment Center (only for key words to avoid clutter)
              if (visualType === 'LOCAL_VIGILANCE' || visualType === 'LOCAL_NEGATION') {
                  edges.push({
                      id: `link_seg_local_${localNodeId}`,
                      sourceX: centerX + NODE_WIDTH,
                      sourceY: centerY + (NODE_HEIGHT / 2),
                      targetX: offsetX,
                      targetY: offsetY + 20,
                      label: 'ALERT',
                      color: visualType === 'LOCAL_VIGILANCE' ? '#f97316' : '#ef4444'
                  });
              }
          });

          // 2. Render Local Links (100% Connectivity Matrix)
          // Only render strong links to avoid hairball
          localLinks.forEach((ll: any, llIdx: number) => {
              if (ll.strength < 50 && ll.type !== 'GRAVITE_VIGILANCE') return; // Filter weak links

              const sourceId = `${segId}_local_${ll.source}`;
              const targetId = `${segId}_local_${ll.target}`;
              
              // Find positions
              const sourceNode = nodes.find(n => n.id === sourceId);
              const targetNode = nodes.find(n => n.id === targetId);

              if (sourceNode && targetNode) {
                  edges.push({
                      id: `local_gravity_${segId}_${llIdx}`,
                      sourceX: sourceNode.x + 50,
                      sourceY: sourceNode.y + 20,
                      targetX: targetNode.x + 50,
                      targetY: targetNode.y + 20,
                      label: ll.type === 'GRAVITE_VIGILANCE' ? 'VIGILANCE' : `${ll.strength}%`,
                      color: ll.type === 'GRAVITE_VIGILANCE' ? '#f97316' : '#818cf8'
                  });
              }
          });
      }

      (seg.ephemeral_events || []).forEach((evt, eIdx) => {
          if (!evt) return;
          const evtId = `${segId}_evt_${eIdx}`;
          const evtX = centerX + (eIdx * 220) - 100;
          const evtY = centerY + NODE_HEIGHT + 50;
          nodes.push({ id: evtId, type: 'EPHEMERAL_NODE', x: evtX, y: evtY, label: evt.value, typeLabel: evt.type });
          edges.push({ id: `edge_${evtId}`, sourceX: centerX + (NODE_WIDTH / 2), sourceY: centerY + NODE_HEIGHT, targetX: evtX + 100, targetY: evtY, label: 'TRIGGER', color: '#ca8a04' });
      });
    });

    return { nodes, edges };
  }, [segments, fullScriptText, activeLayer, timelineValue, spiderState.nodes]);

  const handleWheel = (e: React.WheelEvent) => {
    const newScale = Math.max(0.05, Math.min(4, scale - e.deltaY * 0.001));
    setScale(newScale);
  };
  const handleMouseDown = (e: React.MouseEvent) => { setIsDragging(true); setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y }); };
  const handleMouseMove = (e: React.MouseEvent) => { if (isDragging) setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); };
  const handleMouseUp = () => { setIsDragging(false); };

  const getNodeOpacity = (node: any) => {
      if (mapMode === 'INVESTIGATOR' && investigatorTarget) {
          if (node.id === investigatorTarget) return 1;
          const isConnected = mappedEdges.some(e => (e.sourceX === node.x || e.targetX === node.x));
          return node.id === investigatorTarget ? 1 : 0.2;
      }
      return 1;
  };

  return (
    <div className="w-full h-full bg-[#050505] relative overflow-hidden font-mono cursor-grab active:cursor-grabbing">
      
      {/* V1400: MAP CONTROLS HEADER */}
      <div className="absolute top-0 left-0 right-0 p-4 bg-zinc-950/80 backdrop-blur border-b border-zinc-900 z-50 flex justify-between items-center">
         <div className="flex gap-2">
             <button onClick={() => setActiveLayer('ALL')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-2 border ${activeLayer === 'ALL' ? 'bg-zinc-800 text-white border-zinc-600' : 'bg-black text-zinc-500 border-zinc-800'}`}>
                 <Layers size={12}/> All Layers
             </button>
             <button onClick={() => setActiveLayer('PHYSICAL')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-2 border ${activeLayer === 'PHYSICAL' ? 'bg-red-900/30 text-red-400 border-red-600/50' : 'bg-black text-zinc-500 border-zinc-800'}`}>
                 <Flame size={12}/> Physique Narrative
             </button>
             <button onClick={() => setActiveLayer('PSYCH')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-2 border ${activeLayer === 'PSYCH' ? 'bg-pink-900/30 text-pink-400 border-pink-600/50' : 'bg-black text-zinc-500 border-zinc-800'}`}>
                 <Zap size={12}/> Master DNA
             </button>
             <button onClick={() => setActiveLayer('ARCHITECT')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-2 border ${activeLayer === 'ARCHITECT' ? 'bg-blue-900/30 text-blue-400 border-blue-600/50' : 'bg-black text-zinc-500 border-zinc-800'}`}>
                 <Warehouse size={12}/> Architecte
             </button>
             <button onClick={() => setActiveLayer('LOCAL_BRAIN')} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center gap-2 border ${activeLayer === 'LOCAL_BRAIN' ? 'bg-indigo-900/30 text-indigo-400 border-indigo-600/50' : 'bg-black text-zinc-500 border-zinc-800'}`}>
                 <Brain size={12}/> NGP-OS (Local)
             </button>
         </div>
         
         <div className="flex gap-2 items-center">
             {/* SPIDER LAUNCHER */}
             <button 
                onClick={onToggleSpider} 
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase border transition-all ${spiderState.isActive ? 'bg-red-600 text-white border-red-500 animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.5)]' : 'bg-black text-red-600 border-red-900'}`}
             >
                {spiderState.isActive ? <Pause size={12}/> : <Bug size={12}/>}
                {spiderState.isActive ? `Scanning (${spiderState.cursorIndex}...)` : 'Lancer L\'Araignée'}
             </button>
             <div className="w-[1px] h-6 bg-zinc-800 mx-2"/>
             
             <button onClick={() => setMapMode('STANDARD')} className={`p-2 rounded-lg border ${mapMode === 'STANDARD' ? 'bg-zinc-800 text-white' : 'text-zinc-500 border-zinc-800'}`} title="Vue Standard"><Move size={16}/></button>
             <button onClick={() => setMapMode('XRAY')} className={`p-2 rounded-lg border ${mapMode === 'XRAY' ? 'bg-green-900/30 text-green-400 border-green-600' : 'text-zinc-500 border-zinc-800'}`} title="Vue Rayon X (Détails)"><Scan size={16}/></button>
             <button onClick={() => setMapMode('INVESTIGATOR')} className={`p-2 rounded-lg border ${mapMode === 'INVESTIGATOR' ? 'bg-orange-900/30 text-orange-400 border-orange-600' : 'text-zinc-500 border-zinc-800'}`} title="Mode Enquêteur"><Search size={16}/></button>
         </div>
      </div>

      <div className="absolute top-20 right-6 flex flex-col gap-2 z-50">
        <button onClick={() => setScale(s => Math.min(3, s + 0.2))} className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white"><ZoomIn size={20}/></button>
        <button onClick={() => setScale(s => Math.max(0.1, s - 0.2))} className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white"><ZoomOut size={20}/></button>
        <button onClick={() => setPosition({x:0, y:200})} className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white"><LocateFixed size={20}/></button>
      </div>
      
      {/* MAP CANVAS */}
      <div 
        ref={containerRef} className="w-full h-full pt-16" onWheel={handleWheel} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
        <div style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`, transformOrigin: 'center center', transition: isDragging ? 'none' : 'transform 0.1s ease-out' }} className="w-full h-full flex items-center justify-center">
           <svg className="overflow-visible absolute top-0 left-0 pointer-events-none">
              <defs><marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#52525b" /></marker></defs>
              {mappedEdges.map(edge => (
                <g key={edge.id} opacity={mapMode === 'INVESTIGATOR' ? 0.2 : 0.6}>
                   <path d={`M ${edge.sourceX} ${edge.sourceY} C ${edge.sourceX + (edge.targetX - edge.sourceX)/2} ${edge.sourceY}, ${edge.sourceX + (edge.targetX - edge.sourceX)/2} ${edge.targetY}, ${edge.targetX} ${edge.targetY}`} fill="none" stroke={edge.color} strokeWidth={edge.label === 'SEGMENTATION' ? "4" : "1.5"} strokeDasharray={edge.label === 'NEXT' ? "5,5" : "0"} />
                   {edge.label !== 'CRAWL' && (
                       <>
                        <rect x={(edge.sourceX + edge.targetX)/2 - 40} y={(edge.sourceY + edge.targetY)/2 - 10} width="80" height="20" rx="4" fill="#000" stroke={edge.color} strokeWidth="1"/>
                        <text x={(edge.sourceX + edge.targetX)/2} y={(edge.sourceY + edge.targetY)/2 + 4} fill={edge.color} fontSize="8" fontWeight="bold" textAnchor="middle">{edge.label}</text>
                       </>
                   )}
                </g>
              ))}
           </svg>
           {mappedNodes.map(node => (
             <div 
               key={node.id}
               style={{ 
                   position: 'absolute', left: node.x, top: node.y, width: node.type === 'SCRIPT_CHUNK' ? NODE_WIDTH : 200,
                   opacity: getNodeOpacity(node)
               }}
               className={`
                 ${node.type === 'ROOT_NODE' ? 'bg-zinc-950 border-orange-600/50' : ''}
                 ${node.type === 'SCRIPT_CHUNK' ? 'bg-zinc-950 border-zinc-800' : ''}
                 ${node.type === 'ENTITY_NODE' ? 'bg-zinc-900 border-zinc-700' : ''}
                 ${node.type === 'QUESTION_BUBBLE' ? 'bg-yellow-950/80 border-yellow-500 rounded-full shadow-[0_0_30px_rgba(234,179,8,0.5)]' : ''}
                 ${node.type === 'GRAMMAR_DEF' ? 'bg-green-950/80 border-green-500 rounded-lg shadow-[0_0_30px_rgba(34,197,94,0.5)]' : ''}
                 ${node.type === 'LOCATION_SUB_NODE' ? 'bg-blue-950/40 border-blue-500/50 shadow-[0_0_20px_rgba(14,165,233,0.15)]' : ''}
                 ${node.type === 'PHYSICAL_NODE' ? 'bg-red-950/40 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.15)]' : ''}
                 ${node.type === 'PSYCH_NODE' ? 'bg-purple-950/40 border-purple-500/50 shadow-[0_0_20px_rgba(232,121,249,0.15)]' : ''}
                 ${node.type === 'LOCAL_BRAIN_NODE' || node.type === 'LOCAL_STANDARD' ? 'bg-indigo-950/80 border-indigo-500 shadow-[0_0_25px_rgba(99,102,241,0.4)]' : ''}
                 ${node.type === 'LOCAL_VIGILANCE' ? 'bg-orange-950/90 border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.6)] animate-pulse' : ''}
                 ${node.type === 'LOCAL_NEGATION' ? 'bg-red-950/90 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)]' : ''}
                 ${node.type === 'LOCAL_PUNCTUATION' ? 'bg-zinc-800 border-zinc-600 w-12 h-12 rounded-full flex items-center justify-center' : ''}
                 border p-4 shadow-2xl flex flex-col gap-2 hover:scale-110 transition-transform duration-200 z-10
                 ${node.type.includes('QUESTION') ? 'w-16 h-16 items-center justify-center' : 'rounded-xl'}
               `}
               onClick={(e) => { 
                   e.stopPropagation(); 
                   if(node.type === 'SCRIPT_CHUNK') onSelectSegment(node.id);
                   if(mapMode === 'INVESTIGATOR') setInvestigatorTarget(node.id);
               }}
             >
                {node.type === 'ROOT_NODE' && (
                    <>
                        <div className="text-orange-500 font-black">SCRIPT SOURCE</div>
                        {spiderState.isActive && (
                            <div className="absolute top-full mt-2 left-0 w-full h-1 bg-zinc-800 overflow-hidden">
                                <div className="h-full bg-red-600 transition-all" style={{width: `${(spiderState.cursorIndex / Math.max(1, fullScriptText.length)) * 100}%`}}/>
                            </div>
                        )}
                    </>
                )}
                
                {node.type === 'SCRIPT_CHUNK' && <p className="text-[10px] text-zinc-300 italic line-clamp-6">"{node.data.text_chunk}"</p>}
                
                {node.type === 'QUESTION_BUBBLE' && (
                    <HelpCircle size={32} className="text-yellow-500 animate-pulse"/>
                )}

                {node.type === 'GRAMMAR_DEF' && (
                    <>
                        <div className="text-[9px] font-black uppercase text-green-500 flex items-center gap-1"><BookOpen size={10}/> Definition</div>
                        <p className="text-[10px] text-white">{node.label}</p>
                    </>
                )}

                {/* LOCAL BRAIN VARIATIONS */}
                {(node.type === 'LOCAL_BRAIN_NODE' || node.type === 'LOCAL_STANDARD') && (
                    <>
                        <div className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1"><Brain size={10}/> NGP-OS</div>
                        <p className="text-xs font-bold text-white">{node.label}</p>
                        <p className="text-[8px] text-indigo-300 italic">{node.subLabel}</p>
                        {node.detail && <p className="text-[8px] text-zinc-400 mt-1 border-t border-indigo-900/50 pt-1">{node.detail}</p>}
                    </>
                )}

                {node.type === 'LOCAL_VIGILANCE' && (
                    <>
                        <div className="text-[9px] font-black uppercase text-orange-400 flex items-center gap-1"><AlertTriangle size={10}/> VIGILANCE</div>
                        <p className="text-sm font-black text-white">{node.label}</p>
                        <p className="text-[8px] text-orange-300 font-bold">{node.detail}</p>
                    </>
                )}

                {node.type === 'LOCAL_NEGATION' && (
                    <>
                         <div className="text-[9px] font-black uppercase text-red-400 flex items-center gap-1">NEGATION</div>
                         <p className="text-xs font-bold text-white strike-through decoration-red-500">{node.label}</p>
                    </>
                )}

                {node.type === 'LOCAL_PUNCTUATION' && (
                    <p className="text-xl font-black text-zinc-400">{node.label}</p>
                )}

                {/* Standard Labels for other nodes */}
                {!['ROOT_NODE', 'SCRIPT_CHUNK', 'QUESTION_BUBBLE', 'GRAMMAR_DEF', 'LOCAL_BRAIN_NODE', 'LOCAL_STANDARD', 'LOCAL_VIGILANCE', 'LOCAL_NEGATION', 'LOCAL_PUNCTUATION'].includes(node.type) && (
                   <>
                      <div className="flex justify-between items-start">
                         <span className={`text-[9px] font-black uppercase truncate pr-2 ${node.type.includes('LOCATION') ? 'text-blue-400' : 'text-zinc-400'}`}>{node.label}</span>
                         {node.type.includes('LOCATION') && <Warehouse size={12} className="text-blue-500"/>}
                         {node.type.includes('PHYSICAL') && <Flame size={12} className="text-red-500"/>}
                         {node.type.includes('PSYCH') && <Zap size={12} className="text-purple-500"/>}
                      </div>
                      <p className="text-[8px] text-zinc-500 italic bg-black/50 p-1 rounded">
                          {node.subLabel || `Link: ${node.linkType}`}
                      </p>
                   </>
                )}

                {/* SubLabel for Question Bubble (The Question itself) */}
                {node.type === 'QUESTION_BUBBLE' && node.subLabel && (
                    <div className="absolute top-full left-0 mt-2 bg-black border border-yellow-500 p-2 rounded w-[200px] z-20">
                        <p className="text-[10px] text-yellow-500 italic">"{node.subLabel}"</p>
                    </div>
                )}
             </div>
           ))}
        </div>
      </div>

      {/* V1400: TIMELINE SCRUBBER */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent z-40">
           <div className="max-w-4xl mx-auto">
               <div className="flex justify-between text-[10px] font-black uppercase text-zinc-500 mb-2">
                   <span>Début Épisode</span>
                   <span>Scrubbing Temporel ({timelineValue}%)</span>
                   <span>Fin Épisode</span>
               </div>
               <input 
                 type="range" 
                 min="0" max="100" 
                 value={timelineValue} 
                 onChange={(e) => setTimelineValue(parseInt(e.target.value))}
                 className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-orange-600 hover:accent-orange-500 transition-all"
               />
           </div>
      </div>
    </div>
  );
};

export default NeuralMap;
