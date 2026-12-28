import { PANNEAU_PRET } from "@/components/ui/recettes";

/** 29/12 (« Le fil ») — à côté du message du client, en jaune, ce que Compyo
 *  va en tirer. Les mêmes champs que la relecture (BrouillonProjet) : rien
 *  d'autre n'est rempli. Sur ordinateur seulement, où il y a la place. */
export function CeQueCompyoPrepare() {
  return (
    <aside className={`hidden flex-col justify-between gap-10 lg:flex ${PANNEAU_PRET}`}>
      <p className="font-display text-[34px] font-extrabold leading-[0.95] tracking-[-0.04em]">Compyo en tire le projet</p>
      <ul className="flex flex-col gap-2">
        {["Le client", "Son téléphone", "L'adresse du chantier", "Ce qu'il demande", "Le rendez-vous, s'il en propose un"].map((t) => (
          <li key={t} className="rounded-[20px] rounded-bl-[6px] bg-white px-5 py-3.5 font-display text-[20px] font-bold leading-tight">
            {t}
          </li>
        ))}
      </ul>
    </aside>
  );
}
