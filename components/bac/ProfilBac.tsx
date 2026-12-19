"use client";

import type { CSSProperties } from "react";
import {
  ProfilBac as Profil, Voie, OptionChoisie,
  SPECIALITES_GENERALES, SERIES_TECHNO, SPECIALITES_PRO, SECTEURS_PRO, CHAMPS_COEFS_PERSO,
  getSerie, getSpecialitePro, getOption, optionsDisponibles, maxOptions, coefPerso, coefTotalPro,
} from "@/data/bac";

interface Props {
  profil: Profil;
  onChange: (profil: Profil) => void;
}

const labelStyle: CSSProperties = {
  fontSize: "11px", fontWeight: 600, color: "#64748b",
  textTransform: "uppercase", letterSpacing: ".06em", marginBottom: "6px", display: "block",
};

const selectStyle: CSSProperties = {
  width: "100%", padding: "9px 10px", borderRadius: "10px",
  border: "1.5px solid #e2e8f0", background: "#fff",
  fontSize: "13px", fontWeight: 600, color: "#1e293b", outline: "none",
};

const encart: CSSProperties = {
  marginTop: "12px", padding: "12px 14px", borderRadius: "10px",
  background: "#f8fafc", border: "1px solid #e2e8f0",
};

const VOIES: { id: Voie; label: string }[] = [
  { id: "generale", label: "Général" },
  { id: "technologique", label: "Technologique" },
  { id: "professionnelle", label: "Professionnel" },
];

const NB_SPECIALITES_PRO = SPECIALITES_PRO.filter((s) => !s.generique).length;

