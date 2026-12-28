import Link from "next/link";
import { IconeCoche, IconeLieu } from "@/components/projet/icones";
import { FinLien, FinRelancer, LigneAccueil } from "./Blocs";
import { BlocDepliable } from "./BlocDepliable";
import { ListeAujourdhui, type ElementJour } from "./ListeAujourdhui";
import { ARegler, type ElementARegler } from "./ARegler";
import { TraceAccueil } from "./TraceAccueil";
import { PremiersPas } from "./PremiersPas";
import { RafraichirAuRetour } from "./RafraichirAuRetour";
import { BandeauAccueil } from "./BandeauAccueil";
import { ChantiersAccueil, type ChantierAccueil } from "./ChantiersAccueil";
import { ChiffresMois, type ChiffresDuMois } from "./ChiffresMois";
import { BOUTON_PLEIN, BOUTON_PLEIN_LARGE, COMPTEUR, PANNEAU_CLIENT, PANNEAU_NUIT, PANNEAU_VOUS, TITRE_SECTION } from "@/components/ui/recettes";

// ============================================================
// L'affichage de l'accueil, sans aucune requête : app/dashboard/page.tsx
// calcule, ce composant montre.
//
// Refonte (03/10 — duel C, lot 4) : devant / derrière — Maintenant,
// Aujourd'hui (devant), à confirmer (derrière), à vous (les dossiers qui
// attendent un geste).
//
// « Le fil » (29/12/2026) : l'écran est une pile de panneaux de couleur, et
// chaque bulle dit de qui c'est le tour (Blocs.tsx, TON_BULLE).
// ============================================================

export type ActionAccueil = {
  id: string;
  texte: string;
  detail?: string;
  href: string;
  /** L'adresse du rendez-vous : « Y aller » ouvre l'itinéraire. */
  adresse?: string | null;
};

/** Les compteurs de l'accueil (lus par la page ; « En résumé » a été retiré
 *  au design v3 : il répétait les listes juste au-dessus). */
export type CompteursAccueil = {
  rdv: number;
  devis: number;
  factures: number;
  facturesEnRetard: number;
  aRegler: number;
};

export type LigneASuivre = {
  cle: string;
  id: string;
  /** Le repère à gauche : « 12 j », ou l'heure d'un message reçu. */
  repere: string;
  principal: string;
  secondaire: string;
  /** Ce que Maintenant dit de faire, s'il la prend (« Relancer M. Petit »). */
  action: string;
  href: string;
  relance?: string | null;
  /** 23/10 — le geste de la ligne quand ce n'est pas une relance. */
  bouton?: { libelle: string; href: string } | null;
};

