import type { BlocId, LigneBac } from "@/data/bac";

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotesBac = Record<string, number | null | undefined>;

export type StatutBac = "vide" | "en-cours" | "admis" | "second-groupe" | "ajourne";

export type MentionBac = "sans-mention" | "assez-bien" | "bien" | "tres-bien" | "felicitations";

export interface Palier {
  id: "bac" | MentionBac;
  label: string;
  seuil: number;
}

export const PALIERS: Palier[] = [
  { id: "bac",           label: "Avoir le bac",              seuil: 10 },
  { id: "assez-bien",    label: "Mention assez bien",        seuil: 12 },
  { id: "bien",          label: "Mention bien",              seuil: 14 },
  { id: "tres-bien",     label: "Mention très bien",         seuil: 16 },
  { id: "felicitations", label: "Félicitations du jury",     seuil: 18 },
];

export const SEUIL_SECOND_GROUPE = 8;
export const SEUIL_MOYENNE_PRO = 10; // bac pro : moyenne des épreuves professionnelles exigée pour le rattrapage
export const MAX_EPREUVES_RATTRAPAGE = 2;

export interface TotalBloc {
  coef: number;        // coefficients du bloc (hors lignes en écart ou en bonus)
  coefSaisi: number;   // coefficients des lignes renseignées
  points: number;      // points acquis
  moyenne: number | null;
}

export interface Objectif {
  palier: Palier;
  // "acquis"      : palier atteint quelles que soient les notes restantes
  // "atteignable" : il faut `moyenneRequise` de moyenne sur les lignes restantes
  // "hors-portee" : impossible, même avec 20 partout
  // "atteint" / "manque" : toutes les notes sont saisies
  etat: "acquis" | "atteignable" | "hors-portee" | "atteint" | "manque";
  moyenneRequise: number | null;
  pointsManquants: number;
}

export interface Levier {
  ligne: LigneBac;
  gainParPoint: number; // gain sur la moyenne finale pour +1 point sur cette ligne
}

export interface ResultatBac {
  statut: StatutBac;
  mention: MentionBac | null;
  complet: boolean;
  voiePro: boolean;

  nbLignes: number;
  nbSaisies: number;

  coefTotal: number;
  coefSaisi: number;
  coefRestant: number;

  points: number;       // points acquis
  pointsMax: number;    // coefTotal × 20
  pointsBac: number;    // coefTotal × 10

  moyenne: number | null;          // moyenne sur les lignes saisies (finale si complet)
  moyenneMin: number;              // moyenne finale dans le pire des cas
  moyenneMax: number;              // moyenne finale avec 20 partout ailleurs

  blocs: Record<BlocId, TotalBloc>;
  stats: { label: string; moyenne: number | null }[]; // deux moyennes de synthèse

  // Bac pro : moyenne des épreuves professionnelles (accès à l'épreuve de contrôle)
  moyennePro: number | null;
  rattrapageRefuse: boolean; // moyenne entre 8 et 10 mais épreuves professionnelles < 10

  objectifs: Objectif[];
  leviers: Levier[];

  pointsManquantsBac: number | null;        // si complet et moyenne < 10
  pointsManquantsRattrapage: number | null; // si complet et moyenne < 8
}

// ─── Outils ───────────────────────────────────────────────────────────────────

const EPS = 1e-9;

export function estSaisie(n: number | null | undefined): n is number {
  return typeof n === "number" && !Number.isNaN(n);
}

/**
 * Points apportés par une note.
 *  - ligne ordinaire : note × coefficient
 *  - "ecart" (projet du bac pro) : seul l'écart à 10 compte, en plus ou en moins
 *  - "bonus" (épreuve facultative) : seuls les points au-dessus de 10 comptent
 * Les lignes "ecart" et "bonus" n'entrent pas dans le total des coefficients.
 */
export function pointsLigne(ligne: LigneBac, note: number): number {
  if (ligne.calcul === "ecart") return (note - 10) * ligne.coefficient;
  if (ligne.calcul === "bonus") return Math.max(0, note - 10) * ligne.coefficient;
  return note * ligne.coefficient;
}

