// Textes de restitution des cinq grands traits de personnalité (« Big Five ») et de leurs 30 facettes.
// Les noms de domaines et de facettes suivent la structure de l'IPIP-NEO ; les descriptions sont rédigées pour ce projet.

import type { Domaine } from "./ipip120";

export type Niveau = "bas" | "moyen" | "eleve";

/** Ordre d'affichage des résultats (ordre « OCEAN »). */
export const ORDRE_DOMAINES: Domaine[] = ["O", "C", "E", "A", "N"];

export interface Facette {
  nom: string;
  /** Nom d'origine de la facette dans l'IPIP-NEO. */
  nomIpip: string;
  bas: string;
  eleve: string;
}

export interface DescriptionDomaine {
  nom: string;
  nomIpip: string;
  definition: string;
  couleur: string;
  textes: Record<Niveau, string>;
  /** Six facettes, dans l'ordre de l'IPIP-NEO (facette 1 à 6). */
  facettes: Facette[];
}

export const DOMAINES: Record<Domaine, DescriptionDomaine> = {
  O: {
    nom: "Ouverture",
    nomIpip: "Openness to Experience",
    definition: "Ta curiosité pour les idées, l'art et la nouveauté.",
    couleur: "#7c3aed",
    textes: {
      bas: "Tu préfères le concret, le familier et ce qui a fait ses preuves. Tu vas droit à l'essentiel et tu te méfies des idées trop abstraites.",
      moyen: "Tu apprécies la nouveauté sans la rechercher à tout prix. Tu passes d'une approche pratique à une réflexion plus large selon la situation.",
      eleve: "Tu as une grande curiosité et tu es à l'aise avec les idées nouvelles. Tu aimes explorer, imaginer et remettre les évidences en question.",
    },
    facettes: [
      { nom: "Imagination", nomIpip: "Imagination", bas: "Tu t'en tiens aux faits plutôt qu'aux rêveries.", eleve: "Tu as une vie intérieure riche et tu aimes laisser vagabonder tes pensées." },
      { nom: "Sensibilité artistique", nomIpip: "Artistic Interests", bas: "L'art et l'esthétique comptent peu pour toi.", eleve: "Tu es sensible à la beauté, dans l'art comme dans le quotidien." },
      { nom: "Attention aux émotions", nomIpip: "Emotionality", bas: "Tu prêtes peu d'attention à ce que tu ressens.", eleve: "Tu perçois finement tes émotions et celles des autres." },
      { nom: "Goût de la nouveauté", nomIpip: "Adventurousness", bas: "Tu préfères tes habitudes et ce que tu connais.", eleve: "Tu aimes le changement, la variété et les expériences nouvelles." },
      { nom: "Curiosité intellectuelle", nomIpip: "Intellect", bas: "Tu préfères le concret aux débats d'idées.", eleve: "Tu aimes les idées abstraites, les lectures exigeantes et les discussions de fond." },
      { nom: "Remise en question des conventions", nomIpip: "Liberalism", bas: "Tu tiens aux repères et aux règles établies.", eleve: "Tu remets volontiers en question les règles et les valeurs établies." },
    ],
  },
  C: {
    nom: "Conscience",
    nomIpip: "Conscientiousness",
    definition: "Ta façon de t'organiser, de tenir tes engagements et de poursuivre tes objectifs.",
    couleur: "#1e3799",
    textes: {
      bas: "Tu fonctionnes à l'instinct et tu t'adaptes au fil de l'eau. Tu supportes mal les cadres rigides, au risque de remettre à plus tard ou de laisser des choses en plan.",
      moyen: "Tu sais t'organiser quand l'enjeu le demande, sans chercher la perfection partout. Tu trouves un équilibre entre rigueur et souplesse.",
      eleve: "On peut compter sur toi\u00a0: tu t'organises, tu tiens tes engagements et tu vas au bout de ce que tu commences. Tu te fixes des objectifs exigeants.",
    },
    facettes: [
      { nom: "Confiance en ses capacités", nomIpip: "Self-Efficacy", bas: "Tu doutes parfois de ta capacité à mener les choses à bien.", eleve: "Tu te sens capable de réussir ce que tu entreprends." },
      { nom: "Ordre", nomIpip: "Orderliness", bas: "Le désordre ne te gêne pas vraiment.", eleve: "Tu aimes que les choses soient rangées et planifiées." },
      { nom: "Sens du devoir", nomIpip: "Dutifulness", bas: "Tu prends des libertés avec les règles et les engagements.", eleve: "Tu respectes les règles et tu tiens parole." },
      { nom: "Goût de l'effort", nomIpip: "Achievement-Striving", bas: "Tu te contentes du nécessaire.", eleve: "Tu travailles dur et tu vises haut." },
      { nom: "Autodiscipline", nomIpip: "Self-Discipline", bas: "Te mettre au travail et tenir dans la durée te coûte.", eleve: "Tu te mets au travail sans traîner et tu vas au bout." },
      { nom: "Prudence", nomIpip: "Cautiousness", bas: "Tu décides vite, quitte à agir avant de réfléchir.", eleve: "Tu prends le temps de réfléchir avant d'agir." },
    ],
  },
  E: {
    nom: "Extraversion",
    nomIpip: "Extraversion",
    definition: "Ton énergie au contact des autres et ton goût pour l'action.",
    couleur: "#c2410c",
    textes: {
      bas: "Tu te ressources dans le calme et tu préfères les petits groupes aux grandes assemblées. Tu réfléchis avant de parler et tu n'as pas besoin d'être au centre de l'attention.",
      moyen: "Tu apprécies la compagnie des autres comme les moments de calme. Tu t'adaptes au contexte, tantôt en avant, tantôt en retrait.",
      eleve: "Tu vas facilement vers les autres, tu aimes l'animation et tu prends volontiers la parole. Le contact et l'action te donnent de l'énergie.",
    },
    facettes: [
      { nom: "Chaleur relationnelle", nomIpip: "Friendliness", bas: "Tu gardes une certaine distance avec les gens.", eleve: "Tu te lies facilement et tu es à l'aise avec les gens." },
      { nom: "Sociabilité", nomIpip: "Gregariousness", bas: "Tu préfères la tranquillité aux foules et aux grandes fêtes.", eleve: "Tu aimes les groupes, les fêtes et l'animation." },
      { nom: "Affirmation de soi", nomIpip: "Assertiveness", bas: "Tu laisses volontiers les autres prendre les devants.", eleve: "Tu prends les choses en main et tu entraînes les autres." },
      { nom: "Niveau d'activité", nomIpip: "Activity Level", bas: "Tu aimes prendre ton temps.", eleve: "Tu es toujours en mouvement, avec un emploi du temps bien rempli." },
      { nom: "Recherche de sensations", nomIpip: "Excitement-Seeking", bas: "Tu n'as pas besoin de sensations fortes.", eleve: "Tu recherches l'aventure et les sensations fortes." },
      { nom: "Gaieté", nomIpip: "Cheerfulness", bas: "Tu exprimes peu ton enthousiasme.", eleve: "Tu respires la bonne humeur et tu vois le bon côté des choses." },
    ],
  },
  A: {
    nom: "Agréabilité",
    nomIpip: "Agreeableness",
    definition: "Ta façon de te comporter avec les autres\u00a0: confiance, coopération, attention.",
    couleur: "#15803d",
    textes: {
      bas: "Tu défends tes intérêts et tu dis les choses sans détour. Tu gardes un regard critique sur les intentions des autres et tu ne crains pas la confrontation.",
      moyen: "Tu sais coopérer et faire confiance, tout en défendant ta position quand il le faut.",
      eleve: "Tu fais confiance, tu cherches l'entente et tu prêtes attention aux besoins des autres. On vient facilement vers toi.",
    },
    facettes: [
      { nom: "Confiance", nomIpip: "Trust", bas: "Tu restes sur tes gardes face aux intentions des autres.", eleve: "Tu fais spontanément confiance aux gens." },
      { nom: "Droiture", nomIpip: "Morality", bas: "Tu considères qu'il faut parfois ruser pour avancer.", eleve: "Tu joues franc jeu, sans chercher à profiter des autres." },
      { nom: "Altruisme", nomIpip: "Altruism", bas: "Tu donnes la priorité à tes propres affaires.", eleve: "Tu aimes aider et tu te soucies des autres." },
      { nom: "Coopération", nomIpip: "Cooperation", bas: "Tu ne recules pas devant le conflit.", eleve: "Tu évites les conflits et tu cherches l'apaisement." },
      { nom: "Modestie", nomIpip: "Modesty", bas: "Tu as une haute opinion de toi et tu l'assumes.", eleve: "Tu restes modeste et tu ne te mets pas en avant." },
      { nom: "Compassion", nomIpip: "Sympathy", bas: "Tu gardes tes distances face aux difficultés des autres.", eleve: "La détresse des autres te touche." },
    ],
  },
  N: {
    nom: "Sensibilité émotionnelle",
    nomIpip: "Neuroticism",
    definition: "L'intensité avec laquelle tu ressens le stress, l'inquiétude et les contrariétés.",
    couleur: "#0e7490",
    textes: {
      bas: "Tu gardes ton calme, même sous la pression. Les contrariétés glissent sur toi et tu retrouves vite ton équilibre.",
      moyen: "Tu ressens le stress et les contrariétés comme la plupart des gens, sans te laisser déborder durablement.",
      eleve: "Tu ressens les choses intensément\u00a0: le stress, l'inquiétude ou le doute prennent facilement de la place. Cette sensibilité t'aide aussi à anticiper les difficultés.",
    },
    facettes: [
      { nom: "Inquiétude", nomIpip: "Anxiety", bas: "Tu t'inquiètes peu.", eleve: "Tu te fais facilement du souci." },
      { nom: "Irritabilité", nomIpip: "Anger", bas: "Il en faut beaucoup pour t'énerver.", eleve: "Tu t'agaces ou tu t'emportes facilement." },
      { nom: "Humeur sombre", nomIpip: "Depression", bas: "Tu te sens bien avec toi-même.", eleve: "Tu traverses souvent des moments de cafard ou de doute sur toi." },
      { nom: "Gêne en société", nomIpip: "Self-Consciousness", bas: "Les situations sociales délicates ne t'impressionnent pas.", eleve: "Le regard des autres te met facilement mal à l'aise." },
      { nom: "Difficulté à résister aux envies", nomIpip: "Immoderation", bas: "Tu résistes facilement aux tentations.", eleve: "Tu as du mal à résister à tes envies." },
      { nom: "Vulnérabilité au stress", nomIpip: "Vulnerability", bas: "Tu restes calme sous la pression.", eleve: "Sous la pression, tu perds facilement tes moyens." },
    ],
  },
};

export const LIBELLES_NIVEAU: Record<Niveau, string> = {
  bas: "Bas",
  moyen: "Moyen",
  eleve: "Élevé",
};

/** Échelle de réponse : de « Very Inaccurate » (1) à « Very Accurate » (5) dans l'IPIP. */
export const CHOIX_PERSONNALITE = [
  { valeur: 1, libelle: "Pas du tout moi" },
  { valeur: 2, libelle: "Plutôt pas moi" },
  { valeur: 3, libelle: "Entre les deux" },
  { valeur: 4, libelle: "Plutôt moi" },
  { valeur: 5, libelle: "Tout à fait moi" },
] as const;
