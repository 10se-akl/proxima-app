"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { IconeCoche, IconeMessage, IconePlus } from "@/components/projet/icones";
import { BOUTON_CREUX_LARGE, BOUTON_PLEIN_LARGE, BOUTON_TEXTE, TITRE_ECRAN } from "@/components/ui/recettes";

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
// Design v3 (24/10) : plus rien ne pulse en boucle — ce qu'il faut toucher
// porte un anneau fixe ; le + et « Nouveau projet » en bleu-nuit comme les
// vrais ; plus de capitales espacées ; cartes surface + ombre douce ; la
// carte « Maintenant » sur la nuit, comme à l'accueil.
//
// Design v3 (25/10) : le tuto porte lui-même data-da="atelier" (les jetons
// et la police Inter de l'application, app/globals.css) : c'est le premier
// écran vu après l'inscription, il ne doit jamais retomber sur le thème du
// site (Manrope, fond plus clair, encre ardoise), même hors du tableau de
// bord (banc d'aperçu). « Plus tard » en BOUTON_CREUX_LARGE ; le faux
// « Nouveau projet » en pilule à l'encre, comme le vrai (BOUTON_PLEIN).
// ============================================================

/** L'anneau qui montre où toucher (fixe, sans pulsation). */
const CIBLE = "ring-[4px] ring-offset-[3px]";

/** 29/12 (« Le fil ») — le tuto apprend aussi les couleurs : gris, le client
 *  écrit ; jaune, à vous d'agir ou à relire ; noir, maintenant ; vert,
 *  c'est parti. Le fond de l'écran change avec l'étape. */
