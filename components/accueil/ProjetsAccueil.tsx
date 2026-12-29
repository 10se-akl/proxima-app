import Link from "next/link";
import { IconeTelephone } from "@/components/projet/icones";
import { numeroSms } from "@/lib/messagesClient";
import { BOUTON_ICONE, BOUTON_TEXTE, OUVRE } from "@/components/ui/recettes";
import { CLASSE_BLOC, CLASSE_LIGNES, Titre } from "./BlocsCalmes";
import { infoCourte, type ChantierAccueil } from "./ChantiersAccueil";

// ============================================================
// « Mes projets » sur l'accueil, au style calme (29/12/2026) : la photo s'il
// y en a une (on reconnaît un chantier avant de lire le nom), qui, quoi, où,
// l'étape, et « Appeler ». La page Projets garde sa propre ligne
// (LigneChantier, ChantiersAccueil.tsx).
// ============================================================

/** Le point devant l'étape : vert, le client a validé ; ambre, c'est à vous de
 *  faire ; gris, rien à faire ici (on attend sa réponse, le chantier avance). */
function pointEtape(statut: string | undefined): string {
  if (statut === "accepte") return "bg-succes";
  if (statut === "devis_envoye" || statut === "en_cours" || statut === "termine") return "bg-steel";
  return "bg-alerte-orange";
}

export function ProjetsAccueil({ chantiers, total }: { chantiers: ChantierAccueil[]; total: number }) {
  if (chantiers.length === 0) return null;
  return (
    <section aria-label="Mes projets" className={CLASSE_BLOC}>
      <Titre titre="Mes projets" nombre={total}>
        <Link href="/dashboard/demandes" className={`-mr-3 ${BOUTON_TEXTE}`}>
          Voir tous
        </Link>
      </Titre>
      <ul className={CLASSE_LIGNES}>
        {chantiers.map((c) => {
          const tel = c.telephone ? numeroSms(c.telephone) : "";
          const detail = [c.quoi, c.lieu].filter(Boolean).join(" · ");
          return (
            <li key={c.id} className="flex items-center">
              <Link href={`/dashboard/demandes/${c.id}`} className={`flex min-w-0 flex-1 items-center gap-4 self-stretch py-4 pl-4 pr-2 sm:pl-5 ${OUVRE}`}>
                {c.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.photo} alt="" loading="lazy" width={56} height={56} className="h-14 w-14 shrink-0 rounded-[10px] bg-paper-warm object-cover" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block break-words text-base font-semibold text-ink">
                    {c.nom}
                    {c.urgent && <span className="ml-2 font-medium text-alerte-orange">Urgent</span>}
                  </span>
                  {detail && <span className="mt-0.5 block truncate text-sm text-steel">{detail}</span>}
                  <span className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 text-sm text-ink">
                    <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${pointEtape(c.statut)}`} />
                    {c.etape}
                    {c.info && (
                      <span className="whitespace-nowrap text-steel">
                        <span className="sr-only">Rendez-vous </span>
                        {infoCourte(c.info)}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
              {tel && (
                <a href={`tel:${tel}`} aria-label={`Appeler ${c.nom}`} title={`Appeler ${c.nom}`} className={`mr-2 sm:mr-3 ${BOUTON_ICONE}`}>
                  <IconeTelephone className="h-[22px] w-[22px]" />
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
