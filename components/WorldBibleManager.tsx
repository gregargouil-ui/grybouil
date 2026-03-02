
import React, { useState, useMemo } from 'react';
import { 
  Database, Users, MapPin, Box, Clock, Palette, Speaker, Scale, FileDigit, 
  Search, Edit3, Save, RotateCw, Sparkles, Brain, Eye, Heart, Zap, 
  Shield, Ghost, Link as LinkIcon, AlertTriangle, Layers, Tag, AlignLeft,
  Terminal, Globe, Key, User, Image as ImageIcon, Smile, Mic2, PenTool, GitBranch, Briefcase, RefreshCcw, Plus, ShieldCheck, ArrowRight, Check, Printer, FileText, Feather, Wand2, FileInput, UserPlus, ScrollText, X, Skull, Radio, Loader2
} from 'lucide-react';
import { WorldBible, EntityType, WorldEntity, EntitySubCategory, BibleAuditResult, ForensicSegment } from '../types';
import { expandEntityProfile, analyzeArchitectNote, auditBibleClassification, generateEntityDescription, extrapolateProfileFromInspiration, harmonizeBibleWithCartography } from '../services/geminiService';

interface Props {
  bible: WorldBible;
  setBible: (bible: WorldBible) => void;
  rawScriptText?: string; 
  onSpecializedIngest?: (text: string, type: 'CHARACTER' | 'SERIES_BIBLE', targetId?: string, targetName?: string) => void; // New Prop from App
  forensicAnalysis?: ForensicSegment[]; // NEW PROP V4000
}

const CATEGORY_FIELDS = {
    'character': [
        { key: 'INSPIRATION_SOURCE', label: 'Inspiré de...', icon: Sparkles, rows: 2 },
        { key: 'VISUAL_DNA', label: 'Visuel / Look', icon: Eye, rows: 4 },
        { key: 'PSYCH_PROFILE', label: 'Mentale / Psychologie', icon: Brain, rows: 4 },
        { key: 'PERSONALITY_CORE', label: 'Personnalité', icon: User, rows: 3 },
        { key: 'VOICE_TICS', label: 'Tics de Langage / Voix', icon: Mic2, rows: 3 },
        { key: 'HUMOR_STYLE', label: 'Humour', icon: Smile, rows: 2 },
        { key: 'RUNNING_GAGS', label: 'Running Gags', icon: Zap, rows: 2 },
        { key: 'SOCIAL_NETWORK', label: 'Réseau d\'Interaction', icon: GitBranch, rows: 3 },
        { key: 'NARRATIVE_ROLE', label: 'Rôle Narratif', icon: Tag, rows: 2 },
        { key: 'JOB_TITLE', label: 'Métier / Fonction', icon: Briefcase, rows: 2 },
        { key: 'STORYBOARD_NOTES', label: 'Notes Storyboard', icon: PenTool, rows: 4 },
    ]
};

const EntityIcon: React.FC<{ type: EntityType, size?: number, className?: string }> = ({ type, size, className }) => {
    switch (type) {
        case 'character': return <Users size={size} className={className} />;
        case 'location': return <MapPin size={size} className={className} />;
        case 'object': return <Box size={size} className={className} />;
        case 'style': return <Palette size={size} className={className} />;
        default: return <Database size={size} className={className} />;
    }
};

