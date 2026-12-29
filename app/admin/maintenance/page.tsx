import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageAdmin } from "@/components/admin/Cadre";
import { ToggleMaintenance } from "@/components/admin/ToggleMaintenance";

export const metadata: Metadata = {
  title: "Maintenance",
  robots: { index: false, follow: false },
};

export default async function AdminMaintenancePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("parametres_systeme")
    .select("valeur")
    .eq("cle", "maintenance_actif")
    .maybeSingle();

  return (
    <PageAdmin
      titre="Maintenance"
      phrase="À fermer avant une modification risquée, pour que personne ne tombe sur une erreur. Toi seul continues à voir le site."
    >
      <div className="mt-8">
        <ToggleMaintenance actifInitial={data?.valeur ?? false} />
      </div>
    </PageAdmin>
  );
}
