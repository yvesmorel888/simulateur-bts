// ─── Baccalauréat général et technologique — règles à compter de la session 2027 ───
//
// Sources (vérifiées en décembre 2026) :
//   - Arrêtés du 16 juillet 2018 modifiés (épreuves du baccalauréat général / technologique)
//   - BO n° 30 du 29 juillet 2021 (MENE2121270N) : contrôle continu, coefficients, options
//   - BO n° 24 du 12 juin 2025 (MENE2515469N) : épreuve anticipée de mathématiques
//     (coefficient 2, oral de contrôle au second groupe) — le Grand oral passe
//     de 10 à 8 (général) et de 14 à 12 (technologique) à compter de la session 2027
//   - Onisep, « Les épreuves du bac général et du bac technologique »
//
// Ce fichier ne contient aucun import : il doit rester exécutable tel quel par Node
// (vérification du moteur de calcul hors navigateur).

export type Voie = "generale" | "technologique";

export type BlocId = "cc1" | "anticipees" | "ccT" | "terminales" | "options";

export type NatureLigne = "cc" | "ecrit" | "oral" | "ccf";

export interface LigneBac {
  id: string;
  bloc: BlocId;
  libelle: string;
  detail?: string;
  coefficient: number;
  nature: NatureLigne;
  rattrapable?: boolean; // peut être repassée à l'oral au second groupe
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
];

export const MAX_OPTIONS = 5;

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
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const PROFIL_DEFAUT: ProfilBac = {
  voie: "generale",
  serieId: "stmg",
  spe1: "maths",
  spe2: "pc",
  speAbandonnee: "svt",
  dispenseEPS: false,
  options: [],
};

export function getSerie(id: string): SerieTechno {
  return SERIES_TECHNO.find((s) => s.id === id) ?? SERIES_TECHNO[0];
}

export function getSpecialite(id: string): Specialite {
  return SPECIALITES_GENERALES.find((s) => s.id === id) ?? SPECIALITES_GENERALES[0];
}

export function getOption(id: string): OptionCatalogue {
  return OPTIONS_CATALOGUE.find((o) => o.id === id) ?? OPTIONS_CATALOGUE[OPTIONS_CATALOGUE.length - 1];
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
  return profil.voie === "generale" ? "Bac général" : `Bac ${getSerie(profil.serieId).code}`;
}
