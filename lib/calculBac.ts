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
export const MAX_EPREUVES_RATTRAPAGE = 2;

export interface TotalBloc {
  coef: number;        // coefficients du bloc
  coefSaisi: number;   // coefficients des lignes renseignées
  points: number;      // points acquis (note × coefficient)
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

  nbLignes: number;
  nbSaisies: number;

  coefTotal: number;
  coefSaisi: number;
  coefRestant: number;

  points: number;       // points acquis
  pointsMax: number;    // coefTotal × 20
  pointsBac: number;    // coefTotal × 10

  moyenne: number | null;          // moyenne sur les lignes saisies (finale si complet)
  moyenneMin: number;              // moyenne finale si 0 partout ailleurs
  moyenneMax: number;              // moyenne finale si 20 partout ailleurs

  blocs: Record<BlocId, TotalBloc>;
  controleContinu: TotalBloc;      // cc1 + ccT + options
  epreuves: TotalBloc;             // anticipées + terminales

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

function totalVide(): TotalBloc {
  return { coef: 0, coefSaisi: 0, points: 0, moyenne: null };
}

function ajouter(t: TotalBloc, ligne: LigneBac, note: number | null | undefined) {
  t.coef += ligne.coefficient;
  if (estSaisie(note)) {
    t.coefSaisi += ligne.coefficient;
    t.points += note * ligne.coefficient;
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
  };
  const cc = totalVide();
  const ep = totalVide();
  const global = totalVide();
  let nbSaisies = 0;

  for (const ligne of lignes) {
    const note = notes[ligne.id];
    ajouter(blocs[ligne.bloc], ligne, note);
    ajouter(ligne.bloc === "anticipees" || ligne.bloc === "terminales" ? ep : cc, ligne, note);
    ajouter(global, ligne, note);
    if (estSaisie(note)) nbSaisies++;
  }

  const coefTotal = global.coef;
  const coefSaisi = global.coefSaisi;
  const coefRestant = coefTotal - coefSaisi;
  const points = global.points;
  const complet = lignes.length > 0 && nbSaisies === lignes.length;
  const moyenne = coefSaisi > 0 ? points / coefSaisi : null;

  // Statut
  let statut: StatutBac = "vide";
  let mention: MentionBac | null = null;
  if (nbSaisies > 0 && !complet) statut = "en-cours";
  if (complet && moyenne !== null) {
    if (moyenne >= 10 - EPS) { statut = "admis"; mention = mentionPour(moyenne); }
    else if (moyenne >= SEUIL_SECOND_GROUPE - EPS) statut = "second-groupe";
    else statut = "ajourne";
  }

  // Objectifs : moyenne à obtenir sur les lignes restantes pour chaque palier
  const objectifs: Objectif[] = PALIERS.map((palier) => {
    const cible = palier.seuil * coefTotal;
    const manque = Math.max(0, cible - points);
    if (complet) {
      return {
        palier, moyenneRequise: null, pointsManquants: manque,
        etat: points >= cible - EPS ? "atteint" : "manque",
      };
    }
    if (points >= cible - EPS) {
      return { palier, moyenneRequise: null, pointsManquants: 0, etat: "acquis" };
    }
    const requise = coefRestant > 0 ? manque / coefRestant : Infinity;
    if (requise > 20 + EPS) {
      return { palier, moyenneRequise: null, pointsManquants: manque, etat: "hors-portee" };
    }
    return { palier, moyenneRequise: requise, pointsManquants: manque, etat: "atteignable" };
  });

  // Leviers : lignes restantes classées par poids dans la note finale
  const leviers: Levier[] = lignes
    .filter((l) => !estSaisie(notes[l.id]))
    .map((ligne) => ({ ligne, gainParPoint: coefTotal > 0 ? ligne.coefficient / coefTotal : 0 }))
    .sort((a, b) => b.gainParPoint - a.gainParPoint);

  return {
    statut, mention, complet,
    nbLignes: lignes.length, nbSaisies,
    coefTotal, coefSaisi, coefRestant,
    points, pointsMax: coefTotal * 20, pointsBac: coefTotal * 10,
    moyenne,
    moyenneMin: coefTotal > 0 ? points / coefTotal : 0,
    moyenneMax: coefTotal > 0 ? (points + coefRestant * 20) / coefTotal : 0,
    blocs: {
      cc1: cloturer(blocs.cc1), anticipees: cloturer(blocs.anticipees),
      ccT: cloturer(blocs.ccT), terminales: cloturer(blocs.terminales),
      options: cloturer(blocs.options),
    },
    controleContinu: cloturer(cc),
    epreuves: cloturer(ep),
    objectifs, leviers,
    pointsManquantsBac: complet && statut !== "admis" ? Math.max(0, 10 * coefTotal - points) : null,
    pointsManquantsRattrapage: complet && statut === "ajourne"
      ? Math.max(0, SEUIL_SECOND_GROUPE * coefTotal - points) : null,
  };
}

// ─── Second groupe d'épreuves (rattrapage) ────────────────────────────────────
//
// Règle : moyenne ≥ 8 et < 10 au premier groupe → deux épreuves orales de contrôle
// au maximum, choisies parmi les disciplines des épreuves écrites (français,
// mathématiques anticipées, philosophie, enseignements de spécialité).
// Seule la meilleure des deux notes (écrit / oral) est retenue, avec le même
// coefficient. Le candidat est admis si sa moyenne atteint 10 ; aucune mention
// n'est attribuée à l'issue du second groupe.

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
  possible: boolean;              // le bac reste accessible avec deux oraux
  nbChoisies: number;
  pointsGagnes: number;
  moyenneApres: number;
  admis: boolean;
  pointsEncoreManquants: number;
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

  const meilleurGain = pistes.slice(0, MAX_EPREUVES_RATTRAPAGE).reduce((s, p) => s + p.gainMax, 0);

  let pointsGagnes = 0;
  let nbChoisies = 0;
  for (const piste of pistes) {
    if (!(piste.ligne.id in choix)) continue;
    if (nbChoisies >= MAX_EPREUVES_RATTRAPAGE) break;
    nbChoisies++;
    const oral = choix[piste.ligne.id];
    if (estSaisie(oral)) {
      pointsGagnes += Math.max(0, oral - piste.noteActuelle) * piste.ligne.coefficient;
    }
  }

  const pointsApres = base.points + pointsGagnes;
  return {
    pointsManquants: manque,
    pistes,
    possible: meilleurGain >= manque - EPS,
    nbChoisies, pointsGagnes,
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
