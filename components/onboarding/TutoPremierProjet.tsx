"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { IconeChevron, IconeMessage, IconePlus } from "@/components/projet/icones";
import {
  BOUTON_CLAIR_LARGE,
  BOUTON_PLEIN_LARGE,
  BOUTON_TEXTE_DISCRET,
  CARTE,
  CREUX,
  GROUPE,
  LIGNE,
  OUVRE,
  TITRE_ECRAN,
  TUILE_ICONE,
} from "@/components/ui/recettes";

// ============================================================
// Le mini-tuto du premier lancement (03/10, demande du fondateur).
//
// 13/10 — sur ordinateur, la démonstration montre l'ordinateur (la barre
// de gauche et « Nouveau projet », la feuille au milieu) au lieu d'un
// téléphone : avant, un artisan sur PC apprenait à toucher un « + » qu'il
// n'avait pas.
//
// Comme dans un jeu vidéo : on fait une fois, pour de faux, le geste le
// plus important — créer un projet à partir d'une demande de client — et
// on le refait ensuite tout seul. Cinq écrans, une action à chaque écran
// (c'est l'artisan qui touche, l'écran ne défile pas tout seul), rien n'est
// enregistré, « Passer » toujours visible.
//
// Joué une seule fois par appareil (clé locale). « Revoir le tuto » dans le
// Guide le relance (événement compyo:ouvrir-tuto). À la fin, l'écran
// d'installation existant (PremierLancement) prend la suite s'il y a lieu
// (événement compyo:tuto-termine).
//
// Rien ne pulse : ce qu'il faut toucher porte un anneau bleu fixe. Le tuto
// porte lui-même data-da="atelier" : c'est le premier écran vu après
// l'inscription, même hors du tableau de bord (banc d'aperçu).
// ============================================================

/** L'anneau qui montre où toucher (fixe, sans pulsation). */
const CIBLE = "ring-2 ring-lien ring-offset-2 ring-offset-surface";
/** Les formes grises de la fausse application. */
const VIDE = "rounded-[10px] bg-gris-clair/60";

export const CLE_TUTO_VU = "compyo-tuto-premier-projet-vu";

type Etape = "intro" | "plus" | "choix" | "lecture" | "fiche" | "fin";
type Choix = "coller" | "photo" | "ecrire";

const ORDRE: Etape[] = ["intro", "plus", "choix", "lecture", "fiche", "fin"];

const MESSAGE_CLIENT =
  "Bonjour, je voudrais refaire le plafond de ma cuisine, environ 12 m². Pouvez-vous passer ? Mme Garnier, 06 12 34 56 78";

export function tutoDejaVu(): boolean {
  try {
    return window.localStorage.getItem(CLE_TUTO_VU) === "1";
  } catch {
    return true; // Stockage indisponible : on ne bloque jamais l'accès.
  }
}

