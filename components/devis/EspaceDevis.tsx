"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getOrganisationId } from "@/lib/organisation";
import { Button } from "@/components/ui/Button";
import { EtatErreur } from "@/components/ui/EtatErreur";
import { Skeleton } from "@/components/ui/Skeleton";
import { IconeRetour } from "@/components/projet/icones";
import {
  BOUTON_TEXTE,
  FOCUS,
  PANNEAU_CLIENT,
  PANNEAU_NOTE,
  PANNEAU_NUIT,
  PANNEAU_PRET,
  PANNEAU_VOUS,
  SECONDAIRE,
  euros,
} from "@/components/ui/recettes";
import { ValiderDevis } from "@/components/dashboard/ValiderDevis";
import { ApercuPdf } from "@/components/devis/ApercuPdf";
import { SuiviDevis, type ProjetDuDevis } from "@/components/devis/SuiviDevis";
import { ScoreDevis } from "@/components/devis/ScoreDevis";
import {
  partageDeFichierPossible,
  partagerPdfDevis,
  telechargerPdfDevis,
} from "@/components/devis/pdf/genererPdf";
import { adresseEspaceDevis, marquerDevisEnvoye } from "@/lib/devis/actions";
import { mentionsEffectives, nomEntreprise } from "@/lib/devis/mentionsLegales";
import {
  construireModeleDevis,
  sourceDepuisDevis,
  type SourceDocumentDevis,
} from "@/lib/devis/modeleDocument";
import { evaluerDevis } from "@/lib/devis/qualite";
import { statutAffiche } from "@/lib/devis/statut";
import type { Devis, ParametresEntreprise } from "@/types";

// ============================================================
// Espace devis (17/09) — un écran pour un devis, et rien d'autre.
//
// À gauche, ce que l'artisan fait (modifier le brouillon, puis l'envoyer et
// suivre la réponse). À droite, le vrai PDF, qui suit chaque modification.
// Sur téléphone, les deux se consultent l'un après l'autre (bascule en
// haut de l'écran), sans rien perdre.
//
// Retour d'Axel du 16/09 : le devis prenait toute la place de la fiche
// projet ; il a désormais son propre espace, la fiche n'en garde qu'un
// résumé.
// ============================================================

type AutreVersion = Pick<Devis, "id" | "numero" | "statut" | "created_at">;

export type DonneesEspaceDevis = {
  devis: Devis;
  projet: ProjetDuDevis & { adresse_client: string | null };
  parametres: ParametresEntreprise | null;
  nomArtisan: string;
  logoUrl: string | null;
  artisanId: string;
  organisationId: string | null;
  versions: AutreVersion[];
};

