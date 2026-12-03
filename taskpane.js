/* =====================================================================
   ASSISTANT IA POUR WORD — panneau latéral
   Deux moteurs au choix (bouton ⚙) :
     - LM Studio : modèle local sur votre PC, gratuit, rien ne sort du PC
     - Claude    : API Anthropic, en ligne, payant à l'usage
   Aucune modification de ce fichier n'est nécessaire : tout se règle dans ⚙.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. ACTIONS RAPIDES  —  (optionnel) personnalisez les boutons ici
   ---------------------------------------------------------------------
   Pour ajouter un bouton : copiez une ligne, changez "label" (le texte
   du bouton) et "consigne" (ce qu'on demande à l'IA).
   mode "texte"       → résultat prêt à remplacer la sélection
   mode "explication" → résultat à lire (proposé en commentaire Word)
--------------------------------------------------------------------- */
const ACTIONS = [
  { label: "Corriger", mode: "correction", tons: false,
    consigne: "Corrige uniquement les fautes d'orthographe, de grammaire, de ponctuation et de typographie françaises de ce texte. Traite en particulier : les accords (sujet et verbe, participes passés, adjectifs, pluriels), les homophones et confusions courantes (a/à, ou/où, et/est, ce/se, son/sont, ces/ses, leur/leurs, quel/quelle, ça/sa, mais/mes, ni/n'y), les mots manquants ou doublés, les conjugaisons, les majuscules (accentuées comprises) et les espaces avant ; : ! ? et autour des guillemets « ». Typographie technique : une espace entre un nombre et son unité (6 m, 3,5 t, 20 %), abréviations courantes écrites de façon cohérente, majuscules cohérentes dans tout le texte.\nNe modifie pas : les mots du texte (sauf faute avérée), le style, le contenu, l'ordre des mots, les chiffres, les unités, les références, les sigles, les termes techniques, les noms propres ni les mots en langue étrangère. Conserve exactement la mise en forme d'origine : paragraphes, listes, tirets et retours à la ligne.\nDans le doute sur une formulation ou une graphie (nom propre, terme technique, mot inconnu), ne change rien plutôt que de deviner : ne corrige que les fautes certaines.\nSi le texte ne contient aucune faute, réponds uniquement : Phrase correcte. Un texte très court (un mot, une phrase) se traite de la même façon." },
  { label: "Cohérence", mode: "coherence", tons: false,
    consigne: "Vérifie la cohérence interne de ce texte, sans le modifier et sans proposer de correction. Cherche : les chiffres, unités, dimensions, quantités, références, noms, lieux et dates qui se contredisent ou ne concordent pas ; les calculs faux (un total qui ne correspond pas à la somme des éléments, un pourcentage qui ne tombe pas juste) ; les ordres de grandeur suspects (par exemple une largeur de chaussée de 60 m au lieu de 6 m). Compare le texte uniquement à lui-même, sans source extérieure, et n'invente rien.\nRéponds uniquement par une liste de puces, une par incohérence, numérotées dans l'ordre, chacune écrite exactement sous cette forme :\n- Incohérence 1 · Type : <chiffres, unités, dates, noms, références, calcul ou ordre de grandeur> · <certaine ou à vérifier>\nPassage A : « <extrait recopié mot pour mot, 10 mots maximum> »\nPassage B : « <second extrait recopié mot pour mot, 10 mots maximum ; supprime cette ligne s'il n'y a qu'un seul passage> »\nExplication : <une seule ligne : ce qui ne colle pas, avec les valeurs exactes>\n« certaine » = contradiction ou calcul faux avéré ; « à vérifier » = simple doute. Les extraits doivent être recopiés mot pour mot pour pouvoir être retrouvés dans le document. Si tout est cohérent, réponds uniquement : Aucune incohérence trouvée." },
  { label: "Reformuler", mode: "texte",
    consigne: "Reformule ce texte pour le rendre plus clair et plus fluide. Repère d'abord les informations essentielles du passage (chiffres, décisions, justifications, conditions) et conserve-les toutes. Tu peux alléger ce qui est secondaire (répétitions, tournures lourdes, phrases trop longues) et réorganiser l'ordre des idées si c'est plus clair, mais ne retire jamais un point important et n'ajoute aucune information. Garde exactement les chiffres, unités, références et termes techniques." },
  { label: "Structurer", mode: "texte",
    consigne: "Structure ce texte. Repère d'abord les idées principales, regroupe-les par thème et place l'essentiel en premier, dans un ordre logique adapté au type de texte (par exemple du contexte vers la conclusion pour un rapport). Découpe en paragraphes d'une seule idée, chacun précédé d'un intertitre court, neutre et fidèle au contenu, seulement quand le sujet change vraiment : pas de découpage excessif. Garde autant que possible les phrases d'origine, ne supprime aucune information même secondaire et n'en ajoute aucune. Conserve exactement les chiffres, unités et termes techniques. Garde les listes existantes et regroupe-les si elles se recoupent." },
  { label: "Argumenter", mode: "texte",
    consigne: "Renforce l'argumentation de ce texte. Repère d'abord les choix et affirmations les plus structurants et renforce-les en priorité. Pour chaque choix, suis ce schéma simple : constat, choix retenu, justification, bénéfice. Appuie-toi sur les arguments classiques du métier (sécurité, coût, durabilité, entretien, confort, contraintes réglementaires), sans citer de norme précise sauf si elle figure dans le texte. N'invente aucun fait, aucun chiffre ni aucune référence : si une preuve manque, écris [à compléter]." },
  { label: "Résumer", mode: "texte",
    consigne: "Résume ce texte. Repère d'abord les informations essentielles et garde-les en priorité : chiffres, décisions, conclusions. N'ajoute rien et n'interprète rien : le résumé ne contient que ce qui figure dans le texte, avec les valeurs, unités et termes techniques exacts. Choisis la forme selon le contenu : des tirets pour une énumération, une ou deux phrases pour un raisonnement." },
  { label: "Développer", mode: "texte",
    consigne: "Développe ce texte. Repère d'abord les points essentiels et étoffe-les en priorité. Limite-toi à la forme : transitions, enchaînements et phrases complètes, sans ajouter de justification nouvelle (c'est le rôle d'Argumenter). N'invente aucun chiffre, aucune norme, aucune référence ni aucun fait absent du texte : si une précision manque, écris [à compléter]." },
  { label: "Expliquer", mode: "explication",
    consigne: "Explique ce texte brièvement. Repère d'abord l'essentiel et explique-le en priorité. Ne réécris pas le texte : éclaire-le seulement. Structure courte et fixe : de quoi il s'agit (une phrase) ; termes clés (chaque terme technique, sigle ou abréviation défini en une phrase, sans jargon) ; points à retenir. Signale en une ligne un point ambigu ou qui manque de précision, s'il y en a. Ton explication doit être plus courte que le texte, jamais plus longue." },
  { label: "Traduire", mode: "texte",
    consigne: "Traduis ce texte en anglais comme le ferait un traducteur professionnel : un anglais naturel et fluide, jamais mot à mot, au registre du texte d'origine. Garde exactement les chiffres, unités, sigles, noms propres, lieux et références. Conserve la structure d'origine (paragraphes, listes) avec une ponctuation adaptée à l'anglais. En cas de terme ambigu, choisis le sens le plus probable, sans commentaire ni note." },
];

/* Styles de document : un réglage (un seul choix). Choisi seul, il réécrit le texte dans ce style. */
const STYLES = [
  { label: "Rapport d'étude", mode: "texte",
    consigne: "Réécris ce texte dans le style d'un rapport d'étude (diagnostic, AVP, PRO) : neutre, impersonnel et argumenté. Présente l'existant, analyse, puis conclut." },
  { label: "Notice explicative", mode: "texte",
    consigne: "Réécris ce texte dans le style d'une notice explicative : descriptive et concise. Explique ce qui est prévu (dispositions, matériaux, fonctionnement), sans argumenter." },
  { label: "Appel d'offres", mode: "texte",
    consigne: "Réécris ce texte dans le style d'une réponse à un appel d'offres (mémoire technique) : précis, engagé et vérifiable. Mets en avant la méthodologie, les moyens et les engagements du candidat, avec des formulations comme « Nous proposons… », « Notre équipe assurera… », « Le candidat s'engage à… »." },
  { label: "Compte rendu", mode: "texte",
    consigne: "Réécris ce texte sous forme de compte rendu : factuel et structuré, avec l'objet, les participants s'ils sont mentionnés, les points abordés, les décisions prises et les actions à mener (qui, quoi, quand). N'invente aucun participant, aucune date ni aucune décision : écris [à compléter] si une information manque." },
  { label: "Email", mode: "texte",
    consigne: "Transforme ce texte en e-mail professionnel : courtois, clair et structuré (formule d'appel, objet en une phrase, demande ou information, formule de politesse)." },
  { label: "Présentation", mode: "texte",
    consigne: "Réécris ce texte dans le style d'une présentation PowerPoint : phrases courtes et percutantes, centrées sur les mots-clés, prêtes à être collées dans une diapositive. Ne crée pas de diapositives complètes : transforme seulement ce texte." },
];

/* ---------------------------------------------------------------------
   TONS À COCHER — s'appliquent à toutes les actions sauf « Corriger »
--------------------------------------------------------------------- */
const TONS = [
  // Registre
  { groupe: "Registre", label: "Formel",       consigne: "registre soutenu, vouvoiement, phrases complètes" },
  { groupe: "Registre", label: "Informel",     consigne: "ton direct et simple, tout en restant professionnel" },
  { groupe: "Registre", label: "Familier",     consigne: "ton oral et détendu" },
  // Rigueur
  { groupe: "Rigueur", label: "Neutre",        consigne: "aucun jugement ni émotion" },
  { groupe: "Rigueur", label: "Naturel",      consigne: "écris comme une vraie personne, de façon que personne ne puisse deviner qu'une IA a écrit le texte : phrases de longueurs variées, enchaînements naturels, vocabulaire courant et précis, aucune formule toute faite (« il est important de noter », « en conclusion », « par ailleurs » en série), pas de listes systématiques ni de symétries artificielles" },
  { groupe: "Rigueur", label: "Informatif",    consigne: "factuel, centré sur l'information utile" },
  { groupe: "Rigueur", label: "Précis",        consigne: "vocabulaire exact, chiffres et références conservés, aucune formulation vague" },
  { groupe: "Rigueur", label: "Technique",     consigne: "vocabulaire du métier, explication détaillée des solutions et des choix techniques" },
  // Attitude
  { groupe: "Attitude", label: "Optimiste",    consigne: "rassurant, met en avant les points positifs et les solutions" },
  { groupe: "Attitude", label: "Enthousiaste", consigne: "dynamique et engagé, valorise le projet et la démarche, sans exagération ni promesse non tenable" },
  { groupe: "Attitude", label: "Pessimiste",   consigne: "met en avant les risques, les limites et les points de vigilance" },
  { groupe: "Attitude", label: "Critique",     consigne: "met en évidence les faiblesses, les limites et les points à améliorer, de façon argumentée et constructive" },
  { groupe: "Attitude", label: "Prudent",      consigne: "formulations nuancées, réserves explicites (« sous réserve de… », « il conviendra de vérifier… »)" },
  { groupe: "Attitude", label: "Convaincant",  consigne: "s'appuie sur des preuves et une logique solide pour convaincre un maître d'ouvrage ou un jury, de façon factuelle" },
  // Lecture
  { groupe: "Lecture", label: "Synthétique",   consigne: "va à l'essentiel, phrases courtes" },
  { groupe: "Lecture", label: "Détaillé",      consigne: "développe chaque point avec précision, sans délayer ni répéter" },
  { groupe: "Lecture", label: "Pédagogique",   consigne: "explique simplement, définit les termes techniques" },
];
// Anciens noms (réglages et favoris déjà enregistrés)
const RENOMMAGES = { "Persuasif": "Convaincant", "Réseaux secs": "Réseaux", "Collègue technique": "Expert technique",
  "Vérifier la cohérence": "Cohérence", "Traduire (EN)": "Traduire", "Mail": "Email" };
const AFFICHAGE_KEY = "assistant-ia-word.affichage";

/* Tons contraires : quand l'un est coché, les autres sont grisés */
const TONS_EXCLUSIFS = [
  ["Formel", "Informel", "Familier"],
  ["Optimiste", "Pessimiste"],
  ["Synthétique", "Pédagogique"],
  ["Synthétique", "Détaillé"],
  ["Technique", "Familier"],
  ["Neutre", "Optimiste"], ["Neutre", "Pessimiste"], ["Neutre", "Convaincant"], ["Neutre", "Enthousiaste"],
  ["Enthousiaste", "Pessimiste"],
  ["Critique", "Enthousiaste"], ["Critique", "Optimiste"],
];
function tonsIncompatibles(label) {
  const out = new Set();
  TONS_EXCLUSIFS.forEach((g) => { if (g.includes(label)) g.forEach((x) => x !== label && out.add(x)); });
  return out;
}

/* Domaines d'activité (plusieurs choix) */
const DOMAINES = [
  { label: "VRD",                consigne: "voiries et réseaux divers, terrassements, réseaux humides et secs" },
  { label: "Route",              consigne: "chaussées, structures, couches de roulement, géométrie routière, entretien" },
  { label: "Aménagement urbain", consigne: "espaces publics, cheminements, accessibilité PMR, paysage, mobilier urbain" },
  { label: "Assainissement",     consigne: "eaux usées et pluviales, réseaux, branchements, ouvrages de rétention" },
  { label: "Ouvrage d'art",      consigne: "ponts, murs de soutènement, structures béton et métal, inspection" },
  { label: "Environnement",      consigne: "impacts, milieux naturels, nuisances, déchets, réglementation environnementale" },
  { label: "Hydraulique",        consigne: "écoulements, bassins versants, débits, dimensionnement d'ouvrages hydrauliques" },
  { label: "Trafic",             consigne: "comptages, capacité, carrefours, études de circulation" },
  { label: "Réseaux",            consigne: "éclairage public, télécommunications, électricité, signalisation lumineuse" },
  { label: "Travaux",            consigne: "phasage, exploitation sous circulation, sécurité de chantier, délais, suivi d'exécution" },
];

/* Choix uniques (un seul à la fois, cliquer à nouveau pour désélectionner) */
const FORMES = [
  { label: "Puces",        consigne: "présente le résultat sous forme de liste à tirets, une idée par ligne" },
  { label: "Texte rédigé", consigne: "rédige en paragraphes continus, sans liste à puces" },
  { label: "Mixte",        consigne: "combine une courte introduction rédigée, une liste à tirets pour les points clés, puis une phrase de conclusion" },
];
const LONGUEURS_X = [0.5, 0.75, 1, 1.5, 2];   // crans du curseur de longueur
const LONGUEURS_TXT = { 0.5: "×½", 0.75: "×¾", 1: "identique", 1.5: "×1,5", 2: "×2" };
const LONGUEURS = [
  { label: "Plus court", consigne: "nettement plus court que le texte d'origine" },
  { label: "Identique",  consigne: "longueur proche de celle du texte d'origine" },
  { label: "Plus long",  consigne: "plus développé que le texte d'origine, sans inventer de faits" },
];
const DESTINATAIRES = [
  { label: "Maître d'ouvrage", consigne: "un maître d'ouvrage : clair, orienté décisions, coûts, délais et risques" },
  { label: "Élus",             consigne: "des élus : court, accessible, orienté enjeux pour le territoire et les usagers, peu de jargon" },
  { label: "Grand public",     consigne: "le grand public : simple, sans jargon, termes techniques expliqués" },
  { label: "Expert technique", consigne: "un expert technique : précis, vocabulaire du métier, justifications et références détaillées" },
];


/* ---------------------------------------------------------------------
   2. RÉGLAGES PAR DÉFAUT (modifiables ensuite dans ⚙)
--------------------------------------------------------------------- */
const DEFAULTS = {
  provider: "lmstudio",                 // "lmstudio" ou "claude"
  lmsUrl: "http://localhost:1234/v1",   // adresse du serveur LM Studio
  lmsModel: "",                         // vide = modèle chargé dans LM Studio
  rules: "",                            // règles perso, une par ligne
  protectedTerms: "",                   // termes à ne jamais modifier, un par ligne
  apiKey: "",                           // clé API Anthropic (moteur Claude)
  model: "claude-sonnet-5-5",           // modèle Claude
  saved: false,
};
const MAX_TOKENS_CLAUDE = 8192;   // longueur maximale d'une réponse Claude
const MAX_SOURCE_CHARS = 200000;  // au-delà, le texte est tronqué
const STORAGE_KEY = "assistant-ia-word.settings";
const OPTIONS_KEY = "assistant-ia-word.options";
const HISTORY_KEY = "assistant-ia-word.historique";
const HISTORY_MAX = 30;
const FAV_KEY = "assistant-ia-word.favoris";
const DOCS_KEY = "assistant-ia-word.documents";
const DB_NAME = "assistant-ia-word";          // IndexedDB : documents joints
const DB_STORE = "docs";
const AI_IMPORT_KEY = "assistant-ia-word.transcriptionIA";
let dbPromise = null;
let importing = false;
let importController = null;
const LIBS = {
  pdf: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
  pdfWorker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js",
  docx: "https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js",
};
/* Suggestions de consignes (menu « Suggestions » au-dessus du champ) */
const SUGGESTIONS = [
  "Plus court",
  "Garde le premier paragraphe tel quel",
  "Remplace « … » par « … »",
  "Ajoute un exemple concret",
  "Mets les chiffres en valeur",
  "Supprime les répétitions",
  "Termine par une phrase de conclusion",
];

const ICONE_ENVOI = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const ICONE_STOP = '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5" class="fill"/></svg>';
const PLACEHOLDER_URL = "https://VOTRE-PSEUDO.github.io/assistant-ia-word";

/* ---------------------------------------------------------------------
   CATALOGUE MODIFIABLE (Paramètres › Actions et Réglages rédaction)
   Les listes d'origine ci-dessus sont les valeurs par défaut. Les
   modifications de l'utilisateur sont gardées à part et appliquées
   par-dessus : on peut toujours rétablir l'original.
--------------------------------------------------------------------- */
const CAT_KEY = "assistant-ia-word.catalogue";
const DEF_CAT = {
  actions: ACTIONS.map((a) => ({ label: a.label, consigne: a.consigne, mode: a.mode, tons: a.tons !== false, base: a.label })),
  tons: TONS.map((t) => ({ label: t.label, consigne: t.consigne, groupe: t.groupe, base: t.label })),
  domaines: DOMAINES.map((t) => ({ label: t.label, consigne: t.consigne, base: t.label })),
  formes: FORMES.map((t) => ({ label: t.label, consigne: t.consigne, base: t.label })),
  destinataires: DESTINATAIRES.map((t) => ({ label: t.label, consigne: t.consigne, base: t.label })),
  styles: STYLES.map((t) => ({ label: t.label, consigne: t.consigne, mode: t.mode, base: t.label })),
};
const CAT_LISTS = [   // catégories de réglages d'origine, dans l'ordre d'affichage
  { key: "tons", titre: "Ton" }, { key: "formes", titre: "Forme" }, { key: "destinataires", titre: "Destinataire" },
  { key: "styles", titre: "Style" }, { key: "domaines", titre: "Domaine" },
];
const cloneJson = (x) => JSON.parse(JSON.stringify(x));
function loadCatalog() {
  let st = {};
  try { st = JSON.parse(localStorage.getItem(CAT_KEY) || "{}") || {}; } catch (_) {}
  const cat = { general: typeof st.general === "string" ? st.general : "", cats: Array.isArray(st.cats) ? st.cats : [] };
  Object.keys(DEF_CAT).forEach((k) => { cat[k] = Array.isArray(st[k]) ? st[k] : cloneJson(DEF_CAT[k]); });
  return cat;
}
let catalog = loadCatalog();
let redacCat = "tons";        // catégorie affichée dans « Réglages rédaction »
let setTabName = "general";
function applyCatalog() {
  const fill = (arr, list) => { arr.length = 0; list.forEach((x) => arr.push(Object.assign({}, x))); };
  fill(ACTIONS, catalog.actions.map((a) => Object.assign({}, a, { tons: a.tons !== false })));
  fill(TONS, catalog.tons); fill(DOMAINES, catalog.domaines); fill(FORMES, catalog.formes);
  fill(DESTINATAIRES, catalog.destinataires); fill(STYLES, catalog.styles.map((x) => Object.assign({ mode: "texte" }, x)));
}
function storeCatalog() { try { localStorage.setItem(CAT_KEY, JSON.stringify(catalog)); } catch (_) {} }
applyCatalog();

