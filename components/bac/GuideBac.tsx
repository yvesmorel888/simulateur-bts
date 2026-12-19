import type { CSSProperties, ReactNode } from "react";
import { COEF, COEF_PRO, SPECIALITES_PRO } from "@/data/bac";

const NB_PRO = SPECIALITES_PRO.filter((s) => !s.generique).length;

const p: CSSProperties = { fontSize: "14px", color: "#475569", lineHeight: 1.7, margin: "0 0 10px" };
const fort: CSSProperties = { color: "#1e293b", fontWeight: 700 };
const carte: CSSProperties = {
  background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
  boxShadow: "0 1px 6px rgba(0,0,0,.06)",
};
const th: CSSProperties = {
  textAlign: "left", fontSize: "11px", fontWeight: 700, color: "#64748b",
  textTransform: "uppercase", letterSpacing: ".06em", padding: "8px 10px",
  borderBottom: "1px solid #e2e8f0",
};
const td: CSSProperties = { fontSize: "13px", color: "#334155", padding: "8px 10px", borderBottom: "1px solid #f1f5f9" };
const tdNum: CSSProperties = { ...td, textAlign: "center", fontWeight: 700, color: "#1e3799", width: "92px" };

// ─── Introduction ─────────────────────────────────────────────────────────────

export function IntroBac() {
  return (
    <section style={{ ...carte, padding: "28px 28px 24px", marginBottom: "24px" }}>
      <div style={{
        display: "inline-flex", alignItems: "center", gap: "6px",
        background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "20px",
        padding: "4px 12px", fontSize: "11px", fontWeight: 700, color: "#1e3799",
        textTransform: "uppercase", letterSpacing: ".08em", marginBottom: "14px",
      }}>
        Session 2027 · nouveaux coefficients
      </div>

      <h2 style={{
        fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 800, color: "#0f172a",
        letterSpacing: "-0.03em", lineHeight: 1.25, margin: "0 0 14px",
      }}>
        Le simulateur de notes du bac général, technologique et professionnel de{" "}
        <span style={{ color: "#1e3799" }}>Sully Marseille</span>
      </h2>

      <p style={{ ...p, marginBottom: "14px" }}>
        Contrôle continu, épreuves anticipées de français et de mathématiques, philosophie, spécialités,
        Grand oral — ou, en bac pro, épreuves professionnelles, unités générales et projet&nbsp;: saisis ce que tu as
        déjà, estime le reste, et vois tout de suite où tu en es.
        Le simulateur applique les <strong style={fort}>coefficients de la session 2027</strong>{" "}et va
        plus loin qu&apos;un simple calcul de moyenne&nbsp;:
      </p>

      <ul style={{ margin: "0", padding: 0, listStyle: "none", display: "grid", gap: "8px" }} className="grid-cols-1 sm:grid-cols-2">
        {[
          ["🎯", "La note à viser", "sur les épreuves qui restent, pour le bac et pour chaque mention."],
          ["📊", "Tes points acquis", "et ceux qu'il te reste à gagner, mis à jour à chaque note."],
          ["🛟", "Le rattrapage simulé", "quelles matières repasser à l'oral, et avec quelle note."],
          ["💾", "Rien à créer", "pas de compte : tes notes restent enregistrées sur ton appareil."],
        ].map(([icone, titre, texte]) => (
          <li key={titre} style={{
            display: "flex", gap: "10px", alignItems: "flex-start",
            padding: "10px 12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e2e8f0",
          }}>
            <span style={{ fontSize: "18px", lineHeight: 1.2 }}>{icone}</span>
            <span style={{ fontSize: "13px", color: "#64748b", lineHeight: 1.5 }}>
              <strong style={fort}>{titre}</strong> {texte}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ─── Guide pédagogique ────────────────────────────────────────────────────────

const LIGNES_COEF: [string, number | string, number | string][] = [
  ["Français — écrit (première)", COEF.francaisEcrit, COEF.francaisEcrit],
  ["Français — oral (première)", COEF.francaisOral, COEF.francaisOral],
  ["Mathématiques — épreuve anticipée (première)", COEF.mathsAnticipees, COEF.mathsAnticipees],
  ["Philosophie", COEF.philosophie.generale, COEF.philosophie.technologique],
  ["Spécialité n° 1", COEF.specialite, COEF.specialite],
  ["Spécialité n° 2", COEF.specialite, COEF.specialite],
  ["Grand oral", COEF.grandOral.generale, COEF.grandOral.technologique],
];

const LIGNES_CC: [string, string][] = [
  ["Spécialité suivie uniquement en première", `${COEF.speAbandonnee}`],
  ["Histoire-géographie", "3 + 3"],
  ["Langue vivante A", "3 + 3"],
  ["Langue vivante B", "3 + 3"],
  ["Enseignement scientifique (général) / Mathématiques (technologique)", "3 + 3"],
  ["Éducation physique et sportive (terminale)", `${COEF.eps}`],
  ["Enseignement moral et civique", "1 + 1"],
];

const virgule = (n: number) => String(n).replace(".", ",");

const LIGNES_PRO: [string, string][] = [
  ["Français", virgule(COEF_PRO.francais)],
  ["Histoire-géographie et enseignement moral et civique", virgule(COEF_PRO.histoireGeo)],
  ["Mathématiques", "1 à 1,5"],
  ["Physique-chimie (spécialités industrielles, soins, esthétique, coiffure…)", "1,5"],
  ["Langue vivante A (coefficient 3 en cuisine et en CSR)", `${COEF_PRO.langue}`],
  ["Langue vivante B (spécialités tertiaires)", `${COEF_PRO.langue}`],
  ["Économie-droit ou économie-gestion (remplacée par une gestion appliquée en hôtellerie-restauration et en boulangerie)", virgule(COEF_PRO.economie)],
  ["Prévention-santé-environnement", virgule(COEF_PRO.pse)],
  ["Arts appliqués et cultures artistiques", virgule(COEF_PRO.arts)],
  ["Éducation physique et sportive", virgule(COEF_PRO.eps)],
];

const SECTIONS: { titre: string; contenu: ReactNode }[] = [
  {
    titre: "1. Bac général et technologique : 40 % de contrôle continu, 60 % d'épreuves",
    contenu: (
      <div>
        <p style={p}>
          Le bac général ou technologique se joue sur <strong style={fort}>100 coefficients</strong>&nbsp;: 40 viennent de tes bulletins de première
          et de terminale, 60 des épreuves nationales. Chaque note est multipliée par son coefficient&nbsp;;
          il faut <strong style={fort}>1 000 points sur 2 000</strong>{" "}pour être admis.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "14px" }}>
            <thead>
              <tr><th style={th}>Épreuves (60)</th><th style={{ ...th, textAlign: "center" }}>Général</th><th style={{ ...th, textAlign: "center" }}>Techno</th></tr>
            </thead>
            <tbody>
              {LIGNES_COEF.map(([lib, g, t]) => (
                <tr key={lib}><td style={td}>{lib}</td><td style={tdNum}>{g}</td><td style={tdNum}>{t}</td></tr>
              ))}
            </tbody>
          </table>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr><th style={th}>Contrôle continu (40)</th><th style={{ ...th, textAlign: "center" }}>1re + Tle</th></tr>
            </thead>
            <tbody>
              {LIGNES_CC.map(([lib, c]) => (
                <tr key={lib}><td style={td}>{lib}</td><td style={tdNum}>{c}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    ),
  },
  {
    titre: "2. Ce qui change à la session 2027",
    contenu: (
      <div>
        <p style={p}>
          Une <strong style={fort}>épreuve anticipée de mathématiques</strong>{" "}(coefficient 2) est passée en fin de première,
          par tous les élèves des voies générale et technologique. En contrepartie, le{" "}
          <strong style={fort}>Grand oral</strong>{" "}passe de 10 à 8 en voie générale et de 14 à 12 en voie technologique.
          Le total reste à 100.
        </p>
        <p style={{ ...p, margin: 0 }}>
          Beaucoup de simulateurs en ligne affichent encore les anciens coefficients&nbsp;: vérifie toujours la session visée.
        </p>
      </div>
    ),
  },
  {
    titre: "3. Les options : un bonus… ou un malus",
    contenu: (
      <p style={{ ...p, margin: 0 }}>
        Chaque enseignement optionnel compte <strong style={fort}>coefficient 2 par année suivie</strong>, et ces coefficients
        s&apos;ajoutent aux 100 coefficients communs (jusqu&apos;à 114 au maximum en voie générale).
        Une option au-dessus de ta moyenne la tire vers le haut, une option en dessous la fait baisser&nbsp;:
        l&apos;ancien système où seuls les points au-dessus de 10 comptaient n&apos;existe plus, y compris pour le latin et le grec.
      </p>
    ),
  },
  {
    titre: "4. Les mentions",
    contenu: (
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {[
          { mention: "Assez bien ⭐", seuil: "12/20", color: "#1e40af", bg: "#eff6ff", border: "#93c5fd" },
          { mention: "Bien 🌟", seuil: "14/20", color: "#166534", bg: "#f0fdf4", border: "#6ee7b7" },
          { mention: "Très bien 🏆", seuil: "16/20", color: "#854d0e", bg: "#fefce8", border: "#fcd34d" },
          { mention: "Très bien avec les félicitations du jury 👑", seuil: "18/20", color: "#86198f", bg: "#fdf4ff", border: "#f0abfc" },
        ].map(({ mention, seuil, color, bg, border }) => (
          <div key={mention} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px",
            padding: "10px 14px", borderRadius: "8px", background: bg, border: `1px solid ${border}`,
          }}>
            <span style={{ fontSize: "14px", fontWeight: 700, color }}>{mention}</span>
            <span style={{ fontSize: "13px", color, fontWeight: 600, flexShrink: 0 }}>≥ {seuil}</span>
          </div>
        ))}
        <p style={{ ...p, margin: "4px 0 0", fontSize: "13px" }}>
          Les mentions sont attribuées à l&apos;issue du premier groupe d&apos;épreuves uniquement&nbsp;: un bac obtenu au
          rattrapage est toujours sans mention.
        </p>
      </div>
    ),
  },
  {
    titre: "5. Le rattrapage en voie générale et technologique",
    contenu: (
      <div>
        <p style={p}>
          Avec une moyenne <strong style={fort}>d&apos;au moins 8 et inférieure à 10</strong>, tu passes deux oraux de contrôle
          au maximum, dans les matières de tes épreuves écrites&nbsp;: français, mathématiques anticipées, philosophie
          ou enseignements de spécialité.
        </p>
        <p style={{ ...p, margin: 0 }}>
          Pour chaque matière repassée, <strong style={fort}>seule la meilleure des deux notes</strong>{" "}est gardée, avec
          le même coefficient&nbsp;: tu ne peux pas perdre de points. En dessous de 8, le candidat est ajourné.
          Le simulateur t&apos;indique les matières les plus rentables à repasser.
        </p>
      </div>
    ),
  },
  {
    titre: "6. Le bac professionnel : une grille par spécialité",
    contenu: (
      <div>
        <p style={p}>
          En bac pro, il n&apos;y a pas de contrôle continu sur bulletins&nbsp;: tout repose sur des épreuves, passées en
          contrôle en cours de formation (CCF) ou en fin d&apos;année. Les <strong style={fort}>épreuves professionnelles</strong>{" "}
          (E2 et E3) dépendent de ta spécialité&nbsp;; les unités générales sont les mêmes pour tous. Le total des
          coefficients varie d&apos;une spécialité à l&apos;autre — souvent entre 25 et 31 — et il faut 10 de moyenne pour être admis.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "14px" }}>
            <thead>
              <tr><th style={th}>Unités générales du bac pro</th><th style={{ ...th, textAlign: "center" }}>Coef.</th></tr>
            </thead>
            <tbody>
              {LIGNES_PRO.map(([lib, c]) => (
                <tr key={lib}><td style={td}>{lib}</td><td style={tdNum}>{c}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={p}>
          <strong style={fort}>Le projet</strong>{" "}(qui a remplacé le chef-d&apos;œuvre) ne s&apos;ajoute pas aux coefficients&nbsp;:
          seul l&apos;écart entre ta note et 10 compte, multiplié par 2. Avec 15, tu gagnes 10 points&nbsp;; avec 8, tu en perds 4.
          Les <strong style={fort}>épreuves facultatives</strong>{" "}(deux au maximum) ne peuvent que rapporter&nbsp;: seuls les
          points au-dessus de 10 sont ajoutés.
        </p>
        <p style={p}>
          <strong style={fort}>Le rattrapage</strong>{" "}s&apos;appelle l&apos;épreuve de contrôle. Deux conditions&nbsp;: une moyenne
          générale d&apos;au moins 8 et inférieure à 10, <strong style={fort}>et 10 de moyenne aux épreuves professionnelles</strong>{" "}
          (les mathématiques, la physique-chimie, l&apos;économie-gestion ou l&apos;économie-droit et la PSE n&apos;entrent pas dans ce calcul). Tu passes alors deux
          oraux de 15 minutes&nbsp;: l&apos;un en mathématiques, physique-chimie, économie ou PSE, l&apos;autre en français ou en
          histoire-géographie-EMC. Pour chacun, la meilleure des deux notes est gardée.
        </p>
        <p style={{ ...p, margin: 0 }}>
          Les mentions sont les mêmes qu&apos;en voie générale et technologique, félicitations du jury comprises depuis 2024.
          Si ta spécialité n&apos;est pas dans la liste, choisis «&nbsp;Autre spécialité&nbsp;» et saisis les coefficients
          indiqués sur ta convocation.
        </p>
      </div>
    ),
  },
];

export default function GuideBac() {
  return (
    <section style={{ marginTop: "40px" }}>
      <div style={{ marginBottom: "20px" }}>
        <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: "6px" }}>
          Ressource pédagogique
        </div>
        <h2 style={{
          fontSize: "clamp(18px, 3vw, 22px)", fontWeight: 800, color: "#0f172a",
          letterSpacing: "-0.03em", lineHeight: 1.2, margin: "0 0 8px",
        }}>
          Comment est calculée la note du bac&nbsp;?
        </h2>
        <p style={{ ...p, margin: 0, color: "#64748b" }}>
          Les règles du baccalauréat général, technologique et professionnel, résumées par les équipes du{" "}
          <strong style={{ color: "#475569" }}>Lycée Sully à Marseille</strong>.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {SECTIONS.map(({ titre, contenu }) => (
          <div key={titre} style={{ ...carte, padding: "20px 22px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a", margin: "0 0 12px", letterSpacing: "-0.01em" }}>
              {titre}
            </h3>
            {contenu}
          </div>
        ))}

        {/* Sources et limites */}
        <div style={{ borderRadius: "16px", padding: "18px 22px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <h3 style={{ fontSize: "13px", fontWeight: 800, color: "#334155", margin: "0 0 8px" }}>
            Sources et limites de l&apos;outil
          </h3>
          <p style={{ ...p, fontSize: "13px" }}>
            Coefficients vérifiés en décembre 2026 d&apos;après les arrêtés du 16 juillet 2018 modifiés et les Bulletins
            officiels de l&apos;Éducation nationale&nbsp;:{" "}
            <a href="https://www.education.gouv.fr/reussir-au-lycee/comment-calculer-votre-note-au-baccalaureat-325511" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799" }}>calcul de la note du bac</a>,{" "}
            <a href="https://www.education.gouv.fr/bo/2025/Hebdo24/MENE2515469N" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799" }}>épreuve anticipée de mathématiques</a>,{" "}
            <a href="https://eduscol.education.gouv.fr/5676/le-controle-continu-des-candidats-scolaires-au-baccalaureat-general-ou-technologique" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799" }}>contrôle continu</a>.
          </p>
          <p style={{ ...p, fontSize: "13px" }}>
            Bac professionnel&nbsp;: règlement d&apos;examen de chaque spécialité,{" "}
            <a href="https://www.legifrance.gouv.fr/loda/id/JORFTEXT000042080678" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799" }}>arrêté du 17 juin 2020</a>{" "}
            (unités générales),{" "}
            <a href="https://www.education.gouv.fr/bo/2024/Hebdo28/MENE2416916C" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799" }}>circulaire du 2 juillet 2024</a>{" "}
            (projet) et{" "}
            <a href="https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044376609" target="_blank" rel="noopener noreferrer" style={{ color: "#1e3799" }}>arrêté du 25 novembre 2021</a>{" "}
            (épreuve de contrôle). Les grilles des {NB_PRO} spécialités proposées ont été relevées en décembre 2026 sur les
            annexes des arrêtés de création&nbsp;; une spécialité rénovée entre-temps peut avoir changé de coefficients.
          </p>
          <p style={{ ...p, fontSize: "13px", margin: 0 }}>
            Le simulateur concerne les candidats scolaires (et, en bac pro, les apprentis). Il ne couvre pas la série STAV
            ni les bacs professionnels agricoles, les sections internationales, les candidats individuels ou les
            redoublants conservant d&apos;anciennes notes.
            Le jury reste souverain&nbsp;: seul le relevé de notes officiel fait foi.
          </p>
        </div>
      </div>
    </section>
  );
}
