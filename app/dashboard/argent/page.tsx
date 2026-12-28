import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getOrganisationId } from "@/lib/organisation";
import type { ReactNode } from "react";
import { aplatirClient, calculerArgent, JOURS_PAUSE_RELANCE, type LigneEnAttente } from "@/lib/argent";
import { CLASSE_FIN_ENVOI, FinRelancer, TON_BULLE, type Ton } from "@/components/accueil/Blocs";
import { BlocDepliable } from "@/components/accueil/BlocDepliable";
import { LienAncre } from "@/components/accueil/LienAncre";
import { CLASSE_PAGE_LARGE } from "@/components/ui/EnTetePage";
import { IconeChevron } from "@/components/projet/icones";
import { BOUTON_PLEIN, BULLE, FOCUS, PANNEAU_VOUS, euros } from "@/components/ui/recettes";

// ============================================================
// Argent (refonte 03/10 — duel B, lot 2).
//
// La question de la conjointe, le soir : « qu'est-ce qu'on nous doit, et
// qui faut-il relancer ? ». Avant, il fallait ouvrir Plus, Factures,
// Émises, puis Devis, sans total à côté des lignes. Ici, en une colonne :
//   1. le total à encaisser, le même chiffre que le Bilan ;
//   2. En attente du client : les mêmes lignes que l'accueil, mais toutes,
//      y compris celles qui n'appellent pas encore de relance ;
//   3. Devis à envoyer ;
//   4. À facturer (lot 4) : les chantiers terminés dont le devis accepté
//      n'est pas encore entièrement facturé, avec « Facturer » ;
//   5. en pied : Tous les devis · Toutes les factures · Bilan du mois.
// Aucune pastille : rien ici n'est urgent au point de clignoter.
// Design v3 (24/10) : le gros chiffre de l'accueil, et chaque ligne porte
// son montant à droite.
// Les lignes viennent de lib/argent.ts, la fonction que l'accueil appelle.
// ============================================================

export const dynamic = "force-dynamic";

const JOUR_MS = 86400000;

