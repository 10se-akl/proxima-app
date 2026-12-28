import Link from "next/link";
import type { ReactNode } from "react";
import type { CouleurPastille } from "@/components/ui/Pastille";
import { IconeLieu, IconeMessage, IconeTelephone } from "@/components/projet/icones";
import { numeroSms, numeroWhatsApp } from "@/lib/messagesClient";
import { CLASSE_CARTE_BLOC, CLASSE_GROUPE, TON_BULLE, TitreBloc, type Ton } from "./Blocs";
import { Priorite } from "@/components/ui/Priorite";
import { BOUTON_TEXTE, BULLE } from "@/components/ui/recettes";

// ============================================================
// « Mes projets » sur l'accueil (refonte visuelle 04/10, maquette d'Axel).
//
// Les chantiers en cours, les plus récemment touchés d'abord : la photo
// (on reconnaît un chantier avant de lire le nom), qui, quoi, où, l'étape
// en couleur, le prochain rendez-vous, et trois gestes à portée : appeler,
// écrire sur WhatsApp, y aller. Écrire ouvre seulement la conversation :
// aucun message ne part sans que l'artisan l'écrive et l'envoie lui-même.
// ============================================================

export type ChantierAccueil = {
  id: string;
  nom: string;
  quoi: string | null;
  lieu: string | null;
  etape: string;
  couleur: CouleurPastille;
  /** Design v3 : le statut du projet, pour le cordeau. */
  statut?: string;
  /** « Rendez-vous demain à 9h », ou rien. */
  info: string | null;
  telephone: string | null;
  adresse: string | null;
  /** URL signée de la première photo, valable une heure. */
  photo: string | null;
  urgent: boolean;
  /** Un chantier terminé, montré en retrait (page Projets). */
  estompe?: boolean;
};


/** « Rendez-vous aujourd'hui à 14h » devient « auj. 14h » : sur téléphone,
 *  l'heure doit tenir à côté de l'étape. */
function infoCourte(info: string): string {
  // 25/10 — insécable : la date ne se coupe plus (« auj. … », « lun. 1… ») ;
  // si elle ne tient pas à côté de l'étape, elle passe entière à la ligne.
  return info.replace(/^Rendez-vous /, "").replace(/^aujourd'hui/, "auj.").replace(" à ", " ").replace(/ /g, " ");
}

/** De qui c'est le tour, à la couleur de la bulle : gris, le client a écrit ;
 *  jaune, Compyo a préparé, à relire ; vert, le devis est parti ; noir, le
 *  chantier tourne ; neutre, c'est fini. */
export function tonDuProjet(statut: string | undefined): Ton {
  if (statut === "devis_genere") return "pret";
  if (statut === "devis_envoye") return "vous";
  if (statut === "accepte" || statut === "en_cours") return "nuit";
  if (statut === "termine") return "neutre";
  return "client";
}

export function ChantiersAccueil({ chantiers, total }: { chantiers: ChantierAccueil[]; total: number }) {
  if (chantiers.length === 0) return null;
  return (
    <section aria-label="Mes projets" className={CLASSE_CARTE_BLOC}>
      <div className="flex items-end justify-between gap-3">
        <TitreBloc titre="Mes projets" nombre={total} />
        <Link href="/dashboard/demandes" className={`-my-2 ${BOUTON_TEXTE}`}>
          Voir tous
        </Link>
      </div>
      <ul className={CLASSE_GROUPE}>
        {chantiers.map((c) => (
          <LigneChantier key={c.id} c={c} compact />
        ))}
      </ul>
    </section>
  );
}

/** Une bulle de projet : l'accueil et la page Projets la partagent.
 *  `compact` (l'accueil) : seulement « Appeler » à droite. */
export function LigneChantier({ c, compact = false }: { c: ChantierAccueil; compact?: boolean }) {
  const whatsapp = c.telephone ? numeroWhatsApp(c.telephone) : null;
  const tel = c.telephone ? numeroSms(c.telephone) : "";
  const detail = [c.quoi, c.lieu].filter(Boolean).join(" · ");

  return (
    <li className={`${BULLE} relative flex items-stretch overflow-hidden ${TON_BULLE[tonDuProjet(c.statut)]}`}>
      <Link
        href={`/dashboard/demandes/${c.id}`}
        className="flex min-w-0 flex-1 items-stretch gap-4 active:bg-ink/10 sm:hover:bg-ink/[0.06] motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ink"
      >
        {c.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.photo} alt="" loading="lazy" width={104} height={128} className="w-[5.5rem] shrink-0 self-stretch bg-paper-warm object-cover sm:w-[7rem]" />
        )}
        <span className={`flex min-w-0 flex-1 flex-col justify-center py-4 ${c.photo ? "" : "pl-5"}`}>
          <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="line-clamp-2 break-words font-display text-[25px] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink">{c.nom}</span>
            {c.urgent && <Priorite niveau="urgent" />}
          </span>
          {detail && <span className="mt-1 block truncate text-[16px] text-steel">{detail}</span>}
          <span className="mt-2 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 font-display text-[18px] font-bold leading-tight text-ink">
            {c.etape}
            {c.info && (
              <span className="whitespace-nowrap text-[17px] font-medium text-steel">
                <span className="sr-only">Rendez-vous </span>
                {infoCourte(c.info)}
              </span>
            )}
          </span>
        </span>
      </Link>
      <span className="flex min-w-[4.25rem] shrink-0 items-center justify-end gap-1.5 pr-4">
        {tel && (
          <BoutonRond href={`tel:${tel}`} libelle={`Appeler ${c.nom}`}>
            <IconeTelephone className="h-6 w-6" />
          </BoutonRond>
        )}
        {whatsapp && !compact && (
          <BoutonRond href={`https://wa.me/${whatsapp}`} libelle={`Écrire à ${c.nom} sur WhatsApp`} externe className="hidden sm:grid">
            <IconeMessage className="h-6 w-6" />
          </BoutonRond>
        )}
        {c.adresse && !compact && (
          <BoutonRond
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.adresse)}`}
            libelle={`Itinéraire vers le chantier de ${c.nom}`}
            externe
            className="hidden sm:grid"
          >
            <IconeLieu className="h-6 w-6" />
          </BoutonRond>
        )}
      </span>
    </li>
  );
}

function BoutonRond({
  href,
  libelle,
  externe = false,
  className = "grid",
  children,
}: {
  href: string;
  libelle: string;
  externe?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={libelle}
      title={libelle}
      {...(externe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${className} h-[3.25rem] w-[3.25rem] place-items-center rounded-full bg-paper-warm text-ink active:opacity-80 sm:hover:bg-ink sm:hover:text-paper motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink`}
    >
      {children}
    </a>
  );
}
