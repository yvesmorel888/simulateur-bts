import TestProfil from "@/components/profil/TestProfil";

export const metadata = {
  title: "Test de personnalité et d'orientation gratuit | Sully",
  description:
    "Fais un vrai test de personnalité (Big Five, 120 questions) et découvre tes intérêts professionnels, puis les formations de Sully Marseille qui s'en rapprochent. Gratuit, sans inscription : tes réponses restent sur ton appareil.",
  // Prototype : à ne pas faire référencer tant que la mise en ligne n'est pas décidée.
  robots: { index: false, follow: false },
};

export default function PageProfil() {
  return <TestProfil />;
}
