
import { GoogleGenAI, Type, Modality, Schema } from "@google/genai";
import { WorldBible, ScriptShot, WorldEntity, NeuralLink, NeuralThought, LinkType, TextAnnotation, ForensicSegment, ProductionMode, ProductionShot, AssetRef360, AnomalyReport, ScriptDoctorCritique, DirectorConfig, LifeState, EntitySubCategory, BibleAuditResult, EntityType, ForensicLink } from "../types";

// Robust JSON Parsing Helper
const safeJsonParse = (text: string | undefined, defaultReturn: any = {}): any => {
  if (!text) return defaultReturn;
  
  // 1. Remove Markdown Code Blocks
  const cleaned = text.trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '');

  // 2. Try direct parse
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // 3. If fail, try to extract JSON object or array
    const firstOpenBrace = cleaned.indexOf('{');
    const firstOpenBracket = cleaned.indexOf('[');
    let start = -1;
    let end = -1;

    // Determine if we are looking for an object or array based on what comes first
    if (firstOpenBrace !== -1 && (firstOpenBracket === -1 || firstOpenBrace < firstOpenBracket)) {
        start = firstOpenBrace;
        end = cleaned.lastIndexOf('}');
    } else if (firstOpenBracket !== -1) {
        start = firstOpenBracket;
        end = cleaned.lastIndexOf(']');
    }

    if (start !== -1 && end !== -1) {
        try {
            const extracted = cleaned.substring(start, end + 1);
            return JSON.parse(extracted);
        } catch (e2) {
            console.warn("Deep extraction parse failed:", e2);
        }
    }
    
    console.error("JSON Parse failed completely for text:", text.substring(0, 100) + "...");
    return defaultReturn;
  }
};

// Legacy cleanJson for array compatibility (wraps logic)
const cleanJson = (text: string | undefined): any[] => {
    const result = safeJsonParse(text, []);
    return Array.isArray(result) ? result : [];
};

// --- RETRY HELPER FOR 503/429 ERRORS ---
const callWithRetry = async (apiCall: () => Promise<any>, retries = 5, initialDelay = 5000) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await apiCall();
    } catch (error: any) {
      const isUnavailable = error?.status === 503 || error?.code === 503 || (error?.message && error.message.includes('503'));
      const isThrottled = error?.status === 429 || error?.code === 429 || (error?.message && error.message.includes('429'));
      
      if ((isUnavailable || isThrottled) && i < retries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.warn(`Gemini API Busy/Unavailable (Attempt ${i + 1}/${retries}). Retrying in ${delay}ms...`, error.message);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
};

export const generateDialogueAudio = async (text: string, speaker: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const voiceName = speaker.toLowerCase().includes('alex') ? 'Kore' : 'Puck';
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say with character emotion: ${text}` }] }],
        config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
        },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  } catch (e) { return ""; }
};

export const analyzeArchitectNote = async (entity: WorldEntity, note: string): Promise<Record<string, string>> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `
        TU ES L'INTERPRÈTE DE L'ARCHITECTE V1200.
        Mission : Convertir une "Note Manuelle" en attributs techniques structurés.
        Entité : ${entity.name} (${entity.type}).
        Note : "${note}"
        FORMAT JSON : [{"key": "LINK_TYPE", "value": "valeur"}]
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: "Convertis.",
            config: { systemInstruction, responseMimeType: "application/json" }
        });
        const result = safeJsonParse(response.text, []);
        const attributes: Record<string, string> = {};
        if (Array.isArray(result)) {
            result.forEach((item: any) => { if (item.key && item.value) attributes[item.key] = item.value; });
        }
        return attributes;
    } catch (e) { return {}; }
};

export const generateEntityDescription = async (entity: WorldEntity, styleContext: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Detect empty entities to trigger "Invention Mode"
    const hasAttributes = Object.keys(entity.attributes || {}).length > 0;
    const attributesContext = hasAttributes ? JSON.stringify(entity.attributes) : "AUCUNE DONNÉE TECHNIQUE - MODE INVENTION TOTAL REQUIS.";

    const systemInstruction = `
        TU ES LE SHOWRUNNER V3000 (MODULE BIOGRAPHIE FORCÉE).
        TA MISSION : ÉCRIRE UNE DESCRIPTION NARRATIVE DENSE (3-4 PHRASES) POUR UNE ENTITÉ.
        
        CONTEXTE :
        - NOM : ${entity.name}
        - TYPE : ${entity.type}
        - STYLE : ${styleContext}
        - DONNÉES TECHNIQUES : ${attributesContext}
        
        INSTRUCTIONS OBLIGATOIRES (FORCE BRUTE) :
        1. Tu NE DOIS JAMAIS RENVOYER DU VIDE ou dire que tu ne peux pas.
        2. Si tu n'as pas de données, TU DOIS INVENTER une histoire, une apparence et une personnalité cohérente avec le Nom. SOIS CRÉATIF.
        3. Si c'est un personnage, décris son look, son caractère et son rôle.
        4. Si c'est un lieu, décris l'ambiance et l'architecture.
        5. Ton : Professionnel, Scénaristique, Evocateur.
        
        FORMAT : Texte brut uniquement (Un paragraphe dense).
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-pro-preview', 
            contents: `ÉCRIS LA DESCRIPTION DE "${entity.name}" MAINTENANT. SI PAS D'INFOS, INVENTE !`,
            config: { systemInstruction, temperature: 0.8 }
        }));
        const text = response.text?.trim();
        if (!text) return `Description générée par défaut pour ${entity.name} (Erreur IA).`;
        return text;
    } catch (e) {
        console.error("API Error in generateEntityDescription", e);
        return `Impossible de générer la description pour ${entity.name}.`;
    }
};

