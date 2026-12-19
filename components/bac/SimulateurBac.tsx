"use client";

import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import {
  ProfilBac as Profil, LigneBac, BLOCS, PROFIL_DEFAUT, SERIES_TECHNO, SPECIALITES_PRO,
  construireLignes, getSerie, libelleProfil,
} from "@/data/bac";
import { NotesBac, ChoixRattrapage, calculerBac, simulerRattrapage, estSaisie, frMoyenne, frPoints } from "@/lib/calculBac";
import SimulateurNav from "@/components/SimulateurNav";
import ProfilBac from "@/components/bac/ProfilBac";
import LigneNote from "@/components/bac/LigneNote";
import ResultatBac from "@/components/bac/ResultatBac";
import RattrapageBac from "@/components/bac/RattrapageBac";
import GuideBac, { IntroBac } from "@/components/bac/GuideBac";

// ─── Sauvegarde locale et lien de partage ─────────────────────────────────────

const CLE_STOCKAGE = "sully-simulateur-bac-v1";

interface Sauvegarde {
  profil: Profil;
  notes: NotesBac;
  rattrapage: ChoixRattrapage;
}

function normaliser(brut: unknown): Sauvegarde | null {
  if (!brut || typeof brut !== "object") return null;
  const s = brut as Partial<Sauvegarde>;
  if (!s.profil || typeof s.profil !== "object") return null;
  const profil: Profil = { ...PROFIL_DEFAUT, ...s.profil, options: Array.isArray(s.profil.options) ? s.profil.options : [] };
  if (!["generale", "technologique", "professionnelle"].includes(profil.voie)) profil.voie = "generale";
  if (!SERIES_TECHNO.some((x) => x.id === profil.serieId)) profil.serieId = PROFIL_DEFAUT.serieId;
  if (!SPECIALITES_PRO.some((x) => x.id === profil.specialiteProId)) profil.specialiteProId = PROFIL_DEFAUT.specialiteProId;
  profil.coefsPerso = Object.fromEntries(
    Object.entries(profil.coefsPerso && typeof profil.coefsPerso === "object" ? profil.coefsPerso : {})
      .filter(([, v]) => typeof v === "number" && v >= 0 && v <= 20),
  );
  const nettoyer = (o: unknown): Record<string, number | null> =>
    Object.fromEntries(
      Object.entries(o && typeof o === "object" ? o : {})
        .filter(([, v]) => v === null || (typeof v === "number" && v >= 0 && v <= 20)),
    ) as Record<string, number | null>;
  return { profil, notes: nettoyer(s.notes), rattrapage: nettoyer(s.rattrapage) };
}

function encoder(s: Sauvegarde): string {
  const octets = new TextEncoder().encode(JSON.stringify(s));
  let binaire = "";
  octets.forEach((o) => { binaire += String.fromCharCode(o); });
  return btoa(binaire).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decoder(code: string): Sauvegarde | null {
  try {
    const binaire = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0));
    return normaliser(JSON.parse(new TextDecoder().decode(octets)));
  } catch {
    return null;
  }
}

function lireSauvegarde(): Sauvegarde | null {
  try {
    const hash = window.location.hash.match(/^#s=(.+)$/);
    if (hash) {
      const partagee = decoder(hash[1]);
      if (partagee) return partagee;
    }
    const brut = window.localStorage.getItem(CLE_STOCKAGE);
    return brut ? normaliser(JSON.parse(brut)) : null;
  } catch {
    return null;
  }
}

// La simulation vit hors de React (useSyncExternalStore) : le rendu statique part du
// profil par défaut, puis le navigateur bascule sur la simulation enregistrée, sans
// écart d'hydratation ni effet de synchronisation.
const SIMULATION_VIDE: Sauvegarde = { profil: PROFIL_DEFAUT, notes: {}, rattrapage: {} };
let simulation: Sauvegarde | null = null;
const abonnes = new Set<() => void>();

function lireSimulation(): Sauvegarde {
  if (!simulation) simulation = lireSauvegarde() ?? SIMULATION_VIDE;
  return simulation;
}

function ecrireSimulation(patch: Partial<Sauvegarde>) {
  simulation = { ...lireSimulation(), ...patch };
  try {
    window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(simulation));
  } catch { /* stockage indisponible : la simulation reste utilisable */ }
  abonnes.forEach((prevenir) => prevenir());
}

