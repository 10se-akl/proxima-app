"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { Avatar } from "@/components/ui/Avatar";
import { BoutonInstallerDiscret } from "@/components/pwa/BoutonInstallerDiscret";
import { CentreNotifications } from "@/components/notifications/CentreNotifications";
import { IconeSortie } from "@/components/ui/Icones";
import { Feuille } from "@/components/projet/Feuille";
import { IconeChevron, IconePlus, IconePoints } from "@/components/projet/icones";
import { FeuilleCapture } from "@/components/navigation/FeuilleCapture";
import { MenuCompte, ouvrirRetour } from "@/components/navigation/MenuCompte";
import { NavigationCalme } from "./NavigationCalme";
import {
  IconeAccueil,
  IconeDossier,
  IconeDocument,
  IconeFacture,
  IconeBilan,
  IconeCalendrier,
  IconeNote,
  IconeGuide,
  IconeParametres,
  IconeRetours,
} from "@/components/ui/Icones";

// Refonte (03/10 — duel B, lot 3) : la 5e case de la barre du bas.
//   "argent" : « Argent » remplace « Plus ». Devis, Factures et Bilan sont
//              dans le pied de la page Argent ; les notes, dans la cloche
//              (« Voir toutes les notes ») et dans le [+] (« Une note ou un
//              rappel »). Sur ordinateur, Argent rejoint les destinations.
//   "plus"   : retour à la feuille « Plus » (Argent, Devis, Factures,
//              Notes, Bilan), sans rien d'autre à changer.
const CINQUIEME_CASE: "argent" | "plus" = "argent";

// ============================================================
// La navigation de l'application (26/09 — « moins mais mieux », lot A).
//
// Avant : sur téléphone, un bouton menu en haut à droite ouvrait dix
// entrées de même poids. Navigation cachée, trop riche, hors de portée du
// pouce — le pire cas pour un artisan qui tient son téléphone d'une main,
// au soleil, avec des gants (recherche-douleurs-artisans.md).
//
// Maintenant, sur téléphone, une barre fixe en bas de l'écran :
//   Aujourd'hui · Projets · [+] · Planning · Argent
// Le [+] ouvre la capture d'un nouveau projet (ou d'une note) ; c'est une
// action, pas une destination. Sur une fiche projet, il ajoute à ce
// projet (voir VueProjet.tsx, qui intercepte l'évènement
// « compyo:capture »). La 5e case : voir CINQUIEME_CASE ci-dessus.
//
// Refonte (03/10 — duel B, lot 1) : Paramètres, le guide et l'avis ne
// servent pas tous les jours. Sur téléphone, ils passent derrière l'avatar
// en haut à droite (components/navigation/MenuCompte.tsx), avec le thème,
// l'installation et la déconnexion. Sur ordinateur, ils sont à un clic en
// bas de la barre latérale, sans menu qui s'ouvre. La Carte mentale sort
// de l'application : /carte-mentale reste publique, liée depuis le site
// vitrine. Équipe vit dans Paramètres.
//
// Sur ordinateur, la même structure dans la barre latérale : les
// destinations en haut, le reste en plus petit sous un séparateur.
//
// Plafond : quatre destinations plus la capture. Pas une de plus.
// ============================================================

// Audit sécurité (05/09) — le service worker (voir public/sw.js) a mis en
// cache, jusqu'ici, le HTML rendu de /dashboard/* (Server Components avec
// de vraies données d'organisation : noms clients, montants de devis...)
// sans jamais le purger à la déconnexion. La logique du service worker est
// corrigée à la source (ces pages ne sont plus jamais écrites en cache),
// mais un artisan qui se déconnecte AVANT que le nouveau service worker
// n'ait pris le relais aurait encore l'ancien cache sur son appareil —
// purge immédiate ici, en plus, pour ne pas dépendre uniquement du délai
// de mise à jour du service worker. Best-effort : l'API Cache peut être
// indisponible (navigateur privé, contexte non sécurisé) sans que ça doive
// jamais bloquer la déconnexion elle-même.
async function purgerCachePagesHorsLigne() {
  if (typeof caches === "undefined") return;
  try {
    const noms = await caches.keys();
    await Promise.all(
      noms.filter((nom) => nom.startsWith("compyo-") && nom.endsWith("-pages")).map((nom) => caches.delete(nom))
    );
  } catch {
    // Non bloquant — la déconnexion elle-même a déjà réussi à ce stade.
  }
}

