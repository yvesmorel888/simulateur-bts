// Formations post-bac de Sully (Marseille) et métiers O*NET retenus pour établir leur profil d'intérêts.
// Le rattachement d'une formation à des métiers O*NET est un choix fait pour ce projet, à partir des débouchés
// annoncés pour chaque formation : c'est la seule partie « maison » du rapprochement, et elle est affichée au visiteur.

export type NiveauEtudes = "bac" | "bac+2" | "bac+3";
export type Modalite = "initial" | "alternance";
export type Famille = "bts" | "titre" | "bachelor" | "mastere";

export interface FormationSully {
  id: string;
  nom: string;
  famille: Famille;
  /** Niveau requis pour entrer dans la formation. */
  acces: NiveauEtudes;
  modalites: Modalite[];
  duree: string;
  /** Débouchés annoncés, en clair. */
  metiers: string;
  /** Codes des métiers O*NET-SOC dont on moyenne les profils d'intérêts. */
  onet: string[];
  lien: string;
}

export const LIBELLES_FAMILLE: Record<Famille, string> = {
  bts: "BTS",
  titre: "Titre professionnel",
  bachelor: "Bachelor",
  mastere: "Mastère",
};

export const LIBELLES_ACCES: Record<NiveauEtudes, string> = {
  bac: "après le bac",
  "bac+2": "après un bac+2",
  "bac+3": "après un bac+3",
};

const SITE = "https://www.ltpsully.com/formations/";

