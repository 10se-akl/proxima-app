import Link from "next/link";
import { IconeChevron } from "@/components/projet/icones";
import { euros } from "@/components/ui/recettes";
import { CARTE, SURTITRE, OUVRE, TITRE_CARTE } from "@/components/ui/recettes";

// ============================================================
// L'argent du mois, sur l'accueil (22/10, panel de 18 faux clients).
//
// « L'appli me dit quoi faire, jamais ce que j'ai gagné. » Trois chiffres,
// les mêmes que le Bilan (lib/activite.ts, calculerActivite) : signé ce
// mois-ci, encaissé ce mois-ci, et ce qui reste dû maintenant. Un appui
// ouvre le Bilan. Rien n'est estimé : si la lecture échoue, la carte ne
// s'affiche pas (un « 0 € » faux tromperait), et un compte qui n'a encore
// rien signé ni facturé ne la voit pas non plus.
// ============================================================

export type ChiffresDuMois = {
  /** « octobre » */
  nomMois: string;
  signe: number;
  encaisse: number;
  aEncaisser: { total: number; enRetard: number };
};

export function ChiffresMois({ chiffres }: { chiffres: ChiffresDuMois | null }) {
  if (!chiffres) return null;
  const { nomMois, signe, encaisse, aEncaisser } = chiffres;
  if (signe === 0 && encaisse === 0 && aEncaisser.total === 0) return null;
  const retard =
    aEncaisser.enRetard > 0 ? `${aEncaisser.enRetard} ${aEncaisser.enRetard > 1 ? "factures" : "facture"} en retard` : null;

  return (
    <Link
      href="/dashboard/bilan"
      aria-label={`À encaisser : ${euros(aEncaisser.total)} TTC${retard ? `, dont ${retard}` : ""}. ${nomMois} : ${euros(signe)} signés, ${euros(encaisse)} encaissés. Voir le bilan.`}
      className={`block overflow-hidden ${CARTE} ${OUVRE}`}
    >
      <span className="block p-5 sm:p-6">
        <span className="flex items-center justify-between gap-3">
          <span className={SURTITRE}>On vous doit</span>
          <span className="flex items-center gap-1 text-base font-semibold text-lien">
            Bilan <IconeChevron className="h-4 w-4" />
          </span>
        </span>
        <span className={`mt-1 block whitespace-nowrap tabular-nums ${TITRE_CARTE}`}>{euros(aEncaisser.total)}</span>
        {retard && <span className="mt-1 block text-base font-medium text-alerte-orange">dont {retard}</span>}
      </span>
      <span className="grid grid-cols-2 divide-x divide-gris-clair border-t border-gris-clair">
        <span className="px-5 py-4 sm:px-6">
          <span className="block whitespace-nowrap text-base font-semibold tabular-nums text-ink">{euros(signe)}</span>
          <span className="block text-sm text-steel">signés en {nomMois}</span>
        </span>
        <span className="px-5 py-4 sm:px-6">
          <span className="block whitespace-nowrap text-base font-semibold tabular-nums text-succes">{euros(encaisse)}</span>
          <span className="block text-sm text-steel">encaissés</span>
        </span>
      </span>
    </Link>
  );
}
