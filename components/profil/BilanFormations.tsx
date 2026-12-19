"use client";

import type { CSSProperties } from "react";
import { ORDRE_RIASEC, TYPES_RIASEC, type TypeRiasec } from "@/data/interets";
import {
  LIBELLES_ACCES, LIBELLES_FAMILLE, type Modalite, type NiveauEtudes,
} from "@/data/formationsSully";
import { METIERS_ONET } from "@/data/onetInterets";
import { correspondances, type Correspondance, type ProfilInterets, type Proximite } from "@/lib/calculProfil";

export type ChoixModalite = Modalite | "indifferent";

interface Props {
  profil: ProfilInterets;
  niveau: NiveauEtudes | null;
  modalite: ChoixModalite;
  personnaliteFaite: boolean;
  onNiveau: (niveau: NiveauEtudes) => void;
  onModalite: (modalite: ChoixModalite) => void;
  onPersonnalite: () => void;
}

const carte: CSSProperties = {
  background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
  boxShadow: "0 1px 6px rgba(0,0,0,.06)", padding: "20px",
};

const titreSection: CSSProperties = {
  fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: ".07em",
};

const PROXIMITES: Record<Proximite, { libelle: string; fond: string; texte: string }> = {
  "tres-proche": { libelle: "Très proche de tes intérêts", fond: "#dcfce7", texte: "#166534" },
  proche: { libelle: "Proche de tes intérêts", fond: "#eff6ff", texte: "#1e3799" },
  partielle: { libelle: "Correspondance partielle", fond: "#fef3c7", texte: "#92400e" },
  eloignee: { libelle: "Éloignée de tes intérêts", fond: "#f1f5f9", texte: "#475569" },
};

const NIVEAUX: { id: NiveauEtudes; libelle: string }[] = [
  { id: "bac", libelle: "Bac (obtenu ou en cours)" },
  { id: "bac+2", libelle: "Bac+2" },
  { id: "bac+3", libelle: "Bac+3 ou plus" },
];

const MODALITES: { id: ChoixModalite; libelle: string }[] = [
  { id: "indifferent", libelle: "Peu importe" },
  { id: "initial", libelle: "Formation initiale" },
  { id: "alternance", libelle: "Alternance" },
];

/** Filières vers lesquelles oriente un type dominant que les formations de Sully ne couvrent pas. */
const AILLEURS: Partial<Record<TypeRiasec, string>> = {
  R: "les métiers techniques, de l'industrie, du bâtiment ou du transport",
  I: "les sciences, la santé, l'informatique ou la recherche",
  A: "les arts, le design, l'audiovisuel ou les métiers de l'écrit",
  S: "le social, le soin, l'éducation ou l'animation",
};

function Segment<T extends string>({
  options, valeur, onChange, legende,
}: { options: { id: T; libelle: string }[]; valeur: T | null; onChange: (v: T) => void; legende: string }) {
  return (
    <div role="radiogroup" aria-label={legende} style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
      {options.map((o) => {
        const actif = o.id === valeur;
        return (
          <button
            key={o.id} type="button" role="radio" aria-checked={actif} onClick={() => onChange(o.id)}
            style={{
              fontSize: "13px", fontWeight: 700, borderRadius: "10px", padding: "9px 13px", cursor: "pointer",
              border: actif ? "2px solid #1e3799" : "1px solid #dbe3ee",
              background: actif ? "#1e3799" : "#fff", color: actif ? "#fff" : "#334155",
            }}
          >
            {o.libelle}
          </button>
        );
      })}
    </div>
  );
}

function CarteFormation({ c }: { c: Correspondance }) {
  const p = PROXIMITES[c.proximite];
  const f = c.formation;
  return (
    <li style={{ border: "1px solid #e8eef5", borderRadius: "14px", padding: "14px 16px", background: "#fff" }} className="profil-bloc">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
        <span style={{ fontSize: "11px", fontWeight: 800, padding: "3px 9px", borderRadius: "20px", background: p.fond, color: p.texte }}>
          {p.libelle}
        </span>
        <span style={{ fontSize: "11px", color: "#94a3b8" }}>
          {LIBELLES_FAMILLE[f.famille]} · {f.duree} · {LIBELLES_ACCES[f.acces]}
        </span>
      </div>
      <div style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em", lineHeight: 1.35 }}>{f.nom}</div>
      <div style={{ fontSize: "13px", color: "#475569", marginTop: "4px", lineHeight: 1.5 }}>
        Métiers visés&nbsp;: {f.metiers}.
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px", marginTop: "10px" }}>
        <span style={{ fontSize: "12px", color: "#64748b" }}>
          {f.modalites.includes("initial") && f.modalites.includes("alternance")
            ? "Formation initiale ou alternance"
            : f.modalites[0] === "initial" ? "Formation initiale" : "Alternance"}
        </span>
        <a
          href={f.lien} target="_blank" rel="noopener noreferrer"
          style={{ fontSize: "13px", fontWeight: 700, color: "#1e3799", textDecoration: "none" }}
          className="hover:underline"
        >
          Voir la formation ↗
        </a>
      </div>
    </li>
  );
}

