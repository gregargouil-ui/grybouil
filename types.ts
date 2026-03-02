
export interface Episode {
  id: string;
  title: string;
  number: number;
  thumbnail: string;
  status: 'PUBLISHED' | 'DRAFT';
  duration: string;
  script: string;
  plans: any[];
  cartography: any[];
}

export interface Season {
  id: string;
  number: number;
  episodes: Episode[];
}

export interface Series {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  genre: string[];
  creatorId: string;
  isPublic: boolean;
  seasons: Season[];
  bible: {
    characters: any[];
    locations: any[];
    style: {
      palette: string[];
      dimensions: { width: number; height: number };
      mood: string;
    };
  };
  cartography: any[];
}

export interface Wallet {
  balance: number;
  currency: string;
  transactions: any[];
}

export interface GrybouilUser {
  id: string;
  name: string;
  avatar: string;
  myList: string[];
  wallet: Wallet;
}

export type EntityType = 
  | 'character' 
  | 'location' 
  | 'object' 
  | 'event'        // NEW: Timeline & Actions
  | 'style'        // NEW: Art Direction
  | 'sound'        // NEW: Audio & Sound
  | 'law'          // NEW: Logic & Universe
  | 'meta';        // NEW: Meta-Data

export type EntitySubCategory = 
  // CHARACTER
  | 'VISUAL_DNA' | 'PSYCHE' | 'SOCIAL' | 'VOCAL' | 'ACTING' | 'BACKSTORY' | 'INSPIRATION'
  // LOCATION
  | 'URBANISM' | 'ARCHITECTURE' | 'INTERIOR_ZONING' | 'FUNCTIONAL' | 'ATMOSPHERE' | 'OCCUPANTS'
  // OBJECT
  | 'PERSONAL_PROP' | 'STAGE_OBJ' | 'VEHICLE' | 'MACGUFFIN'
  // TIMELINE
  | 'SEQUENCE' | 'MAJOR_EVENT' | 'TIME_MGMT'
  // STYLE
  | 'COLOR_PALETTE' | 'CAMERA_RULES' | 'FASHION_BIBLE'
  // AUDIO
  | 'SOUNDSCAPE' | 'SOUNDTRACK'
  // LOGIC
  | 'PHYSICS' | 'FACTION' | 'GLOSSARY'
  // META
  | 'VALIDATION' | 'ORPHAN';

export type ProductionMode = 'video' | 'comic' | 'opentoonz';
export type ProductionStatus = 'PLANNED' | 'FRAMED' | 'RENDERED' | 'PUBLISHED';

export type TransitionType = 
  | 'PRINTER_SCAN' // Signature: Bruit imprimante + Balayage vertical
  | 'HARD_CUT'     // Rupture: Silence brutal ou Disque rayé
  | 'SPLIT_SCREEN' // Téléphone: Ligne noire épaisse
  | 'STANDARD_FADE';

export type EpisodeSegmentType = 'COLD_OPEN' | 'OPENING' | 'ACT_1' | 'ACT_2' | 'ACT_3' | 'TAG';

