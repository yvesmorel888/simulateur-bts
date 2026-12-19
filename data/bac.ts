// ─── Baccalauréat général, technologique et professionnel — session 2027 ───
//
// Sources (vérifiées en décembre 2026) :
//   - Arrêtés du 16 juillet 2018 modifiés (épreuves du baccalauréat général / technologique)
//   - BO n° 30 du 29 juillet 2021 (MENE2121270N) : contrôle continu, coefficients, options
//   - BO n° 24 du 12 juin 2025 (MENE2515469N) : épreuve anticipée de mathématiques
//     (coefficient 2, oral de contrôle au second groupe) — le Grand oral passe
//     de 10 à 8 (général) et de 14 à 12 (technologique) à compter de la session 2027
//   - Onisep, « Les épreuves du bac général et du bac technologique »
//
// Baccalauréat professionnel :
//   - Arrêté du 17 juin 2020 (unités générales et leurs coefficients)
//   - Arrêté du 20 octobre 2020 modifié le 13 juin 2024 (projet, ex-chef-d'œuvre :
//     l'écart à 10 est compté avec le coefficient 2, en plus ou en moins)
//   - Décret n° 2021-1524 et arrêté du 25 novembre 2021 (épreuve de contrôle)
//   - Décret n° 2024-122 du 19 février 2024 (félicitations du jury)
//   - Règlement d'examen de chaque spécialité (épreuves professionnelles)
//
// Ce fichier ne contient aucun import : il doit rester exécutable tel quel par Node
// (vérification du moteur de calcul hors navigateur).

export type Voie = "generale" | "technologique" | "professionnelle";

export type BlocId =
  | "cc1" | "anticipees" | "ccT" | "terminales" | "options"
  | "proMetier" | "proGeneral" | "proBonus";

export type NatureLigne = "cc" | "ecrit" | "oral" | "ccf" | "pratique";

export interface LigneBac {
  id: string;
  bloc: BlocId;
  libelle: string;
  detail?: string;
  coefficient: number;
  nature: NatureLigne;
  rattrapable?: boolean; // peut être repassée à l'oral au second groupe
  // Bac professionnel
  calcul?: "ecart" | "bonus";               // projet (écart à 10) / épreuve facultative (points au-dessus de 10)
  pro?: boolean;                            // épreuve professionnelle (moyenne exigée pour le rattrapage)
  groupeControle?: "sciences" | "lettres";  // épreuve de contrôle : une interrogation par groupe
}

export interface Specialite {
  id: string;
  libelle: string;
}

export interface SerieTechno {
  id: string;
  code: string;
  libelle: string;
  couleur: string;
  spePremiere: string;             // spécialité suivie uniquement en première (coef. 8)
  speTerminale: [string, string];  // deux spécialités de terminale (coef. 16 chacune)
  auLyceeSully?: boolean;
}

export interface OptionChoisie {
  uid: string;
  optionId: string;
  premiere: boolean;
  terminale: boolean;
}

export interface ProfilBac {
  voie: Voie;
  serieId: string;        // série technologique
  spe1: string;           // spécialités de terminale (voie générale)
  spe2: string;
  speAbandonnee: string;  // spécialité suivie uniquement en première (voie générale)
  dispenseEPS: boolean;
  options: OptionChoisie[];
  specialiteProId: string;             // spécialité du bac professionnel
  coefsPerso: Record<string, number>;  // coefficients saisis pour une spécialité hors catalogue
}

// ─── Voie générale : enseignements de spécialité ──────────────────────────────

export const SPECIALITES_GENERALES: Specialite[] = [
  { id: "maths", libelle: "Mathématiques" },
  { id: "pc",    libelle: "Physique-chimie" },
  { id: "svt",   libelle: "Sciences de la vie et de la Terre" },
  { id: "ses",   libelle: "Sciences économiques et sociales" },
  { id: "hggsp", libelle: "Histoire-géographie, géopolitique et sciences politiques" },
  { id: "hlp",   libelle: "Humanités, littérature et philosophie" },
  { id: "llcer", libelle: "Langues, littératures et cultures étrangères et régionales" },
  { id: "nsi",   libelle: "Numérique et sciences informatiques" },
  { id: "si",    libelle: "Sciences de l'ingénieur" },
  { id: "arts",  libelle: "Arts" },
  { id: "llca",  libelle: "Littérature, langues et cultures de l'Antiquité" },
  { id: "eppcs", libelle: "Éducation physique, pratiques et culture sportives" },
  { id: "bioeco", libelle: "Biologie-écologie (lycées agricoles)" },
];

// ─── Voie technologique : séries ──────────────────────────────────────────────
// La série STAV (ministère de l'Agriculture) suit un règlement distinct : non couverte.

