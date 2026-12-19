// Questionnaire d'intérêts professionnels : les 30 questions du Mini Interest Profiler de l'O*NET
// (Rounds et al., 2016, U.S. Department of Labor), dans l'ordre officiel (R, I, A, S, E, C répété cinq fois).
// La traduction française est faite pour ce projet : elle n'est ni officielle ni validée.
// Licence : O*NET Tools Developer License (mention obligatoire affichée dans la page).

export type TypeRiasec = "R" | "I" | "A" | "S" | "E" | "C";

export const ORDRE_RIASEC: TypeRiasec[] = ["R", "I", "A", "S", "E", "C"];

export interface QuestionInteret {
  /** Position dans le questionnaire (1 à 30). */
  n: number;
  type: TypeRiasec;
  /** Texte original anglais. */
  en: string;
  fr: string;
}

export const QUESTIONS_INTERETS: QuestionInteret[] = [
  { n: 1, type: "R", en: "Build kitchen cabinets", fr: "Fabriquer des meubles de cuisine" },
  { n: 2, type: "I", en: "Develop a new medicine", fr: "Mettre au point un nouveau médicament" },
  { n: 3, type: "A", en: "Write books or plays", fr: "Écrire des livres ou des pièces de théâtre" },
  { n: 4, type: "S", en: "Help people with personal or emotional problems", fr: "Aider des personnes qui ont des difficultés personnelles ou affectives" },
  { n: 5, type: "E", en: "Manage a department within a large company", fr: "Diriger un service dans une grande entreprise" },
  { n: 6, type: "C", en: "Install software across computers on a large network", fr: "Installer des logiciels sur les ordinateurs d'un grand réseau" },
  { n: 7, type: "R", en: "Repair household appliances", fr: "Réparer des appareils électroménagers" },
  { n: 8, type: "I", en: "Study ways to reduce water pollution", fr: "Étudier des moyens de réduire la pollution de l'eau" },
  { n: 9, type: "A", en: "Compose or arrange music", fr: "Composer ou arranger de la musique" },
  { n: 10, type: "S", en: "Give career guidance to people", fr: "Conseiller des personnes sur leur orientation professionnelle" },
  { n: 11, type: "E", en: "Start your own business", fr: "Créer sa propre entreprise" },
  { n: 12, type: "C", en: "Operate a calculator", fr: "Faire des calculs à la calculatrice" },
  { n: 13, type: "R", en: "Assemble electronic parts", fr: "Assembler des composants électroniques" },
  { n: 14, type: "I", en: "Conduct chemical experiments", fr: "Mener des expériences de chimie" },
  { n: 15, type: "A", en: "Create special effects for movies", fr: "Créer des effets spéciaux pour le cinéma" },
  { n: 16, type: "S", en: "Perform rehabilitation therapy", fr: "Pratiquer des soins de rééducation" },
  { n: 17, type: "E", en: "Negotiate business contracts", fr: "Négocier des contrats commerciaux" },
  { n: 18, type: "C", en: "Keep shipping and receiving records", fr: "Tenir les registres des expéditions et des réceptions" },
  { n: 19, type: "R", en: "Drive a truck to deliver packages to offices and homes", fr: "Conduire un camion pour livrer des colis dans des bureaux et chez des particuliers" },
  { n: 20, type: "I", en: "Examine blood samples using a microscope", fr: "Examiner des échantillons de sang au microscope" },
  { n: 21, type: "A", en: "Paint sets for plays", fr: "Peindre des décors de théâtre" },
  { n: 22, type: "S", en: "Do volunteer work at a non-profit organization", fr: "Faire du bénévolat dans une association" },
  { n: 23, type: "E", en: "Market a new line of clothing", fr: "Commercialiser une nouvelle ligne de vêtements" },
  { n: 24, type: "C", en: "Inventory supplies using a hand-held computer", fr: "Faire l'inventaire de fournitures avec un terminal portable" },
  { n: 25, type: "R", en: "Test the quality of parts before shipment", fr: "Contrôler la qualité de pièces avant leur expédition" },
  { n: 26, type: "I", en: "Develop a way to better predict the weather", fr: "Mettre au point une méthode pour mieux prévoir la météo" },
  { n: 27, type: "A", en: "Write scripts for movies or television shows", fr: "Écrire des scénarios pour le cinéma ou la télévision" },
  { n: 28, type: "S", en: "Teach a high-school class", fr: "Enseigner à une classe de lycée" },
  { n: 29, type: "E", en: "Sell merchandise at a department store", fr: "Vendre des articles dans un grand magasin" },
  { n: 30, type: "C", en: "Stamp, sort, and distribute mail for an organization", fr: "Affranchir, trier et distribuer le courrier d'un organisme" },
];

/** Échelle de réponse d'origine : Strongly Dislike (0) à Strongly Like (4). */
export const CHOIX_INTERETS = [
  { valeur: 0, libelle: "Pas du tout" },
  { valeur: 1, libelle: "Plutôt non" },
  { valeur: 2, libelle: "Je ne sais pas" },
  { valeur: 3, libelle: "Plutôt oui" },
  { valeur: 4, libelle: "Beaucoup" },
] as const;

export interface DescriptionRiasec {
  nom: string;
  verbe: string;
  description: string;
  couleur: string;
}

export const TYPES_RIASEC: Record<TypeRiasec, DescriptionRiasec> = {
  R: {
    nom: "Réaliste",
    verbe: "Faire",
    description: "Tu aimes le concret\u00a0: fabriquer, réparer, conduire, travailler avec des outils, des machines ou en extérieur.",
    couleur: "#b45309",
  },
  I: {
    nom: "Investigateur",
    verbe: "Comprendre",
    description: "Tu aimes chercher\u00a0: observer, analyser, expérimenter, résoudre des problèmes scientifiques ou techniques.",
    couleur: "#0e7490",
  },
  A: {
    nom: "Artistique",
    verbe: "Créer",
    description: "Tu aimes inventer\u00a0: écrire, dessiner, composer, imaginer, dans un cadre qui laisse de la liberté.",
    couleur: "#a21caf",
  },
  S: {
    nom: "Social",
    verbe: "Aider",
    description: "Tu aimes accompagner\u00a0: écouter, conseiller, former, soigner, rendre service aux personnes.",
    couleur: "#15803d",
  },
  E: {
    nom: "Entreprenant",
    verbe: "Convaincre",
    description: "Tu aimes entraîner\u00a0: vendre, négocier, diriger une équipe, lancer des projets et décider.",
    couleur: "#c2410c",
  },
  C: {
    nom: "Conventionnel",
    verbe: "Organiser",
    description: "Tu aimes structurer\u00a0: classer, compter, vérifier, suivre des procédures et tenir des dossiers à jour.",
    couleur: "#1e3799",
  },
};