/* ---------------------------------------------------------------------
   3. ÉTAT
--------------------------------------------------------------------- */
let IN_WORD = false;
let settings = loadSettings();
let history = [];            // conversation envoyée à l'IA
let lastSentSource = null;   // pour ne pas renvoyer le même texte à chaque relance
let controller = null;       // permet d'arrêter une réponse en cours
let autoModelCache = {};     // modèle LM Studio détecté automatiquement
let started = false;
let options = loadOptions();     // { tons: [], forme, longueur, destinataire }
let selectedAction = null;       // action choisie, lancée par le bouton bleu
let frozenSource = null;         // texte figé quand « Suivre la sélection » est désactivé
let browseIndex = -1;            // -1 = conversation en cours ; sinon position dans l'historique
let docs = [];                  // documents de référence (chargés depuis IndexedDB au démarrage)
let pastedSource = false;
const KEEPFMT_KEY = "assistant-ia-word.garderFormat";
const PLACEHOLDER_CIBLE = "Sélectionnez du texte dans Word, ou écrivez / collez ici…";
function autoGrow(t) { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 140) + "px"; }
let lastSelection = "";          // dernière sélection Word non vide (gardée quand on désélectionne)
let selectionKept = false;
let lastReplace = null;          // dernier remplacement, pour pouvoir l'annuler
let lastOriginal = null;         // texte d'origine du dernier remplacement
let lastReplacedText = null;     // texte inséré par le dernier remplacement
let lastRunKey = "";
let variante = false;
let lastActionLabel = "";        // dernière action lancée            // true : relance de la même demande → plus de créativité             // pour donner une variante quand on relance la même action        // texte ciblé collé à la main dans Word
let currentTab = "redac";
// Onglet Chat documents : sa propre conversation, totalement séparée de la Rédaction
let chatHistory = [];
let chatSummary = "";
let chatPool = [];               // extraits déjà envoyés, gardés dans le même ordre
let chatPartial = false;         // true : les documents ne tiennent pas en entier, seuls des extraits sont envoyés
let chatPartialNoted = false;
let chatImages = [];             // images jointes à la prochaine question du Chat (adresses data:)
let chatLong = false;            // documents plus longs que ce qu'un modèle courant accepte : avertissement
let chatLongNoted = false;
let chatQueue = [];              // questions en attente (file d'attente), envoyées à la suite
let chatRunning = false;

const $ = (id) => document.getElementById(id);
const els = {
  main: $("main"), settings: $("settings"), chat: $("chat"), actions: $("actions"),
  preview: $("selection-preview"), manual: $("manual-text"), wholeDoc: $("whole-doc"),
  prompt: $("prompt"), send: $("btn-send"), banner: $("browser-banner"), toast: $("toast"),
  badge: $("engine-badge"), styles: $("styles"), tons: $("tons"),
  forme: $("opt-forme"), destinataire: $("opt-destinataire"),
  lenRange: $("len-range"), lenValue: $("len-value"), lenClear: $("btn-len-clear"),
  splitter: $("splitter"), topZone: document.querySelector(".top-zone"),
  optionsSummary: $("options-summary"), selPill: $("sel-pill"), twoVersions: $("two-versions"),
  rules: $("set-rules"), protectedTerms: $("set-protected"),
  historyPanel: $("history-panel"), actionSummary: $("action-summary"), resetBar: $("reset-confirm"),
  font: $("set-font"), size: $("set-size"),
  docsPanel: $("docs-panel"), docsList: $("docs-list"), docsStatus: $("docs-status"), docsInput: $("docs-input"),
  docsCount: $("docs-count"), useDocs: $("use-docs"), useDocsWrap: $("use-docs-wrap"),
  favList: $("fav-list"), favForm: $("fav-form"), favName: $("fav-name"),
  follow: $("follow-sel"), navBar: $("nav-bar"), navPos: $("nav-pos"), browse: $("browse"),
  domaines: $("opt-domaines"), valeur: $("opt-valeur"), sourceCount: $("source-count"), modeHint: $("mode-hint"),
  suggestMenu: $("suggest-menu"), keepFormat: $("keep-format"), promptPanel: $("prompt-panel"), exportSource: $("export-source"), exportText: $("export-text"),
  chatMain: $("chat-main"), chatDocs: $("chat-docs"), dchat: $("dchat"), dprompt: $("dprompt"), dsend: $("btn-dsend"),
  composerRedac: $("composer-redac"), composerChat: $("composer-chat"),
  docsCard: document.querySelector(".docs-card"), docsAi: $("docs-ai"), importStop: $("btn-import-stop"),
  docReader: $("doc-reader"), readerTitle: $("reader-title"), readerInfo: $("reader-info"), readerBody: $("reader-body"),
  dstop: $("btn-dstop"),
  provider: $("set-provider"), cfgLms: $("cfg-lmstudio"), cfgClaude: $("cfg-claude"),
  lmsUrl: $("set-lms-url"), lmsModel: $("set-lms-model"), testResult: $("test-result"),
  key: $("set-key"), model: $("set-model"),
};

/* ---------------------------------------------------------------------
   4. DÉMARRAGE
--------------------------------------------------------------------- */
function start(inWord) {
  if (started) return;
  started = true;
  IN_WORD = inWord;

  buildActionButtons();
  initCatalogUI();
  renderOptions();
  applyAffichage();
  $("btn-options-clear").addEventListener("click", () => {
    options = optionsVides();
    saveOptions(); renderOptions();
  });
  $("nav-redac").addEventListener("click", () => switchTab("redac"));
  els.lenRange.addEventListener("input", () => { options.longueur = LONGUEURS_X[+els.lenRange.value]; saveOptions(); renderOptions(); });
  els.lenClear.addEventListener("click", (e) => { e.preventDefault(); options.longueur = ""; saveOptions(); renderOptions(); });
  initSplitter();
  initSplitter2();
  let repliee = false;
  try { repliee = localStorage.getItem(FOLD_KEY) === "1"; } catch (_) {}
  if (repliee) setConsigneFolded(true, false);
  $("btn-consigne-fold").addEventListener("click", () => setConsigneFolded(!els.composerRedac.classList.contains("folded"), true));
  $("btn-new").addEventListener("click", () => (els.resetBar.hidden = false));
  $("btn-reset-no").addEventListener("click", () => (els.resetBar.hidden = true));
  $("btn-reset-yes").addEventListener("click", resetAll);
  [els.font, els.size].forEach((x) => x.addEventListener("change", saveAffichage));
  els.selPill.addEventListener("click", () => selectAction(null));
  $("btn-history").addEventListener("click", openHistory);
  $("btn-docs").addEventListener("click", () => switchTab("chat"));
  els.docsInput.addEventListener("change", () => { addDocuments([...els.docsInput.files]); els.docsInput.value = ""; });
  try { els.docsAi.checked = localStorage.getItem(AI_IMPORT_KEY) !== "0"; } catch (_) {}
  els.docsAi.addEventListener("change", () => { try { localStorage.setItem(AI_IMPORT_KEY, els.docsAi.checked ? "1" : "0"); } catch (_) {} });
  els.importStop.addEventListener("click", () => { if (importController) importController.abort(); });
  $("btn-reader-back").addEventListener("click", () => { closeReader(); els.composerChat.hidden = currentTab !== "chat"; });
  const drop = els.chatMain; // toute la page Documents accepte les fichiers glissés
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); 
    const fichiers = [...e.dataTransfer.files];
    const imgs = fichiers.filter((f) => /^image\//.test(f.type));
    imgs.forEach(addChatImage);
    const autres = fichiers.filter((f) => !/^image\//.test(f.type));
    if (autres.length) addDocuments(autres);
  });
  $("btn-fav-add").addEventListener("click", () => { els.favForm.hidden = false; els.favName.value = ""; els.favName.focus(); });
  $("btn-fav-cancel").addEventListener("click", () => (els.favForm.hidden = true));
  $("btn-fav-ok").addEventListener("click", saveFavorite);
  els.favName.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveFavorite(); } });
  $("btn-export").addEventListener("click", exportSettings);
  $("btn-import").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", importSettings);
  $("btn-copy-source").addEventListener("click", async () => {
    const t = await safeGetSource();
    if (t) { await copyText(t); toast("Texte de départ copié"); } else toast("Aucun texte à copier.");
  });
  els.follow.addEventListener("change", async () => {
    frozenSource = null;
    if (els.follow.checked && pastedSource) { pastedSource = false; }
    if (!els.follow.checked) frozenSource = await readWord();
    refreshPreview();
  });
  $("btn-paste-source").addEventListener("click", pasteSource);
  $("btn-select-source").addEventListener("click", () => selectTextIn(els.manual));
  // Le texte ciblé est modifiable : dès qu'on écrit, on arrête de suivre Word
  els.manual.addEventListener("input", () => {
    if (IN_WORD && !pastedSource) { pastedSource = true; els.follow.checked = false; frozenSource = null; }
    updateSourceCount();
  });
  $("btn-suggest").addEventListener("click", () => (els.suggestMenu.hidden = !els.suggestMenu.hidden));
  SUGGESTIONS.forEach((t) => {
    const b = document.createElement("button");
    b.className = "suggest-item";
    b.textContent = t;
    b.addEventListener("click", () => {
      els.prompt.value = els.prompt.value.trim() ? els.prompt.value.trim() + " ; " + t : t;
      els.suggestMenu.hidden = true;
      els.prompt.focus();
    });
    els.suggestMenu.appendChild(b);
  });
  $("btn-export-prompt").addEventListener("click", openExportPrompt);
  els.exportSource.addEventListener("change", buildExportPrompt);
  $("btn-export-copy").addEventListener("click", async () => { await copyText(els.exportText.value); toast("Prompt copié"); });
  $("btn-export-dl").addEventListener("click", () => downloadText(els.exportText.value, "prompt-assistant-ia.txt"));
  $("btn-export-close").addEventListener("click", openSettings);
  $("btn-chat-new").addEventListener("click", newChat);
  els.dsend.addEventListener("click", chatSend);
  $("btn-dattach").addEventListener("click", () => $("dimg-input").click());
  $("dimg-input").addEventListener("change", (e) => { [...e.target.files].forEach(addChatImage); e.target.value = ""; });
  els.dprompt.addEventListener("paste", (e) => {
    const imgs = [...(e.clipboardData ? e.clipboardData.items : [])].filter((i) => i.kind === "file" && /^image\//.test(i.type)).map((i) => i.getAsFile()).filter(Boolean);
    if (imgs.length) { e.preventDefault(); imgs.forEach(addChatImage); }
  });
  els.dstop.addEventListener("click", stopGeneration);
  els.dprompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); chatSend(); }
  });
  $("nav-prev").addEventListener("click", () => navigate(+1));
  $("nav-next").addEventListener("click", () => navigate(-1));
  renderFavorites();
  updateDocsBadge();
  updateModeHint();
  try { els.keepFormat.checked = localStorage.getItem(KEEPFMT_KEY) !== "0"; } catch (_) {}
  els.keepFormat.addEventListener("change", () => { try { localStorage.setItem(KEEPFMT_KEY, els.keepFormat.checked ? "1" : "0"); } catch (_) {} });
  // Paramètres : enregistrement automatique à chaque modification
  [els.provider, els.lmsUrl, els.lmsModel, els.key, els.model, els.rules, els.protectedTerms].forEach((el) => {
    el.addEventListener("input", debounce(autoSaveSettings, 400));
    el.addEventListener("change", autoSaveSettings);
  });
  // Consignes : la zone grandit avec le texte
  [els.prompt, els.dprompt].forEach((t) => t.addEventListener("input", () => autoGrow(t)));
  $("btn-history-clear").addEventListener("click", () => {
    try { localStorage.removeItem(HISTORY_KEY); } catch (_) {}
    browseIndex = -1; els.browse.innerHTML = '<p class="hint">Aucun résultat pour l\'instant.</p>'; updateNav();
  });

  $("btn-settings").addEventListener("click", openSettings);
  $("btn-test").addEventListener("click", testLMStudio);
  $("btn-manifest").addEventListener("click", downloadManifest);
  els.provider.addEventListener("change", showProviderFields);
  els.send.addEventListener("click", () => (controller ? stopGeneration() : launch()));
  els.prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!controller) launch(); }
  });
  els.wholeDoc.addEventListener("change", refreshPreview);

  if (IN_WORD) {
    Office.context.document.addHandlerAsync(
      Office.EventType.DocumentSelectionChanged,
      debounce(refreshPreview, 300)
    );
    refreshPreview();
  } else {
    // Mode test dans un navigateur classique
    els.banner.hidden = false;
    els.wholeDoc.parentElement.hidden = true;
    $("follow-wrap").hidden = true;
    // Bouton "Télécharger le manifeste" quand la page est en ligne (https)
    if (location.protocol === "https:") $("btn-manifest").hidden = false;
  }

  renderDocs();
  loadDocs().then((list) => { docs = list; updateDocsBadge(); renderDocs(); });
}

/* Un seul écran à la fois : Rédaction, Documents, Historique, Paramètres */
function showPanel(panel) {
  closeReader();
  [els.settings, els.historyPanel, els.promptPanel].forEach((p) => (p.hidden = p !== panel));
  els.main.hidden = true;
  els.chatMain.hidden = true;
  els.composerRedac.hidden = true;
  els.composerChat.hidden = true;
  highlightNav(panel === els.historyPanel ? "btn-history" : "btn-settings");
}
function closePanels() {
  [els.settings, els.historyPanel, els.promptPanel].forEach((p) => (p.hidden = true));
  els.main.hidden = currentTab !== "redac";
  els.chatMain.hidden = currentTab !== "chat";
  els.composerRedac.hidden = currentTab !== "redac";
  els.composerChat.hidden = currentTab !== "chat";
  if (currentTab === "chat") renderDocs();
  if (currentTab === "redac") requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  highlightNav(currentTab === "chat" ? "btn-docs" : "nav-redac");
}
function highlightNav(id) {
  ["nav-redac", "btn-docs", "btn-history", "btn-settings"].forEach((x) => $(x).classList.toggle("on", x === id));
}

function switchTab(tab) {
  currentTab = tab;
  closeReader();
  closePanels();
}

/* Bouton « Tout réinitialiser » (après confirmation) : vide la page,
   remet les réglages à zéro. Favoris, documents et historique sont conservés. */
function resetAll() {
  els.resetBar.hidden = true;
  newConversation();
  newChat();
  selectAction(null);
  options = optionsVides();
  saveOptions(); renderOptions();
  els.prompt.value = "";
  els.dprompt.value = ""; autoGrow(els.dprompt);
  autoGrow(els.prompt); autoGrow(els.dprompt);
  els.manual.value = "";
  lastSelection = ""; frozenSource = null; lastReplace = null; lastOriginal = null; lastReplacedText = null;
  if (IN_WORD) {
    pastedSource = false;
    els.follow.checked = true;
    els.wholeDoc.checked = false;
    els.manual.readOnly = false;
    refreshPreview();
  }
  els.sourceCount.textContent = "";
  switchTab("redac");
  toast("Tout est réinitialisé");
}

/* Police et taille de tout le panneau : s'appliquent tout de suite et sont gardées */
function loadAffichage() {
  try { return Object.assign({ font: "", size: "0.66" }, JSON.parse(localStorage.getItem(AFFICHAGE_KEY) || "{}")); }
  catch (_) { return { font: "", size: "0.66" }; }
}
function applyAffichage() {
  const a = loadAffichage();
  if (a.easy === false && a.font === "OpenDyslexic") a.font = "";   // ancien réglage inactif
  els.font.value = a.font; els.size.value = a.size;
  if (els.size.value !== String(a.size)) els.size.value = "0.66";
  document.body.classList.toggle("custom-font", !!a.font);
  document.body.classList.toggle("dys", a.font === "OpenDyslexic" || a.font === "Lexend" || a.font === "Atkinson Hyperlegible");
  document.documentElement.style.setProperty("--easy-font", a.font ? '"' + a.font + '"' : "inherit");
  document.documentElement.style.setProperty("--zoom", a.size || "1");
  document.body.classList.toggle("zoomed", a.size !== "1");
}
function saveAffichage() {
  const a = { font: els.font.value, size: els.size.value };
  try { localStorage.setItem(AFFICHAGE_KEY, JSON.stringify(a)); } catch (_) {}
  applyAffichage();
}

/* Barre à glisser entre les choix et les textes (butées : chaque bloc reste visible) */
const SPLIT_KEY = "assistant-ia-word.separation";
const MIN_SRC_H = 96, MIN_RES_H = 26, OPEN_RES_H = 130;   // hauteurs minimales : texte ciblé, bande du résultat, résultat rouvert
let ensureTexts = () => {};
function initSplitter() {
  const sp = els.splitter, top = els.topZone, main = els.main;
  const MIN_TOP = 44;
  // Texte ciblé (minimum) + barre + résultat réduit à une bande fine + petite marge avant Consigne
  const MIN_TEXTS = MIN_SRC_H + 10 + MIN_RES_H + 6 + 6;
  const NEED_OPEN = MIN_SRC_H + 10 + OPEN_RES_H + 12;   // place à rendre au résultat quand une réponse arrive
  const limits = () => {
    const avail = main.clientHeight - sp.offsetHeight - (els.banner.hidden ? 0 : els.banner.offsetHeight) - 12;
    return { min: MIN_TOP, max: Math.max(MIN_TOP, avail - MIN_TEXTS), avail };
  };
  const setH = (h) => {
    const l = limits();
    h = Math.min(l.max, Math.max(l.min, h));
    top.style.height = h + "px";
    top.style.maxHeight = "none";
    // Contrôle sur la hauteur réellement obtenue : les textes ne doivent jamais passer sous Consigne
    const zone = document.querySelector(".texts-zone");
    for (let i = 0; i < 4 && zone; i++) {
      relayout2();
      const manque = MIN_TEXTS - zone.clientHeight;
      if (manque <= 0 || h <= l.min) break;
      h = Math.max(l.min, h - manque);
      top.style.height = h + "px";
    }
    relayout2();
    return h;
  };
  ensureTexts = () => {
    const zone = document.querySelector(".texts-zone");
    if (zone && zone.clientHeight > 0 && zone.clientHeight < NEED_OPEN) setH(top.offsetHeight - (NEED_OPEN - zone.clientHeight));
  };
  let ratio = null;
  try { ratio = parseFloat(localStorage.getItem(SPLIT_KEY)); } catch (_) {}
  const restore = () => { const l = limits(); if (l.avail > 0) setH(ratio ? ratio * l.avail : Math.min(top.scrollHeight, l.avail * 0.5)); };
  requestAnimationFrame(restore);
  window.addEventListener("resize", restore);
  let startY = 0, startH = 0, dragging = false;
  sp.addEventListener("pointerdown", (e) => {
    dragging = true; startY = e.clientY; startH = top.offsetHeight;
    sp.setPointerCapture(e.pointerId); sp.classList.add("drag"); e.preventDefault();
  });
  sp.addEventListener("pointermove", (e) => { if (dragging) setH(startH + e.clientY - startY); });
  const stop = () => {
    if (!dragging) return;
    dragging = false; sp.classList.remove("drag");
    ratio = top.offsetHeight / limits().avail;
    try { localStorage.setItem(SPLIT_KEY, ratio); } catch (_) {}
  };
  sp.addEventListener("pointerup", stop);
  sp.addEventListener("pointercancel", stop);
  sp.addEventListener("dblclick", () => {
    setH(limits().avail * 0.5); ratio = 0.5;
    try { localStorage.setItem(SPLIT_KEY, ratio); } catch (_) {}
  });
}

