"use client";

import { CLASSE_PAGE_ETROITE } from "@/components/ui/EnTetePage";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getOrganisationId } from "@/lib/organisation";
import { enregistrerEvenement } from "@/lib/timeline";
import { Button } from "@/components/ui/Button";
import {
  BOUTON_TEXTE,
  ERREUR,
  PANNEAU_NUIT,
  SECONDAIRE,
  TITRE_ECRAN,
} from "@/components/ui/recettes";
import { heure as ecrireHeure, heureLue } from "@/lib/heure";

type RdvPropose = { date: string; heure: string };

// ============================================================
// Sprint Beta Final (27/08) — extrait de app/dashboard/demandes/importer/
// page.tsx pour être réutilisé aussi sur le partage natif Android (voir
// app/dashboard/demandes/partage/[id]/page.tsx), qui perdait jusqu'ici
// silencieusement le rendez-vous détecté par l'IA (rdvPropose reçu de
// /api/demandes/creer-depuis-brouillon mais jamais lu). Une seule logique
// de confirmation de créneau, partagée par les deux portes d'entrée.
// ============================================================

type Props = {
  projetId: string;
  nomClient: string;
  rdv: RdvPropose;
};

export function ConfirmationRdv({ projetId, nomClient, rdv }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [traitementRdv, setTraitementRdv] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function accepterRdv() {
    setTraitementRdv(true);
    setErreur(null);
    // Sprint Robustesse (30/08) — repéré en revue de régression : sans ce
    // try/catch, une exception réseau brute (pas juste une erreur Supabase
    // "propre") laissait le bouton bloqué sur "Ajout en cours…" pour
    // toujours, sans message ni possibilité de réessayer.
    try {
      await tenterAccepterRdv();
    } catch {
      setTraitementRdv(false);
      setErreur("Connexion perdue. Réessayez.");
    }
  }

  async function tenterAccepterRdv() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setTraitementRdv(false);
      return;
    }

    const organisationId = await getOrganisationId(supabase, user.id);
    if (!organisationId) {
      setTraitementRdv(false);
      setErreur("Aucune organisation associée à ce compte, reconnectez-vous.");
      return;
    }

    const dateHeure = new Date(`${rdv.date}T${rdv.heure}`);

    // Même contrôle de double-réservation que la création manuelle d'un
    // rendez-vous (voir planning/nouveau) : un créneau proposé par SMS/mail
    // et accepté sans vérifier peut tomber pile sur un chantier déjà prévu.
    const debutJour = new Date(rdv.date);
    debutJour.setHours(0, 0, 0, 0);
    const finJour = new Date(rdv.date);
    finJour.setHours(23, 59, 59, 999);

    const { data: evenementsJour, error: erreurConflit } = await supabase
      .from("evenements_planning")
      .select("id, titre, date_heure, duree_minutes")
      .eq("organisation_id", organisationId)
      .eq("type", "rendez_vous")
      .neq("statut", "annule")
      .gte("date_heure", debutJour.toISOString())
      .lte("date_heure", finJour.toISOString());

    // Sprint Robustesse (30/08) — 🔴 corrigé : cette requête ne servait
    // qu'à VÉRIFIER l'absence de conflit, mais son résultat d'erreur
    // n'était jamais regardé. Sur une coupure réseau, `evenementsJour`
    // retombait sur `undefined` -> `[]` via le `??` plus bas, donc "aucun
    // conflit détecté" alors qu'on n'avait tout simplement pas pu vérifier
    // — un chantier déjà planifié à cette heure pouvait se faire doubler
    // en silence. On refuse maintenant de continuer si la vérification
    // elle-même a échoué, plutôt que de supposer optimistement "c'est bon".
    if (erreurConflit) {
      setTraitementRdv(false);
      setErreur("Impossible de vérifier les créneaux déjà pris. Réessayez.");
      return;
    }

    const fin = new Date(dateHeure.getTime() + 60 * 60000);
    const conflit = (evenementsJour ?? []).find((ev) => {
      const debutExistant = new Date(ev.date_heure);
      const finExistant = new Date(debutExistant.getTime() + (ev.duree_minutes ?? 60) * 60000);
      return dateHeure < finExistant && fin > debutExistant;
    });

    if (conflit) {
      setTraitementRdv(false);
      setErreur(
        `Créneau déjà pris : « ${conflit.titre} » à ${ecrireHeure(conflit.date_heure)}. Choisissez un autre horaire.`
      );
      return;
    }

    const { error } = await supabase.from("evenements_planning").insert({
      artisan_id: user.id,
      organisation_id: organisationId,
      demande_id: projetId,
      titre: `Rendez-vous ${nomClient}`,
      type: "rendez_vous",
      date_heure: dateHeure.toISOString(),
      duree_minutes: 60,
    });

    if (error) {
      setTraitementRdv(false);
      // Audit pré-bêta (09/09), point 🟠 n°11 — même contrainte d'exclusion
      // côté base que app/dashboard/planning/nouveau/page.tsx (voir
      // supabase/schema.sql, Module 35) : la vérification ci-dessus reste
      // utile pour un message immédiat, mais ne protège pas seule contre
      // une validation quasi simultanée par deux membres de l'équipe.
      setErreur(
        error.code === "23P01"
          ? "Déjà pris à cette heure."
          : "Impossible d'enregistrer le rendez-vous. Réessayez."
      );
      return;
    }

    await enregistrerEvenement(supabase, {
      demandeId: projetId,
      artisanId: user.id,
      organisationId,
      type: "rdv_planifie",
      titre: "Rendez-vous planifié",
      // Une donnée écrite au journal : son format ne change pas (refonte
      // visuelle seulement).
      detail: dateHeure.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      }),
    });

    setTraitementRdv(false);
    // Refonte (03/10, duel E lot 3) — un seul atterrissage : la fiche, où
    // « Bien reçu » est l'action de Maintenant (au lieu du planning, sans
    // accusé). `replace` dans tout le parcours : « Retour » ne revient pas
    // sur un partage déjà rangé.
    router.replace(`/dashboard/demandes/${projetId}?cree=1`);
  }

  function proposerAutreDate() {
    router.replace(`/dashboard/planning/nouveau?projetId=${projetId}`);
  }

  const dateFormatee = new Date(`${rdv.date}T${rdv.heure}`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className={CLASSE_PAGE_ETROITE}>
      <h1 className={TITRE_ECRAN}>Projet créé</h1>
      <section className={`mt-6 ${PANNEAU_NUIT}`}>
        <p className="font-display text-[clamp(1.75rem,8vw,2.75rem)] font-extrabold leading-[1] tracking-[-0.035em] [text-wrap:balance]">
          {nomClient} propose le <span className="text-pret">{dateFormatee}</span> à{" "}
          <span className="tabular-nums text-pret">{heureLue(rdv.heure)}</span>.
        </p>
        <p className={`mt-4 ${SECONDAIRE}`}>Ce créneau vous convient ?</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button onClick={accepterRdv} loading={traitementRdv} className="min-h-14 w-full sm:w-auto">
            Accepter ce créneau
          </Button>
          <Button variant="secondary" onClick={proposerAutreDate} disabled={traitementRdv} className="min-h-14 w-full sm:w-auto">
            Choisir une autre date
          </Button>
        </div>
        <div aria-live="polite">
          {erreur && <p className={`mt-3 ${ERREUR}`}>{erreur}</p>}
        </div>
      </section>
      <Link
        href={`/dashboard/demandes/${projetId}?cree=1`}
        replace
        className={`-ml-3 mt-2 ${BOUTON_TEXTE}`}
      >
        Voir le projet sans planifier
      </Link>
    </div>
  );
}
