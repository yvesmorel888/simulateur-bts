"use client";

import type { CSSProperties } from "react";
import { DOMAINES, LIBELLES_NIVEAU, type Niveau } from "@/data/personnalite";
import type { Score, ScoreDomaine } from "@/lib/calculProfil";

interface Props {
  scores: ScoreDomaine[];
  interetsFaits: boolean;
  onContinuer: () => void;
}

const carte: CSSProperties = {
  background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
  boxShadow: "0 1px 6px rgba(0,0,0,.06)", padding: "20px",
};

const STYLE_NIVEAU: Record<Niveau, { fond: string; texte: string }> = {
  bas: { fond: "#f1f5f9", texte: "#475569" },
  moyen: { fond: "#eff6ff", texte: "#1e3799" },
  eleve: { fond: "#dcfce7", texte: "#166534" },
};

/** Barre de 0 à 100 avec les deux seuils (37,5 et 62,5, soit des moyennes de 2,5 et 3,5 sur 5). */
function Echelle({ score, couleur, fine = false }: { score: Score; couleur: string; fine?: boolean }) {
  const hauteur = fine ? "6px" : "10px";
  return (
    <div
      role="img"
      aria-label={`Position ${score.position} sur 100, niveau ${LIBELLES_NIVEAU[score.niveau].toLowerCase()}`}
      style={{ position: "relative", height: hauteur, borderRadius: "5px", background: "#e2e8f0" }}
    >
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: `${score.position}%`,
        borderRadius: "5px", background: couleur, opacity: 0.9,
      }} />
      {[37.5, 62.5].map((seuil) => (
        <div key={seuil} style={{ position: "absolute", left: `${seuil}%`, top: "-2px", bottom: "-2px", width: "2px", background: "#fff" }} />
      ))}
    </div>
  );
}

function Pastille({ niveau }: { niveau: Niveau }) {
  const s = STYLE_NIVEAU[niveau];
  return (
    <span style={{
      fontSize: "11px", fontWeight: 800, padding: "3px 9px", borderRadius: "20px",
      background: s.fond, color: s.texte, whiteSpace: "nowrap",
    }}>
      {LIBELLES_NIVEAU[niveau]}
    </span>
  );
}

export default function BilanPersonnalite({ scores, interetsFaits, onContinuer }: Props) {
  // Les cinq facettes les plus marquées, tous domaines confondus
  const saillants = scores
    .flatMap((d) => d.facettes.map((f, i) => ({ score: f, facette: DOMAINES[d.domaine].facettes[i], couleur: DOMAINES[d.domaine].couleur })))
    .filter((x) => x.score.niveau !== "moyen")
    .sort((a, b) => Math.abs(b.score.moyenne - 3) - Math.abs(a.score.moyenne - 3))
    .slice(0, 5);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={carte}>
        <h2 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em" }}>
          Ton profil de personnalité
        </h2>
        <p style={{ margin: 0, fontSize: "14px", color: "#475569", lineHeight: 1.6 }}>
          Voici où tu te situes sur les cinq grands traits de personnalité, le modèle de référence en psychologie.
          Aucun niveau n&apos;est meilleur qu&apos;un autre&nbsp;: chacun a ses atouts selon les situations.
        </p>

        {saillants.length > 0 && (
          <div style={{ marginTop: "16px", padding: "14px 16px", borderRadius: "12px", background: "#f8fafc", border: "1px solid #e8eef5" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: "8px" }}>
              Ce qui te caractérise le plus
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
              {saillants.map((x) => (
                <li key={x.facette.nom} style={{ display: "flex", gap: "9px", fontSize: "14px", color: "#1e293b", lineHeight: 1.5 }}>
                  <span aria-hidden style={{ width: "8px", height: "8px", borderRadius: "50%", background: x.couleur, flexShrink: 0, marginTop: "7px" }} />
                  <span>{x.score.niveau === "eleve" ? x.facette.eleve : x.facette.bas}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {scores.map((d) => {
        const info = DOMAINES[d.domaine];
        return (
          <article key={d.domaine} style={carte} className="profil-bloc">
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "10px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em" }}>{info.nom}</h3>
                <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{info.definition}</div>
              </div>
              <Pastille niveau={d.niveau} />
            </div>

            <Echelle score={d} couleur={info.couleur} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#94a3b8", marginTop: "4px", textTransform: "uppercase", letterSpacing: ".06em" }}>
              <span>Bas</span><span>Moyen</span><span>Élevé</span>
            </div>

            <p style={{ margin: "12px 0 0", fontSize: "14px", color: "#1e293b", lineHeight: 1.6 }}>{info.textes[d.niveau]}</p>

            <details style={{ marginTop: "12px" }} className="profil-details">
              <summary style={{ fontSize: "13px", fontWeight: 700, color: "#1e3799", cursor: "pointer" }}>
                Le détail en six facettes
              </summary>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" }}>
                {d.facettes.map((f, i) => {
                  const facette = info.facettes[i];
                  return (
                    <div key={facette.nom}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "5px" }}>
                        <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>{facette.nom}</span>
                        <Pastille niveau={f.niveau} />
                      </div>
                      <Echelle score={f} couleur={info.couleur} fine />
                      <div style={{ fontSize: "13px", color: "#475569", marginTop: "5px", lineHeight: 1.5 }}>
                        {f.niveau === "eleve" && facette.eleve}
                        {f.niveau === "bas" && facette.bas}
                        {f.niveau === "moyen" && "Entre les deux : aucun des deux pôles ne te caractérise nettement."}
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>
          </article>
        );
      })}

      <div style={{ ...carte, background: "#f8fafc" }}>
        <p style={{ margin: 0, fontSize: "13px", color: "#475569", lineHeight: 1.65 }}>
          <strong style={{ color: "#1e293b" }}>Comment lire ces résultats.</strong>{" "}
          Chaque barre indique ta position sur l&apos;échelle du questionnaire, de 0 à 100, d&apos;après tes propres réponses.
          Ce n&apos;est pas un classement par rapport à d&apos;autres personnes. Ce test décrit des tendances&nbsp;: ce n&apos;est ni un diagnostic
          ni un avis de psychologue. Si tu traverses une période difficile, parles-en à un médecin ou appelle le 3114
          (numéro national de prévention du suicide, gratuit, 24&nbsp;h/24).
        </p>
      </div>

      <div className="profil-ecran-seul" style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        <button
          type="button" onClick={onContinuer}
          style={{
            fontSize: "15px", fontWeight: 800, color: "#fff", cursor: "pointer", border: "none",
            background: "linear-gradient(135deg, #0c1f4d 0%, #1e3799 60%, #0c2461 100%)",
            borderRadius: "12px", padding: "14px 20px", boxShadow: "0 4px 14px rgba(30,55,153,.3)",
          }}
        >
          {interetsFaits ? "Revoir mes formations →" : "Découvrir les formations qui me correspondent →"}
        </button>
        <button
          type="button" onClick={() => window.print()}
          style={{
            fontSize: "13px", fontWeight: 700, color: "#334155", cursor: "pointer",
            background: "#fff", border: "1px solid #dbe3ee", borderRadius: "12px", padding: "13px 16px",
          }}
        >
          Imprimer ou enregistrer en PDF
        </button>
        {!interetsFaits && (
          <span style={{ fontSize: "12px", color: "#64748b" }}>30 questions sur tes intérêts, environ 4 minutes.</span>
        )}
      </div>
    </div>
  );
}