// --- NEW MEGA FUNCTION: HARMONIZE BIBLE WITH CARTOGRAPHY ---
export const harmonizeBibleWithCartography = async (entities: WorldEntity[], segments: ForensicSegment[]): Promise<{updatedEntities: WorldEntity[], removedIds: string[]}> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // 1. AGGREGATE FORENSIC DATA
    const entityDossiers: Record<string, string[]> = {};
    const mentionedNames = new Set<string>();

    segments.forEach(seg => {
        (seg.sedimentary_links || []).forEach(link => {
            const source = link.source;
            const target = link.target;
            mentionedNames.add(source);
            mentionedNames.add(target);

            // Add evidence to source
            if (!entityDossiers[source]) entityDossiers[source] = [];
            entityDossiers[source].push(`ACTION: ${link.type} vers ${target} (Preuve: "${link.phrase_source}")`);

            // Add evidence to target (passive)
            if (!entityDossiers[target]) entityDossiers[target] = [];
            entityDossiers[target].push(`PASSIF: Reçoit ${link.type} de ${source}`);
        });
    });

    // 2. BATCH ANALYSIS
    // We process entities in chunks to avoid context limits
    const CHUNK_SIZE = 5;
    let finalEntities: WorldEntity[] = [];
    const allRemovedIds: string[] = [];

    // Process chunk by chunk
    for (let i = 0; i < entities.length; i += CHUNK_SIZE) {
        const chunk = entities.slice(i, i + CHUNK_SIZE);
        
        const entitiesToAudit = chunk.map(e => ({
            id: e.id,
            name: e.name,
            type: e.type,
            current_desc: e.description?.substring(0, 50) + "...",
            forensic_evidence: entityDossiers[e.name] ? entityDossiers[e.name].slice(0, 5).join(" | ") : "AUCUNE PREUVE DANS L'ANALYSE",
            attributes: JSON.stringify(e.attributes)
        }));

        const systemInstruction = `
            TU ES "THE GREAT FILTER V9000".
            TA MISSION : NETTOYER ET COMPLÉTER LA BIBLE EN TE BASANT SUR LA CARTOGRAPHIE (PREUVES).

            RÈGLES ABSOLUES :
            1. DETECTION PARASITES (REMOVE) : Si une entité n'a "AUCUNE PREUVE DANS L'ANALYSE" ET que son nom ou ses attributs suggèrent qu'elle est juste une "Inspiration", "Acteur", "Référence" (ex: Soraya, Batman, Brad Pitt), TU DOIS DEMANDER SA SUPPRESSION.
            2. REMPLISSAGE FORCÉ (UPDATE) : Si une entité a des preuves (forensic_evidence), tu DOIS réécrire sa description pour inclure ces faits.
               - Ex: Si preuve = "John frappe Alex", la description DOIT dire "Personnage violent qui a agressé Alex."
            3. CONSISTANCE : La description doit être cohérente avec les attributs existants.

            INPUT JSON : Liste des entités.
            OUTPUT JSON : 
            [
                {
                    "id": "id_entité",
                    "action": "KEEP" | "REMOVE" | "UPDATE",
                    "new_description": "Nouvelle description OBLIGATOIRE si UPDATE (complète et justifiée par les preuves)",
                    "reason": "Pourquoi on garde/supprime ?"
                }
            ]
        `;

        try {
            const response = await callWithRetry(() => ai.models.generateContent({
                model: 'gemini-3-pro-preview',
                contents: `ANALYSE ET HARMONISE CE LOT D'ENTITÉS :\n${JSON.stringify(entitiesToAudit)}`,
                config: { systemInstruction, responseMimeType: "application/json" }
            }));

            const decisions = cleanJson(response.text);
            
            chunk.forEach(ent => {
                const decision = decisions.find((d: any) => d.id === ent.id);
                
                if (!decision) {
                    finalEntities.push(ent); // Keep by default
                    return;
                }

                if (decision.action === 'REMOVE') {
                    allRemovedIds.push(ent.id);
                } else {
                    // UPDATE or KEEP
                    let newDesc = ent.description;
                    
                    // Force update if explicitly requested OR if description is weak/missing
                    const isDescriptionWeak = !newDesc || newDesc.length < 50 || newDesc.includes("Entité détectée");
                    
                    if ((decision.action === 'UPDATE' || isDescriptionWeak) && decision.new_description) {
                        newDesc = decision.new_description;
                    }

                    if (isDescriptionWeak && (!newDesc || newDesc.length < 50)) {
                         newDesc = `Entité validée. ${decision.reason || ''}`;
                    }

                    finalEntities.push({
                        ...ent,
                        description: newDesc
                    });
                }
            });

        } catch (e) {
            console.error("Harmonization Chunk Failed", e);
            finalEntities = [...finalEntities, ...chunk]; // Fallback keep
        }
    }

    return { updatedEntities: finalEntities, removedIds: allRemovedIds };
};

