import SimulateurBac from "@/components/bac/SimulateurBac";

export const metadata = {
  title: "Simulateur Bac 2027 — Vais-je avoir mon bac ? | Sully",
  description:
    "Calcule ta note au bac général, technologique ou professionnel avec les coefficients 2027 : moyenne, mention, note à viser sur les épreuves restantes et simulation du rattrapage. Outil gratuit par Sully Marseille.",
};

export default function PageBac() {
  return <SimulateurBac />;
}