function totalVide(): TotalBloc {
  return { coef: 0, coefSaisi: 0, points: 0, moyenne: null };
}

function ajouter(t: TotalBloc, ligne: LigneBac, note: number | null | undefined) {
  if (!ligne.calcul) t.coef += ligne.coefficient;
  if (estSaisie(note)) {
    if (!ligne.calcul) t.coefSaisi += ligne.coefficient;
    t.points += pointsLigne(ligne, note);
  }
}

function cloturer(t: TotalBloc): TotalBloc {
  return { ...t, moyenne: t.coefSaisi > 0 ? t.points / t.coefSaisi : null };
}

export function mentionPour(moyenne: number): MentionBac {
  if (moyenne >= 18 - EPS) return "felicitations";
  if (moyenne >= 16 - EPS) return "tres-bien";
  if (moyenne >= 14 - EPS) return "bien";
  if (moyenne >= 12 - EPS) return "assez-bien";
  return "sans-mention";
}

// ─── Calcul principal (premier groupe d'épreuves) ─────────────────────────────

export function calculerBac(lignes: LigneBac[], notes: NotesBac): ResultatBac {
  const blocs: Record<BlocId, TotalBloc> = {
    cc1: totalVide(), anticipees: totalVide(), ccT: totalVide(),
    terminales: totalVide(), options: totalVide(),
    proMetier: totalVide(), proGeneral: totalVide(), proBonus: totalVide(),
  };
  const cc = totalVide();
  const ep = totalVide();
  const pro = totalVide();
  const global = totalVide();
  let nbSaisies = 0;
  let ecartRestant = 0; // coefficients des lignes "ecart" non encore saisies
  const voiePro = lignes.some((l) => l.pro);

  for (const ligne of lignes) {
    const note = notes[ligne.id];
    ajouter(blocs[ligne.bloc], ligne, note);
    ajouter(ligne.bloc === "anticipees" || ligne.bloc === "terminales" ? ep : cc, ligne, note);
    if (ligne.pro) ajouter(pro, ligne, note);
    ajouter(global, ligne, note);
    if (estSaisie(note)) nbSaisies++;
    else if (ligne.calcul === "ecart") ecartRestant += ligne.coefficient;
  }

  const coefTotal = global.coef;
  const coefSaisi = global.coefSaisi;
  const coefRestant = coefTotal - coefSaisi;
  const points = global.points;
  const complet = lignes.length > 0 && nbSaisies === lignes.length;
  const moyenne = coefSaisi > 0 ? points / coefSaisi : null;
  const moyennePro = pro.coefSaisi > 0 ? pro.points / pro.coefSaisi : null;

  // Statut
  let statut: StatutBac = "vide";
  let mention: MentionBac | null = null;
  let rattrapageRefuse = false;
  if (nbSaisies > 0 && !complet) statut = "en-cours";
  if (complet && moyenne !== null) {
    if (moyenne >= 10 - EPS) { statut = "admis"; mention = mentionPour(moyenne); }
    else if (moyenne >= SEUIL_SECOND_GROUPE - EPS) {
      // Bac pro : il faut aussi 10 de moyenne aux épreuves professionnelles
      rattrapageRefuse = voiePro && (moyennePro === null || moyennePro < SEUIL_MOYENNE_PRO - EPS);
      statut = rattrapageRefuse ? "ajourne" : "second-groupe";
    }
    else statut = "ajourne";
  }

  // Objectifs : moyenne à obtenir sur les lignes restantes pour chaque palier.
  // Une note x sur toutes les lignes restantes rapporte x × coefRestant, plus
  // (x − 10) × ecartRestant pour le projet. Les épreuves facultatives non
  // saisies sont comptées pour zéro.
  const pointsPire = points - 10 * ecartRestant;
  const objectifs: Objectif[] = PALIERS.map((palier) => {
    const cible = palier.seuil * coefTotal;
    const manque = Math.max(0, cible - points);
    if (complet) {
      return {
        palier, moyenneRequise: null, pointsManquants: manque,
        etat: points >= cible - EPS ? "atteint" : "manque",
      };
    }
    if (pointsPire >= cible - EPS) {
      return { palier, moyenneRequise: null, pointsManquants: 0, etat: "acquis" };
    }
    const poids = coefRestant + ecartRestant;
    const requise = poids > 0 ? (cible - points + 10 * ecartRestant) / poids : Infinity;
    if (requise > 20 + EPS) {
      return { palier, moyenneRequise: null, pointsManquants: manque, etat: "hors-portee" };
    }
    return { palier, moyenneRequise: Math.max(0, requise), pointsManquants: manque, etat: "atteignable" };
  });

  // Leviers : lignes restantes classées par poids dans la note finale
  const leviers: Levier[] = lignes
    .filter((l) => !estSaisie(notes[l.id]) && l.calcul !== "bonus")
    .map((ligne) => ({ ligne, gainParPoint: coefTotal > 0 ? ligne.coefficient / coefTotal : 0 }))
    .sort((a, b) => b.gainParPoint - a.gainParPoint);

  const blocsClos = Object.fromEntries(
    Object.entries(blocs).map(([id, t]) => [id, cloturer(t)]),
  ) as Record<BlocId, TotalBloc>;

  return {
    statut, mention, complet, voiePro,
    nbLignes: lignes.length, nbSaisies,
    coefTotal, coefSaisi, coefRestant,
    points, pointsMax: coefTotal * 20, pointsBac: coefTotal * 10,
    moyenne,
    moyenneMin: coefTotal > 0 ? Math.max(0, pointsPire) / coefTotal : 0,
    moyenneMax: coefTotal > 0 ? Math.min(20, (points + coefRestant * 20 + ecartRestant * 10) / coefTotal) : 0,
    blocs: blocsClos,
    stats: voiePro
      ? [
          { label: "Épreuves pro.", moyenne: blocsClos.proMetier.moyenne },
          { label: "Ens. général", moyenne: blocsClos.proGeneral.moyenne },
        ]
      : [
          { label: "Contrôle continu", moyenne: cloturer(cc).moyenne },
          { label: "Épreuves", moyenne: cloturer(ep).moyenne },
        ],
    moyennePro, rattrapageRefuse,
    objectifs, leviers,
    pointsManquantsBac: complet && statut !== "admis" ? Math.max(0, 10 * coefTotal - points) : null,
    pointsManquantsRattrapage: complet && moyenne !== null && moyenne < SEUIL_SECOND_GROUPE - EPS
      ? Math.max(0, SEUIL_SECOND_GROUPE * coefTotal - points) : null,
  };
}