const TON_ETAPE: Record<Etape, string> = {
  intro: "sur-client bg-client text-ink",
  plus: "sur-pret bg-pret text-ink",
  choix: "sur-pret bg-pret text-ink",
  lecture: "sur-pret bg-pret text-ink",
  fiche: "sur-nuit bg-nuit text-white",
  fin: "sur-vous bg-envoi text-white",
};
/** Dans la fausse application, on revient toujours aux jetons d'un fond clair. */
const FAUX_ECRAN = "sur-client overflow-hidden bg-white text-ink";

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
      className="fixed inset-0 z-[70] flex flex-col bg-paper p-2 sm:items-center sm:justify-center sm:bg-nuit/70 sm:p-6"
    >
      <div
        className={`flex h-full w-full flex-col rounded-[34px] motion-safe:transition-colors motion-safe:duration-300 sm:h-auto sm:max-h-[92vh] sm:max-w-xl sm:rounded-[44px] md:max-w-5xl ${etape === "fin" ? "!rounded-br-[8px]" : "!rounded-bl-[8px]"} ${TON_ETAPE[etape]}`}
      >
        {/* En-tête : la progression et « Passer » */}
        <div className="flex min-h-[4rem] items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+0.75rem)] sm:px-9 sm:pt-7">
          <div className="flex gap-1.5" aria-label={`Étape ${rang + 1} sur ${ORDRE.length}`}>
            {ORDRE.map((e, i) => (
              <span key={e} className={`h-2.5 rounded-full motion-safe:transition-all ${i === rang ? "w-8" : "w-2.5"} ${i <= rang ? "bg-ink" : "bg-ink/25"}`} />
            ))}
          </div>
          {etape !== "fin" && (
            <button
              type="button"
              onClick={() => terminer(false)}
              className={`-mr-3 ${BOUTON_TEXTE}`}
            >
              Passer
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-5 sm:px-9 sm:pb-9 md:min-h-[28rem] md:justify-center">
          {etape === "intro" && (
            <Ecran
              titre="Créons un projet ensemble."
              sousTitre={"Pour de faux : rien n'est enregistré."}
              action={<BoutonPlein onClick={() => setEtape("plus")}>C&apos;est parti</BoutonPlein>}
            >
              <Maquette>
                <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-ink text-white" aria-hidden>
                    <IconeMessage className="h-7 w-7" />
                  </span>
                  <p className="font-display text-[24px] font-extrabold leading-[1] tracking-[-0.03em] text-ink">Mme Garnier vous écrit sur WhatsApp.</p>
                  <p className="text-[17px] text-steel">On va en faire un projet.</p>
                </div>
              </Maquette>
            </Ecran>
          )}

          {etape === "plus" &&
            (grand ? (
              <Ecran titre={"Cliquez sur «\u00a0Nouveau projet\u00a0»."} sousTitre={"En haut à gauche : c'est par là qu'arrive tout nouveau projet."}>
                <Fenetre
                  bouton={
                    <button
                      type="button"
                      onClick={() => setEtape("choix")}
                      className={`flex min-h-12 w-full items-center justify-center gap-1.5 rounded-[18px] rounded-bl-[5px] bg-pret font-display text-[15px] font-bold leading-tight text-ink ring-white ring-offset-nuit ${CIBLE}`}
                    >
                      <IconePlus className="h-3.5 w-3.5" /> Nouveau projet
                    </button>
                  }
                >
                  <div className="flex-1 px-4 pt-4">
                    <p className="font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink">Aujourd&apos;hui</p>
                    <div className="mt-3 h-20 rounded-[20px] rounded-bl-[6px] bg-client" />
                    <div className="mt-1.5 h-12 rounded-[18px] rounded-bl-[6px] bg-client" />
                  </div>
                </Fenetre>
              </Ecran>
            ) : (
              <Ecran titre="Touchez le +" sousTitre="C'est par là qu'arrive tout nouveau projet.">
                <Telephone>
                  <div className="flex-1 px-4 pt-4">
                    <p className="font-display text-[30px] font-extrabold tracking-[-0.04em] text-ink">Aujourd&apos;hui</p>
                    <div className="mt-3 h-24 rounded-[22px] rounded-bl-[6px] bg-client" />
                    <div className="mt-1.5 h-14 rounded-[20px] rounded-bl-[6px] bg-client" />
                  </div>
                  <div className="relative m-2 flex h-[4.75rem] items-center justify-around rounded-[26px] bg-nuit px-2">
                    <span className="h-2 w-9 rounded-full bg-white/35" />
                    <span className="h-2 w-9 rounded-full bg-white/35" />
                    <button
                      type="button"
                      onClick={() => setEtape("choix")}
                      aria-label="Nouveau projet"
                      // Le même « + » que la vraie barre du bas (Sidebar.tsx).
                      className={`grid h-14 w-16 place-items-center rounded-[20px] rounded-bl-[6px] bg-pret text-ink ring-white ring-offset-nuit ${CIBLE}`}
                    >
                      <IconePlus className="h-7 w-7" />
                    </button>
                    <span className="h-2 w-9 rounded-full bg-white/35" />
                    <span className="h-2 w-9 rounded-full bg-white/35" />
                  </div>
                </Telephone>
              </Ecran>
            ))}

          {etape === "choix" && (
            <Ecran titre="Choisissez comment il arrive." sousTitre="Les trois mènent au même projet.">
              <Maquette>
                <div className={`flex flex-1 flex-col bg-nuit/70 ${grand ? "items-center justify-center p-4" : ""}`}>
                  {!grand && <div className="flex-1" />}
                  <div className={`bg-white px-3 pb-3 pt-4 ${grand ? "w-full max-w-[19rem] rounded-[28px] rounded-bl-[7px]" : "rounded-t-[28px]"}`}>
                    <p className="px-2 pb-3 font-display text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ink">Nouveau projet</p>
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
                        className={`mt-1.5 flex w-full items-center justify-between rounded-[20px] rounded-bl-[6px] px-4 text-left font-display font-bold text-ink active:brightness-95 motion-safe:transition ${cle === "coller" ? "bg-client" : cle === "photo" ? "bg-pret" : "bg-white ring-[2.5px] ring-inset ring-ink"} ${grand ? "min-h-12 text-[17px]" : "min-h-[4rem] text-[20px]"}`}
                      >
                        {libelle}
                        <span aria-hidden className="text-steel">›</span>
                      </button>
                    ))}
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
                <div className="flex-1 space-y-3 px-4 pt-4">
                  {choix === "photo" ? (
                    <div className="rounded-[22px] rounded-bl-[6px] bg-client p-4">
                      <p className="text-[15px] text-steel">Capture d&apos;écran</p>
                      <p className="mt-1 text-[17px] leading-snug text-ink">{MESSAGE_CLIENT}</p>
                    </div>
                  ) : choix === "ecrire" ? (
                    <div className="rounded-[22px] rounded-br-[6px] p-4 ring-[2.5px] ring-inset ring-ink">
                      <p className="text-[15px] text-steel">Vous avez écrit (ou dicté)</p>
                      <p className="mt-1 text-[17px] leading-snug text-ink">Garnier, plafond cuisine 12&nbsp;m², 06&nbsp;12&nbsp;34&nbsp;56&nbsp;78</p>
                    </div>
                  ) : (
                    <div className="mr-auto max-w-[94%] rounded-[22px] rounded-bl-[6px] bg-client p-4">
                      <p className="text-[17px] leading-snug text-ink">{MESSAGE_CLIENT}</p>
                    </div>
                  )}
                  {lu ? (
                    <div className="rounded-[22px] rounded-bl-[6px] bg-pret px-4 py-1.5">
                      <Champ nom="Client" valeur="Mme Garnier" />
                      <Champ nom="Téléphone" valeur={"06 12 34 56 78"} />
                      <Champ nom="Travaux" valeur={"Plafond de cuisine, 12 m²"} />
                    </div>
                  ) : (
                    <div className="space-y-2" aria-hidden>
                      <div className="h-11 rounded-[18px] rounded-bl-[6px] bg-pret/50" />
                      <div className="h-11 rounded-[18px] rounded-bl-[6px] bg-pret/50" />
                      <div className="h-11 rounded-[18px] rounded-bl-[6px] bg-pret/50" />
                    </div>
                  )}
                </div>
              </Maquette>
            </Ecran>
          )}

          {etape === "fiche" && (
            <Ecran titre="Le projet est créé." sousTitre="Rassurez le client en un geste.">
              <Maquette>
                <div className="flex-1 p-2">
                  <div className="rounded-[26px] rounded-bl-[7px] bg-client p-4">
                  <p className="font-display text-[36px] font-extrabold leading-[0.9] tracking-[-0.045em] text-ink">Mme Garnier</p>
                  <p className="mt-2 text-[17px] text-steel">Plafond de cuisine, 12&nbsp;m²</p>
                  </div>
                  <div className="mt-2 rounded-[26px] rounded-bl-[7px] bg-nuit p-4 text-white">
                    <p className="font-display text-[17px] font-bold text-pret">Maintenant</p>
                    <p className="mt-1 font-display text-[26px] font-extrabold leading-[1] tracking-[-0.03em]">Nouvelle demande.</p>
                    <button
                      type="button"
                      onClick={() => setEtape("fin")}
                      className={`mt-4 min-h-14 w-full rounded-[28px] rounded-br-[7px] bg-pret px-4 font-display text-[19px] font-bold text-ink ring-white ring-offset-nuit ${CIBLE}`}
                    >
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
              sousTitre={"Le message part par vos SMS ou votre WhatsApp : c'est vous qui envoyez."}
              action={
                <div className="flex w-full flex-col gap-2">
                  <BoutonPlein onClick={() => terminer(true)}>À moi&nbsp;: mon premier projet</BoutonPlein>
                  <button type="button" onClick={() => terminer(false)} className={BOUTON_CREUX_LARGE}>
                    Plus tard
                  </button>
                </div>
              }
            >
              <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                <span className="grid h-28 w-28 place-items-center rounded-full bg-white text-envoi" aria-hidden>
                  <IconeCoche className="h-14 w-14" />
                </span>
                <ul className="space-y-2 text-[20px] leading-snug text-ink">
                  <li>{grand ? "1. Cliquez sur « Nouveau projet »" : "1. Touchez +"}</li>
                  <li>2. Choisissez comment ça arrive</li>
                  <li>3. Vérifiez, créez, répondez</li>
                </ul>
              </div>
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
        <h2 className={`${TITRE_ECRAN} [text-wrap:balance]`}>{titre}</h2>
        <p className="mt-3 text-[19px] leading-snug text-ink [text-wrap:pretty]">{sousTitre}</p>
        {action && <div className="mt-8 hidden md:block">{action}</div>}
      </div>
      <div className="mt-5 flex flex-1 flex-col md:mt-0">{children}</div>
      {action && <div className="mt-5 md:hidden">{action}</div>}
    </div>
  );
}

