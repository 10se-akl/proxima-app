import Link from "next/link";
import { TON_BULLE, type Ton } from "@/components/accueil/Blocs";
import { BULLE, FORME_ETIQUETTE, euros } from "@/components/ui/recettes";

// ============================================================
// Une ligne de devis ou de facture (22/10, panel de 18 faux clients).
//
// 29/12 (« Le fil ») : une bulle par document, le montant en affiche, à la
// couleur de qui c'est le tour. Sur ordinateur, les mêmes informations sur
// une seule ligne.
// ============================================================

/** Le montant d'un document (avec centimes), sans coupure (25/10 : passe
 *  par euros() des recettes). Un résumé (sous-titre) utilise euros(n). */
export const formatEuros = (n: number) => euros(n, true);

export function LigneDocument({
  href,
  client,
  numero,
  date,
  montant,
  etat,
  ton = "neutre",
}: {
  /** 29/12 — la couleur de la bulle : jaune, à vous ; vert, c'est parti. */
  ton?: Ton;
  href: string;
  client: string;
  /** « D-2026-087 », « Acompte F-2026-031 »… */
  numero: string;
  /** « envoyé le 16 oct. », « émise le 2 oct. ». */
  date: string;
  /** TTC. */
  montant: number;
  etat: { texte: string; classe: string };
}) {
  // « envoyé le 16 oct. » → « 16 oct. » sur téléphone : la place manque.
  const dateCourte = date.replace(/^\S+ le /, "");
  const pastille = <span className={`${FORME_ETIQUETTE} ${etat.classe}`}>{etat.texte}</span>;
  return (
    <Link
      href={href}
      className={`panneau-lien ${BULLE} ${TON_BULLE[ton]} block px-5 py-4 active:brightness-95 sm:hover:brightness-95 focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper lg:grid lg:min-h-[5.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,15rem)_10.5rem_13rem] lg:items-center lg:gap-6 lg:px-7`}
    >
      {/* 25/10 — le nom et le numéro passent à la ligne plutôt que d'être
          coupés : police agrandie comprise. */}
      <span className="flex items-start justify-between gap-3">
        <span className="line-clamp-2 min-w-0 break-words font-display text-[23px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink lg:text-[26px]">{client}</span>
        <span className="shrink-0 lg:hidden">{pastille}</span>
      </span>
      <span className="mt-3 flex items-end justify-between gap-3 lg:mt-0 lg:block">
        {/* 25/10 — « F-2026-034 » ne se coupe jamais au trait d'union. */}
        <span className="line-clamp-2 min-w-0 break-words text-[16px] leading-snug text-steel">
          {numero.replace(/-/g, "‑")}
          <span className="block">
            <span className="lg:hidden">{dateCourte}</span>
            <span className="hidden lg:inline">{date}</span>
          </span>
        </span>
        <span className="shrink-0 whitespace-nowrap font-display text-[26px] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-ink lg:hidden">
          {formatEuros(montant)}
        </span>
      </span>
      <span className="hidden lg:block">{pastille}</span>
      <span className="hidden whitespace-nowrap text-right font-display text-[28px] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-ink lg:block">{formatEuros(montant)}</span>
    </Link>
  );
}