export const SERIES_TECHNO: SerieTechno[] = [
  {
    id: "stmg", code: "STMG", couleur: "#1e3799",
    libelle: "Sciences et technologies du management et de la gestion",
    spePremiere: "Sciences de gestion et numérique",
    speTerminale: ["Management, sciences de gestion et numérique", "Droit et économie"],
    auLyceeSully: true,
  },
  {
    id: "sti2d", code: "STI2D", couleur: "#0369a1",
    libelle: "Sciences et technologies de l'industrie et du développement durable",
    spePremiere: "Innovation technologique",
    speTerminale: ["Ingénierie, innovation et développement durable", "Physique-chimie et mathématiques"],
  },
  {
    id: "st2s", code: "ST2S", couleur: "#be185d",
    libelle: "Sciences et technologies de la santé et du social",
    spePremiere: "Physique-chimie pour la santé",
    speTerminale: ["Chimie, biologie et physiopathologie humaines", "Sciences et techniques sanitaires et sociales"],
  },
  {
    id: "stl", code: "STL", couleur: "#15803d",
    libelle: "Sciences et technologies de laboratoire",
    spePremiere: "Biochimie-biologie",
    speTerminale: ["Physique-chimie et mathématiques", "Biochimie-biologie-biotechnologies ou SPCL"],
  },
  {
    id: "std2a", code: "STD2A", couleur: "#7c3aed",
    libelle: "Sciences et technologies du design et des arts appliqués",
    spePremiere: "Physique-chimie",
    speTerminale: ["Analyse et méthodes en design", "Conception et création en design et métiers d'art"],
  },
  {
    id: "sthr", code: "STHR", couleur: "#b45309",
    libelle: "Sciences et technologies de l'hôtellerie et de la restauration",
    spePremiere: "Enseignement scientifique alimentation-environnement",
    speTerminale: ["Sciences et technologies culinaires et des services — ESAE", "Économie — gestion hôtelière"],
  },
  {
    id: "s2tmd", code: "S2TMD", couleur: "#9d174d",
    libelle: "Sciences et techniques du théâtre, de la musique et de la danse",
    spePremiere: "Économie, droit et environnement du spectacle vivant",
    speTerminale: ["Culture et sciences chorégraphiques, musicales ou théâtrales", "Pratique chorégraphique, musicale ou théâtrale"],
  },
];

// ─── Enseignements optionnels ─────────────────────────────────────────────────
// Coefficient 2 par année suivie ; ces coefficients s'ajoutent aux 100 coefficients communs.

export interface OptionCatalogue {
  id: string;
  libelle: string;
  terminaleSeule?: boolean;
  voies: Voie[];
}

const G: Voie[] = ["generale"];
const GT: Voie[] = ["generale", "technologique"];
const P: Voie[] = ["professionnelle"];

export const OPTIONS_CATALOGUE: OptionCatalogue[] = [
  { id: "latin",  libelle: "LCA — Latin", voies: GT },
  { id: "grec",   libelle: "LCA — Grec", voies: GT },
  { id: "lvc",    libelle: "Langue vivante C", voies: GT },
  { id: "arts",   libelle: "Arts (arts plastiques, cinéma, danse, musique, théâtre…)", voies: GT },
  { id: "eps",    libelle: "Éducation physique et sportive (option)", voies: GT },
  { id: "lsf",    libelle: "Langue des signes française", voies: GT },
  { id: "mcomp",  libelle: "Mathématiques complémentaires", terminaleSeule: true, voies: G },
  { id: "mexp",   libelle: "Mathématiques expertes", terminaleSeule: true, voies: G },
  { id: "dgemc",  libelle: "Droit et grands enjeux du monde contemporain", terminaleSeule: true, voies: G },
  { id: "autre",  libelle: "Autre enseignement optionnel", voies: GT },
  // Bac professionnel : épreuves facultatives (seuls les points au-dessus de 10 comptent)
  { id: "fac-lv",       libelle: "Langue vivante facultative", terminaleSeule: true, voies: P },
  { id: "fac-mobilite", libelle: "Mobilité", terminaleSeule: true, voies: P },
  { id: "fac-lsf",      libelle: "Langue des signes française", terminaleSeule: true, voies: P },
  { id: "fac-autre",    libelle: "Autre épreuve facultative", terminaleSeule: true, voies: P },
];

export const MAX_OPTIONS = 5;
export const MAX_FACULTATIVES_PRO = 2;

export function maxOptions(voie: Voie): number {
  return voie === "professionnelle" ? MAX_FACULTATIVES_PRO : MAX_OPTIONS;
}

// ─── Coefficients ─────────────────────────────────────────────────────────────

export const COEF = {
  speAbandonnee: 8,
  ccParAnnee: 3,      // histoire-géo, LVA, LVB, ens. scientifique / mathématiques
  emcParAnnee: 1,
  eps: 6,
  francaisEcrit: 5,
  francaisOral: 5,
  mathsAnticipees: 2,
  philosophie: { generale: 8, technologique: 4 },
  specialite: 16,
  grandOral: { generale: 8, technologique: 12 },
  optionParAnnee: 2,
} as const;

export const BLOCS: { id: BlocId; titre: string; sousTitre: string }[] = [
  { id: "cc1",        titre: "Contrôle continu — Première", sousTitre: "Moyennes annuelles du bulletin de première" },
  { id: "anticipees", titre: "Épreuves anticipées",          sousTitre: "Passées en fin de première" },
  { id: "ccT",        titre: "Contrôle continu — Terminale", sousTitre: "Moyennes annuelles du bulletin de terminale" },
  { id: "terminales", titre: "Épreuves terminales",          sousTitre: "Passées en fin de terminale" },
  { id: "options",    titre: "Enseignements optionnels",     sousTitre: "Coefficient 2 par année suivie, en plus des 100 coefficients communs" },
  { id: "proMetier",  titre: "Épreuves professionnelles",    sousTitre: "Il faut 10 de moyenne sur ce bloc pour accéder au rattrapage" },
  { id: "proGeneral", titre: "Enseignement général",         sousTitre: "Unités générales, communes à tous les bacs pro" },
  { id: "proBonus",   titre: "Projet et épreuves facultatives", sousTitre: "Seul l'écart à 10 compte : ces notes ne changent pas le total des coefficients" },
];