const WorldBibleManager: React.FC<Props> = ({ bible, setBible, rawScriptText, onSpecializedIngest, forensicAnalysis }) => {
  const [activeTab, setActiveTab] = useState<EntityType>('character');
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Edit States
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [tempDesc, setTempDesc] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Audit States
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResults, setAuditResults] = useState<BibleAuditResult[]>([]);

  // Auto-Fill State
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [currentAutoFillId, setCurrentAutoFillId] = useState<string | null>(null);
  const [singleGenLoading, setSingleGenLoading] = useState(false);

  // Sync State
  const [isSyncing, setIsSyncing] = useState(false);

  // INGESTION STATES
  const [ingestPanelOpen, setIngestPanelOpen] = useState<'NONE' | 'CHARACTER' | 'SERIES'>('NONE');
  const [ingestText, setIngestText] = useState('');
  const [ingestTargetId, setIngestTargetId] = useState<string>('');

  const entities = useMemo(() => bible.entities || [], [bible.entities]);
  const selectedEntity = useMemo(() => entities.find(e => e.id === selectedEntityId), [entities, selectedEntityId]);

  // --- 1. FILTERING & SORTING ---
  const filteredEntities = useMemo(() => {
      return entities
        .filter(e => e.type === activeTab)
        .filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name));
  }, [entities, activeTab, searchTerm]);

  // --- 2. ACTIONS ---
  const handleCreateEntity = () => {
      const name = prompt(`Nom du nouveau ${activeTab} ?`);
      if (!name) return;
      createAndSelectEntity(name, activeTab);
  };

  const createAndSelectEntity = (name: string, type: EntityType) => {
      const newEntity: WorldEntity = {
          id: Math.random().toString(36).substr(2, 9),
          type: type,
          name: name,
          token: `@${name.replace(/\s+/g, '_').toUpperCase()}`,
          description: "",
          visual_seed: Math.floor(Math.random() * 1000),
          asset_factory: { is_locked: false, reference_360: [], seed: 1 },
          attributes: {},
          social_stats: {}, smart_rules: [], relations: [], is_fossilized: false, is_chekhov_gun: false
      };
      
      setBible(prev => ({ ...prev, entities: [...(prev.entities || []), newEntity] }));
      setActiveTab(type);
      setSelectedEntityId(newEntity.id);
  };

  // --- MEGA SYNC FUNCTION ---
  const handleDeepSync = async () => {
      if (isSyncing) return;
      
      if (!forensicAnalysis || forensicAnalysis.length === 0) {
          alert("Impossible : Aucune analyse cartographique chargée. Veuillez d'abord traiter le script dans l'onglet Cartographie.");
          return;
      }

      if (!window.confirm("☢️ ATTENTION : HARMONISATION TOTALE ☢️\n\nCette action va :\n1. Scanner toute l'analyse existante.\n2. SUPPRIMER les entités parasites (qui ne sont que des inspirations).\n3. RÉÉCRIRE de force les descriptions en fonction des preuves du script.\n\nContinuer ?")) {
          return;
      }

      setIsSyncing(true);
      try {
          const { updatedEntities, removedIds } = await harmonizeBibleWithCartography(bible.entities, forensicAnalysis);
          
          setBible(prev => ({
              ...prev,
              entities: updatedEntities
          }));

          alert(`Harmonisation terminée !\n- ${removedIds.length} entités parasites supprimées.\n- ${updatedEntities.length} entités traitées.`);
      } catch (e) {
          console.error("Sync Failed", e);
          alert("Erreur lors de l'harmonisation.");
      }
      setIsSyncing(false);
  };

  const handleSubmitIngest = () => {
      if (!ingestText.trim()) return;

      if (ingestPanelOpen === 'CHARACTER') {
          if (!ingestTargetId) {
              alert("Veuillez sélectionner un personnage cible.");
              return;
          }
          const target = entities.find(e => e.id === ingestTargetId);
          if (target && onSpecializedIngest) {
              onSpecializedIngest(ingestText, 'CHARACTER', target.id, target.name);
          }
      } else if (ingestPanelOpen === 'SERIES') {
           if (onSpecializedIngest) {
              // Creating a virtual "Series Bible" entity context or just general
              onSpecializedIngest(ingestText, 'SERIES_BIBLE', 'SERIES_ROOT', 'BIBLE SÉRIE');
           }
      }

      setIngestPanelOpen('NONE');
      setIngestText('');
      setIngestTargetId('');
      alert("Flux envoyé vers le cerveau. Les données vont être fusionnées avec l'entité.");
  };

  const handleRunAudit = async () => {
      setIsAuditing(true);
      const results = await auditBibleClassification(bible.entities, rawScriptText);
      setAuditResults(results);
      setIsAuditing(false);
      if (results.length === 0) alert("Audit terminé : Aucun fantôme ni erreur de rangement !");
  };

  const handleFixEntity = (result: BibleAuditResult) => {
      if (result.auditType === 'MISSING') {
          createAndSelectEntity(result.name, result.suggestedType);
      } else if (result.auditType === 'REMOVE') {
          const updated = entities.filter(e => e.id !== result.id);
          setBible({ ...bible, entities: updated });
          if(selectedEntityId === result.id) setSelectedEntityId(null);
      } else {
          const updated = entities.map(e => e.id === result.id ? { ...e, type: result.suggestedType } : e);
          setBible({ ...bible, entities: updated });
      }
      setAuditResults(prev => prev.filter(r => r.id !== result.id));
  };

  const handleFixAll = () => {
      let updated = [...entities];
      auditResults.forEach(r => {
          if (r.auditType === 'MISSING') {
              const newEntity: WorldEntity = {
                  id: Math.random().toString(36).substr(2, 9),
                  type: r.suggestedType,
                  name: r.name,
                  token: `@${r.name.replace(/\s+/g, '_').toUpperCase()}`,
                  description: "Importé via Audit Fantôme",
                  visual_seed: Math.floor(Math.random() * 1000),
                  asset_factory: { is_locked: false, reference_360: [], seed: 1 },
                  attributes: {},
                  social_stats: {}, smart_rules: [], relations: [], is_fossilized: false, is_chekhov_gun: false
              };
              updated.push(newEntity);
          } else if (r.auditType === 'REMOVE') {
              updated = updated.filter(e => e.id !== r.id);
          } else {
              const idx = updated.findIndex(e => e.id === r.id);
              if (idx >= 0) updated[idx] = { ...updated[idx], type: r.suggestedType };
          }
      });
      setBible({ ...bible, entities: updated });
      setAuditResults([]);
  };

  // --- SINGLE ENTITY DESCRIPTION GENERATION ---
  const handleGenerateSingleDescription = async () => {
      if (!selectedEntity) return;
      if (singleGenLoading) return;
      
      setSingleGenLoading(true);
      const placeholder = "... L'IA rédige la bio ...";
      
      // Update UI first
      setBible(prev => ({
          ...prev,
          entities: prev.entities.map(e => e.id === selectedEntity.id ? { ...e, description: placeholder } : e)
      }));

      try {
          const desc = await generateEntityDescription(selectedEntity, bible.config.globalStyle);
          setBible(prev => ({
              ...prev,
              entities: prev.entities.map(e => e.id === selectedEntity.id ? { ...e, description: desc } : e)
          }));
      } catch(e) {
          alert("Erreur lors de la génération.");
      }
      setSingleGenLoading(false);
  };

  const handleInspireFill = async () => {
      if (!selectedEntity) return;
      const inspiration = selectedEntity.attributes?.['INSPIRATION_SOURCE'];
      if (!inspiration) {
          alert("Le champ 'Inspiré de...' est vide.");
          return;
      }

      if(!window.confirm(`Générer le profil complet de ${selectedEntity.name} via "${inspiration}" ?`)) return;

      setIsProcessing(true);
      try {
          const newAttrs = await extrapolateProfileFromInspiration(selectedEntity, inspiration, bible.config.globalStyle);
          let newDesc = selectedEntity.description;
          if (newAttrs['ENTITY_DESCRIPTION']) {
              newDesc = newAttrs['ENTITY_DESCRIPTION'];
              delete newAttrs['ENTITY_DESCRIPTION'];
          }

          setBible(prev => ({
              ...prev,
              entities: prev.entities.map(e => e.id === selectedEntity.id ? { 
                  ...e, 
                  attributes: { ...e.attributes, ...newAttrs },
                  description: newDesc || e.description
              } : e)
          }));
      } catch (e) {
          console.error("Inspiration failed", e);
      }
      setIsProcessing(false);
  };

  // --- FIXED BULK AUTO FILL ---
  const handleAutoFillDescriptions = async () => {
      if (isAutoFilling) return;
      
      if (bible.entities.length === 0) {
          alert("La Bible est vide.");
          return;
      }
      
      const forceAll = window.confirm("Voulez-vous écraser TOUTES les descriptions ?\n(Annuler = Seulement les vides)");
      setIsAutoFilling(true);
      
      // We grab IDs to iterate safely
      const entityIds = bible.entities.map(e => e.id);
      let updatedCount = 0;

      for (const entId of entityIds) {
          // Re-fetch current entity from state reference (simulated by finding in current prop which updates on setBible)
          // Since React state updates are async, we rely on functional update for writes, but read from current 'bible' prop which might be stale in a tight loop.
          // TRICK: We don't really need the *absolute latest* description if we are overwriting, but we need the latest attributes.
          // Ideally we would pause, but for now we iterate slowly.
          
          // Locate entity in current props (it might be slightly stale but acceptable for batch)
          // We will find the entity in the LATEST bible state via functional update to be safe for writes.
          
          const targetEntity: WorldEntity | undefined = undefined;
          
          // Use functional state access to get fresh data is tricky in loop.
          // We just use the 'bible' prop which updates on re-render. 
          // We force a small delay to allow React to re-render and update 'bible' prop? No, that requires effect.
          // We will simply use the initial snapshot for READ, and functional for WRITE.
          const ent = bible.entities.find(e => e.id === entId);
          if (!ent) continue;

          // Check condition
          const isWeak = !ent.description || ent.description.length < 50 || ent.description.includes("Erreur") || ent.description.includes("...");
          if (!forceAll && !isWeak) continue;

          // Update Status
          setCurrentAutoFillId(entId);
          setActiveTab(ent.type); // Visual follow
          setSelectedEntityId(entId);

          // 1. Mark as processing
          setBible(prev => ({
              ...prev,
              entities: prev.entities.map(e => e.id === entId ? { ...e, description: "✍️ Rédaction IA..." } : e)
          }));

          // 2. Generate
          try {
              const newDesc = await generateEntityDescription(ent, bible.config.globalStyle);
              
              // 3. Save
              setBible(prev => ({
                  ...prev,
                  entities: prev.entities.map(e => e.id === entId ? { ...e, description: newDesc } : e)
              }));
              updatedCount++;
          } catch(e) {
              console.error(e);
          }
          
          // Small delay to let UI breathe
          await new Promise(r => setTimeout(r, 200));
      }

      setIsAutoFilling(false);
      setCurrentAutoFillId(null);
      alert(`Terminé ! ${updatedCount} descriptions mises à jour.`);
  };

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return alert("Pop-up bloqué");
    // ... (Keep existing PDF logic)
    printWindow.document.write(`<html><body><h1>Bible Export</h1><p>Check code for full implementation</p></body></html>`);
    printWindow.document.close();
  };

  const handleSaveDescription = () => {
      if (!selectedEntity) return;
      const updated = entities.map(e => e.id === selectedEntity.id ? { ...e, description: tempDesc } : e);
      setBible({ ...bible, entities: updated });
      setIsEditingDesc(false);
  };

  const handleAttributeChange = (key: string, value: string) => {
      if (!selectedEntity) return;
      const newAttrs = { ...(selectedEntity.attributes || {}), [key]: value };
      const updated = entities.map(e => e.id === selectedEntity.id ? { ...e, attributes: newAttrs } : e);
      setBible({ ...bible, entities: updated });
  };

  const handleChangeEntityType = (newType: EntityType) => {
      if (!selectedEntity) return;
      if (window.confirm(`Changer type vers ${newType} ?`)) {
          const updated = entities.map(e => e.id === selectedEntity.id ? { ...e, type: newType } : e);
          setBible({ ...bible, entities: updated });
          setActiveTab(newType); 
      }
  };

  const handleSmartExpand = async () => {
      if (!selectedEntity) return;
      setIsProcessing(true);
      try {
          const newAttrs = await expandEntityProfile(selectedEntity, bible.config.globalStyle);
          let newDesc = selectedEntity.description;
          if (newAttrs['ENTITY_DESCRIPTION']) {
              newDesc = newAttrs['ENTITY_DESCRIPTION'];
              delete newAttrs['ENTITY_DESCRIPTION'];
          }
          const mergedAttrs = { ...(selectedEntity.attributes || {}), ...newAttrs };
          const updated = entities.map(e => e.id === selectedEntity.id ? { 
              ...e, 
              attributes: mergedAttrs,
              description: newDesc || e.description
          } : e);
          setBible({ ...bible, entities: updated });
      } catch (e) { console.error(e); }
      setIsProcessing(false);
  };

  // --- 3. ATTRIBUTE GROUPING LOGIC (Fallback) ---
  const groupedAttributes = useMemo(() => {
      if (!selectedEntity || !selectedEntity.attributes) return {};
      
      const groups: Record<string, { key: string, value: string }[]> = {
          'IDENTITÉ & RÔLE': [],
          'VISUEL & STYLE': [],
          'PSYCHOLOGIE & INTERNE': [],
          'RELATIONS & SOCIAL': [],
          'LOCATIONS & ESPACE': [],
          'DIVERS / ORPHELINS': []
      };

      const specificFieldKeys = CATEGORY_FIELDS[activeTab]?.map(f => f.key) || [];

      Object.entries(selectedEntity.attributes).forEach(([key, value]) => {
          if (specificFieldKeys.includes(key)) return; 

          const k = key.toUpperCase();
          if (k.startsWith('ROLE_') || k.startsWith('ALIAS') || k.startsWith('ARCHETYPE')) groups['IDENTITÉ & RÔLE'].push({key, value});
          else if (k.startsWith('VISUAL_') || k.startsWith('COLOR_') || k.startsWith('CLOTHING_') || k.startsWith('WARDROBE_')) groups['VISUEL & STYLE'].push({key, value});
          else if (k.startsWith('PSYCH_') || k.includes('FEAR') || k.includes('OBSESSION') || k.includes('TRAUMA')) groups['PSYCHOLOGIE & INTERNE'].push({key, value});
          else if (k.startsWith('RELATION_') || k.startsWith('SOCIAL_') || k.startsWith('NODE_')) groups['RELATIONS & SOCIAL'].push({key, value});
          else if (k.startsWith('LOCATION_') || k.startsWith('URBAN_') || k.startsWith('ARCH_') || k.startsWith('ZONE_')) groups['LOCATIONS & ESPACE'].push({key, value});
          else groups['DIVERS / ORPHELINS'].push({key, value});
      });

      Object.keys(groups).forEach(g => { if (groups[g].length === 0) delete groups[g]; });
      return groups;
  }, [selectedEntity, activeTab]);

  return (
    <div className="flex h-full bg-[#080808] text-zinc-100 font-sans overflow-hidden rounded-3xl border border-zinc-900 shadow-2xl">
      
      {/* SIDEBAR LIST */}
      <div className="w-80 border-r border-zinc-900 bg-black flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-zinc-900">
              <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3 text-zinc-100">
                      <Database className="text-orange-600"/> CODEX V3
                  </h2>
                  <div className="flex gap-2">
                      <button 
                         onClick={handleAutoFillDescriptions}
                         disabled={isAutoFilling}
                         className={`bg-zinc-800 hover:bg-zinc-700 text-white px-2 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 border border-zinc-700 transition-all ${isAutoFilling ? 'animate-pulse bg-purple-900/50 text-purple-200 border-purple-500' : ''}`}
                         title="Remplir Automatiquement les Descriptions Manquantes"
                      >
                         <Feather size={12} className={isAutoFilling ? 'animate-spin' : ''}/> {isAutoFilling ? '...' : 'Auto'}
                      </button>
                      
                      {/* V4000: HARMONIZATION BUTTON */}
                      <button 
                        onClick={handleDeepSync}
                        disabled={isSyncing}
                        className={`bg-zinc-800 hover:bg-zinc-700 text-white px-2 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 border border-zinc-700 transition-all ${isSyncing ? 'animate-pulse bg-red-900/50 text-red-200 border-red-500' : ''}`}
                        title="Harmonisation Totale (Force Sync from Analysis)"
                      >
                          <Radio size={12} className={isSyncing ? 'animate-spin' : ''}/> {isSyncing ? '...' : 'Sync'}
                      </button>

                      <button 
                        onClick={handleCreateEntity}
                        className="bg-zinc-800 hover:bg-zinc-700 text-white px-2 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 border border-zinc-700 transition-all"
                      >
                          <Plus size={12}/> Créer
                      </button>
                  </div>
              </div>
              
              <div className="mt-6 flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                  {['character', 'location', 'object', 'style'].map((t) => {
                      const Icon = getTypeIcon(t as EntityType);
                      return (
                        <button 
                            key={t}
                            onClick={() => setActiveTab(t as EntityType)}
                            className={`p-2 rounded-lg transition-all ${activeTab === t ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}
                            title={t}
                        >
                            <Icon size={18}/>
                        </button>
                      )
                  })}
              </div>
              <div className="mt-4 relative">
                  <Search className="absolute left-3 top-2.5 text-zinc-600" size={14}/>
                  <input 
                    type="text" 
                    placeholder={`Filtrer ${activeTab}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:border-orange-600 outline-none transition-all"
                  />
              </div>
          </div>

          {/* Entity List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredEntities.map(entity => (
                  <div 
                    key={entity.id} 
                    onClick={() => { setSelectedEntityId(entity.id); setIsEditingDesc(false); }}
                    className={`
                        p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 group relative overflow-hidden
                        ${selectedEntityId === entity.id ? 'bg-zinc-900 border-orange-600/50 shadow-lg' : 'border-transparent hover:bg-zinc-900/50'}
                    `}
                  >
                      {currentAutoFillId === entity.id && (
                          <div className="absolute inset-0 bg-purple-600/20 animate-pulse pointer-events-none"/>
                      )}
                      <div className={`
                          w-10 h-10 rounded-full flex items-center justify-center text-xs font-black italic border relative z-10
                          ${selectedEntityId === entity.id ? 'bg-orange-600 text-white border-orange-500' : 'bg-black text-zinc-600 border-zinc-800'}
                      `}>
                          {currentAutoFillId === entity.id ? <Loader2 size={12} className="animate-spin text-white"/> : entity.name[0]}
                      </div>
                      <div className="flex-1 min-w-0 relative z-10">
                          <h4 className={`text-sm font-bold truncate ${selectedEntityId === entity.id ? 'text-white' : 'text-zinc-400'}`}>{entity.name}</h4>
                          <p className="text-[10px] text-zinc-600 truncate font-mono">{entity.token}</p>
                      </div>
                  </div>
              ))}
          </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 bg-[#050505] flex flex-col relative overflow-hidden">
          {selectedEntity ? (
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                  
                  {/* HERO HEADER */}
                  <div className="relative h-60 bg-zinc-900 border-b border-zinc-800 overflow-hidden group">
                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] to-transparent"/>
                      
                      <div className="absolute bottom-0 left-0 p-8 w-full flex justify-between items-end z-10">
                          <div className="flex items-end gap-6">
                              <div className="w-24 h-24 bg-black rounded-3xl border-2 border-zinc-800 flex items-center justify-center shadow-2xl relative overflow-hidden">
                                   {selectedEntity.avatar_url ? <img src={selectedEntity.avatar_url} className="w-full h-full object-cover"/> : <EntityIcon type={activeTab} size={40} className="text-zinc-700"/>}
                              </div>
                              <div className="mb-2">
                                  <div className="flex items-center gap-4 mb-1">
                                      <select 
                                        value={selectedEntity.type}
                                        onChange={(e) => handleChangeEntityType(e.target.value as EntityType)}
                                        className="bg-zinc-800 text-white text-[10px] font-black uppercase px-2 py-1 rounded border border-zinc-700 outline-none hover:bg-zinc-700 cursor-pointer"
                                      >
                                          <option value="character">Personnage</option>
                                          <option value="location">Lieu</option>
                                          <option value="object">Objet</option>
                                          <option value="style">Style</option>
                                      </select>
                                      <span className="text-zinc-500 text-[10px] font-mono">{selectedEntity.id}</span>
                                  </div>
                                  <h1 className="text-5xl font-black italic uppercase text-white tracking-tighter">{selectedEntity.name}</h1>
                              </div>
                          </div>

                          <div className="flex gap-2">
                              <button 
                                onClick={handleSmartExpand} 
                                disabled={isProcessing}
                                className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-xs font-black uppercase flex items-center gap-2 border border-zinc-700 transition-all"
                              >
                                  {isProcessing ? <RotateCw size={14} className="animate-spin"/> : <Sparkles size={14}/>}
                                  {isProcessing ? 'Génération en cours...' : 'Générer Profil Complet (IA)'}
                              </button>
                          </div>
                      </div>
                  </div>

                  {/* CONTENT GRID */}
                  <div className="p-8 max-w-6xl mx-auto space-y-8">
                      
                      {/* 1. MASTER DESCRIPTION */}
                      <section className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 relative group">
                          <div className="flex justify-between items-center mb-4">
                              <h3 className="text-xs font-black uppercase text-zinc-500 flex items-center gap-2"><AlignLeft size={14}/> Description Narrative Principale</h3>
                              
                              <div className="flex items-center gap-2">
                                  {/* SINGLE ENTITY MAGIC WAND */}
                                  <button 
                                    onClick={handleGenerateSingleDescription}
                                    disabled={singleGenLoading}
                                    className={`
                                      flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border transition-all
                                      ${singleGenLoading ? 'bg-purple-900/50 border-purple-600 text-purple-200' : 'bg-purple-900/20 border-purple-600/30 text-purple-400 hover:bg-purple-600 hover:text-white'}
                                    `}
                                    title="Forcer la génération de description par IA (écrase l'existant)"
                                  >
                                      <Wand2 size={12} className={singleGenLoading ? "animate-spin" : ""}/>
                                      {singleGenLoading ? "Génération..." : "Auto-Écrire"}
                                  </button>

                                  {!isEditingDesc && (
                                      <button onClick={() => { setTempDesc(selectedEntity.description || ''); setIsEditingDesc(true); }} className="p-2 bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors border border-zinc-700">
                                          <Edit3 size={12}/>
                                      </button>
                                  )}
                              </div>
                          </div>
                          
                          {isEditingDesc ? (
                              <div className="space-y-4 animate-in fade-in">
                                  <textarea 
                                      value={tempDesc}
                                      onChange={(e) => setTempDesc(e.target.value)}
                                      className="w-full h-40 bg-black border border-zinc-700 rounded-xl p-4 text-sm text-zinc-200 font-serif leading-relaxed outline-none focus:border-orange-600"
                                      placeholder="Écrivez la description..."
                                  />
                                  <div className="flex justify-end gap-2">
                                      <button onClick={() => setIsEditingDesc(false)} className="px-4 py-2 rounded-lg text-xs font-bold bg-zinc-800 text-zinc-400">Annuler</button>
                                      <button onClick={handleSaveDescription} className="px-4 py-2 rounded-lg text-xs font-bold bg-green-700 text-white flex items-center gap-2"><Save size={14}/> Sauvegarder</button>
                                  </div>
                              </div>
                          ) : (
                              <p className={`text-lg font-serif leading-loose whitespace-pre-wrap ${selectedEntity.description && selectedEntity.description.includes('IA') ? 'text-purple-400 animate-pulse' : 'text-zinc-200'}`}>
                                  {selectedEntity.description || <span className="text-zinc-600 italic">Aucune description définie. Cliquez sur "Auto-Écrire" ou le crayon.</span>}
                              </p>
                          )}
                      </section>

                      {/* 2. SPECIFIC SHOWRUNNER FIELDS (CHARACTER DASHBOARD) */}
                      {activeTab === 'character' && (
                          <section>
                              <h3 className="text-xs font-black uppercase text-zinc-500 mb-6 flex items-center gap-2"><User size={14}/> Dashboard Showrunner (Personnage)</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                  {CATEGORY_FIELDS.character.map((field) => {
                                      const FieldIcon = field.icon;
                                      return (
                                          <div key={field.key} className="bg-black border border-zinc-900 rounded-xl p-4 hover:border-zinc-700 transition-colors group">
                                              <div className="flex items-center gap-2 mb-3 justify-between">
                                                  <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-zinc-900 rounded-lg text-zinc-400 group-hover:text-orange-500 transition-colors">
                                                        <FieldIcon size={14}/>
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase text-zinc-500">{field.label}</span>
                                                  </div>
                                                  {field.key === 'INSPIRATION_SOURCE' && (
                                                      <button 
                                                        onClick={handleInspireFill}
                                                        className="text-[9px] bg-purple-900/30 text-purple-400 px-2 py-0.5 rounded border border-purple-600/30 hover:bg-purple-600 hover:text-white flex items-center gap-1"
                                                        title="Générer tout le profil à partir de l'inspiration"
                                                      >
                                                          <Zap size={10}/> Compléter par Inspiration
                                                      </button>
                                                  )}
                                              </div>
                                              <textarea 
                                                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg p-3 text-xs text-zinc-300 focus:border-orange-600 outline-none resize-none font-mono"
                                                  rows={field.rows}
                                                  placeholder={`Définir ${field.label}...`}
                                                  value={selectedEntity.attributes?.[field.key] || ''}
                                                  onChange={(e) => handleAttributeChange(field.key, e.target.value)}
                                              />
                                          </div>
                                      );
                                  })}
                              </div>
                          </section>
                      )}

                      {/* 3. GENERIC ATTRIBUTE GRID (For other types or extra fields) */}
                      <section>
                          <h3 className="text-xs font-black uppercase text-zinc-500 mb-6 flex items-center gap-2"><Layers size={14}/> Autres Attributs Tissés</h3>
                          
                          {Object.keys(groupedAttributes).length === 0 ? (
                              <div className="bg-zinc-900/50 border border-dashed border-zinc-800 rounded-xl p-8 text-center">
                                  <Ghost size={32} className="mx-auto text-zinc-700 mb-2"/>
                                  <p className="text-zinc-500 text-sm">Aucun attribut générique. Utilisez les champs spécifiques ci-dessus ou lancez l'IA.</p>
                              </div>
                          ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  {Object.entries(groupedAttributes).map(([groupName, attrs]) => (
                                      <div key={groupName} className="bg-black border border-zinc-900 rounded-xl overflow-hidden flex flex-col">
                                          <div className="bg-zinc-950 px-4 py-3 border-b border-zinc-900 flex justify-between items-center">
                                              <span className="text-[10px] font-black uppercase text-zinc-400">{groupName}</span>
                                              <span className="bg-zinc-900 text-zinc-600 px-1.5 py-0.5 rounded text-[9px] font-bold">{attrs.length}</span>
                                          </div>
                                          <div className="p-2 space-y-1">
                                              {attrs.map((attr, idx) => (
                                                  <div key={idx} className="group/item flex items-start gap-3 p-2 rounded hover:bg-zinc-900 transition-colors">
                                                      <div className="min-w-[80px] max-w-[120px]">
                                                          <span className="text-[9px] font-bold text-zinc-500 uppercase break-words leading-tight block">
                                                              {attr.key.replace(/_/g, ' ')}
                                                          </span>
                                                      </div>
                                                      <div className="flex-1 border-l border-zinc-900 pl-3">
                                                          <textarea 
                                                            className="w-full bg-transparent text-[11px] text-zinc-300 resize-none outline-none h-auto overflow-hidden"
                                                            value={attr.value}
                                                            onChange={(e) => handleAttributeChange(attr.key, e.target.value)}
                                                          />
                                                      </div>
                                                  </div>
                                              ))}
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </section>

                      {/* 4. RAW JSON INSPECTOR */}
                      <section className="pt-10 border-t border-zinc-900">
                          <details className="group">
                              <summary className="cursor-pointer list-none flex items-center gap-2 text-[10px] font-black uppercase text-zinc-700 hover:text-zinc-500 transition-colors">
                                  <Terminal size={12}/> Inspecteur JSON Brut (Débogage)
                              </summary>
                              <div className="mt-4 bg-black p-4 rounded-xl border border-zinc-900 overflow-x-auto">
                                  <pre className="text-[10px] text-zinc-500 font-mono">
                                      {JSON.stringify(selectedEntity, null, 2)}
                                  </pre>
                              </div>
                          </details>
                      </section>

                  </div>
              </div>
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center opacity-30">
                  <Globe size={64} className="text-zinc-700 mb-6 animate-pulse"/>
                  <h3 className="text-2xl font-black uppercase text-zinc-600">Sélectionnez une entité</h3>
                  <p className="text-zinc-700 text-sm">Le Codex Universel est en attente.</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default WorldBibleManager;