/* Barre à glisser entre le texte ciblé et le résultat : chacun garde ses limites */
const SPLIT2_KEY = "assistant-ia-word.separation2";
let relayout2 = () => {};
let ensureResult = () => {};
function initSplitter2() {
  const sp = $("splitter2"), zone = document.querySelector(".texts-zone");
  if (!sp || !zone) return;
  const src = zone.querySelector(".source");
  const MIN_SRC = MIN_SRC_H, MIN_RES = MIN_RES_H;
  let ratio = null;
  try { ratio = parseFloat(localStorage.getItem(SPLIT2_KEY)); } catch (_) {}
  if (!(ratio > 0)) ratio = null;
  const limits = () => {
    const total = zone.clientHeight - sp.offsetHeight;
    return { total, min: MIN_SRC, max: Math.max(MIN_SRC, total - MIN_RES) };
  };
  const setH = (h) => {
    const l = limits();
    h = Math.min(l.max, Math.max(l.min, h));
    src.classList.add("sized");
    src.style.height = h + "px";
    return h;
  };
  relayout2 = () => { if (ratio && zone.clientHeight > 0) setH(ratio * limits().total); };
  // Une réponse arrive : si le résultat est réduit à une bande, on lui rend de la place
  ensureResult = () => {
    ensureTexts();
    const l = limits();
    if (l.total - src.offsetHeight < OPEN_RES_H && src.classList.contains("sized")) {
      const h = setH(Math.max(l.min, l.total - OPEN_RES_H));
      ratio = h / l.total;
      try { localStorage.setItem(SPLIT2_KEY, ratio); } catch (_) {}
    }
  };
  requestAnimationFrame(relayout2);
  window.addEventListener("resize", relayout2);
  let startY = 0, startH = 0, dragging = false;
  sp.addEventListener("pointerdown", (e) => {
    dragging = true; startY = e.clientY; startH = src.offsetHeight;
    sp.setPointerCapture(e.pointerId); sp.classList.add("drag"); e.preventDefault();
  });
  sp.addEventListener("pointermove", (e) => { if (dragging) setH(startH + e.clientY - startY); });
  const stop = () => {
    if (!dragging) return;
    dragging = false; sp.classList.remove("drag");
    ratio = src.offsetHeight / limits().total;
    try { localStorage.setItem(SPLIT2_KEY, ratio); } catch (_) {}
  };
  sp.addEventListener("pointerup", stop);
  sp.addEventListener("pointercancel", stop);
  sp.addEventListener("dblclick", () => {
    ratio = null;
    src.classList.remove("sized"); src.style.height = "";
    try { localStorage.removeItem(SPLIT2_KEY); } catch (_) {}
  });
}

/* Consigne repliable (flèche) : replie le champ ; le bouton d'envoi reste accessible dans la barre */
const FOLD_KEY = "assistant-ia-word.consigneRepliee";
function setConsigneFolded(folded, save) {
  els.composerRedac.classList.toggle("folded", folded);
  $("btn-consigne-fold").setAttribute("aria-expanded", String(!folded));
  const bar = els.composerRedac.querySelector(".composer-bar");
  const zone = els.composerRedac.querySelector(".composer");
  if (folded) bar.appendChild(els.send); else zone.appendChild(els.send);
  if (save) { try { localStorage.setItem(FOLD_KEY, folded ? "1" : "0"); } catch (_) {} }
  window.dispatchEvent(new Event("resize"));
}

if (typeof Office !== "undefined" && Office.onReady) {
  Office.onReady((info) => start(info.host === Office.HostType.Word));
  setTimeout(() => start(false), 8000); // sécurité si Office ne répond pas
} else {
  start(false);
}

/* ---------------------------------------------------------------------
   5. LECTURE DU DOCUMENT WORD
--------------------------------------------------------------------- */
async function getSourceText() {
  selectionKept = false;
  if (!IN_WORD || pastedSource) return els.manual.value.trim();
  if (els.wholeDoc.checked) return readWord();
  if (!els.follow.checked && frozenSource !== null) return frozenSource;
  const text = await readWord();
  // Après « Remplacer », Word sélectionne le nouveau texte : on repart toujours du texte d'origine
  if (text && lastReplacedText && lastOriginal && text.replace(/\s+/g, " ").trim() === lastReplacedText.replace(/\s+/g, " ").trim()) {
    selectionKept = true;
    return lastOriginal;
  }
  if (text) { lastSelection = text; return text; }
  // Rien n'est sélectionné : on garde le dernier texte sélectionné
  if (lastSelection) { selectionKept = true; return lastSelection; }
  return "";
}

// Bouton « Coller » : met le contenu du presse-papiers dans le texte ciblé
async function pasteSource() {
  let txt = null;
  try { txt = await navigator.clipboard.readText(); } catch (_) {}
  if (IN_WORD) {
    // Le texte collé remplace la sélection Word : on arrête de suivre la sélection
    pastedSource = true;
    els.follow.checked = false;
  }
  if (txt) {
    els.manual.value = txt;
    toast("Texte collé");
  } else {
    els.manual.focus();
    toast("Collez votre texte avec Ctrl + V");
  }
}

async function readWord() {
  return Word.run(async (ctx) => {
    const target = els.wholeDoc.checked ? ctx.document.body : ctx.document.getSelection();
    target.load("text");
    await ctx.sync();
    return (target.text || "").trim();
  });
}

async function refreshPreview() {
  if (!IN_WORD) { updateSourceCount(); return; }
  if (pastedSource && !els.wholeDoc.checked) { els.manual.readOnly = false; updateSourceCount(); return; }
  try {
    const text = await getSourceText();
    els.manual.readOnly = els.wholeDoc.checked;
    if (!text) {
      els.manual.value = "";
      els.manual.placeholder = els.wholeDoc.checked ? "Le document est vide." : PLACEHOLDER_CIBLE;
      els.sourceCount.textContent = "";
      return;
    }
    if (els.wholeDoc.checked) { els.manual.value = ""; els.manual.placeholder = "Tout le document est ciblé."; }
    else if (document.activeElement !== els.manual) { els.manual.value = text; els.manual.placeholder = PLACEHOLDER_CIBLE; }
    const etat = els.wholeDoc.checked ? "" : !els.follow.checked ? " · figé" : selectionKept ? " · texte d'origine" : "";
    els.sourceCount.textContent = countWords(text).toLocaleString("fr-FR") + " mots · " + text.length.toLocaleString("fr-FR") + " caractères" + etat;
  } catch (e) {
    console.error(e);
  }
}

function updateSourceCount() {
  const t = els.manual.value.trim();
  els.sourceCount.textContent = t ? countWords(t).toLocaleString("fr-FR") + " mots · " + t.length.toLocaleString("fr-FR") + " caractères" : "";
}

// Bouton « Cibler » : le résultat devient le texte ciblé
function setTarget(text) {
  if (IN_WORD) {
    pastedSource = true;
    els.follow.checked = false;
  }
  els.manual.value = text;
  updateSourceCount();
  newConversation();
  toast("Résultat placé dans le texte ciblé");
}

// Sélectionne le texte affiché dans le panneau (pour le copier ou le retoucher)
function selectTextIn(el) {
  if (!el) return;
  if (el.tagName === "TEXTAREA") { el.focus(); el.select(); return; }
  const r = document.createRange();
  r.selectNodeContents(el);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(r);
}

// Bouton « Nettoyer » : remet en forme un texte copié d'un PDF, sans IA
function nettoyerTexte(t) {
  return t
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")                       // caractères invisibles, césures
    .replace(/\uFB00/g, "ff").replace(/\uFB01/g, "fi").replace(/\uFB02/g, "fl").replace(/\uFB03/g, "ffi").replace(/\uFB04/g, "ffl")
    .replace(/[\u00A0\u2007\u202F\t]/g, " ")                              // espaces spéciales
    .replace(/\r\n?/g, "\n")
    .replace(/^[ ]*[•▪◦●■□➢►\uF0B7\uF0A7-][ ]+/gm, "- ")                   // puces variées → tiret
    .replace(/([a-zàâäéèêëîïôöùûüç])-\n([a-zàâäéèêëîïôöùûüç])/g, "$1$2")  // mot coupé en fin de ligne
    .replace(/([^.!?:;\n])\n(?!\n|- )([a-zàâäéèêëîïôöùûüç(])/g, "$1 $2") // phrase coupée en fin de ligne
    .replace(/[ ]{2,}/g, " ")
    .replace(/ +([,.])/g, "$1")
    .replace(/^ +| +$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function cleanSource() {
  const t = await safeGetSource();
  if (!t) { toast("Aucun texte à nettoyer."); return; }
  const propre = nettoyerTexte(t);
  if (IN_WORD) {
    pastedSource = true;
    els.follow.checked = false;
  }
  els.manual.value = propre;
  updateSourceCount();
  toast(propre === t ? "Le texte était déjà propre" : "Texte nettoyé");
}

/* ---------------------------------------------------------------------
   6. ÉCRITURE DANS LE DOCUMENT WORD
--------------------------------------------------------------------- */
const aDuGras = (t) => /\*\*[^*]+\*\*/.test(t);
const sansMarques = (t) => t.replace(/\*\*([^*]+)\*\*/g, "$1");
function versHtml(t) {
  const esc = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").split("\n").join("<br>");
}

async function wordReplace(text) {
  await Word.run(async (ctx) => {
    const sel = ctx.document.getSelection();
    sel.load("text");
    sel.font.load("name,size,color");
    await ctx.sync();
    if (!sel.text || !sel.text.trim()) {
      throw new Error("Aucun texte n'est sélectionné dans Word. Sélectionnez de nouveau le passage, puis cliquez sur « Remplacer ».");
    }
    const original = sel.text;
    const police = { name: sel.font.name, size: sel.font.size, color: sel.font.color };
    const r = aDuGras(text) ? sel.insertHtml(versHtml(text), "Replace") : sel.insertText(text, "Replace");
    if (els.keepFormat.checked) {
      // Conserver la mise en forme : police, taille et couleur du passage d'origine
      if (police.name) r.font.name = police.name;
      if (police.size) r.font.size = police.size;
      if (police.color) r.font.color = police.color;
    }
    ctx.trackedObjects.add(r);
    await ctx.sync();
    lastReplace = { range: r, original };
    lastOriginal = original.trim();
    lastReplacedText = sansMarques(text);
  });
}

// Annule le dernier remplacement : remet le texte d'origine
async function undoReplace() {
  if (!lastReplace) throw new Error("Aucun remplacement à annuler.");
  const { range, original } = lastReplace;
  await Word.run(range, async (ctx) => {
    range.insertText(original, "Replace");
    ctx.trackedObjects.remove(range);
    await ctx.sync();
  });
  lastReplace = null;
  lastReplacedText = null;
}

async function wordInsertAfter(text) {
  await Word.run(async (ctx) => {
    const lastParagraph = ctx.document.getSelection().paragraphs.getLast();
    if (aDuGras(text)) {
      const p = lastParagraph.insertParagraph("", "After");
      p.insertHtml(versHtml(text), "Start");
    } else {
      lastParagraph.insertParagraph(text, "After");
    }
    await ctx.sync();
  });
}

async function wordComment(text) {
  if (!Office.context.requirements.isSetSupported("WordApi", "1.4")) {
    throw new Error("Cette version de Word ne permet pas d'ajouter des commentaires depuis un complément.");
  }
  await Word.run(async (ctx) => {
    ctx.document.getSelection().insertComment(sansMarques(text));
    await ctx.sync();
  });
}

/* ---------------------------------------------------------------------
   7. ACTIONS ET CONVERSATION
--------------------------------------------------------------------- */
// Bouton bleu : lance l'action choisie, ou la consigne libre
async function launch() {
  if (controller) return;
  els.suggestMenu.hidden = true;
  const extra = els.prompt.value.trim();
  // Une consigne écrite juste après un résultat (même action, même texte) affine ce résultat
  if (selectedAction && extra && history.length && lastActionLabel === selectedAction.label) {
    const src = await safeGetSource();
    if (src === lastSentSource) { await sendPrompt(extra); updateModeHint(); return; }
  }
  const styleSeul = !selectedAction && !extra && options.style ? STYLES.find((x) => x.label === options.style) : null;
  if (selectedAction || styleSeul) {
    // L'action reste choisie : relancer donne une nouvelle variante, toujours depuis le texte d'origine
    const ok = await runAction(selectedAction || Object.assign({}, styleSeul, { estStyle: true }), extra);
    if (ok) { els.prompt.value = ""; autoGrow(els.prompt); }
  } else if (extra) {
    await sendPrompt(extra);
  } else {
    toast("Choisissez une action, ou écrivez une consigne.");
  }
  updateModeHint();
}

// Indique ce que fera la consigne écrite dans le champ
function updateModeHint() {
  if (!els.modeHint) return;
  els.modeHint.textContent = selectedAction && history.length && lastActionLabel === selectedAction.label
    ? "Vide : nouvelle variante · consigne : affine"
    : selectedAction ? "Consigne : précise l'action"
    : history.length ? "Consigne : affine le dernier résultat"
    : "Consigne : s'applique au texte ciblé";
}

function selectAction(action) {
  selectedAction = action;
  ACTIONS.forEach((a) => a.button.classList.toggle("selected", a === action));
  els.selPill.hidden = !action;
  els.selPill.textContent = action ? action.label + "  ×" : "";
  els.actionSummary.textContent = action ? "· " + action.label : "";
  els.send.classList.toggle("ready", !!action);
  updateModeHint();
}

async function runAction(action, extra) {
  const source = await safeGetSource();
  if (source === null) return false;
  if (!source) {
    toast(IN_WORD ? "Sélectionnez d'abord du texte dans Word." : "Collez d'abord un texte dans « Texte ciblé ».");
    return false;
  }
  newConversation(); // une action démarre une conversation neuve
  lastSentSource = source;
  const avecOptions = action.tons !== false;
  let consigne = action.consigne;
  lastActionLabel = action.label;
  const runKey = action.label + "|" + source + "|" + JSON.stringify(options) + "|" + (extra || "");
  variante = runKey === lastRunKey;
  lastRunKey = runKey;
  if (extra) consigne += "\n\nConsigne complémentaire de l'utilisateur : " + extra;
  const nbMots = countWords(source);
  let ignorerLongueur = false;
  if ((action.base || action.label) === "Résumer") {
    const f = options.longueur && options.longueur <= 1 ? options.longueur : 1;
    consigne += " Le résumé doit faire au maximum " + cibleMots(nbMots, f / 3) + " mots (le texte en compte " + nbMots + ") : garde uniquement l'essentiel.";
    ignorerLongueur = true;
  }
  if (avecOptions) consigne += optionsConsigne(action.estStyle, nbMots, ignorerLongueur);
  const ref = action.mode === "correction" ? null : docsContext(source + " " + (extra || ""));
  const resume = avecOptions ? optionsResume() : "";
  const label = action.label + (resume ? " · " + resume : "") + (extra ? "\n« " + extra + " »" : "") + (ref ? "\nDocuments : " + ref.label : "");
  await ask((ref ? ref.text : "") + buildMessage(consigne, source), label, source.length, action.mode, source, action.label);
  return true;
}

// Champ du bas sans action choisie : c'est toujours une consigne sur le texte, jamais une question
async function sendPrompt(consigneUtilisateur) {
  variante = false;
  const source = await safeGetSource();
  if (source === null) return;
  const suite = history.length && (!source || source === lastSentSource);
  if (!suite && !source) {
    toast(IN_WORD ? "Sélectionnez d'abord du texte dans Word." : "Collez d'abord un texte dans « Texte ciblé ».");
    return;
  }
  els.prompt.value = ""; autoGrow(els.prompt);
  const ref = docsContext(consigneUtilisateur + " " + (source || ""));
  let content;
  if (suite) {
    const dernier = [...history].reverse().find((m) => m.role === "assistant");
    content = "Consigne : " + consigneUtilisateur +
      "\nApplique cette consigne au dernier texte que tu as produit et renvoie uniquement le texte modifié." + optionsConsigne(false, dernier ? countWords(sansMarques(dernier.content)) : 0);
  } else {
    newConversation();
    lastSentSource = source;
    content = buildMessage("Applique cette consigne au texte ci-dessous et renvoie uniquement le texte modifié. Consigne : " +
      consigneUtilisateur + optionsConsigne(false, countWords(source)), source);
  }
  await ask((ref ? ref.text : "") + content, "Consigne : " + consigneUtilisateur + (ref ? "\nDocuments : " + ref.label : ""),
    suite ? 0 : source.length, "texte", suite ? lastSentSource : source, "Consigne");
}

function buildMessage(consigne, source) {
  if (source.length > MAX_SOURCE_CHARS) {
    source = source.slice(0, MAX_SOURCE_CHARS);
    toast("Texte très long : seuls les " + MAX_SOURCE_CHARS.toLocaleString("fr-FR") + " premiers caractères sont envoyés.");
  }
  return consigne + "\n\nTexte :\n<<<\n" + source + "\n>>>";
}

async function safeGetSource() {
  try {
    return await getSourceText();
  } catch (e) {
    showError("Impossible de lire le document : " + e.message);
    return null;
  }
}

function newConversation() { // Rédaction uniquement : la discussion du Chat documents n'est pas touchée
  stopGeneration();
  history = [];
  lastSentSource = null;
  els.chat.innerHTML = "";
  updateModeHint();
}

async function ask(content, displayLabel, attachedChars, mode, source, historyLabel) {
  if (settings.provider === "claude" && !settings.apiKey) {
    openSettings();
    toast("Ajoutez d'abord votre clé API Claude.");
    return;
  }

  // (plus de bulle de rappel des choix au-dessus du résultat)
  history.push({ role: "user", content });
  ensureResult();
  const versions = 1;
  const call = settings.provider === "claude" ? callClaude : callLMStudio;
  let firstAnswer = null;
  setBusy(true);

  for (let v = 1; v <= versions; v++) {
    const bubble = addAssistantBubble(versions > 1 ? "Version " + v : "");
    controller = new AbortController();
    let raw = "";
    let stop = false;
    try {
      // La 2e version est générée avec plus de créativité pour être différente
      await call(history, (chunk) => {
        raw += chunk;
        bubble.body.textContent = sansMarques(withoutThinking(raw)) || "Réflexion…";
        scrollToBottom();
      }, controller.signal, v === 1 && !variante ? 0.4 : 0.9);
      const answer = cleanText(withoutThinking(raw), content.includes("Mise en valeur :"));
      if (!answer) throw new Error("Le modèle n'a renvoyé aucun texte.");
      if (firstAnswer === null) firstAnswer = answer;
      showAnswer(bubble, answer, mode, source);
      saveToHistory(historyLabel || "Résultat", answer, mode, source);
    } catch (e) {
      const partial = cleanText(withoutThinking(raw));
      if (e.name === "AbortError") {
        bubble.body.textContent = partial + (partial ? "\n\n" : "") + "[Réponse interrompue]";
        if (partial) {
          if (firstAnswer === null) firstAnswer = partial;
          addTools(bubble, partial, mode);
        }
      } else {
        bubble.root.remove();
        showError(e.message);
      }
      stop = true;
    } finally {
      bubble.body.classList.remove("streaming");
    }
    if (stop) break;
  }

  if (firstAnswer !== null) history.push({ role: "assistant", content: firstAnswer });
  else history.pop();
  setBusy(false);
  updateModeHint();
  scrollToBottom();
}

// Affiche un texte avec ses mots en gras (**…**)
function setRich(el, text) {
  el.textContent = "";
  text.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
    const m = part.match(/^\*\*([^*]+)\*\*$/);
    if (m) { const b = document.createElement("strong"); b.textContent = m[1]; el.appendChild(b); }
    else if (part) el.appendChild(document.createTextNode(part));
  });
}

function showAnswer(bubble, answer, mode, source) {
  if (mode === "coherence" && /^aucune incoh[eé]rence/i.test(answer.trim())) {
    bubble.root.classList.add("ok");
    bubble.body.textContent = "Texte cohérent — aucune incohérence trouvée.";
    return;
  }
  if (mode === "coherence") {
    const items = parseCoherence(answer);
    if (items.length) {
      renderCoherence(bubble.body, items);
      addTools(bubble, answer, "explication");
      return;
    }
    mode = "explication";
  }
  if (mode === "correction" && source) {
    showCorrection(bubble, source, answer);
  } else {
    setRich(bubble.body, answer);
    addTools(bubble, answer, mode);
  }
  checkProtectedTerms(bubble, source, sansMarques(answer));
  if (source && !/^(phrase|texte) correct/i.test(answer) && mode !== "explication") {
    const wc = document.createElement("div");
    wc.className = "wc";
    const n0 = countWords(source), n1 = countWords(sansMarques(answer));
    wc.textContent = "Mots : " + n0 + " → " + n1 + (options.longueur && mode === "texte" ? " · cible ≈ " + cibleMots(n0, options.longueur) : "");
    bubble.root.insertBefore(wc, bubble.body.nextSibling);
  }
}

/* ---------------------------------------------------------------------
   COHÉRENCE : puces numérotées (type, explication) et bouton « Aller à »
--------------------------------------------------------------------- */
function parseCoherence(text) {
  const items = [];
  let cur = null;
  const unq = (t) => t.trim().replace(/^[«"“]\s*/, "").replace(/\s*[»"”]\.?$/, "").trim();
  (text || "").split("\n").forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    let m = line.match(/^[-•*]?\s*Incoh[ée]rence\s*(\d+)\s*(.*)$/i);
    if (m) {
      const rest = m[2] || "";
      const type = (rest.match(/Type\s*:\s*([^·|;\n]+)/i) || [])[1];
      const lvl = rest.match(/(certaine?|[àa]\s*v[ée]rifier)/i);
      cur = { n: +m[1], type: (type || "").trim(), level: lvl ? (/^certain/i.test(lvl[1]) ? "certaine" : "à vérifier") : "", passages: [], expl: "" };
      items.push(cur);
      return;
    }
    if (!cur) return;
    m = line.match(/^Passage\s*[A-Z0-9]?\s*:\s*(.*)$/i);
    if (m) { const q = unq(m[1]); if (q) cur.passages.push(q); return; }
    m = line.match(/^Explication\s*:\s*(.*)$/i);
    if (m) { cur.expl = m[1].trim(); return; }
    cur.expl += (cur.expl ? " " : "") + line.replace(/^[-•*]\s*/, "");
  });
  return items.filter((i) => i.expl || i.passages.length);
}