/** Un faux téléphone, pour qu'on comprenne que c'est une démonstration. */
function Telephone({ children }: { children: ReactNode }) {
  return (
    <div className={`mx-auto flex min-h-[340px] w-full max-w-[320px] flex-1 flex-col rounded-[34px] ring-[6px] ring-inset ring-nuit p-[6px] ${FAUX_ECRAN}`}>
      {children}
    </div>
  );
}

/** Une fausse fenêtre de Compyo sur ordinateur : la barre de gauche, claire
 *  à filet comme la vraie (Design v3), et la page à droite. `bouton` prend la place de
 *  « Nouveau projet » quand c'est lui qu'il faut toucher. */
function Fenetre({ children, bouton }: { children: ReactNode; bouton?: ReactNode }) {
  return (
    <div className={`flex min-h-[300px] w-full flex-1 rounded-[28px] rounded-br-[7px] md:aspect-[16/11] md:min-h-0 md:flex-none ${FAUX_ECRAN}`}>
      <div className="m-1.5 flex w-[36%] max-w-[12rem] shrink-0 flex-col gap-2 rounded-[22px] rounded-bl-[6px] bg-nuit p-3 text-white" aria-hidden={bouton ? undefined : true}>
        <div className="flex items-center gap-1.5 pb-1">
          <span aria-hidden>
            <CompyoMark variante="couleur" taille={14} />
          </span>
          <span className="font-display text-[17px] font-extrabold tracking-[-0.04em]">Compyo</span>
        </div>
        {bouton ?? (
          <span className="flex min-h-12 items-center justify-center gap-1.5 rounded-[18px] rounded-bl-[5px] bg-pret font-display text-[15px] font-bold leading-tight text-ink">
            <IconePlus className="h-3.5 w-3.5" /> Nouveau projet
          </span>
        )}
        {["Aujourd'hui", "Projets", "Planning", "Argent"].map((l) => (
          <span key={l} className="px-1 font-display text-[15px] font-bold text-white/80">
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
    <p className="flex min-h-11 items-center justify-between gap-3 border-t-2 border-ink/15 text-[16px] first:border-t-0">
      <span className="text-[rgb(74_64_16)]">{nom}</span>
      <span className="min-w-0 break-words text-right font-display text-[17px] font-bold leading-tight text-ink">{valeur}</span>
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