export type LinkType = 
  // --- 0. SYSTÈME & UNIFICATION ---
  | 'ENTITY_TYPE_DEF' 
  | 'ENTITY_MERGE_TARGET' 
  | 'ENTITY_GROUP_MEMBER' 
  | 'ATTRIBUTE_OWNER' 

  // --- HIERARCHIE & FACTIONS (TRI PRIMAIRE) ---
  | 'ROLE_ARCHETYPE'      // Hero, Shadow, Trickster, Herald
  | 'NODE_FACTION_MEMBER' // Police, Gang, Corporate, Freelance
  | 'RELATION_MASTER_OF'  // Dominant
  | 'RELATION_SERVANT_OF' // Soumis
  | 'RELATION_HIERARCHY_BOSS' // Le Chef (Auto-gen)
  | 'RELATION_COLLEAGUE_OF'

  // --- DYNAMIQUE SOCIALE (TRI SECONDAIRE) ---
  | 'RELATION_PARENT_OF'
  | 'RELATION_CHILD_OF'
  | 'RELATION_SIBLING_OF'
  | 'RELATION_MENTOR_OF'      // Transmission savoir
  | 'RELATION_PROTEGE_OF'     // Réception savoir
  | 'RELATION_FORMER_ALLY_OF' // Trahison potentielle
  | 'RELATION_SECRET_ALLIANCE'// Complot
  
  // --- TENSION DRAMATIQUE (TRI TERTIAIRE) ---
  | 'RELATION_RIVAL_OF'       // Compétition ouverte
  | 'RELATION_NEMESIS_OF'     // Ennemi mortel
  | 'RELATION_LOVER_OF'       // Romance active
  | 'RELATION_EX_LOVER_OF'    // Passif amoureux
  | 'RELATION_SECRET_CRUSH_ON'// Romance cachée
  | 'RELATION_DEBT_TO'        // Dette (Lien fort)
  | 'RELATION_TRUST_BROKEN_BY'// Rancune

  // --- PROCEDURAL LORE GENERATION (NEW) ---
  | 'LORE_WORKPLACE_OF'       // Mechanic -> Garage
  | 'LORE_REQUIRED_PROP'      // TV Host -> Micro
  | 'LORE_IMPLICIT_LOCATION'  // Police -> Commissariat
  | 'LORE_NARRATIVE_QUESTION' // "Qui est le traître ?"
  | 'STYLE_REFERENCE'         // "Rick & Morty style"

  // --- PSYCHOLOGIE & NARRATION (NOEUDS META) ---
  | 'PSYCH_OBSESSION_WITH'    // Focus mental
  | 'PSYCH_FEAR_OF'           // Phobie liée à une entité
  | 'PSYCH_ANCHOR_TO'         // Ce qui garde le perso sain d'esprit
  | 'NARRATIVE_FOIL_TO'       // Personnage miroir (Contraste)

  // --- I. ANALYSE LINGUISTIQUE (DÉCODAGE PUR) ---
  | 'LINGUISTIC_ANAPHORA' // Il -> John (Résolution pronom)
  | 'LINGUISTIC_MODAL' // Doit/Peut/Fait (Degré réalité)
  | 'LINGUISTIC_PASSIVE_VOICE' // Remise à l'endroit sujet/verbe
  | 'LINGUISTIC_IDIOM' // Coeur de pierre != Objet
  | 'LINGUISTIC_NEGATION' // Pas impossible -> Probable
  | 'LINGUISTIC_SPEECH_ACT' // Ordre, Menace, Question
  | 'LINGUISTIC_IMPLICIT_ACTION' // Composer -> Besoin Téléphone

  // --- II. CONTEXTE & "QUI SAIT QUOI" ---
  | 'CONTEXT_KNOWLEDGE_GAP' // X sait, Y ne sait pas
  | 'CONTEXT_POV' // Vue subjective / Focalisation
  | 'CONTEXT_LIE_DETECTION' // Dialogue != Fait (Menteur)
  | 'CONTEXT_SUBTEXT' // Silence, Non-dit, Hésitation
  | 'CONTEXT_TEMPORAL_ORDER' // Flashback, Simultané, Prolepse
  | 'CONTEXT_IRONY' // Contexte négatif + Dialogue positif

  // --- III. EMOTION & RELATION ---
  | 'EMOTION_INTENSITY' // Score 1-10
  | 'RELATION_PROXEMICS' // Distance (Intime, Sociale, Publique)
  | 'RELATION_EVOLUTION' // Changement d'état (Indifférence -> Curiosité)
  | 'RELATION_ALIAS_MERGE' // Surnom -> Identité
  | 'RELATION_DOMINANCE' // Qui mène la scène

  // --- IV. COHÉRENCE "IN-UNIVERSE" (DIEGESE) ---
  | 'CONSISTENCY_AVAILABILITY' // Objet présent dans la pièce ?
  | 'CONSISTENCY_CONSEQUENCE' // Action -> Réaction obligatoire
  | 'CONSISTENCY_ATMOSPHERE' // Météo persistante
  | 'CONSISTENCY_SOUND_SOURCE' // Origine du bruit
  | 'CONSISTENCY_CLOTHING' // Continuité tenue

  // --- V. CONTROLE QUALITE & PHYSIQUE NARRATIVE ---
  | 'QC_AMBIGUITY' // Double sens détecté
  | 'QC_MISSING_LOGIC' // Oubli (tasse qui disparaît)
  | 'QC_DESCRIPTIVE_DENSITY' // Trop vague
  | 'QC_CULTURAL_CHECK' // Cohérence culturelle
  | 'QC_META_BREAK' // Regard caméra / 4ème mur
  | 'PHYSICAL_OBJECT_PERSISTENCE' 
  | 'PHYSICAL_WEATHER_IMPACT' 
  | 'PHYSICAL_ACOUSTIC_REVERB' 
  | 'PHYSICAL_LIGHTING_DYNAMIC' 
  | 'PHYSICAL_CROWD_COLLISION' 
  | 'PHYSICAL_DECAY' 

  // --- VI. DIRECTOR & LIFE (V2000) ---
  | 'DIRECTOR_LENS_CHOICE'
  | 'DIRECTOR_LIGHTING_KELVIN'
  | 'DIRECTOR_IDLE_ANIMATION'
  | 'LIFE_HUNGER_TRIGGER'
  | 'LIFE_FATIGUE_IMPACT'
  | 'ASSET_WARDROBE_SELECTION'
  | 'ASSET_DECAY_LEVEL'

  // --- ARCHITECTE & PSYCH ---
  | 'ARCHITECT_INSTITUTIONAL_HIERARCHY' 
  | 'ARCHITECT_FLOW_DESTINATION' 
  | 'ARCHITECT_TEMPORAL_COHERENCE' 
  | 'ARCHITECT_FUNCTIONAL_CAPACITY' 
  | 'ARCHITECT_SIGNAGE_AUTO' 
  | 'SPATIAL_PARENT_LOCATION' 
  | 'SPATIAL_SUB_ZONE' 
  | 'SPATIAL_NEIGHBOR' 
  | 'PSYCH_ENERGY_LEVEL' 
  | 'PSYCH_ACTIVE_MEMORY' 

  // --- INNOVATIONS 49-57 (V4000) ---
  | 'RELATION_SYMMETRIC_INFERENCE' // 49. Analyse bidirectionnelle
  | 'TEMPORAL_RELATIVE_STAMP' // 50. Chrono-Stamp Relatif
  | 'LINGUISTIC_SERIES_LEXICON' // 51. Dictionnaire de Série
  | 'IDENTITY_CROSS_REFERENCE' // 52. Référence Croisée (Alias)
  | 'TEMPORAL_IMMUTABLE_FACT' // 53a. Fait Immuable
  | 'TEMPORAL_EPHEMERAL_STATE' // 53b. État Éphémère
  | 'NARRATIVE_CHEKHOV_SETUP' // 54. Fusil de Tchekhov (Anticipation)
  | 'ASSET_INSPIRATION_CHECK' // 55. Vérification Inspiration
  | 'FORENSIC_EVIDENCE_TAG' // 56. Preuve Forensique
  | 'LOGIC_TRIANGULATION' // 57. Triangulation 
  | 'RELATION_DYNAMIC_TRUST' 
  | 'PSYCH_SPEECH_TIC_TRIGGER' 
  | 'PSYCH_PHYSICAL_RESTRICTION' 

  // --- TRUTH & LEGACY ---
  | 'TRUTH_ISOLATED_REALITY' 
  | 'TRUTH_NON_LITERAL' 
  | 'TRUTH_CANON_ALERT' 
  | 'TRUTH_SOURCE_RELIABILITY' 
  | 'TRUTH_META_CONTEXT' 
  | 'PROD_LIP_SYNC' 
  | 'PROD_CAMERA_180_RULE' 
  | 'PROD_COLOR_GRADE_CONSISTENCY' 
  | 'PROD_BUBBLE_DENSITY' 
  | 'PROD_ASSET_LOD' 
  | 'STRUCTURAL_SCENE_START' | 'STRUCTURAL_SCENE_END' 
  | 'TIME_OF_DAY' | 'TIME_ELAPSED'
  | 'SEMANTIC_SUBJECT' | 'SEMANTIC_OBJECT_TARGET' | 'SEMANTIC_VERB_ACTION'
  | 'VISUAL_HEIGHT' | 'VISUAL_CLOTHING_TOP' | 'VISUAL_COLOR_THEME'
  | 'LOCATION_ATMOSPHERE' | 'LOCATION_LIGHTING'
  | 'OBJECT_STATE_CURRENT'

  // --- SPIDER PROTOCOL ---
  | 'SPIDER_GRAMMAR_DEF'
  | 'SPIDER_NARRATIVE_QUESTION'
  | 'SPIDER_VERIFICATION_RESULT';

