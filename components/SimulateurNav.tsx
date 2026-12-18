import Link from "next/link";

const ONGLETS = [
  { id: "bac", label: "Bac", href: "/bac" },
  { id: "bts", label: "BTS", href: "/" },
] as const;

/** Bascule entre les deux simulateurs, affichée dans l'en-tête de chaque page. */
export default function SimulateurNav({ actif }: { actif: "bac" | "bts" }) {
  return (
    <nav
      aria-label="Choix du simulateur"
      style={{
        display: "inline-flex", gap: "2px", padding: "3px",
        borderRadius: "10px", background: "rgba(255,255,255,.1)",
      }}
    >
      {ONGLETS.map((o) => {
        const estActif = o.id === actif;
        return (
          <Link
            key={o.id}
            href={o.href}
            aria-current={estActif ? "page" : undefined}
            style={{
              padding: "5px 14px", borderRadius: "8px",
              fontSize: "12px", fontWeight: 700, textDecoration: "none",
              background: estActif ? "#fff" : "transparent",
              color: estActif ? "#1e3799" : "rgba(255,255,255,.75)",
              transition: "all .18s",
            }}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