function renderCoherence(body, items) {
  body.textContent = "";
  body.classList.add("coh");
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  items.forEach((it) => {
    const box = el("div", "coh-item");
    const head = el("div", "coh-head");
    head.appendChild(el("span", "coh-n", "Incohérence " + it.n));
    if (it.type) head.appendChild(el("span", "coh-type", it.type));
    if (it.level) head.appendChild(el("span", "coh-level" + (it.level === "certaine" ? " sure" : ""), it.level));
    box.appendChild(head);
    if (it.expl) box.appendChild(el("div", "coh-expl", it.expl));
    if (IN_WORD && it.passages.length) {
      const go = el("div", "coh-go");
      it.passages.slice(0, 2).forEach((q, i) => {
        const b = el("button", "tool", it.passages.length > 1 ? "Aller à " + (i + 1) : "Aller à");
        b.title = "Sélectionner dans Word : « " + q + " »";
        b.addEventListener("click", async () => { try { await wordGoTo(q); } catch (e) { toast(e.message); } });
        go.appendChild(b);
      });
      box.appendChild(go);
    }
    body.appendChild(box);
  });
}

// Retrouve un court extrait dans le document Word et le sélectionne (sans rien surligner de façon permanente)
async function wordGoTo(passage) {
  const norm = (t) => t.replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"').replace(/\s+/g, " ").trim();
  const q = norm(passage);
  const words = q.split(" ");
  const base = [q, words.slice(0, 7).join(" "), words.slice(-7).join(" ")];
  const tries = [];
  base.forEach((t) => {
    [t, t.replace(/'/g, "’")].forEach((v) => {
      v = v.replace(/\^/g, "^^").slice(0, 250);
      if (v.length >= 3 && !tries.includes(v)) tries.push(v);
    });
  });
  let found = false;
  await Word.run(async (ctx) => {
    for (const t of tries) {
      const res = ctx.document.body.search(t, { matchCase: false });
      res.load("items");
      await ctx.sync();
      if (res.items.length) { res.items[0].select(); await ctx.sync(); found = true; return; }
    }
  });
  if (!found) throw new Error("Passage introuvable dans le document (il a peut-être été modifié).");
}

function countWords(t) {
  return ((t || "").match(/[^\s«»"“”'’.,;:!?()\-–—]+/g) || []).length;
}

// Avertit si un terme protégé présent dans le texte d'origine a disparu
function checkProtectedTerms(bubble, source, answer) {
  if (!source || /^(phrase|texte) correct/i.test(answer)) return;
  const missing = protectedList().filter((t) => source.includes(t) && !answer.includes(t));
  if (!missing.length) return;
  const w = document.createElement("div");
  w.className = "warn";
  w.textContent = "Attention : terme protégé modifié ou absent — " + missing.join(", ") + ". Vérifiez avant d'insérer.";
  bubble.root.insertBefore(w, bubble.body.nextSibling);
}

function protectedList() {
  return (settings.protectedTerms || "").split(/\n|;/).map((t) => t.trim()).filter(Boolean);
}

/* ---------------------------------------------------------------------
   8. CONSIGNES GÉNÉRALES DONNÉES À L'IA
--------------------------------------------------------------------- */
const GENERAL_DEFAULT = [
  "Tu es un assistant de rédaction technique intégré dans Microsoft Word, sous forme de panneau latéral. Le domaine d'activité choisi dans les réglages précise le vocabulaire à employer.",
  "",
  "Écriture :",
  "- Tu écris comme un rédacteur humain : phrases naturelles, simples et variées, ponctuation sobre, sans tirets d'incise ni points-virgules à répétition, sans formules toutes faites ni tournures de robot.",
  "- Sois précis et synthétique : va à l'essentiel, chaque phrase doit apporter une information utile, sans remplissage, sans répétition et sans formule de politesse.",
  "",
  "Règles de réponse :",
  "- Quand on te demande de transformer un texte (reformuler, corriger, développer, résumer, traduire, changer de style), réponds UNIQUEMENT avec le texte final, prêt à être collé dans le document : pas d'introduction, pas de conclusion, pas de guillemets, pas de commentaire.",
  "- Écris en texte brut, sans Markdown : pas de **, pas de #, pas de tableau. Pour une liste, utilise des tirets « - ».",
  "- Garde la langue du texte d'origine, sauf demande de traduction.",
  "- Conserve la structure (paragraphes, listes) sauf si la consigne demande de la changer.",
  "- Une explication est brève : au plus aussi longue que le texte expliqué, idéalement plus courte.",
  "",
  "Fiabilité technique :",
  "- N'invente jamais de chiffres, de dimensions, de normes, de références réglementaires, de noms de lieux ni de faits absents du texte.",
  "- Si une précision manque pour rédiger correctement, écris [à compléter] à l'endroit concerné.",
  "- Conserve exactement les valeurs, unités, références, sigles et termes techniques du texte d'origine (ex. « 6,50 m », « 12 % », « art. 3.2 »).",
].join("\n");

function systemPrompt() {
  const lines = [(catalog.general && catalog.general.trim()) || GENERAL_DEFAULT];
  const rules = (settings.rules || "").split("\n").map((r) => r.trim()).filter(Boolean);
  if (rules.length) lines.push("", "Règles personnelles de l'utilisateur (à respecter toujours) :", ...rules.map((r) => "- " + r));
  const prot = protectedList();
  if (prot.length) lines.push("", "Termes à recopier exactement, sans jamais les modifier, traduire ni reformuler : " + prot.join(" ; "));
  return lines.join("\n");
}

// Consignes ajoutées à la demande selon les réglages du texte
// Longueur visée en mots, d'après le curseur
function cibleMots(nbMots, facteur) { return Math.max(8, Math.round(nbMots * facteur)); }

function optionsConsigne(styleDejaDansAction, nbMots, ignorerLongueur) {
  const parts = [];
  const st = STYLES.find((x) => x.label === options.style);
  if (st && !styleDejaDansAction) parts.push("Style : " + st.consigne);
  if (options.tons.length) {
    const choisis = TONS.filter((t) => options.tons.includes(t.label));
    let txt = "Ton (applique-les tous en même temps, sans contredire les règles de fiabilité) :\n" +
      choisis.map((t) => "- " + t.label + " : " + t.consigne).join("\n");
    parts.push(txt);
  }
  if (options.domaines.length) {
    const choisis = DOMAINES.filter((d) => options.domaines.includes(d.label));
    parts.push("Domaine(s) d'activité : utilise le vocabulaire, les préoccupations et les tournures propres à " +
      choisis.map((d) => d.label + " (" + d.consigne + ")").join(" ; ") + ".");
  }
  const one = (list, val, titre) => {
    const o = list.find((x) => x.label === val);
    if (o) parts.push(titre + " : " + o.consigne + ".");
  };
  one(FORMES, options.forme, "Forme");
  catalog.cats.forEach((c) => {
    const v = ((options.perso || {})[c.id] || []).map((l) => c.items.find((i) => i.label === l)).filter(Boolean);
    if (v.length) parts.push(c.titre + " : " + v.map((i) => i.label + " (" + i.consigne + ")").join(" ; ") + ".");
  });
  if (options.longueur && !ignorerLongueur) {
    const f = options.longueur;
    const quoi = f === 1 ? "la même longueur que le texte d'origine (à 10 % près)"
      : f < 1 ? "un texte nettement plus court, environ " + LONGUEURS_TXT[f].replace("×", "") + " de la longueur d'origine"
      : "un texte environ " + LONGUEURS_TXT[f].replace("×", "") + " fois plus long que l'original, sans inventer de faits (écris [à compléter] si une information manque)";
    parts.push("LONGUEUR IMPÉRATIVE : " + quoi + (nbMots ? ", soit environ " + cibleMots(nbMots, f) + " mots (le texte d'origine en compte " + nbMots + ")." : ".") +
      " Respecte cette longueur avant tout le reste.");
  }
  one(DESTINATAIRES, options.destinataire, "Destinataire : adapte le texte pour");
  if (options.valeur) parts.push("Mise en valeur : encadre avec ** seulement 3 à 5 mots-clés ou chiffres importants (exemple : **50 m**). N'utilise aucune autre mise en forme.");
  return parts.length ? "\n\n" + parts.join("\n\n") : "";
}

function optionsResume() {
  const perso = [].concat(...Object.values(options.perso || {}));
  return options.tons.concat(options.domaines, perso, [options.style, options.forme, options.longueur ? "Longueur " + LONGUEURS_TXT[options.longueur] : "", options.destinataire, options.valeur ? "Mise en valeur" : ""].filter(Boolean)).join(", ");
}

/* ---------------------------------------------------------------------
   9. MOTEUR LM STUDIO (serveur local, format OpenAI)
--------------------------------------------------------------------- */
function lmsBase(raw) {
  let u = (raw || settings.lmsUrl || DEFAULTS.lmsUrl).trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(u)) u = "http://" + u;
  if (!/\/v1$/i.test(u)) u += "/v1";
  return u;
}

// Adresse d'un autre PC du réseau (192.168.x.x…) : on le signale au navigateur
function networkOptions(url) {
  try {
    const h = new URL(url).hostname;
    if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return { targetAddressSpace: "local" };
  } catch (_) {}
  return {};
}

function lmsUnreachable(base) {
  return "Impossible de joindre LM Studio à l'adresse " + base + ".\n" +
    "Vérifiez dans LM Studio, onglet Developer :\n" +
    "1. le serveur est démarré (Status : Running) ;\n" +
    "2. l'option « Enable CORS » est activée ;\n" +
    "3. un modèle est chargé.\n" +
    "Si une fenêtre demande l'accès au réseau local, cliquez sur Autoriser.\n" +
    "Dans Word sur le web, cette connexion est bloquée : utilisez Word installé sur le PC.";
}

async function listLMStudioModels(base) {
  let res;
  try {
    res = await fetch(base + "/models", Object.assign({ method: "GET" }, networkOptions(base)));
  } catch (_) {
    throw new Error(lmsUnreachable(base));
  }
  if (!res.ok) throw new Error("LM Studio a répondu par une erreur " + res.status + ".");
  const data = await res.json();
  return (data.data || []).map((m) => m.id).filter((id) => !/embed/i.test(id));
}

async function callLMStudio(messages, onText, signal, temperature, system) {
  const base = lmsBase();
  let model = settings.lmsModel;
  if (!model) {
    if (!autoModelCache[base]) {
      const models = await listLMStudioModels(base);
      if (!models.length) throw new Error("Aucun modèle trouvé dans LM Studio. Téléchargez et chargez un modèle, puis réessayez.");
      autoModelCache[base] = models[0];
    }
    model = autoModelCache[base];
  }

  let res;
  try {
    res = await fetch(base + "/chat/completions", Object.assign({
      method: "POST",
      signal,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system || systemPrompt() }].concat(messages.slice(-20)),
        temperature: temperature || 0.4,
        stream: true,
      }),
    }, networkOptions(base)));
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error(lmsUnreachable(base));
  }

  if (!res.ok) {
    let detail = "";
    try {
      const j = await res.json();
      detail = typeof j.error === "string" ? j.error : (j.error && j.error.message) || "";
    } catch (_) {}
    if (/context|token/i.test(detail)) {
      throw new Error("Texte trop long pour le modèle. Dans LM Studio, rechargez le modèle avec une « Context Length » plus grande (ex. 16384), ou sélectionnez un passage plus court.\n(" + detail + ")");
    }
    if (/model/i.test(detail) || res.status === 404) {
      autoModelCache = {};
      throw new Error("Modèle introuvable dans LM Studio. Dans les Paramètres, cliquez « Tester la connexion » puis choisissez un modèle de la liste.\n(" + detail + ")");
    }
    throw new Error("LM Studio a renvoyé une erreur " + res.status + (detail ? " : " + detail : "."));
  }

  await readEventStream(res, (evt) => {
    if (evt.error) throw new Error(typeof evt.error === "string" ? evt.error : evt.error.message || "Erreur LM Studio.");
    const delta = evt.choices && evt.choices[0] && evt.choices[0].delta;
    if (delta && delta.content) onText(delta.content);
  });
}

async function testLMStudio() {
  const box = els.testResult;
  box.hidden = false;
  box.className = "test-result";
  box.textContent = "Connexion en cours…";
  const base = lmsBase(els.lmsUrl.value);
  try {
    const models = await listLMStudioModels(base);
    const current = els.lmsModel.value;
    els.lmsModel.innerHTML = "";
    const auto = new Option("Automatique (modèle chargé dans LM Studio)", "");
    els.lmsModel.add(auto);
    models.forEach((id) => els.lmsModel.add(new Option(id, id)));
    if (current && models.includes(current)) els.lmsModel.value = current;
    autoModelCache = {};
    box.className = "test-result ok";
    box.textContent = models.length
      ? "Connecté à LM Studio. " + models.length + " modèle(s) trouvé(s). Cliquez sur Enregistrer."
      : "Serveur joint, mais aucun modèle n'est disponible. Chargez un modèle dans LM Studio.";
  } catch (e) {
    box.className = "test-result ko";
    box.textContent = e.message;
  }
}

/* ---------------------------------------------------------------------
   10. MOTEUR CLAUDE (API Anthropic)
--------------------------------------------------------------------- */
async function callClaude(messages, onText, signal, temperature, system) { // (la variété vient du modèle)
  let res;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": settings.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: settings.model || DEFAULTS.model,
        max_tokens: MAX_TOKENS_CLAUDE,
        system: system || systemPrompt(),
        messages: messages.slice(-20),
        stream: true,
      }),
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error("Connexion impossible à l'API Claude. Vérifiez votre connexion internet (ou le pare-feu de l'entreprise).");
  }

  if (!res.ok) {
    let detail = "";
    try { detail = (await res.json()).error?.message || ""; } catch (_) {}
    const messagesErreur = {
      400: "Requête refusée : " + detail,
      401: "Clé API invalide. Vérifiez-la dans les Paramètres.",
      403: "Accès refusé : " + detail,
      404: "Modèle introuvable. Vérifiez le nom du modèle dans les Paramètres.",
      429: "Trop de demandes ou crédit épuisé. Patientez un instant ou vérifiez votre crédit sur console.anthropic.com.",
      529: "Le service est surchargé. Réessayez dans quelques secondes.",
    };
    throw new Error(messagesErreur[res.status] || "Erreur " + res.status + " : " + detail);
  }

  await readEventStream(res, (evt) => {
    if (evt.type === "content_block_delta" && evt.delta && evt.delta.type === "text_delta") onText(evt.delta.text);
    else if (evt.type === "error") throw new Error(evt.error?.message || "Erreur pendant la réponse.");
  });
}

/* ---------------------------------------------------------------------
   11. LECTURE D'UNE RÉPONSE EN FLUX (commun aux deux moteurs)
--------------------------------------------------------------------- */
async function readEventStream(res, onEvent) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const handle = (line) => {
    if (!line.startsWith("data:")) return;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") return;
    let evt;
    try { evt = JSON.parse(data); } catch (_) { return; }
    onEvent(evt);
  };
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    lines.forEach((l) => handle(l.replace(/\r$/, "")));
  }
  if (buffer) handle(buffer.replace(/\r$/, ""));
}

function stopGeneration() {
  if (controller) controller.abort();
}

/* ---------------------------------------------------------------------
   12. AFFICHAGE
--------------------------------------------------------------------- */
function addUserBubble(label, attachedChars) {
  const d = document.createElement("div");
  d.className = "msg user";
  d.textContent = label;
  if (attachedChars) {
    const s = document.createElement("span");
    s.className = "attach";
    s.textContent = attachedChars.toLocaleString("fr-FR") + " caractères joints";
    d.appendChild(s);
  }
  els.chat.appendChild(d);
  scrollToBottom();
}

