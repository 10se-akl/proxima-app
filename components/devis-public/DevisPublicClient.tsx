"use client";

import { useEffect, useRef, useState } from "react";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { Button } from "@/components/ui/Button";
import { DocumentDevis } from "@/components/devis/DocumentDevis";
import { telechargerPdfDevis } from "@/components/devis/pdf/genererPdf";
import { construireModeleDevis, sourceDepuisDevisPublic } from "@/lib/devis/modeleDocument";
import { nomEntreprise } from "@/lib/devis/mentionsLegales";
import {
  BOUTON_ALERTE,
  BOUTON_PLEIN_LARGE,
  BOUTON_TEXTE,
  CHAMP,
  ERREUR,
  FOCUS,
  LIBELLE,
  PANNEAU_CLIENT,
  PANNEAU_NOTE,
  PANNEAU_VOUS,
  euros,
} from "@/components/ui/recettes";
import type { DevisPublic } from "@/types";

const GRAND_TITRE = "font-display text-[clamp(2.75rem,12vw,5rem)] font-extrabold leading-[0.88] tracking-[-0.05em] [text-wrap:balance]";

// ============================================================
// Signature électronique en ligne (08/09) — voir Module 31,
// supabase/schema.sql. Écran public, sans compte, ouvert depuis le lien
// envoyé au client. Volontairement sobre : c'est un document à lire et une
// décision à prendre, pas une page marketing.
//
// 17/09 — le devis lui-même est rendu par components/devis/DocumentDevis,
// le même composant que l'aperçu de l'artisan : ce que le client lit ici
// est exactement ce que l'artisan a validé.
// ============================================================