// ─── Voie professionnelle ─────────────────────────────────────────────────────
//
// Chaque spécialité a son règlement d'examen pour les épreuves professionnelles.
// Les unités générales (français, histoire-géographie-EMC, mathématiques,
// physique-chimie, langues, arts appliqués, EPS, PSE, économie) sont communes :
// seuls varient la présence de la physique-chimie et d'une seconde langue, et le
// coefficient de mathématiques.
//
// Les bacs professionnels agricoles (ministère de l'Agriculture) suivent un
// règlement distinct : non couverts.

export type StatutDonnees = "vérifié" | "à-vérifier";

export interface EpreuvePro {
  code: string;        // E2, E31, E32…
  libelle: string;
  coefficient: number;
  nature: NatureLigne;
}

export interface SpecialitePro {
  id: string;
  sigle: string;
  libelle: string;
  secteur: string;
  statut: StatutDonnees;
  generique?: boolean;          // « Autre spécialité » : coefficients saisis par l'élève
  maths: number;                // coefficient de mathématiques
  physiqueChimie: number;       // 0 si la spécialité n'en comporte pas
  economie: "gestion" | "droit" | null; // null : remplacée par une gestion appliquée, comptée parmi les épreuves professionnelles
  lvb: boolean;                 // seconde langue vivante obligatoire
  coefLangue?: number;          // coefficient de la langue vivante A s'il diffère de 2
  metier: EpreuvePro[];         // épreuves professionnelles
}

export const COEF_PRO = {
  francais: 2.5,
  histoireGeo: 2.5,
  langue: 2,
  arts: 1,
  eps: 1,
  pse: 1,
  economie: 1,
  projet: 2,        // appliqué à l'écart entre la note et 10
  facultative: 1,   // appliqué aux points au-dessus de 10
} as const;

export const SECTEURS_PRO = [
  "Commerce, gestion, transport et logistique",
  "Services, santé, hôtellerie",
  "Industrie, bâtiment, numérique",
  "Autre",
] as const;

const TERTIAIRE = SECTEURS_PRO[0];
const SERVICES = SECTEURS_PRO[1];
const INDUSTRIE = SECTEURS_PRO[2];

// Spécialité hors catalogue : l'élève indique lui-même ses coefficients.
export const CHAMPS_COEFS_PERSO: { id: string; libelle: string; defaut: number }[] = [
  { id: "E2",    libelle: "E2 — épreuve technologique", defaut: 4 },
  { id: "E31",   libelle: "E31", defaut: 4 },
  { id: "E32",   libelle: "E32", defaut: 3 },
  { id: "E33",   libelle: "E33", defaut: 0 },
  { id: "maths", libelle: "Mathématiques", defaut: 1.5 },
  { id: "pc",    libelle: "Physique-chimie", defaut: 1.5 },
  { id: "lva",   libelle: "Langue vivante A", defaut: 2 },
  { id: "lvb",   libelle: "Langue vivante B", defaut: 0 },
  { id: "eco",   libelle: "Économie-gestion ou droit", defaut: 1 },
];

export function coefPerso(profil: ProfilBac, id: string): number {
  const champ = CHAMPS_COEFS_PERSO.find((c) => c.id === id);
  const v = profil.coefsPerso?.[id];
  return typeof v === "number" && v >= 0 && v <= 20 ? v : (champ?.defaut ?? 0);
}