export function EspaceDevis({ devisId }: { devisId: string }) {
  const [donnees, setDonnees] = useState<DonneesEspaceDevis | null>(null);
  const [etat, setEtat] = useState<"chargement" | "pret" | "introuvable" | "erreur">("chargement");

  const charger = useCallback(async () => {
    const supabase = createClient();
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setEtat("erreur");
        return;
      }

      const [{ data: devisData, error: erreurDevis }, organisationId] = await Promise.all([
        supabase.from("devis").select("*").eq("id", devisId).maybeSingle(),
        getOrganisationId(supabase, user.id),
      ]);
      if (erreurDevis) throw erreurDevis;
      if (!devisData) {
        setEtat("introuvable");
        return;
      }
      const devis = devisData as Devis;

      const [{ data: projet }, { data: parametres }, { data: profil }, { data: versions }] = await Promise.all([
        supabase
          .from("demandes")
          .select("id, nom_client, telephone_client, email_client, adresse_client, statut, accepte_le")
          .eq("id", devis.demande_id)
          .maybeSingle(),
        organisationId
          ? supabase.from("parametres_entreprise").select("*").eq("organisation_id", organisationId).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from("profils").select("nom").eq("id", user.id).maybeSingle(),
        supabase
          .from("devis")
          .select("id, numero, statut, created_at")
          .eq("demande_id", devis.demande_id)
          .neq("id", devis.id)
          .order("created_at", { ascending: false }),
      ]);
      if (!projet) {
        setEtat("introuvable");
        return;
      }

      let logoUrl: string | null = null;
      const cheminLogo = (parametres as ParametresEntreprise | null)?.logo_url;
      if (cheminLogo) {
        const { data: signe } = await supabase.storage.from("logos").createSignedUrl(cheminLogo, 3600);
        logoUrl = signe?.signedUrl ?? null;
      }

      setDonnees({
        devis,
        projet: projet as DonneesEspaceDevis["projet"],
        parametres: (parametres as ParametresEntreprise | null) ?? null,
        nomArtisan: profil?.nom ?? "",
        logoUrl,
        artisanId: user.id,
        organisationId,
        versions: (versions as AutreVersion[] | null) ?? [],
      });
      setEtat("pret");
    } catch (e) {
      console.error("Chargement de l'espace devis :", e);
      setEtat("erreur");
    }
  }, [devisId]);

  useEffect(() => {
    setEtat("chargement");
    charger();
  }, [charger]);

  if (etat === "chargement") {
    return (
      <div className="px-2 pt-1 sm:p-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-64" />
        <div className="mt-8 grid gap-8 xl:grid-cols-2">
          <Skeleton className="h-[480px]" />
          <Skeleton className="hidden aspect-[210/297] xl:block" />
        </div>
      </div>
    );
  }

  if (etat === "introuvable") {
    return (
      <div className="px-4 py-10 sm:px-8">
        <p className="text-base text-steel">Ce devis n&apos;existe pas, ou vous n&apos;y avez pas accès.</p>
        <Link href="/dashboard/devis" className={`${BOUTON_TEXTE} -ml-3 mt-2`}>
          Voir tous les devis
        </Link>
      </div>
    );
  }

  if (etat === "erreur" || !donnees) {
    return (
      <div className="px-4 py-10 sm:px-8">
        <EtatErreur
          message="Impossible de charger ce devis. Vérifiez votre connexion."
          onReessayer={() => {
            setEtat("chargement");
            charger();
          }}
        />
      </div>
    );
  }

  return (
    <VueEspaceDevis
      donnees={donnees}
      onRecharger={charger}
      // Une mention complétée depuis le score : le devis et son score se
      // mettent à jour sans recharger (lot F).
      onParametres={(parametres) => setDonnees((d) => (d ? { ...d, parametres } : d))}
    />
  );
}