export const runScriptDoctor = async (scriptText: string): Promise<ScriptDoctorCritique[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `
        TU ES "LE SCRIPT DOCTOR V2000". CRITIQUE IMPITOYABLE.
        Mission: Scanner le texte pour trouver des problèmes de rythme, des incohérences ou des dialogues faibles.
        
        CATÉGORIES :
        - PACING: Trop lent, trop rapide.
        - PLOT_HOLE: Contradiction logique.
        - DIALOGUE_REDUNDANCY: "Bonjour", "Salut", "Ca va ?" (Couper le gras).
        - TONE_SHIFT: Passage brutal Comédie -> Drame sans transition.

        FORMAT JSON : 
        [
          {
            "id": "critique_1",
            "type": "PACING",
            "severity": "MEDIUM",
            "message": "Le dialogue s'étire ici.",
            "suggestion": "Couper les répliques 3 à 5.",
            "location_line": 12
          }
        ]
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `CRITIQUE CE SCRIPT :\n${scriptText}`,
            config: { systemInstruction, responseMimeType: "application/json" }
        });
        return cleanJson(response.text);
    } catch (e) { return []; }
};

export const calculateLifeState = async (entity: WorldEntity, recentEvents: string[]): Promise<LifeState> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Simulate Life Calculation based on text events
    const systemInstruction = `
       TU ES LE MOTEUR DE VIE "SIMS V2000".
       Personnage : ${entity.name}.
       État actuel : Hunger=${entity.life_state?.hunger || 0}, Stress=${entity.life_state?.stress || 0}.
       Événements récents : ${recentEvents.join(", ")}.
       
       RÈGLES :
       - Si pas mangé -> Hunger +20.
       - Si combat/fuite -> Fatigue +30, Stress +20.
       - Si repos -> Fatigue -50.
       
       FORMAT JSON : { "hunger": 50, "thirst": 10, "fatigue": 20, "stress": 5, "last_meal_scene": 0 }
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: "Mise à jour vitale.",
            config: { systemInstruction, responseMimeType: "application/json" }
        });
        const data = safeJsonParse(response.text);
        return {
            hunger: data.hunger || 0,
            thirst: data.thirst || 0,
            fatigue: data.fatigue || 0,
            stress: data.stress || 0,
            last_meal_scene: data.last_meal_scene || 0
        };
    } catch (e) { 
        return entity.life_state || { hunger: 0, thirst: 0, fatigue: 0, stress: 0, last_meal_scene: 0 }; 
    }
};

// --- NEW FUNCTION: COMPLETE FROM INSPIRATION ---
export const extrapolateProfileFromInspiration = async (entity: WorldEntity, inspiration: string, styleContext: string): Promise<Record<string, string>> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const systemInstruction = `
        TU ES UN "GENETIC DESIGNER" NARATIF.
        TA MISSION : DÉDUIRE TOUT UN PROFIL DE PERSONNAGE À PARTIR D'UNE SEULE "GRAINE" (INSPIRATION).
        
        PERSONNAGE : ${entity.name} (${entity.type})
        GRAINE D'INSPIRATION : "${inspiration}"
        STYLE GLOBAL : ${styleContext}

        INSTRUCTIONS:
        1. ANALYSE l'inspiration (ex: si "Mélange Batman/Joker" -> Sombre, Riche, mais Psychotique et Coloré).
        2. DÉDUIS logiquement les autres champs. Ne demande pas, IMPLOSE l'idée.
        3. TU DOIS OBLIGATOIREMENT REMPLIR "ENTITY_DESCRIPTION" avec un résumé complet du personnage.

        FORMAT JSON STRICT : 
        [
            {"key": "VISUAL_DNA", "value": "..."},
            {"key": "PSYCH_PROFILE", "value": "..."},
            {"key": "PERSONALITY_CORE", "value": "..."},
            {"key": "VOICE_TICS", "value": "..."},
            {"key": "JOB_TITLE", "value": "..."},
            {"key": "ENTITY_DESCRIPTION", "value": "Description complète et détaillée ici..."}
        ]
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `EXTRAPOLE LE PROFIL DE ${entity.name} BASÉ SUR L'INSPIRATION "${inspiration}".`,
            config: { systemInstruction, responseMimeType: "application/json", temperature: 0.9 }
        }));
        const result = safeJsonParse(response.text, []);
        const attributes: Record<string, string> = {};
        if (Array.isArray(result)) {
            result.forEach((item: any) => { if (item.key && item.value) attributes[item.key] = item.value; });
        }
        return attributes;
    } catch (e) { return {}; }
};