// 23/10 — demande d'Axel : sur ordinateur, le Guide et les Paramètres
// étaient deux petits mots en bas de la barre (« Paramètres · Guide ·
// Avis »), on ne les voyait pas. Ils deviennent des liens de la barre,
// sous les destinations, avec leur icône. Sur téléphone, ils restent dans
// le menu du compte (MenuCompte).
// Le site (présentation, tarifs, questions) suit, avec le logo : avant, un
// « Site vitrine » de 12 px tout en bas.
const IconeSite = ({ taille = 19 }: { taille?: number }) => (
  <span aria-hidden>
    <CompyoMark taille={taille} />
  </span>
);
const AIDE_ET_REGLAGES = [
  { href: "/dashboard/guide", label: "Guide", Icone: IconeGuide },
  { href: "/dashboard/parametres", label: "Paramètres", Icone: IconeParametres },
  { href: "/", label: "Le site Compyo", Icone: IconeSite },
];

const DESTINATIONS = [
  { href: "/dashboard", label: "Aujourd'hui", Icone: IconeAccueil },
  { href: "/dashboard/demandes", label: "Projets", Icone: IconeDossier },
  { href: "/dashboard/planning", label: "Planning", Icone: IconeCalendrier },
];

const SECONDAIRES = [
  // Refonte (03/10 — duel B, lot 2) : la page Argent, en tête de Plus, le
  // temps de la mesurer avant qu'elle prenne la 5e case.
  { href: "/dashboard/argent", label: "Argent", Icone: IconeFacture },
  { href: "/dashboard/devis", label: "Devis", Icone: IconeDocument },
  { href: "/dashboard/factures", label: "Factures", Icone: IconeFacture },
  { href: "/dashboard/notes", label: "Notes", Icone: IconeNote },
  { href: "/dashboard/bilan", label: "Bilan", Icone: IconeBilan },
  // Refonte (03/10) — Paramètres et Guide passent au compte (MenuCompte).
];

function estActif(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname === href || pathname.startsWith(`${href}/`);
}

// Argent est actif sur ses propres pages et sur celles de son pied : on
// sait toujours où l'on est.
const ARGENT = { href: "/dashboard/argent", label: "Argent", Icone: IconeFacture };
const PAGES_ARGENT = ["/dashboard/argent", "/dashboard/devis", "/dashboard/factures", "/dashboard/bilan"];
const argentActif = (pathname: string) => PAGES_ARGENT.some((h) => estActif(pathname, h));