export default function BilanFormations({
  profil, niveau, modalite, personnaliteFaite, onNiveau, onModalite, onPersonnalite,
}: Props) {
  const toutes = correspondances(profil.scores);
  const accessibles = niveau
    ? toutes.filter((c) => c.formation.acces === niveau && (modalite === "indifferent" || c.formation.modalites.includes(modalite)))
    : [];
  const retenues = accessibles.filter((c) => c.proximite !== "eloignee");
  // On met en avant les trois plus proches ; les autres restent consultables dans la liste complète.
  const principales = retenues.slice(0, 3);
  const suivantes = toutes.filter((c) => !principales.includes(c));
  const dominant = profil.code[0];
  const ailleurs = AILLEURS[dominant];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* ── Profil d'intérêts ── */}
      <div style={carte}>
        <h2 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em" }}>
          Tes intérêts professionnels
        </h2>
        <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#475569", lineHeight: 1.6 }}>
          Le modèle RIASEC de John Holland distingue six grands types d&apos;intérêts. Voici ton score pour chacun, de 0 à 20.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
          {ORDRE_RIASEC.map((t) => {
            const info = TYPES_RIASEC[t];
            const fort = profil.code.includes(t) && !profil.indifferencie;
            return (
              <div key={t} style={{ display: "grid", gridTemplateColumns: "112px 1fr 26px", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "13px", fontWeight: fort ? 800 : 500, color: fort ? "#0f172a" : "#64748b" }}>{info.nom}</span>
                <div
                  role="img" aria-label={`${info.nom} : ${profil.scores[t]} sur 20`}
                  style={{ height: "10px", borderRadius: "5px", background: "#e2e8f0", overflow: "hidden" }}
                >
                  <div style={{ height: "100%", width: `${(profil.scores[t] / 20) * 100}%`, borderRadius: "5px", background: info.couleur, opacity: fort ? 1 : 0.45 }} />
                </div>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b", textAlign: "right" }}>{profil.scores[t]}</span>
              </div>
            );
          })}
        </div>

        {profil.indifferencie ? (
          <p style={{ margin: "16px 0 0", fontSize: "14px", color: "#1e293b", lineHeight: 1.6, padding: "12px 14px", borderRadius: "12px", background: "#fef3c7" }}>
            Tes six scores sont très proches&nbsp;: tes réponses ne dégagent pas de préférence nette.
            Le rapprochement avec les formations n&apos;est donc pas fiable. Tu peux refaire cette partie en te demandant,
            pour chaque activité, si tu aurais vraiment envie de la faire.
          </p>
        ) : (
          <div style={{ marginTop: "16px" }}>
            <div style={{ ...titreSection, marginBottom: "8px" }}>
              Tes trois types dominants&nbsp;: {profil.code.join(" · ")}
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {profil.code.map((t) => (
                <li key={t} style={{ display: "flex", gap: "10px", fontSize: "14px", color: "#1e293b", lineHeight: 1.5 }}>
                  <span aria-hidden style={{
                    width: "24px", height: "24px", borderRadius: "7px", flexShrink: 0, background: TYPES_RIASEC[t].couleur, color: "#fff",
                    fontSize: "12px", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{t}</span>
                  <span><strong>{TYPES_RIASEC[t].nom}.</strong>{" "}{TYPES_RIASEC[t].description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ── Situation ── */}
      <div style={carte} className="profil-ecran-seul">
        <div style={{ ...titreSection, marginBottom: "10px" }}>Ton niveau d&apos;études</div>
        <Segment options={NIVEAUX} valeur={niveau} onChange={onNiveau} legende="Ton niveau d'études" />
        <div style={{ ...titreSection, margin: "16px 0 10px" }}>Le rythme qui t&apos;intéresse</div>
        <Segment options={MODALITES} valeur={modalite} onChange={onModalite} legende="Le rythme qui t'intéresse" />
      </div>

      {/* ── Formations ── */}
      {niveau && (
        <div style={carte}>
          <h2 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em" }}>
            Les formations de Sully et ton profil
          </h2>

          {retenues.length > 0 ? (
            <>
              <p style={{ margin: "0 0 14px", fontSize: "14px", color: "#475569", lineHeight: 1.6 }}>
                {principales.length === 1
                  ? "Parmi les formations accessibles avec ton niveau, voici celle qui se rapproche de tes intérêts."
                  : `Parmi les formations accessibles avec ton niveau, voici les ${principales.length} plus proches de tes intérêts.`}
              </p>
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                {principales.map((c) => <CarteFormation key={c.formation.id} c={c} />)}
              </ul>
            </>
          ) : (
            <div style={{ padding: "14px 16px", borderRadius: "12px", background: "#f8fafc", border: "1px solid #e8eef5" }}>
              <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#0f172a", lineHeight: 1.5 }}>
                {accessibles.length === 0
                  ? "Sully ne propose pas de formation à ce niveau avec ce rythme."
                  : "Aucune formation de Sully accessible avec ton niveau ne se rapproche de tes intérêts."}
              </p>
              {accessibles.length > 0 && (
                <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#475569", lineHeight: 1.6 }}>
                  Sully forme aux métiers du commerce, de la gestion, des ressources humaines, de l&apos;immobilier, de la banque
                  et de l&apos;assurance.{" "}
                  {ailleurs
                    ? `Ton type dominant, ${TYPES_RIASEC[dominant].nom.toLowerCase()}, oriente plutôt vers ${ailleurs}. `
                    : ""}
                  Mieux vaut te le dire&nbsp;: un conseiller d&apos;orientation ou le site de l&apos;Onisep t&apos;aideront à explorer ces pistes.
                </p>
              )}
            </div>
          )}

          <details style={{ marginTop: "16px" }} className="profil-details">
            <summary style={{ fontSize: "13px", fontWeight: 700, color: "#1e3799", cursor: "pointer" }}>
              {principales.length > 0 ? `Les ${suivantes.length} autres formations` : `Les ${suivantes.length} formations`} de Sully,
              de la plus proche à la plus éloignée
            </summary>
            <ul style={{ margin: "12px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
              {suivantes.map((c) => <CarteFormation key={c.formation.id} c={c} />)}
            </ul>
          </details>
        </div>
      )}

      {/* ── Méthode ── */}
      <details style={{ ...carte, background: "#f8fafc" }} className="profil-details">
        <summary style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b", cursor: "pointer" }}>
          Comment ce rapprochement est calculé
        </summary>
        <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.65, marginTop: "10px" }}>
          <p style={{ margin: "0 0 8px" }}>
            Chaque formation prépare à des métiers. Pour chacun de ces métiers, la base publique O*NET du ministère du Travail
            des États-Unis publie un profil d&apos;intérêts sur les six types RIASEC. Le profil d&apos;une formation est la moyenne
            des profils de ses métiers.
          </p>
          <p style={{ margin: "0 0 8px" }}>
            La proximité est la corrélation entre tes six scores et ce profil&nbsp;: très proche à partir de 0,70,
            proche à partir de 0,40, partielle à partir de 0,10, éloignée en dessous. Ta personnalité n&apos;entre pas dans ce calcul.
          </p>
          <p style={{ margin: "0 0 8px" }}>
            Le choix des métiers rattachés à chaque formation est fait par Sully, d&apos;après les débouchés de la formation&nbsp;:
          </p>
          <ul style={{ margin: 0, paddingLeft: "18px" }}>
            {toutes.map((c) => (
              <li key={c.formation.id} style={{ marginBottom: "3px" }}>
                <strong style={{ color: "#1e293b" }}>{c.formation.nom}</strong>{" "}
                ({c.r.toFixed(2).replace(".", ",")})&nbsp;: {c.formation.onet.map((code) => METIERS_ONET[code].titre).join(" ; ")}
              </li>
            ))}
          </ul>
        </div>
      </details>

      {!personnaliteFaite && (
        <button
          type="button" onClick={onPersonnalite} className="profil-ecran-seul"
          style={{
            textAlign: "left", cursor: "pointer", borderRadius: "14px", background: "#fff",
            border: "1px solid #e8eef5", padding: "14px 16px", fontSize: "14px", color: "#475569",
          }}
        >
          Envie d&apos;aller plus loin&nbsp;?{" "}
          <strong style={{ color: "#1e293b" }}>Fais aussi le test de personnalité (120 questions, 10 à 15 minutes) →</strong>
        </button>
      )}
    </div>
  );
}
