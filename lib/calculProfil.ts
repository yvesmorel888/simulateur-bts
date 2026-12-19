// Calcul du profil : personnalité (IPIP-NEO-120), intérêts professionnels (RIASEC) et rapprochement avec les formations.
// Imports relatifs : ce fichier se compile et se teste sans la configuration de Next.js.

import { QUESTIONS_IPIP, type Domaine } from "../data/ipip120";
import { ORDRE_DOMAINES, type Niveau } from "../data/personnalite";
import { QUESTIONS_INTERETS, ORDRE_RIASEC, type TypeRiasec } from "../data/interets";
import { METIERS_ONET } from "../data/onetInterets";
import { FORMATIONS_SULLY, type FormationSully } from "../data/formationsSully";

/** Réponses indexées par numéro de question. */
export type Reponses = Record<number, number>;

// ─── Personnalité ─────────────────────────────────────────────────────────────

export interface Score {
  /** Moyenne par question, de 1 à 5, cotation inversée déjà appliquée. */
  moyenne: number;
  /** Position sur l'échelle, de 0 à 100. Ce n'est pas un classement par rapport à d'autres personnes. */
  position: number;
  niveau: Niveau;
}

export interface ScoreDomaine extends Score {
  domaine: Domaine;
  /** Six facettes, dans l'ordre de l'IPIP-NEO. */
  facettes: Score[];
}

/** Seuils du projet libre bigfive-web : moyenne strictement inférieure à 2,5 = bas, strictement supérieure à 3,5 = élevé. */
export function niveauDe(moyenne: number): Niveau {
  if (moyenne > 3.5) return "eleve";
  if (moyenne < 2.5) return "bas";
  return "moyen";
}

function score(points: number[]): Score {
  const moyenne = points.reduce((s, p) => s + p, 0) / points.length;
  return { moyenne, position: Math.round(((moyenne - 1) / 4) * 100), niveau: niveauDe(moyenne) };
}

export function estReponsePersonnalite(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5;
}

export function personnaliteComplete(reponses: Reponses): boolean {
  return QUESTIONS_IPIP.every((q) => estReponsePersonnalite(reponses[q.n]));
}

/** Renvoie null tant que les 120 réponses ne sont pas toutes données. */
export function calculerPersonnalite(reponses: Reponses): ScoreDomaine[] | null {
  if (!personnaliteComplete(reponses)) return null;
  return ORDRE_DOMAINES.map((domaine) => {
    const points: number[] = [];
    const parFacette: number[][] = [[], [], [], [], [], []];
    for (const q of QUESTIONS_IPIP) {
      if (q.domaine !== domaine) continue;
      const p = q.inverse ? 6 - reponses[q.n] : reponses[q.n];
      points.push(p);
      parFacette[q.facette - 1].push(p);
    }
    return { domaine, ...score(points), facettes: parFacette.map(score) };
  });
}

// ─── Intérêts professionnels ──────────────────────────────────────────────────

export type ScoresRiasec = Record<TypeRiasec, number>;

export interface ProfilInterets {
  /** Score de chaque type, de 0 à 20 (cinq questions notées de 0 à 4). */
  scores: ScoresRiasec;
  /** Les trois types dominants, du plus fort au moins fort (à égalité : ordre R, I, A, S, E, C). */
  code: TypeRiasec[];
  /** true quand les six scores sont trop proches pour dégager une préférence (écart maximal de 3 points ou moins). */
  indifferencie: boolean;
}

export function estReponseInteret(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 4;
}

export function interetsComplets(reponses: Reponses): boolean {
  return QUESTIONS_INTERETS.every((q) => estReponseInteret(reponses[q.n]));
}

/** Renvoie null tant que les 30 réponses ne sont pas toutes données. */
export function calculerInterets(reponses: Reponses): ProfilInterets | null {
  if (!interetsComplets(reponses)) return null;
  const scores: ScoresRiasec = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const q of QUESTIONS_INTERETS) scores[q.type] += reponses[q.n];
  const code = [...ORDRE_RIASEC].sort((a, b) => scores[b] - scores[a]).slice(0, 3);
  const valeurs = ORDRE_RIASEC.map((t) => scores[t]);
  return { scores, code, indifferencie: Math.max(...valeurs) - Math.min(...valeurs) <= 3 };
}

// ─── Rapprochement avec les formations ────────────────────────────────────────

/** Corrélation de Pearson entre deux séries de même longueur ; null si l'une des deux est constante. */
export function correlation(x: number[], y: number[]): number | null {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  if (sxx === 0 || syy === 0) return null;
  return sxy / Math.sqrt(sxx * syy);
}

/** Profil d'intérêts d'une formation : moyenne des profils O*NET des métiers auxquels elle prépare. */
export function profilFormation(formation: FormationSully): ScoresRiasec {
  const profil: ScoresRiasec = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const code of formation.onet) {
    const metier = METIERS_ONET[code];
    if (!metier) throw new Error(`Métier O*NET inconnu : ${code} (${formation.id})`);
    for (const t of ORDRE_RIASEC) profil[t] += metier.profil[t] / formation.onet.length;
  }
  return profil;
}

export type Proximite = "tres-proche" | "proche" | "partielle" | "eloignee";

/** Seuils retenus pour ce projet sur la corrélation des profils (de -1 à 1). */
export function proximiteDe(r: number): Proximite {
  if (r >= 0.7) return "tres-proche";
  if (r >= 0.4) return "proche";
  if (r >= 0.1) return "partielle";
  return "eloignee";
}

export interface Correspondance {
  formation: FormationSully;
  profil: ScoresRiasec;
  /** Corrélation entre les six scores du visiteur et les six valeurs du profil de la formation. */
  r: number;
  proximite: Proximite;
}

/** Formations classées de la plus proche à la plus éloignée du profil d'intérêts. */
export function correspondances(scores: ScoresRiasec): Correspondance[] {
  const x = ORDRE_RIASEC.map((t) => scores[t]);
  return FORMATIONS_SULLY.map((formation) => {
    const profil = profilFormation(formation);
    const r = correlation(x, ORDRE_RIASEC.map((t) => profil[t])) ?? 0;
    return { formation, profil, r, proximite: proximiteDe(r) };
  }).sort((a, b) => b.r - a.r);
}