function abonner(prevenir: () => void) {
  abonnes.add(prevenir);
  // Un lien partagé a été lu : on retire le code de la barre d'adresse
  if (window.location.hash.startsWith("#s=")) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  return () => { abonnes.delete(prevenir); };
}

// Notes d'exemple : élève en cours de terminale (première complète, premier trimestre saisi)
// ou, en bac pro, contrôles en cours de formation passés et épreuves écrites à venir.
const NOTES_EXEMPLE: NotesBac = {
  "cc1-spe": 12.5, "cc1-hg": 11, "cc1-lva": 13.5, "cc1-lvb": 12, "cc1-sci": 10.5, "cc1-emc": 15,
  "ant-fr-ecrit": 9, "ant-fr-oral": 13, "ant-maths": 11,
  "ccT-hg": 11.5, "ccT-lva": 14, "ccT-lvb": 12.5, "ccT-sci": 11, "ccT-emc": 15,
  "pro-E31": 13, "pro-E32": 12, "pro-E33": 11.5,
  "pro-maths": 9.5, "pro-pc": 10.5, "pro-lva": 11, "pro-lvb": 12, "pro-arts": 14, "pro-eps": 15,
  "pro-projet": 14,
};

function exemplePour(lignes: LigneBac[]): NotesBac {
  return Object.fromEntries(
    lignes.filter((l) => l.id in NOTES_EXEMPLE).map((l) => [l.id, NOTES_EXEMPLE[l.id]]),
  );
}

const nombre = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

// ─── Composant racine ─────────────────────────────────────────────────────────

const carte: CSSProperties = {
  background: "#fff", borderRadius: "16px", border: "1px solid #e8eef5",
  boxShadow: "0 1px 6px rgba(0,0,0,.06)", padding: "20px",
};

function Etape({ n, texte }: { n: number | string; texte: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span style={{
        width: "22px", height: "22px", borderRadius: "50%", background: "#eff6ff", color: "#1e3799",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "12px", fontWeight: 800, flexShrink: 0,
      }}>
        {n}
      </span>
      <span style={{ fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: ".07em" }}>
        {texte}
      </span>
    </div>
  );
}