export const expandEntityProfile = async (entity: WorldEntity, styleContext: string, targetSubCategory?: EntitySubCategory): Promise<Record<string, string>> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // INJECT EXISTING ATTRIBUTES TO FORCE CONTINUITY
    const existingAttrs = Object.entries(entity.attributes || {})
        .map(([k, v]) => `[${k}]: ${v}`)
        .join('\n');

    const systemInstruction = `
        TU ES LE SHOWRUNNER V3000.
        TA MISSION: CRÉER LA FICHE PERSONNAGE COMPLETE (BIBLE).
        Contexte Global : ${styleContext}.
        Personnage : ${entity.name} (${entity.type}).
        
        !!! BASE DE DONNÉES EXISTANTE (TU DOIS T'Y CONFORMER) !!!
        ${existingAttrs || "Aucune donnée préalable."}
        
        TU DOIS IMPÉRATIVEMENT REMPLIR LES CHAMPS SUIVANTS EN FRANÇAIS ET DE MANIÈRE DÉTAILLÉE :

        1. VISUAL_DNA: Physique, vêtements, allure. (Si des attributs visuels existent déjà ci-dessus, étoffe-les, ne les contredis pas).
        2. PSYCH_PROFILE: Mental, névroses, obsessions.
        3. PERSONALITY_CORE: Trait principal (ex: Cynique, Naïf).
        4. VOICE_TICS: Façon de parler, expressions favorites.
        5. HUMOR_STYLE: Sarcasme, Slapstick, Deadpan ?
        6. RUNNING_GAGS: Comique de répétition potentiel.
        7. INSPIRATION_SOURCE: Personnages existants (ex: "Mix entre Rick Sanchez et BoJack").
        8. SOCIAL_NETWORK: Ses amis, ennemis, famille. (Utilise les relations existantes si connues).
        9. NARRATIVE_ROLE: Protagoniste, Antagoniste, Comic Relief ?
        10. JOB_TITLE: Métier officiel.
        11. STORYBOARD_NOTES: Comment le cadrer/dessiner ?
        
        FORMAT JSON STRICT : 
        [
            {"key": "VISUAL_DNA", "value": "..."},
            {"key": "PSYCH_PROFILE", "value": "..."},
            {"key": "PERSONALITY_CORE", "value": "..."},
            {"key": "VOICE_TICS", "value": "..."},
            {"key": "HUMOR_STYLE", "value": "..."},
            {"key": "RUNNING_GAGS", "value": "..."},
            {"key": "INSPIRATION_SOURCE", "value": "..."},
            {"key": "SOCIAL_NETWORK", "value": "..."},
            {"key": "NARRATIVE_ROLE", "value": "..."},
            {"key": "JOB_TITLE", "value": "..."},
            {"key": "STORYBOARD_NOTES", "value": "..."},
            {"key": "ENTITY_DESCRIPTION", "value": "Résumé narratif complet..."}
        ]
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `COMPLÈTE LA FICHE SHOWRUNNER POUR ${entity.name} MAINTENANT.`,
            config: { systemInstruction, responseMimeType: "application/json", temperature: 0.8 }
        }));
        const result = safeJsonParse(response.text, []);
        const attributes: Record<string, string> = {};
        if (Array.isArray(result)) {
            result.forEach((item: any) => { if (item.key && item.value) attributes[item.key] = item.value; });
        }
        return attributes;
    } catch (e) { return {}; }
};

export const auditBibleClassification = async (entities: WorldEntity[], rawScriptText?: string): Promise<BibleAuditResult[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // 1. Gather all "Meta" values from existing entities to prevent ghosting
    const allAttributeValues = new Set<string>();
    entities.forEach(e => {
        Object.values(e.attributes).forEach(val => {
            if (typeof val === 'string') allAttributeValues.add(val.toLowerCase());
        });
        if (e.attributes['INSPIRATION_SOURCE']) {
             // Split complex strings "Mix of Batman and Joker" -> "Batman", "Joker"
             e.attributes['INSPIRATION_SOURCE'].split(/[\s,]+/).forEach(part => allAttributeValues.add(part.toLowerCase()));
        }
    });

    // Prepare simplified list to save token usage
    const simplifiedList = entities.map(e => ({ id: e.id, name: e.name, type: e.type, description: e.description?.substring(0, 50) }));
    
    const scriptContext = rawScriptText ? rawScriptText.substring(0, 30000) : "PAS DE SCRIPT FOURNI";

    const systemInstruction = `
        TU ES L'AUDITEUR DE LA BIBLE NARRATIVE (V400).
        TA MISSION : GARANTIR LA PROPRETÉ DE LA BASE DE DONNÉES.
        
        RÈGLE D'OR (ANTI-GHOSTING & REMOVE) :
        1. Tu ne dois JAMAIS suggérer de créer une entité si elle est déjà mentionnée comme "Inspiration" ou "Attribut".
        2. SI une entité existante semble n'être qu'une référence (ex: "Soraya" qui n'est que l'inspiration de Zora), tu DOIS renvoyer auditType: "REMOVE".
        
        LISTE DES VALEURS DÉJÀ UTILISÉES COMME ATTRIBUTS (NE PAS CRÉER D'ENTITÉ POUR ELLES, VOIRE SUPPRIMER) :
        ${JSON.stringify(Array.from(allAttributeValues).slice(0, 100))}...

        TACHE 1 : DÉTECTER LES ERREURS (MISCLASSIFIED) ou PARASITES (REMOVE).
        TACHE 2 : DÉTECTER LES VRAIS MANQUANTS (MISSING) DANS LE SCRIPT.
        
        FORMAT JSON STRICT :
        [
            { "id": "id_entity_ou_new", "name": "Nom", "currentType": "mauvais_type_ou_null", "suggestedType": "bon_type", "auditType": "MISCLASSIFIED" | "MISSING" | "REMOVE", "reason": "Explication courte" }
        ]
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview', // Fast
            contents: `SCRIPT:\n${scriptContext}\n\nENTITÉS EXISTANTES:\n${JSON.stringify(simplifiedList)}`,
            config: { systemInstruction, responseMimeType: "application/json" }
        }));
        const results = cleanJson(response.text);
        return results.map((r: any) => ({
            ...r,
            id: r.id || `ghost_${Math.random().toString(36).substr(2, 9)}`,
            auditType: r.auditType || 'MISCLASSIFIED'
        }));
    } catch (e) {
        console.error("Audit failed", e);
        return [];
    }
};

export const analyzeSpiderWord = async (word: string, context: string): Promise<{grammar: string, question: string}> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `
        SPIDER PROTOCOL V1.0.
        Mot cible: "${word}".
        Contexte: "${context.substring(0, 100)}...".
        
        Tâche 1: Grammaire précise (ex: Lieu, Fonction, Objet).
        Tâche 2: Question narrative critique (ex: "Qui dirige ce lieu ?", "A qui appartient cet objet ?").
        
        FORMAT JSON: { "grammar": "...", "question": "..." }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: "Scan.",
            config: { systemInstruction, responseMimeType: "application/json" }
        });
        const data = safeJsonParse(response.text);
        return { grammar: data.grammar || 'Mot Inconnu', question: data.question || 'Pertinence ?' };
    } catch (e) {
        return { grammar: 'Analyse échouée', question: '...' };
    }
};

const addLineNumbers = (text: string): string => {
    return text.split('\n').map((line, i) => `${i+1}| ${line}`).join('\n');
};

// --- ETAPE 1: SEGMENTATION STRUCTURELLE (RAW COPY PASTE) ---
export const fetchWordDefinition = async (word: string): Promise<any> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `
        TU ES L'OMNI-CODEX UNIVERSEL.
        TA MISSION : DÉFINIR UN MOT DANS SON CONTEXTE UNIVERSEL (Toutes langues, y compris mortes).
        
        MOT CIBLE : "${word}"
        
        FORMAT JSON STRICT :
        {
            "mot": "${word}",
            "langue_origine": "ex: Latin, Sumérien, Français...",
            "etymologie": [{ "racine": "...", "sens": "..." }],
            "definition": "Définition précise et nuancée...",
            "attributs": {
                "symbolique": "...",
                "sonorite": "..."
            },
            "declencheur": ["AGENT_..."],
            "traduction_multilingue": { "en": "...", "la": "...", "jp": "..." }
        }
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: "DÉFINIS CE MOT.",
            config: { systemInstruction, responseMimeType: "application/json" }
        }));
        return safeJsonParse(response.text);
    } catch (e) {
        console.error("Dictionary Lookup Failed", e);
        return null;
    }
};

