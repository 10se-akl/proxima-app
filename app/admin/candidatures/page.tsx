import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionsCandidature } from "@/components/admin/ActionsCandidature";
import { PageAdmin, Partie } from "@/components/admin/Cadre";
import { BOUTON_CREUX, BULLE, ERREUR, PANNEAU_PRET, SECONDAIRE } from "@/components/ui/recettes";
import type { Candidature } from "@/types";

export const metadata: Metadata = {
  title: "Inscrits",
  robots: { index: false, follow: false },
};

const jour = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", year: "numeric" });

export default async function AdminCandidaturesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data: candidatures, error } = await admin
    .from("candidatures")
    .select("*")
    .order("created_at", { ascending: false });

  const liste = (candidatures as Candidature[] | null) ?? [];
  const enAttente = liste.filter((c) => c.statut === "pending");
  const ouvertes = liste.filter((c) => c.statut === "accepted");
  const refusees = liste.filter((c) => c.statut === "rejected");

  return (
    <PageAdmin
      titre="Inscrits"
      phrase={`${ouvertes.length} compte${ouvertes.length > 1 ? "s" : ""} ouvert${ouvertes.length > 1 ? "s" : ""}. Le site promet un message à chacun dans la semaine.`}
    >
      {/* Une lecture ratée ne doit pas passer pour « personne ». */}
      {error && <p className={`${ERREUR} px-1`}>La liste n&apos;a pas pu être lue. Recharge la page.</p>}

      <Partie titre={enAttente.length ? `À toi de répondre : ${enAttente.length}` : "Personne n'attend"}>
        <ul className="flex flex-col gap-2">
          {enAttente.map((c) => (
            <li key={c.id} className={PANNEAU_PRET}>
              <Personne candidature={c} grand />
              <ActionsCandidature candidature={c} />
            </li>
          ))}
        </ul>
      </Partie>

      {ouvertes.length > 0 && (
        <Partie titre="Comptes ouverts">
          <ul className="grid gap-2 lg:grid-cols-2">
            {ouvertes.map((c) => (
              <li key={c.id} className={`${BULLE} bg-surface p-5`}>
                <Personne candidature={c} />
              </li>
            ))}
          </ul>
        </Partie>
      )}

      {refusees.length > 0 && (
        <Partie titre="Refusés">
          <ul className="flex flex-col gap-1">
            {refusees.map((c) => (
              <li key={c.id} className={`px-1 ${SECONDAIRE}`}>
                {c.prenom} {c.nom}, {c.metier}, le {jour.format(new Date(c.created_at))}
              </li>
            ))}
          </ul>
        </Partie>
      )}
    </PageAdmin>
  );
}

function Personne({ candidature: c, grand = false }: { candidature: Candidature; grand?: boolean }) {
  const details = [
    c.nb_employes && `${c.nb_employes} salarié(s)`,
    c.devis_par_semaine && `${c.devis_par_semaine} devis par semaine`,
    c.decouverte && `connu par ${c.decouverte}`,
    // Module 43 : deux parcours. Compte déjà créé (accepter l'ouvre) ou
    // ancienne inscription (accepter envoie une invitation).
    c.statut === "pending" && (c.user_id ? "compte déjà créé" : "sans compte"),
  ].filter(Boolean);
  return (
    <div className="min-w-0">
      <p
        className={`break-words font-display font-extrabold leading-[0.95] tracking-[-0.03em] text-ink ${
          grand ? "text-[clamp(2rem,8vw,3.25rem)]" : "text-[28px]"
        }`}
      >
        {c.prenom} {c.nom}
      </p>
      <p className="mt-2 text-[19px] text-ink">
        <span className="first-letter:uppercase">{c.metier}</span>
        {c.entreprise && `, ${c.entreprise}`}
      </p>
      <p className={`mt-1 ${SECONDAIRE}`}>Inscrit le {jour.format(new Date(c.created_at))}</p>
      {details.length > 0 && <p className={SECONDAIRE}>{details.join(" · ")}</p>}
      {c.probleme_principal && <p className="mt-3 text-[19px] text-ink">« {c.probleme_principal} »</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={`tel:${c.telephone.replace(/[^\d+]/g, "")}`} className={BOUTON_CREUX} aria-label={`Appeler ${c.prenom} ${c.nom}`}>
          {c.telephone}
        </a>
        <a href={`mailto:${c.email}`} className={`${BOUTON_CREUX} min-w-0 max-w-full`} aria-label={`Écrire à ${c.prenom} ${c.nom}`}>
          <span className="min-w-0 break-all">{c.email}</span>
        </a>
      </div>
    </div>
  );
}
