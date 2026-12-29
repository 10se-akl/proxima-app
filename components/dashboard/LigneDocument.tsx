import Link from "next/link";
import { ETIQUETTE, FORME_ETIQUETTE, MONTANT, OUVRE, euros, type Ton } from "@/components/ui/recettes";

// ============================================================
// Une ligne de devis ou de facture (22/10, panel de 18 faux clients) : qui,
// où ça en est, le montant. Au téléphone, sur deux lignes ; sur ordinateur,
// en colonnes.
// ============================================================

/** Le montant d'un document (avec centimes), sans coupure. Un résumé
 *  (sous-titre) utilise euros(n). */
export const formatEuros = (n: number) => euros(n, true);

export function LigneDocument({
  href,
  client,
  numero,
  date,
  montant,
  etat,
}: {
  href: string;
  client: string;
  /** « D-2026-087 », « Acompte F-2026-031 »… */
  numero: string;
  /** « envoyé le 16 oct. », « émise le 2 oct. ». */
  date: string;
  /** TTC. */
  montant: number;
  etat: { texte: string; ton: Ton };
}) {
  // « envoyé le 16 oct. » → « 16 oct. » sur téléphone : la place manque.
  const dateCourte = date.replace(/^\S+ le /, "");
  const etiquette = <span className={`${FORME_ETIQUETTE} ${ETIQUETTE[etat.ton]}`}>{etat.texte}</span>;
  return (
    <Link
      href={href}
      className={`block px-4 py-4 sm:px-5 lg:grid lg:min-h-[4.75rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_11rem_8rem] lg:items-center lg:gap-6 ${OUVRE}`}
    >
      {/* 25/10 — le nom et le numéro passent à la ligne plutôt que d'être
          coupés : police agrandie comprise. */}
      <span className="flex items-baseline justify-between gap-3">
        <span className="line-clamp-2 min-w-0 break-words text-base font-semibold text-ink">{client}</span>
        <span className={`shrink-0 lg:hidden ${MONTANT}`}>{formatEuros(montant)}</span>
      </span>
      <span className="mt-1 flex items-baseline justify-between gap-3 lg:mt-0 lg:block">
        {/* 25/10 — « F-2026-034 » ne se coupe jamais au trait d'union. */}
        <span className="min-w-0 break-words text-sm text-steel">
          {numero.replace(/-/g, "‑")}
          <span className="whitespace-nowrap lg:hidden"> · {dateCourte}</span>
          <span className="hidden lg:block">{date}</span>
        </span>
        <span className="shrink-0 lg:hidden">{etiquette}</span>
      </span>
      <span className="hidden lg:block">{etiquette}</span>
      <span className={`hidden text-right lg:block ${MONTANT}`}>{formatEuros(montant)}</span>
    </Link>
  );
}
