import Link from "next/link";
import { IconeTelephone } from "@/components/projet/icones";
import { numeroSms } from "@/lib/messagesClient";
import { BOUTON_ICONE, OUVRE } from "@/components/ui/recettes";

// ============================================================
// Une ligne de projet, la même sur « Aujourd'hui » et sur la page Projets :
// la photo s'il y en a une (on reconnaît un chantier avant de lire le nom),
// qui, quoi, où, l'étape, le prochain rendez-vous, et « Appeler ».
// ============================================================

export type ProjetEnLigne = {
  id: string;
  nom: string;
  quoi: string | null;
  lieu: string | null;
  etape: string;
  statut?: string;
  /** « Rendez-vous demain à 9h », ou rien. */
  info: string | null;
  telephone: string | null;
  adresse: string | null;
  /** URL signée de la première photo, valable une heure. */
  photo: string | null;
  urgent: boolean;
};

/** « Rendez-vous aujourd'hui à 14h » devient « auj. 14h », d'un seul tenant :
 *  si elle ne tient pas à côté de l'étape, la date passe entière à la ligne. */
export function infoCourte(info: string): string {
  return info.replace(/^Rendez-vous /, "").replace(/^aujourd'hui/, "auj.").replace(" à ", " ").replace(/ /g, "\u00a0");
}

/** Le point devant l'étape : vert, le client a validé ; ambre, c'est à vous de
 *  faire ; gris, rien à faire ici (on attend sa réponse, le chantier avance). */
function pointEtape(statut: string | undefined): string {
  if (statut === "accepte") return "bg-succes";
  if (statut === "devis_envoye" || statut === "en_cours" || statut === "termine") return "bg-steel";
  return "bg-alerte-orange";
}

export function LigneProjet({ p }: { p: ProjetEnLigne }) {
  const tel = p.telephone ? numeroSms(p.telephone) : "";
  const detail = [p.quoi, p.lieu].filter(Boolean).join(" · ");
  return (
    <li className="flex items-center">
      <Link href={`/dashboard/demandes/${p.id}`} className={`flex min-w-0 flex-1 items-center gap-4 self-stretch py-4 pl-4 pr-2 sm:pl-5 ${OUVRE}`}>
        {p.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photo} alt="" loading="lazy" width={56} height={56} className="h-14 w-14 shrink-0 rounded-[10px] bg-paper-warm object-cover" />
        )}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 block break-words text-base font-semibold text-ink">
            {p.nom}
            {p.urgent && <span className="ml-2 font-medium text-alerte-orange">Urgent</span>}
          </span>
          {detail && <span className="mt-0.5 block truncate text-sm text-steel">{detail}</span>}
          <span className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 text-sm text-ink">
            <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${pointEtape(p.statut)}`} />
            {p.etape}
            {p.info && (
              <span className="whitespace-nowrap text-steel">
                <span className="sr-only">Rendez-vous </span>
                {infoCourte(p.info)}
              </span>
            )}
          </span>
        </span>
      </Link>
      {tel && (
        <a href={`tel:${tel}`} aria-label={`Appeler ${p.nom}`} title={`Appeler ${p.nom}`} className={`mr-2 sm:mr-3 ${BOUTON_ICONE}`}>
          <IconeTelephone className="h-[22px] w-[22px]" />
        </a>
      )}
    </li>
  );
}