function addAssistantBubble(title) {
  const root = document.createElement("div");
  root.className = "msg assistant";
  if (title) {
    const t = document.createElement("div");
    t.className = "version-title";
    t.textContent = title;
    root.appendChild(t);
  }
  const body = document.createElement("div");
  body.className = "body streaming";
  root.appendChild(body);
  els.chat.appendChild(root);
  scrollToBottom();
  return { root, body };
}

function addTools(bubble, text, mode) {
  const bar = document.createElement("div");
  bar.className = "msg-tools";
  const add = (label, fn, main) => {
    const b = document.createElement("button");
    b.className = "tool" + (main ? " main-tool" : "");
    b.textContent = label;
    b.addEventListener("click", async () => {
      try { await fn(); } catch (e) { showError(e.message); }
    });
    bar.appendChild(b);
    return b;
  };
  const plain = sansMarques(text);
  if (IN_WORD) {
    if (mode === "chat") {
      add("Insérer", async () => { await wordInsertAfter(text); toast("Texte inséré"); }, true);
      add("Commenter", async () => { await wordComment(text); toast("Commentaire ajouté"); });
    } else if (mode === "explication") {
      add("Commenter", async () => { await wordComment(text); toast("Commentaire ajouté"); }, true);
      add("Insérer", async () => { await wordInsertAfter(text); toast("Texte inséré"); });
    } else {
      add("Remplacer", async () => {
        await wordReplace(text);
        toast("Sélection remplacée");
        // Bouton « Annuler » : remet le texte d'origine dans Word
        document.querySelectorAll(".tool.undo").forEach((x) => x.remove());
        const u = add("Annuler", async () => { await undoReplace(); u.remove(); toast("Texte d'origine rétabli"); });
        u.classList.add("undo");
        bar.insertBefore(u, bar.children[1]);
      }, true);
      add("Insérer", async () => { await wordInsertAfter(text); toast("Texte inséré"); });
      add("Commenter", async () => { await wordComment(text); toast("Commentaire ajouté"); });
    }
  }
  if (mode !== "chat") add("Cibler", async () => setTarget(plain)).title = "Mettre ce résultat dans le texte ciblé pour le retravailler";
  add("Copier", async () => { await copyText(plain); toast("Copié"); }, !IN_WORD);
  add("Sélect.", async () => selectTextIn(bubble.body));
  bubble.root.appendChild(bar);
}

function showError(message) {
  const d = document.createElement("div");
  d.className = "msg error";
  d.textContent = message;
  els.chat.appendChild(d);
  scrollToBottom();
}

function setBusy(busy) {
  [els.send].forEach((b) => {
    b.innerHTML = busy ? ICONE_STOP : ICONE_ENVOI;
    b.title = busy ? "Arrêter" : "Envoyer";
    b.classList.toggle("stop", busy);
  });
  els.dstop.hidden = !busy;
  document.querySelectorAll(".action, .chip, .nav-btn").forEach((b) => (b.disabled = busy));
  if (!busy) { controller = null; renderOptions(); renderFavorites(); updateNav(); setTimeout(chatPump, 0); }
}

function updateBadge() { /* l'étiquette du moteur n'est plus affichée */ }

function scrollToBottom() {
  els.chat.scrollTop = els.chat.scrollHeight;
}

let toastTimer;
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (els.toast.hidden = true), 2600);
}

/* ---------------------------------------------------------------------
   13. PARAMÈTRES (enregistrés sur cet ordinateur uniquement)
--------------------------------------------------------------------- */
function loadSettings() {
  try {
    return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
  } catch (_) {
    return Object.assign({}, DEFAULTS);
  }
}

function showProviderFields() {
  const isClaude = els.provider.value === "claude";
  els.cfgClaude.hidden = !isClaude;
  els.cfgLms.hidden = isClaude;
}

function openSettings() {
  els.provider.value = settings.provider;
  els.lmsUrl.value = settings.lmsUrl;
  if (settings.lmsModel && ![...els.lmsModel.options].some((o) => o.value === settings.lmsModel)) {
    els.lmsModel.add(new Option(settings.lmsModel, settings.lmsModel));
  }
  els.lmsModel.value = settings.lmsModel;
  els.key.value = settings.apiKey;
  els.model.value = settings.model;
  els.rules.value = settings.rules || "";
  els.protectedTerms.value = settings.protectedTerms || "";
  els.testResult.hidden = true;
  showProviderFields();
  showPanel(els.settings);
}

function closeSettings() {
  closePanels();
}

function autoSaveSettings() { saveSettings(true); }

function saveSettings(silencieux) {
  settings = {
    provider: els.provider.value,
    lmsUrl: els.lmsUrl.value.trim() || DEFAULTS.lmsUrl,
    lmsModel: els.lmsModel.value,
    apiKey: els.key.value.trim(),
    model: els.model.value.trim() || DEFAULTS.model,
    rules: els.rules.value.trim(),
    protectedTerms: els.protectedTerms.value.trim(),
    saved: true,
  };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
  autoModelCache = {};
  updateBadge();
  if (!silencieux) toast("Paramètres enregistrés");
}

/* ---------------------------------------------------------------------
   14. MANIFESTE AUTOMATIQUE
   Depuis la page en ligne (mode test), génère manifest.xml avec la bonne
   adresse : aucune modification manuelle du manifeste n'est nécessaire.
--------------------------------------------------------------------- */
async function downloadManifest() {
  try {
    const here = location.origin + location.pathname.replace(/\/[^/]*$/, "");
    const res = await fetch("manifest.xml", { cache: "no-store" });
    if (!res.ok) throw new Error("manifest.xml introuvable à côté de cette page.");
    const xml = (await res.text()).split(PLACEHOLDER_URL).join(here);
    const url = URL.createObjectURL(new Blob([xml], { type: "application/xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "manifest.xml";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("manifest.xml téléchargé");
  } catch (e) {
    showError("Téléchargement du manifeste impossible : " + e.message);
  }
}

/* ---------------------------------------------------------------------
   TONS : affichage et mémorisation
--------------------------------------------------------------------- */
function loadOptions() {
  const d = optionsVides();
  try { return sanitizeOptions(Object.assign(d, JSON.parse(localStorage.getItem(OPTIONS_KEY) || "{}"))); } catch (_) { return d; }
}

// Retire les tons contraires (garde le premier coché)
function optionsVides() {
  return { tons: [], domaines: [], style: "", forme: "", longueur: "", destinataire: "", valeur: false, perso: {} };
}

function sanitizeOptions(o) {
  const kept = [];
  const rn = (x) => RENOMMAGES[x] || x;
  o = Object.assign({}, o, {
    tons: (o.tons || []).map(rn), domaines: (o.domaines || []).map(rn), destinataire: rn(o.destinataire || ""),
  });
  (o.tons || []).forEach((t) => {
    if (TONS.some((x) => x.label === t) && !kept.some((k) => tonsIncompatibles(k).has(t))) kept.push(t);
  });
  const domaines = (o.domaines || []).filter((x) => DOMAINES.some((d) => d.label === x));
  const style = STYLES.some((x) => x.label === rn(o.style || "")) ? rn(o.style || "") : "";
  const dest = DESTINATAIRES.some((d) => d.label === o.destinataire) ? o.destinataire : "";
  const anciens = { "Plus court": 0.5, "Identique": 1, "Plus long": 1.5 };
  let longueur = anciens[o.longueur] !== undefined ? anciens[o.longueur] : Number(o.longueur);
  if (!LONGUEURS_X.includes(longueur)) longueur = "";
  const forme = FORMES.some((f) => f.label === o.forme) ? o.forme : "";
  const perso = {};
  catalog.cats.forEach((c) => {
    const v = ((o.perso || {})[c.id] || []).filter((l) => c.items.some((i) => i.label === l));
    if (v.length) perso[c.id] = c.multi ? v : v.slice(0, 1);
  });
  return { tons: kept, domaines, style, forme, longueur, destinataire: dest, valeur: !!o.valeur, perso };
}
function saveOptions() {
  try { localStorage.setItem(OPTIONS_KEY, JSON.stringify(options)); } catch (_) {}
}

function chip(label, on, title, onClick, disabled) {
  const b = document.createElement("button");
  b.className = "chip" + (on ? " on" : "");
  b.textContent = label;
  b.title = title;
  b.disabled = !!disabled;
  b.setAttribute("aria-pressed", on);
  b.addEventListener("click", onClick);
  return b;
}

function renderOptions() {
  // Tons : plusieurs choix
  els.tons.innerHTML = "";
  TONS.forEach((t) => {
    const on = options.tons.includes(t.label);
    const bloquant = options.tons.find((x) => tonsIncompatibles(x).has(t.label));
    const titre = bloquant ? "Incompatible avec « " + bloquant + " »" : t.consigne;
    els.tons.appendChild(chip(t.label, on, titre, () => {
      options.tons = on ? options.tons.filter((x) => x !== t.label) : options.tons.concat(t.label);
      saveOptions(); renderOptions();
    }, !!bloquant || !!controller));
  });
  // Domaines : plusieurs choix
  els.domaines.innerHTML = "";
  DOMAINES.forEach((d) => {
    const on = options.domaines.includes(d.label);
    els.domaines.appendChild(chip(d.label, on, d.consigne, () => {
      options.domaines = on ? options.domaines.filter((x) => x !== d.label) : options.domaines.concat(d.label);
      saveOptions(); renderOptions();
    }, !!controller));
  });
  // Style, forme, longueur, destinataire : un seul choix
  [["style", STYLES, els.styles], ["forme", FORMES, els.forme], ["destinataire", DESTINATAIRES, els.destinataire]]
    .forEach(([key, list, box]) => {
      box.innerHTML = "";
      list.forEach((o) => {
        const on = options[key] === o.label;
        box.appendChild(chip(o.label, on, o.consigne, () => {
          options[key] = on ? "" : o.label;
          saveOptions(); renderOptions();
        }, !!controller));
      });
    });
  // Curseur de longueur
  const iLen = options.longueur ? LONGUEURS_X.indexOf(options.longueur) : 2;
  els.lenRange.value = iLen;
  els.lenRange.classList.toggle("inactive", !options.longueur);
  els.lenRange.disabled = !!controller;
  els.lenValue.textContent = options.longueur ? LONGUEURS_TXT[options.longueur] : "libre";
  els.lenClear.hidden = !options.longueur;
  // Catégories personnelles
  const bp = $("opt-perso");
  bp.innerHTML = "";
  catalog.cats.forEach((c) => {
    const grp = document.createElement("div");
    grp.className = "grp";
    const t = document.createElement("div"); t.className = "grp-title"; t.textContent = c.titre;
    const box = document.createElement("div"); box.className = "chips";
    c.items.forEach((it) => {
      const cur = (options.perso || {})[c.id] || [];
      const on = cur.includes(it.label);
      box.appendChild(chip(it.label, on, it.consigne, () => {
        options.perso = options.perso || {};
        const now = options.perso[c.id] || [];
        options.perso[c.id] = on ? now.filter((x) => x !== it.label) : (c.multi ? now.concat(it.label) : [it.label]);
        if (!options.perso[c.id].length) delete options.perso[c.id];
        saveOptions(); renderOptions();
      }, !!controller));
    });
    if (!c.items.length) { const m = document.createElement("span"); m.className = "muted"; m.textContent = "aucun réglage (Paramètres › Réglages rédaction)"; box.appendChild(m); }
    grp.append(t, box); bp.appendChild(grp);
  });
  els.valeur.innerHTML = "";
  els.valeur.appendChild(chip("Mots-clés en gras", options.valeur, "Met en gras quelques mots-clés et chiffres importants", () => {
    options.valeur = !options.valeur;
    saveOptions(); renderOptions();
  }, !!controller));
  const r = optionsResume();
  els.optionsSummary.textContent = r ? "· " + r : "· aucun";
  $("btn-options-clear").hidden = !r;
}

/* ---------------------------------------------------------------------
   HISTORIQUE des résultats (30 derniers, sur cet ordinateur)
--------------------------------------------------------------------- */
function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch (_) { return []; }
}

function saveToHistory(label, answer, mode, source) {
  if (/^(phrase|texte) correct|^aucune incoh/i.test(answer)) return;
  const list = loadHistory();
  list.unshift({ date: new Date().toISOString(), label, answer, mode, source: (source || "").slice(0, 6000) });
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, HISTORY_MAX))); } catch (_) {}
}

function openHistory() {
  const list = loadHistory();
  browseIndex = list.length ? 0 : -1;
  renderHistory();
  if (list.length) showBrowse(list[0], true);
  else els.browse.innerHTML = '<p class="hint">Aucun résultat pour l\'instant.</p>';
  updateNav();
  showPanel(els.historyPanel);
}

function renderHistory() { /* la liste n'est plus affichée : navigation par flèches */ }

/* ---------------------------------------------------------------------
   NAVIGATION ← → (panneau Historique) : texte de départ et résultat ensemble
--------------------------------------------------------------------- */
function updateNav() {
  const list = loadHistory();
  if (browseIndex >= list.length) browseIndex = list.length - 1;
  $("nav-prev").disabled = !!controller || browseIndex < 0 || browseIndex >= list.length - 1;
  $("nav-next").disabled = !!controller || browseIndex <= 0;
  els.navPos.textContent = !list.length ? "Aucun résultat"
    : browseIndex === 0 ? "Résultat actuel · " + list.length + " / " + list.length
    : "Ancien résultat · " + (list.length - browseIndex) + " / " + list.length;
  els.navBar.classList.toggle("old", browseIndex > 0);
}

// +1 = plus ancien, -1 = plus récent
function navigate(step) {
  const list = loadHistory();
  const next = browseIndex + step;
  if (next < 0 || next >= list.length) return;
  browseIndex = next;
  showBrowse(list[browseIndex], browseIndex === 0);
  updateNav();
  renderHistory();
}

function showBrowse(h, isCurrent) {
  els.browse.innerHTML = "";
  els.browse.className = "browse " + (isCurrent ? "current" : "old");
  const d = new Date(h.date);
  const head = document.createElement("div");
  head.className = "hist-head";
  const tag = document.createElement("span");
  tag.className = "state-tag";
  tag.textContent = isCurrent ? "Actuel" : "Ancien";
  head.append(tag, document.createTextNode(" " + h.label + " — " + d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })));

  const src = document.createElement("div");
  src.className = "msg source-view";
  const st = document.createElement("div");
  st.className = "version-title";
  st.textContent = "Texte de départ";
  const sb = document.createElement("div");
  sb.className = "body";
  sb.textContent = h.source || "(non enregistré)";
  const sbar = document.createElement("div");
  sbar.className = "msg-tools";
  const cp = document.createElement("button");
  cp.className = "tool";
  cp.textContent = "Copier";
  cp.addEventListener("click", async () => { await copyText(h.source || ""); toast("Texte de départ copié"); });
  const sl = document.createElement("button");
  sl.className = "tool";
  sl.textContent = "Sélect.";
  sl.addEventListener("click", () => selectTextIn(sb));
  sbar.append(cp, sl);
  src.append(st, sb, sbar);

  const res = document.createElement("div");
  res.className = "msg assistant";
  const rt = document.createElement("div");
  rt.className = "version-title";
  rt.textContent = "Résultat";
  const rb = document.createElement("div");
  rb.className = "body";
  const itemsCoh = h.mode === "coherence" ? parseCoherence(h.answer) : [];
  if (itemsCoh.length) renderCoherence(rb, itemsCoh); else setRich(rb, h.answer);
  res.append(rt, rb);
  if (h.source && h.mode !== "explication" && h.mode !== "coherence") {
    const wc = document.createElement("div");
    wc.className = "wc";
    wc.textContent = "Mots : " + countWords(h.source) + " → " + countWords(sansMarques(h.answer));
    res.appendChild(wc);
  }
  addTools({ root: res, body: rb }, h.answer, h.mode === "explication" || h.mode === "coherence" ? "explication" : "texte");
  els.browse.append(head, src, res);
}

/* ---------------------------------------------------------------------
   FAVORIS : sauvegarde de l'action + des réglages du texte
--------------------------------------------------------------------- */
function loadFavorites() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch (_) { return []; }
}
function storeFavorites(list) {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (_) {}
}

function saveFavorite() {
  const name = els.favName.value.trim();
  if (!name) { toast("Donnez un nom au favori."); return; }
  const list = loadFavorites().filter((f) => f.name !== name);
  list.push({ name, action: selectedAction ? selectedAction.label : "", options: JSON.parse(JSON.stringify(options)) });
  storeFavorites(list);
  els.favForm.hidden = true;
  renderFavorites();
  toast("Favori « " + name + " » enregistré");
}

function applyFavorite(f) {
  const rn = (x) => RENOMMAGES[x] || x;
  const fo = Object.assign({}, f.options || {});
  if (STYLES.some((x) => x.label === rn(f.action))) fo.style = rn(f.action);   // anciens favoris : style choisi comme action
  options = sanitizeOptions(fo);
  saveOptions();
  renderOptions();
  selectAction(ACTIONS.find((a) => a.label === rn(f.action)) || null);
  toast("Favori « " + f.name + " » activé — il ne reste qu'à lancer");
}

function renderFavorites() {
  const list = loadFavorites();
  els.favList.innerHTML = "";
  if (!list.length) {
    els.favList.innerHTML = '<span class="muted" title="Choisissez une action et des réglages, puis « Enregistrer »">aucun</span>';
    return;
  }
  list.forEach((f) => {
    const wrap = document.createElement("span");
    wrap.className = "fav";
    const fo = sanitizeOptions(f.options || {});
    const details = [f.action].concat(fo.tons, fo.domaines, [fo.style,(f.options || {}).forme, (f.options || {}).longueur, (f.options || {}).destinataire]).filter(Boolean).join(", ");
    const b = chip(f.name, false, details || "Réglages vides", () => applyFavorite(f), !!controller);
    const del = document.createElement("button");
    del.className = "fav-del";
    del.textContent = "×";
    del.title = "Supprimer ce favori";
    del.addEventListener("click", () => { storeFavorites(loadFavorites().filter((x) => x.name !== f.name)); renderFavorites(); });
    wrap.append(b, del);
    els.favList.appendChild(wrap);
  });
}

/* ---------------------------------------------------------------------
   PARAMÈTRES › ACTIONS et RÉGLAGES RÉDACTION : création, modification,
   ordre, suppression, rétablissement de l'original
--------------------------------------------------------------------- */