export const segmentScriptStructure = async (text: string, focusContext?: { entityId: string, entityName: string, type: 'CHARACTER' | 'SERIES_BIBLE' }): Promise<ForensicSegment[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const textWithLines = addLineNumbers(text);
    
    // INJECT FOCUS INSTRUCTIONS
    let forcedFocusPrompt = "";
    if (focusContext) {
        forcedFocusPrompt = `
        ATTENTION : CE TEXTE EST UNE INGESTION SPÉCIALISÉE DE TYPE "${focusContext.type}".
        FOCUS ENTITÉ : "${focusContext.entityName}".
        
        TOUT le texte doit être traité comme étant directement lié à "${focusContext.entityName}".
        Dans "structural_meta", tu DOIS inclure :
        "focus_entity_id": "${focusContext.entityId}"
        "focus_entity_name": "${focusContext.entityName}"
        "focus_type": "${focusContext.type}"
        `;
    }

    const systemInstruction = `
        TU ES "THE PHOTOCOPIER V2000".
        
        MISSION CRITIQUE : DÉCOUPER LE TEXTE EN BLOCS LOGIQUES (SCÈNES) SANS CHANGER UN SEUL MOT.
        
        ${forcedFocusPrompt}
        
        RÈGLE ABSOLUE :
        1. "text_chunk" DOIT ÊTRE UNE COPIE EXACTE ET INTÉGRALE D'UNE PARTIE DU TEXTE ORIGINAL.
        2. INTERDICTION FORMELLE DE RÉSUMER "text_chunk".
        3. GÉNÈRE EN PLUS UN CHAMP "summary" (COURT TITRE DE 5-10 MOTS) POUR L'AFFICHAGE.
        
        FORMAT SORTIE JSON STRICT :
        [
          {
             "text_chunk": "LE TEXTE BRUT COPIÉ COLLÉ ICI...",
             "summary": "Titre court (ex: Scène du Bar - Dialogue John)",
             "structural_meta": {
                 "method": "DOUBLE_NEWLINE" | "HEADER",
                 "source_line_start": 1,
                 "source_line_end": 10,
                 "container_context": "INT. CUISINE" (Si détecté),
                 "focus_entity_id": "...", 
                 "focus_entity_name": "...",
                 "focus_type": "..."
             }
          }
        ]
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `DÉCOUPE SANS RÉSUMER :\n\n${textWithLines}`,
            config: { systemInstruction, responseMimeType: "application/json" }
        }));
        const raw = cleanJson(response.text);
        
        return raw.map((item: any, idx: number) => ({
            id: `seg_${Date.now()}_${idx}`,
            text_chunk: item.text_chunk || "",
            summary: item.summary || `Segment #${idx + 1}`,
            entities_detected: [],
            sedimentary_links: [], 
            ephemeral_events: [],
            ephemeral_links: [],
            structural_meta: item.structural_meta || { method: 'UNKNOWN', confidence: 1, source_line_start: 0, source_line_end: 0 },
            floating_fragments: [],
            context_analysis: "",
            processingStatus: 'PENDING' 
        }));
    } catch (e) {
        console.error("Segmentation Error", e);
        return [];
    }
};

