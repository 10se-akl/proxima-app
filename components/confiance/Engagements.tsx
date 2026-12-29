import { CONTACT_HUMAIN, ENGAGEMENTS, ENGAGEMENTS_ACTIFS, lienContact } from "@/lib/confiance";
import { IconeDocument, IconeEuro, IconeMessage } from "@/components/projet/icones";

// ============================================================
// Trois lignes calmes (lot G) : pas de bandeau, pas de « garanties » en
// gros caractères. Le texte et le drapeau sont dans lib/confiance.ts.
// ============================================================

/** Derrière le drapeau ENGAGEMENTS_ACTIFS (désactivé par défaut). */
export function Engagements({ className = "" }: { className?: string }) {
  if (!ENGAGEMENTS_ACTIFS) return null;
  return <ListeEngagements contact={CONTACT_HUMAIN} className={className} />;
}

/** L'affichage seul, sans le drapeau (vérifiable avec un contact simulé). */
export function ListeEngagements({ contact, className = "" }: { contact: string; className?: string }) {
  const lignes = [
    { cle: "prix", Icone: IconeEuro, texte: ENGAGEMENTS.prix },
    { cle: "donnees", Icone: IconeDocument, texte: ENGAGEMENTS.donnees },
  ];
  return (
    <ul className={`flex flex-col gap-2 text-left text-sm text-steel ${className}`}>
      {lignes.map(({ cle, Icone, texte: t }) => (
        <li key={cle} className="flex items-start gap-2.5">
          <Icone className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t}</span>
        </li>
      ))}
      {contact.trim() && (
        <li className="flex items-start gap-2.5">
          <IconeMessage className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {ENGAGEMENTS.humain}{" "}
            <a
              href={lienContact(contact.trim())}
              className="font-medium text-lien underline underline-offset-4"
            >
              {contact.trim()}
            </a>
          </span>
        </li>
      )}
    </ul>
  );
}
