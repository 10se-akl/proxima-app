import Link from "next/link";
import { SECTIONS, lireCapture } from "@/lib/guide/contenu";
import { fr } from "@/components/marketing/fil/fr";
import { CaptureAnnotee } from "./CaptureAnnotee";
import { BoutonRevoirTuto } from "./BoutonRevoirTuto";
import { CLASSE_PAGE_LARGE, EnTetePage } from "@/components/ui/EnTetePage";
import { BOUTON_CREUX_LARGE, BOUTON_TEXTE, FOCUS, PANNEAU_CLIENT, PANNEAU_NUIT, PANNEAU_PRET } from "@/components/ui/recettes";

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
        <ol className="-mx-1 grid gap-2 sm:mx-0 sm:grid-cols-2 xl:grid-cols-4">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={`panneau-lien flex h-full items-center gap-5 sm:min-h-[15rem] sm:flex-col sm:items-start sm:justify-between ${i === 0 ? PANNEAU_PRET : PANNEAU_CLIENT} ${FOCUS}`}
              >
                <span className="min-w-[2.6rem] shrink-0 font-display text-[60px] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums sm:text-[92px]">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block font-display text-[23px] font-extrabold leading-[1.02] tracking-[-0.025em] sm:text-[27px]">{fr(s.titre)}</span>
                  <span className="mt-1 block text-[16px] leading-snug text-steel">{fr(s.resume)}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} aria-labelledby={`titre-${s.id}`} className="-mx-1 mt-14 scroll-mt-2 sm:mx-0">
          <header className={PANNEAU_NUIT}>
            <p className="font-display text-[19px] font-bold">
              {i + 1} sur {SECTIONS.length}
            </p>
            <h2 id={`titre-${s.id}`} className="mt-6 font-display text-[clamp(2.5rem,12vw,5.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em] [text-wrap:balance]">
              {s.titre}
            </h2>
            <p className="mt-3 text-[19px] leading-snug text-steel">{fr(s.resume)}</p>
          </header>

          <ol className="mt-2 flex flex-col gap-2">
            {s.etapes.map((e, j) => {
              const telephone = e.capture ? lireCapture(e.capture, "telephone") : null;
              const ordinateur = e.capture ? lireCapture(e.capture, "ordinateur") : null;
              return (
                <li key={j} className={`sur-client grid items-center gap-6 rounded-[28px] rounded-bl-[8px] bg-client p-5 text-ink sm:rounded-[36px] sm:rounded-bl-[8px] sm:p-8 ${ordinateur ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-10" : ""}`}>
                  <div className={`flex items-start gap-4 ${ordinateur ? "lg:flex-col" : ""}`}>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink font-display text-[24px] font-extrabold tabular-nums text-paper">
                      {j + 1}
                    </span>
                    <p className="pt-1.5 font-display text-[22px] font-bold leading-[1.18] lg:pt-0 lg:text-[27px]">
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
            <p className="sur-pret mt-2 rounded-[28px] rounded-bl-[8px] bg-pret px-6 py-5 text-[18px] leading-snug text-ink">
              <span className="font-display font-bold">Astuce · </span>
              {fr(s.astuce)}
            </p>
          )}
          {s.lien && (
            <Link
              href={s.lien.href}
              className={`mt-3 ${BOUTON_CREUX_LARGE}`}
            >
              {s.lien.libelle}
            </Link>
          )}

          <a
            href="#sommaire"
            className={`mt-3 ${BOUTON_TEXTE}`}
          >
            Revenir au sommaire
          </a>
        </section>
      ))}
    </div>
  );
}