// ─── Second groupe d'épreuves (rattrapage) ────────────────────────────────────
//
// Bac général et technologique : moyenne ≥ 8 et < 10 → deux oraux de contrôle au
// maximum, parmi les disciplines des épreuves écrites (français, mathématiques
// anticipées, philosophie, enseignements de spécialité).
//
// Bac professionnel (arrêté du 25 novembre 2021) : même fourchette, et 10 de
// moyenne aux épreuves professionnelles. Deux interrogations orales : l'une en
// mathématiques, physique-chimie, économie ou PSE (groupe "sciences"), l'autre en
// français ou histoire-géographie-EMC (groupe "lettres").
//
// Dans les deux cas, seule la meilleure des deux notes est retenue, avec le même
// coefficient ; le candidat est admis si sa moyenne atteint 10, sans mention.

export type ChoixRattrapage = Record<string, number | null | undefined>; // ligneId → note d'oral

export interface PisteRattrapage {
  ligne: LigneBac;
  noteActuelle: number;
  gainMax: number;                 // points gagnés avec 20 à l'oral
  noteRequiseSeule: number | null; // note d'oral suffisante si c'est la seule épreuve repassée
}

export interface ResultatRattrapage {
  pointsManquants: number;        // avant rattrapage
  pistes: PisteRattrapage[];      // triées de la plus rentable à la moins rentable
  parGroupe: boolean;             // bac pro : une épreuve par groupe
  possible: boolean;              // le bac reste accessible avec deux oraux
  nbChoisies: number;
  pointsGagnes: number;
  moyenneApres: number;
  admis: boolean;
  pointsEncoreManquants: number;
}

