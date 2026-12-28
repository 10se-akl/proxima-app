"use client";

import { CLASSE_PAGE } from "@/components/ui/EnTetePage";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CeQueCompyoPrepare } from "@/components/projet/CeQueCompyoPrepare";
import { BrouillonProjetForm } from "@/components/dashboard/BrouillonProjet";
import { ConfirmationRdv } from "@/components/dashboard/ConfirmationRdv";
import {
  CorrespondanceProjetExistant,
  type ProjetOuvertMatch,
} from "@/components/dashboard/CorrespondanceProjetExistant";
import type { BrouillonProjet } from "@/types";
import { extraireTelephone } from "@/lib/clients/extraireTelephone";
import { IconeEtincelle } from "@/components/projet/icones";
import {
  BOUTON_CREUX_LARGE,
  BOUTON_PLEIN_LARGE,
  CHAMP,
  ERREUR,
  PANNEAU_CLIENT,
} from "@/components/ui/recettes";

// 13/10 — si l'IA échoue (indisponible, quota, délai), « Coller un
// message » ne s'arrête plus sur « L'analyse a échoué » : la relecture
// s'affiche quand même, remplie du message et du numéro trouvé dedans,
// comme pour le partage Android (partage/[id]/page.tsx). « Créer le
// projet » marche toujours.
function brouillonDeSecours(texte: string): BrouillonProjet {
  const telephone = extraireTelephone(texte);
  return {
    nomClient: { valeur: null, confiance: "absent" },
    telephoneClient: { valeur: telephone, confiance: telephone ? "explicite" : "absent" },
    adresseClient: { valeur: null, confiance: "absent" },
    typeChantier: { valeur: "autre", confiance: "absent" },
    resume: { valeur: texte.slice(0, 280), confiance: "absent" },
    priorite: { valeur: "normal", confiance: "absent" },
    rdvDate: { valeur: null, confiance: "absent" },
    rdvHeure: { valeur: null, confiance: "absent" },
    texteOrigine: texte,
  };
}

type RdvPropose = { date: string; heure: string };

// ============================================================
// "Premier contact sans friction" (26/08) — remplace l'ancienne création
// directe (POST /api/ai/importer-message) par le parcours en deux temps
// commun aux deux portes d'entrée : préparer un brouillon (jamais bloquant,
// voir components/dashboard/BrouillonProjet.tsx), le faire valider par
// l'artisan, puis seulement créer le projet (voir
// app/api/demandes/creer-depuis-brouillon). Cet écran reste la porte
// "Importer un message", conservée sur iPhone/desktop — voir
// app/dashboard/demandes/page.tsx pour la logique qui décide de son
// affichage selon la plateforme.
//
// Audit pré-bêta (09/09), point 🔴 n°1 — AVANT tout appel IA, on cherche
// désormais un client/projet existant (numéro de téléphone dans le
// message), exactement comme le parcours de partage natif Android (voir
// app/dashboard/demandes/partage/[id]/page.tsx et app/api/partage/matcher/
// route.ts). Sans ce correctif, un artisan sur iPhone (Web Share Target
// non supporté par iOS — c'est justement pour ça que cet écran de collage
// manuel existe) créait un nouveau projet en double à chaque message d'un
// client déjà connu.
// ============================================================

