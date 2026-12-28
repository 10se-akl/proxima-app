import Link from "next/link";
import { IconeChevron } from "@/components/projet/icones";
import { PANNEAU_NOTE, euros } from "@/components/ui/recettes";

// ============================================================
// L'argent du mois, en haut de l'accueil (22/10, panel de 18 faux clients).
//
// « L'appli me dit quoi faire, jamais ce que j'ai gagné. » Trois chiffres,
// les mêmes que le Bilan (lib/activite.ts, calculerActivite) : signé ce
// mois-ci, encaissé ce mois-ci, et ce qui reste dû maintenant. Un appui
// ouvre le Bilan. Rien n'est estimé : si la lecture échoue, la bande ne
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

  // Design v3 (23/10, 7 visions) : la récompense en UN gros chiffre — ce
  // qui doit rentrer — et le mois en une ligne dessous. Plus de tableau à
  // trois colonnes (« relevé de banque »).
  // 29/12 — vos chiffres : du papier cerclé, un seul nombre d'affiche.
  return (
    <Link
      href="/dashboard/bilan"
      aria-label={`À encaisser : ${euros(aEncaisser.total)} TTC${retard ? `, dont ${retard}` : ""}. ${nomMois} : ${euros(signe)} signés, ${euros(encaisse)} encaissés. Voir le bilan.`}
      className={`panneau-lien block ${PANNEAU_NOTE} active:bg-surface sm:hover:bg-surface focus-visible:outline-none focus-visible:ring-[5px]`}
    >
      <span className="flex items-center justify-between gap-3 font-display text-[21px] font-bold leading-none">
        On vous doit
        <span className="flex items-center gap-1 text-[17px] text-steel">
          Bilan <IconeChevron className="h-4 w-4" />
        </span>
      </span>
      <span className="mt-2 block whitespace-nowrap font-display text-[clamp(3.25rem,17vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.055em] tabular-nums text-ink sm:text-[clamp(3.5rem,6vw,5.75rem)]">
        {euros(aEncaisser.total)}
      </span>
      {retard && (
        <span className="mt-3 inline-flex rounded-full bg-signal px-4 py-2 font-display text-[17px] font-bold leading-none text-white">dont {retard}</span>
      )}
      <span className="mt-5 grid grid-cols-2 gap-2">
        <span className="rounded-[20px] rounded-bl-[6px] bg-client px-4 py-3">
          <span className="block whitespace-nowrap font-display text-[24px] font-extrabold leading-none tabular-nums text-ink">{euros(signe)}</span>
          <span className="mt-1 block text-[16px] leading-tight text-steel">signés en {nomMois}</span>
        </span>
        <span className="rounded-[20px] rounded-br-[6px] bg-succes-fond px-4 py-3">
          <span className="block whitespace-nowrap font-display text-[24px] font-extrabold leading-none tabular-nums text-succes">{euros(encaisse)}</span>
          <span className="mt-1 block text-[16px] leading-tight text-succes">encaissés</span>
        </span>
      </span>
    </Link>
  );
}
