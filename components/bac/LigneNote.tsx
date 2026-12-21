"use client";

import type { LigneBac, NatureLigne } from "@/data/bac";

interface Props {
  ligne: LigneBac;
  note: number | null;
  onChange: (note: number | null) => void;
  couleur: string;
}

const NATURES: Record<NatureLigne, { label: string; bg: string; color: string }> = {
  cc:    { label: "Contrôle continu", bg: "#f0f9ff", color: "#0369a1" },
  ccf:   { label: "CCF",              bg: "#fefce8", color: "#854d0e" },
  ecrit: { label: "Écrit",            bg: "#eff6ff", color: "#1e40af" },
  oral:  { label: "Oral",             bg: "#f0fdf4", color: "#166534" },
  pratique: { label: "Pratique",      bg: "#fdf4ff", color: "#86198f" },
};

// Tant qu'aucune note n'est saisie, le curseur est affiché au milieu (10/20) :
// la note reste vide et n'entre dans aucun calcul avant que l'élève n'y touche.
const CURSEUR_PAR_DEFAUT = 10;

/** Couleurs d'une note sur 20 — partagées avec le panneau de rattrapage. */
export function teinteNote(note: number | null) {
  if (note === null) return { border: "#f1f5f9", bg: "#fff", color: "#94a3b8" };
  if (note < 8)      return { border: "#fde68a", bg: "#fefce8", color: "#b45309" };
  if (note < 10)     return { border: "#fdba74", bg: "#fff7ed", color: "#ea580c" };
  if (note < 14)     return { border: "#bfdbfe", bg: "#eff6ff", color: "#1e3799" };
  return               { border: "#86efac", bg: "#f0fdf4", color: "#16a34a" };
}

export function lireNote(val: string): number | null | undefined {
  if (val.trim() === "") return null;
  const n = parseFloat(val.replace(",", "."));
  if (Number.isNaN(n)) return undefined;
  return Math.min(20, Math.max(0, n));
}

export default function LigneNote({ ligne, note, onChange, couleur }: Props) {
  const saisie = note !== null;
  const teinte = teinteNote(note);
  const nature = NATURES[ligne.nature];

  function handleChange(val: string) {
    const n = lireNote(val);
    if (n !== undefined) onChange(n);
  }

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "12px",
      padding: "10px 14px", borderRadius: "12px",
      border: `1px solid ${teinte.border}`, background: teinte.bg,
      transition: "border-color .15s, background .15s",
    }}>
      {/* Coefficient */}
      <div style={{
        flexShrink: 0, width: "38px", height: "34px", borderRadius: "8px",
        background: `${couleur}18`, color: couleur,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "12px", fontWeight: 800,
      }}>
        {ligne.calcul ? "±" : "×"}{String(ligne.coefficient).replace(".", ",")}
      </div>

      {/* Libellé */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b", lineHeight: 1.35 }}>
          {ligne.libelle}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "3px", flexWrap: "wrap" }}>
          <span style={{
            fontSize: "10px", fontWeight: 600, padding: "1px 6px", borderRadius: "20px",
            background: nature.bg, color: nature.color,
          }}>
            {nature.label}
          </span>
          {ligne.detail && (
            <span style={{ fontSize: "11px", color: "#94a3b8" }}>{ligne.detail}</span>
          )}
        </div>
      </div>

      {/* Saisie */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "8px" }}>
        <div className="hidden sm:block" style={{ width: "86px" }}>
          <input
            type="range" min={0} max={20} step={0.5}
            aria-label={`${ligne.libelle} — curseur`}
            value={saisie ? note : CURSEUR_PAR_DEFAUT}
            onChange={(e) => handleChange(e.target.value)}
            style={{
              WebkitAppearance: "none", appearance: "none",
              width: "100%", height: "5px", borderRadius: "3px",
              background: saisie
                ? `linear-gradient(90deg, ${teinte.color} ${note * 5}%, #e2e8f0 ${note * 5}%)`
                : "#e2e8f0",
              outline: "none", cursor: "pointer",
            }}
          />
        </div>
        <input
          type="number" min={0} max={20} step={0.5} inputMode="decimal"
          placeholder="—"
          aria-label={`${ligne.libelle} — note sur 20`}
          value={saisie ? note : ""}
          onChange={(e) => handleChange(e.target.value)}
          style={{
            width: "60px", textAlign: "center",
            fontSize: "14px", fontWeight: 700, padding: "7px 4px",
            borderRadius: "8px",
            border: `1.5px solid ${saisie ? teinte.border : "#e2e8f0"}`,
            background: saisie ? "#fff" : "#f8fafc",
            color: saisie ? teinte.color : "#94a3b8",
            outline: "none",
          }}
        />
      </div>
    </div>
  );
}