// Pavé de signature — dessin au doigt/à la souris sur un <canvas>, sans
// bibliothèque externe (juste des événements pointer, unifiés souris/tactile
// par le navigateur). "Effacer" remet à zéro ; l'image n'est produite
// (toDataURL) qu'au moment de la validation, pas à chaque trait.
function PavéSignature({ canvasRef }: { canvasRef: React.RefObject<HTMLCanvasElement> }) {
  const dessineRef = useRef(false);

  function position(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const echelleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const echelleY = rect.height > 0 ? canvas.height / rect.height : 1;
    return { x: (e.clientX - rect.left) * echelleX, y: (e.clientY - rect.top) * echelleY };
  }

  function demarrer(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    dessineRef.current = true;
    const { x, y } = position(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    canvas.setPointerCapture(e.pointerId);
  }

  function dessiner(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dessineRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { x, y } = position(e);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1F2937";
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function arreter() {
    dessineRef.current = false;
  }

  function effacer() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Design v3 (25/10) : le pavé a un contour visible (jeton `contour` :
  // avant, blanc sur blanc, on ne voyait pas où signer) et « Effacer » est
  // un petit bouton dans son coin haut droit (cible de 48 px), plutôt qu'un
  // mot souligné perdu dessous.
  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={500}
        height={160}
        onPointerDown={demarrer}
        onPointerMove={dessiner}
        onPointerUp={arreter}
        onPointerLeave={arreter}
        role="img"
        aria-label="Zone de signature (facultative)"
        className="h-48 w-full cursor-crosshair touch-none rounded-[24px] rounded-br-[7px] bg-white ring-2 ring-inset ring-contour"
      />
      {/* Le pavé reste blanc dans les deux thèmes : le tracé est à l'encre
          sombre (strokeStyle ci-dessus), comme sur une feuille. Le bouton
          posé dessus prend donc les jetons du papier (.document-papier :
          steel = gris foncé, même en mode sombre). */}
      <span className="document-papier absolute right-1 top-1">
        <button
          type="button"
          onClick={effacer}
          className={`inline-flex min-h-12 items-center rounded-full px-4 text-[17px] font-bold text-[#46524d] motion-safe:transition-colors active:bg-black/10 sm:hover:bg-black/5 ${FOCUS}`}
        >
          Effacer
        </button>
      </span>
    </div>
  );
}

export function DevisPublicClient({ devisId }: { devisId: string }) {
  const [devis, setDevis] = useState<DevisPublic | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);

  const [nomSignataire, setNomSignataire] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState<"accepte" | "refuse" | null>(null);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [reponseEnregistree, setReponseEnregistree] = useState<"accepte" | "refuse" | null>(null);
  // Refus en deux temps, dans la page : la fenêtre grise du navigateur
  // (window.confirm) faisait "bug" sur un document censé inspirer confiance.
  const [confirmerRefus, setConfirmerRefus] = useState(false);
  const [pdfEnCours, setPdfEnCours] = useState(false);
  const [erreurPdf, setErreurPdf] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        const res = await fetch(`/api/devis-public/${devisId}`);
        const data = await res.json();
        if (annule) return;
        if (!res.ok) {
          setErreurChargement(data?.error ?? "Devis introuvable.");
          return;
        }
        setDevis(data.devis);
      } catch {
        if (!annule) setErreurChargement("Impossible de contacter le serveur. Vérifiez votre connexion.");
      } finally {
        if (!annule) setChargement(false);
      }
    })();
    return () => {
      annule = true;
    };
  }, [devisId]);

  const nomArtisan = devis ? nomEntreprise(devis.mentions_legales, "L'artisan") : "L'artisan";
  const modele = devis
    ? construireModeleDevis({
        source: sourceDepuisDevisPublic(devis),
        mentions: devis.mentions_legales,
        client: {
          nom: devis.nom_client,
          adresse: devis.adresse_client,
          telephone: devis.telephone_client,
        },
        logoUrl: devis.logo_url,
        nomDeRepli: "Votre artisan",
        signature: devis.signe_le ? { nom: null, le: devis.signe_le, image: null } : null,
      })
    : null;

  async function telechargerPdf() {
    if (!modele) return;
    setErreurPdf(false);
    setPdfEnCours(true);
    try {
      await telechargerPdfDevis(modele);
    } catch (e) {
      console.error("PDF du devis :", e);
      setErreurPdf(true);
    } finally {
      setPdfEnCours(false);
    }
  }

  async function repondre(reponse: "accepte" | "refuse") {
    if (reponse === "accepte" && !nomSignataire.trim()) {
      setErreurEnvoi("Indiquez votre nom pour accepter et signer ce devis.");
      return;
    }
    if (reponse === "refuse" && !confirmerRefus) {
      setConfirmerRefus(true);
      return;
    }

    setEnvoiEnCours(reponse);
    setErreurEnvoi(null);

    // Le tracé n'est envoyé que s'il y a réellement quelque chose de dessiné
    // — un canvas vide exporté en PNG n'a aucune valeur de preuve, autant
    // ne pas l'envoyer et se reposer sur le nom saisi + l'horodatage/IP.
    const canvas = canvasRef.current;
    const aUnTrace = canvas && !estCanvasVide(canvas);
    const signatureData = reponse === "accepte" && aUnTrace ? canvas!.toDataURL("image/png") : null;

    try {
      const res = await fetch(`/api/devis-public/${devisId}/repondre`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reponse,
          nomSignataire: reponse === "accepte" ? nomSignataire.trim() : undefined,
          signatureData,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErreurEnvoi(data?.error ?? "Impossible d'enregistrer votre réponse. Réessayez.");
        return;
      }
      setReponseEnregistree(reponse);
      // Le document affiché (et imprimé) porte aussitôt la mention de
      // signature, sans attendre un rechargement.
      if (reponse === "accepte") {
        setDevis((d) => (d ? { ...d, signe_le: new Date().toISOString() } : d));
      }
    } catch {
      setErreurEnvoi("Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.");
    } finally {
      setEnvoiEnCours(null);
    }
  }

  // Ce que la page sait déjà de la réponse — exactement les mêmes
  // conditions qu'avant, nommées une fois pour l'en-tête et le bloc du bas.
  // 12/11 — ancien lien : une version plus récente du devis a été envoyée
  // au client. On ne propose plus de la signer.
  const remplace = !!devis?.remplace && !reponseEnregistree;
  // 12/11 — le projet est accepté, mais sur une AUTRE version : ne pas
  // écrire « Vous avez validé le devis n° X » pour celle-ci.
  // 29/12 — Une version que CE client a refusée le reste, même si le chantier
  // a repris sur l'accord précédent : ni « Remplacé », ni « Accepté ».
  const refusee = devis?.devis_statut === "refuse" && !reponseEnregistree;
  const autreSignee = !!devis?.autre_version_signee && !reponseEnregistree && !refusee;
  const reponseConnue =
    !!devis &&
    !remplace &&
    !!(
      reponseEnregistree ||
      devis.devis_statut === "refuse" ||
      ["accepte", "en_cours", "termine"].includes(devis.demande_statut ?? "")
    );
  const estAccepte =
    !!devis &&
    !autreSignee &&
    !refusee &&
    (reponseEnregistree === "accepte" || ["accepte", "en_cours", "termine"].includes(devis.demande_statut ?? ""));
  // Les deux conditions que le client cherche avant de signer, reprises
  // telles quelles du document (aucun calcul ici).
  const validite = modele?.conditions.find((c) => c.libelle === "Validité de l'offre") ?? null;
  const acompte = modele?.conditions.find((c) => c.libelle === "Acompte à la signature") ?? null;

  return (
    // Design v3 (24/10) : la page publique prend les jetons et la police de
    // l'application (data-da="atelier", voir app/globals.css). Fond uni :
    // plus de halo orange en dégradé.
    <div data-da="atelier" className="min-h-screen bg-paper px-2 pb-8 pt-2 sm:px-4 sm:pt-4">
      <main className="mx-auto max-w-5xl">
        {chargement && (
          <p role="status" className={`flex min-h-[60vh] items-end font-display text-[clamp(2.5rem,11vw,4.5rem)] font-extrabold leading-[0.9] tracking-[-0.045em] ${PANNEAU_CLIENT}`}>
            Chargement du devis…
          </p>
        )}

        {erreurChargement && !chargement && (
          <div className={`flex min-h-[60vh] items-end ${PANNEAU_CLIENT}`}>
            <p className="max-w-[16em] font-display text-[clamp(2rem,8vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">{erreurChargement}</p>
          </div>
        )}

        {devis && modele && !erreurChargement && (
          <>
            {/* 29/12 (« Le fil ») : le message de l'artisan, en vert, comme il
                l'a envoyé — qui, combien, jusqu'à quand. Tout vient du même
                modèle que le document : aucun chiffre n'est recalculé. */}
            <header className={`arrive ${PANNEAU_VOUS} sm:!p-10`}>
              <div className="flex items-center gap-4">
                {modele.emetteur.logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={modele.emetteur.logoUrl} alt="" className="h-16 w-16 shrink-0 rounded-[20px] rounded-bl-[6px] bg-white object-contain p-1.5" />
                )}
                <h1 className="min-w-0 break-words font-display text-[clamp(1.6rem,7vw,2.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
                  <span className="block text-[18px] font-bold leading-tight tracking-normal">Devis de</span>
                  {modele.emetteur.nom}
                </h1>
              </div>

              <p className="mt-10 whitespace-nowrap font-display text-[clamp(3.1rem,16vw,8rem)] font-extrabold leading-[0.82] tracking-[-0.06em] tabular-nums">
                {euros(modele.totaux.totalTtc, true)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="font-display text-[21px] font-bold leading-tight">{modele.totaux.libelleTotal}</p>
                {reponseConnue && !autreSignee && (
                  <span className="rounded-full bg-white px-4 py-2 font-display text-[17px] font-bold leading-none text-[#0e1512]">{estAccepte ? "Accepté" : "Refusé"}</span>
                )}
                {(remplace || autreSignee) && (
                  <span className="rounded-full bg-white px-4 py-2 font-display text-[17px] font-bold leading-none text-[#0e1512]">Remplacé</span>
                )}
              </div>
              <p className="mt-2 text-[17px]">
                Devis n°&nbsp;<span className="tabular-nums">{modele.numero}</span> du {modele.date}
              </p>
              {(validite || acompte) && (
                <dl className="mt-7 grid gap-2 sm:grid-cols-2">
                  {[validite, acompte].map((c) =>
                    c ? (
                      <div key={c.libelle} className="rounded-[22px] rounded-br-[6px] bg-[#056230] px-5 py-4">
                        <dt className="text-[16px]">{c.libelle}</dt>
                        {/* L'espace fine des milliers (U+202F, presque invisible)
                            devient une insécable lisible : même texte. */}
                        <dd className="mt-1 font-display text-[20px] font-bold leading-tight">{c.valeur.replace(/\u202f/g, "\u00a0")}</dd>
                      </div>
                    ) : null
                  )}
                </dl>
              )}
              {!reponseConnue && !remplace && (
                <a href="#votre-reponse" className={`mt-7 sm:!w-fit sm:px-12 ${BOUTON_PLEIN_LARGE}`}>
                  Aller à la signature
                  {/* 25/10 — la flèche dit que c'est un lien (il descend à la signature). */}
                  <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </a>
              )}
            </header>

            {/* Sur papier, la zone "Bon pour accord" n'apparaît que si le
                client imprime : à l'écran, il signe juste en dessous. */}
            <div className="mt-2 rounded-[28px] rounded-bl-[8px] bg-client p-2 sm:rounded-[36px] sm:rounded-bl-[8px] sm:p-8 print:rounded-none print:bg-transparent print:p-0">
              <DocumentDevis modele={modele} zoneSignature="impression" />
              <div className="p-2 pt-4 sm:px-0 sm:pb-0 sm:pt-6">
                <Button variant="secondary" className="w-full sm:w-auto" onClick={telechargerPdf} loading={pdfEnCours}>
                  {!pdfEnCours && <IconeTelecharger />}
                  Télécharger le devis en PDF
                </Button>
                {erreurPdf && (
                  <p role="alert" className={ERREUR}>
                    Le PDF n&apos;a pas pu être préparé. Vérifiez votre connexion et réessayez.
                  </p>
                )}
              </div>
            </div>

            <section id="votre-reponse" className="mt-2 scroll-mt-2">
              {remplace || autreSignee ? (
                <div role="status" className={`${PANNEAU_NOTE} sm:!p-10`}>
                  <p className={GRAND_TITRE}>Ce devis a été remplacé</p>
                  <p className="mt-4 max-w-2xl text-[18px] leading-snug text-steel">
                    {autreSignee
                      ? `Une autre version de ce devis a déjà été acceptée. ${nomArtisan} a votre accord : rien d'autre à faire ici.`
                      : `${nomArtisan} vous a envoyé une version plus récente de ce devis. Ouvrez le dernier lien reçu pour la lire et la signer.`}
                  </p>
                </div>
              ) : reponseConnue ? (
                // Retravaillé le 13/09 : ce bloc est le dernier écran que
                // voit le client après avoir engagé plusieurs milliers
                // d'euros. On confirme clairement, on rappelle ce qui a été
                // accepté, et on dit ce qu'il se passe ensuite.
                <div role="status" className={`${estAccepte ? PANNEAU_VOUS : PANNEAU_NOTE} sm:!p-10`}>
                  {estAccepte ? (
                    <>
                      <span className="grid h-20 w-20 place-items-center rounded-full bg-white text-envoi">
                        <IconeCoche className="h-11 w-11" />
                      </span>
                      <p className={`mt-7 ${GRAND_TITRE}`}>Devis accepté, merci&nbsp;!</p>
                      <p className="mt-4 max-w-2xl text-[18px] leading-snug">
                        Vous avez validé le devis n°{"\u00a0"}{devis.numero} d&apos;un montant de{" "}
                        <span className="whitespace-nowrap font-bold">
                          {euros(devis.total_estime, true)}{"\u00a0"}TTC
                        </span>
                        {devis.accepte_le
                          ? `, le ${new Date(devis.accepte_le).toLocaleDateString("fr-FR")}`
                          : ""}
                        .
                      </p>
                      <p className="mt-3 max-w-2xl text-[18px] leading-snug">
                        {nomArtisan} en a été prévenu et vous recontactera
                        pour convenir de la date des travaux. Vous pouvez conserver ce devis en PDF
                        avec le bouton ci-dessus.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className={GRAND_TITRE}>Devis refusé</p>
                      <p className="mt-4 max-w-2xl text-[18px] leading-snug text-steel">
                        {nomArtisan} en a été prévenu. Si c&apos;est une
                        erreur, ou si vous souhaitez faire modifier quelque chose, contactez-le
                        directement : il peut vous envoyer un nouveau devis.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className={`${PANNEAU_NOTE} sm:!p-10`}>
                  <h2 className={GRAND_TITRE}>Votre réponse</h2>

                  <div className="mt-7">
                    <label htmlFor="nom-signataire" className={LIBELLE}>
                      Votre nom (requis pour accepter)
                    </label>
                    <input
                      id="nom-signataire"
                      autoComplete="name"
                      value={nomSignataire}
                      onChange={(e) => setNomSignataire(e.target.value)}
                      placeholder="Prénom Nom"
                      aria-invalid={!!erreurEnvoi}
                      aria-describedby={erreurEnvoi ? "erreur-reponse" : undefined}
                      className={CHAMP}
                    />
                  </div>

                  <div className="mt-6">
                    <p className={LIBELLE}>Signature (optionnel — dessinez avec le doigt ou la souris)</p>
                    <PavéSignature canvasRef={canvasRef} />
                  </div>

                  {erreurEnvoi && (
                    <div className="mt-3">
                      <p id="erreur-reponse" role="alert" className={ERREUR}>
                        {erreurEnvoi}
                      </p>
                    </div>
                  )}

                  {/* La mention manuscrite ("reçu avant l'exécution des
                      travaux, bon pour accord") a ici son équivalent
                      électronique : le client la déclare en cliquant. Lue
                      AVANT le bouton. */}
                  <p className="mt-6 text-[16px] leading-relaxed text-steel [text-wrap:pretty]">
                    En cliquant sur « J&apos;accepte ce devis », vous déclarez l&apos;avoir reçu avant
                    l&apos;exécution des travaux et vous l&apos;acceptez dans les conditions décrites
                    ci-dessus (bon pour accord). Votre nom, la date et l&apos;heure, votre signature, votre
                    adresse IP et le type de votre navigateur sont gardés avec le devis comme preuve
                    d&apos;acceptation.{" "}
                    <a href="/politique-de-confidentialite#client-d-un-artisan" className="underline underline-offset-4">
                      Vos données
                    </a>
                  </p>

                  {confirmerRefus ? (
                    <div className="mt-5 rounded-[24px] rounded-bl-[7px] bg-surface p-5">
                      <p className="font-display text-[22px] font-bold leading-tight text-ink">Vous confirmez refuser ce devis&nbsp;?</p>
                      <p className="mt-2 text-[17px] text-steel">
                        {nomArtisan} en sera prévenu. Il pourra vous proposer un nouveau devis.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => repondre("refuse")}
                          disabled={envoiEnCours !== null}
                          className={BOUTON_ALERTE}
                        >
                          {envoiEnCours === "refuse" ? "Enregistrement…" : "Oui, je refuse"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmerRefus(false)}
                          disabled={envoiEnCours !== null}
                          className={BOUTON_TEXTE}
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Un seul bouton plein, pleine largeur, sous le pouce ;
                    // refuser reste visible, en toutes lettres juste dessous.
                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => repondre("accepte")}
                        disabled={envoiEnCours !== null}
                        className={`!min-h-[4.75rem] !text-[25px] ${BOUTON_PLEIN_LARGE}`}
                      >
                        {envoiEnCours === "accepte" ? (
                          "Enregistrement…"
                        ) : (
                          <>
                            <IconeCoche className="h-7 w-7" />
                            J&apos;accepte ce devis
                          </>
                        )}
                      </button>
                      <p className="mt-3 text-center text-[16px] text-steel">
                        Aucun paiement sur cette page : rien n&apos;est prélevé.
                      </p>
                      <div className="mt-1 flex justify-center">
                        <button
                          type="button"
                          onClick={() => repondre("refuse")}
                          disabled={envoiEnCours !== null}
                          className={BOUTON_TEXTE}
                        >
                          Je refuse
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {/* La marque reste discrète, en pied de page : c'est l'artisan qui
            envoie ce devis. */}
        <footer className="mt-8 flex items-center justify-center gap-2 text-[16px] text-steel">
          {/* Le symbole est décoratif : le nom est déjà écrit à côté. */}
          <span aria-hidden="true" className="inline-flex">
            <CompyoMark taille={18} />
          </span>
          <span>Devis transmis avec Compyo</span>
        </footer>
      </main>
    </div>
  );
}

function IconeCoche({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function IconeTelecharger() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
    </svg>
  );
}

function estCanvasVide(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext("2d");
  if (!ctx) return true;
  const donnees = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  // Un pixel avec un canal alpha > 0 quelque part = quelque chose a été
  // dessiné. Boucle sur le canal alpha uniquement (indice 3, 7, 11...).
  for (let i = 3; i < donnees.length; i += 4) {
    if (donnees[i] !== 0) return false;
  }
  return true;
}
