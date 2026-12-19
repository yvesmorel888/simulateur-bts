"use client";

import type { CSSProperties } from "react";
import { ResultatBac as Resultat, MentionBac, PALIERS, fr, frMoyenne, frCible, frPoints } from "@/lib/calculBac";

const MENTIONS: Record<MentionBac, {
  label: string; emoji: string; plage: string;
  bg: string; color: string; border: string;
}> = {
  "sans-mention":  { label: "Sans mention",          emoji: "🎓", plage: "10 – 12", bg: "#f8fafc", color: "#475569", border: "#cbd5e1" },
  "assez-bien":    { label: "Assez bien",            emoji: "⭐", plage: "12 – 14", bg: "#eff6ff", color: "#1e40af", border: "#93c5fd" },
  "bien":          { label: "Bien",                  emoji: "🌟", plage: "14 – 16", bg: "#f0fdf4", color: "#166534", border: "#6ee7b7" },
  "tres-bien":     { label: "Très bien",             emoji: "🏆", plage: "16 – 18", bg: "#fefce8", color: "#854d0e", border: "#fcd34d" },
  "felicitations": { label: "Très bien — félicitations du jury", emoji: "👑", plage: "18 et +", bg: "#fdf4ff", color: "#86198f", border: "#f0abfc" },
};

const titreSection: CSSProperties = {
  fontSize: "10px", fontWeight: 700, color: "#64748b",
  textTransform: "uppercase", letterSpacing: ".07em", margin: "0 0 8px",
};

const nombre = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

function couleurEffort(moyenneRequise: number) {
  if (moyenneRequise <= 10) return { bg: "#dcfce7", color: "#15803d" };
  if (moyenneRequise <= 14) return { bg: "#dbeafe", color: "#1e40af" };
  if (moyenneRequise <= 17) return { bg: "#fef3c7", color: "#92400e" };
  return { bg: "#fee2e2", color: "#b91c1c" };
}