export function VueAccueil({
  dateDuJour,
  titre,
  sousTitre,
  premierProjet,
  maintenant,
  repos,
  rienDUrgent,
  demain,
  aujourdhui,
  aRegler,
  aSuivre,
  compteurs,
  chiffresMois = null,
  soir = false,
  demainRetenir = null,
  chantiers,
  nbChantiers,
}: {
  dateDuJour: string;
  titre: string;
  sousTitre?: string;
  premierProjet: boolean;
  maintenant: ActionAccueil | null;
  /** Dès 17 h, plus rien devant ni derrière : « Tout est réglé. ». */
  repos: boolean;
  /** Avant 17 h, rien du tout : « Rien d'urgent. ». */
  rienDUrgent: boolean;
  /** Le premier rendez-vous de demain, déjà mis en forme. */
  demain: string | null;
  aujourdhui: ElementJour[];
  aRegler: ElementARegler[];
  aSuivre: LigneASuivre[];
  compteurs: CompteursAccueil;
  /** 22/10 — l'argent du mois (les chiffres du Bilan), ou rien. */
  chiffresMois?: ChiffresDuMois | null;
  /** 23/10 — dès 17 h : la carte « Demain » sous Aujourd'hui. */
  soir?: boolean;
  /** 23/10 — l'« À retenir » du premier rendez-vous de demain. */
  demainRetenir?: string | null;
  chantiers: ChantierAccueil[];
  nbChantiers: number;
}) {
  // À côté du bonjour : une seule chose à la fois.
  const haut = maintenant ? (
    <Maintenant action={maintenant} />
  ) : repos ? (
    <Repos demain={demain} retenir={demainRetenir} />
  ) : premierProjet ? (
    <PremiersPas />
  ) : rienDUrgent ? (
    <section aria-label="Rien d'urgent" className={`flex h-full flex-col justify-end ${PANNEAU_VOUS}`}>
      <p className="font-display text-[clamp(2.75rem,13vw,4.5rem)] font-extrabold leading-[0.9] tracking-[-0.045em]">Rien d&apos;urgent.</p>
      <p className="mt-3 line-clamp-2 break-words text-[18px] leading-snug">Demain · {demain ?? "Rien de prévu."}</p>
    </section>
  ) : null;

  // « À faire » : d'abord les questions d'un geste (c'est fait ? ça dort ?),
  // puis les dossiers qui attendent (relancer, facturer, planifier).
  const nbAFaire = aRegler.length + aSuivre.length;
  const lignesASuivre = aSuivre.map((l) => {
    // Jaune : Compyo a préparé quelque chose, il reste à l'envoyer. Gris :
    // le client attend, tout est à faire.
    const pret = !!l.relance || (!!l.bouton && ["Envoyer", "Relire", "Facturer"].includes(l.bouton.libelle));
    const depuis = /^0\s?j/.test(l.repere ?? "") ? "aujourd'hui" : l.repere;
    return (
      <LigneAccueil
        key={l.cle}
        href={l.href}
        ton={pret ? "pret" : "client"}
        principal={l.principal}
        secondaire={`${l.secondaire} · ${depuis}`}
        fin={l.relance ? <FinRelancer href={l.relance} /> : l.bouton ? <FinLien href={l.bouton.href} libelle={l.bouton.libelle} envoi={pret} /> : undefined}
      />
    );
  });

  return (
    // 29/12 (« Le fil ») — l'écran est une pile de panneaux bord à bord :
    // le bonjour et le geste principal (coller un message), Maintenant en
    // noir, puis la journée, ce qui attend, l'argent, les projets. Sur
    // ordinateur (1280 px et plus), le haut en deux panneaux, puis deux
    // colonnes : ce qu'il faut faire à gauche, le contexte à droite.
    <div className="px-2 pb-10 sm:p-2 sm:pb-12">
      <RafraichirAuRetour />
      <div className="mb-2 px-1 sm:px-0">
        <BandeauAccueil />
      </div>

      <div className={`grid gap-2 ${haut ? "xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : ""}`}>
        <header className={`arrive flex flex-col justify-between gap-8 xl:min-h-[24rem] ${PANNEAU_CLIENT}`}>
          <div>
            <p className="w-fit rounded-full bg-ink px-4 py-2.5 font-display text-[17px] font-bold leading-none text-paper first-letter:uppercase">{dateDuJour}</p>
            <h1 className="mt-6 max-w-[9em] font-display text-[clamp(3.5rem,17.5vw,7.5rem)] font-extrabold leading-[0.84] tracking-[-0.055em] text-ink sm:text-[clamp(4rem,8vw,7.5rem)]">
              {/[.!?]$/.test(titre) ? titre : `${titre}.`}
            </h1>
            {sousTitre && <p className="mt-4 text-[20px] leading-snug text-steel">{sousTitre}</p>}
          </div>
          {!premierProjet && (
            // Le geste principal de l'application, sous le pouce.
            <div className="flex flex-col gap-3 rounded-[26px] rounded-bl-[8px] bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:rounded-[32px] sm:rounded-bl-[8px] sm:p-3 sm:pl-6">
              <p className="px-1 font-display text-[22px] font-bold leading-[1.1] text-ink">Un client vous a écrit&nbsp;?</p>
              <Link href="/dashboard/demandes/importer" className={`${BOUTON_PLEIN} !min-h-[3.75rem] !text-[21px] sm:px-8`}>
                Coller son message
              </Link>
            </div>
          )}
        </header>
        {haut && (
          <div className="arrive min-w-0" style={{ "--i": 1 } as React.CSSProperties}>
            {haut}
          </div>
        )}
      </div>

      {/* La trace du dernier geste et les feuilles ouvertes survivent au
          recalcul de l'accueil : le fournisseur entoure les deux colonnes. */}
      <TraceAccueil>
        <div className="grid xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-x-2">
          <div className="min-w-0">
            <ListeAujourdhui elements={aujourdhui} />
            {/* Le soir, demain matin en un coup d'œil (le repos le montre
                déjà quand tout est réglé). */}
            {soir && !repos && demain && <DemainMatin demain={demain} retenir={demainRetenir} />}
            <section aria-label="À faire" className="mt-10">
              {nbAFaire > 0 && (
                <h2 id="titre-a-faire" className={`flex items-baseline gap-2 px-3 ${TITRE_SECTION}`}>
                  {aRegler.length > 0 ? "C'est fait ?" : "À vous"}
                  <span className={COMPTEUR}>{aRegler.length > 0 ? aRegler.length : aSuivre.length}</span>
                </h2>
              )}
              {/* La cible du lien du badge de la barre du bas. */}
              <div id="a-regler" className="scroll-mt-20">
                <ARegler elements={aRegler} sansTitre />
              </div>
              {aSuivre.length > 0 && (
                <>
                  {aRegler.length > 0 && (
                    <h2 className={`mt-10 flex items-baseline gap-2 px-3 ${TITRE_SECTION}`}>
                      À vous
                      <span className={COMPTEUR}>{aSuivre.length}</span>
                    </h2>
                  )}
                  <BlocDepliable titre="À vous" sansTitre lignes={lignesASuivre} />
                </>
              )}
            </section>
          </div>

          <div className="min-w-0">
            <div className="mt-10 xl:mt-2">
              <ChiffresMois chiffres={chiffresMois} />
            </div>
            <ChantiersAccueil chantiers={chantiers} total={nbChantiers} />
          </div>
        </div>
      </TraceAccueil>
    </div>
  );
}

