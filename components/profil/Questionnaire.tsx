"use client";

import { useEffect, type CSSProperties } from "react";

export interface QuestionAffichee {
  n: number;
  texte: string;
}

export interface Choix {
  valeur: number;
  libelle: string;
}

interface Props {
  /** Exemple : « Partie 1 sur 2 · Personnalité ». */
  partie: string;
  /** Question posée au-dessus de chaque phrase. */
  consigne: string;
  aide: string;
  questions: QuestionAffichee[];
  choix: readonly Choix[];
  reponses: Record<number, number>;
  /** Indice de la question affichée, à partir de 0. */
  position: number;
  libelleFin: string;
  onRepondre: (n: number, valeur: number) => void;
  onPosition: (position: number) => void;
  onTerminer: () => void;
}

const boutonNav: CSSProperties = {
  fontSize: "13px", fontWeight: 700, borderRadius: "10px", padding: "10px 14px",
  border: "1px solid #dbe3ee", background: "#fff", color: "#334155", cursor: "pointer",
};

/** Une question par écran : la réponse enregistre et passe à la suivante. Touches 1 à 5 et flèches au clavier. */
export default function Questionnaire({
  partie, consigne, aide, questions, choix, reponses, position, libelleFin,
  onRepondre, onPosition, onTerminer,
}: Props) {
  const total = questions.length;
  const indice = Math.min(Math.max(position, 0), total - 1);
  const question = questions[indice];
  const reponse = reponses[question.n];
  const repondue = reponse !== undefined;
  const nbRepondues = questions.filter((q) => reponses[q.n] !== undefined).length;
  const complet = nbRepondues === total;
  const derniere = indice === total - 1;
  const progression = Math.round((nbRepondues / total) * 100);

  useEffect(() => {
    function touche(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const rang = Number(e.key) - 1;
      if (Number.isInteger(rang) && rang >= 0 && rang < choix.length) {
        onRepondre(question.n, choix[rang].valeur);
      } else if (e.key === "ArrowLeft" && indice > 0) {
        onPosition(indice - 1);
      } else if (e.key === "ArrowRight" && repondue && !derniere) {
        onPosition(indice + 1);
      }
    }
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });

  return (
    <section
      aria-label={partie}
      style={{
        background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
        boxShadow: "0 1px 6px rgba(0,0,0,.06)", padding: "20px",
      }}
    >
      {/* Progression */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px", marginBottom: "6px" }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: ".07em" }}>
          {partie}
        </span>
        <span style={{ fontSize: "12px", color: "#64748b", whiteSpace: "nowrap" }}>
          Question <strong style={{ color: "#1e293b" }}>{indice + 1}</strong> sur {total}
        </span>
      </div>
      <div
        role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progression}
        aria-label="Progression du questionnaire"
        style={{ height: "6px", borderRadius: "3px", background: "#e2e8f0", overflow: "hidden" }}
      >
        <div style={{
          height: "100%", borderRadius: "3px", background: "linear-gradient(90deg, #1e3799, #3b82f6)",
          width: `${progression}%`, transition: "width .3s cubic-bezier(.4,0,.2,1)",
        }} />
      </div>

      {/* Question */}
      <div key={question.n} className="profil-apparition" style={{ padding: "26px 0 22px", textAlign: "center" }}>
        <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "10px" }}>{consigne}</div>
        <p style={{
          margin: 0, fontSize: "clamp(19px, 3.2vw, 24px)", fontWeight: 800, color: "#0f172a",
          lineHeight: 1.3, letterSpacing: "-0.02em", minHeight: "2.6em",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {question.texte}
        </p>
      </div>

      {/* Réponses */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2" role="group" aria-label="Ta réponse">
        {choix.map((c, rang) => {
          const choisi = reponse === c.valeur;
          return (
            <button
              key={c.valeur}
              type="button"
              aria-pressed={choisi}
              onClick={(e) => { e.currentTarget.blur(); onRepondre(question.n, c.valeur); }}
              className="profil-choix"
              style={{
                minHeight: "48px", borderRadius: "12px", padding: "10px 8px", cursor: "pointer",
                fontSize: "14px", fontWeight: 700, lineHeight: 1.25,
                border: choisi ? "2px solid #1e3799" : "1px solid #dbe3ee",
                background: choisi ? "#1e3799" : "#f8fafc",
                color: choisi ? "#fff" : "#1e293b",
                transition: "background .15s, border-color .15s, color .15s",
              }}
            >
              <span className="hidden sm:block" style={{ fontSize: "10px", fontWeight: 600, opacity: 0.55, marginBottom: "2px" }}>
                {rang + 1}
              </span>
              {c.libelle}
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "18px", flexWrap: "wrap" }}>
        <button
          type="button" onClick={() => onPosition(indice - 1)} disabled={indice === 0}
          style={{ ...boutonNav, opacity: indice === 0 ? 0.4 : 1, cursor: indice === 0 ? "default" : "pointer" }}
        >
          ← Précédente
        </button>
        {complet ? (
          <button
            type="button" onClick={onTerminer}
            style={{ ...boutonNav, background: "#1e3799", borderColor: "#1e3799", color: "#fff", padding: "10px 18px" }}
          >
            {libelleFin} →
          </button>
        ) : (
          repondue && !derniere && (
            <button type="button" onClick={() => onPosition(indice + 1)} style={boutonNav}>
              Suivante →
            </button>
          )
        )}
      </div>

      <p style={{ fontSize: "12px", color: "#94a3b8", margin: "16px 0 0", lineHeight: 1.6 }}>
        {aide}
      </p>
    </section>
  );
}