// L'écran lui-même, séparé du chargement : il ne dépend que des données
// qu'on lui passe.
export function VueEspaceDevis({
  donnees,
  onRecharger,
  onParametres,
}: {
  donnees: DonneesEspaceDevis;
  onRecharger: () => Promise<void>;
  onParametres?: (parametres: ParametresEntreprise) => void;
}) {
  const [brouillon, setBrouillon] = useState<SourceDocumentDevis | null>(null);
  const [vue, setVue] = useState<"edition" | "apercu">("edition");
  const [pdfEnCours, setPdfEnCours] = useState<"telechargement" | "partage" | null>(null);
  const [erreurPdf, setErreurPdf] = useState<string | null>(null);
  // Lu dès le premier affichage (cet écran n'existe que dans le navigateur) :
  // lu après coup, le bouton « Partager le PDF » poussait tout de 64 px, juste
  // au moment d'appuyer (29/12).
  const [partageFichier] = useState(partageDeFichierPossible);
  // 27/09 (Axel) — Un devis « prêt à partir » envoyé en PDF (WhatsApp,
  // mail) restait « à envoyer » : seul « Envoyer au client » le notait
  // envoyé, et l'accueil continuait de réclamer « Envoyer le devis ».
  // Après un PDF partagé ou téléchargé, on pose la question.
  const [questionEnvoi, setQuestionEnvoi] = useState(false);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);

  // Ce que le devis dit aujourd'hui : le brouillon en cours de saisie tant
  // qu'il n'est pas validé, sinon ce qui est enregistré.
  const source = useMemo(
    () =>
      donnees.devis.statut === "brouillon" && brouillon ? brouillon : sourceDepuisDevis(donnees.devis),
    [donnees, brouillon]
  );
  const mentions = useMemo(
    () => mentionsEffectives(donnees.devis, donnees.parametres),
    [donnees]
  );
  const evaluation = useMemo(
    () => evaluerDevis(source, mentions, donnees.parametres),
    [source, mentions, donnees.parametres]
  );

  const modele = useMemo(() => {
    const { devis, projet, nomArtisan, logoUrl } = donnees;
    return construireModeleDevis({
      source,
      mentions,
      client: { nom: projet.nom_client, adresse: projet.adresse_client, telephone: projet.telephone_client },
      logoUrl,
      nomDeRepli: nomArtisan || "Votre entreprise",
      signature: devis.signe_le
        ? { nom: devis.signature_nom, le: devis.signe_le, image: devis.signature_data }
        : null,
    });
  }, [donnees, source, mentions]);

  async function actionPdf(type: "telechargement" | "partage") {
    if (!modele) return;
    setErreurPdf(null);
    setPdfEnCours(type);
    try {
      let parti = true;
      if (type === "telechargement") await telechargerPdfDevis(modele);
      else parti = await partagerPdfDevis(modele);
      if (parti && donnees.devis.statut === "a_valider") setQuestionEnvoi(true);
    } catch (e) {
      console.error("PDF du devis :", e);
      setErreurPdf("Le PDF n'a pas pu être préparé. Vérifiez votre connexion et réessayez.");
    } finally {
      setPdfEnCours(null);
    }
  }

  const { devis, projet, parametres, artisanId, organisationId, versions } = donnees;
  const estBrouillon = devis.statut === "brouillon";
  const statut = statutAffiche(devis, projet.statut);
  const totalAffiche = estBrouillon && brouillon ? brouillon.total_estime : devis.total_estime;

  // Même action que « Envoyer au client » : le devis est figé tel quel.
  async function noterEnvoye() {
    setErreurEnvoi(null);
    setEnvoiEnCours(true);
    try {
      const resultat = await marquerDevisEnvoye(
        { supabase: createClient(), artisanId, organisationId },
        { devis, demandeId: projet.id, parametres }
      );
      if (!resultat.ok) {
        setErreurEnvoi(resultat.erreur);
        return;
      }
      setQuestionEnvoi(false);
      await onRecharger();
    } finally {
      setEnvoiEnCours(false);
    }
  }

  // Le score (points à vérifier) : seulement tant qu'on peut encore
  // corriger. Au brouillon, c'est ValiderDevis qui le place au-dessus de
  // l'éditeur complet (sur téléphone, il n'apparaît qu'avec lui : la revue
  // n'a plus d'anneau) ; à l'étape « à envoyer », il garde sa place d'avant.
  const masqueTelephone = estBrouillon ? "max-sm:hidden" : "";
  const panneauEtat =
    estBrouillon || devis.statut === "a_valider"
      ? PANNEAU_PRET
      : devis.statut === "refuse"
        ? PANNEAU_CLIENT
        : ["accepte", "en_cours", "termine"].includes(projet.statut)
          ? PANNEAU_NUIT
          : PANNEAU_VOUS;
  const scoreDevis =
    estBrouillon || devis.statut === "a_valider" ? (
      <ScoreDevis
        evaluation={evaluation}
        completion={onParametres ? { parametres, organisationId, artisanId, surEnregistre: onParametres } : undefined}
      />
    ) : null;

  return (
    // 29/12 (« Le fil ») — le devis est un panneau à la couleur de son état
    // (jaune : à relire ; vert : parti ; noir : signé), le total en affiche ;
    // à droite, le document posé sur le gris du client.
    <div className="min-w-0 px-2 pb-10 pt-1 sm:p-2 sm:pb-14">
      {/* Refonte (03/10, duel F lot 3) — sur téléphone, le brouillon a sa
          propre revue (components/devis/RevueDevis.tsx), avec son retour au
          projet, son numéro et son total : on ne les montre pas deux fois. */}
      <Link
        href={`/dashboard/demandes/${projet.id}`}
        className={`mb-2 inline-flex min-h-12 items-center gap-1.5 rounded-full bg-surface pl-3 pr-5 font-display text-[18px] font-bold text-ink motion-safe:transition-colors active:bg-ink/15 sm:hover:bg-ink sm:hover:text-paper ${FOCUS} ${masqueTelephone}`}
      >
        <IconeRetour className="h-5 w-5 shrink-0" />
        {projet.nom_client}
      </Link>
      {erreurPdf && (
        <p role="alert" className={`mb-2 px-3 text-[17px] font-bold text-signal-fonce ${masqueTelephone}`}>
          {erreurPdf}
        </p>
      )}
      {/* Design v3 (24/10) : la question est une carte ; « Oui » reste en
          creux (le bouton plein de l'écran est celui de l'envoi, plus bas). */}
      {questionEnvoi && devis.statut === "a_valider" && (
        <div className={`mb-2 ${PANNEAU_NOTE}`}>
          <p className="font-display text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ink">Ce devis est parti chez le client ?</p>
          <p className={`${SECONDAIRE} mt-0.5`}>Il sera noté envoyé et figé tel quel.</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={noterEnvoye} loading={envoiEnCours} disabled={envoiEnCours}>
              Oui, il est envoyé
            </Button>
            <button
              type="button"
              onClick={() => setQuestionEnvoi(false)}
              disabled={envoiEnCours}
              className={BOUTON_TEXTE}
            >
              Pas encore
            </button>
          </div>
          {erreurEnvoi && <p role="alert" className="mt-2 text-[17px] font-semibold text-signal-fonce">{erreurEnvoi}</p>}
        </div>
      )}

      {estBrouillon && (
        // Design v3 (24/10) : une bascule en creux, l'onglet actif en surface.
        // 25/10 : en pilule, comme tout bouton compact.
        <div className="mb-2 grid grid-cols-2 gap-1 rounded-full bg-paper-warm p-1.5 max-sm:hidden xl:hidden" role="tablist">
          {(
            [
              ["edition", "Modifier"],
              ["apercu", "Aperçu du PDF"],
            ] as const
          ).map(([cle, libelle]) => (
            <button
              key={cle}
              type="button"
              role="tab"
              aria-selected={vue === cle}
              onClick={() => setVue(cle)}
              className={`min-h-12 rounded-full px-3 font-display text-[18px] font-bold motion-safe:transition-colors ${FOCUS} ${
                vue === cle ? "bg-ink text-paper" : "text-ink"
              }`}
            >
              {libelle}
            </button>
          ))}
        </div>
      )}

      <div
        className="grid items-start gap-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
      >
        {/* Sur téléphone, le brouillon n'a plus d'onglets : la revue (ou
            l'éditeur complet) est toujours là, le PDF s'ouvre depuis la
            revue (« Voir le PDF »). Même si l'onglet « Aperçu » avait été
            choisi avant de tourner le téléphone. */}
        <section
          className={`min-w-0 space-y-2 ${estBrouillon && vue === "apercu" ? "hidden max-sm:block xl:block" : ""}`}
        >
          <header className={`arrive flex flex-col justify-between gap-8 xl:min-h-[21rem] ${panneauEtat} ${masqueTelephone}`}>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-ink px-4 py-2.5 font-display text-[17px] font-bold leading-none text-paper">{statut.texte}</span>
                <h1 className="font-display text-[21px] font-bold leading-tight text-ink">Devis n°&nbsp;{devis.numero}</h1>
              </div>
              <p className="mt-6 whitespace-nowrap font-display text-[clamp(3rem,15.5vw,6rem)] font-extrabold leading-[0.84] tracking-[-0.06em] tabular-nums text-ink sm:text-[clamp(4rem,8vw,6rem)] xl:text-[clamp(3.5rem,6vw,6.5rem)]">
                {euros(totalAffiche, true)}
              </p>
              <p className="mt-4 font-display text-[23px] font-bold leading-tight text-ink">
                {projet.nom_client} <span className="font-medium text-steel">· TTC</span>
              </p>
              {versions.length > 0 && (
                <p className="mt-2 text-[17px] text-steel">
                  Autres versions&nbsp;:{" "}
                  {versions.map((v, i) => (
                    <span key={v.id}>
                      {i > 0 && ", "}
                      <Link href={adresseEspaceDevis(v.id)} className={`font-bold text-ink underline decoration-2 underline-offset-4 ${FOCUS}`}>
                        n°&nbsp;{v.numero}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => actionPdf("telechargement")}
                loading={pdfEnCours === "telechargement"}
                disabled={pdfEnCours !== null}
                title={estBrouillon ? "Brouillon : à valider avant de l'envoyer au client" : undefined}
              >
                Télécharger le PDF
              </Button>
              {partageFichier && !estBrouillon && (
                <Button
                  variant="secondary"
                  onClick={() => actionPdf("partage")}
                  loading={pdfEnCours === "partage"}
                  disabled={pdfEnCours !== null}
                >
                  Partager le PDF
                </Button>
              )}
            </div>
          </header>
          {/* Le score n'a de sens que tant qu'on peut encore corriger : une
              fois le devis parti, il est figé (voir mentions_legales). */}
          {!estBrouillon && scoreDevis}
          {estBrouillon ? (
            <ValiderDevis
              // Remonté à chaque nouvelle version chargée : l'éditeur repart
              // toujours de ce qui est enregistré.
              key={devis.id}
              devis={devis}
              demandeId={projet.id}
              artisanId={artisanId}
              parametres={parametres}
              adresseClient={projet.adresse_client}
              onApercu={setBrouillon}
              onValide={onRecharger}
              score={scoreDevis}
              revue={{
                nomClient: projet.nom_client,
                lienProjet: `/dashboard/demandes/${projet.id}`,
                evaluation,
                completion: onParametres
                  ? { parametres, organisationId, artisanId, surEnregistre: onParametres }
                  : undefined,
                modele,
              }}
            />
          ) : (
            <SuiviDevis
              devis={devis}
              projet={projet}
              parametres={parametres}
              nomEntreprise={nomEntreprise(mentions, donnees.nomArtisan || "")}
              artisanId={artisanId}
              organisationId={organisationId}
              onChange={onRecharger}
              pointsManquants={evaluation.conformite.filter((p) => p.niveau === "attention").map((p) => p.libelle)}
            />
          )}
        </section>

        <aside
          className={`sur-client min-w-0 rounded-[28px] rounded-bl-[8px] bg-client p-4 sm:rounded-[36px] sm:rounded-bl-[8px] sm:p-6 xl:sticky xl:top-2 ${estBrouillon ? "max-sm:hidden" : ""} ${estBrouillon && vue === "edition" ? "hidden xl:block" : ""}`}
          aria-label="Aperçu du PDF"
        >
          <p className="mb-4 px-1 font-display text-[21px] font-bold leading-tight text-ink">
            {estBrouillon
              ? "Aperçu exact du PDF, mis à jour à chaque modification."
              : "Le PDF tel que votre client le reçoit."}
          </p>
          <div className="xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto">
            <ApercuPdf modele={modele} />
          </div>
        </aside>
      </div>
    </div>
  );
}
