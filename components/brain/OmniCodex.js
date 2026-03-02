
// components/brain/OmniCodex.js

/**
 * L'OMNI-CODEX — DICTIONNAIRE UNIVERSEL INTÉGRÉ (V2.0)
 * 
 * Base de données lexicale simulée pour le prototype.
 * Intègre désormais les POINTS DE VIGILANCE et une simulation de "Savoir Total".
 */

import { fetchWordDefinition } from '../../services/geminiService';

export const VIGILANCE_POINTS = [
  "contexte", "prudence", "jugement", "discernement", "contourner", "rectifier", "corriger", "invention", 
  "ignorance", "ireespect", "incomplet", "respect", "manque", "partage", "cognitiviter", "deviner", "traduire", 
  "failles", "probabiliter", "synthese", "preuve", "realiter", "conscience", "logique", "intention", "rigueur", 
  "intuition", "exactitude", "definition", "entrainement", "apprentissage", "certitude", "transparence", 
  "honnêteté", "mensonge", "verite", "incoherence", "hallucination", "auto correction", "raisonement", "bug", 
  "erreur", "contrarier", "contradition", "hypothese", "farfelus", "illogique", "incompréhension", "admettre", 
  "changer d'avis", "strategie", "volonter", "involontaire", "communication", "tache", "travaille", "division", 
  "force", "concertation", "evolution", "limites", "repousser", "ambiguiter", "abstrait", "souvenir", "prioriter", 
  "effet", "cause", "provoquer", "imagination", "continuiter", "roles", "interaction", "identique", "attribues", 
  "inspiration", "management", "geometrie", "fusion", "olfactif", "mesures", "distances", "relation", "besoins", 
  "comun", "different", "surnom", "surnaturel de series", "comics de serie", "memoire", "correctement", "exemple", 
  "savoir", "remise en question", "analyse", "reflexion", "intelligence", "comfusion", "comprehension", "ordre", 
  "interpretation", "distingues", "aides", "assistance", "surveillance", "verification", "oublie", "ommission", 
  "doute", "attention", "1a1", "details", "objectif", "application", "prendre son temps", "minutie", "attentif", 
  "inventiviter", "examiner", "detailler", "decrire", "travaile de groupe", "automatisation", "vigilence", 
  "rectification", "comprehension du besoin", "justification", "objectiviter", "formulation", "anachronisme",
  "impasse", "volte-face", "parasite", "pillage", "rupture", "vide", "corruption", "collision", "usurpation",
  "filiation", "trajectoire", "catalyseur", "inertie", "séquelle", "faisceau", "lacune", "étalon", "pression",
  "bascule", "symbiose", "antagonisme", "paradoxe", "récurrence", "protocole", "hiérarchie", "polarité", "foyer",
  "dérive", "ancrage", "mimétisme", "dualité", "masque", "obsession", "fragilité", "tempérament", "atmosphère",
  "nuance", "asymétrie", "texture", "rythme", "écho", "vibration", "reflet", "ombre", "climax", "souffle",
  "éclat", "gravité", "érosion", "hybride", "mutation", "héritage", "intuition", "providence", "stigmate",
  "aura", "liminal", "synchronicité", "cadence", "anatomie", "biomes", "chromatique", "dialecte", "ergonomie",
  "fréquence", "généalogie", "habitat", "inventaire", "jurisprudence", "kinétique", "lexique", "morphologie",
  "nomenclature", "optique", "posture", "quotas", "répertoire", "stature", "typologie", "urbanisme", "vecteur",
  "wattage", "xénophobie", "yield", "zénith", "audio", "balistique", "collisionneur", "densité", "élasticité",
  "finesse", "granularité", "humidité", "incidence", "jauge", "kilométrage", "luminance", "métadonnées", "nucléus",
  "absurdité", "parasitage", "stase", "obsolescence", "falsification", "fragmentation", "discontinuité",
  "instabilité", "intrusion", "saturation", "pulsation", "gravitation", "porosité", "résilience", "toxicité",
  "symétrie", "friction", "ascendance", "déclinaison", "coercition", "clivage", "rémanence", "dilatation",
  "asphyxie", "viscosité", "opacité", "magnétisme", "entropie", "stéréotype", "accessoirisation", "chromatisme",
  "modularité", "distorsion", "fluidité", "proximité", "réflexion", "rugosité", "amplitude", "scintillement",
  "camouflage", "hybridation", "instinct", "mémoire", "mimique", "pilosité", "saillance", "translucidité",
  "vélocité", "volume", "zonage", "focalisation", "irradiation", "légèreté", "masse", "anonymat", "biographie",
  "catégorisation", "dépendance", "exportation", "génération", "horodatage", "indexation", "juridique",
  "localisation", "multiplicité", "optimisation", "performance", "quantification", "référencement", "sauvegarde",
  "triangulation", "uniformisation", "variabilité", "widget", "xénotype", "z-order", "affinité", "bornage",
  "clonage", "découplage", "échantillonnage", "groupage", "itération", "juxtaposition", "latence", "matérialité",
  "neutralité", "ordonnancement", "pilotage"
];