// Bloc "compte" en bas de la barre latérale (ordinateur) : identité,
// actions courantes en une rangée, « Donner mon avis » (Guide et
// Paramètres sont montés dans la barre le 23/10), liens du site vitrine.
function BlocCompteSidebar({
  nomArtisan,
  onDeconnexion,
  cloche = true,
}: {
  nomArtisan: string;
  onDeconnexion: () => void;
  /** 05/11/2026 — sur « Aujourd'hui », la cloche est dans le bandeau de
   *  l'accueil (BandeauAccueil.tsx) : on n'en montre jamais deux. */
  cloche?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 px-3 pb-4 pt-3">
      <div className="flex items-center gap-3 px-3">
        <Avatar nom={nomArtisan || "?"} taille={40} className="!bg-white !text-[#0e1512]" />
        <p className="line-clamp-2 break-words font-display text-[18px] font-bold leading-tight text-white">{nomArtisan}</p>
      </div>
      {/* gap-1 (27/09) : quatre boutons de 44 px tiennent dans la barre
          (192 px utiles) ; avec gap-2.5 ils se tassaient sous 44 px. */}
      <div className="flex items-center gap-1 px-1.5">
        {cloche && <CentreNotifications />}
        <ThemeToggle className="w-12 h-12 grid place-items-center rounded-full text-white hover:bg-white/15 transition-colors" />
        <BoutonInstallerDiscret
          compact
          className="w-12 h-12 grid place-items-center rounded-full text-white hover:bg-white/15 transition-colors"
        />
        <button
          onClick={onDeconnexion}
          title="Se déconnecter"
          aria-label="Se déconnecter"
          className="w-12 h-12 grid place-items-center rounded-full text-white hover:bg-white/15 transition-colors"
        >
          <IconeSortie taille={22} />
        </button>
      </div>
      <button
        type="button"
        onClick={ouvrirRetour}
        className="flex min-h-11 items-center gap-2 rounded-full px-3 text-[17px] text-steel transition-colors hover:text-white"
      >
        <IconeRetours taille={16} />
        Donner mon avis
      </button>
      <Link href="/contact" className="flex min-h-11 items-center rounded-full px-3 text-[17px] text-steel transition-colors hover:text-white">
        Contact
      </Link>
    </div>
  );
}