export default async function ArgentPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const organisationId = await getOrganisationId(supabase, user?.id ?? "");
  const maintenant = new Date();

  const [{ data: projets, error: e1 }, { data: devis, error: e2 }, { data: factures, error: e3 }, { data: messages }] =
    await Promise.all([
      supabase
        .from("demandes")
        .select("id, nom_client, statut, accepte_le, termine_le, artisan_id")
        .eq("organisation_id", organisationId),
      supabase
        .from("devis")
        .select("id, statut, numero, envoye_le, created_at, demande_id, artisan_id, total_estime, signe_le, demandes(nom_client)")
        .eq("organisation_id", organisationId),
      // Toutes les factures, pas seulement les émises : « À facturer »
      // déduit aussi les payées, les annulées et leurs avoirs (lib/argent.ts).
      supabase
        .from("factures")
        .select("id, numero, demande_id, statut, type, total_ttc, date_emission, date_echeance, artisan_id, demandes(nom_client)")
        .eq("organisation_id", organisationId),
      // Les relances préparées depuis une semaine : « relancé » sur la ligne.
      supabase
        .from("evenements_projet")
        .select("demande_id, created_at, metadata")
        .eq("organisation_id", organisationId)
        .eq("type", "message_prepare")
        .gte("created_at", new Date(maintenant.getTime() - JOURS_PAUSE_RELANCE * JOUR_MS).toISOString()),
    ]);

  // Un total faux est pire qu'une erreur : « 0 € à encaisser » parce que
  // la lecture a échoué ferait croire que tout est payé. app/dashboard/
  // error.tsx propose de réessayer.
  const erreur = e1 ?? e2 ?? e3;
  if (erreur) throw new Error(`Argent : lecture impossible (${erreur.message})`);

  const { enAttente, devisAEnvoyer, aEncaisser, aFacturer } = calculerArgent({
    projets: projets ?? [],
    devis: aplatirClient(devis),
    factures: aplatirClient(factures),
    messages: messages ?? [],
    avecAFacturer: true,
    maintenant,
  });

  const retard =
    aEncaisser.enRetard > 0 ? `${aEncaisser.enRetard} ${aEncaisser.enRetard > 1 ? "factures" : "facture"} en retard` : null;

  return (
    // 29/12 (« Le fil ») : ce qu'on vous doit prend tout le haut de l'écran,
    // en vert (c'est parti chez le client). Dessous, des bulles : jaune, à
    // vous d'agir ; vert, chez le client.
    <div className={CLASSE_PAGE_LARGE}>
      <h1 className="sr-only">Argent</h1>

      <section aria-label="À encaisser" className={`arrive -mx-1 flex flex-col justify-between gap-10 sm:mx-0 lg:min-h-[24rem] ${PANNEAU_VOUS}`}>
        {aEncaisser.nombre > 0 ? (
          <>
            <p className="font-display text-[clamp(1.75rem,8vw,3rem)] font-extrabold leading-none tracking-[-0.035em]">On vous doit</p>
            <div>
              {retard && (
                <p className="mb-5 inline-flex items-center rounded-full bg-white px-5 py-3 font-display text-[19px] font-bold leading-none text-[#a81c14]">dont {retard}</p>
              )}
              <p className="whitespace-nowrap font-display text-[clamp(4.25rem,22.5vw,13rem)] font-extrabold leading-[0.78] tracking-[-0.065em] tabular-nums">
                {euros(Math.round(aEncaisser.total))}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[18px]">
                  TTC, sur {aEncaisser.nombre} {aEncaisser.nombre > 1 ? "factures émises" : "facture émise"}
                </p>
                <Link href="/dashboard/factures?statut=emise" className={BOUTON_PLEIN}>
                  Voir {aEncaisser.nombre > 1 ? "les factures" : "la facture"}
                </Link>
              </div>
            </div>
          </>
        ) : (
          <>
            <p className="font-display text-[clamp(1.75rem,8vw,3rem)] font-extrabold leading-none tracking-[-0.035em]">À encaisser</p>
            <p className="font-display text-[clamp(3rem,15vw,7rem)] font-extrabold leading-[0.85] tracking-[-0.055em]">Rien à encaisser.</p>
          </>
        )}
      </section>

      <div className="gap-x-8 lg:grid lg:grid-cols-2 lg:items-start">
      {/* 2. En attente du client, au complet. */}
      {enAttente.length > 0 && (
        <BlocDepliable
          titre="En attente du client"
          lignes={enAttente.map((l) => (
            <LigneArgent
              key={l.id}
              href={l.href}
              principal={l.nom}
              secondaire={detailEnAttente(l)}
              montant={l.montant}
              ton="vous"
              fin={l.relance ? <FinRelancer href={l.relance} /> : undefined}
            />
          ))}
        />
      )}

      {/* 3. Devis à envoyer (et à relire avant). */}
      {devisAEnvoyer.length > 0 && (
        <BlocDepliable
          titre="Devis à envoyer"
          lienTous="/dashboard/devis?statut=a_traiter"
          lignes={devisAEnvoyer.map((d) => (
            <LigneArgent
              key={d.id}
              href={d.href}
              principal={d.nom}
              secondaire={d.quoi === "Devis à relire" ? "À relire" : "Prêt à envoyer"}
              montant={d.montant}
              ton="pret"
            />
          ))}
        />
      )}

      {/* 4. À facturer : le chantier est fini, le client a dit oui, et tout
          n'est pas encore facturé. « Facturer » ouvre la fiche sur son bloc
          Facturation ; la facture se crée là, comme avant. */}
      {aFacturer.length > 0 && (
        <BlocDepliable
          titre="À facturer"
          lignes={aFacturer.map((l) => (
            <LigneArgent
              key={l.demandeId}
              href={l.href}
              principal={l.nom}
              secondaire={`Reste à facturer · ${l.jours} j`}
              montant={l.solde}
              ton="pret"
              fin={
                <LienAncre href={l.href} ancre="facturation" className={CLASSE_FIN_ENVOI}>
                  Facturer
                </LienAncre>
              }
            />
          ))}
        />
      )}

      </div>

      {/* Les listes complètes : trois portes, pas trois mots. */}
      <nav aria-label="Listes" className="mt-10 grid gap-2 sm:grid-cols-3">
        {(
          [
            ["/dashboard/devis", "Tous les devis"],
            ["/dashboard/factures", "Toutes les factures"],
            ["/dashboard/bilan", "Bilan du mois"],
          ] as const
        ).map(([href, libelle]) => (
          <Link
            key={href}
            href={href}
            className={`panneau-lien flex min-h-[4.5rem] items-center justify-between gap-3 rounded-[28px] rounded-bl-[8px] bg-client px-6 font-display text-[23px] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:min-h-[9rem] sm:items-end sm:py-6 sm:text-[27px] ${FOCUS}`}
          >
            {libelle}
            <IconeChevron className="h-7 w-7 shrink-0" />
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** 29/12 — une ligne d'argent, une bulle : qui, quoi, et le montant en gros
 *  sous le nom (le chiffre se lit d'un coup d'œil, sans coupure) ; le geste
 *  (Relancer, Facturer) reste hors du lien. */
function LigneArgent({
  href,
  principal,
  secondaire,
  montant,
  fin,
  ton = "neutre",
}: {
  ton?: Ton;
  href: string;
  principal: string;
  secondaire: string;
  montant: number | null;
  fin?: ReactNode;
}) {
  return (
    <div className={`${BULLE} ${TON_BULLE[ton]} flex items-end gap-2`}>
      <Link
        href={href}
        className="min-w-0 flex-1 rounded-[26px] py-4 pl-5 pr-2 active:bg-ink/10 sm:hover:bg-ink/[0.06] motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-inset focus-visible:ring-ink"
      >
        <span className="line-clamp-2 block font-display text-[21px] font-bold leading-[1.1] text-ink">{principal}</span>
        <span className="mt-0.5 line-clamp-2 block text-[16px] leading-snug text-steel">{secondaire}</span>
        {montant != null && (
          <span className="mt-3 block whitespace-nowrap font-display text-[clamp(1.75rem,8vw,2.25rem)] font-extrabold leading-none tracking-[-0.045em] tabular-nums text-ink">
            {euros(montant, !Number.isInteger(montant))}
          </span>
        )}
      </Link>
      {fin && <span className="flex shrink-0 items-center pb-3.5 pr-3.5">{fin}</span>}
    </div>
  );
}

// « Facture · 12 j · relancée » : court, pour tenir à côté du montant et
// de « Relancer » (règle 2). Design v3 (24/10) : le montant est à droite
// de la ligne, il ne se répète plus dans le détail ; le repère « 12 j »
// (l'ancienne colonne de gauche) passe dans le détail.
function detailEnAttente(l: LigneEnAttente): string {
  return [
    l.genre === "facture" ? "Facture" : "Devis",
    `${l.jours} j`,
    l.relanceeRecemment && (l.genre === "facture" ? "relancée" : "relancé"),
  ]
    .filter(Boolean)
    .join(" · ");
}
