import Link from "@/components/marketing/fil/Lien";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LIENS_PIED } from "@/components/marketing/fil/Pied";

/** Le pied de page du style calme : la promesse, les liens, et c'est tout. */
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
