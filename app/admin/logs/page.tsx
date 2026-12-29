import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageAdmin, Partie } from "@/components/admin/Cadre";
import { ERREUR, ETIQUETTE, FORME_ETIQUETTE, GROUPE, SECONDAIRE } from "@/components/ui/recettes";

export const metadata: Metadata = {
  title: "Journal",
  robots: { index: false, follow: false },
};

// "profils(nom)" est typé par Supabase comme un tableau (relation jointe),
// même si un log n'appartient jamais qu'à un seul artisan — on passe par
// "unknown" pour aplatir sans risquer une erreur de compilation TypeScript
// sur une conversion de type jugée hasardeuse (tableau vs objet).
function nomArtisanDe(log: unknown): string {
  const profils = (log as { profils?: { nom?: string } | { nom?: string }[] })?.profils;
  const profil = Array.isArray(profils) ? profils[0] : profils;
  return profil?.nom ?? "Artisan inconnu";
}

const LIBELLE_TYPE: Record<string, string> = {
  erreur_ia: "Erreur de l'IA",
  analyse_ia: "Message lu",
  devis_genere: "Devis préparé",
  reponse_generee: "Réponse préparée",
  note_dictee: "Note dictée",
  retour_produit: "Avis envoyé",
  import_captures: "Captures lues",
  resume_journee: "Résumé du jour",
};

const quand = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type Log = { id: string; type: string; contexte: string | null; details: Record<string, unknown> | null; created_at: string };

export default async function AdminLogsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("logs")
    .select("*, profils(nom)")
    .order("created_at", { ascending: false })
    .limit(100);

  const logs = (data ?? []) as Log[];
  const erreurs = logs.filter((l) => l.type === "erreur_ia");

  return (
    <PageAdmin
      titre="Journal"
      phrase={
        logs.length === 0
          ? "Rien pour le moment."
          : `Les ${logs.length} derniers événements, ${erreurs.length === 0 ? "sans aucune erreur." : `dont ${erreurs.length} erreur${erreurs.length > 1 ? "s" : ""}.`}`
      }
    >
      {error && <p className={`${ERREUR} px-1`}>Le journal n&apos;a pas pu être lu. Recharge la page.</p>}
      {erreurs.length > 0 && (
        <Partie titre="Les erreurs">
          <Lignes logs={erreurs} />
        </Partie>
      )}
      {logs.length > erreurs.length && (
        <Partie titre="Le reste">
          <Lignes logs={logs.filter((l) => l.type !== "erreur_ia")} />
        </Partie>
      )}
    </PageAdmin>
  );
}

function Lignes({ logs }: { logs: Log[] }) {
  return (
    <ul className={GROUPE}>
      {logs.map((log) => (
        <li key={log.id} className="px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className={`${FORME_ETIQUETTE} ${log.type === "erreur_ia" ? ETIQUETTE.urgent : ETIQUETTE.neutre}`}>
              {LIBELLE_TYPE[log.type] ?? log.type}
            </span>
            <span className={`${SECONDAIRE} tabular-nums`}>{quand.format(new Date(log.created_at))}</span>
          </div>
          <p className="mt-2 text-[17px] text-ink">
            {nomArtisanDe(log)}
            {log.contexte && `, projet ${log.contexte.slice(0, 8)}`}
          </p>
          {log.details && (
            <details className="mt-1">
              <summary className="inline-flex min-h-12 cursor-pointer items-center text-[17px] text-steel underline underline-offset-4">Détail</summary>
              <pre className="whitespace-pre-wrap break-all pb-2 text-[15px] text-steel">{JSON.stringify(log.details, null, 1)}</pre>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