export default function ImporterMessagePage() {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [brouillon, setBrouillon] = useState<BrouillonProjet | null>(null);
  const [rechercheEnCours, setRechercheEnCours] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [creationEnCours, setCreationEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [correspondances, setCorrespondances] = useState<ProjetOuvertMatch[]>([]);
  const [attachementEnCours, setAttachementEnCours] = useState(false);

  // Une fois le projet créé, si l'IA a détecté un créneau proposé par le
  // client, on affiche cet écran de confirmation plutôt que de l'ajouter
  // automatiquement au planning.
  const [propositionEnCours, setPropositionEnCours] = useState<{
    projetId: string;
    nomClient: string;
    rdv: RdvPropose;
  } | null>(null);

  // Cycle "Release Candidate" 1 (26/08) — annulation propre : si l'artisan
  // quitte cette page pendant que l'IA analyse son message, on annule le
  // fetch au démontage plutôt que de le laisser tourner pour rien.
  const controleurIARef = useRef<AbortController | null>(null);
  useEffect(() => {
    return () => controleurIARef.current?.abort();
  }, []);

  async function lancerAnalyseIA(texte: string) {
    setErreur(null);
    setChargement(true);

    const controleur = new AbortController();
    controleurIARef.current = controleur;
    let res: Response;
    try {
      res = await fetch("/api/ai/preparer-brouillon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texte }),
        signal: controleur.signal,
      });
    } catch (err) {
      setChargement(false);
      if ((err as Error).name !== "AbortError") {
        setErreur("Pas de réponse pour l'instant. Complétez, puis créez le projet.");
        setBrouillon(brouillonDeSecours(texte));
      }
      return;
    }

    setChargement(false);

    if (!res.ok) {
      setErreur("Le message n'a pas pu être lu. Complétez, puis créez le projet.");
      setBrouillon(brouillonDeSecours(texte));
      return;
    }

    const data = await res.json();
    setBrouillon(data.brouillon);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setRechercheEnCours(true);

    // Point 🔴 n°1 de l'audit pré-bêta : SQL + regex AVANT tout appel IA,
    // même logique que le parcours de partage Android — voir
    // app/api/partage/matcher/route.ts (aucun appel Claude ici).
    try {
      const reponseMatch = await fetch("/api/partage/matcher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texte: message }),
      });
      const donneesMatch = await reponseMatch.json();
      setRechercheEnCours(false);

      if (reponseMatch.ok && donneesMatch.statut === "un") {
        setCorrespondances([donneesMatch.projet]);
        return; // attend le choix explicite de l'artisan
      }
      if (reponseMatch.ok && donneesMatch.statut === "plusieurs") {
        setCorrespondances(donneesMatch.projets);
        return;
      }
    } catch {
      // Échec du matching (réseau) : pas grave, on continue avec le
      // parcours normal plutôt que de bloquer l'artisan sur cette étape
      // secondaire — le pire cas est un brouillon complet au lieu d'un
      // rattachement, jamais un blocage.
      setRechercheEnCours(false);
    }

    lancerAnalyseIA(message);
  }

  async function ajouterAuProjet(projetId: string) {
    setAttachementEnCours(true);
    setErreur(null);
    try {
      const reponse = await fetch("/api/demandes/ajouter-note-depuis-partage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projetId, texte: message }),
      });
      const donnees = await reponse.json();
      if (!reponse.ok) {
        setAttachementEnCours(false);
        setErreur(donnees.error || "Impossible d'ajouter le message au projet.");
        return;
      }
      // Refonte (03/10, duel E lot 3) — « Bien reçu » sur la fiche, une
      // fois ; `replace` : « Retour » ne rouvre pas un message déjà rangé.
      router.replace(`/dashboard/demandes/${donnees.projetId}?recu=1`);
    } catch {
      setAttachementEnCours(false);
      setErreur("Impossible de contacter le serveur pour le moment.");
    }
  }

  function creerNouveauProjetQuandMeme() {
    setCorrespondances([]);
    lancerAnalyseIA(message);
  }

  async function creerProjet(valeurs: BrouillonProjet) {
    setCreationEnCours(true);
    setErreur(null);

    let res: Response;
    try {
      res = await fetch("/api/demandes/creer-depuis-brouillon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brouillon: valeurs }),
      });
    } catch {
      setCreationEnCours(false);
      setErreur("Impossible d'enregistrer le projet pour le moment.");
      return;
    }

    setCreationEnCours(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setErreur(data?.error ?? "La création a échoué. Réessayez.");
      return;
    }

    const data = await res.json();

    if (data.rdvPropose) {
      setPropositionEnCours({
        projetId: data.projetId,
        nomClient: data.nomClient,
        rdv: data.rdvPropose,
      });
      return;
    }

    router.replace(`/dashboard/demandes/${data.projetId}?cree=1`);
  }

  if (propositionEnCours) {
    return (
      <ConfirmationRdv
        projetId={propositionEnCours.projetId}
        nomClient={propositionEnCours.nomClient}
        rdv={propositionEnCours.rdv}
      />
    );
  }

  // Correspondance(s) trouvée(s) : choix explicite, jamais de rattachement
  // silencieux (même composant que le parcours de partage Android).
  if (correspondances.length > 0) {
    return (
      <div className={CLASSE_PAGE}>
        <CorrespondanceProjetExistant
          correspondances={correspondances}
          onChoisir={ajouterAuProjet}
          onCreerNouveau={creerNouveauProjetQuandMeme}
          enCours={attachementEnCours}
          erreur={erreur}
          extrait={message}
        />
      </div>
    );
  }

  if (brouillon) {
    return (
      <div className={CLASSE_PAGE}>
        <BrouillonProjetForm
          brouillon={brouillon}
          onValider={creerProjet}
          validationEnCours={creationEnCours}
          erreur={erreur}
        />
      </div>
    );
  }

  // 29/12 (« Le fil ») : le message du client va dans la bulle grise du
  // client ; Compyo le lit et prépare le projet. L'IA se signale sous le
  // bouton : l'étincelle, « avec l'IA », et la relecture.
  return (
    <div className="grid gap-2 px-2 pb-6 pt-1 sm:p-2 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <form onSubmit={handleSubmit} className={`arrive flex flex-col gap-4 ${PANNEAU_CLIENT}`}>
        <div>
          <h1 className="font-display text-[clamp(2.75rem,12.5vw,5.25rem)] font-extrabold leading-[0.88] tracking-[-0.05em] [text-wrap:balance]">Coller un message</h1>
          <p className="mt-3 text-[18px] leading-snug text-steel">Le message du client, tel quel.</p>
        </div>
        <textarea
          required
          rows={8}
          placeholder={`Exemple :\n\nBonjour, je me présente M. Dupont. J'aimerais refaire ma salle de bain. Vous seriez dispo mardi vers 14h pour passer voir ? Mon numéro : 06 12 34 56 78`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-label="Message du client"
          className={`${CHAMP} min-h-[15rem] flex-1 resize-none !rounded-[26px] !rounded-bl-[7px] !px-5 py-4 text-[19px] leading-relaxed`}
        />
        {/* 27/09 — Un appui pour coller le message copié : avec des gants,
            l'appui long dans un champ puis « Coller » est un vrai effort.
            Si le téléphone refuse l'accès au presse-papiers, le champ
            reste là, comme avant. */}
        {!message.trim() && (
          <button
            type="button"
            onClick={async () => {
              try {
                const texte = await navigator.clipboard.readText();
                if (texte.trim()) setMessage(texte);
              } catch {
                // Accès refusé : on colle à la main dans le champ.
              }
            }}
            className={BOUTON_CREUX_LARGE}
          >
            Coller le message copié
          </button>
        )}

        {erreur && <p className={`!mt-0 ${ERREUR}`}>{erreur}</p>}

        <div className="sticky bottom-[calc(var(--barre-bas,0px)+env(safe-area-inset-bottom)+0.5rem)] z-10 sm:static">
          <button type="submit" disabled={chargement || rechercheEnCours} className={BOUTON_PLEIN_LARGE}>
            {rechercheEnCours
              ? "Un instant…"
              : chargement
                ? "Préparation du projet…"
                : "Préparer le projet"}
          </button>
        </div>
        <p className="flex items-center gap-1.5 text-[17px] leading-snug text-steel">
          <IconeEtincelle className="h-4 w-4 shrink-0 text-ink" />
          Préparé avec l&apos;IA. Vous relisez avant de créer.
        </p>
      </form>
      <CeQueCompyoPrepare />
    </div>
  );
}