export default function SimulateurBac() {
  const { profil, notes, rattrapage: choixRattrapage } =
    useSyncExternalStore(abonner, lireSimulation, () => SIMULATION_VIDE);
  const [lienCopie, setLienCopie] = useState(false);

  const setProfil = (suivant: Profil) => ecrireSimulation({ profil: suivant });
  const setNotes = (suivantes: NotesBac) => ecrireSimulation({ notes: suivantes });
  const setChoixRattrapage = (choix: ChoixRattrapage) => ecrireSimulation({ rattrapage: choix });

  const lignes = useMemo(() => construireLignes(profil), [profil]);
  const resultat = useMemo(() => calculerBac(lignes, notes), [lignes, notes]);
  const rattrapage = useMemo(
    () => (resultat.statut === "second-groupe" ? simulerRattrapage(lignes, notes, choixRattrapage) : null),
    [resultat.statut, lignes, notes, choixRattrapage],
  );

  const techno = profil.voie === "technologique";
  const pro = profil.voie === "professionnelle";
  const couleur = techno ? getSerie(profil.serieId).couleur : pro ? "#0f766e" : "#1e3799";
  const progression = resultat.nbLignes > 0 ? Math.round((resultat.nbSaisies / resultat.nbLignes) * 100) : 0;

  function majNote(id: string, note: number | null) {
    setNotes({ ...lireSimulation().notes, [id]: note });
  }

  function reinitialiser() {
    ecrireSimulation({ notes: {}, rattrapage: {} });
  }

  async function copierLien() {
    const url = `${window.location.origin}${window.location.pathname}#s=${encoder({ profil, notes, rattrapage: choixRattrapage })}`;
    try {
      await navigator.clipboard.writeText(url);
      setLienCopie(true);
      window.setTimeout(() => setLienCopie(false), 2500);
    } catch {
      window.prompt("Copie ce lien pour retrouver ou partager ta simulation :", url);
    }
  }

  const boutonDiscret: CSSProperties = {
    fontSize: "12px", color: "#64748b", background: "none", border: "none",
    cursor: "pointer", padding: 0, textDecoration: "underline", textUnderlineOffset: "2px",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* ── En-tête ────────────────────────────────────────────────────────── */}
      <header style={{ background: "linear-gradient(135deg, #0c1f4d 0%, #1e3799 60%, #0c2461 100%)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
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
                Simulateur Bac
              </span>
              <span style={{ color: "rgba(255,255,255,.3)", fontSize: "13px", whiteSpace: "nowrap" }} className="hidden sm:inline">
                · Sully Marseille
              </span>
            </div>
            <SimulateurNav actif="bac" />
          </div>

          <div style={{ paddingBottom: "32px", paddingTop: "8px" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#93c5fd", textTransform: "uppercase", letterSpacing: ".12em", marginBottom: "6px" }}>
              Lycée Sully · Bac général, technologique et professionnel
            </div>
            <h1 style={{
              margin: 0, fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 800, color: "#fff",
              lineHeight: 1.2, letterSpacing: "-0.03em", marginBottom: "8px",
            }}>
              Vais-je avoir mon bac&nbsp;?
            </h1>
            <p style={{ color: "#bfdbfe", fontSize: "14px", margin: 0, maxWidth: "620px" }}>
              Saisis tes notes de contrôle continu et d&apos;épreuves&nbsp;: découvre ta moyenne, ta mention,
              et la note qu&apos;il te faut sur ce qui reste à passer.
            </p>
          </div>
        </div>
      </header>

      {/* ── Bandeau bêta ───────────────────────────────────────────────────── */}
      <div style={{ background: "#fefce8", borderBottom: "1px solid #fde68a", padding: "10px 0" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span style={{
            flexShrink: 0, fontSize: "11px", fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase",
            color: "#92400e", background: "#fcd34d", padding: "2px 8px", borderRadius: "20px",
          }}>
            Bêta
          </span>
          <p style={{ margin: 0, fontSize: "13px", color: "#78350f", flex: 1, lineHeight: 1.5 }}>
            Cet outil est en version bêta — les résultats sont indicatifs&nbsp;: seul ton relevé de notes officiel fait foi.{" "}
            <a
              href="mailto:contact@esully.fr?subject=Simulateur Bac — retour bêta"
              style={{ color: "#92400e", fontWeight: 700, textDecoration: "underline" }}
            >
              Vos retours sont les bienvenus&nbsp;: contact@esully.fr
            </a>
          </p>
        </div>
      </div>

      {/* ── Contenu ────────────────────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <IntroBac />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">

          {/* ── Colonne gauche : saisie ── */}
          <div className="lg:col-span-3 space-y-4">

            {/* Carte 1 — Profil */}
            <div style={carte}>
              <div style={{ marginBottom: "16px" }}><Etape n={1} texte="Mon bac" /></div>
              <ProfilBac profil={profil} onChange={setProfil} />
            </div>

            {/* Carte 2 — Notes */}
            <div style={carte}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "14px" }}>
                <Etape n={2} texte="Mes notes" />
                <div style={{ display: "flex", gap: "14px" }}>
                  {resultat.nbSaisies === 0 && (
                    <button onClick={() => setNotes(exemplePour(lignes))} style={{ ...boutonDiscret, color: "#1e3799" }}>
                      Voir un exemple
                    </button>
                  )}
                  {resultat.nbSaisies > 0 && (
                    <>
                      <button onClick={copierLien} style={{ ...boutonDiscret, color: lienCopie ? "#15803d" : "#1e3799" }}>
                        {lienCopie ? "Lien copié ✓" : "Copier le lien"}
                      </button>
                      <button onClick={reinitialiser} style={boutonDiscret}>Réinitialiser</button>
                    </>
                  )}
                </div>
              </div>

              <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 14px", lineHeight: 1.6 }}>
                Saisis les notes que tu connais et laisse vides celles qui restent à venir&nbsp;:
                le simulateur calcule la moyenne à obtenir sur le reste. Tu peux aussi estimer une note pour tester un scénario.
              </p>

              {/* Progression */}
              <div style={{ marginBottom: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={{ fontSize: "11px", color: "#64748b" }}>
                    {resultat.nbSaisies} / {resultat.nbLignes} notes renseignées
                  </span>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "#1e3799" }}>{progression}%</span>
                </div>
                <div style={{ height: "6px", borderRadius: "3px", background: "#e2e8f0", overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: "3px", background: "linear-gradient(90deg, #1e3799, #3b82f6)",
                    width: `${progression}%`, transition: "width .5s cubic-bezier(.4,0,.2,1)",
                  }} />
                </div>
              </div>

              {/* Blocs de notes */}
              <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                {BLOCS.map((bloc) => {
                  const lignesBloc = lignes.filter((l) => l.bloc === bloc.id);
                  if (lignesBloc.length === 0) return null;
                  const total = resultat.blocs[bloc.id];
                  const ecart = bloc.id === "proBonus";
                  const ecartSaisi = ecart && lignesBloc.some((l) => estSaisie(notes[l.id]));
                  return (
                    <section key={bloc.id} aria-label={bloc.titre}>
                      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "10px", marginBottom: "8px" }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em" }}>
                            {bloc.titre}
                          </h3>
                          <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "1px" }}>{bloc.sousTitre}</div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".06em" }}>
                            {ecart ? "Écart à 10" : `Coef. ${nombre(total.coef)}`}
                          </div>
                          {ecart ? (
                            <div style={{ fontSize: "13px", fontWeight: 800, color: !ecartSaisi ? "#cbd5e1" : total.points < 0 ? "#c2410c" : "#15803d" }}>
                              {!ecartSaisi ? "— pts" : `${total.points < 0 ? "−" : "+"}${frPoints(Math.abs(total.points))} pts`}
                            </div>
                          ) : (
                            <div style={{ fontSize: "13px", fontWeight: 800, color: total.moyenne !== null ? "#1e293b" : "#cbd5e1" }}>
                              {total.moyenne !== null ? `${frMoyenne(total.moyenne)} /20` : "— /20"}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        {lignesBloc.map((ligne) => {
                          const n = notes[ligne.id];
                          return (
                            <LigneNote
                              key={ligne.id}
                              ligne={ligne}
                              note={estSaisie(n) ? n : null}
                              onChange={(note) => majNote(ligne.id, note)}
                              couleur={couleur}
                            />
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>

              <p style={{ fontSize: "11px", color: "#94a3b8", marginTop: "16px", lineHeight: 1.5 }}>
                ⓘ {pro
                  ? "Coefficients du règlement d'examen de la spécialité et de l'arrêté du 17 juin 2020 (unités générales)."
                  : "Coefficients de la session 2027 (arrêtés du 16 juillet 2018 modifiés)."} Outil non officiel.
                Tes notes sont enregistrées uniquement sur cet appareil.
              </p>
            </div>

            {/* Carte 3 — Rattrapage */}
            {rattrapage && (
              <div style={{ ...carte, border: "1px solid #fdba74" }}>
                <div style={{ marginBottom: "14px" }}><Etape n={3} texte="Mon rattrapage" /></div>
                <RattrapageBac rattrapage={rattrapage} choix={choixRattrapage} onChange={setChoixRattrapage} />
              </div>
            )}
          </div>

          {/* ── Colonne droite : résultat ── */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-6 space-y-3">
              <ResultatBac resultat={resultat} />

              {/* Suite du parcours à Sully */}
              <a
                href="https://www.ltpsully.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block", textDecoration: "none", borderRadius: "14px",
                  background: "linear-gradient(135deg, #0c1f4d 0%, #1e3799 60%, #0c2461 100%)",
                  padding: "16px 18px", boxShadow: "0 4px 14px rgba(30,55,153,.3)", transition: "all .2s",
                }}
                className="hover:opacity-90 hover:shadow-lg"
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "10px", fontWeight: 700, color: "#93c5fd", textTransform: "uppercase", letterSpacing: ".1em" }}>
                    {techno && getSerie(profil.serieId).auLyceeSully ? "Le bac STMG se prépare à Sully" : pro ? "Et après le bac pro ?" : "Et après le bac ?"}
                  </span>
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "#fff", background: "rgba(255,255,255,.15)", padding: "3px 8px", borderRadius: "20px", whiteSpace: "nowrap" }}>
                    Découvrir →
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>
                  BTS, Bachelors et Mastères à Sully Marseille
                </p>
                <p style={{ margin: "5px 0 0", fontSize: "12px", color: "#bfdbfe" }}>
                  Formation initiale &amp; alternance · Marseille 6e
                </p>
              </a>

              <Link
                href="/"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px",
                  textDecoration: "none", borderRadius: "14px", background: "#fff",
                  border: "1px solid #e8eef5", padding: "12px 16px",
                }}
                className="hover:shadow-md transition-shadow"
              >
                <span style={{ fontSize: "13px", color: "#475569" }}>
                  Déjà en BTS&nbsp;? <strong style={{ color: "#1e293b" }}>Simule ton résultat au BTS</strong>
                </span>
                <span style={{ color: "#1e3799", fontWeight: 800 }}>→</span>
              </Link>
            </div>
          </div>
        </div>

        <GuideBac />
      </main>

      {/* ── Pied de page ───────────────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid #e2e8f0", background: "#fff", padding: "20px 0" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6" style={{ fontSize: "12px", color: "#94a3b8" }}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2" style={{ marginBottom: "10px" }}>
            <span>
              <strong style={{ color: "#64748b" }}>Lycée Sully</strong>
              {" · "}Simulateur Bac · {libelleProfil(profil)} · Données indicatives
            </span>
            <a
              href="https://www.ltpsully.com" target="_blank" rel="noopener noreferrer"
              style={{ color: "#94a3b8", textDecoration: "none" }}
              className="hover:text-slate-600 transition-colors"
            >
              © {new Date().getFullYear()} Sully Lycée &amp; Business School, Marseille
            </a>
          </div>
          <div style={{ textAlign: "center", paddingTop: "10px", borderTop: "1px solid #f1f5f9" }}>
            <span>Une suggestion ou une correction ?&nbsp;</span>
            <a
              href="mailto:contact@esully.fr?subject=Simulateur Bac — suggestion"
              style={{ color: "#1e3799", textDecoration: "none", fontWeight: 600 }}
              className="hover:underline"
            >
              contact@esully.fr
            </a>
            <span style={{ margin: "0 8px", color: "#cbd5e1" }}>·</span>
            <a
              href="https://www.ltpsully.com" target="_blank" rel="noopener noreferrer"
              style={{ color: "#1e3799", textDecoration: "none", fontWeight: 600 }}
              className="hover:underline"
            >
              ltpsully.com ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