export function Sidebar({ nomArtisan, nbEnRetard = 0 }: { nomArtisan: string; nbEnRetard?: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [captureOuverte, setCaptureOuverte] = useState(false);
  const [plusOuvert, setPlusOuvert] = useState(false);

  // Une page peut prendre la capture à son compte (la fiche projet ajoute à
  // son projet) ; sinon, la feuille « Nouveau projet ». D'autres écrans
  // (états vides) ouvrent la même feuille par « compyo:ouvrir-capture ».
  function capturer() {
    const nonInterceptee = window.dispatchEvent(new CustomEvent("compyo:capture", { cancelable: true }));
    if (nonInterceptee) setCaptureOuverte(true);
  }

  // 27/09 (Axel) — « c'est le même bouton que pour créer un projet, pas
  // instinctif » : sur la fiche, le [+] du téléphone ajoute au projet, il
  // le dit donc (« Ajouter »). La page qui le prend à son compte pose le
  // libellé (voir VueProjet). Sur ordinateur, « Nouveau projet » crée
  // toujours un projet : les boutons d'ajout y sont déjà dans le Carnet.
  const [libelleCapture, setLibelleCapture] = useState<string | null>(null);
  useEffect(() => {
    const lire = () => setLibelleCapture(document.documentElement.dataset.captureLibelle ?? null);
    lire();
    window.addEventListener("compyo:capture-libelle", lire);
    return () => window.removeEventListener("compyo:capture-libelle", lire);
  }, []);
  useEffect(() => {
    const ouvrir = () => setCaptureOuverte(true);
    window.addEventListener("compyo:ouvrir-capture", ouvrir);
    return () => window.removeEventListener("compyo:ouvrir-capture", ouvrir);
  }, []);

  // Changer de page ferme les feuilles.
  useEffect(() => {
    setPlusOuvert(false);
    setCaptureOuverte(false);
  }, [pathname]);

  async function handleLogout() {
    // Sprint Robustesse (30/08) — confirmation avant déconnexion : un doigt
    // qui touche la mauvaise icône ne déconnecte pas l'artisan sans qu'il
    // l'ait voulu.
    if (!window.confirm("Se déconnecter de Compyo ?")) return;
    await supabase.auth.signOut();
    await purgerCachePagesHorsLigne();
    router.push("/login");
    router.refresh();
  }

  const plusActif = SECONDAIRES.some((l) => estActif(pathname, l.href));
  // 05/11/2026 — « Aujourd'hui » a sa cloche dans son bandeau.
  const clocheDansLaPage = pathname === "/dashboard";

  // 29/12 — « Aujourd'hui » passe au style calme en premier (app/calme.css) ;
  // les autres écrans gardent la navigation ci-dessous en attendant l'avis
  // d'Axel.
  if (pathname === "/dashboard") {
    return (
      <>
        <NavigationCalme
          destinations={[...DESTINATIONS, ARGENT].map((l) => ({
            ...l,
            actif: l.href === ARGENT.href ? argentActif(pathname) : estActif(pathname, l.href),
            retard: l.href === "/dashboard" ? nbEnRetard : 0,
          }))}
          aide={AIDE_ET_REGLAGES.map((l) => ({ ...l, actif: false }))}
          nomArtisan={nomArtisan}
          clocheDansLaPage={clocheDansLaPage}
          libelleCapture={libelleCapture}
          capturer={capturer}
          nouveauProjet={() => setCaptureOuverte(true)}
          deconnexion={handleLogout}
        />
        <FeuilleCapture ouverte={captureOuverte} surFermer={() => setCaptureOuverte(false)} />
      </>
    );
  }

  return (
    <>
      {/* Téléphone — en haut, le logo, les notifications et le compte
          (refonte 03/10 : l'avatar ouvre Paramètres, Guide, avis, thème,
          installation, déconnexion). pt safe-area : sous l'encoche en
          application installée. */}
      <div className="sm:hidden sticky top-0 z-30 flex items-center justify-between bg-paper text-ink pl-4 pr-2 min-h-16 [padding-top:env(safe-area-inset-top)]">
        <span className="flex items-center gap-2">
          <span aria-hidden><CompyoMark variante="couleur" taille={22} /></span>
          <span className="font-display text-[24px] font-extrabold">Compyo</span>
        </span>
        <span className="flex items-center">
          {!clocheDansLaPage && <CentreNotifications vers="bas" />}
          <MenuCompte nom={nomArtisan} surDeconnexion={handleLogout} />
        </span>
      </div>

      {/* Téléphone — la barre du bas, sous le pouce. */}
      <nav
        data-barre-bas
        aria-label="Navigation principale"
        className="sur-nuit sm:hidden fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-[32px] rounded-bl-[10px] bg-nuit text-white"
      >
        <ul className="grid grid-cols-[1.28fr_1fr_1.08fr_1.05fr_0.9fr] items-center px-1">
          {DESTINATIONS.slice(0, 2).map((d) => (
            <li key={d.href}>
              <OngletBas
                href={d.href}
                label={d.label}
                actif={estActif(pathname, d.href)}
                icone={<d.Icone taille={24} />}
                pastille={d.href === "/dashboard" ? nbEnRetard : 0}
              />
            </li>
          ))}
          <li className="flex justify-center">
            <button
              type="button"
              onClick={capturer}
              aria-label={libelleCapture ? "Ajouter à ce projet" : "Nouveau projet"}
              className="group grid min-h-[4.75rem] w-full place-items-center focus-visible:outline-none"
            >
              {/* 29/12 (« Le fil ») : jaune, « Compyo prépare ». Il dit toujours ce
                  qu'il fait : « Nouveau », ou « Ajouter » sur une fiche. */}
              <span className="flex h-16 w-full flex-col items-center justify-center gap-0.5 rounded-[24px] rounded-bl-[7px] bg-pret text-[#0e1512] motion-safe:transition-[border-radius,transform] motion-safe:duration-150 motion-safe:group-active:scale-95 group-active:rounded-bl-[24px] group-focus-visible:ring-[3px] group-focus-visible:ring-white">
                <IconePlus className="h-7 w-7" />
                <span className="font-display text-[15px] font-bold leading-none tracking-[-0.02em]">{libelleCapture ?? "Nouveau"}</span>
              </span>
            </button>
          </li>
          <li>
            <OngletBas
              href="/dashboard/planning"
              label="Planning"
              actif={estActif(pathname, "/dashboard/planning")}
              icone={<IconeCalendrier taille={24} />}
            />
          </li>
          <li>
            {CINQUIEME_CASE === "argent" ? (
              <OngletBas
                href={ARGENT.href}
                label={ARGENT.label}
                actif={argentActif(pathname)}
                icone={<ARGENT.Icone taille={24} />}
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlusOuvert(true)}
                aria-haspopup="dialog"
                aria-expanded={plusOuvert}
                className={`relative flex min-h-[4rem] w-full flex-col items-center justify-center gap-1 pt-1.5 pb-1.5 active:bg-ink/10 motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink ${
                  plusActif ? "text-ink font-semibold" : "text-steel"
                }`}
              >
                {plusActif && <span aria-hidden className="absolute inset-x-5 top-0 h-[3px] rounded-b-full bg-ink" />}
                <IconePoints className="h-[22px] w-[22px]" />
                <span className="text-xs">Plus</span>
              </button>
            )}
          </li>
        </ul>
      </nav>

      <Feuille ouverte={CINQUIEME_CASE === "plus" && plusOuvert} titre="Plus" surFermer={() => setPlusOuvert(false)}>
        <ul className="flex flex-col">
          {SECONDAIRES.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setPlusOuvert(false)}
                aria-current={estActif(pathname, l.href) ? "page" : undefined}
                className="flex min-h-14 items-center gap-3.5 border-b border-gris-clair text-base text-ink active:bg-ink/10"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-paper-warm text-ink">
                  <l.Icone taille={19} />
                </span>
                <span className={`flex-1 ${estActif(pathname, l.href) ? "font-semibold" : ""}`}>{l.label}</span>
                <IconeChevron className="h-4 w-4 text-steel" />
              </Link>
            </li>
          ))}
        </ul>
      </Feuille>

      <FeuilleCapture ouverte={captureOuverte} surFermer={() => setCaptureOuverte(false)} />

      {/* Ordinateur et tablette — la même structure, en barre latérale.
          27/09 — Sur écran tactile (tablette, téléphone en paysage), les
          petits liens montent à 44 px de haut ; à la souris, rien ne
          change. */}
      {/* 29/12 (« Le fil ») : un grand panneau noir détaché du bord. La page
          ouverte est une bulle blanche, « Nouveau projet » est jaune : c'est
          Compyo qui prépare. */}
      <aside className="sur-nuit hidden sm:sticky sm:top-2 sm:my-2 sm:ml-2 sm:flex sm:h-[calc(100vh-1rem)] sm:w-[15.5rem] sm:shrink-0 sm:self-start flex-col justify-between rounded-[40px] rounded-bl-[12px] bg-nuit text-white xl:w-[17.5rem]">
        {/* 13/10 — collée à l'écran : le haut défile seul si la fenêtre est
            basse ; le bas (rappels, compte) reste visible, et le panneau
            des rappels, qui s'ouvre vers le haut, n'est jamais coupé. */}
        <div className="min-h-0 overflow-y-auto px-3 pt-3">
          <div className="flex items-center gap-2.5 px-4 pb-5 pt-4">
            <span aria-hidden><CompyoMark variante="couleur" taille={26} /></span>
            <p className="font-display text-[30px] font-extrabold leading-none">Compyo</p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setCaptureOuverte(true)}
              className="flex min-h-[4.5rem] w-full items-center gap-3 rounded-[30px] rounded-bl-[9px] bg-pret px-5 text-left font-display text-[22px] font-extrabold leading-none text-[#0e1512] motion-safe:transition-[border-radius] sm:hover:rounded-bl-[30px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white"
            >
              <IconePlus className="h-7 w-7 shrink-0" /> Nouveau projet
            </button>
          </div>
          <nav aria-label="Navigation principale" className="mt-4 flex flex-col gap-1">
            {(CINQUIEME_CASE === "argent" ? [...DESTINATIONS, ARGENT] : DESTINATIONS).map((lien) => {
              const actif = lien.href === ARGENT.href ? argentActif(pathname) : estActif(pathname, lien.href);
              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  aria-current={actif ? "page" : undefined}
                  className={`flex min-h-[3.75rem] items-center gap-3.5 rounded-[26px] px-5 font-display text-[24px] font-bold leading-none tracking-[-0.02em] motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-white ${
                    actif
                      ? "rounded-bl-[8px] bg-white text-[#0e1512]"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  <lien.Icone taille={24} />
                  <span className="flex-1">{lien.label}</span>
                  {lien.href === "/dashboard" && nbEnRetard > 0 && (
                    <>
                      <span aria-hidden className="grid h-8 min-w-8 place-items-center rounded-full bg-signal px-2 text-[18px] font-bold text-white">
                        {nbEnRetard}
                      </span>
                      <span className="sr-only">, {nbEnRetard} en retard</span>
                    </>
                  )}
                </Link>
              );
            })}
          </nav>
          <nav aria-label="Aide et réglages" className="mt-4 flex flex-col">
            {AIDE_ET_REGLAGES.map((lien) => {
              const actif = lien.href !== "/" && estActif(pathname, lien.href);
              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  aria-current={actif ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3.5 rounded-[24px] px-5 text-[18px] motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-white ${
                    actif
                      ? "rounded-bl-[8px] bg-white font-bold text-[#0e1512]"
                      : "text-steel hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <lien.Icone taille={22} />
                  {lien.label}
                </Link>
              );
            })}
          </nav>
          {CINQUIEME_CASE === "plus" && (
          <nav aria-label="Autres pages" className="mt-4 mx-3 border-t border-gris-clair pt-3 flex flex-col">
            {SECONDAIRES.map((lien) => {
              const actif = estActif(pathname, lien.href);
              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  aria-current={actif ? "page" : undefined}
                  className={`flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-colors [@media(pointer:coarse)]:min-h-11 ${
                    actif ? "bg-surface text-ink font-medium" : "text-white hover:bg-white/10"
                  }`}
                >
                  <lien.Icone taille={15} />
                  {lien.label}
                </Link>
              );
            })}
          </nav>
          )}
        </div>

        <BlocCompteSidebar nomArtisan={nomArtisan} onDeconnexion={handleLogout} cloche={!clocheDansLaPage} />
      </aside>
    </>
  );
}

function OngletBas({
  href,
  label,
  actif,
  icone,
  pastille = 0,
}: {
  href: string;
  label: string;
  actif: boolean;
  icone: React.ReactNode;
  pastille?: number;
}) {
  return (
    // 29/12 (« Le fil ») : la barre est noire ; la page ouverte est une bulle
    // blanche. On sait où l'on est, même au soleil.
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={`relative mx-0.5 my-1.5 flex min-h-[4rem] flex-col items-center justify-center gap-1 rounded-[24px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-white motion-safe:transition-colors ${
        actif ? "rounded-bl-[7px] bg-white text-[#0e1512]" : "text-white active:bg-white/15"
      }`}
    >
      <span className="relative grid h-7 w-10 place-items-center">
        {icone}
        {pastille > 0 && (
          <span
            aria-hidden
            className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-signal px-1 text-center font-display text-[15px] font-bold leading-none text-white"
          >
            {pastille}
          </span>
        )}
      </span>
      {/* 25/10 (audit) : police agrandie à 130 %, le libellé passe à la ligne
          plutôt que de sortir de sa colonne. */}
      <span className="max-w-full text-center font-display text-[15px] font-bold leading-none tracking-[-0.02em] [overflow-wrap:anywhere]">{label}</span>
      {pastille > 0 && <span className="sr-only">, {pastille} en retard</span>}
    </Link>
  );
}