export const SPECIALITES_PRO: SpecialitePro[] = [
  // ── Commerce, gestion, logistique ──
  // Tertiaire : mathématiques 1, pas de physique-chimie, économie-droit, deux langues vivantes
  // (sauf conducteur routier, construit comme une spécialité industrielle).
  {
    id: "mcv-a", sigle: "MCV option A", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Métiers du commerce et de la vente — option A (animation et gestion de l'espace commercial)",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Arrêté du 17 décembre 2018, première session 2022 — total 26
    metier: [
      { code: "E2",  libelle: "Analyse et résolution de situations professionnelles", coefficient: 4, nature: "ecrit" },
      { code: "E31", libelle: "Vente-conseil", coefficient: 3, nature: "ccf" },
      { code: "E32", libelle: "Suivi des ventes", coefficient: 2, nature: "ccf" },
      { code: "E33", libelle: "Fidélisation de la clientèle et développement de la relation client", coefficient: 3, nature: "ccf" },
    ],
  },
  {
    id: "mcv-b", sigle: "MCV option B", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Métiers du commerce et de la vente — option B (prospection clientèle et valorisation de l'offre commerciale)",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Même grille que l'option A : seul le contenu de E2 change — total 26
    metier: [
      { code: "E2",  libelle: "Analyse et résolution de situations professionnelles", coefficient: 4, nature: "ecrit" },
      { code: "E31", libelle: "Vente-conseil", coefficient: 3, nature: "ccf" },
      { code: "E32", libelle: "Suivi des ventes", coefficient: 2, nature: "ccf" },
      { code: "E33", libelle: "Fidélisation de la clientèle et développement de la relation client", coefficient: 3, nature: "ccf" },
    ],
  },
  {
    id: "accueil", sigle: "Métiers de l'accueil", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Métiers de l'accueil",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Arrêté du 17 décembre 2018, première session 2022 — total 26
    metier: [
      { code: "E2",  libelle: "Analyse de situations professionnelles liées à la relation commerciale", coefficient: 4, nature: "ecrit" },
      { code: "E31", libelle: "Gestion de l'accueil multicanal", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Gestion de l'information et des prestations", coefficient: 4, nature: "ccf" },
    ],
  },
  {
    id: "agora", sigle: "AGOrA", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Assistance à la gestion des organisations et de leurs activités (AGOrA)",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Arrêté du 18 février 2020, première session 2023 — total 25
    metier: [
      { code: "E2",  libelle: "Étude de situations professionnelles liées à l'organisation et au suivi de l'activité de production", coefficient: 4, nature: "ecrit" },
      { code: "E31", libelle: "Gestion des relations avec les clients, les usagers et les adhérents", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Administration du personnel", coefficient: 3, nature: "ccf" },
    ],
  },
  {
    id: "logistique", sigle: "Logistique", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Logistique",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Arrêté du 3 juin 2010 modifié ; 2027 est sa dernière session — total 27
    metier: [
      { code: "E2",  libelle: "Étude de situations professionnelles", coefficient: 5, nature: "ecrit" },
      { code: "E31", libelle: "Pratique de la logistique en milieu professionnel", coefficient: 7, nature: "ccf" },
      { code: "E32", libelle: "Conduite d'engins de manutention", coefficient: 1, nature: "ccf" },
    ],
  },
  {
    id: "otm", sigle: "OTM", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Organisation de transport de marchandises",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Arrêté du 28 février 2020, première session 2023 — total 27
    metier: [
      { code: "E2",  libelle: "Analyse de situations professionnelles liées à la préparation d'opérations de transport", coefficient: 5, nature: "ecrit" },
      { code: "E31", libelle: "Mise en œuvre et suivi d'opérations de transport", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Contribution à l'amélioration de l'activité de transport", coefficient: 4, nature: "ccf" },
    ],
  },

  {
    id: "ctrm", sigle: "CTRM", secteur: TERTIAIRE, statut: "vérifié",
    libelle: "Conducteur transport routier marchandises",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 3 juin 2010 modifié — total 29
    metier: [
      { code: "E11", libelle: "Analyse d'une situation professionnelle de transport", coefficient: 3, nature: "ccf" },
      { code: "E2",  libelle: "Étude de cas, préparation d'une activité de transport routier", coefficient: 3, nature: "ccf" },
      { code: "E31", libelle: "Réalisation d'interventions en entreprise", coefficient: 2, nature: "ccf" },
      { code: "E32", libelle: "Conduite d'un véhicule lourd articulé", coefficient: 5, nature: "pratique" },
      { code: "E33", libelle: "Conduite avec mise à quai, conduite de chariot de manutention", coefficient: 2, nature: "pratique" },
    ],
  },

  // ── Services, santé, hôtellerie ──
  {
    id: "securite", sigle: "Métiers de la sécurité", secteur: SERVICES, statut: "vérifié",
    libelle: "Métiers de la sécurité",
    maths: 1, physiqueChimie: 0, economie: "droit", lvb: true,
    // Arrêté du 19 mars 2014 modifié — total 26
    metier: [
      { code: "E2",  libelle: "Étude de situations professionnelles", coefficient: 4, nature: "ecrit" },
      { code: "E31", libelle: "Activités en milieu professionnel", coefficient: 3, nature: "ccf" },
      { code: "E32", libelle: "Activités professionnelles dans la dominante", coefficient: 5, nature: "ccf" },
    ],
  },
  {
    id: "aepa", sigle: "AEPA", secteur: SERVICES, statut: "vérifié",
    libelle: "Animation — enfance et personnes âgées",
    maths: 1, physiqueChimie: 0, economie: "gestion", lvb: true,
    // Arrêté du 22 juillet 2019, première session 2023 — total 30
    metier: [
      { code: "E2",  libelle: "Contribution au fonctionnement de la structure par la mise en œuvre d'un projet d'animation", coefficient: 8, nature: "ccf" },
      { code: "E31", libelle: "Animation visant le maintien de l'autonomie sociale et le bien-être personnel", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Animation visant l'épanouissement, la socialisation et l'exercice des droits citoyens", coefficient: 4, nature: "ccf" },
    ],
  },
  {
    id: "assp", sigle: "ASSP", secteur: SERVICES, statut: "vérifié",
    libelle: "Accompagnement, soins et services à la personne",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 2 février 2022, première session 2025 — total 30
    metier: [
      { code: "E2",  libelle: "Conception d'action(s) d'éducation à la santé", coefficient: 4, nature: "ecrit" },
      { code: "E31", libelle: "Accompagnement de la personne dans une approche globale et individualisée", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Soins d'hygiène, de confort et de sécurité", coefficient: 4, nature: "ccf" },
      { code: "E33", libelle: "Travail et communication en équipe pluriprofessionnelle", coefficient: 4, nature: "ccf" },
    ],
  },
  {
    id: "cuisine", sigle: "Cuisine", secteur: SERVICES, statut: "vérifié",
    libelle: "Cuisine",
    maths: 1, physiqueChimie: 0, economie: null, lvb: false, coefLangue: 3,
    // Arrêté du 31 mai 2011 modifié — total 29. Sciences appliquées et gestion appliquée
    // comptent parmi les épreuves professionnelles (note de service du 31 décembre 2021).
    metier: [
      { code: "E11", libelle: "Technologie", coefficient: 2, nature: "ccf" },
      { code: "E12", libelle: "Sciences appliquées", coefficient: 2, nature: "ccf" },
      { code: "E21", libelle: "Gestion appliquée", coefficient: 2, nature: "ccf" },
      { code: "E22", libelle: "Présentation du dossier professionnel", coefficient: 3, nature: "oral" },
      { code: "E31", libelle: "Pratique professionnelle", coefficient: 8, nature: "pratique" },
    ],
  },
  {
    id: "csr", sigle: "CSR", secteur: SERVICES, statut: "vérifié",
    libelle: "Commercialisation et services en restauration",
    maths: 1, physiqueChimie: 0, economie: null, lvb: false, coefLangue: 3,
    // Arrêté du 31 mai 2011 modifié — total 29
    metier: [
      { code: "E11", libelle: "Technologie", coefficient: 2, nature: "ccf" },
      { code: "E12", libelle: "Sciences appliquées", coefficient: 2, nature: "ccf" },
      { code: "E21", libelle: "Mercatique et gestion appliquée", coefficient: 2, nature: "ccf" },
      { code: "E22", libelle: "Présentation du dossier professionnel", coefficient: 3, nature: "oral" },
      { code: "E31", libelle: "Communication et commercialisation", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Organisation et mise en œuvre d'un service", coefficient: 4, nature: "pratique" },
    ],
  },
  {
    id: "boulanger", sigle: "Boulanger-pâtissier", secteur: SERVICES, statut: "vérifié",
    libelle: "Boulanger-pâtissier",
    maths: 1, physiqueChimie: 0, economie: null, lvb: false,
    // Arrêté du 2 juillet 2009 modifié — total 28
    metier: [
      { code: "E1",  libelle: "Épreuve technologique et scientifique", coefficient: 4, nature: "ccf" },
      { code: "E21", libelle: "Pratique professionnelle", coefficient: 9, nature: "pratique" },
      { code: "E31", libelle: "Environnement économique, juridique et management", coefficient: 2, nature: "ccf" },
      { code: "E32", libelle: "Projet professionnel", coefficient: 2, nature: "ccf" },
    ],
  },
  {
    id: "ecp", sigle: "ECP", secteur: SERVICES, statut: "vérifié",
    libelle: "Esthétique cosmétique parfumerie",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 29 décembre 2021, première session 2025 — total 31
    // E31 regroupe trois parties : étude de situations (4), soins (5), maquillage (3).
    metier: [
      { code: "E2",  libelle: "Pilotage d'une entreprise", coefficient: 2, nature: "ecrit" },
      { code: "E31", libelle: "Prestations de beauté et de bien-être visage et corps", coefficient: 12, nature: "ccf" },
      { code: "E32", libelle: "Relation et expérience client", coefficient: 3, nature: "ccf" },
    ],
  },
  {
    id: "coiffure", sigle: "Métiers de la coiffure", secteur: SERVICES, statut: "vérifié",
    libelle: "Métiers de la coiffure",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 28 juin 2019, première session 2023 — total 29
    metier: [
      { code: "E2",  libelle: "Pilotage d'une entreprise de coiffure", coefficient: 2, nature: "ecrit" },
      { code: "E31", libelle: "Techniques de coiffure", coefficient: 10, nature: "pratique" },
      { code: "E32", libelle: "Relations clientèle — accueil en salon — vente", coefficient: 3, nature: "ccf" },
    ],
  },

  // ── Industrie, bâtiment, numérique ──
  // Mathématiques 1,5 + physique-chimie 1,5, économie-gestion, une langue vivante.
  {
    id: "melec", sigle: "MELEC", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Métiers de l'électricité et de ses environnements connectés",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Diplôme rénové (arrêté du 8 janvier 2024, première session 2026) — total 26
    metier: [
      { code: "E2",  libelle: "Préparation des opérations à réaliser", coefficient: 3, nature: "ccf" },
      { code: "E31", libelle: "Réalisation et mise en service d'une installation", coefficient: 7, nature: "ccf" },
      { code: "E32", libelle: "Maintenance d'une installation", coefficient: 2, nature: "ccf" },
    ],
  },
  {
    id: "ciel", sigle: "CIEL", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Cybersécurité, informatique et réseaux, électronique",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 13 février 2023, première session 2026 — total 27
    metier: [
      { code: "E2",  libelle: "Réalisation et maintenance de produits électroniques", coefficient: 5, nature: "ccf" },
      { code: "E31", libelle: "Mise en œuvre de réseaux informatiques", coefficient: 5, nature: "ccf" },
      { code: "E32", libelle: "Valorisation de la donnée et cybersécurité", coefficient: 3, nature: "ccf" },
    ],
  },
  {
    id: "mv-a", sigle: "MV option A", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Maintenance des véhicules — option A voitures particulières",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 19 mars 2014 ; 2027 est sa dernière session — total 27
    metier: [
      { code: "E2",  libelle: "Analyse préparatoire à une intervention", coefficient: 3, nature: "ecrit" },
      { code: "E31", libelle: "Réalisation d'interventions sur véhicule", coefficient: 4, nature: "ccf" },
      { code: "E32", libelle: "Communication technique : diagnostic sur système mécanique", coefficient: 3, nature: "ccf" },
      { code: "E33", libelle: "Diagnostic d'un système piloté", coefficient: 3, nature: "ccf" },
    ],
  },
  {
    id: "mspc", sigle: "MSPC", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Maintenance des systèmes de production connectés",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 9 décembre 2020 modifié — total 27
    metier: [
      { code: "E2",  libelle: "Préparation d'une intervention de maintenance", coefficient: 3, nature: "ccf" },
      { code: "E31", libelle: "Maintenance préventive d'un système", coefficient: 3, nature: "ccf" },
      { code: "E32", libelle: "Maintenance corrective d'un système pluritechnologique", coefficient: 3, nature: "ccf" },
      { code: "E33", libelle: "Participation à un projet d'amélioration continue", coefficient: 4, nature: "ccf" },
    ],
  },
  {
    id: "trpm-rsp", sigle: "TRPM option RSP", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Technicien en réalisation de produits mécaniques — réalisation et suivi de productions",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Première session 2024 — total 31
    metier: [
      { code: "E2",  libelle: "Étude et préparation de la réalisation", coefficient: 5, nature: "ccf" },
      { code: "E31", libelle: "Projet de réalisation d'un produit ou d'un outillage", coefficient: 7, nature: "ccf" },
      { code: "E32", libelle: "Suivi de production et maintenance", coefficient: 5, nature: "ccf" },
    ],
  },
  {
    id: "trpm-rmo", sigle: "TRPM option RMO", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Technicien en réalisation de produits mécaniques — réalisation et maintenance des outillages",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Mêmes épreuves que l'option RSP, coefficients de E31 et E32 inversés — total 31
    metier: [
      { code: "E2",  libelle: "Étude et préparation de la réalisation", coefficient: 5, nature: "ccf" },
      { code: "E31", libelle: "Projet de réalisation d'un produit ou d'un outillage", coefficient: 5, nature: "ccf" },
      { code: "E32", libelle: "Suivi de production et maintenance", coefficient: 7, nature: "ccf" },
    ],
  },
  {
    id: "tma", sigle: "TMA", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Technicien menuisier-agenceur",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 11 juillet 2005 modifié — total 27
    metier: [
      { code: "E21", libelle: "Analyse technique d'un ouvrage", coefficient: 3, nature: "ecrit" },
      { code: "E22", libelle: "Préparation d'une fabrication et d'une mise en œuvre sur chantier", coefficient: 3, nature: "ecrit" },
      { code: "E31", libelle: "Réalisation et suivi des ouvrages en entreprise", coefficient: 2, nature: "ccf" },
      { code: "E32", libelle: "Fabrication d'un ouvrage", coefficient: 3, nature: "ccf" },
      { code: "E33", libelle: "Mise en œuvre d'un ouvrage sur chantier", coefficient: 2, nature: "ccf" },
    ],
  },
  {
    id: "tborgo", sigle: "TB ORGO", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Technicien du bâtiment : organisation et réalisation du gros œuvre",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Règlement de 2015, en vigueur jusqu'à la rénovation du diplôme — total 25
    metier: [
      { code: "E21", libelle: "Analyse technique d'un ouvrage", coefficient: 2, nature: "ecrit" },
      { code: "E22", libelle: "Préparation et organisation de travaux", coefficient: 2, nature: "ecrit" },
      { code: "E31", libelle: "Présentation d'un dossier d'activité", coefficient: 2, nature: "ccf" },
      { code: "E32", libelle: "Mise en œuvre", coefficient: 3, nature: "ccf" },
      { code: "E33", libelle: "Activités spécifiques et contrôles", coefficient: 2, nature: "ccf" },
    ],
  },
  {
    id: "iccer", sigle: "ICCER", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Installateur en chauffage, climatisation et énergies renouvelables",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Première session 2024 — total 25
    metier: [
      { code: "E2",  libelle: "Préparation d'une intervention", coefficient: 3, nature: "ccf" },
      { code: "E31", libelle: "Réalisation et mise en service de l'installation", coefficient: 6, nature: "ccf" },
      { code: "E32", libelle: "Travaux d'amélioration de l'efficacité énergétique et de dépannage", coefficient: 2, nature: "ccf" },
    ],
  },

  {
    id: "couture", sigle: "MCC", secteur: INDUSTRIE, statut: "vérifié",
    libelle: "Métiers de la couture et de la confection (ex-Métiers de la mode — vêtements)",
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    // Arrêté du 28 septembre 2023, première session 2027 — total 27
    metier: [
      { code: "E2",  libelle: "Préparation d'un produit", coefficient: 4, nature: "ccf" },
      { code: "E31", libelle: "Réalisation et contrôle d'un produit", coefficient: 6, nature: "ccf" },
      { code: "E32", libelle: "Implication dans un environnement éco-responsable en collectif de travail", coefficient: 3, nature: "ccf" },
    ],
  },

  {
    id: "autre", sigle: "—", libelle: "Autre spécialité (coefficients à saisir)", secteur: SECTEURS_PRO[3],
    statut: "à-vérifier", generique: true,
    maths: 1.5, physiqueChimie: 1.5, economie: "gestion", lvb: false,
    metier: [],
  },
];

export function getSpecialitePro(id: string): SpecialitePro {
  return SPECIALITES_PRO.find((s) => s.id === id) ?? SPECIALITES_PRO[0];
}

function construireLignesPro(profil: ProfilBac): LigneBac[] {
  const sp = getSpecialitePro(profil.specialiteProId);
  const g = !!sp.generique;

  const metier: EpreuvePro[] = g
    ? ["E2", "E31", "E32", "E33"]
        .map((code) => ({
          code, coefficient: coefPerso(profil, code), nature: (code === "E2" ? "ecrit" : "ccf") as NatureLigne,
          libelle: code === "E2" ? "Épreuve technologique (étude de cas, analyse, préparation…)" : "Épreuve ou sous-épreuve professionnelle",
        }))
        .filter((e) => e.coefficient > 0)
    : sp.metier;

  const maths = g ? coefPerso(profil, "maths") : sp.maths;
  const pc = g ? coefPerso(profil, "pc") : sp.physiqueChimie;
  const lva = g ? coefPerso(profil, "lva") : (sp.coefLangue ?? COEF_PRO.langue);
  const lvb = g ? coefPerso(profil, "lvb") : (sp.lvb ? COEF_PRO.langue : 0);
  const eco = g ? coefPerso(profil, "eco") : (sp.economie ? COEF_PRO.economie : 0);
  const economie = g ? "Économie-gestion ou économie-droit" : sp.economie === "droit" ? "Économie-droit" : "Économie-gestion";

  const lignes: LigneBac[] = [
    // Épreuves professionnelles
    ...metier.map((e): LigneBac => ({
      id: `pro-${e.code}`, bloc: "proMetier", nature: e.nature, coefficient: e.coefficient,
      libelle: `${e.code} — ${e.libelle}`, pro: true,
    })),

    // Enseignement général
    ...(maths > 0 ? [{ id: "pro-maths", bloc: "proGeneral", nature: "ccf", coefficient: maths, libelle: "Mathématiques", rattrapable: true, groupeControle: "sciences" } as LigneBac] : []),
    ...(pc > 0 ? [{ id: "pro-pc", bloc: "proGeneral", nature: "ccf", coefficient: pc, libelle: "Physique-chimie", rattrapable: true, groupeControle: "sciences" } as LigneBac] : []),
    ...(eco > 0 ? [{ id: "pro-eco", bloc: "proGeneral", nature: "ecrit", coefficient: eco, libelle: economie, detail: "Écrit — 2 h", rattrapable: true, groupeControle: "sciences" } as LigneBac] : []),
    { id: "pro-pse", bloc: "proGeneral", nature: "ecrit", coefficient: COEF_PRO.pse, libelle: "Prévention-santé-environnement", detail: "Écrit — 2 h", rattrapable: true, groupeControle: "sciences" },
    { id: "pro-fr",  bloc: "proGeneral", nature: "ecrit", coefficient: COEF_PRO.francais, libelle: "Français", detail: "Écrit — 3 h", rattrapable: true, groupeControle: "lettres" },
    { id: "pro-hg",  bloc: "proGeneral", nature: "ecrit", coefficient: COEF_PRO.histoireGeo, libelle: "Histoire-géographie et EMC", detail: "Écrit — 2 h 30", rattrapable: true, groupeControle: "lettres" },
    ...(lva > 0 ? [{ id: "pro-lva", bloc: "proGeneral", nature: "ccf", coefficient: lva, libelle: "Langue vivante A" } as LigneBac] : []),
    ...(lvb > 0 ? [{ id: "pro-lvb", bloc: "proGeneral", nature: "ccf", coefficient: lvb, libelle: "Langue vivante B" } as LigneBac] : []),
    { id: "pro-arts", bloc: "proGeneral", nature: "ccf", coefficient: COEF_PRO.arts, libelle: "Arts appliqués et cultures artistiques" },
    ...(profil.dispenseEPS ? [] : [
      { id: "pro-eps", bloc: "proGeneral", nature: "ccf", coefficient: COEF_PRO.eps, libelle: "Éducation physique et sportive" } as LigneBac,
    ]),

    // Projet (ex-chef-d'œuvre)
    {
      id: "pro-projet", bloc: "proBonus", nature: "oral", coefficient: COEF_PRO.projet, calcul: "ecart",
      libelle: "Projet (ex-chef-d'œuvre)", detail: "Au-dessus de 10 : des points en plus ; en dessous : des points en moins",
    },
  ];

  // Épreuves facultatives
  const facultatives = profil.options.filter((o) => getOption(o.optionId).voies.includes("professionnelle"));
  for (const opt of facultatives.slice(0, MAX_FACULTATIVES_PRO)) {
    lignes.push({
      id: `opt-${opt.uid}-F`, bloc: "proBonus", nature: "oral", coefficient: COEF_PRO.facultative, calcul: "bonus",
      libelle: getOption(opt.optionId).libelle, detail: "Seuls les points au-dessus de 10 comptent",
    });
  }

  return lignes;
}

/** Total des coefficients d'une spécialité du catalogue (hors projet et facultatives). */
export function coefTotalPro(sp: SpecialitePro): number {
  return sp.metier.reduce((s, e) => s + e.coefficient, 0)
    + sp.maths + sp.physiqueChimie + (sp.lvb ? COEF_PRO.langue : 0)
    + (sp.economie ? COEF_PRO.economie : 0) + COEF_PRO.pse + COEF_PRO.francais + COEF_PRO.histoireGeo
    + (sp.coefLangue ?? COEF_PRO.langue) + COEF_PRO.arts + COEF_PRO.eps;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const PROFIL_DEFAUT: ProfilBac = {
  voie: "generale",
  serieId: "stmg",
  spe1: "maths",
  spe2: "pc",
  speAbandonnee: "svt",
  dispenseEPS: false,
  options: [],
  specialiteProId: "mcv-a",
  coefsPerso: {},
};

export function getSerie(id: string): SerieTechno {
  return SERIES_TECHNO.find((s) => s.id === id) ?? SERIES_TECHNO[0];
}

export function getSpecialite(id: string): Specialite {
  return SPECIALITES_GENERALES.find((s) => s.id === id) ?? SPECIALITES_GENERALES[0];
}

export function getOption(id: string): OptionCatalogue {
  return OPTIONS_CATALOGUE.find((o) => o.id === id) ?? OPTIONS_CATALOGUE.find((o) => o.id === "autre")!;
}

export function optionsDisponibles(voie: Voie): OptionCatalogue[] {
  return OPTIONS_CATALOGUE.filter((o) => o.voies.includes(voie));
}

/**
 * Construit la liste complète des lignes de notes (contrôle continu, épreuves,
 * options) correspondant au profil du candidat.
 * Les identifiants sont stables d'un profil à l'autre : les notes saisies sont
 * conservées quand on change de voie, de série ou de spécialité.
 */
export function construireLignes(profil: ProfilBac): LigneBac[] {
  if (profil.voie === "professionnelle") return construireLignesPro(profil);

  const techno = profil.voie === "technologique";
  const serie = getSerie(profil.serieId);

  const speAbandonnee = techno ? serie.spePremiere : getSpecialite(profil.speAbandonnee).libelle;
  const spe1 = techno ? serie.speTerminale[0] : getSpecialite(profil.spe1).libelle;
  const spe2 = techno ? serie.speTerminale[1] : getSpecialite(profil.spe2).libelle;
  const sciences = techno ? "Mathématiques" : "Enseignement scientifique";
  const k = COEF.ccParAnnee;

  const lignes: LigneBac[] = [
    // Contrôle continu — première
    { id: "cc1-spe", bloc: "cc1", nature: "cc", coefficient: COEF.speAbandonnee, libelle: speAbandonnee, detail: "Spécialité suivie uniquement en première" },
    { id: "cc1-hg",  bloc: "cc1", nature: "cc", coefficient: k, libelle: "Histoire-géographie" },
    { id: "cc1-lva", bloc: "cc1", nature: "cc", coefficient: k, libelle: "Langue vivante A" },
    { id: "cc1-lvb", bloc: "cc1", nature: "cc", coefficient: k, libelle: "Langue vivante B" },
    { id: "cc1-sci", bloc: "cc1", nature: "cc", coefficient: k, libelle: sciences },
    { id: "cc1-emc", bloc: "cc1", nature: "cc", coefficient: COEF.emcParAnnee, libelle: "Enseignement moral et civique" },

    // Épreuves anticipées
    { id: "ant-fr-ecrit", bloc: "anticipees", nature: "ecrit", coefficient: COEF.francaisEcrit,   libelle: "Français — écrit", detail: "Écrit — 4 h", rattrapable: true },
    { id: "ant-fr-oral",  bloc: "anticipees", nature: "oral",  coefficient: COEF.francaisOral,    libelle: "Français — oral",  detail: "Oral — 20 min" },
    { id: "ant-maths",    bloc: "anticipees", nature: "ecrit", coefficient: COEF.mathsAnticipees, libelle: "Mathématiques — épreuve anticipée", detail: "Écrit — 2 h, sans calculatrice", rattrapable: true },

    // Contrôle continu — terminale
    { id: "ccT-hg",  bloc: "ccT", nature: "cc", coefficient: k, libelle: "Histoire-géographie" },
    { id: "ccT-lva", bloc: "ccT", nature: "cc", coefficient: k, libelle: "Langue vivante A" },
    { id: "ccT-lvb", bloc: "ccT", nature: "cc", coefficient: k, libelle: "Langue vivante B" },
    { id: "ccT-sci", bloc: "ccT", nature: "cc", coefficient: k, libelle: sciences },
    ...(profil.dispenseEPS ? [] : [
      { id: "ccT-eps", bloc: "ccT", nature: "ccf", coefficient: COEF.eps, libelle: "Éducation physique et sportive", detail: "Contrôle en cours de formation" } as LigneBac,
    ]),
    { id: "ccT-emc", bloc: "ccT", nature: "cc", coefficient: COEF.emcParAnnee, libelle: "Enseignement moral et civique" },

    // Épreuves terminales
    { id: "term-philo", bloc: "terminales", nature: "ecrit", coefficient: COEF.philosophie[profil.voie], libelle: "Philosophie", detail: "Écrit — 4 h", rattrapable: true },
    { id: "term-spe1",  bloc: "terminales", nature: "ecrit", coefficient: COEF.specialite, libelle: spe1, detail: "Épreuve de spécialité", rattrapable: true },
    { id: "term-spe2",  bloc: "terminales", nature: "ecrit", coefficient: COEF.specialite, libelle: spe2, detail: "Épreuve de spécialité", rattrapable: true },
    { id: "term-go",    bloc: "terminales", nature: "oral",  coefficient: COEF.grandOral[profil.voie], libelle: "Grand oral", detail: "Oral — 20 min" },
  ];

  // Enseignements optionnels
  for (const opt of profil.options) {
    const cat = getOption(opt.optionId);
    if (!cat.voies.includes(profil.voie)) continue;
    if (opt.premiere && !cat.terminaleSeule) {
      lignes.push({ id: `opt-${opt.uid}-1`, bloc: "options", nature: "cc", coefficient: COEF.optionParAnnee, libelle: cat.libelle, detail: "Moyenne annuelle de première" });
    }
    if (opt.terminale) {
      lignes.push({ id: `opt-${opt.uid}-T`, bloc: "options", nature: "cc", coefficient: COEF.optionParAnnee, libelle: cat.libelle, detail: "Moyenne annuelle de terminale" });
    }
  }

  return lignes;
}

/** Libellé court du profil, ex. « Bac général » ou « Bac STMG ». */
export function libelleProfil(profil: ProfilBac): string {
  if (profil.voie === "professionnelle") {
    const sp = getSpecialitePro(profil.specialiteProId);
    return sp.generique ? "Bac professionnel" : `Bac pro ${sp.sigle}`;
  }
  return profil.voie === "generale" ? "Bac général" : `Bac ${getSerie(profil.serieId).code}`;
}
