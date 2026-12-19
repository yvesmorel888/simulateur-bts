"use client";

import { useMemo, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { QUESTIONS_IPIP } from "@/data/ipip120";
import { CHOIX_PERSONNALITE } from "@/data/personnalite";
import { QUESTIONS_INTERETS, CHOIX_INTERETS } from "@/data/interets";
import type { NiveauEtudes } from "@/data/formationsSully";
import {
  calculerInterets, calculerPersonnalite, estReponseInteret, estReponsePersonnalite,
  interetsComplets, personnaliteComplete, type Reponses,
} from "@/lib/calculProfil";
import Questionnaire from "@/components/profil/Questionnaire";
import BilanPersonnalite from "@/components/profil/BilanPersonnalite";
import BilanFormations, { type ChoixModalite } from "@/components/profil/BilanFormations";

// ─── État, conservé uniquement dans le navigateur du visiteur ─────────────────

const CLE_STOCKAGE = "sully-test-profil-v1";

type Ecran = "accueil" | "personnalite" | "bilan" | "interets" | "formations";

interface Etat {
  majeur: boolean;
  ecran: Ecran;
  /** Réponses de personnalité, de 1 à 5, par numéro de question. */
  repP: Reponses;
  /** Réponses d'intérêts, de 0 à 4, par numéro de question. */
  repI: Reponses;
  posP: number;
  posI: number;
  niveau: NiveauEtudes | null;
  modalite: ChoixModalite;
  /** true quand les réponses viennent du bouton « Voir un exemple ». */
  exemple: boolean;
}

const ETAT_VIDE: Etat = {
  majeur: false, ecran: "accueil", repP: {}, repI: {}, posP: 0, posI: 0,
  niveau: null, modalite: "indifferent", exemple: false,
};

const ECRANS: Ecran[] = ["accueil", "personnalite", "bilan", "interets", "formations"];

function filtrer(brut: unknown, max: number, valide: (v: unknown) => boolean): Reponses {
  const propre: Reponses = {};
  if (!brut || typeof brut !== "object") return propre;
  for (const [cle, v] of Object.entries(brut)) {
    const n = Number(cle);
    if (Number.isInteger(n) && n >= 1 && n <= max && valide(v)) propre[n] = v as number;
  }
  return propre;
}

function borner(v: unknown, max: number): number {
  return typeof v === "number" && Number.isInteger(v) ? Math.min(Math.max(v, 0), max) : 0;
}

function normaliser(brut: unknown): Etat | null {
  if (!brut || typeof brut !== "object") return null;
  const s = brut as Partial<Etat>;
  return {
    majeur: s.majeur === true,
    ecran: ECRANS.includes(s.ecran as Ecran) ? (s.ecran as Ecran) : "accueil",
    repP: filtrer(s.repP, QUESTIONS_IPIP.length, estReponsePersonnalite),
    repI: filtrer(s.repI, QUESTIONS_INTERETS.length, estReponseInteret),
    posP: borner(s.posP, QUESTIONS_IPIP.length - 1),
    posI: borner(s.posI, QUESTIONS_INTERETS.length - 1),
    niveau: s.niveau === "bac" || s.niveau === "bac+2" || s.niveau === "bac+3" ? s.niveau : null,
    modalite: s.modalite === "initial" || s.modalite === "alternance" ? s.modalite : "indifferent",
    exemple: s.exemple === true,
  };
}

// L'état vit hors de React (useSyncExternalStore) : le rendu statique part de l'écran d'accueil,
// puis le navigateur bascule sur la passation enregistrée, sans écart d'hydratation.
let etat: Etat | null = null;
const abonnes = new Set<() => void>();

function lire(): Etat {
  if (!etat) {
    try {
      const brut = window.localStorage.getItem(CLE_STOCKAGE);
      etat = (brut ? normaliser(JSON.parse(brut)) : null) ?? ETAT_VIDE;
    } catch {
      etat = ETAT_VIDE;
    }
  }
  return etat;
}

function ecrire(patch: Partial<Etat>) {
  etat = { ...lire(), ...patch };
  try {
    window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  } catch { /* stockage indisponible : le test reste utilisable le temps de la visite */ }
  abonnes.forEach((prevenir) => prevenir());
}

function abonner(prevenir: () => void) {
  abonnes.add(prevenir);
  return () => { abonnes.delete(prevenir); };
}

function aller(ecran: Ecran) {
  ecrire({ ecran });
  window.scrollTo({ top: 0 });
}

/** L'écran demandé n'est affiché que si ses conditions sont remplies. */
function ecranAffiche(e: Etat): Ecran {
  if (!e.majeur) return "accueil";
  if (e.ecran === "bilan" && !personnaliteComplete(e.repP)) return "personnalite";
  if (e.ecran === "formations" && !interetsComplets(e.repI)) return "interets";
  return e.ecran;
}

// Réponses d'exemple : profil plutôt extraverti et organisé, intérêts tournés vers le commerce.
function remplirExemple() {
  const cible = { N: 2, E: 4, O: 3, A: 4, C: 4 } as const;
  const repP: Reponses = {};
  for (const q of QUESTIONS_IPIP) {
    const v = Math.min(5, Math.max(1, cible[q.domaine] + ((q.n * 7) % 3) - 1));
    repP[q.n] = q.inverse ? 6 - v : v;
  }
  const gout = { R: 0, I: 1, A: 1, S: 3, E: 4, C: 2 } as const;
  const repI: Reponses = {};
  for (const q of QUESTIONS_INTERETS) {
    repI[q.n] = Math.min(4, Math.max(0, gout[q.type] + (q.n % 5 === 0 ? -1 : 0)));
  }
  ecrire({
    majeur: true, exemple: true, repP, repI, ecran: "bilan",
    posP: QUESTIONS_IPIP.length - 1, posI: QUESTIONS_INTERETS.length - 1, niveau: "bac",
  });
  window.scrollTo({ top: 0 });
}

function recommencer() {
  if (!window.confirm("Effacer toutes tes réponses et recommencer le test ?")) return;
  ecrire({ ...ETAT_VIDE });
  window.scrollTo({ top: 0 });
}

// ─── Présentation ─────────────────────────────────────────────────────────────

const carte: CSSProperties = {
  background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
  boxShadow: "0 1px 6px rgba(0,0,0,.06)", padding: "20px",
};

const boutonPrincipal: CSSProperties = {
  fontSize: "15px", fontWeight: 800, color: "#fff", cursor: "pointer", border: "none",
  background: "linear-gradient(135deg, #0c1f4d 0%, #1e3799 60%, #0c2461 100%)",
  borderRadius: "12px", padding: "14px 20px", boxShadow: "0 4px 14px rgba(30,55,153,.3)",
};

const boutonDiscret: CSSProperties = {
  fontSize: "13px", color: "#1e3799", background: "none", border: "none",
  cursor: "pointer", padding: 0, textDecoration: "underline", textUnderlineOffset: "2px",
};

const lienSource: CSSProperties = { color: "#1e3799", fontWeight: 600 };

const QUESTIONS_P = QUESTIONS_IPIP.map((q) => ({ n: q.n, texte: q.fr }));
const QUESTIONS_I = QUESTIONS_INTERETS.map((q) => ({ n: q.n, texte: q.fr }));

function Parcours({ ecran, bilanPret, formationsPretes }: { ecran: Ecran; bilanPret: boolean; formationsPretes: boolean }) {
  const etapes: { n: number; libelle: string; actif: boolean; fait: boolean; cible: Ecran }[] = [
    { n: 1, libelle: "Personnalité", actif: ecran === "personnalite" || ecran === "bilan", fait: bilanPret, cible: bilanPret ? "bilan" : "personnalite" },
    { n: 2, libelle: "Intérêts", actif: ecran === "interets", fait: formationsPretes, cible: "interets" },
    { n: 3, libelle: "Formations", actif: ecran === "formations", fait: false, cible: "formations" },
  ];
  return (
    <nav aria-label="Étapes du test" className="profil-ecran-seul" style={{ display: "flex", gap: "6px", marginBottom: "16px", flexWrap: "wrap" }}>
      {etapes.map((e) => {
        const accessible = e.n !== 3 || formationsPretes;
        return (
          <button
            key={e.n} type="button" disabled={!accessible} onClick={() => aller(e.cible)}
            aria-current={e.actif ? "step" : undefined}
            style={{
              display: "flex", alignItems: "center", gap: "7px", padding: "7px 12px 7px 8px", borderRadius: "20px",
              fontSize: "13px", fontWeight: 700, cursor: accessible ? "pointer" : "default",
              border: e.actif ? "1px solid #1e3799" : "1px solid #dbe3ee",
              background: e.actif ? "#eff6ff" : "#fff", color: e.actif ? "#1e3799" : "#64748b",
              opacity: accessible ? 1 : 0.5,
            }}
          >
            <span style={{
              width: "20px", height: "20px", borderRadius: "50%", fontSize: "11px", fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: e.fait ? "#16a34a" : e.actif ? "#1e3799" : "#e2e8f0", color: e.fait || e.actif ? "#fff" : "#64748b",
            }}>
              {e.fait ? "✓" : e.n}
            </span>
            {e.libelle}
          </button>
        );
      })}
    </nav>
  );
}

function Accueil({ majeur, dejaCommence }: { majeur: boolean; dejaCommence: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={carte}>
        <h2 style={{ margin: "0 0 10px", fontSize: "20px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em" }}>
          Deux questionnaires reconnus, un résultat pour toi
        </h2>
        <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
          {[
            ["1", "Ta personnalité", "120 questions, 10 à 15 minutes. Tu repars avec ton profil sur les cinq grands traits de personnalité et leurs 30 facettes."],
            ["2", "Tes intérêts professionnels", "30 questions, 4 minutes. Tu découvres tes types d'intérêts dominants."],
            ["3", "Les formations de Sully", "Nous te montrons celles qui se rapprochent de tes intérêts, et nous te disons aussi quand aucune ne correspond."],
          ].map(([n, titre, texte]) => (
            <li key={n} style={{ display: "flex", gap: "12px" }}>
              <span style={{
                width: "26px", height: "26px", borderRadius: "50%", background: "#eff6ff", color: "#1e3799", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 800,
              }}>{n}</span>
              <span style={{ fontSize: "14px", color: "#475569", lineHeight: 1.55 }}>
                <strong style={{ color: "#0f172a" }}>{titre}.</strong>{" "}{texte}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div style={carte}>
        <label style={{ display: "flex", gap: "10px", alignItems: "flex-start", cursor: "pointer", fontSize: "14px", color: "#1e293b", lineHeight: 1.5 }}>
          <input
            type="checkbox" checked={majeur} onChange={(e) => ecrire({ majeur: e.target.checked })}
            style={{ width: "18px", height: "18px", marginTop: "2px", accentColor: "#1e3799", flexShrink: 0 }}
          />
          <span><strong>J&apos;ai 18 ans ou plus.</strong>{" "}Ce test est réservé aux personnes majeures.</span>
        </label>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginTop: "16px" }}>
          <button
            type="button" disabled={!majeur} onClick={() => aller("personnalite")}
            style={{ ...boutonPrincipal, opacity: majeur ? 1 : 0.45, cursor: majeur ? "pointer" : "not-allowed" }}
          >
            {dejaCommence ? "Reprendre le test →" : "Commencer le test →"}
          </button>
          <button
            type="button" disabled={!majeur} onClick={() => aller("interets")}
            style={{
              fontSize: "13px", fontWeight: 700, color: "#334155", background: "#fff", border: "1px solid #dbe3ee",
              borderRadius: "12px", padding: "13px 16px", opacity: majeur ? 1 : 0.45, cursor: majeur ? "pointer" : "not-allowed",
            }}
          >
            Seulement mes intérêts et les formations (4 min)
          </button>
        </div>

        <ul style={{ margin: "16px 0 0", paddingLeft: "18px", fontSize: "13px", color: "#64748b", lineHeight: 1.7 }}>
          <li>Gratuit, sans inscription et sans adresse e-mail.</li>
          <li>Tes réponses restent sur cet appareil&nbsp;: rien n&apos;est envoyé à Sully.</li>
          <li>Tu peux t&apos;interrompre et reprendre plus tard, au même endroit.</li>
        </ul>

        {!dejaCommence && (
          <div style={{ marginTop: "12px" }}>
            <button type="button" onClick={remplirExemple} style={boutonDiscret}>Voir un exemple de résultat</button>
          </div>
        )}
      </div>
    </div>
  );
}

function APropos() {
  return (
    <details style={{ ...carte, marginTop: "20px" }} className="profil-details">
      <summary style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b", cursor: "pointer" }}>
        D&apos;où viennent ces questionnaires
      </summary>
      <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.65, marginTop: "10px" }}>
        <p style={{ margin: "0 0 10px" }}>
          <strong style={{ color: "#1e293b" }}>Personnalité.</strong>{" "}
          Les 120 questions sont celles de l&apos;IPIP-NEO-120 (Johnson, 2014), issues de l&apos;
          <a href="https://ipip.ori.org/" target="_blank" rel="noopener noreferrer" style={lienSource}>International Personality Item Pool</a>,
          une banque de questions du domaine public utilisée en recherche. La version française part de la traduction de Mathew Gravel,
          adaptée au français d&apos;Europe par Benjamin Thiry et Maëva Piolti (Université de Mons, 2023)&nbsp;; une partie des formulations
          a été revue par Sully. Cette version française n&apos;a pas fait l&apos;objet d&apos;une étude de validation.
        </p>
        <p style={{ margin: "0 0 10px" }}>
          <strong style={{ color: "#1e293b" }}>Intérêts professionnels.</strong>{" "}
          Les 30 questions sont celles du Mini Interest Profiler de l&apos;O*NET, traduites en français par Sully.
          Cette traduction n&apos;est ni officielle ni validée.
        </p>
        <p lang="en" style={{ margin: "0 0 10px", padding: "10px 12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e8eef5" }}>
          This page includes information from the{" "}
          <a href="https://www.onetcenter.org/tools.html" target="_blank" rel="noopener noreferrer" style={lienSource}>O*NET Career Exploration Tools</a>{" "}
          by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the{" "}
          <a href="https://www.onetcenter.org/license_toolsdev.html" target="_blank" rel="noopener noreferrer" style={lienSource}>O*NET Tools Developer License</a>.
          O*NET® is a trademark of USDOL/ETA. Sully has modified all or some of this information. USDOL/ETA has not approved,
          endorsed, or tested these modifications.
        </p>
        <p lang="en" style={{ margin: "0 0 10px", padding: "10px 12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e8eef5" }}>
          This page includes information from the{" "}
          <a href="https://www.onetcenter.org/database.html" target="_blank" rel="noopener noreferrer" style={lienSource}>O*NET 30.0 Database</a>{" "}
          by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" style={lienSource}>CC BY 4.0</a>{" "}
          license. O*NET® is a trademark of USDOL/ETA. Sully has modified all or some of this information. USDOL/ETA has not approved,
          endorsed, or tested these modifications.
        </p>
        <p style={{ margin: 0 }}>
          Modifications apportées par Sully&nbsp;: traduction des 30 questions et de l&apos;échelle de réponse en français&nbsp;;
          calcul, pour chaque formation, de la moyenne des profils d&apos;intérêts des métiers auxquels elle prépare.
        </p>
      </div>
    </details>
  );
}