/** Maintenant : la nuit, et une heure qu'on lit à deux mètres. Un lien,
 *  jamais une coche ; « Y aller » ouvre l'itinéraire. */
function Maintenant({ action }: { action: ActionAccueil }) {
  // « 10 h · M. Bernard » : l'heure en affiche, le nom dessous.
  const m = action.texte.match(/^(\d{1,2}\s?h(?:\s?\d{2})?)\s·\s(.+)$/);
  return (
    <section aria-label="Maintenant" className={`flex h-full flex-col justify-between gap-6 ${PANNEAU_NUIT}`}>
      <Link
        href={action.href}
        className="-m-2 block rounded-[24px] p-2 active:bg-white/10 motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white"
      >
        <span className="font-display text-[21px] font-bold leading-none text-steel">Maintenant</span>
        {m ? (
          <>
            <span className="mt-3 block whitespace-nowrap font-display text-[clamp(5rem,27vw,8.5rem)] font-extrabold leading-[0.8] tracking-[-0.065em] tabular-nums sm:text-[clamp(5rem,9vw,8.5rem)]">
              {m[1]}
            </span>
            <span className="mt-4 line-clamp-2 block break-words font-display text-[clamp(2rem,9vw,2.75rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">{m[2]}</span>
          </>
        ) : (
          <span className="mt-4 line-clamp-3 block break-words font-display text-[clamp(2.5rem,11vw,3.75rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">{action.texte}</span>
        )}
        {action.detail && <span className="mt-2.5 line-clamp-2 block text-[18px] leading-snug text-steel">{action.detail}</span>}
      </Link>
      {action.adresse ? (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(action.adresse)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={BOUTON_PLEIN_LARGE}
        >
          <IconeLieu className="h-6 w-6" /> Y aller
        </a>
      ) : (
        <Link href={action.href} className={BOUTON_PLEIN_LARGE}>
          Ouvrir
        </Link>
      )}
    </section>
  );
}

/** Le soir : le premier rendez-vous de demain et son « À retenir ». */
function DemainMatin({ demain, retenir }: { demain: string; retenir: string | null }) {
  return (
    <section aria-label="Demain" className={`mt-10 ${PANNEAU_NUIT}`}>
      <h2 className="font-display text-[21px] font-bold leading-none text-steel">Demain</h2>
      <p className="mt-3 line-clamp-3 break-words font-display text-[28px] font-extrabold leading-[1.02] tracking-[-0.03em]">{demain}</p>
      {retenir && (
        <p className="mt-4 rounded-[20px] rounded-bl-[6px] bg-paper-warm px-4 py-3 text-[17px] leading-snug">
          <span className="font-display font-bold">À retenir : </span>
          {retenir}
        </p>
      )}
    </section>
  );
}

/** « Tout est réglé. » : un état vrai, jamais un geste (règle 16). */
function Repos({ demain, retenir = null }: { demain: string | null; retenir?: string | null }) {
  return (
    <section aria-label="Tout est réglé" className={`flex h-full flex-col justify-between gap-8 ${PANNEAU_VOUS}`}>
      <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white text-envoi">
        <IconeCoche className="h-9 w-9" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[clamp(3.25rem,15vw,5rem)] font-extrabold leading-[0.86] tracking-[-0.05em]">Tout est réglé.</span>
        <span className="mt-4 line-clamp-2 block break-words text-[18px] leading-snug">Demain · {demain ?? "Rien de prévu."}</span>
        {retenir && (
          <span className="mt-1 block text-[18px] leading-snug">
            <span className="font-bold">À retenir : </span>
            {retenir}
          </span>
        )}
      </span>
    </section>
  );
}