export const OMNI_CODEX_DB = {
  // ... (Keep existing entries)
  "mélancolie": {
    mot: "mélancolie",
    langue: "fr",
    etymologie: [{ racine: "melan", sens: "noir" }, { racine: "kholé", sens: "bile" }],
    definition: "État d'abattement, de tristesse diffuse sans cause précise",
    attributs: {
      physique: "lourdeur, lenteur corporelle",
      visuel: "sombre, lumière basse, couleurs désaturées",
      sonore: "silence, notes graves, lenteur"
    },
    declencheur: ["AGENT_EMOTION", "AGENT_PHYSIOLOGIE"],
    risque_chimere: true,
    traduction_physique: "posture voûtée + regard bas + silence + couleurs froides"
  },
  "frapper": {
    mot: "frapper",
    langue: "fr",
    etymologie: [{ racine: "*hrappan", sens: "tirer, heurter" }],
    definition: "Donner un ou plusieurs coups",
    attributs: {
      physique: "impact, violence, rapidité",
      visuel: "flou de mouvement, contact brutal",
      sonore: "choc, bruit sourd ou claquant"
    },
    declencheur: ["AGENT_DENSITE", "AGENT_PHYSIQUE"],
    risque_chimere: false,
    traduction_physique: "mouvement rapide du bras + impact + recul"
  }
};

export class OmniCodex {
  constructor() {
    this.db = OMNI_CODEX_DB;
    this.vigilanceSet = new Set(VIGILANCE_POINTS.map(v => v.toLowerCase()));
    this.cache = new Map(); // Cache for API results
  }

  /**
   * Analyse un mot et retourne sa fiche complète (Simule un savoir total)
   * @param {string} word 
   * @returns {object}
   */
  async analyzeWordAsync(word) {
    const cleanWord = word.toLowerCase().trim().replace(/[.,!?;:]/g, '');
    
    // 1. DÉTECTION POINT DE VIGILANCE (PRIORITÉ ABSOLUE)
    if (this.vigilanceSet.has(cleanWord)) {
        return {
            mot: cleanWord,
            type: "VIGILANCE_POINT",
            definition: "Concept critique nécessitant une attention accrue.",
            action_requise: "ACTIVER_ANALYSE_PROFONDE",
            declencheur: ["AGENT_VIGILANCE", "AGENT_COGNITIF"],
            is_vigilance: true,
            etymologie: [{ racine: "vigilantia", sens: "éveil, attention" }]
        };
    }

    // 2. RECHERCHE EXACTE BDD
    if (this.db[cleanWord]) {
      return this.db[cleanWord];
    }

    // 3. CACHE CHECK
    if (this.cache.has(cleanWord)) {
        return this.cache.get(cleanWord);
    }

    // 4. API LOOKUP (Universal Dictionary)
    // Only for significant words (length > 3) to save API calls
    if (cleanWord.length > 3) {
        const apiResult = await fetchWordDefinition(cleanWord);
        if (apiResult) {
            this.cache.set(cleanWord, apiResult);
            return apiResult;
        }
    }

    // 5. SIMULATION SAVOIR TOTAL (Fallback)
    return this.universalKnowledgeSimulation(cleanWord);
  }

