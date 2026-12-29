import Link from "next/link";
import { IconeCoche, IconeLieu } from "@/components/projet/icones";
import { BOUTON_CLAIR, BOUTON_PLEIN, CARTE_PLEINE, LIBELLE, TITRE_CARTE, TITRE_ECRAN } from "@/components/ui/calme";
import { CLASSE_BLOC, FinLien, Ligne, Titre } from "./BlocsCalmes";
import { ListeDepliable } from "./ListeDepliable";
import { ListeAujourdhui, type ElementJour } from "./ListeAujourdhui";
import { ARegler, type ElementARegler } from "./ARegler";
import { TraceAccueil } from "./TraceAccueil";
import { PremiersPas } from "./PremiersPas";
import { RafraichirAuRetour } from "./RafraichirAuRetour";
import { BandeauAccueil } from "./BandeauAccueil";
import type { ChantierAccueil } from "./ChantiersAccueil";
import { ProjetsAccueil } from "./ProjetsAccueil";
import { ChiffresMois, type ChiffresDuMois } from "./ChiffresMois";

// ============================================================
// L'affichage de l'accueil, sans aucune requête : app/dashboard/page.tsx
// calcule, ce composant montre.
//
// Refonte (03/10 — duel C, lot 4) : devant / derrière — Maintenant,
// Aujourd'hui (devant), à confirmer (derrière), à vous (les dossiers qui
// attendent un geste).
//
// Style calme (29/12/2026, demande d'Axel) : une page claire, des cartes
// blanches, un seul bouton bleu plein (« Coller son message »), l'ambre pour
// ce qui est en retard, le vert pour ce qui est payé ou validé. `data-calme`
// sur la racine fait entrer l'écran, sa navigation et ses feuilles dans ce
// style (app/calme.css).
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
  // En haut, à côté du geste principal : une seule chose à la fois.
  const haut = maintenant ? (
    <Maintenant action={maintenant} />
  ) : repos ? (
    <Calme titre="Tout est réglé." demain={demain} retenir={demainRetenir} fait />
  ) : rienDUrgent ? (
    <Calme titre="Rien d'urgent." demain={demain} />
  ) : null;

  const lignesASuivre = aSuivre.map((l) => {
    // « 0 j » se dit « aujourd'hui ». L'attente passe en ambre quand il est
    // temps de relancer.
    const depuis = /^0\s?j/.test(l.repere ?? "") ? "aujourd'hui" : l.repere;
    return (
      <Ligne
        key={l.cle}
        href={l.href}
        principal={l.principal}
        secondaire={l.relance ? l.secondaire : `${l.secondaire} · ${depuis}`}
        aFaire={l.relance ? depuis : undefined}
        fin={l.relance ? <FinLien href={l.relance} libelle="Relancer" /> : l.bouton ? <FinLien href={l.bouton.href} libelle={l.bouton.libelle} /> : undefined}
      />
    );
  });

  return (
    // Au téléphone, une colonne. À partir de 1280 px, deux : ce qu'il faut
    // faire à gauche, le contexte (l'argent, les projets) à droite.
    <div data-calme className="mx-auto w-full max-w-[72rem] px-4 pb-16 pt-2 sm:px-8 sm:pt-6">
      <RafraichirAuRetour />
      <div className="flex flex-col gap-6 lg:flex-row-reverse lg:items-start lg:justify-between lg:gap-8">
        <BandeauAccueil />
        <header className="min-w-0">
          <h1 className={TITRE_ECRAN}>{titre.replace(/\.$/, "")}</h1>
          <p className="mt-1 text-base text-steel first-letter:uppercase">{sousTitre ?? dateDuJour}</p>
        </header>
      </div>

      {premierProjet ? (
        <div className="mt-10 max-w-2xl">
          <PremiersPas />
        </div>
      ) : (
        <div className={`mt-8 grid gap-4 ${haut ? "xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:gap-8" : ""}`}>
          {/* Le geste principal de l'application, sous le pouce. */}
          <section aria-label="Nouveau message" className={`flex flex-col justify-between gap-5 ${CARTE_PLEINE}`}>
            <div>
              <h2 className={TITRE_CARTE}>Un client vous a écrit&nbsp;?</h2>
              <p className="mt-1 text-base text-steel">Compyo prépare le projet et la réponse. Vous relisez.</p>
            </div>
            <Link href="/dashboard/demandes/importer" className={`${BOUTON_PLEIN} sm:self-start`}>
              Coller son message
            </Link>
          </section>
          {haut}
        </div>
      )}

      {/* La trace du dernier geste et les feuilles ouvertes survivent au
          recalcul de l'accueil : le fournisseur entoure les deux colonnes. */}
      <TraceAccueil>
        <div className="grid xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:gap-x-8">
          <div className="min-w-0">
            <ListeAujourdhui elements={aujourdhui} />
            {/* Le soir, demain matin en un coup d'œil (le repos le montre
                déjà quand tout est réglé). */}
            {soir && !repos && demain && <DemainMatin demain={demain} retenir={demainRetenir} />}
            {/* La cible du lien du badge de la barre du bas. */}
            <div id="a-regler" className="scroll-mt-20">
              <ARegler elements={aRegler} />
            </div>
            {aSuivre.length > 0 && (
              <section aria-label="À vous" className={CLASSE_BLOC}>
                <Titre titre="À vous" nombre={aSuivre.length} />
                <ListeDepliable lignes={lignesASuivre} />
              </section>
            )}
          </div>

          <div className="min-w-0">
            <div className={CLASSE_BLOC}>
              <ChiffresMois chiffres={chiffresMois} />
            </div>
            <ProjetsAccueil chantiers={chantiers} total={nbChantiers} />
          </div>
        </div>
      </TraceAccueil>
    </div>
  );
}

