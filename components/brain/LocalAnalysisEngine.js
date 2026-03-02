
// components/brain/LocalAnalysisEngine.js
import { OmniCodex } from './OmniCodex';

const codex = new OmniCodex();

/**
 * MOTEUR D'ANALYSE LOCAL (NGP-OS)
 * Cerveau algorithmique pur. Autopsie le texte sans IA générative.
 * VERSION 2.0 : CONNEXION 100% x 100% ET MICRO-ANALYSE
 */
export class LocalAnalysisEngine {
  constructor() {
    this.nodes = [];
    this.links = [];
    this.auditLog = [];
  }

  /**
   * Point d'entrée principal : Analyse un texte brut
   * @param {string} text 
   */
  async processText(text) {
    this.nodes = [];
    this.links = [];
    this.auditLog = [];

    // ÉTAPE 1 : SCANNER TYPOGRAPHIQUE (Squelette)
    const segments = this.segmentText(text);

    // ÉTAPE 2 : DÉCOMPOSITION ET MICRO-ANALYSE (Omni-Codex)
    // Must be sequential or parallel async
    const analyzedSegments = await Promise.all(segments.map(seg => this.analyzeSegment(seg)));

    // ÉTAPE 3 : CRÉATION DES NŒUDS (TOKEN PAR TOKEN)
    analyzedSegments.forEach(seg => this.createNodesFromMicroAnalysis(seg));

    // ÉTAPE 4 : MATRICE DE CONNEXION 100% x 100%
    this.runFullCrossReference();

    return {
      nodes: this.nodes,
      links: this.links,
      audit: this.auditLog,
      triggers: this.extractTriggers(),
      risks: this.extractRisks(),
      detectedEntities: this.extractEntities(),
      timeMarkers: this.extractTimeMarkers(), // Feature 50
      aliases: this.extractAliases() // Feature 52
    };
  }

  /**
   * Feature 50: CHRONO-STAMP RELATIF
   * Détecte les marqueurs temporels pour calculer le temps écoulé.
   */
  extractTimeMarkers() {
      const timeKeywords = ['demain', 'hier', 'aujourd\'hui', 'matin', 'soir', 'nuit', 'heure', 'minute', 'seconde', 'an', 'mois', 'jour', 'tard', 'tôt', 'bientôt', 'jamais', 'toujours', 'soudain', 'pendant', 'depuis'];
      const markers = [];
      
      this.nodes.forEach(n => {
          const lower = n.label.toLowerCase();
          if (timeKeywords.some(k => lower.includes(k)) || /^\d{1,2}h\d{0,2}$/.test(lower)) {
              markers.push({
                  id: n.id,
                  label: n.label,
                  index: n.data.index,
                  type: 'CHRONO_MARKER'
              });
          }
      });
      return markers;
  }

  /**
   * Feature 52: LIEN DE RÉFÉRENCE CROISÉE (ALIASES)
   * Détecte les variantes de noms pour un même personnage.
   */
  extractAliases() {
      const entities = this.extractEntities(); // Returns array of strings
      const aliases = [];
      
      // Simple substring matching: "Alex" matches "Alexander"
      for (let i = 0; i < entities.length; i++) {
          for (let j = i + 1; j < entities.length; j++) {
              const nameA = entities[i];
              const nameB = entities[j];
              
              if (nameA.includes(nameB) || nameB.includes(nameA)) {
                  // Avoid short common words matching inside names if possible, but for now strict inclusion
                  if (Math.min(nameA.length, nameB.length) > 3) {
                      aliases.push({
                          primary: nameA.length > nameB.length ? nameA : nameB,
                          alias: nameA.length > nameB.length ? nameB : nameA,
                          confidence: 80
                      });
                  }
              }
          }
      }
      return aliases;
  }

  extractTriggers() {
      const triggers = new Set();
      this.nodes.forEach(n => {
          if (n.data && n.data.declencheur) {
              n.data.declencheur.forEach(t => triggers.add(t));
          }
      });
      return Array.from(triggers);
  }

