import React, { useState } from 'react';
import { 
  User, Sparkles, Zap, Palette, Smile, Shirt, 
  Ghost, Activity, Monitor, Box, Save, RefreshCw, Wand2 
} from 'lucide-react';
import { generatePersonaProfile, generatePersonaImage, PersonaInputs } from '../services/geminiService';
import { WorldEntity } from '../types';

// --- THE 100 IDEAS CATEGORIZED ---
const GENETIC_TRAITS = {
  "SPECIES_HYBRID": [
    "Hybridation Génétique (30% Loup)", "Squelette Modulable (Bras extra)", "Appendices (Queue/Cornes)", 
    "Symétrie Brisée", "Centaurification", "Centre de Gravité Décalé", "Être Inorganique (Objet Vivant)", 
    "Âge Non-Linéaire", "Métamorphose (Shapeshifter)", "Taille Extrême (Kaiju/Insecte)"
  ],
  "CARTOON_PHYSICS": [
    "Big Head Mode", "Effet Spaghetti", "Squash & Stretch", "Articulations Nouilles", 
    "Extrémités Surdimensionnées", "Physique de la Bedaine", "Torse en V Extrême", 
    "Aplatissement 2D", "Cou Télescopique", "Membres Détachables"
  ],
  "FACE_EXPRESSIONS": [
    "Yeux Exorbités (Bug-eyes)", "Mâchoire Tombante", "Sourcils Flottants", "Nez Farfelu (Pinocchio)", 
    "Dents Paramétrables", "Langue Physique", "Iris Personnalisables", "Oreilles Réactives", 
    "Menton Galoche", "Joues Gonflables"
  ],
  "VFX_EMOTIONS": [
    "Particules Émotion 3D", "Rougeur Instantanée", "Larmes Géysers", "Fumée de Colère", 
    "Ampoule d'Idée", "Contour Dynamique (Cel-shading)", "Lignes de Vitesse", "Ombre Indépendante", 
    "Blessures Cartoonesques", "Démembrement Comique"
  ],
  "MATERIALS": [
    "Pâte à Modeler (Claymation)", "Pelage Procédural", "Peau Translucide/Slime", "Plumage Réactif", 
    "Végétation Vivante", "Écailles Holographiques", "Peau 8-bit/Voxel", "Peinture Luminescente", 
    "Texture Croquis (Boiling)", "Texture Patchwork"
  ],
  "ACCESSORIES": [
    "Vêtements Adaptatifs", "Accessoires Surdimensionnés", "Poches Dimensionnelles", "Chapeaux Émotionnels", 
    "Lunettes Réflectives", "Capes à Vent", "Chaussures Sonores", "Armures Organiques", 
    "Prothèses Farfelues", "Maquillage Météo"
  ],
  "PERSONALITY": [
    "Backstory IA", "Relations Croisées", "Défaut Comique (Peau de Banane)", "Tic de Langage", 
    "Thème Musical Procédural", "Alignement Humeur", "Régime Alimentaire", "Némésis Auto", 
    "Voix Modulable", "Objet Fétiche"
  ],
  "ANIMATION": [
    "Démarche Unique", "Idle Unique", "Anticipation (Wind-up)", "Arrêt Dérapage", 
    "Physique Capillaire", "Ragdoll Cartoon", "Postures Signatures", "Clignotement Désynchronisé", 
    "Respiration Exagérée", "Transition Chute"
  ],
  "AI_META": [
    "Sketch-to-Character", "Prompt-to-Deformation", "Fusionneur (Breeding)", "Raconte-moi une blague", 
    "Randomizer Intelligent", "Export Spritesheets", "Upscaling Texture", "Directeur Artistique IA", 
    "Bake Déformations", "Export VTuber"
  ],
  "ENVIRONMENT": [
    "Mode Diorama", "Testeur de Gag (Enclume)", "Générateur Piédestal", "Éclairage Mood", 
    "Caméra Fish-eye", "Machine à Vent", "Filtres Rendu", "Photobooth IA", 
    "Testeur Squish", "Réinitialisation Explosive"
  ]
};

interface PersonaForgeProps {
  onSaveEntity: (entity: WorldEntity) => void;
}

