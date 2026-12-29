import Link from "./Lien";
import { ThemeToggle } from "@/components/ThemeToggle";

const LIENS_PIED = [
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

/** Le pied de page : la promesse, une seule liste de liens, et c'est tout.
 *  Les métiers ont leur page, et l'accueil les cite tous. */
export function Pied() {
  return (
    <footer className="k-pied">
      <div className="k-cadre">
        <p className="k-pied-promesse">Le client écrit. Compyo prépare. Vous envoyez.</p>
        <nav aria-label="Toutes les pages">
          <ul>
            {LIENS_PIED.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="k-pied-fin">
          <p>Les exemples du site sont inventés, les écrans sont ceux de l’application.</p>
          <ThemeToggle className="k-theme" />
        </div>
      </div>
    </footer>
  );
}