export type AnnotationType = 'ENTITY' | 'MECHANICAL' | 'INSPIRATION' | 'CENSURE' | 'CONTEXT_DREAM' | 'CONTEXT_LIE';
export type SegmentationMethod = 'DOUBLE_NEWLINE' | 'CAPS_HEADER' | 'TOPIC_CHANGE' | 'BULLET_LIST' | 'EXPLICIT_MARKER' | 'UNKNOWN';
export type ProcessingStatus = 'PENDING' | 'WEAVING' | 'WOVEN' | 'VERIFYING' | 'VERIFIED';

export interface TextAnnotation {
  id: string;
  text: string;
  type: AnnotationType;
  targetName?: string;
  reason?: string;
}

export interface AnomalyReport {
  id: string;
  entityId: string;
  attribute: LinkType;
  oldValue: string;
  newValue: string;
  severity: 'LOW' | 'MEDIUM' | 'CRITICAL';
  status: 'DETECTED' | 'RESOLVED' | 'IGNORED';
  justification: string;
}

export interface AudioAsset {
  id: string;
  base64Data: string;
  speaker: string;
  duration: number;
}

export interface TruthVerdict {
  is_fact: boolean;
  context: 'REALITY' | 'DREAM' | 'LIE' | 'METAPHOR' | 'HYPOTHESIS' | 'FLASHBACK' | 'MODAL_POSSIBILITY';
  justification: string;
  trigger_word: string;
  intensity?: number;
}