  extractRisks() {
      const risks = [];
      this.nodes.forEach(n => {
          if (n.type === 'VIGILANCE') {
              risks.push({ type: 'VIGILANCE', word: n.label, message: n.data.definition });
          }
          if (n.type === 'NEGATION') {
              risks.push({ type: 'NEGATION', word: n.label, message: "Réalité positive requise" });
          }
      });
      return risks;
  }

  extractEntities() {
      const entities = new Set();
      this.nodes.forEach(n => {
          // Simple heuristic: Capitalized words that are not at start of sentence (hard to know start of sentence in token list without context, but we can check if previous token was punctuation)
          // For now, just list all Capitalized words > 1 char
          if (n.label && /^[A-Z]/.test(n.label) && n.label.length > 1) {
              entities.add(n.label);
          }
      });
      return Array.from(entities);
  }

  /**
   * Découpe le texte en segments logiques mais garde la ponctuation
   */
  segmentText(text) {
    // Split by sentence but keep delimiters
    return text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  }

  /**
   * Analyse approfondie d'un segment (Micro-Analyse)
   */
  async analyzeSegment(segmentText) {
    // Tokenization précise : Mots, Ponctuation, Symboles
    const tokens = segmentText.match(/[\w']+|[.,!?;:]/g) || [];
    
    // Use Promise.all for async word analysis
    const microAnalysis = await Promise.all(tokens.map(async (token, index) => {
        const isPunctuation = /[.,!?;:]/.test(token);
        let analysis;

        if (isPunctuation) {
            analysis = codex.analyzePunctuation(token);
            analysis.categorie = "PONCTUATION";
        } else {
            // ASYNC CALL TO OMNI-CODEX (Universal Dictionary)
            analysis = await codex.analyzeWordAsync(token);
            analysis.categorie = "MOT";
        }

        // QUESTIONNEMENT SYSTÉMATIQUE (Le "Pourquoi ?")
        const questions = this.generateNodeQuestions(token, analysis, index, tokens);

        return {
            token,
            index,
            ...analysis,
            questions
        };
    }));

    return {
      text: segmentText,
      tokens: microAnalysis
    };
  }

  generateNodeQuestions(token, analysis, index, allTokens) {
      const questions = {};
      
      // 1. QUESTION D'EXISTENCE
      questions["pourquoi_ici"] = `Position ${index}: ${analysis.action_requise || 'Support sémantique'}`;
      
      // 2. QUESTION D'ERREUR
      const isTypo = this.detectTypo(token);
      questions["est_erreur"] = isTypo ? "OUI_POSSIBLE" : "NON";
      if (isTypo) questions["correction_suggeree"] = "Vérifier orthographe";

      // 3. QUESTION DE NATURE
      questions["nature"] = analysis.categorie;
      questions["type_presume"] = analysis.type_presume || "STANDARD";

      // 4. QUESTION DE NÉGATION
      if (analysis.type_presume === 'NEGATION') {
          questions["impact_negatif"] = "Inversion de la réalité";
          questions["realite_positive_requise"] = "OUI";
      }

      // 5. QUESTION DE CONTRACTION
      if (analysis.type_presume === 'CONTRACTION') {
          questions["forme_depliee"] = "Nécessite expansion (ex: j' -> je)";
      }

      // 6. QUESTION DE CONTEXTE
      const prevToken = index > 0 ? allTokens[index - 1] : "DEBUT";
      const nextToken = index < allTokens.length - 1 ? allTokens[index + 1] : "FIN";
      questions["contexte_local"] = `Entre '${prevToken}' et '${nextToken}'`;

      // 7. QUESTION D'UTILITÉ
      questions["utilite"] = analysis.definition || "Fonction syntaxique";

      return questions;
  }

  detectTypo(token) {
      // Simulation simple : si pas de voyelle et long, ou répétition triple
      if (token.length > 3 && !/[aeiouy]/i.test(token)) return true;
      if (/(.)\1\1/.test(token)) return true;
      return false;
  }

  /**
   * Crée un nœud pour CHAQUE token (Grain fin)
   */
  createNodesFromMicroAnalysis(segAnalysis) {
    segAnalysis.tokens.forEach(tokenData => {
        const nodeId = `TOK_${this.nodes.length}_${tokenData.token}`;
        
        let type = 'STANDARD';
        if (tokenData.is_vigilance) type = 'VIGILANCE';
        if (tokenData.categorie === 'PONCTUATION') type = 'PONCTUATION';
        if (tokenData.type_presume === 'NEGATION') type = 'NEGATION';

        this.nodes.push({
            id: nodeId,
            label: tokenData.token,
            type: type,
            data: tokenData,
            definition: tokenData.definition, // Pour affichage
            x: 0, y: 0 // Sera positionné par le layout
        });
    });
  }

  /**
   * AUDIT DE CERTITUDE (Feature 81)
   * Scanne la cartographie et identifie les nœuds douteux.
   */
  runCertaintyAudit() {
      this.nodes.forEach(node => {
          let certainty = 100;
          let reasons = [];

          // 1. Pénalité Vigilance
          if (node.type === 'VIGILANCE') {
              certainty -= 50;
              reasons.push("Concept à risque (Vigilance)");
          }

          // 2. Pénalité Simulation (Savoir non vérifié)
          if (node.data && node.data.is_simulated) {
              certainty -= 30;
              reasons.push("Définition simulée (Non sourcée)");
          }

          // 3. Pénalité Isolation (Pas de liens forts)
          const connectedLinks = this.links.filter(l => l.source === node.id || l.target === node.id);
          if (connectedLinks.length === 0) {
              certainty -= 20;
              reasons.push("Nœud isolé (Aucune connexion)");
          }

          // 4. Pénalité Ambiguïté (Négation)
          if (node.type === 'NEGATION') {
              certainty -= 10;
              reasons.push("Négation (Ambiguïté potentielle)");
          }

          node.certaintyScore = Math.max(0, certainty);
          node.certaintyReasons = reasons;
          
          if (certainty < 50) {
              node.status = 'DOUBTFUL';
          } else if (certainty < 80) {
              node.status = 'UNCERTAIN';
          } else {
              node.status = 'VERIFIED';
          }
      });

      return {
          averageCertainty: this.nodes.reduce((acc, n) => acc + (n.certaintyScore || 0), 0) / (this.nodes.length || 1),
          doubtfulNodes: this.nodes.filter(n => n.status === 'DOUBTFUL').map(n => n.label)
      };
  }

  /**
   * LA RÈGLE 100% x 100% (VERSION ABSOLUE)
   * Croise CHAQUE nœud avec CHAQUE autre nœud.
   * Intègre Feature 49 (Analyse Bidirectionnelle) et Feature 58 (Théorie de l'Esprit)
   */
  runFullCrossReference() {
    const total = this.nodes.length;
    // Limite de sécurité pour éviter le crash navigateur si texte trop long
    // On analyse les 50 derniers nœuds max pour la matrice 100% (fenêtre glissante)
    const activeNodes = this.nodes.slice(Math.max(0, total - 50)); 

    for (let i = 0; i < activeNodes.length; i++) {
      for (let j = i + 1; j < activeNodes.length; j++) {
        const nodeA = activeNodes[i];
        const nodeB = activeNodes[j];

        // ANALYSE STANDARD
        const linkAnalysis = this.analyzePair(nodeA, nodeB);

        if (linkAnalysis.hasLink) {
            this.links.push({
                id: `L_${nodeA.id}_${nodeB.id}`,
                source: nodeA.id,
                target: nodeB.id,
                type: linkAnalysis.type,
                label: linkAnalysis.reason,
                strength: linkAnalysis.strength,
                isSymmetric: linkAnalysis.isSymmetric // Feature 49
            });

            // Feature 49: Si asymétrique, on pourrait ajouter le lien inverse avec une autre étiquette
            if (!linkAnalysis.isSymmetric && linkAnalysis.inverseLabel) {
                 this.links.push({
                    id: `L_${nodeB.id}_${nodeA.id}`,
                    source: nodeB.id,
                    target: nodeA.id,
                    type: linkAnalysis.type + '_INV',
                    label: linkAnalysis.inverseLabel,
                    strength: linkAnalysis.strength
                });
            }
        } else {
            // JUSTIFICATION DU NON-LIEN (Mémoire du vide)
            this.auditLog.push({
                type: 'NULL_LINK_JUSTIFIED',
                pair: [nodeA.label, nodeB.label],
                reason: linkAnalysis.reason
            });
        }
      }
    }
    
    // Feature 58: THÉORIE DE L'ESPRIT (Post-Processing)
    this.detectTheoryOfMind();
  }

  /**
   * Feature 58: THÉORIE DE L'ESPRIT
   * Détecte les différentiels de savoir (Qui sait quoi ?)
   */
  detectTheoryOfMind() {
      const entities = this.nodes.filter(n => /^[A-Z]/.test(n.label) && n.label.length > 1);
      const knowledgeVerbs = ['sait', 'connait', 'voit', 'entend', 'comprend', 'apprend'];
      const ignoranceVerbs = ['ignore', 'doute', 'oublie', 'rate', 'confond'];

      entities.forEach(entity => {
          // Chercher des verbes de savoir à proximité (fenêtre de +/- 3 tokens)
          const contextStart = Math.max(0, entity.data.index - 3);
          const contextEnd = Math.min(this.nodes.length, entity.data.index + 4);
          
          for (let i = contextStart; i < contextEnd; i++) {
              const nearbyNode = this.nodes[i];
              if (!nearbyNode) continue;
              
              const word = nearbyNode.label.toLowerCase();
              
              if (knowledgeVerbs.includes(word)) {
                  // L'entité SAIT quelque chose (le token suivant le verbe ?)
                  const targetObject = this.nodes[i + 1];
                  if (targetObject && targetObject.id !== entity.id) {
                      this.links.push({
                          id: `TOM_KNOWS_${entity.id}_${targetObject.id}`,
                          source: entity.id,
                          target: targetObject.id,
                          type: 'EPISTEMIC_KNOWS',
                          label: 'SAIT (Théorie de l\'Esprit)',
                          strength: 80,
                          isAi: false
                      });
                  }
              }

              if (ignoranceVerbs.includes(word)) {
                  // L'entité IGNORE quelque chose
                  const targetObject = this.nodes[i + 1];
                  if (targetObject && targetObject.id !== entity.id) {
                      this.links.push({
                          id: `TOM_IGNORES_${entity.id}_${targetObject.id}`,
                          source: entity.id,
                          target: targetObject.id,
                          type: 'EPISTEMIC_IGNORES',
                          label: 'IGNORE (Théorie de l\'Esprit)',
                          strength: 80,
                          isAi: false
                      });
                  }
              }
          }
      });
  }

  analyzePair(nodeA, nodeB) {
      // 1. PROXIMITÉ (Lien fort)
      const dist = Math.abs(nodeA.data.index - nodeB.data.index);
      if (dist === 1) return { hasLink: true, type: 'SYNTAXE_DIRECTE', strength: 100, reason: "Adjacence immédiate", isSymmetric: true };

      // 2. VIGILANCE (Gravité maximale)
      if (nodeA.type === 'VIGILANCE' || nodeB.type === 'VIGILANCE') {
          return { hasLink: true, type: 'GRAVITE_VIGILANCE', strength: 90, reason: "Attraction par point de vigilance", isSymmetric: true };
      }

      // 3. DÉCLENCHEURS COMMUNS
      if (nodeA.data.declencheur && nodeB.data.declencheur) {
          const common = nodeA.data.declencheur.filter(t => nodeB.data.declencheur.includes(t));
          if (common.length > 0) {
              return { hasLink: true, type: 'RESONANCE_AGENT', strength: 70, reason: `Agent commun: ${common.join(', ')}`, isSymmetric: true };
          }
      }

      // 4. PONCTUATION
      if (nodeA.type === 'PONCTUATION' || nodeB.type === 'PONCTUATION') {
          return { hasLink: false, type: 'NULL', strength: 0, reason: "Ponctuation ne lie pas sémantiquement à distance" };
      }
      
      // Feature 49: CAUSALITÉ (Heuristique simple)
      // Si A est "cause" et B est "effet" (basé sur des mots clés simples ou position)
      // Ceci est une ébauche, idéalement il faudrait une analyse sémantique plus poussée
      
      return { hasLink: false, type: 'NULL', strength: 0, reason: "Aucune passerelle sémantique ou étymologique détectée" };
  }
}