// Confirmation en deux clics (les fenêtres confirm() ne sont pas fiables dans Word)
function twoStep(btn, fn) {
  if (btn.dataset.armed) { delete btn.dataset.armed; fn(); return; }
  const txt = btn.textContent;
  btn.dataset.armed = "1"; btn.textContent = "Confirmer ?";
  setTimeout(() => { if (btn.isConnected) { btn.textContent = txt; delete btn.dataset.armed; } }, 3000);
}
function newId() { return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function catList(key) {
  if (key === "actions") return catalog.actions;
  if (key.startsWith("cat:")) { const c = catalog.cats.find((x) => x.id === key.slice(4)); return c ? c.items : []; }
  return catalog[key] || [];
}
function catTitle(key) {
  if (key.startsWith("cat:")) { const c = catalog.cats.find((x) => x.id === key.slice(4)); return c ? c.titre : ""; }
  const k = CAT_LISTS.find((x) => x.key === key); return k ? k.titre : "";
}
function defItem(key, base) { return base && DEF_CAT[key] ? DEF_CAT[key].find((x) => x.base === base) : null; }

// Appliqué après chaque modification du catalogue
function catChanged() {
  storeCatalog();
  applyCatalog();
  buildActionButtons();
  options = sanitizeOptions(options);
  saveOptions();
  renderOptions();
  renderCatalogUI();
}

function buildActionButtons() {
  const keep = selectedAction ? selectedAction.label : null;
  els.actions.innerHTML = "";
  ACTIONS.forEach((a) => {
    const b = document.createElement("button");
    b.className = "action";
    b.textContent = a.label;
    b.title = a.consigne;
    b.addEventListener("click", () => selectAction(selectedAction === a ? null : a));
    a.button = b;
    els.actions.appendChild(b);
  });
  selectedAction = keep ? ACTIONS.find((a) => a.label === keep) || null : null;
  if (started || keep) selectAction(selectedAction);
}

function setSettingsTab(name) {
  setTabName = name;
  document.querySelectorAll(".set-tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
  ["general", "actions", "redac"].forEach((t) => { $("tab-" + t).hidden = t !== name; });
  if (name === "actions") $("set-general").value = (catalog.general && catalog.general.trim()) || GENERAL_DEFAULT;
  renderCatalogUI();
}

function moveItem(key, i, d) {
  const list = catList(key), j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  catChanged();
}

function catRow(key, list, i) {
  const it = list[i];
  const row = document.createElement("div");
  row.className = "cat-row";
  const mk = (txt, cls, title, fn, dis) => {
    const b = document.createElement("button");
    b.className = cls; b.textContent = txt; b.title = title || ""; b.disabled = !!dis;
    b.addEventListener("click", (e) => fn(e.currentTarget)); return b;
  };
  const arrows = document.createElement("span");
  arrows.className = "cat-arrows";
  arrows.append(mk("▲", "cat-mv", "Monter", () => moveItem(key, i, -1), i === 0), mk("▼", "cat-mv", "Descendre", () => moveItem(key, i, 1), i === list.length - 1));
  const name = document.createElement("span");
  name.className = "cat-name"; name.textContent = it.label; name.title = it.consigne;
  row.append(arrows, name, mk("Modifier", "link-btn", "", () => openCatEditor(key, i)));
  const canDelete = key === "actions" ? !it.base : true;
  if (canDelete) row.append(mk("Supprimer", "link-btn muted-btn", "Supprimer « " + it.label + " »", (b) => twoStep(b, () => { list.splice(i, 1); catChanged(); })));
  return row;
}

function renderCatalogUI() {
  // Actions
  const la = $("cat-actions");
  if (!la) return;
  la.innerHTML = "";
  catalog.actions.forEach((_, i) => la.appendChild(catRow("actions", catalog.actions, i)));
  // Réglages : catégories
  const tabs = $("cat-tabs");
  tabs.innerHTML = "";
  const all = CAT_LISTS.map((c) => ({ key: c.key, titre: c.titre })).concat(catalog.cats.map((c) => ({ key: "cat:" + c.id, titre: c.titre })));
  if (!all.some((c) => c.key === redacCat)) redacCat = "tons";
  all.forEach((c) => tabs.appendChild(chip(c.titre, c.key === redacCat, "Voir les réglages « " + c.titre + " »", () => { redacCat = c.key; closeEditors(); renderCatalogUI(); })));
  const addCat = document.createElement("button");
  addCat.className = "link-btn"; addCat.textContent = "+ Catégorie";
  addCat.addEventListener("click", () => openCatEditor("newcat", -1));
  tabs.appendChild(addCat);
  const li = $("cat-items");
  li.innerHTML = "";
  const list = catList(redacCat);
  list.forEach((_, i) => li.appendChild(catRow(redacCat, list, i)));
  $("cat-items-title").textContent = "Réglages de « " + catTitle(redacCat) + " »";
  const custom = redacCat.startsWith("cat:");
  $("btn-cat-edit").hidden = !custom;
  $("btn-cat-delete").hidden = !custom;
  $("btn-cat-reset").hidden = custom;
}

function closeEditors() { ["editor-actions", "editor-redac"].forEach((id) => { const b = $(id); if (b) { b.hidden = true; b.innerHTML = ""; } }); }

function openCatEditor(key, index) {
  closeEditors();
  const boxId = key === "actions" ? "editor-actions" : "editor-redac";
  const box = $(boxId);
  box.hidden = false; box.innerHTML = "";
  const field = (label, el) => { const l = document.createElement("label"); l.textContent = label; l.appendChild(el); box.appendChild(l); return el; };
  const input = (v, ph) => { const e = document.createElement("input"); e.value = v || ""; e.placeholder = ph || ""; e.maxLength = 60; return e; };
  const area = (v, rows) => { const e = document.createElement("textarea"); e.value = v || ""; e.rows = rows; return e; };
  const title = document.createElement("div");
  title.className = "grp-title";
  box.appendChild(title);
  const btns = document.createElement("div");
  btns.className = "row tight";
  const mkBtn = (txt, cls, fn) => { const b = document.createElement("button"); b.className = cls; b.textContent = txt; b.addEventListener("click", fn); btns.appendChild(b); return b; };

  // Catégorie personnelle : nouvelle ou renommée
  if (key === "newcat" || key === "editcat") {
    const cur = key === "editcat" ? catalog.cats.find((c) => c.id === redacCat.slice(4)) : null;
    title.textContent = cur ? "Modifier la catégorie" : "Nouvelle catégorie";
    const nom = field("Nom de la catégorie", input(cur ? cur.titre : "", "Ex. Niveau de détail"));
    const multi = document.createElement("select");
    multi.add(new Option("Un seul choix à la fois", "0")); multi.add(new Option("Plusieurs choix possibles", "1"));
    multi.value = cur && cur.multi ? "1" : "0";
    field("Choix", multi);
    mkBtn("Enregistrer", "primary small", () => {
      const t = nom.value.trim();
      if (!t) { toast("Donnez un nom à la catégorie."); return; }
      if (cur) { cur.titre = t; cur.multi = multi.value === "1"; }
      else { const c = { id: newId(), titre: t, multi: multi.value === "1", items: [] }; catalog.cats.push(c); redacCat = "cat:" + c.id; }
      closeEditors(); catChanged();
    });
    mkBtn("Annuler", "ghost small", closeEditors);
    box.appendChild(btns);
    nom.focus();
    return;
  }

  const list = catList(key);
  const isNew = index < 0;
  const it = isNew ? { label: "", consigne: "", mode: "texte", tons: true } : list[index];
  const orig = isNew ? null : defItem(key, it.base);
  const isAction = key === "actions";
  const special = isAction && (it.mode === "correction" || it.mode === "coherence");
  title.textContent = isNew ? (isAction ? "Nouvelle action" : "Nouveau réglage") : "Modifier : « " + it.label + " »";
  const nom = field(isAction ? "Nom du bouton" : "Nom du réglage", input(it.label));
  const cons = field(isAction ? "Consigne de l'action" : "Consigne donnée à l'IA", area(it.consigne, isAction ? 9 : 4));
  let modeSel = null, tonsBox = null;
  if (isAction && !special) {
    modeSel = document.createElement("select");
    modeSel.add(new Option("Texte à coller dans Word (remplace la sélection)", "texte"));
    modeSel.add(new Option("Explication à lire (proposée en commentaire)", "explication"));
    modeSel.value = it.mode === "explication" ? "explication" : "texte";
    field("Résultat", modeSel);
    const l = document.createElement("label");
    l.className = "toggle plain";
    tonsBox = document.createElement("input"); tonsBox.type = "checkbox"; tonsBox.checked = it.tons !== false;
    l.append(tonsBox, " Appliquer les réglages cochés (ton, forme, destinataire…)");
    box.appendChild(l);
  }
  if (isAction && it.mode === "coherence") {
    const h = document.createElement("p");
    h.className = "hint warn";
    h.textContent = "Attention : les boutons « Aller à » de Cohérence dépendent du format de réponse décrit dans cette consigne (lignes « Incohérence… », « Passage A : … »). Gardez ce format.";
    box.appendChild(h);
  }
  mkBtn("Enregistrer", "primary small", () => {
    const label = nom.value.trim(), consigne = cons.value.trim();
    if (!label || !consigne) { toast("Le nom et la consigne sont obligatoires."); return; }
    if (list.some((x, j) => j !== index && x.label === label)) { toast("Ce nom existe déjà."); return; }
    const oldLabel = it.label;
    const next = Object.assign({}, it, { label, consigne });
    if (isAction) { if (modeSel) next.mode = modeSel.value; if (tonsBox) next.tons = tonsBox.checked; }
    if (isNew) list.push(next); else list[index] = next;
    if (!isNew && oldLabel !== label) renameInOptions(key, oldLabel, label);
    closeEditors(); catChanged();
  });
  if (orig) mkBtn("Rétablir l'original", "ghost small", () => {
    list[index] = Object.assign({}, it, cloneJson(orig));
    closeEditors(); catChanged();
  });
  mkBtn("Annuler", "ghost small", closeEditors);
  box.appendChild(btns);
  nom.focus();
}

// Un réglage renommé garde son état coché
function renameInOptions(key, oldL, newL) {
  const sw = (arr) => arr.map((x) => (x === oldL ? newL : x));
  if (key === "tons") options.tons = sw(options.tons);
  else if (key === "domaines") options.domaines = sw(options.domaines);
  else if (key === "formes" && options.forme === oldL) options.forme = newL;
  else if (key === "destinataires" && options.destinataire === oldL) options.destinataire = newL;
  else if (key === "styles" && options.style === oldL) options.style = newL;
  else if (key.startsWith("cat:")) { const id = key.slice(4); if (options.perso && options.perso[id]) options.perso[id] = sw(options.perso[id]); }
}

function initCatalogUI() {
  document.querySelectorAll(".set-tab").forEach((b) => b.addEventListener("click", () => { closeEditors(); setSettingsTab(b.dataset.tab); }));
  $("btn-action-add").addEventListener("click", () => openCatEditor("actions", -1));
  $("btn-item-add").addEventListener("click", () => openCatEditor(redacCat, -1));
  $("btn-cat-edit").addEventListener("click", () => openCatEditor("editcat", -1));
  $("btn-cat-delete").addEventListener("click", (e) => twoStep(e.currentTarget, () => {
    const c = catalog.cats.find((x) => x.id === redacCat.slice(4));
    if (!c) return;
    catalog.cats = catalog.cats.filter((x) => x !== c); redacCat = "tons"; closeEditors(); catChanged();
  }));
  $("btn-cat-reset").addEventListener("click", (e) => twoStep(e.currentTarget, () => {
    catalog[redacCat] = cloneJson(DEF_CAT[redacCat]); closeEditors(); catChanged();
  }));
  $("btn-actions-reset").addEventListener("click", (e) => twoStep(e.currentTarget, () => {
    catalog.actions = cloneJson(DEF_CAT.actions); closeEditors(); catChanged();
  }));
  const gen = $("set-general");
  gen.addEventListener("input", debounce(() => {
    const v = gen.value.trim();
    catalog.general = v === GENERAL_DEFAULT.trim() ? "" : v;
    storeCatalog();
  }, 400));
  $("btn-general-reset").addEventListener("click", () => { catalog.general = ""; storeCatalog(); gen.value = GENERAL_DEFAULT; toast("Prompt général rétabli"); });
  renderCatalogUI();
}

/* ---------------------------------------------------------------------
   EXPORT / IMPORT des réglages (sans la clé API)
--------------------------------------------------------------------- */
async function exportSettings() {
  const data = {
    app: "assistant-ia-word", version: 1,
    settings: Object.assign({}, settings, { apiKey: "" }),
    options, favoris: loadFavorites(), catalogue: catalog,
  };
  const json = JSON.stringify(data, null, 2);
  try {
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "assistant-ia-reglages.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (_) {}
  await copyText(json);
  toast("Réglages exportés (fichier téléchargé et copié)");
}

async function importSettings(e) {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== "assistant-ia-word") throw new Error("ce fichier ne vient pas de l'Assistant IA");
    const keepKey = settings.apiKey;
    settings = Object.assign({}, DEFAULTS, data.settings || {}, { apiKey: keepKey, saved: true });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
    if (data.options) { options = sanitizeOptions(data.options); saveOptions(); }
    if (Array.isArray(data.favoris)) storeFavorites(data.favoris);
    if (data.catalogue && typeof data.catalogue === "object") {
      try { localStorage.setItem(CAT_KEY, JSON.stringify(data.catalogue)); } catch (_) {}
      catalog = loadCatalog(); applyCatalog(); buildActionButtons();
      options = sanitizeOptions(options); saveOptions();
    }
    renderOptions(); renderFavorites(); updateBadge(); openSettings(); renderCatalogUI();
    toast("Réglages importés");
  } catch (err) {
    toast("Import impossible : " + err.message);
  }
}

/* ---------------------------------------------------------------------
   DOCUMENTS DE RÉFÉRENCE : import, transcription, nettoyage et recherche
   Les documents sont gardés dans IndexedDB (sur cet ordinateur), sans la
   limite de taille de localStorage.
--------------------------------------------------------------------- */
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("IndexedDB indisponible"));
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(DB_STORE, { keyPath: "name" });
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbPromise;
}
function idbDo(mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, mode);
    const req = fn(tx.objectStore(DB_STORE));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }));
}
async function loadDocs() {
  let list = [];
  try { list = (await idbDo("readonly", (s) => s.getAll())) || []; } catch (_) {}
  // Reprise des documents de l'ancienne version (localStorage)
  try {
    const old = JSON.parse(localStorage.getItem(DOCS_KEY) || "[]");
    if (old.length) {
      for (const d of old) {
        if (!list.some((x) => x.name === d.name)) list.push(d);
        await idbDo("readwrite", (s) => s.put(d));
      }
      localStorage.removeItem(DOCS_KEY);
    }
  } catch (_) {}
  return list;
}
function saveDoc(d) {
  updateDocsBadge();
  idbDo("readwrite", (s) => s.put(d)).catch(() => toast("Impossible d'enregistrer « " + d.name + " » : il reste disponible pour cette séance."));
}
function deleteDoc(name) { idbDo("readwrite", (s) => s.delete(name)).catch(() => {}); }
function saveDocs() { updateDocsBadge(); }

function updateDocsBadge() {
  const actifs = docs.filter((d) => d.use).length;
  els.docsCount.hidden = !docs.length;
  els.docsCount.textContent = actifs;
  els.useDocsWrap.hidden = !actifs;
  els.useDocsWrap.lastChild.textContent = " Documents (" + actifs + ")";
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    if (document.querySelector('script[src="' + url + '"]')) return resolve();
    const sc = document.createElement("script");
    sc.src = url;
    sc.onload = resolve;
    sc.onerror = () => reject(new Error("bibliothèque de lecture introuvable (connexion internet ?)"));
    document.head.appendChild(sc);
  });
}

// Découpe un texte en morceaux d'environ 1 200 caractères, sans couper les paragraphes si possible
function chunkText(text, label) {
  const paras = text.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
  const out = [];
  let cur = "";
  const push = () => { if (cur.trim()) out.push({ label, text: cur.trim() }); cur = ""; };
  paras.forEach((p) => {
    if (cur.length + p.length > 1200) push();
    if (p.length > 1600) { for (let i = 0; i < p.length; i += 1200) out.push({ label, text: p.slice(i, i + 1200) }); }
    else cur += p + "\n";
  });
  push();
  return out;
}

// Word, texte et Markdown : extraction directe du texte
async function extractDocument(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "txt" || ext === "md") return chunkText(await file.text(), "");
  if (ext === "docx") {
    await loadScript(LIBS.docx);
    const r = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    const chunks = chunkText(r.value, "");
    chunks.forEach((c, i) => (c.label = "partie " + (i + 1)));
    return chunks;
  }
  throw new Error("format non pris en charge (PDF, .docx, .txt ou .md uniquement)");
}

/* ----- PDF : chaque page est lue par l'IA et réécrite en Markdown ----- */
const TRANSCRIPTION_SYSTEM = [
  "Tu es un outil de transcription de documents. Tu reçois l'image d'une page (et, quand il existe, le texte extrait automatiquement de cette page). Tu la transcris en Markdown, fidèlement et en entier.",
  "",
  "Règles :",
  "- Recopie tout le texte mot pour mot : sans résumer, sans reformuler, sans corriger, sans rien ajouter. Seule exception : tu peux recoller un mot coupé en fin de ligne.",
  "- Conserve la structure et la mise en forme : titres et sous-titres (#, ##, ###), gras (**mot**), italique (*mot*), listes à puces (-), listes numérotées et numérotation d'origine des articles (par exemple 3.2.1).",
  "- Les tableaux deviennent des tableaux Markdown (une ligne d'en-têtes, la ligne de séparation |---|---|, puis une ligne par rangée). Recopie chaque cellule avec ses nombres exacts. Cellule vide : laisse-la vide. Cellules fusionnées : répète la valeur dans chaque colonne concernée.",
  "- Les chiffres, unités, références, sigles et noms propres sont recopiés exactement. Si le texte extrait automatiquement est fourni, appuie-toi sur lui pour l'orthographe exacte et les chiffres ; l'image sert pour la structure et pour ce qui n'est pas dans ce texte.",
  "- Photos, plans, schémas, logos : place un encadré en citation, sur ce modèle :",
  "> **Image**",
  "> description très courte, puis, mot pour mot, tout le texte lisible dans l'image (légende, cotes, cartouche, panneaux)",
  "- Un passage illisible s'écrit [illisible] : ne devine jamais.",
  "- Garde l'ordre de lecture de la page. N'ajoute ni numéro de page ni commentaire. Si la page est vide, réponds uniquement : [page vide]",
  "- Réponds uniquement avec le Markdown de la page : sans introduction, sans balise ```, sans conclusion.",
].join("\n");

const VERIF_SYSTEM = [
  "Tu relis la transcription de pages d'un document technique (chaque page est précédée de son repère [p. N]). Tu cherches uniquement les incohérences de nombres : totaux qui ne correspondent pas à la somme des lignes, pourcentages faux, valeur décalée dans la mauvaise colonne, unités incohérentes, même grandeur avec deux valeurs différentes, ordres de grandeur suspects (par exemple 60 m au lieu de 6 m), calculs de tableau qui ne tombent pas juste (quantité × prix unitaire = total). Contrôle en particulier tous les tableaux : totaux, colonnes, valeurs décalées.",
  "",
  "Règles :",
  "- Ne corrige rien et n'invente rien.",
  "- Écris chaque point sur une ligne qui commence par un tiret, exactement sous cette forme : - p. N : constat précis, avec les valeurs exactes citées (certaine) ou (à vérifier)",
  "- « certaine » = calcul ou contradiction avérés ; « à vérifier » = simple doute.",
  "- S'il n'y a rien à signaler, réponds uniquement : Aucune incohérence.",
].join("\n");

function visionMessageN(text, urls) {
  if (settings.provider === "claude") {
    return { role: "user", content: urls.map((u) => {
      const m = u.match(/^data:(image\/[a-z+]+);base64,(.*)$/);
      return { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } };
    }).concat([{ type: "text", text }]) };
  }
  return { role: "user", content: [{ type: "text", text }].concat(urls.map((u) => ({ type: "image_url", image_url: { url: u } }))) };
}

function visionMessage(text, dataUrl) {
  if (settings.provider === "claude") {
    const m = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.*)$/);
    return { role: "user", content: [
      { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } },
      { type: "text", text },
    ] };
  }
  return { role: "user", content: [
    { type: "text", text },
    { type: "image_url", image_url: { url: dataUrl } },
  ] };
}

