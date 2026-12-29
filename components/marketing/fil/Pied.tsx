import Link from "@/components/marketing/fil/Lien";
import { ThemeToggle } from "@/components/ThemeToggle";

// ============================================================
// Le pied de page du site : la promesse, une seule liste de liens, et c'est
// tout. Avant, deux colonnes irrégulières et les 18 métiers occupaient plus
// d'un écran de téléphone ; les métiers ont leur page, et l'accueil les cite
// tous.
// ============================================================

export const LIENS_PIED = [
  { href: "/fonctionnalites", label: "Ce que ça fait" },
  { href: "/metiers", label: "Les métiers" },
  { href: "/comment-ca-fonctionne", label: "Comment ça marche" },
  { href: "/questions-frequentes", label: "Questions" },
  { href: "/pourquoi-compyo", label: "Pourquoi Compyo" },
  { href: "/comparatif", label: "Comparer" },
  { href: "/beta", label: "Prix et bêta" },
  { href: "/confiance", label: "Vos données" },
  { href: "/a-propos", label: "Qui est derrière" },
  { href: "/installer", label: "Installer" },
  { href: "/contact", label: "Contact" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/politique-de-confidentialite", label: "Confidentialité" },
  { href: "/cgu", label: "CGU" },
];

export function Pied() {
  return (
    <footer className="fil-pied">
      <div className="fil-cadre">
        <p className="fil-pied-promesse">
          <span>Le client écrit. </span>
          <span>Compyo prépare. </span>
          <span>Vous envoyez.</span>
        </p>
        <nav aria-label="Toutes les pages">
          <ul>
            {LIENS_PIED.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="fil-pied-fin">
          <p>Les exemples du site sont inventés, les écrans sont ceux de l’application.</p>
          <ThemeToggle className="fil-theme" />
        </div>
      </div>
    </footer>
  );
}
