import Link from "next/link";
import { BOUTON_TEXTE } from "@/components/ui/recettes";
import { CLASSE_BLOC, CLASSE_LIGNES, Titre } from "./Blocs";
import { LigneProjet, type ProjetEnLigne } from "./LigneProjet";

/** « Mes projets » sur l'accueil : les plus récemment touchés. */
export function ProjetsAccueil({ chantiers, total }: { chantiers: ProjetEnLigne[]; total: number }) {
  if (chantiers.length === 0) return null;
  return (
    <section aria-label="Mes projets" className={CLASSE_BLOC}>
      <Titre titre="Mes projets" nombre={total}>
        <Link href="/dashboard/demandes" className={`-mr-3 ${BOUTON_TEXTE}`}>
          Voir tous
        </Link>
      </Titre>
      <ul className={CLASSE_LIGNES}>
        {chantiers.map((p) => (
          <LigneProjet key={p.id} p={p} />
        ))}
      </ul>
    </section>
  );
}