/** Une épreuve peut-elle encore être ajoutée à la sélection ? */
export function peutChoisir(piste: PisteRattrapage, pistes: PisteRattrapage[], choix: ChoixRattrapage): boolean {
  const choisies = pistes.filter((p) => p.ligne.id in choix);
  if (choisies.length >= MAX_EPREUVES_RATTRAPAGE) return false;
  const groupe = piste.ligne.groupeControle;
  return !groupe || !choisies.some((p) => p.ligne.groupeControle === groupe);
}

export function simulerRattrapage(
  lignes: LigneBac[], notes: NotesBac, choix: ChoixRattrapage,
): ResultatRattrapage {
  const base = calculerBac(lignes, notes);
  const manque = Math.max(0, base.pointsBac - base.points);

  const pistes: PisteRattrapage[] = lignes
    .filter((l) => l.rattrapable && estSaisie(notes[l.id]))
    .map((ligne) => {
      const noteActuelle = notes[ligne.id] as number;
      const requise = noteActuelle + manque / ligne.coefficient;
      return {
        ligne, noteActuelle,
        gainMax: (20 - noteActuelle) * ligne.coefficient,
        noteRequiseSeule: requise <= 20 + EPS ? requise : null,
      };
    })
    .sort((a, b) => b.gainMax - a.gainMax);

  // Meilleur gain possible : les deux meilleures pistes, ou la meilleure de chaque groupe
  const parGroupe = pistes.some((p) => p.ligne.groupeControle);
  let meilleurGain = 0;
  if (parGroupe) {
    const vus = new Set<string>();
    for (const p of pistes) {
      const g = p.ligne.groupeControle ?? p.ligne.id;
      if (!vus.has(g)) { vus.add(g); meilleurGain += p.gainMax; }
    }
  } else {
    meilleurGain = pistes.slice(0, MAX_EPREUVES_RATTRAPAGE).reduce((s, p) => s + p.gainMax, 0);
  }

  let pointsGagnes = 0;
  const retenues: ChoixRattrapage = {};
  for (const piste of pistes) {
    if (!(piste.ligne.id in choix)) continue;
    if (!peutChoisir(piste, pistes, retenues)) continue;
    const oral = choix[piste.ligne.id];
    retenues[piste.ligne.id] = oral;
    if (estSaisie(oral)) {
      pointsGagnes += Math.max(0, oral - piste.noteActuelle) * piste.ligne.coefficient;
    }
  }

  const pointsApres = base.points + pointsGagnes;
  return {
    pointsManquants: manque,
    pistes, parGroupe,
    possible: meilleurGain >= manque - EPS,
    nbChoisies: Object.keys(retenues).length, pointsGagnes,
    moyenneApres: base.coefTotal > 0 ? pointsApres / base.coefTotal : 0,
    admis: pointsApres >= base.pointsBac - EPS,
    pointsEncoreManquants: Math.max(0, base.pointsBac - pointsApres),
  };
}

// ─── Formatage ────────────────────────────────────────────────────────────────

export function fr(n: number, decimales = 2): string {
  return n.toFixed(decimales).replace(".", ",");
}

/** Arrondi d'affichage qui ne franchit jamais un seuil vers le haut (9,996 → 9,99). */
export function frMoyenne(n: number): string {
  return fr(Math.floor(n * 100 + 1e-7) / 100);
}

/** Note à viser, arrondie au dixième supérieur. */
export function frCible(n: number): string {
  return fr(Math.ceil(n * 10 - 1e-7) / 10, 1);
}

export function frPoints(n: number): string {
  const arrondi = Math.round(n * 10) / 10;
  return (Number.isInteger(arrondi) ? arrondi.toFixed(0) : arrondi.toFixed(1))
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