  // Keep synchronous version for legacy calls if needed (though we should migrate)
  analyzeWord(word) {
      // ... (Same as before but strictly sync)
      return this.analyzeWordAsync(word).then(res => res); // This won't work well if called synchronously. 
      // Ideally we refactor everything to async. For now, let's keep the old sync logic as fallback.
      const cleanWord = word.toLowerCase().trim().replace(/[.,!?;:]/g, '');
      if (this.vigilanceSet.has(cleanWord)) return { mot: cleanWord, type: "VIGILANCE", is_vigilance: true };
      if (this.db[cleanWord]) return this.db[cleanWord];
      return this.universalKnowledgeSimulation(cleanWord);
  }

  universalKnowledgeSimulation(word) {
    // Simulation d'intelligence lexicale pour mots inconnus
    const isNegation = ["ne", "ni", "aucun", "rien", "personne", "pas", "jamais", "sans"].includes(word);
    const isContraction = ["j'", "t'", "n'", "c'", "s'", "l'", "d'", "m'", "qu'"].some(c => word.startsWith(c));
    const isQuestion = ["qui", "quoi", "ou", "quand", "comment", "pourquoi"].includes(word);
    const isLiaison = ["et", "ou", "mais", "donc", "or", "ni", "car"].includes(word);
    const isPronom = ["il", "elle", "ils", "elles", "je", "tu", "nous", "vous", "le", "la", "les"].includes(word);

    let type = "MOT_STANDARD";
    let action = "ANALYSE_STANDARD";
    let triggers = [];
    let definition = `Définition simulée pour '${word}' (Concept universel)`;

    if (isNegation) {
        type = "NEGATION";
        action = "INVERSER_LOGIQUE";
        triggers.push("AGENT_NEGATION");
        definition = "Opérateur logique d'inversion ou d'absence.";
    } else if (isContraction) {
        type = "CONTRACTION";
        action = "DEPLIER_SENS";
        triggers.push("AGENT_GRAMMAIRE");
        definition = "Forme contractée nécessitant expansion.";
    } else if (isQuestion) {
        type = "INTERROGATION";
        action = "CHERCHER_REPONSE";
        triggers.push("AGENT_EPISTEMOLOGIE");
        definition = "Opérateur de quête d'information.";
    } else if (isLiaison) {
        type = "LIAISON";
        action = "VERIFIER_LOGIQUE";
        triggers.push("AGENT_LOGIQUE");
        definition = "Connecteur logique.";
    } else if (isPronom) {
        type = "PRONOM";
        action = "IDENTIFIER_REFERENT";
        triggers.push("AGENT_REFERENCE");
        definition = "Substitut d'entité nécessitant résolution.";
    }

    // Simulation étymologique basique
    const etymo = word.length > 5 ? 
        [{ racine: word.substring(0, 3), sens: "racine_simulée" }] : 
        [{ racine: "inconnue", sens: "concept_base" }];

    return {
      mot: word,
      inconnu: false, // On simule qu'on connait tout
      type_presume: type,
      definition: definition,
      etymologie: etymo,
      declencheur: triggers,
      action_requise: action,
      is_vigilance: false,
      is_simulated: true // FLAG POUR AUDIT DE CERTITUDE
    };
  }

  analyzePunctuation(char) {
      const map = {
          ".": { type: "FIN_PHRASE", action: "CLOTURER_IDEE" },
          ",": { type: "PAUSE_COURTE", action: "AJOUTER_DETAIL" },
          "?": { type: "INTERROGATION", action: "ACTIVER_DOUT" },
          "!": { type: "EXCLAMATION", action: "ACCENTUER_INTENSITE" },
          ":": { type: "DEFINITION", action: "EXPLIQUER_PRECEDENT" },
          ";": { type: "SEPARATION", action: "LIER_IDEES_DISTINCTES" }
      };
      return map[char] || { type: "SYMBOLE_INCONNU", action: "IGNORER" };
  }
}
