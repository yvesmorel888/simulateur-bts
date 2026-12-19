"use client";

import { ResultatRattrapage, ChoixRattrapage, peutChoisir, fr, frMoyenne, frCible, frPoints } from "@/lib/calculBac";
import { lireNote, teinteNote } from "@/components/bac/LigneNote";

interface Props {
  rattrapage: ResultatRattrapage;
  choix: ChoixRattrapage;
  onChange: (choix: ChoixRattrapage) => void;
}

export default function RattrapageBac({ rattrapage, choix, onChange }: Props) {
  const ra = rattrapage;
  const GROUPES = { sciences: "Sciences, économie, PSE", lettres: "Français, histoire-géo" } as const;

  function basculer(id: string) {
    const suivant = { ...choix };
    const piste = ra.pistes.find((p) => p.ligne.id === id);
    if (id in suivant) delete suivant[id];
    else if (piste && peutChoisir(piste, ra.pistes, choix)) suivant[id] = null;
    onChange(suivant);
  }

  function noter(id: string, val: string) {
    const n = lireNote(val);
    if (n !== undefined) onChange({ ...choix, [id]: n });
  }

  const unOralSaisi = ra.pistes.some((p) => typeof choix[p.ligne.id] === "number");

  return (
    <div>
      <p style={{ fontSize: "13px", color: "#475569", lineHeight: 1.6, margin: "0 0 14px" }}>
        Il te manque <strong style={{ color: "#c2410c" }}>{frPoints(ra.pointsManquants)}&nbsp;points</strong>.
        {ra.parGroupe
          ? <>{" "}L&apos;épreuve de contrôle comporte <strong>deux interrogations orales</strong>&nbsp;: une en mathématiques,
              physique-chimie, économie ou PSE, l&apos;autre en français ou en histoire-géographie-EMC. Pour chacune,</>
          : <>{" "}Tu peux repasser à l&apos;oral <strong>deux matières au maximum</strong>{" "}parmi tes épreuves écrites&nbsp;:</>}
        {" "}seule la meilleure des deux notes est conservée, avec le même coefficient.
      </p>

      {!ra.possible && (
        <div style={{ padding: "10px 14px", borderRadius: "10px", background: "#fef2f2", border: "1px solid #fecaca", fontSize: "12px", color: "#b91c1c", marginBottom: "12px" }}>
          Même avec 20/20 à deux oraux, les {frPoints(ra.pointsManquants)} points manquants ne peuvent pas être rattrapés.
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {ra.pistes.map((p, i) => {
          const id = p.ligne.id;
          const choisie = id in choix;
          const oral = choix[id];
          const bloquee = !choisie && !peutChoisir(p, ra.pistes, choix);
          const teinte = teinteNote(typeof oral === "number" ? oral : null);
          return (
            <div key={id} style={{
              padding: "10px 12px", borderRadius: "12px",
              border: `1.5px solid ${choisie ? "#fdba74" : "#e2e8f0"}`,
              background: choisie ? "#fff7ed" : "#fff",
              opacity: bloquee ? 0.5 : 1, transition: "all .15s",
            }}>
              <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: bloquee ? "not-allowed" : "pointer" }}>
                <input
                  type="checkbox" checked={choisie} disabled={bloquee}
                  onChange={() => basculer(id)}
                  style={{ marginTop: "3px" }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>{p.ligne.libelle}</span>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#64748b" }}>×{String(p.ligne.coefficient).replace(".", ",")}</span>
                    {p.ligne.groupeControle && (
                      <span style={{ fontSize: "10px", fontWeight: 600, padding: "1px 7px", borderRadius: "20px", background: "#f1f5f9", color: "#64748b" }}>
                        {GROUPES[p.ligne.groupeControle]}
                      </span>
                    )}
                    {i === 0 && ra.possible && (
                      <span style={{ fontSize: "10px", fontWeight: 700, padding: "1px 7px", borderRadius: "20px", background: "#dcfce7", color: "#15803d" }}>
                        Le plus rentable
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px", lineHeight: 1.5 }}>
                    Note actuelle&nbsp;: <strong>{fr(p.noteActuelle, 1)}</strong>
                    {" · "}
                    {p.noteRequiseSeule !== null
                      ? <>seule, il faudrait <strong style={{ color: "#c2410c" }}>{frCible(p.noteRequiseSeule)}</strong>{" "}à l&apos;oral</>
                      : <>ne suffit pas seule (max. +{frPoints(p.gainMax)} pts)</>}
                  </div>
                </div>
              </label>

              {choisie && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px", paddingLeft: "26px" }}>
                  <span style={{ fontSize: "12px", color: "#9a3412" }}>Note estimée à l&apos;oral&nbsp;:</span>
                  <input
                    type="number" min={0} max={20} step={0.5} inputMode="decimal" placeholder="—"
                    aria-label={`${p.ligne.libelle} — note à l'oral de contrôle`}
                    value={typeof oral === "number" ? oral : ""}
                    onChange={(e) => noter(id, e.target.value)}
                    style={{
                      width: "64px", textAlign: "center", fontSize: "14px", fontWeight: 700,
                      padding: "6px 4px", borderRadius: "8px",
                      border: "1.5px solid #fdba74", background: "#fff",
                      color: teinte.color, outline: "none",
                    }}
                  />
                  {typeof oral === "number" && (
                    <span style={{ fontSize: "12px", color: oral > p.noteActuelle ? "#15803d" : "#94a3b8", fontWeight: 600 }}>
                      {oral > p.noteActuelle
                        ? `+${frPoints((oral - p.noteActuelle) * p.ligne.coefficient)} pts`
                        : "note actuelle conservée"}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {unOralSaisi && (
        <div style={{
          marginTop: "14px", padding: "14px 16px", borderRadius: "12px",
          background: ra.admis ? "#f0fdf4" : "#fff7ed",
          border: `1.5px solid ${ra.admis ? "#86efac" : "#fdba74"}`,
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
        }}>
          <div>
            <div style={{ fontSize: "15px", fontWeight: 800, color: ra.admis ? "#15803d" : "#c2410c" }}>
              {ra.admis ? "Admis après rattrapage ✓" : "Pas encore suffisant"}
            </div>
            <div style={{ fontSize: "12px", color: ra.admis ? "#166534" : "#9a3412", marginTop: "2px" }}>
              {ra.admis
                ? "Bac obtenu, sans mention (pas de mention après le rattrapage)."
                : `Il manque encore ${frPoints(ra.pointsEncoreManquants)} points.`}
            </div>
          </div>
          <div style={{ flexShrink: 0, textAlign: "right" }}>
            <span style={{ fontSize: "28px", fontWeight: 900, color: ra.admis ? "#16a34a" : "#ea580c", letterSpacing: "-0.03em" }}>
              {frMoyenne(ra.moyenneApres)}
            </span>
            <span style={{ fontSize: "12px", color: "#94a3b8", marginLeft: "2px" }}>/20</span>
          </div>
        </div>
      )}
    </div>
  );
}