export interface ForensicLink {
  source: string;
  target: string;
  type: LinkType;
  verdict: TruthVerdict;
  phrase_source: string;
  timestamp?: number; 
  attributes?: {
    confidence?: number;
    intensity?: number; // 1-10 (Emotion)
    reliability?: number; // 0-100 (Speaker)
    speech_act_type?: string; // Order, Question, etc.
    temporal_order?: 'BEFORE' | 'DURING' | 'AFTER';
    proxemics_distance?: 'INTIMATE' | 'PERSONAL' | 'SOCIAL' | 'PUBLIC';
    dominance_score?: number; // -1 (Submissive) to 1 (Dominant)
  };
}

export interface EphemeralEvent {
  id: string;
  targetId: string;
  type: 'STAIN' | 'DAMAGE' | 'HOLDING' | 'EMOTION_TMP' | 'POSITION';
  value: string;
  duration_scenes: number;
  scene_index_start: number;
}

export interface StructuralMetadata {
    method: SegmentationMethod;
    confidence: number;
    source_line_start: number;
    source_line_end: number;
    container_context?: string; // e.g. "Inside KITCHEN"
    focus_entity_id?: string; // NEW: Forces everything to relate to this entity
    focus_entity_name?: string; 
    focus_type?: 'CHARACTER' | 'SERIES_BIBLE'; // NEW
}

export interface FloatingFragment {
    id: string;
    text: string;
    possible_entities: string[];
    reason: string;
}

export interface ForensicSegment {
  id: string;
  text_chunk: string; // THIS IS NOW THE RAW VERBATIM TEXT
  summary?: string;   // NEW: Short description for the UI list
  entities_detected: string[];
  context_analysis: string;
  sedimentary_links: ForensicLink[];
  ephemeral_links: ForensicLink[];
  ephemeral_events: EphemeralEvent[];
  visual_x?: number;
  visual_y?: number;
  scene_index?: number;
  structural_meta?: StructuralMetadata;
  floating_fragments?: FloatingFragment[];
  processingStatus?: ProcessingStatus;
  localAnalysis?: any; // NEW: Result from LocalAnalysisEngine (NGP-OS)
}

export interface DirectorConfig {
    lens_mm: number; // 24, 35, 50, 85
    lighting_kelvin: number; // 2000 (Warm) to 8000 (Cold)
    acting_intensity: number; // 0 to 100
    cam_shake: number; // 0 to 100
    color_grade_preset?: string; // "Cyberpunk", "Noir", "Natural"
}

export interface ProductionShot {
  id: string;
  segmentId: string; 
  mode: ProductionMode;
  status: ProductionStatus; 
  transition_type?: TransitionType;
  episode_segment?: EpisodeSegmentType;
  description_visual: string;
  description_audio: string;
  director_config?: DirectorConfig;
  technical_links: {
    type: LinkType;
    value: string;
    details: string;
  }[];
  assets: {
    imageUrl?: string;
    videoUrl?: string; 
    layoutUrl?: string; 
    xsheetData?: any;
  };
}

export interface ScriptShot {
  id: string;
  index: number;
  timestamp: string;
  visual_description: string;
  image_prompt: string;
  animation_prompt: string;
  nexus_links: string[]; 
  dialogue: { speaker: string; text: string; audio_url?: string; };
  camera_config: { angle: string; lighting: string; lens: string; };
  frame_url?: string;
  absurdity_index?: number;
  duration: number; 
  transition: 'CUT' | 'FADE' | 'WIPE';
}

export interface EpisodeBible {
  id: string;
  title: string;
  active_events: EphemeralEvent[]; 
  temporary_entities: WorldEntity[]; 
}

