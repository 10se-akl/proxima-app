import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getOrganisationId } from "@/lib/organisation";
import { aplatirClient, calculerArgent, JOURS_PAUSE_RELANCE, type LigneEnAttente } from "@/lib/argent";
import { CLASSE_BLOC, CLASSE_LIGNES, FinLien, LIGNES_MAX, Ligne, Titre, VoirTout, aCouper } from "@/components/accueil/Blocs";
import { ListeDepliable } from "@/components/accueil/ListeDepliable";
import { LienAncre } from "@/components/accueil/LienAncre";
import { IconeChevron } from "@/components/projet/icones";
import {
  BOUTON_CLAIR,
  BOUTON_PLEIN,
  CARTE_PLEINE,
  GROUPE,
  LIGNE,
  OUVRE,
  PAGE,
  TITRE_CARTE,
  TITRE_ECRAN,
  euros,
} from "@/components/ui/recettes";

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
    <div className={PAGE}>
      <h1 className={TITRE_ECRAN}>Argent</h1>

      <section aria-label="À encaisser" className={`mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${CARTE_PLEINE}`}>
        <div>
          <h2 className="text-base text-steel">On vous doit</h2>
          {aEncaisser.nombre > 0 ? (
            <>
              <p className="mt-1 whitespace-nowrap text-section font-semibold tabular-nums text-ink">{euros(Math.round(aEncaisser.total))}</p>
              <p className="mt-1 text-sm text-steel">
                TTC, sur {aEncaisser.nombre} {aEncaisser.nombre > 1 ? "factures émises" : "facture émise"}
              </p>
              {retard && <p className="mt-0.5 text-sm font-medium text-alerte-orange">dont {retard}</p>}
            </>
          ) : (
            <p className={`mt-1 ${TITRE_CARTE}`}>Rien pour le moment.</p>
          )}
        </div>
        {aEncaisser.nombre > 0 && (
          <Link href="/dashboard/factures?statut=emise" className={BOUTON_PLEIN}>
            Voir {aEncaisser.nombre > 1 ? "les factures" : "la facture"}
          </Link>
        )}
      </section>

      <div className="gap-x-8 lg:grid lg:grid-cols-2 lg:items-start">
        {/* 2. En attente du client, au complet. */}
        {enAttente.length > 0 && (
          <section aria-label="En attente du client" className={CLASSE_BLOC}>
            <Titre titre="En attente du client" nombre={enAttente.length} />
            <ListeDepliable
              lignes={enAttente.map((l) => (
                <Ligne
                  key={l.id}
                  href={l.href}
                  principal={l.nom}
                  secondaire={detailEnAttente(l)}
                  montant={montantCourt(l.montant)}
                  fin={l.relance ? <FinLien href={l.relance} libelle="Relancer" /> : undefined}
                  dessous
                />
              ))}
            />
          </section>
        )}

        {/* 3. Devis à envoyer (et à relire avant). */}
        {devisAEnvoyer.length > 0 && (
          <section aria-label="Devis à envoyer" className={CLASSE_BLOC}>
            <Titre titre="Devis à envoyer" nombre={devisAEnvoyer.length} />
            <div className={CLASSE_LIGNES}>
              {(aCouper(devisAEnvoyer.length) ? devisAEnvoyer.slice(0, LIGNES_MAX) : devisAEnvoyer).map((d) => (
                <Ligne
                  key={d.id}
                  href={d.href}
                  principal={d.nom}
                  secondaire={d.quoi === "Devis à relire" ? "À relire" : "Prêt à envoyer"}
                  montant={montantCourt(d.montant)}
                />
              ))}
            </div>
            {aCouper(devisAEnvoyer.length) && <VoirTout nombre={devisAEnvoyer.length} href="/dashboard/devis?statut=a_traiter" />}
          </section>
        )}

        {/* 4. À facturer : le chantier est fini, le client a dit oui, et tout
            n'est pas encore facturé. « Facturer » ouvre la fiche sur son bloc
            Facturation ; la facture se crée là, comme avant. */}
        {aFacturer.length > 0 && (
          <section aria-label="À facturer" className={CLASSE_BLOC}>
            <Titre titre="À facturer" nombre={aFacturer.length} />
            <ListeDepliable
              lignes={aFacturer.map((l) => (
                <Ligne
                  key={l.demandeId}
                  href={l.href}
                  principal={l.nom}
                  secondaire={`Reste à facturer · ${l.jours} j`}
                  montant={montantCourt(l.solde)}
                  fin={
                    <LienAncre href={l.href} ancre="facturation" className={BOUTON_CLAIR}>
                      Facturer
                    </LienAncre>
                  }
                  dessous
                />
              ))}
            />
          </section>
        )}
      </div>

      {/* Les listes complètes. */}
      <nav aria-label="Listes" className={`${CLASSE_BLOC} ${GROUPE}`}>
        {(
          [
            ["/dashboard/devis", "Tous les devis"],
            ["/dashboard/factures", "Toutes les factures"],
            ["/dashboard/bilan", "Bilan du mois"],
          ] as const
        ).map(([href, libelle]) => (
          <Link key={href} href={href} className={`justify-between text-base font-medium text-ink ${LIGNE} ${OUVRE}`}>
            {libelle}
            <IconeChevron className="h-5 w-5 shrink-0 text-steel" />
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Le montant exact quand il a des centimes, sinon rond. */
const montantCourt = (n: number | null) => (n == null ? undefined : euros(n, !Number.isInteger(n)));

// « Facture · 12 j · relancée » : le montant est à droite de la ligne.
function detailEnAttente(l: LigneEnAttente): string {
  return [
    l.genre === "facture" ? "Facture" : "Devis",
    `${l.jours} j`,
    l.relanceeRecemment && (l.genre === "facture" ? "relancée" : "relancé"),
  ]
    .filter(Boolean)
    .join(" · ");
}
