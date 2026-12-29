"use client";

import { LABEL_TYPE_CHANTIER } from "@/components/dashboard/DemandeCard";
import { IconeChevron } from "@/components/projet/icones";
import {
  BOUTON_PLEIN_LARGE,
  BOUTON_TEXTE,
  ERREUR,
  ETIQUETTE,
  FORME_ETIQUETTE,
  SECONDAIRE,
  TITRE_ECRAN,
} from "@/components/ui/recettes";

// ============================================================
// Audit pré-bêta (09/09), point 🔴 n°1 — extrait de app/dashboard/demandes/
// partage/[id]/page.tsx (parcours de partage natif Android) pour être
// réutilisé À L'IDENTIQUE par app/dashboard/demandes/importer/page.tsx
// (parcours de collage manuel, utilisé sur iPhone où Web Share Target
// n'existe pas). Avant ce correctif, seul le parcours Android proposait ce
// choix — un artisan sur iPhone qui recollait un message d'un client déjà
// connu se retrouvait avec un nouveau projet en double à chaque fois.
//
// Toujours un choix explicite affiché à l'artisan, jamais un rattachement
// automatique silencieux — même principe que le matching lui-même (voir
// app/api/partage/matcher/route.ts).
//
// 06/10 (« le compagnon ») — Compyo a reconnu le client : il le dit en
// une ligne, montre le début du message, et l'action la plus probable
// (« Ajouter au projet Martin ») est le bouton plein. Créer un autre
// projet reste à un appui, en bouton texte.
// ============================================================

export type ProjetOuvertMatch = {
  id: string;
  nom_client: string;
  type_chantier: string;
  statut: string;
};

export function CorrespondanceProjetExistant({
  correspondances,
  onChoisir,
  onCreerNouveau,
  enCours,
  erreur,
  extrait,
}: {
  correspondances: ProjetOuvertMatch[];
  onChoisir: (projetId: string) => void;
  onCreerNouveau: () => void;
  enCours: boolean;
  erreur?: string | null;
  /** Le message reçu, pour savoir de quoi on parle sans changer d'écran. */
  extrait?: string | null;
}) {
  const seul = correspondances.length === 1 ? correspondances[0] : null;
  const nom = correspondances[0]?.nom_client ?? "";
  // Design v3 (24/10) : une étiquette sobre « Client reconnu », le titre
  // d'écran sans coupure, le message en creux, les projets en liste groupée
  // (lignes de 64 px), un seul bouton plein, l'autre choix en bouton texte.
  return (
    <div>
      <span className={`${FORME_ETIQUETTE} ${ETIQUETTE.succes}`}>Client reconnu</span>
      <h1 className={`mt-3 break-words ${TITRE_ECRAN}`}>
        {seul ? `C'est ${nom}.` : "Client déjà connu."}
      </h1>
      <p className={`mt-3 ${SECONDAIRE}`}>
        {seul
          ? `Numéro reconnu · ${LABEL_TYPE_CHANTIER[seul.type_chantier] || "projet en cours"}`
          : `${correspondances.length} projets ouverts.`}
      </p>

      {extrait?.trim() && (
        <blockquote className={`sur-client mt-6 rounded-[28px] rounded-bl-[8px] bg-client px-5 py-4 text-[19px] leading-snug text-ink`}>
          <p className="line-clamp-3 whitespace-pre-line">{extrait.trim()}</p>
        </blockquote>
      )}

      {seul ? (
        <button
          type="button"
          onClick={() => onChoisir(seul.id)}
          disabled={enCours}
          className={`mt-2 ${BOUTON_PLEIN_LARGE}`}
        >
          <span className="block min-w-0 break-words">{enCours ? "Ajout…" : `Ajouter au projet ${seul.nom_client}`}</span>
        </button>
      ) : (
        <>
          <p className={`mt-6 px-1 ${SECONDAIRE}`}>Ajouter au projet :</p>
          <ul className={`mt-2 flex flex-col gap-1.5`}>
            {correspondances.map((projet) => (
              <li key={projet.id}>
                <button
                  type="button"
                  onClick={() => onChoisir(projet.id)}
                  disabled={enCours}
                  className={`sur-pret flex min-h-[5rem] w-full items-center gap-3 rounded-[26px] rounded-bl-[7px] bg-pret px-5 py-4 text-left active:brightness-95 disabled:opacity-60 motion-safe:transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ink`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-display text-[26px] font-extrabold leading-[1] tracking-[-0.03em] text-ink">{projet.nom_client}</span>
                    <span className={`block ${SECONDAIRE}`}>{LABEL_TYPE_CHANTIER[projet.type_chantier] || "Chantier"}</span>
                  </span>
                  <IconeChevron className="h-7 w-7 shrink-0 text-ink" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <button
        type="button"
        onClick={onCreerNouveau}
        disabled={enCours}
        className={`-ml-3 mt-3 disabled:opacity-60 ${BOUTON_TEXTE}`}
      >
        Non, c&apos;est un nouveau projet
      </button>
      <div aria-live="polite">
        {erreur && <p className={ERREUR}>{erreur}</p>}
      </div>
    </div>
  );
}
