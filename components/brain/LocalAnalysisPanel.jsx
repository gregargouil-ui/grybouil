
// components/brain/LocalAnalysisPanel.jsx
import React, { useState, useEffect } from 'react';
import { LocalAnalysisEngine } from './LocalAnalysisEngine';
import { Brain, Activity, AlertTriangle, CheckCircle, Search, Database, Network, Globe, Zap, Clock, User } from 'lucide-react';
import ReactFlow, { Background, Controls, MiniMap, useNodesState, useEdgesState, MarkerType } from 'reactflow';
import 'reactflow/dist/style.css';
import { segmentScriptStructure, enrichSegmentWithLinks, analyzeSpiderWord } from '../../services/geminiService';

const engine = new LocalAnalysisEngine();

export default function LocalAnalysisPanel({ interfaceMode = 'TECHNICAL' }) {
  const [inputText, setInputText] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mode, setMode] = useState('LOCAL'); // 'LOCAL' | 'GLOBAL'
  
  // React Flow state
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Debounce analysis (Local only)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputText.length > 10 && mode === 'LOCAL') {
        runLocalAnalysis();
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [inputText, mode]);

  const runLocalAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await engine.processText(inputText);
      setAnalysisResult(result);
      updateGraph(result.nodes, result.links, []);
    } catch (e) {
      console.error("Local Analysis failed", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runGlobalAnalysis = async () => {
    if (!inputText) return;
    setIsAnalyzing(true);
    setMode('GLOBAL');
    
    try {
      // 1. NGP-OS (Local) - NOW ASYNC
      const localResult = await engine.processText(inputText);
      setAnalysisResult(localResult); // Update UI immediately with local data

      // 2. TISSAGE (Weaving)
      // Segment text first
      const segments = await segmentScriptStructure(inputText);
      // Weave links for each segment (Parallel)
      const wovenSegments = await Promise.all(segments.map(seg => enrichSegmentWithLinks(seg, { entities: [] }, 'LORE_SOURCE')));
      
      // Extract links from woven segments
      const wovenLinks = [];
      const wovenNodes = [];
      
      wovenSegments.forEach(seg => {
          seg.sedimentary_links.forEach(link => {
              wovenLinks.push({
                  source: link.source,
                  target: link.target,
                  type: link.type,
                  label: link.type,
                  isAi: true
              });
              // Ensure nodes exist for AI links
              if (!wovenNodes.find(n => n.id === link.source)) wovenNodes.push({ id: link.source, label: link.source, type: 'AI_ENTITY' });
              if (!wovenNodes.find(n => n.id === link.target)) wovenNodes.push({ id: link.target, label: link.target, type: 'AI_ENTITY' });
          });
      });

      // 3. SPIDER (Araignée)
      // Pick top 3 entities from Local Analysis to launch Spider
      const topEntities = localResult.detectedEntities.slice(0, 3);
      const spiderNodes = [];
      const spiderLinks = [];

      await Promise.all(topEntities.map(async (entityName) => {
          const spiderResult = await analyzeSpiderWord(entityName, inputText);
          const spiderNodeId = `SPIDER_${entityName}`;
          
          spiderNodes.push({
              id: spiderNodeId,
              label: `${spiderResult.grammar}\n${spiderResult.question}`,
              type: 'SPIDER_NODE',
              parent: entityName
          });

          spiderLinks.push({
              source: entityName, // Assuming entityName matches a node ID from Local/Weaving
              target: spiderNodeId,
              type: 'SPIDER_WEB',
              label: 'Question Critique'
          });
      }));

      // MERGE EVERYTHING
      // Local Nodes + Woven Nodes + Spider Nodes
      // We need to deduplicate nodes by ID (Label)
      const allNodesMap = new Map();
      
      // Add Local Nodes
      localResult.nodes.forEach(n => allNodesMap.set(n.label, { ...n, id: n.label })); // Use label as ID for merging
      
      // Add Woven Nodes (if not exist)
      wovenNodes.forEach(n => {
          if (!allNodesMap.has(n.label)) {
              allNodesMap.set(n.label, { ...n, x: Math.random() * 500, y: Math.random() * 500 });
          }
      });

      // Add Spider Nodes (Unique IDs)
      spiderNodes.forEach(n => allNodesMap.set(n.id, { ...n, x: Math.random() * 500, y: Math.random() * 500 }));

      const mergedNodes = Array.from(allNodesMap.values());

      // Merge Links
      const mergedLinks = [
          ...localResult.links.map(l => ({ ...l, source: localResult.nodes.find(n => n.id === l.source)?.label, target: localResult.nodes.find(n => n.id === l.target)?.label })), // Remap IDs to Labels
          ...wovenLinks,
          ...spiderLinks
      ].filter(l => l.source && l.target); // Filter broken links

      updateGraph(mergedNodes, mergedLinks, []);

    } catch (e) {
      console.error("Global Analysis Failed", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateGraph = (rawNodes, rawLinks, extra) => {
      const flowNodes = rawNodes.map((n, i) => ({
        id: n.id,
        position: n.position || { x: Math.random() * 800, y: Math.random() * 600 },
        data: { label: n.label, ...n.data },
        style: { 
          background: n.type === 'SPIDER_NODE' ? '#7c3aed' : (n.type === 'AI_ENTITY' ? '#ea580c' : (n.type === 'ENTITY' ? '#3b82f6' : '#0f172a')),
          color: '#e2e8f0',
          border: n.status === 'RISK' ? '2px solid #ef4444' : (n.type === 'SPIDER_NODE' ? '2px solid #a78bfa' : '1px solid #334155'),
          borderRadius: n.type === 'SPIDER_NODE' ? '50%' : '12px',
          padding: '12px',
          fontSize: '11px',
          width: n.type === 'SPIDER_NODE' ? 150 : 120,
          height: n.type === 'SPIDER_NODE' ? 150 : 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          boxShadow: n.type === 'SPIDER_NODE' ? '0 0 20px rgba(124, 58, 237, 0.3)' : 'none'
        }
      }));

      const flowEdges = rawLinks.map((l, i) => {
        let stroke = '#64748b'; // Default slate
        let strokeDasharray = '0';
        let animated = true;
        let markerEnd = undefined;

        if (l.type === 'SPIDER_WEB') {
            stroke = '#a78bfa'; // Purple
        } else if (l.isAi) {
            stroke = '#f97316'; // Orange
        } else if (l.type === 'EPISTEMIC_KNOWS') {
            stroke = '#22c55e'; // Green
            strokeDasharray = '5,5';
            markerEnd = { type: MarkerType.ArrowClosed, color: stroke };
        } else if (l.type === 'EPISTEMIC_IGNORES') {
            stroke = '#ef4444'; // Red
            strokeDasharray = '5,5';
            markerEnd = { type: MarkerType.ArrowClosed, color: stroke };
        } else if (!l.isSymmetric) {
            markerEnd = { type: MarkerType.ArrowClosed, color: stroke };
        }

        return {
            id: `e_${i}`,
            source: l.source,
            target: l.target,
            label: l.label,
            animated: animated,
            style: { 
                stroke: stroke,
                strokeWidth: l.type === 'SPIDER_WEB' ? 2 : 1,
                strokeDasharray: strokeDasharray
            },
            labelStyle: { fill: '#94a3b8', fontSize: 10 },
            markerEnd: markerEnd
        };
      });

      setNodes(flowNodes);
      setEdges(flowEdges);
  };

  const runCertaintyAudit = () => {
    if (!analysisResult) return;
    
    // Run audit logic from engine
    const audit = engine.runCertaintyAudit();
    
    // Update graph visualization based on certainty
    const updatedNodes = nodes.map(n => {
        // Find corresponding node in engine result to get score
        const engineNode = analysisResult.nodes.find(en => en.id === n.id);
        const score = engineNode?.certaintyScore ?? 100;
        const status = engineNode?.status || 'VERIFIED';

        let borderColor = '#334155'; // Default slate
        let boxShadow = 'none';

        if (status === 'DOUBTFUL') {
            borderColor = '#ef4444'; // Red
            boxShadow = '0 0 15px rgba(239, 68, 68, 0.5)';
        } else if (status === 'UNCERTAIN') {
            borderColor = '#f59e0b'; // Amber
        }

        return {
            ...n,
            style: {
                ...n.style,
                border: `2px solid ${borderColor}`,
                boxShadow: boxShadow,
                opacity: status === 'DOUBTFUL' ? 1 : 0.7 // Highlight doubtful nodes by dimming others slightly? Or just keep all visible.
            },
            data: {
                ...n.data,
                certaintyScore: score,
                certaintyReasons: engineNode?.certaintyReasons
            }
        };
    });

    setNodes(updatedNodes);
    alert(`AUDIT TERMINÉ\nScore Global: ${Math.round(audit.averageCertainty)}%\nNœuds Douteux: ${audit.doubtfulNodes.length}`);
  };

  return (
    <div className="flex h-full bg-slate-950 text-slate-200">
      
      {/* ZONE 1: INPUT & ANALYSE TEXTUELLE */}
      <div className="w-1/3 border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800 bg-slate-900">
          <h2 className="text-lg font-bold flex items-center gap-2 text-blue-400">
            <Brain className="w-5 h-5" />
            {interfaceMode === 'NATURAL' ? 'MA RÉFLEXION (TRIADE)' : 'CERVEAU LOCAL (NGP-OS)'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {interfaceMode === 'NATURAL' 
                ? "Je réfléchis, je tisse des liens et je critique mes propres idées." 
                : "Analyse déterministe • Omni-Codex • 100% Local"}
          </p>
        </div>
        
        <div className="flex-1 p-4 overflow-hidden flex flex-col gap-4">
          <textarea
            className="w-full h-1/3 bg-slate-900 border border-slate-700 rounded p-3 text-sm font-mono focus:border-blue-500 outline-none resize-none"
            placeholder="Entrez le texte brut ici pour autopsie..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />

          <div className="flex gap-2">
            <button 
                onClick={runGlobalAnalysis}
                disabled={isAnalyzing || !inputText}
                className={`flex-1 py-3 rounded font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    isAnalyzing ? 'bg-slate-800 text-slate-500' : 'bg-gradient-to-r from-blue-600 via-purple-600 to-orange-600 hover:scale-[1.02] shadow-lg'
                }`}
            >
                {isAnalyzing ? <Activity className="animate-spin" /> : <Zap fill="currentColor" />}
                {interfaceMode === 'NATURAL' ? 'LANCER MA RÉFLEXION' : 'LANCER TRIADE (GLOBAL)'}
            </button>
            
            <button
                onClick={runCertaintyAudit}
                disabled={!analysisResult}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-slate-300"
                title="Audit de Certitude (Feature 81)"
            >
                <AlertTriangle className="w-5 h-5" />
            </button>
          </div>

          {/* RÉSULTATS D'ANALYSE */}
          <div className="flex-1 overflow-y-auto bg-slate-900 rounded border border-slate-800 p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase">Autopsie en temps réel</h3>
              {isAnalyzing && <Activity className="w-4 h-4 text-blue-500 animate-pulse" />}
            </div>

            {analysisResult ? (
              <div className="space-y-3">
                {analysisResult.nodes.map(node => (
                  <div key={node.id} className={`p-2 rounded text-xs border-l-2 ${node.type === 'VIGILANCE' ? 'bg-orange-900/20 border-orange-500' : 'bg-slate-800 border-slate-600'}`}>
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-mono font-bold text-slate-200 flex items-center gap-2">
                            "{node.label}"
                            {node.data.is_simulated && (
                                <span title="Définition simulée (Incertaine)" className="text-yellow-500 cursor-help">
                                    <AlertTriangle className="w-3 h-3" />
                                </span>
                            )}
                        </span>
                        <span className="text-[10px] opacity-50">{node.type}</span>
                    </div>
                    
                    {/* QUESTIONS & RÉPONSES */}
                    {node.data.questions && (
                        <div className="grid grid-cols-1 gap-1 mt-2 bg-black/20 p-2 rounded">
                            {Object.entries(node.data.questions).map(([q, a]) => (
                                <div key={q} className="flex justify-between text-[10px]">
                                    <span className="text-slate-500 uppercase">{q.replace('_', ' ')}:</span>
                                    <span className="text-slate-300 text-right">{a}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* TRIGGERS & RISKS */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {node.data.declencheur && node.data.declencheur.map(t => (
                        <span key={t} className="px-1.5 py-0.5 bg-blue-900/50 text-blue-300 rounded text-[10px]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-600 text-xs py-10">
                En attente de données...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ZONE 2: CARTOGRAPHIE NEURONALE */}
      <div className="flex-1 relative bg-black">
        <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur p-2 rounded border border-slate-700">
          <div className="text-xs font-bold text-slate-300 mb-1">RADAR DE DISCERNEMENT</div>
          <div className="flex gap-2 text-[10px]">
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> LOCAL</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500"></div> TISSAGE (IA)</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-purple-500"></div> SPIDER (IA)</span>
          </div>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          attributionPosition="bottom-right"
        >
          <Background color="#333" gap={20} />
          <Controls />
          <MiniMap nodeColor={n => n.style.background} />
        </ReactFlow>
      </div>

      {/* ZONE 3: AUDIT LOG & OMNI-CODEX */}
      <div className="w-64 border-l border-slate-800 bg-slate-900 flex flex-col">
        <div className="p-3 border-b border-slate-800 font-bold text-xs text-slate-400 flex items-center gap-2">
          <Database className="w-4 h-4" /> AUDIT LOG
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {/* Feature 50: CHRONO-STAMP */}
          {analysisResult?.timeMarkers && analysisResult.timeMarkers.length > 0 && (
              <div className="mb-4 border-b border-slate-800 pb-2">
                  <div className="text-[10px] font-bold text-orange-400 mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {interfaceMode === 'NATURAL' ? 'TEMPS ÉCOULÉ' : 'CHRONO-STAMP (F50)'}
                  </div>
                  {analysisResult.timeMarkers.map((tm, i) => (
                      <div key={i} className="text-[10px] text-slate-400 ml-2">
                          • "{tm.label}" (Pos: {tm.index})
                      </div>
                  ))}
              </div>
          )}

          {/* Feature 52: ALIASES */}
          {analysisResult?.aliases && analysisResult.aliases.length > 0 && (
              <div className="mb-4 border-b border-slate-800 pb-2">
                  <div className="text-[10px] font-bold text-purple-400 mb-1 flex items-center gap-1">
                      <User className="w-3 h-3" /> {interfaceMode === 'NATURAL' ? 'IDENTITÉS MULTIPLES' : 'CROSS-REF (F52)'}
                  </div>
                  {analysisResult.aliases.map((al, i) => (
                      <div key={i} className="text-[10px] text-slate-400 ml-2">
                          • {al.primary} = {al.alias}
                      </div>
                  ))}
              </div>
          )}

          <div className="text-[10px] font-bold text-slate-400 mb-1 flex items-center gap-1">
             <Database className="w-3 h-3" /> {interfaceMode === 'NATURAL' ? 'JOURNAL DE BORD' : 'AUDIT LOG'}
          </div>
          {analysisResult?.audit.map((log, i) => (
            <div key={i} className="text-[10px] text-slate-500 font-mono border-b border-slate-800 pb-1">
              <span className="text-slate-400">[{log.type}]</span>
              <br/>
              {log.pair.join(' <-> ')}
              <br/>
              <span className="italic opacity-70">{log.reason}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