export const FORMATIONS_SULLY: FormationSully[] = [
  // ── BTS (bac+2, 2 ans) ──────────────────────────────────────────────────────
  {
    id: "bts-ndrc", nom: "BTS Négociation et digitalisation de la relation client (NDRC)", famille: "bts", acces: "bac",
    modalites: ["initial", "alternance"], duree: "2 ans",
    metiers: "commercial terrain, négociateur, chargé de clientèle",
    onet: ["41-4012.00", "41-3091.00", "43-4051.00"], lien: SITE + "bts-alternance-ndrc/",
  },
  {
    id: "bts-mco", nom: "BTS Management commercial opérationnel (MCO)", famille: "bts", acces: "bac",
    modalites: ["initial", "alternance"], duree: "2 ans",
    metiers: "manager de rayon, responsable de point de vente, chef d'équipe commerciale",
    onet: ["41-1011.00", "41-2031.00", "11-2022.00"], lien: SITE + "bts-alternance-mco/",
  },
  {
    id: "bts-pi", nom: "BTS Professions immobilières", famille: "bts", acces: "bac",
    modalites: ["initial"], duree: "2 ans",
    metiers: "négociateur immobilier, gestionnaire locatif, assistant de syndic",
    onet: ["41-9022.00", "11-9141.00", "41-9021.00"], lien: SITE + "bts-profession-immobilieres/",
  },
  {
    id: "bts-assurance", nom: "BTS Assurance", famille: "bts", acces: "bac",
    modalites: ["initial", "alternance"], duree: "2 ans",
    metiers: "conseiller en assurance, gestionnaire de sinistres, souscripteur",
    onet: ["41-3021.00", "13-1031.00", "13-2053.00", "43-9041.00"], lien: SITE + "bts-assurance/",
  },
  {
    id: "bts-gpme", nom: "BTS Gestion de la PME", famille: "bts", acces: "bac",
    modalites: ["alternance"], duree: "2 ans",
    metiers: "assistant de gestion, assistant de direction en PME, responsable administratif",
    onet: ["43-6011.00", "43-1011.00", "11-3012.00"], lien: SITE + "bts-alternance-gpme/",
  },
  {
    id: "bts-cg", nom: "BTS Comptabilité et gestion", famille: "bts", acces: "bac",
    modalites: ["initial"], duree: "2 ans",
    metiers: "comptable, assistant comptable, gestionnaire de paie",
    onet: ["43-3031.00", "13-2011.00", "43-3051.00"], lien: SITE + "bts-comptabilite-gestion/",
  },
  {
    id: "bts-gtla", nom: "BTS Gestion des transports et logistique associée (GTLA)", famille: "bts", acces: "bac",
    modalites: ["initial"], duree: "2 ans",
    metiers: "affréteur, responsable d'exploitation transport, coordinateur logistique",
    onet: ["13-1081.00", "13-1081.02", "11-3071.00", "43-5011.00"], lien: SITE + "bts-gtla/",
  },

  // ── Titres professionnels (bac+2, 1 an) ─────────────────────────────────────
  {
    id: "tp-assistant-direction", nom: "Titre professionnel Assistant(e) de direction", famille: "titre", acces: "bac",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "assistant de direction, assistant manager, coordinateur administratif",
    onet: ["43-6011.00", "43-6014.00"], lien: SITE + "assistante-de-direction/",
  },
  {
    id: "tp-comptable", nom: "Titre professionnel Comptable", famille: "titre", acces: "bac",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "comptable, aide-comptable, gestionnaire comptable",
    onet: ["43-3031.00", "43-3021.00"], lien: SITE + "formation-comptable/",
  },
  {
    id: "tp-paie", nom: "Titre professionnel Gestionnaire de paie", famille: "titre", acces: "bac",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "gestionnaire de paie, technicien de paie, assistant RH",
    onet: ["43-3051.00", "13-1141.00"], lien: SITE + "gestionnaire-de-paie/",
  },

  // ── Bachelors (bac+3, 1 an) ─────────────────────────────────────────────────
  {
    id: "bachelor-rdc", nom: "Bachelor Responsable du développement commercial", famille: "bachelor", acces: "bac+2",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "responsable commercial, chargé d'affaires, business developer",
    onet: ["11-2022.00", "41-4012.00", "41-3091.00"], lien: SITE + "bachelor-responsable-developpement-commercial/",
  },
  {
    id: "bachelor-banque-assurance", nom: "Bachelor Conseiller clientèle en banque et assurance", famille: "bachelor", acces: "bac+2",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "conseiller bancaire, conseiller en assurance, chargé de clientèle",
    onet: ["13-2052.00", "13-2072.00", "41-3021.00", "41-3031.00"], lien: SITE + "bachelor-banque-assurance/",
  },
  {
    id: "bachelor-immobilier", nom: "Bachelor Responsable d'affaires en immobilier", famille: "bachelor", acces: "bac+2",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "responsable d'agence, gestionnaire de patrimoine immobilier, responsable de syndic",
    onet: ["11-9141.00", "41-9021.00", "13-2023.00"], lien: SITE + "bachelor-responsable-affaires-immobilieres-marseille/",
  },
  {
    id: "bachelor-rh", nom: "Bachelor Chargé(e) de missions en ressources humaines", famille: "bachelor", acces: "bac+2",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "chargé de recrutement, chargé de formation, chargé de missions RH",
    onet: ["13-1071.00", "13-1151.00", "13-1141.00"], lien: SITE + "bachelor-cdrh/",
  },
  {
    id: "bachelor-community-manager", nom: "Bachelor Community manager", famille: "bachelor", acces: "bac+2",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "community manager, social media manager, chargé de communication digitale",
    onet: ["27-3031.00", "13-1161.00", "13-1161.01", "11-2011.00"], lien: SITE + "bachelor-marketing-digital/",
  },
  {
    id: "bachelor-controle-gestion", nom: "Bachelor Contrôleur de gestion", famille: "bachelor", acces: "bac+2",
    modalites: ["initial", "alternance"], duree: "1 an",
    metiers: "contrôleur de gestion, analyste budgétaire, analyste financier",
    onet: ["13-2031.00", "13-2051.00", "13-2011.00"], lien: SITE + "bachelor-ccf/",
  },

  // ── Mastères (bac+5, 2 ans) ─────────────────────────────────────────────────
  {
    id: "mastere-commercial-marketing", nom: "Mastère Manager commercial et marketing", famille: "mastere", acces: "bac+3",
    modalites: ["alternance"], duree: "2 ans",
    metiers: "directeur commercial, responsable marketing, chef de produit",
    onet: ["11-2021.00", "11-2022.00", "13-1161.00"], lien: SITE + "master-manager-commercial-et-marketing/",
  },
  {
    id: "mastere-rh", nom: "Mastère Manager en ressources humaines", famille: "mastere", acces: "bac+3",
    modalites: ["alternance"], duree: "2 ans",
    metiers: "responsable RH, responsable de la formation, responsable rémunération",
    onet: ["11-3121.00", "11-3131.00", "11-3111.00"], lien: SITE + "mastere-manager-en-ressources-humaines-marseille/",
  },
];
