import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NavigationAdmin } from "@/components/admin/NavigationAdmin";

// Toutes les pages /admin (22/09) : la navigation entre elles, et une
// vérification d'accès au niveau du dossier. Chaque page garde la sienne —
// deux contrôles valent mieux qu'un, et une page ajoutée demain sans
// vérification resterait quand même fermée.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const {
    data: { user },
  } = await createClient().auth.getUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) redirect("/login");

  return (
    <div className="min-h-screen bg-paper">
      {/* 28/12 — les polices de Google ne servent plus qu'ici (Manrope et IBM
          Plex Mono, tailwind.config.ts) : avant, tout le site les attendait. */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
      />
      <NavigationAdmin />
      {children}
    </div>
  );
}
