"use client";

import Link from "next/link";
import { CHOIX_CAPTURE } from "@/components/navigation/FeuilleCapture";
import { IconeChevron } from "@/components/projet/icones";
import { GROUPE, OUVRE, SECONDAIRE, TITRE_SECTION } from "@/components/ui/recettes";

// ============================================================
// L'accueil d'un compte neuf (22/10, panel de 18 faux clients).
//
// « Bienvenue… et puis rien. Une page blanche avec un bouton. » Les trois
// portes du [+] sont posées directement sur la page (les mêmes liens que
// la feuille « Nouveau projet », components/navigation/FeuilleCapture), avec
// la promesse qui rassurait le plus : rien ne part sans vous.
// ============================================================

export function PremiersPas() {
  return (
    <section aria-label="Créer votre premier projet">
      <h2 className={TITRE_SECTION}>Un client vous a écrit&nbsp;?</h2>
      <p className="mt-2 text-base text-steel">Partez de son message. Compyo prépare la fiche du client, et vous relisez avant que rien ne parte.</p>
      <ul className={`mt-6 ${GROUPE}`}>
        {CHOIX_CAPTURE.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className={`flex min-h-[5.25rem] items-center gap-4 px-4 py-4 sm:px-5 ${OUVRE}`}>
              <span className="shrink-0 text-lien">{c.icone}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-ink">{c.libelle}</span>
                <span className={`mt-0.5 block ${SECONDAIRE}`}>{c.detail}</span>
              </span>
              <IconeChevron className="h-5 w-5 shrink-0 text-steel" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