// --- ETAPE 2: TISSAGE PROFOND (SUR TEXTE BRUT) ---
export const enrichSegmentWithLinks = async (segment: ForensicSegment, bible: WorldBible, ingestMode: 'LORE_SOURCE' | 'EPISODE_EVENT'): Promise<ForensicSegment> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // DETECTION OF FORCED FOCUS (INGESTION SPECIALIZED)
    let focusInstruction = "";
    if (segment.structural_meta?.focus_entity_name) {
        const name = segment.structural_meta.focus_entity_name;
        
        focusInstruction = `
        !!! MODE INGESTION FORCÉE ACTIVE !!!
        CE TEXTE CONCERNE EXCLUSIVEMENT L'ENTITÉ : "${name}".
        
        INSTRUCTIONS SPÉCIFIQUES :
        1. Tu ne dois PAS créer de nouvelles entités pour les personnages cités comme référence (Ex: "Il ressemble à Brad Pitt" -> Brad Pitt est un ATTRIBUT, pas une Entité).
        2. CRÉE DES LIENS "ATTRIBUTE_OWNER" (pour les attributs internes) ou "RELATION_..." (pour les vraies interactions).
        3. SI le texte est une description statique, génère des liens de type "VISUAL_DNA", "PSYCH_PROFILE", "INSPIRATION_SOURCE" pointant vers la valeur.
        `;
    }

    // Analyse du texte BRUT (segment.text_chunk)
    const systemInstruction = `
        TU ES "THE OMNISCIENT WEAVER V5000".
        TA MISSION : ANALYSER LE TEXTE BRUT CI-DESSOUS ET TROUVER *TOUS* LES LIENS POSSIBLES.

        TEXTE À ANALYSER : "${segment.text_chunk}"
        CONTEXTE : ${segment.structural_meta?.container_context || "Inconnu"}
        
        ${focusInstruction}

        TU DOIS EXTRAIRE DES LIENS POUR :
        1. PERSONNAGES (Relations, Émotions, Actions)
        2. LIEUX (Localisation, Atmosphère)
        3. OBJETS (Possession, Utilisation)
        4. META-DONNÉES (Inspiration, Style, Référence - A TRAITER COMME ATTRIBUTS)

        NOUVEAUX TYPES DE LIENS (V4000 - INNOVATIONS) A PRIORISER SI DETECTES :
        - RELATION_SYMMETRIC_INFERENCE (Si A interagit avec B, quelle est la réciproque ?)
        - TEMPORAL_RELATIVE_STAMP (Durée écoulée depuis l'action précédente)
        - LINGUISTIC_SERIES_LEXICON (Mot inventé ou jargon -> Sa définition)
        - IDENTITY_CROSS_REFERENCE (Surnom/Alias -> Vrai Nom)
        - TEMPORAL_IMMUTABLE_FACT (Vérité absolue) vs TEMPORAL_EPHEMERAL_STATE (État passager)
        - NARRATIVE_CHEKHOV_SETUP (Objet anodin mis en avant pour plus tard)
        - ASSET_INSPIRATION_CHECK (Ressemble à X mais n'est pas X -> Inspiration)
        - FORENSIC_EVIDENCE_TAG (Preuve physique d'une action passée)
        - LOGIC_TRIANGULATION (Déduction logique indirecte)

        FORMAT JSON :
        {
            "entities_detected": ["Nom1", "Nom2"],
            "sedimentary_links": [ 
               {
                 "source": "Sujet",
                 "target": "Cible (ou Valeur d'Attribut)",
                 "type": "TYPE_DU_LIEN (ex: RELATION_..., VISUAL_..., INSPIRATION_SOURCE)",
                 "phrase_source": "Preuve exacte dans le texte",
                 "verdict": { "context": "REALITY", "is_fact": true, "justification": "..." }
               }
            ],
            "ephemeral_events": [ ... ],
            "floating_fragments": [ ... ]
        }
    `;

    const responseSchema: Schema = {
        type: Type.OBJECT,
        properties: {
            entities_detected: { type: Type.ARRAY, items: { type: Type.STRING } },
            sedimentary_links: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                  type: { type: Type.STRING },
                  phrase_source: { type: Type.STRING },
                  verdict: {
                      type: Type.OBJECT,
                      properties: {
                          context: { type: Type.STRING },
                          justification: { type: Type.STRING },
                          trigger_word: { type: Type.STRING },
                          is_fact: { type: Type.BOOLEAN }
                      }
                  },
                },
                required: ["source", "target", "type", "verdict"]
              }
            },
            floating_fragments: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        text: { type: Type.STRING },
                        reason: { type: Type.STRING }
                    }
                }
            }
        }
    };

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: "TISSE TOUS LES LIENS.",
            config: { systemInstruction, responseMimeType: "application/json", responseSchema }
        }), 5, 5000); // Increased retries to 5 and delay to 5000ms
        
        const data = safeJsonParse(response.text);
        
        return {
            ...segment,
            entities_detected: data.entities_detected || [],
            sedimentary_links: data.sedimentary_links || [],
            floating_fragments: data.floating_fragments || [],
            structural_meta: segment.structural_meta,
            processingStatus: 'WOVEN'
        };

    } catch (e: any) {
        console.error("Weaving Error", e);
        // If error code is 500 or JSON fail, reset to PENDING so user can retry
        return {
            ...segment,
            processingStatus: 'PENDING' 
        };
    }
};

// --- ETAPE 3: VÉRIFICATION 1A1 (THE AUDITOR) ---
export const verifySegmentNetwork = async (segment: ForensicSegment): Promise<ForensicSegment> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const existingLinksJson = JSON.stringify(segment.sedimentary_links || []);
    const systemInstruction = `
        TU ES "THE AUDITOR V100".
        TA MISSION : VÉRIFIER LA COHÉRENCE DU TISSAGE NEURAL DÉJÀ GÉNÉRÉ.

        SEGMENT : "${segment.text_chunk}"
        LIENS EXISTANTS : ${existingLinksJson}

        INSTRUCTIONS:
        1. Vérifie si les liens "Factuels" sont bien supportés par le texte.
        2. Détecte les hallucinations (liens inventés).
        3. Si un lien est valide, garde-le tel quel.
        4. Si un lien est faux, change son verdict.context en 'LIE' ou 'HYPOTHESIS' et explique pourquoi dans 'justification'.

        FORMAT SORTIE JSON : Renvoie la liste COMPLÈTE des liens (corrigés ou validés).
        [ ... format ForensicLink complet ... ]
    `;

    // Same schema as links to ensure consistency
    const responseSchema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          source: { type: Type.STRING },
          target: { type: Type.STRING },
          type: { type: Type.STRING },
          phrase_source: { type: Type.STRING },
          verdict: {
              type: Type.OBJECT,
              properties: {
                  context: { type: Type.STRING },
                  justification: { type: Type.STRING },
                  trigger_word: { type: Type.STRING },
                  is_fact: { type: Type.BOOLEAN }
              }
          },
        },
        required: ["source", "target", "type", "verdict"]
      }
    };

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-flash-preview', // Fast verify
            contents: "AUDIT DES LIENS MAINTENANT.",
            config: { systemInstruction, responseMimeType: "application/json", responseSchema }
        }));

        const verifiedLinks = safeJsonParse(response.text, []);

        return {
            ...segment,
            sedimentary_links: verifiedLinks,
            processingStatus: 'VERIFIED'
        };

    } catch (e) {
        console.error("Verification Error", e);
        return { ...segment, processingStatus: 'WOVEN' }; // Revert to woven so retry possible (or treat as verified?) - Let's stay WOVEN to retry verify
    }
};