export function TutoPremierProjet() {
  const [visible, setVisible] = useState(false);
  const [etape, setEtape] = useState<Etape>("intro");
  const [choix, setChoix] = useState<Choix>("coller");
  const [lu, setLu] = useState(false);
  const grand = useGrandEcran();

  useEffect(() => {
    if (!tutoDejaVu()) setVisible(true);
    const rouvrir = () => {
      setEtape("intro");
      setLu(false);
      setVisible(true);
    };
    window.addEventListener("compyo:ouvrir-tuto", rouvrir);
    return () => window.removeEventListener("compyo:ouvrir-tuto", rouvrir);
  }, []);

  // « Compyo lit le message » : une courte attente, puis le brouillon.
  useEffect(() => {
    if (etape !== "lecture") return;
    setLu(false);
    const t = setTimeout(() => setLu(true), 1300);
    return () => clearTimeout(t);
  }, [etape]);

  function terminer(ouvrirCapture: boolean) {
    setVisible(false);
    try {
      window.localStorage.setItem(CLE_TUTO_VU, "1");
    } catch {
      // Sans conséquence : au pire, le tuto se rejoue une fois.
    }
    window.dispatchEvent(new CustomEvent("compyo:tuto-termine", { detail: { capture: ouvrirCapture } }));
    // Le vrai premier projet, tout de suite : la même feuille que le [+].
    if (ouvrirCapture) setTimeout(() => window.dispatchEvent(new Event("compyo:ouvrir-capture")), 250);
  }

  if (!visible) return null;
  const rang = ORDRE.indexOf(etape);
  // Sur ordinateur, la démonstration montre l'ordinateur : la barre de
  // gauche et son bouton « Nouveau projet », la feuille au milieu de
  // l'écran. Sur téléphone, le téléphone et son « + ».
  const Maquette = grand ? Fenetre : Telephone;

  return (
    <div
      data-da="atelier"
      role="dialog"
      aria-modal="true"
      aria-label="Tuto : créer un projet"
      className="fixed inset-0 z-[70] flex flex-col bg-paper text-ink sm:items-center sm:justify-center sm:bg-nuit/50 sm:p-6"
    >
      <div className="flex h-full w-full flex-col bg-paper sm:h-auto sm:max-h-[92vh] sm:max-w-xl sm:rounded-xl sm:border sm:border-gris-clair sm:bg-surface sm:shadow-feuille md:max-w-4xl">
        {/* En-tête : la progression et « Passer » */}
        <div className="flex min-h-[4rem] items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+0.5rem)] sm:px-8 sm:pt-5">
          <div className="flex gap-1.5" role="img" aria-label={`Étape ${rang + 1} sur ${ORDRE.length}`}>
            {ORDRE.map((e, i) => (
              <span key={e} className={`h-1.5 w-6 rounded-full motion-safe:transition-colors ${i <= rang ? "bg-action" : "bg-gris-clair"}`} />
            ))}
          </div>
          {etape !== "fin" && (
            <button type="button" onClick={() => terminer(false)} className={`-mr-3 ${BOUTON_TEXTE_DISCRET}`}>
              Passer
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4 sm:px-8 sm:pb-8 md:min-h-[26rem] md:justify-center">
          {etape === "intro" && (
            <Ecran
              titre="Créons un projet ensemble."
              sousTitre={"Pour de faux\u00a0: rien n'est enregistré."}
              action={<BoutonPlein onClick={() => setEtape("plus")}>C&apos;est parti</BoutonPlein>}
            >
              <Maquette>
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                  <span className={TUILE_ICONE} aria-hidden>
                    <IconeMessage className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-carte font-semibold text-ink [text-wrap:balance]">Mme Garnier vous écrit sur WhatsApp.</p>
                  <p className="mt-1 text-base text-steel">On va en faire un projet.</p>
                </div>
              </Maquette>
            </Ecran>
          )}

          {etape === "plus" &&
            (grand ? (
              <Ecran titre={"Cliquez sur «\u00a0Nouveau projet\u00a0»."} sousTitre={"En haut à gauche : c'est par là qu'arrive tout nouveau projet."}>
                <Fenetre
                  bouton={
                    <button type="button" onClick={() => setEtape("choix")} className={`${FAUX_BOUTON} ${CIBLE}`}>
                      <IconePlus className="h-4 w-4" /> Nouveau projet
                    </button>
                  }
                >
                  <div className="flex-1 p-4">
                    <p className="text-carte font-semibold text-ink">Aujourd&apos;hui</p>
                    <div className={`mt-4 h-20 ${VIDE}`} />
                    <div className={`mt-3 h-12 ${VIDE}`} />
                  </div>
                </Fenetre>
              </Ecran>
            ) : (
              <Ecran titre="Touchez le +" sousTitre="C'est par là qu'arrive tout nouveau projet.">
                <Telephone>
                  <div className="flex-1 p-4">
                    <p className="text-carte font-semibold text-ink">Aujourd&apos;hui</p>
                    <div className={`mt-4 h-24 ${VIDE}`} />
                    <div className={`mt-3 h-14 ${VIDE}`} />
                  </div>
                  <div className="flex h-16 items-center justify-around border-t border-gris-clair bg-surface px-2">
                    <span className={`h-2 w-9 ${VIDE}`} />
                    <span className={`h-2 w-9 ${VIDE}`} />
                    <button
                      type="button"
                      onClick={() => setEtape("choix")}
                      aria-label="Nouveau projet"
                      // Le même « + » que la vraie barre du bas.
                      className={`grid h-12 w-12 place-items-center rounded-[10px] bg-surface text-lien ${CIBLE}`}
                    >
                      <IconePlus className="h-6 w-6" />
                    </button>
                    <span className={`h-2 w-9 ${VIDE}`} />
                    <span className={`h-2 w-9 ${VIDE}`} />
                  </div>
                </Telephone>
              </Ecran>
            ))}

          {etape === "choix" && (
            <Ecran titre="Choisissez comment il arrive." sousTitre="Les trois mènent au même projet.">
              <Maquette>
                <div className={`flex flex-1 flex-col bg-nuit/20 ${grand ? "items-center justify-center p-4" : "justify-end"}`}>
                  <div className={`bg-surface ${grand ? "w-full max-w-[19rem] rounded-xl shadow-feuille" : "rounded-t-xl"}`}>
                    <p className="px-4 pb-2 pt-4 text-carte font-semibold text-ink">Nouveau projet</p>
                    <div className="divide-y divide-gris-clair border-t border-gris-clair">
                      {(
                        [
                          ["coller", "Coller un message"],
                          ["photo", "Photo ou capture"],
                          ["ecrire", "Écrire moi-même"],
                        ] as const
                      ).map(([cle, libelle]) => (
                        <button
                          key={cle}
                          type="button"
                          onClick={() => {
                            setChoix(cle);
                            setEtape("lecture");
                          }}
                          className={`flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left text-base font-medium text-ink ${OUVRE}`}
                        >
                          {libelle}
                          <IconeChevron className="h-5 w-5 shrink-0 text-steel" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Maquette>
            </Ecran>
          )}

          {etape === "lecture" && (
            <Ecran
              titre={lu ? "Compyo a tout rangé." : "Compyo lit la demande…"}
              sousTitre={lu ? "Vous vérifiez, puis vous créez." : "Vous, vous continuez votre chantier."}
              action={lu ? <BoutonPlein onClick={() => setEtape("fiche")}>Créer le projet</BoutonPlein> : undefined}
            >
              <Maquette>
                <div className="flex-1 space-y-3 p-4">
                  <div className={`p-3.5 ${CREUX}`}>
                    <p className="text-sm text-steel">
                      {choix === "photo" ? "Capture d'écran" : choix === "ecrire" ? "Vous avez écrit (ou dicté)" : "Mme Garnier"}
                    </p>
                    <p className="mt-1 text-base leading-snug text-ink">
                      {choix === "ecrire" ? "Garnier, plafond cuisine 12\u00a0m², 06\u00a012\u00a034\u00a056\u00a078" : MESSAGE_CLIENT}
                    </p>
                  </div>
                  {lu ? (
                    <div className={GROUPE}>
                      <Champ nom="Client" valeur="Mme Garnier" />
                      <Champ nom="Téléphone" valeur={"06\u00a012\u00a034\u00a056\u00a078"} />
                      <Champ nom="Travaux" valeur={"Plafond de cuisine, 12\u00a0m²"} />
                    </div>
                  ) : (
                    <div className="space-y-2" aria-hidden>
                      <div className={`h-11 ${VIDE}`} />
                      <div className={`h-11 ${VIDE}`} />
                      <div className={`h-11 ${VIDE}`} />
                    </div>
                  )}
                </div>
              </Maquette>
            </Ecran>
          )}

          {etape === "fiche" && (
            <Ecran titre="Le projet est créé." sousTitre="Rassurez le client en un geste.">
              <Maquette>
                <div className="flex-1 p-4">
                  <p className="text-carte font-semibold text-ink">Mme Garnier</p>
                  <p className="text-base text-steel">Plafond de cuisine, 12&nbsp;m²</p>
                  <div className={`mt-4 p-4 ${CARTE}`}>
                    <p className="text-sm text-steel">Maintenant</p>
                    <p className="mt-0.5 text-carte font-semibold text-ink">Nouvelle demande</p>
                    <button type="button" onClick={() => setEtape("fin")} className={`mt-4 ${BOUTON_PLEIN_LARGE} !px-4 ${CIBLE}`}>
                      Répondre&nbsp;: bien reçu
                    </button>
                  </div>
                </div>
              </Maquette>
            </Ecran>
          )}

          {etape === "fin" && (
            <Ecran
              titre="Bravo, c'est tout."
              sousTitre={"Le message part par vos SMS ou votre WhatsApp\u00a0: c'est vous qui envoyez."}
              action={
                <div className="flex w-full flex-col gap-2">
                  <BoutonPlein onClick={() => terminer(true)}>À moi&nbsp;: mon premier projet</BoutonPlein>
                  <button type="button" onClick={() => terminer(false)} className={BOUTON_CLAIR_LARGE}>
                    Plus tard
                  </button>
                </div>
              }
            >
              <ol className={GROUPE}>
                {[grand ? "Cliquez sur « Nouveau projet »" : "Touchez +", "Choisissez comment ça arrive", "Vérifiez, créez, répondez"].map((t, i) => (
                  <li key={t} className={LIGNE}>
                    <span className="w-4 shrink-0 text-base font-semibold tabular-nums text-steel">{i + 1}</span>
                    <span className="text-base text-ink">{t}</span>
                  </li>
                ))}
              </ol>
            </Ecran>
          )}
        </div>
      </div>
    </div>
  );
}

/** Ordinateur à partir de 640 px : la même limite que la barre latérale
 *  (components/dashboard/Sidebar.tsx). */
function useGrandEcran(): boolean {
  const [grand, setGrand] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const maj = () => setGrand(mq.matches);
    maj();
    mq.addEventListener("change", maj);
    return () => mq.removeEventListener("change", maj);
  }, []);
  return grand;
}

function Ecran({
  titre,
  sousTitre,
  action,
  children,
}: {
  titre: string;
  sousTitre: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  // Téléphone : le titre, l'image, puis le bouton sous le pouce.
  // Ordinateur (à partir de 768 px) : le texte et le bouton à gauche,
  // l'image à droite.
  return (
    <div className="flex flex-1 flex-col md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-10">
      <div>
        <h2 className={TITRE_ECRAN}>{titre}</h2>
        <p className="mt-2 text-base text-steel [text-wrap:pretty]">{sousTitre}</p>
        {action && <div className="mt-6 hidden md:block">{action}</div>}
      </div>
      <div className="mt-6 flex flex-1 flex-col md:mt-0 md:justify-center">{children}</div>
      {action && <div className="mt-5 md:hidden">{action}</div>}
    </div>
  );
}

/** Un faux téléphone, pour qu'on comprenne que c'est une démonstration. */
function Telephone({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[340px] w-full max-w-[320px] flex-1 flex-col overflow-hidden rounded-xl border border-contour/60 bg-paper">
      {children}
    </div>
  );
}

const FAUX_BOUTON =
  "flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[10px] border border-gris-clair bg-surface text-sm font-semibold text-lien";

/** Une fausse fenêtre de Compyo sur ordinateur : la barre de gauche comme la
 *  vraie, et la page à droite. `bouton` prend la place de « Nouveau projet »
 *  quand c'est lui qu'il faut toucher. */
function Fenetre({ children, bouton }: { children: ReactNode; bouton?: ReactNode }) {
  return (
    <div className="flex min-h-[300px] w-full flex-1 overflow-hidden rounded-xl border border-gris-clair bg-paper md:aspect-[16/11] md:min-h-0 md:flex-none">
      <div className="flex w-[38%] max-w-[11.5rem] shrink-0 flex-col gap-3 border-r border-gris-clair bg-surface p-3" aria-hidden={bouton ? undefined : true}>
        <div className="flex items-center gap-1.5 text-ink">
          <CompyoMark variante="mono" taille={16} />
          <span className="text-sm font-semibold">Compyo</span>
        </div>
        {bouton ?? (
          <span className={FAUX_BOUTON}>
            <IconePlus className="h-4 w-4" /> Nouveau projet
          </span>
        )}
        {["Aujourd'hui", "Projets", "Planning", "Argent"].map((l) => (
          <span key={l} className="px-1 text-sm text-steel">
            {l}
          </span>
        ))}
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

function Champ({ nom, valeur }: { nom: string; valeur: string }) {
  return (
    <p className="flex min-h-11 items-center justify-between gap-3 px-3.5 text-sm">
      <span className="text-steel">{nom}</span>
      <span className="min-w-0 break-words text-right font-medium text-ink">{valeur}</span>
    </p>
  );
}

function BoutonPlein({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={BOUTON_PLEIN_LARGE}>
      {children}
    </button>
  );
}
