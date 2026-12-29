import Link from "next/link";
import { SECTIONS, lireCapture } from "@/lib/guide/contenu";
import { fr } from "@/components/marketing/site/fr";
import { CaptureAnnotee } from "./CaptureAnnotee";
import { BoutonRevoirTuto } from "./BoutonRevoirTuto";
import { CLASSE_PAGE_LARGE, EnTetePage } from "@/components/ui/EnTetePage";
import {
  BOUTON_CLAIR,
  BOUTON_TEXTE_DISCRET,
  CARTE,
  CARTE_PLEINE,
  CREUX,
  LIGNE,
  OUVRE,
  SURTITRE,
  TITRE_SECTION,
} from "@/components/ui/recettes";

// ============================================================
// Le guide (27/09) — « comment l'utiliser, avec des flèches, des images »
// (Axel). Un sommaire des huit moments de la journée, puis chaque moment
// en quelques étapes : la phrase d'abord, la capture ensuite. Aucune
// donnée chargée, aucun script : la page s'affiche aussitôt, même avec peu
// de réseau (les images arrivent au fur et à mesure qu'on descend).
//
// 13/10 — deux versions, à la même limite que la barre latérale (640 px) :
// sur téléphone, la capture du téléphone et « Touchez » ; sur ordinateur,
// la capture de l'ordinateur et « Cliquez ». Seules les images de
// l'appareil (et du thème) affiché sont téléchargées.
//
// Design v3 (24/10) : la grille commune ; des cartes calmes (surface, ombre
// douce, sans contour) ; des numéros sobres, en creux et à l'encre (plus de
// ronds orange ni de ronds pleins) ; aucun bouton plein sur la page.
// ============================================================

export function VueGuide() {
  return (
    <div className={CLASSE_PAGE_LARGE}>
      <div id="sommaire" className="scroll-mt-16">
        <EnTetePage
          titre={`Compyo en ${SECTIONS.length} moments`}
          sousTitre="Choisissez un moment de votre journée pour voir comment faire, écran par écran."
        >
          <BoutonRevoirTuto />
        </EnTetePage>
      </div>

      <nav aria-label="Sommaire du guide" className="mt-6">
        <ol className={`grid gap-px bg-gris-clair sm:grid-cols-2 ${CARTE} !bg-gris-clair overflow-hidden`}>
          {SECTIONS.map((s, i) => (
            <li key={s.id} className="bg-surface">
              <a href={`#${s.id}`} className={`h-full ${LIGNE} ${OUVRE}`}>
                <span className="w-5 shrink-0 text-base font-semibold tabular-nums text-steel">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-ink">{fr(s.titre)}</span>
                  <span className="block text-sm text-steel">{fr(s.resume)}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} aria-labelledby={`titre-${s.id}`} className="mt-14 scroll-mt-6">
          <header>
            <p className={SURTITRE}>
              {i + 1} sur {SECTIONS.length}
            </p>
            <h2 id={`titre-${s.id}`} className={TITRE_SECTION}>
              {s.titre}
            </h2>
            <p className="mt-1 text-base text-steel">{fr(s.resume)}</p>
          </header>

          <ol className="mt-5 flex flex-col gap-4">
            {s.etapes.map((e, j) => {
              const telephone = e.capture ? lireCapture(e.capture, "telephone") : null;
              const ordinateur = e.capture ? lireCapture(e.capture, "ordinateur") : null;
              return (
                <li key={j} className={`grid gap-5 ${CARTE_PLEINE} ${ordinateur ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-10" : ""}`}>
                  <div className="flex items-start gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gris-clair bg-paper text-sm font-semibold tabular-nums text-ink">
                      {j + 1}
                    </span>
                    <p className="text-base text-ink">
                      <span className={e.texteOrdinateur ? "sm:hidden" : undefined}>{fr(e.texte)}</span>
                      {e.texteOrdinateur && <span className="hidden sm:inline">{fr(e.texteOrdinateur)}</span>}
                    </p>
                  </div>
                  {e.capture && telephone && (
                    <div className="sm:hidden">
                      <CaptureAnnotee id={e.capture} appareil="telephone" capture={telephone} alt={e.alt ?? ""} />
                    </div>
                  )}
                  {e.capture && ordinateur && (
                    <div className="hidden sm:block">
                      <CaptureAnnotee id={e.capture} appareil="ordinateur" capture={ordinateur} alt={e.alt ?? ""} />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {s.astuce && (
            <p className={`mt-4 px-4 py-3 text-base text-ink sm:px-5 ${CREUX}`}>
              <span className="font-semibold">Astuce · </span>
              {fr(s.astuce)}
            </p>
          )}
          {s.lien && (
            <Link
              href={s.lien.href}
              className={`mt-4 ${BOUTON_CLAIR}`}
            >
              {s.lien.libelle}
            </Link>
          )}

          <a
            href="#sommaire"
            className={`-ml-3 mt-2 flex w-fit ${BOUTON_TEXTE_DISCRET}`}
          >
            Revenir au sommaire
          </a>
        </section>
      ))}
    </div>
  );
}