export const refineEntityVisuals = async (entityName: string, entityType: string, angle: string, previousContext: string): Promise<AssetRef360> => {
   const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
   
   let systemInstruction = "";
   let bgColor = "ffffff"; 
   let txtColor = "000000";

   if (entityType === 'character') {
       systemInstruction = `
         TU ES LE "MODEL SHEET GENERATOR V200".
         TA TÂCHE : Décrire un "Turnaround" technique.
         CONTRAINTES : "T-POSE", "PURE WHITE BACKGROUND".
         ANGLE : ${angle}.
         ENTITÉ : ${entityName}.
         CONTEXTE : ${previousContext}.
         FORMAT JSON : [ { "angle": "${angle}", "description": "...", "links_generated": [{ "type": "VISUAL_...", "value": "..." }] } ]
       `;
   } else if (entityType === 'object') {
       bgColor = "f0f0f0"; // Light grey for props
       txtColor = "000000";
       systemInstruction = `
         TU ES LE "PROP MASTER V201".
         TA TÂCHE : Générer une FICHE PRODUIT.
         ANGLE : ${angle}.
         OBJET : ${entityName}.
         CONTEXTE : ${previousContext}.
         FORMAT JSON : [ { "angle": "${angle}", "description": "...", "links_generated": [{ "type": "OBJECT_...", "value": "..." }] } ]
       `;
   } else {
       bgColor = "000000"; 
       txtColor = "ffffff";
       systemInstruction = `
         TU ES L'ARCHITECTE SPATIAL V201 (MODULE 201).
         TA TÂCHE : Générer une VUE 360° COHÉRENTE.
         ANGLE : ${angle}.
         LIEU : ${entityName}.
         CONTEXTE PRÉCÉDENT (SÉQUENTIEL) : ${previousContext}.
         
         PROTOCOLE DE CONTINUITÉ (STITCHING) :
         1. ANALYSE : Regarde ce qui a été généré dans la vue précédente (si fournie).
         2. RECOUVREMENT SÉMANTIQUE :
            - Si angle = CAM_SUD et Précédent = CAM_EST : Les objets à DROITE de l'EST doivent être visibles à GAUCHE du SUD.
            - Si angle = CAM_OUEST : Doit boucler avec le NORD.
         3. DÉTAILS FIXES : Liste les objets fixes (SPATIAL_FIXED_OBJECT) pour qu'ils ne bougent pas.
         
         FORMAT JSON : [ { "angle": "${angle}", "description": "...", "links_generated": [{ "type": "SPATIAL_FIXED_OBJECT", "value": "..." }] } ]
       `;
   }

    try {
     const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `GENERATE VISUAL REFERENCE FOR ${entityName} (${angle})`,
        config: { systemInstruction, responseMimeType: "application/json", temperature: 0.2 }
     });
     const data = safeJsonParse(response.text, []);
     const result = data[0] || { angle, description: "Error", links_generated: [], consistency_score: 0 };
     if (!result.links_generated) result.links_generated = [];
     
     const safeName = entityName.length > 15 ? entityName.substring(0, 15) + '...' : entityName;
     const safeAngle = angle.replace('CAM_', '');
     const encodedText = encodeURIComponent(`${safeName}\n${safeAngle}`);
     result.image_url = `https://placehold.co/600x400/${bgColor}/${txtColor}?text=${encodedText}`;
     
     return result;
   } catch (e) {
       return { 
           angle: angle as any, 
           description: "Generation Failed", 
           links_generated: [], 
           consistency_score: 0,
           image_url: "https://placehold.co/600x400/ff0000/ffffff?text=Error"
       };
   }
};

// --- PERSONA FORGE (NEW) ---

export interface PersonaInputs {
    name: string;
    archetype: string;
    visualPrompt: string;
    systemPrompt: string; // Role/Backstory
    modifiers: string[]; // The 100 ideas selected
}

export const generatePersonaProfile = async (inputs: PersonaInputs): Promise<any> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const systemInstruction = `
        TU ES LE "PERSONA ENGINE V1".
        TA MISSION : CRÉER UN PROFIL DE PERSONNAGE COMPLET ET COHÉRENT.
        
        INPUTS :
        - NOM : ${inputs.name}
        - ARCHÉTYPE : ${inputs.archetype}
        - VISUEL BRUT : ${inputs.visualPrompt}
        - ROLE/BACKSTORY : ${inputs.systemPrompt}
        - MODIFICATEURS GÉNÉTIQUES (TRAITS SPÉCIAUX) : ${inputs.modifiers.join(', ')}

        TACHE :
        1. FUSIONNE les inputs pour créer une description narrative fluide.
        2. INTÈGRE les "Modificateurs" de manière logique dans le physique ou la psychologie.
        3. GÉNÈRE un "Visual Prompt" optimisé pour un générateur d'images (anglais, détaillé, style cartoon/3D).
        4. GÉNÈRE une "Fiche Technique" (Attributs).

        FORMAT JSON STRICT :
        {
            "name": "Nom final",
            "archetype": "Archétype affiné",
            "backstory": "Histoire complète...",
            "visual_description_narrative": "Description physique en français...",
            "image_generation_prompt": "High quality 3D render of [Character], [Details], [Style], [Modifiers]...",
            "attributes": {
                "PHYSICAL_QUIRK": "...",
                "PSYCH_FLAW": "...",
                "SPECIAL_ABILITY": "..."
            }
        }
    `;

    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: "GÉNÈRE LE PERSONA.",
            config: { systemInstruction, responseMimeType: "application/json" }
        }));
        return safeJsonParse(response.text);
    } catch (e) {
        console.error("Persona Profile Generation Failed", e);
        return null;
    }
};

export const generatePersonaImage = async (prompt: string): Promise<string | null> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
        const response = await callWithRetry(() => ai.models.generateContent({
            model: 'gemini-3.1-flash-image-preview',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                imageConfig: {
                    aspectRatio: "1:1",
                    imageSize: "1K"
                }
            }
        }));
        
        // Extract image
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        return null;
    } catch (e) {
        console.error("Persona Image Generation Failed", e);
        return null;
    }
};

export const detectAnomalies = async (entity: WorldEntity, newAttributes: Record<string, string>): Promise<AnomalyReport[]> => {
    const anomalies: AnomalyReport[] = [];
    Object.entries(newAttributes).forEach(([key, newVal]) => {
        const oldVal = entity.attributes?.[key];
        if (oldVal && oldVal.toLowerCase() !== newVal.toLowerCase()) {
             anomalies.push({
                 id: Math.random().toString(36).substr(2,9),
                 entityId: entity.id,
                 attribute: key as any,
                 oldValue: oldVal,
                 newValue: newVal,
                 severity: 'MEDIUM',
                 status: 'DETECTED',
                 justification: `Conflit détecté entre "${oldVal}" et "${newVal}".`
             });
        }
    });
    return anomalies;
};