export interface ShowrunnerConfig {
    visual_style: {
        line_art: string; // ex: "THICK BLACK"
        colors: string;   // ex: "HIGH SATURATION, CEL SHADED"
        backgrounds: string; // ex: "SIMPLIFIED"
    };
    transition_grammar: {
        printer_scan_trigger: string[];
        hard_cut_trigger: string[];
        split_screen_trigger: string[];
    };
    flow_chart: {
        cold_open_duration: string;
        act_structure: string[];
    };
}

export interface ScriptDoctorCritique {
    id: string;
    type: 'PACING' | 'PLOT_HOLE' | 'DIALOGUE_REDUNDANCY' | 'TONE_SHIFT';
    severity: 'LOW' | 'MEDIUM' | 'CRITICAL';
    message: string;
    suggestion: string;
    location_line?: number;
}

export interface BibleAuditResult {
  id: string;
  name: string;
  currentType: EntityType;
  suggestedType: EntityType;
  auditType: 'MISCLASSIFIED' | 'MISSING'; // NEW: To handle ghosts
  reason: string;
}

export interface WorldBible {
  entities: WorldEntity[];
  links: NeuralLink[];
  thoughts: NeuralThought[];
  anomalies: AnomalyReport[]; 
  script_doctor_reports?: ScriptDoctorCritique[];
  constitution: {
    global_style: string;
    forbidden_elements: string[];
    core_directives: string[];
  };
  showrunner_config: ShowrunnerConfig;
  lore_frozen: boolean;
  episode_bible: EpisodeBible; 
  config: { 
    mode: ProductionMode; 
    absurdityLevel: number; 
    globalStyle: string;
    fps: number;
    resolution: '720p' | '1080p';
  };
}

// SPIDER TYPES
export interface SpiderNode {
    id: string;
    type: 'SPIDER_HEAD' | 'GRAMMAR_DEF' | 'QUESTION_BUBBLE' | 'VERIFIED_ANSWER';
    x: number;
    y: number;
    label: string;
    detail?: string;
    status: 'PENDING' | 'PROCESSING' | 'RESOLVED';
    targetId?: string; // Link to segment or entity
}

export interface SpiderState {
    isActive: boolean;
    cursorIndex: number;
    nodes: SpiderNode[];
}

export interface ProductionScript {
  shots: ScriptShot[]; 
  production_shots: ProductionShot[]; 
  raw_text: string;
  chunks: { id: string, text: string, status: 'PENDING' | 'PROCESSED' }[];
  annotations: TextAnnotation[];
  forensic_analysis?: ForensicSegment[];
  spider_data?: SpiderState; // NEW: Persistence for Spider Protocol
}

export interface AssetRef360 {
    angle: 'FRONT' | 'SIDE' | 'BACK' | 'TOP_34';
    description: string;
    links_generated: { type: LinkType; value: string; }[];
    consistency_score: number;
    image_url?: string; 
}

export interface WardrobeOutfit {
    id: string;
    name: string;
    description: string;
    condition: 'NEW' | 'USED' | 'DAMAGED';
}

export interface LifeState {
    hunger: number; // 0-100 (100 is Starving)
    thirst: number; // 0-100
    fatigue: number; // 0-100
    stress: number; // 0-100
    last_meal_scene: number;
    current_outfit_id?: string;
}

export interface WorldEntity {
  id: string;
  type: EntityType;
  sub_category?: EntitySubCategory; // NEW V3000
  name: string;
  token: string;
  description: string;
  user_notes?: string; 
  avatar_url?: string;
  visual_seed: number;
  asset_factory: {
    seed: number;
    is_locked: boolean;
    reference_360: AssetRef360[];
  };
  life_state?: LifeState;
  wardrobe?: WardrobeOutfit[];
  attributes: Record<string, string>; 
  social_stats: {
    rank?: 'DOMINANT' | 'SOUMIS' | 'NEUTRE';
    alias?: string[];
    profession?: string;
    trauma?: string;
    hierarchy_role?: string;
    conflict_level?: number;
  };
  smart_rules: string[];
  relations: string[]; 
  is_fossilized: boolean;
  is_chekhov_gun: boolean;
}

export interface NeuralThought {
  id: string;
  timestamp: string;
  type: 'REFLEXION' | 'CONFIRMATION' | 'DOUBT' | 'VETO' | 'ANALYSIS';
  message: string;
  confidence: number;
}

export interface NeuralLink {
  id: string;
  sourceId: string; 
  targetId: string; 
  type: LinkType;
  reason: string;
  isLocked: boolean; 
}