export default function PersonaForge({ onSaveEntity }: PersonaForgeProps) {
  // FORM STATE
  const [name, setName] = useState("");
  const [archetype, setArchetype] = useState("");
  const [visualPrompt, setVisualPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  
  // GENERATION STATE
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedProfile, setGeneratedProfile] = useState<any>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  // UI STATE
  const [activeTab, setActiveTab] = useState<keyof typeof GENETIC_TRAITS>("SPECIES_HYBRID");

  const toggleTrait = (trait: string) => {
    setSelectedTraits(prev => 
      prev.includes(trait) ? prev.filter(t => t !== trait) : [...prev, trait]
    );
  };

  const handleGenerate = async () => {
    if (!name || !archetype) {
        alert("Nom et Archétype requis !");
        return;
    }
    setIsGenerating(true);
    
    // 1. Generate Text Profile
    const inputs: PersonaInputs = {
        name, archetype, visualPrompt, systemPrompt, modifiers: selectedTraits
    };
    
    const profile = await generatePersonaProfile(inputs);
    if (profile) {
        setGeneratedProfile(profile);
        
        // 2. Generate Image
        if (profile.image_generation_prompt) {
            const image = await generatePersonaImage(profile.image_generation_prompt);
            setGeneratedImage(image);
        }
    }
    
    setIsGenerating(false);
  };

  const handleSave = () => {
      if (!generatedProfile) return;
      
      const newEntity: WorldEntity = {
          id: `persona_${Date.now()}`,
          type: 'character',
          name: generatedProfile.name || name,
          token: `@${(generatedProfile.name || name).replace(/\s/g, '_').toUpperCase()}`,
          description: generatedProfile.backstory || "Généré par Persona Forge",
          attributes: {
              ...(generatedProfile.attributes || {}),
              "ARCHETYPE": generatedProfile.archetype || archetype,
              "VISUAL_PROMPT": generatedProfile.image_generation_prompt,
              "GENETIC_TRAITS": selectedTraits.join(', ')
          },
          avatar_url: generatedImage || undefined,
          visual_seed: Math.floor(Math.random() * 1000),
          asset_factory: { is_locked: false, reference_360: [], seed: 1 },
          social_stats: {}, smart_rules: [], relations: [], is_fossilized: false, is_chekhov_gun: false
      };
      
      onSaveEntity(newEntity);
      alert("Personnage sauvegardé dans la Bible !");
  };

  return (
    <div className="flex h-full bg-[#0a0a0a] text-zinc-100 overflow-hidden">
      
      {/* LEFT: PREVIEW & ACTIONS */}
      <div className="w-1/3 border-r border-zinc-800 p-6 flex flex-col items-center gap-6 bg-zinc-950/50">
        <div className="w-full aspect-[3/4] bg-black rounded-2xl border-2 border-zinc-800 shadow-2xl relative overflow-hidden group">
            {generatedImage ? (
                <img src={generatedImage} alt="Persona" className="w-full h-full object-cover" />
            ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-700 gap-4">
                    <User size={64} strokeWidth={1} />
                    <p className="text-xs uppercase tracking-widest">Aucun Persona Généré</p>
                </div>
            )}
            
            {isGenerating && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
                    <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"/>
                    <p className="text-orange-500 font-black uppercase tracking-widest animate-pulse">Génération Génétique...</p>
                </div>
            )}
        </div>

        <div className="w-full flex gap-4">
            <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 py-4 bg-orange-600 hover:bg-orange-500 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-orange-900/20 flex items-center justify-center gap-2 transition-all"
            >
                <Wand2 size={20} /> Générer Persona
            </button>
            <button 
                onClick={handleSave}
                disabled={!generatedProfile}
                className="px-6 py-4 bg-zinc-800 hover:bg-green-600 text-zinc-400 hover:text-white font-bold rounded-xl transition-all disabled:opacity-50"
            >
                <Save size={20} />
            </button>
        </div>

        {generatedProfile && (
            <div className="w-full bg-zinc-900/50 p-4 rounded-xl border border-zinc-800 text-xs space-y-2 overflow-y-auto max-h-[300px]">
                <h3 className="font-bold text-orange-400 uppercase mb-2">Fiche Technique</h3>
                <p><span className="text-zinc-500">Nom:</span> {generatedProfile.name}</p>
                <p><span className="text-zinc-500">Archétype:</span> {generatedProfile.archetype}</p>
                <div className="border-t border-zinc-800 my-2 pt-2">
                    <span className="text-zinc-500 block mb-1">Backstory:</span>
                    <p className="italic text-zinc-400">{generatedProfile.backstory}</p>
                </div>
                <div className="border-t border-zinc-800 my-2 pt-2">
                    <span className="text-zinc-500 block mb-1">Attributs:</span>
                    <ul className="list-disc pl-4 text-zinc-400">
                        {Object.entries(generatedProfile.attributes || {}).map(([k, v]) => (
                            <li key={k}><span className="text-zinc-500 text-[10px]">{k}:</span> {String(v)}</li>
                        ))}
                    </ul>
                </div>
            </div>
        )}
      </div>

      {/* RIGHT: CONFIGURATION */}
      <div className="flex-1 flex flex-col">
        
        {/* TOP FORM */}
        <div className="p-8 grid grid-cols-2 gap-8 h-1/2 overflow-y-auto">
            <div className="space-y-6">
                <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block">Identité</label>
                    <input 
                        type="text" 
                        placeholder="Nom (ex: Jayla Kha)" 
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-lg font-bold focus:border-orange-500 outline-none transition-colors"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block">Archétype / Titre</label>
                    <input 
                        type="text" 
                        placeholder="ex: La meilleure amie de tout le monde" 
                        value={archetype}
                        onChange={e => setArchetype(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 focus:border-orange-500 outline-none transition-colors"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block">Rôle / System Prompt</label>
                    <textarea 
                        placeholder="Une personne déterminée et ambitieuse..." 
                        value={systemPrompt}
                        onChange={e => setSystemPrompt(e.target.value)}
                        className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm focus:border-orange-500 outline-none resize-none transition-colors"
                    />
                </div>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block">Apparence (Visual Prompt)</label>
                    <textarea 
                        placeholder="ex: Purple top and jeans, neon sneakers..." 
                        value={visualPrompt}
                        onChange={e => setVisualPrompt(e.target.value)}
                        className="w-full h-40 bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm focus:border-orange-500 outline-none resize-none transition-colors"
                    />
                </div>
                
                <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800 flex items-center justify-between">
                    <div>
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">Synthèse Vocale</label>
                        <p className="text-xs text-zinc-400 mt-1">Génération auto basée sur l'archétype</p>
                    </div>
                    <button className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs font-bold uppercase transition-colors">
                        Preview Voice
                    </button>
                </div>
            </div>
        </div>

        {/* BOTTOM: GENETIC LAB (TABS) */}
        <div className="flex-1 bg-zinc-950 border-t border-zinc-900 flex flex-col">
            <div className="flex items-center gap-1 p-2 border-b border-zinc-900 overflow-x-auto no-scrollbar">
                <TabButton icon={Dna} label="Espèces" active={activeTab === "SPECIES_HYBRID"} onClick={() => setActiveTab("SPECIES_HYBRID")} />
                <TabButton icon={Ghost} label="Cartoon" active={activeTab === "CARTOON_PHYSICS"} onClick={() => setActiveTab("CARTOON_PHYSICS")} />
                <TabButton icon={Smile} label="Visage" active={activeTab === "FACE_EXPRESSIONS"} onClick={() => setActiveTab("FACE_EXPRESSIONS")} />
                <TabButton icon={Sparkles} label="VFX" active={activeTab === "VFX_EMOTIONS"} onClick={() => setActiveTab("VFX_EMOTIONS")} />
                <TabButton icon={Box} label="Matières" active={activeTab === "MATERIALS"} onClick={() => setActiveTab("MATERIALS")} />
                <TabButton icon={Shirt} label="Accessoires" active={activeTab === "ACCESSORIES"} onClick={() => setActiveTab("ACCESSORIES")} />
                <TabButton icon={User} label="Perso" active={activeTab === "PERSONALITY"} onClick={() => setActiveTab("PERSONALITY")} />
                <TabButton icon={Activity} label="Anim" active={activeTab === "ANIMATION"} onClick={() => setActiveTab("ANIMATION")} />
                <TabButton icon={Monitor} label="Meta" active={activeTab === "AI_META"} onClick={() => setActiveTab("AI_META")} />
                <TabButton icon={Palette} label="Décors" active={activeTab === "ENVIRONMENT"} onClick={() => setActiveTab("ENVIRONMENT")} />
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
                <div className="grid grid-cols-3 gap-4">
                    {GENETIC_TRAITS[activeTab].map((trait, i) => (
                        <button 
                            key={i}
                            onClick={() => toggleTrait(trait)}
                            className={`p-4 rounded-xl text-left text-xs font-bold transition-all border ${
                                selectedTraits.includes(trait) 
                                ? 'bg-orange-600/20 border-orange-500 text-orange-200' 
                                : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'
                            }`}
                        >
                            {trait}
                        </button>
                    ))}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}

const TabButton = ({ icon: Icon, label, active, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-3 rounded-lg text-xs font-bold uppercase transition-all whitespace-nowrap ${
            active ? 'bg-zinc-800 text-white shadow-inner' : 'text-zinc-600 hover:text-zinc-400'
        }`}
    >
        <Icon size={14} /> {label}
    </button>
);

function Dna(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="M17 12a5.73 5.73 0 0 0-5.73-5.73"/><path d="M12 17.73A5.73 5.73 0 0 0 17.73 12"/></svg>
    )
}