/** Maintenant : le rendez-vous en cours ou le prochain, sinon le dossier le
 *  plus ancien. Un lien, jamais une coche ; « Y aller » ouvre l'itinéraire. */
function Maintenant({ action }: { action: ActionAccueil }) {
  return (
    <section aria-label="Maintenant" className={`flex flex-col justify-between gap-5 ${CARTE_PLEINE}`}>
      <div className="min-w-0">
        <p className={LIBELLE}>Maintenant</p>
        <p className={`mt-1 line-clamp-3 ${TITRE_CARTE}`}>{action.texte}</p>
        {action.detail && <p className="mt-1 line-clamp-2 text-base text-steel">{action.detail}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {action.adresse && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(action.adresse)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex-1 ${BOUTON_CLAIR}`}
          >
            <IconeLieu className="h-5 w-5" /> Y aller
          </a>
        )}
        <Link href={action.href} className={`flex-1 ${BOUTON_CLAIR}`}>
          Ouvrir
        </Link>
      </div>
    </section>
  );
}

/** Le soir : le premier rendez-vous de demain et son « À retenir ». */
function DemainMatin({ demain, retenir }: { demain: string; retenir: string | null }) {
  return (
    <section aria-label="Demain" className={CLASSE_BLOC}>
      <Titre titre="Demain" />
      <div className={`mt-4 ${CARTE_PLEINE}`}>
        <p className="line-clamp-3 break-words text-base font-semibold text-ink">{demain}</p>
        {retenir && <Retenir texte={retenir} />}
      </div>
    </section>
  );
}

function Retenir({ texte }: { texte: string }) {
  return (
    <p className="mt-1 text-base text-steel">
      <span className="font-semibold text-ink">À retenir : </span>
      {texte}
    </p>
  );
}

/** « Tout est réglé. » (le soir) ou « Rien d'urgent. » : un état vrai, jamais
 *  un geste (règle 16). */
function Calme({ titre, demain, retenir = null, fait = false }: { titre: string; demain: string | null; retenir?: string | null; fait?: boolean }) {
  return (
    <section aria-label={titre.replace(/\.$/, "")} className={`flex flex-col justify-center ${CARTE_PLEINE}`}>
      <p className={`flex items-center gap-2 ${TITRE_CARTE}`}>
        {fait && <IconeCoche className="h-7 w-7 shrink-0 text-succes" />}
        {titre}
      </p>
      <p className="mt-1 line-clamp-2 break-words text-base text-steel">Demain · {demain ?? "Rien de prévu."}</p>
      {retenir && <Retenir texte={retenir} />}
    </section>
  );
}