export const generateTechnicalSpecs = async (segment: ForensicSegment, mode: ProductionMode, context: string, directorConfig?: DirectorConfig): Promise<ProductionShot[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // V2000 DIRECTOR INJECTION
    let directorContext = "";
    if (directorConfig) {
        directorContext = `
        CONTRAINTES DU RÉALISATEUR VIRTUEL (V2000) :
        - FOCALE : ${directorConfig.lens_mm}mm (Adapter le cadrage et la déformation).
        - LUMIÈRE : ${directorConfig.lighting_kelvin}K (Température de couleur imposée).
        - INTENSITÉ JEU : ${directorConfig.acting_intensity}/100.
        - CAM SHAKE : ${directorConfig.cam_shake}/100.
        `;
    }

    // --- NEW: INJECT FORENSIC LINKS & EVENTS (THE HIVE MEMORY) ---
    // This forces the AI to acknowledge the links detected during the "Weaving" phase.
    const neuralContext = (segment.sedimentary_links || []).map(link => {
        return `[LIEN CONNU] ${link.source} --(${link.type})--> ${link.target} (Verdict: ${link.verdict.context}, Preuve: "${link.phrase_source}")`;
    }).join('\n');

    const eventContext = (segment.ephemeral_events || []).map(evt => {
        return `[EVÈNEMENT ACTIF] ${evt.type} sur ${evt.targetId}: ${evt.value}`;
    }).join('\n');

    const hiveContext = `
        === MEMOIRE NEURALE (TU DOIS RESPECTER CES FAITS) ===
        ${neuralContext}
        ${eventContext}
        =====================================================
    `;

    // MODULE 12: LE SHOWRUNNER VISUEL & RYTHMIQUE (V201)
    const systemInstruction = `
      TU ES LE SHOWRUNNER SUPRÊME V201 & RÉALISATEUR V2000.
      MODE PRODUCTION : ${mode.toUpperCase()}.
      ${directorContext}
      
      TA MISSION : Convertir un segment narratif en DIRECTIVES DE PRODUCTION TYRANNIQUES.
      
      IMPORTANT: UTILISE LA MÉMOIRE NEURALE CI-DESSOUS POUR ENRICHIR LA DESCRIPTION. 
      SI UN LIEN DIT QUE "JOHN A UN COUTEAU", ALORS JOHN DOIT AVOIR UN COUTEAU DANS LE PLAN.
      ${hiveContext}

      A. CHARTE GRAPHIQUE (NON-NÉGOCIABLE) :
      1. TRAIT : [THICKNESS: MEDIUM] + [COLOR: BLACK]. Line Art net et précis.
      2. COULEURS : [SATURATION: HIGH] + [SHADING: CEL_SHADED]. Ombres tranchées, pas de dégradés.
      3. FOND : [DETAIL_LEVEL: SIMPLIFIED]. Les personnages doivent "popper".
      
      B. GRAMMAIRE DE TRANSITION (SI APPLICABLE) :
      - Si Changement de Lieu -> TRANSITION = 'PRINTER_SCAN' (Description: Vue mouche + Bruit imprimante).
      - Si Chute de Blague -> TRANSITION = 'HARD_CUT' (Silence brutal).
      - Si Appel Téléphonique -> TRANSITION = 'SPLIT_SCREEN'.
      
      C. FORMAT DE SORTIE JSON STRICT :
      [
        {
          "id": "shot_...",
          "segmentId": "${segment.id}",
          "mode": "${mode}",
          "status": "PLANNED",
          "transition_type": "PRINTER_SCAN | HARD_CUT | SPLIT_SCREEN | STANDARD_FADE",
          "description_visual": "Description technique détaillée incluant les liens neuraux. Cadrage (ex: T-POSE, CLOSE-UP), Style, Action.",
          "description_audio": "Dialogue + SFX obligatoires (ex: [SFX: BRUIT IMPRIMANTE]).",
          "director_config": { "lens_mm": 50, "lighting_kelvin": 6000, "acting_intensity": 50, "cam_shake": 0 },
          "technical_links": [
             { "type": "VISUAL_COLOR_THEME", "value": "HIGH SATURATION", "details": "Conforme Module 12" }
          ],
          "assets": {}
        }
      ]
    `;

  try {
     const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `GÉNÈRE LES SPECS POUR CE SEGMENT :\n"${segment.text_chunk}"\n\nCONTEXTE: ${context}`,
      config: { systemInstruction, responseMimeType: "application/json", temperature: 0.4 }
    }));
    return cleanJson(response.text);
  } catch (error) { return []; }
};

export const generateProductionFrame = async (shot: ProductionShot): Promise<string> => {
    return "https://images.unsplash.com/photo-1620641788421-7f1c338e420a?q=80&w=1000&auto=format&fit=crop"; 
}

export const generateProductionVideo = async (shot: ProductionShot): Promise<string> => {
    return "https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4";
}

export const processQuantumIngest = async (text: string, bible: WorldBible): Promise<any> => { return { entities: [], links: [], shots: [], thoughts: [], annotations: [] }; };
export const generateNanoBananaFrame = async (shot: ScriptShot, bible: WorldBible): Promise<string> => { return ""; };
export const runCrashTest = async (text: string, bible: WorldBible) => { return { status: 'PASSED', violations: [] }; };
// Remove old analysis function to avoid confusion, replaced by specific functions
export const analyzeForensicScript = async (text: string, bible: WorldBible, ingestMode: 'LORE_SOURCE' | 'EPISODE_EVENT'): Promise<ForensicSegment[]> => { return []; };