export default function ProfilBac({ profil, onChange }: Props) {
  const pro = profil.voie === "professionnelle";
  const serie = getSerie(profil.serieId);
  const specialitePro = getSpecialitePro(profil.specialiteProId);
  const catalogue = optionsDisponibles(profil.voie);
  const options = profil.options.filter((o) => getOption(o.optionId).voies.includes(profil.voie));

  function maj(patch: Partial<Profil>) { onChange({ ...profil, ...patch }); }

  function majOption(uid: string, patch: Partial<OptionChoisie>) {
    maj({
      options: profil.options.map((o) => {
        if (o.uid !== uid) return o;
        const suivante = { ...o, ...patch };
        if (getOption(suivante.optionId).terminaleSeule) { suivante.premiere = false; suivante.terminale = true; }
        if (!suivante.premiere && !suivante.terminale) return o; // au moins une année
        return suivante;
      }),
    });
  }

  function ajouterOption() {
    const prises = new Set(options.map((o) => o.optionId));
    const libre = catalogue.find((o) => !prises.has(o.id)) ?? catalogue[catalogue.length - 1];
    const uid = String(1 + Math.max(0, ...profil.options.map((o) => Number(o.uid) || 0)));
    maj({ options: [...profil.options, { uid, optionId: libre.id, premiere: !libre.terminaleSeule, terminale: true }] });
  }

  function majCoefPerso(id: string, val: string) {
    const n = parseFloat(val.replace(",", "."));
    if (val.trim() !== "" && Number.isNaN(n)) return;
    const coef = val.trim() === "" ? 0 : Math.min(20, Math.max(0, n));
    maj({ coefsPerso: { ...profil.coefsPerso, [id]: coef } });
  }

  // Une même spécialité ne peut pas être choisie deux fois
  const speSelect = (champ: "spe1" | "spe2" | "speAbandonnee", label: string) => {
    const autres = (["spe1", "spe2", "speAbandonnee"] as const).filter((c) => c !== champ).map((c) => profil[c]);
    return (
      <label style={{ display: "block" }}>
        <span style={labelStyle}>{label}</span>
        <select value={profil[champ]} onChange={(e) => maj({ [champ]: e.target.value })} style={selectStyle}>
          {SPECIALITES_GENERALES.map((s) => (
            <option key={s.id} value={s.id} disabled={autres.includes(s.id)}>{s.libelle}</option>
          ))}
        </select>
      </label>
    );
  };

  return (
    <div>
      {/* Voie */}
      <span style={labelStyle}>Mon baccalauréat</span>
      <div style={{
        display: "inline-flex", flexWrap: "wrap", borderRadius: "10px", border: "1px solid #e2e8f0",
        background: "#f8fafc", padding: "3px", gap: "2px", marginBottom: "16px",
      }}>
        {VOIES.map((v) => (
          <button
            key={v.id}
            onClick={() => maj({ voie: v.id })}
            aria-pressed={profil.voie === v.id}
            style={{
              padding: "7px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: 700,
              border: "none", cursor: "pointer", transition: "all .18s",
              background: profil.voie === v.id ? "#1e3799" : "transparent",
              color:      profil.voie === v.id ? "#fff" : "#64748b",
              boxShadow:  profil.voie === v.id ? "0 1px 4px rgba(30,55,153,.25)" : "none",
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* ── Voie générale : spécialités ── */}
      {profil.voie === "generale" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {speSelect("spe1", "Spécialité de terminale n° 1")}
          {speSelect("spe2", "Spécialité de terminale n° 2")}
          <div className="sm:col-span-2">
            {speSelect("speAbandonnee", "Spécialité arrêtée en fin de première")}
          </div>
        </div>
      )}

      {/* ── Voie technologique : série ── */}
      {profil.voie === "technologique" && (
        <div>
          <span style={labelStyle}>Série</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {SERIES_TECHNO.map((s) => {
              const actif = s.id === profil.serieId;
              return (
                <button
                  key={s.id}
                  onClick={() => maj({ serieId: s.id })}
                  aria-pressed={actif}
                  title={s.libelle}
                  style={{
                    padding: "7px 13px", borderRadius: "10px", fontSize: "13px", fontWeight: 800,
                    cursor: "pointer", transition: "all .15s",
                    border: `1.5px solid ${actif ? s.couleur : "#e2e8f0"}`,
                    background: actif ? s.couleur : "#fff",
                    color: actif ? "#fff" : "#475569",
                  }}
                >
                  {s.code}
                </button>
              );
            })}
          </div>
          <div style={encart}>
            <div style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
              {serie.libelle}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.6 }}>
              Spécialités de terminale&nbsp;: {serie.speTerminale[0]} · {serie.speTerminale[1]}
              <br />
              Spécialité de première seule&nbsp;: {serie.spePremiere}
            </div>
          </div>
        </div>
      )}

      {/* ── Voie professionnelle : spécialité ── */}
      {pro && (
        <div>
          <label style={{ display: "block" }}>
            <span style={labelStyle}>Spécialité du bac pro · {NB_SPECIALITES_PRO} au catalogue</span>
            <select
              value={specialitePro.id}
              onChange={(e) => maj({ specialiteProId: e.target.value })}
              style={selectStyle}
            >
              {SECTEURS_PRO.map((secteur) => (
                <optgroup key={secteur} label={secteur}>
                  {SPECIALITES_PRO.filter((s) => s.secteur === secteur).map((s) => (
                    <option key={s.id} value={s.id}>{s.libelle}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <div style={encart}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>
                {specialitePro.generique ? "Ma spécialité n'est pas dans la liste" : `Bac pro ${specialitePro.sigle}`}
              </span>
              {!specialitePro.generique && (
                <span style={{
                  fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "20px",
                  background: specialitePro.statut === "vérifié" ? "#dcfce7" : "#fef3c7",
                  color: specialitePro.statut === "vérifié" ? "#15803d" : "#92400e",
                }}>
                  {specialitePro.statut === "vérifié" ? "Coefficients vérifiés" : "Coefficients à vérifier"}
                </span>
              )}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.6 }}>
              {specialitePro.generique
                ? "Indique les coefficients de tes épreuves : ils figurent sur ta convocation et dans le règlement d'examen de ta spécialité. Mets 0 pour une épreuve que tu n'as pas."
                : specialitePro.statut === "vérifié"
                  ? `Total des coefficients : ${String(coefTotalPro(specialitePro)).replace(".", ",")}. Grille relevée sur le règlement d'examen de la spécialité.`
                  : `Total des coefficients : ${String(coefTotalPro(specialitePro)).replace(".", ",")}. Grille issue d'une source non officielle : compare-la avec ta convocation.`}
            </div>

            {specialitePro.generique && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" style={{ marginTop: "10px" }}>
                {CHAMPS_COEFS_PERSO.map((champ) => (
                  <label key={champ.id} style={{ display: "block" }}>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "3px" }}>
                      {champ.libelle}
                    </span>
                    <input
                      type="number" min={0} max={20} step={0.5} inputMode="decimal"
                      aria-label={`Coefficient — ${champ.libelle}`}
                      value={coefPerso(profil, champ.id)}
                      onChange={(e) => majCoefPerso(champ.id, e.target.value)}
                      style={{
                        width: "100%", padding: "7px 8px", borderRadius: "8px", border: "1.5px solid #e2e8f0",
                        background: "#fff", fontSize: "13px", fontWeight: 700, color: "#1e293b", outline: "none",
                      }}
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Options / épreuves facultatives ── */}
      <div style={{ marginTop: "18px", paddingTop: "16px", borderTop: "1px solid #f1f5f9" }}>
        <span style={labelStyle}>{pro ? "Épreuves facultatives" : "Enseignements optionnels"}</span>

        {options.length === 0 && (
          <p style={{ fontSize: "12px", color: "#94a3b8", margin: "0 0 10px" }}>
            {pro
              ? "Aucune — langue vivante facultative, mobilité… deux au maximum, seuls les points au-dessus de 10 comptent."
              : "Aucune option — latin, grec, LVC, arts, maths expertes… ajoute les tiennes si tu en suis."}
          </p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "10px" }}>
          {options.map((o) => {
            const cat = getOption(o.optionId);
            return (
              <div key={o.uid} style={{
                display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap",
                padding: "8px 10px", borderRadius: "10px",
                background: "#f8fafc", border: "1px solid #e2e8f0",
              }}>
                <select
                  value={o.optionId}
                  aria-label={pro ? "Épreuve facultative" : "Enseignement optionnel"}
                  onChange={(e) => majOption(o.uid, { optionId: e.target.value })}
                  style={{ ...selectStyle, flex: "1 1 180px", width: "auto", minWidth: 0, maxWidth: "100%", padding: "7px 8px" }}
                >
                  {catalogue.map((c) => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                </select>
                {!pro && (["premiere", "terminale"] as const).map((annee) => (
                  <label key={annee} style={{
                    display: "flex", alignItems: "center", gap: "5px",
                    fontSize: "12px", fontWeight: 600,
                    color: annee === "premiere" && cat.terminaleSeule ? "#cbd5e1" : "#475569",
                  }}>
                    <input
                      type="checkbox"
                      checked={o[annee]}
                      disabled={!!cat.terminaleSeule}
                      onChange={(e) => majOption(o.uid, { [annee]: e.target.checked })}
                    />
                    {annee === "premiere" ? "1re" : "Tle"}
                  </label>
                ))}
                <button
                  onClick={() => maj({ options: profil.options.filter((x) => x.uid !== o.uid) })}
                  aria-label={`Retirer ${cat.libelle}`}
                  style={{
                    border: "none", background: "none", cursor: "pointer",
                    color: "#94a3b8", fontSize: "18px", lineHeight: 1, padding: "0 4px",
                  }}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          {options.length < maxOptions(profil.voie) && (
            <button
              onClick={ajouterOption}
              style={{
                padding: "7px 12px", borderRadius: "8px", cursor: "pointer",
                border: "1.5px dashed #bfdbfe", background: "#eff6ff",
                color: "#1e3799", fontSize: "12px", fontWeight: 700,
              }}
            >
              {pro ? "+ Ajouter une épreuve facultative" : "+ Ajouter une option"}
            </button>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#475569" }}>
            <input
              type="checkbox"
              checked={profil.dispenseEPS}
              onChange={(e) => maj({ dispenseEPS: e.target.checked })}
            />
            Dispensé(e) d&apos;EPS
          </label>
        </div>
      </div>
    </div>
  );
}