export default function ResultatBac({ resultat }: { resultat: Resultat }) {
  const r = resultat;

  if (r.statut === "vide" || r.moyenne === null) {
    return (
      <div style={{
        background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
        boxShadow: "0 1px 6px rgba(0,0,0,.06)", padding: "32px 24px",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        textAlign: "center", minHeight: "200px", gap: "12px",
      }}>
        <div style={{ fontSize: "36px", opacity: 0.15 }}>📊</div>
        <p style={{ fontSize: "14px", color: "#94a3b8", maxWidth: "220px", lineHeight: 1.6, margin: 0 }}>
          Saisis tes premières notes&nbsp;: ta moyenne et les notes à viser s&apos;affichent ici.
        </p>
      </div>
    );
  }

  const cfg =
    r.statut === "admis"         ? { bg: "#f0fdf4", border: "#86efac", accent: "#16a34a", label: "Admis ✓",    labelBg: "#dcfce7", labelColor: "#15803d" }
    : r.statut === "second-groupe" ? { bg: "#fff7ed", border: "#fdba74", accent: "#ea580c", label: "Rattrapage", labelBg: "#ffedd5", labelColor: "#c2410c" }
    : r.statut === "ajourne"       ? { bg: "#fef2f2", border: "#fca5a5", accent: "#dc2626", label: "Ajourné",    labelBg: "#fee2e2", labelColor: "#b91c1c" }
    :                                { bg: "#fff",    border: "#e2e8f0", accent: "#1e3799", label: "En cours…",  labelBg: "#eff6ff", labelColor: "#1e3799" };

  const mention = r.mention ? MENTIONS[r.mention] : null;
  const pct = (points: number) => `${Math.min(100, Math.max(0, (points / r.pointsMax) * 100))}%`;
  const palierSuivant = r.statut === "admis" ? r.objectifs.find((o) => o.etat === "manque") : undefined;

  return (
    <div style={{
      background: cfg.bg, borderRadius: "16px", border: `1px solid ${cfg.border}`,
      boxShadow: "0 1px 6px rgba(0,0,0,.06)", overflow: "hidden",
    }}>
      {/* ── Verdict ── */}
      <div style={{ padding: "20px 20px 16px" }}>
        <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: "12px" }}>
          {r.complet ? "Résultat du premier groupe" : `Estimation · ${r.nbSaisies}/${r.nbLignes} notes saisies`}
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", padding: "5px 16px", borderRadius: "50px",
            background: cfg.labelBg, color: cfg.labelColor, fontSize: "16px", fontWeight: 800,
          }}>
            {cfg.label}
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <span style={{ fontSize: "42px", fontWeight: 900, lineHeight: 1, color: cfg.accent, letterSpacing: "-0.04em" }}>
              {frMoyenne(r.moyenne)}
            </span>
            <span style={{ color: "#94a3b8", fontSize: "15px", marginLeft: "3px" }}>/20</span>
            {!r.complet && (
              <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "4px" }}>
                moyenne des notes saisies
              </div>
            )}
          </div>
        </div>

        {/* Mention */}
        {mention && (
          <div style={{
            marginTop: "14px", padding: "12px 14px", borderRadius: "12px",
            background: mention.bg, border: `1.5px solid ${mention.border}`,
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "22px", lineHeight: 1 }}>{mention.emoji}</span>
              <div>
                <div style={{ fontSize: "10px", fontWeight: 600, color: mention.color, textTransform: "uppercase", letterSpacing: ".08em", opacity: 0.7 }}>
                  Mention
                </div>
                <div style={{ fontSize: "17px", fontWeight: 900, color: mention.color, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
                  {mention.label}
                </div>
              </div>
            </div>
            <div style={{ fontSize: "12px", fontWeight: 800, color: mention.color, flexShrink: 0 }}>{mention.plage}</div>
          </div>
        )}

        {palierSuivant && (
          <p style={{ fontSize: "12px", color: "#475569", margin: "10px 0 0", lineHeight: 1.5 }}>
            À <strong>{frPoints(palierSuivant.pointsManquants)}&nbsp;points</strong>{" "}de «&nbsp;{palierSuivant.palier.label.toLowerCase()}&nbsp;»
            {" "}(soit {fr(palierSuivant.pointsManquants / r.coefTotal)} de moyenne).
          </p>
        )}

        {/* Second groupe / ajourné */}
        {r.statut === "second-groupe" && r.pointsManquantsBac !== null && (
          <div style={{ marginTop: "14px", padding: "12px 14px", background: "#fff", border: "1px solid #fed7aa", borderRadius: "10px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#c2410c", marginBottom: "2px" }}>
              {r.voiePro
                ? <>Entre 8 et 10, épreuves professionnelles validées&nbsp;: tu passes l&apos;épreuve de contrôle</>
                : <>Entre 8 et 10&nbsp;: tu passes les oraux du second groupe</>}
            </div>
            <div style={{ fontSize: "12px", color: "#9a3412", lineHeight: 1.5 }}>
              Il te manque <strong>{frPoints(r.pointsManquantsBac)}&nbsp;points</strong>{" "}pour atteindre 10/20.
              Simule tes oraux dans la carte «&nbsp;Rattrapage&nbsp;».
            </div>
          </div>
        )}
        {r.rattrapageRefuse && r.pointsManquantsBac !== null && (
          <div style={{ marginTop: "14px", padding: "12px 14px", background: "#fff", border: "1px solid #fecaca", borderRadius: "10px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#b91c1c", marginBottom: "2px" }}>
              Moins de 10 aux épreuves professionnelles&nbsp;: pas de rattrapage
            </div>
            <div style={{ fontSize: "12px", color: "#991b1b", lineHeight: 1.5 }}>
              Ta moyenne générale est entre 8 et 10, mais l&apos;épreuve de contrôle n&apos;est ouverte qu&apos;avec{" "}
              <strong>10 de moyenne aux épreuves professionnelles</strong>{" "}(tu as {r.moyennePro !== null ? frMoyenne(r.moyennePro) : "—"}).
              Il manque {frPoints(r.pointsManquantsBac)} points pour avoir le bac.
            </div>
          </div>
        )}
        {r.voiePro && !r.complet && r.moyennePro !== null && r.moyennePro < 10 && (
          <p style={{ fontSize: "12px", color: "#9a3412", margin: "10px 0 0", lineHeight: 1.5 }}>
            ⚠ Tes épreuves professionnelles sont à <strong>{frMoyenne(r.moyennePro)}</strong>&nbsp;: sous 10 de moyenne
            sur ce bloc, le rattrapage n&apos;est pas possible.
          </p>
        )}
        {r.statut === "ajourne" && r.pointsManquantsBac !== null && r.pointsManquantsRattrapage !== null && (
          <div style={{ marginTop: "14px", padding: "12px 14px", background: "#fff", border: "1px solid #fecaca", borderRadius: "10px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#b91c1c", marginBottom: "2px" }}>
              Moyenne inférieure à 8&nbsp;: pas de rattrapage
            </div>
            <div style={{ fontSize: "12px", color: "#991b1b", lineHeight: 1.5 }}>
              Il manque <strong>{frPoints(r.pointsManquantsRattrapage)}&nbsp;points</strong>{" "}pour accéder au second groupe
              et {frPoints(r.pointsManquantsBac)} pour avoir le bac.
            </div>
          </div>
        )}
      </div>

      {/* ── Jauge de points ── */}
      <div style={{ padding: "0 20px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "6px" }}>
          <span style={{ fontSize: "12px", color: "#475569" }}>
            <strong style={{ color: "#1e293b" }}>{frPoints(r.points)}</strong>{" "}points acquis
          </span>
          <span style={{ fontSize: "11px", color: "#94a3b8" }}>
            {frPoints(r.pointsBac)} pour le bac · {frPoints(r.pointsMax)} max.
          </span>
        </div>
        <div style={{ position: "relative", height: "10px", borderRadius: "5px", background: "#e2e8f0" }}>
          {!r.complet && (
            <div style={{
              position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: "5px",
              width: pct(r.points + r.coefRestant * 20),
              background: "repeating-linear-gradient(135deg, #bfdbfe, #bfdbfe 4px, #dbeafe 4px, #dbeafe 8px)",
            }} />
          )}
          <div style={{
            position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: "5px",
            width: pct(r.points), background: cfg.accent,
            transition: "width .5s cubic-bezier(.4,0,.2,1)",
          }} />
          {PALIERS.map((p) => (
            <div key={p.id} style={{
              position: "absolute", top: "-3px", bottom: "-3px", width: "2px",
              left: `${p.seuil * 5}%`, background: p.id === "bac" ? "#0f172a" : "#94a3b8",
            }} />
          ))}
        </div>
        <div style={{ position: "relative", height: "14px", marginTop: "4px" }}>
          {PALIERS.map((p) => (
            <span key={p.id} style={{
              position: "absolute", left: `${p.seuil * 5}%`, transform: "translateX(-50%)",
              fontSize: "10px", fontWeight: p.id === "bac" ? 800 : 500,
              color: p.id === "bac" ? "#0f172a" : "#94a3b8",
            }}>
              {p.seuil}
            </span>
          ))}
        </div>
        {!r.complet && (
          <p style={{ fontSize: "11px", color: "#64748b", margin: "6px 0 0", lineHeight: 1.5 }}>
            Selon les notes restantes, ta moyenne finale se situera entre{" "}
            <strong>{frMoyenne(r.moyenneMin)}</strong>{" "}et <strong>{frMoyenne(r.moyenneMax)}</strong>.
          </p>
        )}
      </div>

      {/* ── Moyennes par bloc ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderTop: `1px solid ${cfg.border}`, borderBottom: `1px solid ${cfg.border}` }}>
        {r.stats.map((s) => (
          <Stat key={s.label} label={s.label} value={s.moyenne} sub="/20" border={cfg.border} />
        ))}
        <div style={{ padding: "10px 12px" }}>
          <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px" }}>Coefficients</div>
          <div style={{ fontSize: "15px", fontWeight: 800, color: "#1e293b" }}>
            {nombre(r.coefSaisi)}<span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 400, marginLeft: "3px" }}>/ {nombre(r.coefTotal)}</span>
          </div>
        </div>
      </div>

      {/* ── Objectifs : notes à viser ── */}
      {!r.complet && (
        <div style={{ padding: "14px 20px 4px" }}>
          <p style={titreSection}>Moyenne à obtenir sur les {r.nbLignes - r.nbSaisies} notes restantes</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {r.objectifs.map((o) => {
              const chip =
                o.etat === "acquis" ? { texte: "✓ Déjà acquis", bg: "#dcfce7", color: "#15803d" }
                : o.etat === "hors-portee" ? { texte: "Hors de portée", bg: "#f1f5f9", color: "#94a3b8" }
                : { texte: `${frCible(o.moyenneRequise ?? 0)} /20`, ...couleurEffort(o.moyenneRequise ?? 0) };
              return (
                <div key={o.palier.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                  <span style={{ fontSize: "13px", color: o.etat === "hors-portee" ? "#94a3b8" : "#334155", fontWeight: o.palier.id === "bac" ? 700 : 500 }}>
                    {o.palier.label}
                    <span style={{ color: "#94a3b8", fontWeight: 400 }}> · {o.palier.seuil}</span>
                  </span>
                  <span style={{
                    flexShrink: 0, padding: "3px 10px", borderRadius: "20px",
                    fontSize: "12px", fontWeight: 800, background: chip.bg, color: chip.color,
                  }}>
                    {chip.texte}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Leviers ── */}
      {!r.complet && r.leviers.length > 0 && (
        <div style={{ padding: "14px 20px 4px" }}>
          <p style={titreSection}>Là où chaque point compte le plus</p>
          {r.leviers.slice(0, 3).map(({ ligne, gainParPoint }) => (
            <div key={ligne.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "5px" }}>
              <span style={{ fontSize: "12px", color: "#475569", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {ligne.libelle}
              </span>
              <span style={{ fontSize: "11px", color: "#64748b", flexShrink: 0 }}>
                +1 pt = <strong style={{ color: "#1e3799" }}>+{fr(gainParPoint)}</strong>
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ height: "14px" }} />
    </div>
  );
}

function Stat({ label, value, sub, border }: { label: string; value: number | null; sub: string; border: string }) {
  return (
    <div style={{ padding: "10px 12px", borderRight: `1px solid ${border}` }}>
      <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "3px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {label}
      </div>
      <div style={{ fontSize: "15px", fontWeight: 800, color: "#1e293b" }}>
        {value !== null ? frMoyenne(value) : "—"}
        <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 400, marginLeft: "3px" }}>{sub}</span>
      </div>
    </div>
  );
}