async function renderPageImage(page) {
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(2.2, 1600 / Math.max(base.width, base.height));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  const url = canvas.toDataURL("image/jpeg", 0.88);
  canvas.width = canvas.height = 0;
  return url;
}

// Retire l'éventuelle enveloppe ```markdown de la réponse (sans toucher au Markdown lui-même)
function cleanMd(t) {
  t = withoutThinking(t || "").trim();
  const m = t.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/i);
  if (m) t = m[1].trim();
  if (/^\[page vide\]\.?$/i.test(t)) return "";
  return t;
}

async function transcribePage(dataUrl, native, signal) {
  const call = settings.provider === "claude" ? callClaude : callLMStudio;
  let consigne = "Transcris cette page en Markdown.";
  if (native) consigne += "\n\nTexte extrait automatiquement de cette page (à utiliser pour l'orthographe exacte et les chiffres) :\n<<<\n" + native.slice(0, 8000) + "\n>>>";
  else consigne += " Aucun texte n'a pu être extrait automatiquement : lis uniquement l'image.";
  let raw = "";
  await call([visionMessage(consigne, dataUrl)], (t) => (raw += t), signal, 0.1, TRANSCRIPTION_SYSTEM);
  return cleanMd(raw);
}

// Nettoyage par code (sans IA) : pages vides, page de garde, sommaire, en-têtes et pieds de page répétés.
// Les numéros de page sont conservés : chaque page garde son repère « p. N ».
function cleanPages(raw) {
  const plain = (t) => t.replace(/[*_`#>|\-]/g, " ").replace(/\s+/g, " ").trim();
  const norm = (l) => l.toLowerCase().replace(/\d/g, "#").replace(/[^a-zà-ÿ#]+/g, "");
  const numerotation = (n) => /^(page|p|folio)?#{1,6}$/.test(n);   // « Page 3 / 20 » : numéro de page, conservé
  // Longueur du contenu utile d'une page, sans ses lignes de simple numérotation
  const utile = (t) => plain(t.split("\n").filter((l) => !numerotation(norm(l.trim()))).join("\n")).length;
  const txt = raw.map((r) => r.md.trim());
  const removed = [];
  const ranges = (nums) => {
    const out = [];
    nums.forEach((n) => {
      const last = out[out.length - 1];
      if (last && last[1] === n - 1) last[1] = n; else out.push([n, n]);
    });
    return out.map((r) => (r[0] === r[1] ? "p. " + r[0] : "p. " + r[0] + "–" + r[1])).join(", ");
  };

  // 1. pages vides
  const vides = [];
  txt.forEach((t, i) => { if (t && utile(t) < 12) { txt[i] = ""; vides.push(i + 1); } });
  if (vides.length) removed.push("pages vides (" + ranges(vides) + ")");

  // 2. page de garde : première page très courte, sans phrases
  if (txt.length > 1 && txt[0]) {
    const lignes = txt[0].split("\n").filter((l) => l.trim());
    const phrases = lignes.filter((l) => /[.;:]\s*$/.test(l)).length;
    if (txt[0].length < 450 && phrases <= 1 && !/\|/.test(txt[0])) { txt[0] = ""; removed.push("page de garde (p. 1)"); }
  }

  // 3. sommaire / table des matières (dans les premières pages)
  const sommaires = [];
  const limite = Math.max(12, Math.ceil(txt.length * 0.15));
  txt.forEach((t, i) => {
    if (!t || i >= limite) return;
    const lignes = t.split("\n").map((l) => l.trim()).filter(Boolean);
    const titre = /^\W*(#+\s*)?\**\s*(sommaire|table des mati[eè]res)\b/i.test(lignes.slice(0, 3).join("\n"));
    const pointilles = lignes.filter((l) => !/^\|/.test(l) && /(\.{3,}|…|\s{3,})\s*\d{1,4}\s*$/.test(l)).length;
    if ((titre && lignes.length >= 5) || (lignes.length >= 8 && pointilles / lignes.length >= 0.6)) { txt[i] = ""; sommaires.push(i + 1); }
  });
  if (sommaires.length) removed.push("sommaire (" + ranges(sommaires) + ")");

  const avant4 = txt.slice();
  // 4. en-têtes et pieds de page répétés (3 premières et 3 dernières lignes de chaque page)
  const actives = txt.filter(Boolean).length;
  const compte = {};
  const bords = (lignes) => {
    const idx = [];
    const nz = lignes.map((l, k) => [l, k]).filter(([l]) => l.trim());
    nz.slice(0, 3).forEach(([, k]) => idx.push(k));
    nz.slice(-3).forEach(([, k]) => { if (!idx.includes(k)) idx.push(k); });
    return idx;
  };
  txt.forEach((t) => {
    if (!t) return;
    const lignes = t.split("\n");
    const vus = new Set();
    bords(lignes).forEach((k) => {
      const l = lignes[k].trim();
      const n = norm(l);
      if (!n || l.length > 160 || /^\|/.test(l) || /^>/.test(l) || numerotation(n)) return;
      if (!vus.has(n)) { vus.add(n); compte[n] = (compte[n] || 0) + 1; }
    });
  });
  const seuil = Math.max(3, Math.ceil(actives * 0.4));
  let nbLignes = 0;
  txt.forEach((t, i) => {
    if (!t) return;
    const lignes = t.split("\n");
    const drop = new Set();
    bords(lignes).forEach((k) => {
      const l = lignes[k].trim();
      const n = norm(l);
      if (n && compte[n] >= seuil && l.length <= 160 && !/^\|/.test(l) && !/^>/.test(l) && !numerotation(n)) drop.add(k);
    });
    if (drop.size) {
      nbLignes += drop.size;
      txt[i] = lignes.filter((_, k) => !drop.has(k)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    }
  });
  if (nbLignes) removed.push("en-têtes et pieds de page répétés (" + nbLignes + " lignes)");
  // pages qui ne contenaient que des en-têtes / pieds de page : vides
  const videsApres = [];
  txt.forEach((t, i) => { if (avant4[i] && (!t || utile(t) < 12)) { txt[i] = ""; videsApres.push(i + 1); } });
  if (videsApres.length) removed.push("pages vides (" + ranges(videsApres) + ")");

  return { pages: txt.map((t, i) => ({ n: i + 1, text: t })), removed };
}

// Relecture des nombres par l'IA, par groupes de pages ; ne corrige rien, signale seulement
async function verifyNumbers(pages, signal, onProgress) {
  const call = settings.provider === "claude" ? callClaude : callLMStudio;
  const limite = settings.provider === "claude" ? 30000 : 7000;
  const groupes = [];
  let cur = [], len = 0;
  pages.filter((p) => p.text).forEach((p) => {
    if (cur.length && len + p.text.length > limite) { groupes.push(cur); cur = []; len = 0; }
    cur.push(p); len += p.text.length;
  });
  if (cur.length) groupes.push(cur);
  const checks = [];
  for (let g = 0; g < groupes.length; g++) {
    if (signal.aborted) { const e = new Error("interrompu"); e.name = "AbortError"; throw e; }
    onProgress(g + 1, groupes.length);
    const texte = groupes[g].map((p) => "[p. " + p.n + "]\n" + p.text).join("\n\n");
    let raw = "";
    await call([{ role: "user", content: "Voici la transcription des pages :\n\n" + texte }], (t) => (raw += t), signal, 0.1, VERIF_SYSTEM);
    cleanText(withoutThinking(raw), true).split("\n").forEach((l) => {
      const m = l.trim().match(/^[-•*]\s*p\.?\s*(\d+)\s*[:–—-]\s*(.+)$/i);
      if (m) checks.push({ page: +m[1], text: m[2].trim(), kind: "nombres" });
    });
  }
  return checks;
}

async function importPdf(file, signal, useAI) {
  const status = (t) => { els.docsStatus.textContent = t; };
  await loadScript(LIBS.pdf);
  const pdfjs = window.pdfjsLib;
  pdfjs.GlobalWorkerOptions.workerSrc = LIBS.pdfWorker;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const abort = () => { const e = new Error("interrompu"); e.name = "AbortError"; return e; };
  let aiOK = useAI, probleme = "";
  const raw = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    if (signal.aborted) throw abort();
    status("« " + file.name + " » : " + (aiOK ? "transcription par l'IA, page " : "lecture, page ") + n + " / " + pdf.numPages + "…");
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();
    let native = "";
    content.items.forEach((it) => { native += it.str + (it.hasEOL ? "\n" : " "); });
    native = native.replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim();
    let md = "", via = "texte";
    if (aiOK) {
      try {
        md = await transcribePage(await renderPageImage(page), native, signal);
        if (md) via = "ia";
      } catch (e) {
        if (e.name === "AbortError") throw e;
        aiOK = false; probleme = e.message.split("\n")[0];
      }
    }
    if (!md) md = native;
    raw.push({ n, native, md, via });
    if (page.cleanup) page.cleanup();
  }
  if (!raw.some((r) => r.md.trim())) {
    throw new Error("ce PDF ne contient aucun texte lisible" + (probleme ? " et l'IA n'a pas pu lire les images (" + probleme + ")" : " : activez la transcription IA, avec un modèle qui lit les images"));
  }

  const { pages, removed } = cleanPages(raw);
  const checks = [];
  // Comparaison du nombre de caractères avant / après transcription
  const alnum = (t) => (t.match(/[0-9A-Za-zÀ-ÿ]/g) || []).length;
  raw.forEach((r) => {
    if (r.via !== "ia" || r.native.length < 200) return;
    const a = alnum(r.md), b = alnum(r.native);
    if (b && a < 0.7 * b) checks.push({ page: r.n, kind: "texte", text: "la transcription semble incomplète (" + Math.round((100 * a) / b) + " % du texte d'origine) — comparez avec le PDF" });
  });
  if (aiOK && useAI) {
    try {
      const nombres = await verifyNumbers(pages, signal, (g, t) => status("« " + file.name + " » : vérification des nombres, partie " + g + " / " + t + "…"));
      nombres.forEach((c) => checks.push(c));
    } catch (e) {
      if (e.name === "AbortError") throw e;
      probleme = probleme || "vérification des nombres impossible (" + e.message.split("\n")[0] + ")";
    }
  }
  checks.sort((x, y) => x.page - y.page);
  const nIA = raw.filter((r) => r.via === "ia").length;
  const chunks = [];
  pages.forEach((p) => { if (p.text) chunkText(p.text, "p. " + p.n).forEach((c) => chunks.push(c)); });
  if (!chunks.length) throw new Error("aucun texte trouvé");
  return {
    name: file.name, use: true,
    chunks, chars: chunks.reduce((s, c) => s + c.text.length, 0),
    pages, nPages: pdf.numPages, removed, checks,
    via: nIA === raw.length ? "ia" : nIA ? "mixte" : "texte",
    note: useAI && probleme ? "Transcription IA incomplète ou indisponible : " + probleme : "",
  };
}

async function importDocument(file, signal) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "pdf") {
    let useAI = els.docsAi.checked;
    if (useAI && settings.provider === "claude" && !settings.apiKey) {
      useAI = false;
      toast("Clé API Claude absente : le PDF est lu en texte brut.");
    }
    return importPdf(file, signal, useAI);
  }
  const chunks = await extractDocument(file);
  if (!chunks.length) throw new Error("aucun texte trouvé");
  return { name: file.name, use: true, chunks, chars: chunks.reduce((s, c) => s + c.text.length, 0), pages: null, nPages: 0, removed: [], checks: [], via: "texte", note: "" };
}

async function addDocuments(files) {
  if (importing) { toast("Un import est déjà en cours."); return; }
  importing = true;
  importController = new AbortController();
  els.importStop.hidden = false;
  try {
    for (const file of files) {
      if (importController.signal.aborted) break;
      els.docsStatus.textContent = "Lecture de « " + file.name + " »…";
      try {
        const doc = await importDocument(file, importController.signal);
        docs = docs.filter((d) => d.name !== file.name);
        docs.push(doc);
        saveDoc(doc);
        const bits = [];
        if (doc.nPages) bits.push(doc.nPages + " pages");
        if (doc.via === "ia") bits.push("transcrit par l'IA"); else if (doc.via === "mixte") bits.push("transcrit en partie par l'IA");
        if (doc.checks.length) bits.push(doc.checks.length + " point" + (doc.checks.length > 1 ? "s" : "") + " à relire");
        els.docsStatus.textContent = "« " + file.name + " » ajouté" + (bits.length ? " · " + bits.join(" · ") : "") + (doc.note ? ". " + doc.note : ".");
      } catch (e) {
        if (e.name === "AbortError") { els.docsStatus.textContent = "Import interrompu."; break; }
        els.docsStatus.textContent = "Échec — « " + file.name + " » : " + e.message + ".";
      }
      renderDocs();
    }
  } finally {
    importing = false;
    importController = null;
    els.importStop.hidden = true;
  }
}

function renderDocs() {
  els.docsList.innerHTML = "";
  if (!docs.length) {
    els.docsList.innerHTML = '<p class="hint">Aucun document. Cliquez sur « + Ajouter » ou glissez vos fichiers ici (PDF, Word, texte).</p>';
    return;
  }
  docs.forEach((d) => {
    const item = document.createElement("div");
    item.className = "hist-item doc-item";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = d.use;
    cb.title = "Utiliser ce document";
    cb.addEventListener("change", () => { d.use = cb.checked; saveDoc(d); });
    const info = document.createElement("div");
    info.className = "doc-info";
    const n = document.createElement("div"); n.className = "doc-name"; n.textContent = d.name; n.title = "Ouvrir le document en lecture";
    n.addEventListener("click", () => openReader(d));
    const m = document.createElement("div"); m.className = "muted";
    const nChecks = (d.checks || []).length;
    m.textContent = Math.round(d.chars / 1000) + " k caractères" + (d.nPages ? " · " + d.nPages + " pages" : "") +
      (d.via === "ia" ? " · transcrit" : "") + (nChecks ? " · " : "");
    if (nChecks) { const w = document.createElement("span"); w.className = "doc-meta-warn"; w.textContent = nChecks + " à relire"; m.appendChild(w); }
    info.append(n, m);
    const read = document.createElement("button");
    read.className = "link-btn doc-read";
    read.textContent = "Lire";
    read.title = "Ouvrir le document (lecture seule)";
    read.addEventListener("click", () => openReader(d));
    const del = document.createElement("button");
    del.className = "fav-del";
    del.textContent = "×";
    del.title = "Retirer";
    del.addEventListener("click", () => { docs = docs.filter((x) => x !== d); deleteDoc(d.name); updateDocsBadge(); renderDocs(); });
    item.append(cb, info, read, del);
    els.docsList.appendChild(item);
  });
}

/* ----- Lecteur de document (lecture seule) ----- */
function escHtml(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function mdInline(t) {
  return escHtml(t)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>");
}
function mdToHtml(src) {
  const lines = (src || "").replace(/\r/g, "").split("\n");
  const out = [];
  const isRow = (l) => /^\s*\|.*\|\s*$/.test(l);
  const isSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
  const splitRow = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const isItem = (l) => /^\s*([-*•]|\d+[.)])\s+/.test(l);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (isRow(line) && i + 1 < lines.length && isSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && isRow(lines[i])) { rows.push(splitRow(lines[i])); i++; }
      out.push("<table><thead><tr>" + head.map((c) => "<th>" + mdInline(c) + "</th>").join("") + "</tr></thead><tbody>" +
        rows.map((r) => "<tr>" + r.map((c) => "<td>" + mdInline(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>");
      continue;
    }
    if (/^\s*>/.test(line)) {
      const q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, "")); i++; }
      if (/^\**\s*image\s*\**\s*:?$/i.test((q[0] || "").trim())) {
        out.push('<div class="md-image"><div class="md-image-title">Image</div><div class="md-image-body">' + q.slice(1).map(mdInline).join("<br>") + "</div></div>");
      } else {
        out.push("<blockquote>" + q.map(mdInline).join("<br>") + "</blockquote>");
      }
      continue;
    }
    let m = line.match(/^\s{0,3}(#{1,6})\s+(.*)$/);
    if (m) { out.push("<h" + m[1].length + ">" + mdInline(m[2]) + "</h" + m[1].length + ">"); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
    if (isItem(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items = [];
      while (i < lines.length && isItem(lines[i])) { items.push(lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, "")); i++; }
      out.push((ordered ? "<ol>" : "<ul>") + items.map((t) => "<li>" + mdInline(t) + "</li>").join("") + (ordered ? "</ol>" : "</ul>"));
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^\s*>/.test(lines[i]) && !/^\s{0,3}#{1,6}\s/.test(lines[i]) && !isItem(lines[i]) && !(isRow(lines[i]) && i + 1 < lines.length && isSep(lines[i + 1]))) {
      para.push(lines[i]); i++;
    }
    if (!para.length) { para.push(lines[i]); i++; }
    out.push("<p>" + para.map(mdInline).join("<br>") + "</p>");
  }
  return out.join("\n");
}

function openReader(d) {
  els.readerTitle.textContent = d.name;
  const info = els.readerInfo;
  info.textContent = "";
  const line = (t) => { const p = document.createElement("div"); p.textContent = t; info.appendChild(p); };
  line((d.nPages ? d.nPages + " pages · " : "") + Math.round(d.chars / 1000) + " k caractères · " +
    (d.via === "ia" ? "transcrit par l'IA" : d.via === "mixte" ? "transcrit en partie par l'IA" : "texte brut") + " · lecture seule");
  if ((d.removed || []).length) line("Retiré au nettoyage : " + d.removed.join(" ; ") + ".");
  if (d.note) line(d.note);
  if ((d.checks || []).length) {
    const det = document.createElement("details");
    const sum = document.createElement("summary");
    sum.textContent = "À relire : " + d.checks.length + " point" + (d.checks.length > 1 ? "s" : "") + " signalé" + (d.checks.length > 1 ? "s" : "");
    const ul = document.createElement("ul");
    d.checks.forEach((c) => { const li = document.createElement("li"); li.textContent = "p. " + c.page + " — " + c.text; ul.appendChild(li); });
    det.append(sum, ul);
    info.appendChild(det);
  }
  const body = els.readerBody;
  if (d.pages) {
    body.innerHTML = d.pages.filter((p) => p.text).map((p) => '<div class="md-page">p. ' + p.n + "</div>" + mdToHtml(p.text)).join("\n");
  } else {
    body.innerHTML = mdToHtml(d.chunks.map((c) => c.text).join("\n\n"));
  }
  body.scrollTop = 0;
  els.docsCard.hidden = true;
  els.dchat.hidden = true;
  els.docReader.hidden = false;
  els.composerChat.hidden = true;
}
function closeReader() {
  els.docReader.hidden = true;
  els.docsCard.hidden = false;
  els.dchat.hidden = false;
}

const MOTS_VIDES = new Set("les des une pour par sur dans avec aux est sont qui que quoi dont ces cette son ses leur leurs pas plus mais ont été être fait faire tout tous toute toutes comme elle ils nous vous lui entre selon sans sous vers chez donc ainsi alors aussi bien quel quelle quels quelles".split(" "));
function motsCles(t) {
  return [...new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !MOTS_VIDES.has(w)))];
}

const normTxt = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function docsBudget() { return settings.provider === "claude" ? 60000 : 6000; }   // extraits seuls
function wholeLimit() {                                                           // seuil d'avertissement (le document est toujours envoyé en entier)
  return settings.provider === "claude" ? 300000 : 40000;
}
// Les documents cochés sont toujours envoyés en entier
function pickChunks(all) {
  return { chosen: all, partial: false };
}
const refOf = (c) => "[" + c.doc + (c.label ? ", " + c.label : "") + "]";

// Tous les extraits des documents cochés, notés selon la question
function rankChunks(query) {
  const all = [];
  docs.filter((d) => d.use).forEach((d) => d.chunks.forEach((c, i) =>
    all.push({ id: d.name + "|" + i, doc: d.name, label: c.label, text: c.text, norm: normTxt(c.text), i: all.length })));
  const keys = motsCles(query);
  const df = {};
  keys.forEach((k) => (df[k] = all.filter((c) => c.norm.includes(k)).length));
  all.forEach((c) => {
    c.score = 0;
    keys.forEach((k) => {
      if (!df[k]) return;
      const occ = c.norm.split(k).length - 1;
      if (occ) c.score += (1 + Math.log(occ)) * Math.log(1 + all.length / df[k]);
    });
  });
  return all;
}

// Rédaction : choisit les passages les plus utiles, dans la limite de la mémoire du modèle
function docsContext(query) {
  if (!els.useDocs.checked) return null;
  if (!docs.some((d) => d.use)) return null;
  const { chosen, partial } = pickChunks(rankChunks(query));
  if (!chosen.length) return null;
  const text = (partial ? "Documents de référence (extraits les plus pertinents, transcrits en Markdown) :\n\n" : "Documents de référence (texte intégral, transcrit en Markdown) :\n\n") +
    chosen.map((c) => refOf(c) + "\n" + c.text).join("\n\n") +
    "\n\nAppuie-toi sur ces documents quand c'est utile et cite la source entre crochets, par exemple " + refOf(chosen[0]) +
    ". Si l'information demandée n'y figure pas, dis-le clairement au lieu d'inventer.\n\n---\n\n";
  const nDocs = new Set(chosen.map((c) => c.doc)).size;
  return { text, label: nDocs + " document" + (nDocs > 1 ? "s" : "") + " · " + (partial ? chosen.length + " extrait" + (chosen.length > 1 ? "s" : "") : "en entier") };
}

/* ---------------------------------------------------------------------
   ONGLET CHAT DOCUMENTS — conversation et consignes séparées de la Rédaction
   Optimisations :
   1. résumé automatique des anciens échanges quand la discussion s'allonge ;
   2. recherche qui suit le fil (mots de la question + des questions précédentes) ;
   3. extraits réutilisés : ceux déjà envoyés restent à la même place, les nouveaux
      s'ajoutent à la fin, ce qui permet à LM Studio de ne pas tout relire.
--------------------------------------------------------------------- */
const CHAT_MAX_MESSAGES = 10;   // au-delà, les anciens échanges sont résumés
const CHAT_KEEP_MESSAGES = 4;   // échanges gardés en entier après résumé

function chatSystemPrompt() {
  const avecDocs = chatPool.length > 0 || docs.some((d) => d.use);
  const lines = [
    avecDocs
      ? "Tu es un assistant documentaire, dans un panneau de Microsoft Word. Tu réponds aux questions en t'appuyant sur les documents fournis ci-dessous (CCTP, RC, CCAP, rapports…), transcrits en Markdown : chaque passage est précédé de sa source, par exemple [CCTP.pdf, p. 12]."
      : "Tu es un assistant de discussion, dans un panneau de Microsoft Word. Aucun document n'est joint : réponds normalement à la question, comme dans une conversation ordinaire, avec tes connaissances générales.",
    "",
    "Règles :",
    "- Réponds en français, comme un rédacteur humain : phrases naturelles et simples, ponctuation sobre. Sois précis et synthétique : va à l'essentiel, sans introduction, sans conclusion ni formule de politesse. Texte brut, sans Markdown (pas de **, pas de #) ; utilise des tirets « - » pour les listes.",
    "- Une explication reste courte : quelques lignes suffisent le plus souvent.",
    ...(avecDocs ? [
      "- Pour chaque information tirée des documents, cite la source entre crochets, par exemple [CCTP.pdf, p. 12].",
      "- Si l'information ne figure pas dans les extraits, dis-le clairement (« Je ne trouve pas cette information dans les documents joints. »). Tu peux ensuite donner une réponse générale en précisant qu'elle ne vient pas des documents.",
    ] : []),
    "- N'invente jamais de chiffres, de dates, de montants, de normes ni de références.",
    "- Tu n'es pas en mode rédaction : ne réécris pas le texte de l'utilisateur, sauf s'il te le demande.",
    "- L'utilisateur peut joindre des images (captures d'écran, plans, photos) : décris précisément ce que tu vois, lis le texte visible, et dis clairement ce qui est illisible ou absent de l'image. N'invente rien.",
  ];
  if (chatPool.length) {
    lines.push("", "Extraits des documents :", "");
    chatPool.forEach((c) => lines.push(refOf(c), c.text, ""));
  } else if (!docs.some((d) => d.use)) {
    lines.push("", "Aucun document n'est joint. Ne mentionne l'absence de document que si la question porte clairement sur un document.");
  }
  if (chatSummary) lines.push("", "Résumé de la discussion précédente :", chatSummary);
  return lines.join("\n");
}

// Ajoute au « stock » d'extraits ceux utiles pour la question, sans réordonner les anciens
function updateChatPool(query) {
  const actifs = new Set(docs.filter((d) => d.use).map((d) => d.name));
  chatPool = chatPool.filter((c) => actifs.has(c.doc));
  chatPartial = false;
  if (!actifs.size) return;
  const all = rankChunks(query);
  chatPool = all;                                            // document toujours envoyé en entier
  chatLong = all.reduce((s, c) => s + c.text.length, 0) > wholeLimit();
}

function newChat() {
  chatQueue = [];
  stopGeneration();
  chatHistory = [];
  chatSummary = "";
  chatPool = [];
  chatPartial = false;
  chatPartialNoted = false;
  chatLong = false; chatLongNoted = false;
  els.dchat.innerHTML = "";
}

// Ajoute une bulle ; « after » : la place juste après une autre bulle (ordre correct avec la file d'attente)
function chatBubble(cls, text, after) {
  const root = document.createElement("div");
  root.className = "msg " + cls;
  const body = document.createElement("div");
  body.className = "body";
  body.textContent = text;
  root.appendChild(body);
  if (after && after.root && after.root.parentNode === els.dchat) after.root.after(root);
  else els.dchat.appendChild(root);
  els.dchat.scrollTop = els.dchat.scrollHeight;
  return { root, body };
}

// Résume les anciens échanges pour alléger ce que le modèle doit relire (renvoie la note affichée, ou null)
async function summarizeChat(call, after) {
  if (chatHistory.length < CHAT_MAX_MESSAGES) return null;
  const old = chatHistory.slice(0, chatHistory.length - CHAT_KEEP_MESSAGES);
  const transcript = old.map((m) => (m.role === "user" ? "Question : " : "Réponse : ") + m.content).join("\n\n");
  let sum = "";
  const note = chatBubble("note", "Résumé des anciens échanges en cours…", after);
  await call([{ role: "user", content: "Résume en 8 lignes maximum les points importants de cette discussion : questions posées, réponses obtenues, chiffres et références cités (avec leurs sources entre crochets).\n\n" + (chatSummary ? "Résumé précédent :\n" + chatSummary + "\n\n" : "") + transcript }],
    (t) => (sum += t), controller.signal, 0.2, "Tu résumes des discussions de façon factuelle et concise, en français, sans Markdown.");
  chatSummary = cleanText(withoutThinking(sum));
  chatHistory = chatHistory.slice(-CHAT_KEEP_MESSAGES);
  note.body.textContent = "Les anciens échanges ont été résumés pour que les réponses restent rapides.";
  return note;
}

/* File d'attente : on peut écrire et envoyer d'autres questions pendant que l'IA répond.
   Elles apparaissent en transparence, avec une croix pour les retirer, et partent
   automatiquement à la suite, dans l'ordre. */
const CHAT_MAX_IMAGES = 4;

// Réduit l'image (côté max 1600 px, JPEG) pour rester léger, comme pour les pages de PDF
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);   // fond blanc pour les PNG transparents
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.88));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image illisible")); };
    img.src = url;
  });
}

async function addChatImage(file) {
  if (chatImages.length >= CHAT_MAX_IMAGES) { toast("Au plus " + CHAT_MAX_IMAGES + " images par question."); return; }
  try { chatImages.push(await shrinkImage(file)); renderChatStrip(); }
  catch (e) { toast("Image non ajoutée : " + e.message); }
}

function renderChatStrip() {
  const box = $("dimg-strip");
  box.innerHTML = "";
  box.hidden = !chatImages.length;
  chatImages.forEach((u, i) => {
    const w = document.createElement("span");
    w.className = "dimg";
    const im = document.createElement("img"); im.src = u; im.alt = "image jointe";
    const x = document.createElement("button"); x.className = "dimg-x"; x.textContent = "×"; x.title = "Retirer cette image";
    x.addEventListener("click", () => { chatImages.splice(i, 1); renderChatStrip(); });
    w.append(im, x); box.appendChild(w);
  });
}

// Messages envoyés à l'IA : seule l'image de la dernière question est renvoyée (les anciennes sont signalées en texte)
function chatMessages() {
  let last = -1;
  chatHistory.forEach((m, i) => { if (m.role === "user" && m.images && m.images.length) last = i; });
  const lastUser = (() => { for (let i = chatHistory.length - 1; i >= 0; i--) if (chatHistory[i].role === "user") return i; return -1; })();
  return chatHistory.map((m, i) => {
    if (m.role === "user" && m.images && m.images.length) {
      if (i === lastUser) return visionMessageN(m.content, m.images);
      return { role: "user", content: m.content + "\n[" + m.images.length + " image(s) jointe(s) plus tôt dans la discussion]" };
    }
    return { role: m.role, content: m.content };
  });
}

function chatSend() {
  let q = els.dprompt.value.trim();
  const images = chatImages.slice();
  if (!q && !images.length) return;
  if (!q) q = images.length > 1 ? "Décris ces images." : "Décris cette image.";
  if (settings.provider === "claude" && !settings.apiKey) { openSettings(); toast("Ajoutez d'abord votre clé API Claude."); return; }
  els.dprompt.value = ""; autoGrow(els.dprompt);
  chatImages = []; renderChatStrip();
  const bubble = chatBubble("user", q);
  if (images.length) {
    const strip = document.createElement("div");
    strip.className = "chat-imgs";
    images.forEach((u) => { const im = document.createElement("img"); im.src = u; im.alt = "image jointe"; strip.appendChild(im); });
    bubble.root.insertBefore(strip, bubble.body);
  }
  bubble.root.classList.add("pending");
  const item = { q, images, bubble };
  const tag = document.createElement("span");
  tag.className = "pending-tag";
  tag.textContent = "en attente";
  const x = document.createElement("button");
  x.className = "pending-x";
  x.textContent = "×";
  x.title = "Retirer cette question de la file d'attente";
  x.addEventListener("click", () => { chatQueue = chatQueue.filter((i) => i !== item); bubble.root.remove(); });
  bubble.root.append(tag, x);
  chatQueue.push(item);
  chatPump();
}

function chatPump() {
  if (controller || chatRunning || !chatQueue.length) return;
  const item = chatQueue.shift();
  item.bubble.root.classList.remove("pending");
  item.bubble.root.querySelectorAll(".pending-tag, .pending-x").forEach((e) => e.remove());
  chatRun(item);
}

async function chatRun(item) {
  chatRunning = true;
  const q = item.q;
  let anchor = item.bubble;

  // Recherche qui suit le fil : la question + les deux précédentes
  const previous = chatHistory.filter((m) => m.role === "user").slice(-2).map((m) => m.content);
  updateChatPool([q].concat(previous).join(" "));
  if (chatLong && !chatLongNoted) {
    chatLongNoted = true;
    anchor = chatBubble("note", "Documents très longs, envoyés en entier. Si l'IA refuse ou répond mal, rechargez le modèle dans LM Studio avec une « Context Length » plus grande (ou retirez un document).", anchor);
  } else if (!chatLong) {
    chatLongNoted = false;
  }

  const call = settings.provider === "claude" ? callClaude : callLMStudio;
  setBusy(true);
  controller = new AbortController();
  let bubble = null, raw = "";
  try {
    anchor = (await summarizeChat(call, anchor)) || anchor;
    chatHistory.push({ role: "user", content: q, images: item.images || [] });
    bubble = chatBubble("assistant", "", anchor);
    bubble.body.classList.add("streaming");
    await call(chatMessages(), (t) => {
      raw += t;
      bubble.body.textContent = withoutThinking(raw) || "Réflexion…";
      els.dchat.scrollTop = els.dchat.scrollHeight;
    }, controller.signal, 0.3, chatSystemPrompt());
    const answer = cleanText(withoutThinking(raw));
    if (!answer) throw new Error("Le modèle n'a renvoyé aucun texte.");
    bubble.body.textContent = answer;
    chatHistory.push({ role: "assistant", content: answer });
    if (chatPool.length) {
      const src = document.createElement("div");
      src.className = "wc";
      const nDocs = new Set(chatPool.map((c) => c.doc)).size;
      src.textContent = "Sources : " + nDocs + " document(s) · " + "texte intégral";
      bubble.root.appendChild(src);
    }
    addTools(bubble, answer, "chat");
  } catch (e) {
    const partial = cleanText(withoutThinking(raw));
    if (e.name === "AbortError" && bubble) {
      bubble.body.textContent = partial + (partial ? "\n\n" : "") + "[Réponse interrompue]";
      if (partial) chatHistory.push({ role: "assistant", content: partial });
      else chatHistory.pop();
    } else {
      if (bubble) bubble.root.remove();
      if (chatHistory.length && chatHistory[chatHistory.length - 1].role === "user") chatHistory.pop();
      chatBubble("error", e.message + ((item.images || []).length ? "\nSi le modèle chargé dans LM Studio ne lit pas les images, choisissez un modèle de vision (icône en forme d'œil)." : ""), anchor);
    }
  } finally {
    if (bubble) bubble.body.classList.remove("streaming");
    chatRunning = false;
    setBusy(false);
    els.dchat.scrollTop = els.dchat.scrollHeight;
  }
}

/* ---------------------------------------------------------------------
   EXPORT EN PROMPT : le comportement de l'outil, à coller dans un autre chat
--------------------------------------------------------------------- */
function openExportPrompt() {
  els.exportSource.innerHTML = "";
  els.exportSource.add(new Option("Réglages actuels" + (selectedAction ? " (" + selectedAction.label + ")" : ""), ""));
  loadFavorites().forEach((f) => els.exportSource.add(new Option("Favori : " + f.name, f.name)));
  buildExportPrompt();
  showPanel(els.promptPanel);
}

function buildExportPrompt() {
  const fav = loadFavorites().find((f) => f.name === els.exportSource.value);
  const saved = options;
  const action = fav ? ACTIONS.find((a) => a.label === (RENOMMAGES[fav.action] || fav.action)) : selectedAction;
  if (fav) options = sanitizeOptions(fav.options || {});
  const reglages = optionsConsigne().trim();
  const resume = optionsResume();
  options = saved;
  const out = [
    "# Assistant de rédaction technique",
    "",
    "Tu vas m'aider à rédiger. Applique les consignes ci-dessous à chaque texte que je t'enverrai.",
    "",
    "## Rôle et règles",
    systemPrompt().replace("intégré dans Microsoft Word, sous forme de panneau latéral", "qui m'aide à rédiger"),
  ];
  if (action) out.push("", "## Tâche à réaliser : " + action.label, action.consigne);
  if (reglages) out.push("", "## Réglages du texte" + (resume ? " (" + resume + ")" : ""), reglages);
  out.push("", "## Mode d'emploi",
    "Je t'envoie un texte entre <<< et >>>, éventuellement avec une consigne en plus. Réponds uniquement avec le texte transformé, prêt à coller dans mon document.",
    "Si je te pose une question à la place, réponds-y normalement en respectant les mêmes règles.");
  els.exportText.value = out.join("\n");
}

function downloadText(text, filename) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Fichier téléchargé");
  } catch (_) { toast("Téléchargement impossible : utilisez « Copier »."); }
}

/* ---------------------------------------------------------------------
   CORRECTION : « Phrase correcte » ou affichage des fautes corrigées
--------------------------------------------------------------------- */
function showCorrection(bubble, source, answer) {
  const norm = (t) => t.replace(/\s+/g, " ").trim();
  if (/^(phrase|texte) correct(e)?\s*\.?$/i.test(answer.trim()) || norm(answer) === norm(source)) {
    bubble.root.classList.add("ok");
    bubble.body.textContent = "Phrase correcte — aucune faute trouvée.";
    return;
  }
  const parts = diffWords(source, answer);
  bubble.body.textContent = "";
  if (parts) {
    let n = 0, prev = "same";
    parts.forEach((p, k) => {
      const el = p.type === "same" ? document.createTextNode(p.text) : document.createElement(p.type);
      if (p.type !== "same") {
        el.textContent = p.text;
        const afterDel = prev === "del" || (prev === "same" && p.type === "ins" && k >= 2 && parts[k - 1].text === " " && parts[k - 2].type === "del");
        if (p.type === "del" || !afterDel) n++;
      }
      prev = p.type;
      bubble.body.appendChild(el);
    });
    const head = document.createElement("div");
    head.className = "corr-head";
    head.textContent = n + " correction" + (n > 1 ? "s" : "") + " : en rouge barré l'ancien texte, en vert le texte corrigé.";
    bubble.root.insertBefore(head, bubble.body);
  } else {
    bubble.body.textContent = answer; // texte trop long pour comparer mot à mot
  }
  addTools(bubble, answer, "texte");
}

// Comparaison mot à mot (plus longue sous-séquence commune)
function diffWords(a, b) {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/);
  const n = A.length, m = B.length;
  if (n * m > 4000000) return null;
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  const push = (type, text) => {
    const last = out[out.length - 1];
    if (last && last.type === type) last.text += text; else out.push({ type, text });
  };
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { push("same", A[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { push("del", A[i]); i++; }
    else { push("ins", B[j]); j++; }
  }
  while (i < n) push("del", A[i++]);
  while (j < m) push("ins", B[j++]);
  // Regroupe les modifications voisines : tout l'ancien texte barré, puis tout le nouveau
  const grouped = [];
  let del = "", ins = "", pendingSpace = "";
  const flush = () => {
    if (del) grouped.push({ type: "del", text: del.trim() });
    if (del && ins) grouped.push({ type: "same", text: " " });
    if (ins) grouped.push({ type: "ins", text: ins.trim() });
    del = ins = "";
  };
  out.forEach((p) => {
    if (p.type === "del") { del += pendingSpace + p.text; pendingSpace = ""; }
    else if (p.type === "ins") { ins += (ins ? pendingSpace || " " : "") + p.text; pendingSpace = ""; }
    else if (!p.text.trim() && (del || ins)) { pendingSpace += p.text; }
    else { flush(); grouped.push({ type: "same", text: pendingSpace + p.text }); pendingSpace = ""; }
  });
  flush();
  if (pendingSpace) grouped.push({ type: "same", text: pendingSpace });
  return grouped.filter((p) => p.text);
}

/* ---------------------------------------------------------------------
   15. OUTILS
--------------------------------------------------------------------- */
// Masque la "réflexion" de certains modèles locaux (balises <think>…</think>)
function withoutThinking(t) {
  return t.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").replace(/^\s+/, "");
}

// Retire le Markdown que l'IA ajouterait malgré la consigne
function cleanText(t, garderGras) {
  if (!garderGras) t = t.replace(/\*\*(.+?)\*\*/g, "$1");
  return t
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[*•]\s+/gm, "- ")
    .trim();
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