// ─── Composant racine ─────────────────────────────────────────────────────────

export default function TestProfil() {
  const e = useSyncExternalStore(abonner, lire, () => ETAT_VIDE);
  const ecran = ecranAffiche(e);

  const personnalite = useMemo(() => calculerPersonnalite(e.repP), [e.repP]);
  const interets = useMemo(() => calculerInterets(e.repI), [e.repI]);
  const dejaCommence = Object.keys(e.repP).length > 0 || Object.keys(e.repI).length > 0;
  // Pendant un questionnaire, l'en-tête est réduit pour que les cinq réponses tiennent à l'écran d'un téléphone.
  const enQuestionnaire = ecran === "personnalite" || ecran === "interets";

  function repondrePersonnalite(n: number, valeur: number) {
    const actuel = lire();
    ecrire({ repP: { ...actuel.repP, [n]: valeur }, posP: Math.min(actuel.posP + 1, QUESTIONS_IPIP.length - 1) });
  }

  function repondreInteret(n: number, valeur: number) {
    const actuel = lire();
    ecrire({ repI: { ...actuel.repI, [n]: valeur }, posI: Math.min(actuel.posI + 1, QUESTIONS_INTERETS.length - 1) });
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        @keyframes profil-apparition { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .profil-apparition { animation: profil-apparition .22s ease-out; }
        @media (hover: hover) { .profil-choix:hover { border-color: #1e3799 !important; } }
        .profil-choix:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .profil-apparition { animation: none; } }
        @media print {
          .profil-ecran-seul { display: none !important; }
          .profil-details > summary { display: none; }
          .profil-bloc { break-inside: avoid; }
        }
      `}</style>

      {/* ── En-tête ────────────────────────────────────────────────────────── */}
      <header style={{ background: "linear-gradient(135deg, #0c1f4d 0%, #1e3799 60%, #0c2461 100%)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "56px", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <div style={{
                width: "28px", height: "28px", borderRadius: "8px", background: "rgba(255,255,255,.12)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span style={{ fontWeight: 700, color: "#fff", fontSize: "14px", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
                Mon profil
              </span>
              <span style={{ color: "rgba(255,255,255,.3)", fontSize: "13px", whiteSpace: "nowrap" }} className="hidden sm:inline">
                · Sully Marseille
              </span>
            </div>
            <Link href="/" className="profil-ecran-seul" style={{ fontSize: "12px", fontWeight: 700, color: "rgba(255,255,255,.75)", textDecoration: "none" }}>
              Simulateurs Bac et BTS
            </Link>
          </div>

          <div
            className={enQuestionnaire ? "sr-only" : undefined}
            style={{ paddingBottom: ecran === "accueil" ? "32px" : "20px", paddingTop: "8px" }}
          >
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#93c5fd", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: "6px" }}>
              Sully Marseille · Personnalité et orientation
            </div>
            <h1 style={{
              margin: 0, fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 800, color: "#fff",
              lineHeight: 1.2, letterSpacing: "-0.03em",
            }}>
              Qui es-tu, et quelle formation te ressemble&nbsp;?
            </h1>
            {ecran === "accueil" && (
              <p style={{ color: "#bfdbfe", fontSize: "14px", margin: "8px 0 0", maxWidth: "620px" }}>
                Un vrai test de personnalité, celui qu&apos;utilisent les chercheurs, puis les formations de Sully
                qui se rapprochent de tes intérêts.
              </p>
            )}
          </div>
        </div>
      </header>

      {/* ── Bandeau bêta ───────────────────────────────────────────────────── */}
      <div
        className={enQuestionnaire ? "profil-ecran-seul hidden sm:block" : "profil-ecran-seul"}
        style={{ background: "#fefce8", borderBottom: "1px solid #fde68a", padding: "10px 0" }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span style={{
            flexShrink: 0, fontSize: "11px", fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase",
            color: "#92400e", background: "#fcd34d", padding: "2px 8px", borderRadius: "20px",
          }}>
            Prototype
          </span>
          <p style={{ margin: 0, fontSize: "13px", color: "#78350f", flex: 1, lineHeight: 1.5 }}>
            {e.exemple
              ? "Tu regardes un exemple de résultat, avec des réponses fictives."
              : "Version de travail : les textes et les réglages peuvent encore changer."}
            {e.exemple && (
              <>
                {" "}
                <button type="button" onClick={() => { ecrire({ ...ETAT_VIDE }); window.scrollTo({ top: 0 }); }} style={{ ...boutonDiscret, color: "#92400e", fontWeight: 700 }}>
                  Quitter l&apos;exemple
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      {/* ── Contenu ────────────────────────────────────────────────────────── */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {ecran !== "accueil" && (
          <Parcours ecran={ecran} bilanPret={personnalite !== null} formationsPretes={interets !== null} />
        )}

        {ecran === "accueil" && <Accueil majeur={e.majeur} dejaCommence={dejaCommence} />}

        {ecran === "personnalite" && (
          <Questionnaire
            partie="Partie 1 sur 2 · Personnalité"
            consigne="Cette phrase te décrit-elle ?"
            aide="Réponds comme tu es aujourd'hui, pas comme tu aimerais être. Il n'y a ni bonne ni mauvaise réponse, et la première idée est souvent la bonne. Au clavier : touches 1 à 5."
            questions={QUESTIONS_P}
            choix={CHOIX_PERSONNALITE}
            reponses={e.repP}
            position={e.posP}
            libelleFin="Voir mon profil"
            onRepondre={repondrePersonnalite}
            onPosition={(posP) => ecrire({ posP })}
            onTerminer={() => aller("bilan")}
          />
        )}

        {ecran === "bilan" && personnalite && (
          <BilanPersonnalite
            scores={personnalite}
            interetsFaits={interets !== null}
            onContinuer={() => aller(interets ? "formations" : "interets")}
          />
        )}

        {ecran === "interets" && (
          <Questionnaire
            partie={personnalite ? "Partie 2 sur 2 · Intérêts professionnels" : "Intérêts professionnels"}
            consigne="Aimerais-tu faire cette activité ?"
            aide="Ne tiens compte ni des études nécessaires ni du salaire : demande-toi seulement si l'activité te plairait. Au clavier : touches 1 à 5."
            questions={QUESTIONS_I}
            choix={CHOIX_INTERETS}
            reponses={e.repI}
            position={e.posI}
            libelleFin="Voir mes formations"
            onRepondre={repondreInteret}
            onPosition={(posI) => ecrire({ posI })}
            onTerminer={() => aller("formations")}
          />
        )}

        {ecran === "formations" && interets && (
          <BilanFormations
            profil={interets}
            niveau={e.niveau}
            modalite={e.modalite}
            personnaliteFaite={personnalite !== null}
            onNiveau={(niveau) => ecrire({ niveau })}
            onModalite={(modalite) => ecrire({ modalite })}
            onPersonnalite={() => aller("personnalite")}
          />
        )}

        <APropos />

        {dejaCommence && (
          <div className="profil-ecran-seul" style={{ marginTop: "14px", textAlign: "center" }}>
            <button type="button" onClick={recommencer} style={{ ...boutonDiscret, color: "#64748b" }}>
              Effacer mes réponses et recommencer
            </button>
          </div>
        )}
      </main>

      {/* ── Pied de page ───────────────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid #e2e8f0", background: "#fff", padding: "20px 0" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6" style={{ fontSize: "12px", color: "#94a3b8", textAlign: "center" }}>
          <strong style={{ color: "#64748b" }}>Sully Lycée &amp; Business School</strong>
          {" · "}Marseille 6e{" · "}
          <a href="https://www.ltpsully.com" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799", textDecoration: "none", fontWeight: 600 }}>
            ltpsully.com ↗
          </a>
          <div style={{ marginTop: "6px" }}>
            Outil d&apos;auto-positionnement, sans valeur de diagnostic. Tes réponses ne quittent pas cet appareil.
          </div>
        </div>
      </footer>
    </div>
  );
}
