import type { Metadata } from "next";
import { BOUTON_PLEIN, TITRE_ECRAN } from "@/components/ui/recettes";

// ============================================================
// Page de secours du service worker (public/sw.js) quand une navigation
// échoue sans réseau ET sans version en cache de la page demandée.
//
// Elle s'affiche depuis le cache, chez quelqu'un qui n'a peut-être jamais
// ouvert le site public : elle ne compte que sur globals.css (déjà en cache
// dès qu'on utilise l'application), pas sur site.css, et son bouton est un
// lien vers l'adresse courante, qui marche même sans JavaScript.
//
// 28/12/2026 : elle disait que « les projets déjà consultés restent
// accessibles ». C'est faux (public/sw.js ne garde aucune page de l'espace
// artisan) : elle dit maintenant ce qui se passe vraiment.
// ============================================================

export const metadata: Metadata = {
  title: "Pas de réseau",
  robots: { index: false, follow: false },
};

export default function HorsLignePage() {
  return (
    <main id="contenu" className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 py-16 text-center">
      <h1 className={TITRE_ECRAN}>Pas de réseau</h1>
      <p className="mt-4 max-w-md text-base text-steel">
        Compyo en a besoin pour afficher vos projets. Réessayez dès qu’il revient.
      </p>
      <a href="" className={`mt-8 ${BOUTON_PLEIN}`}>
        Réessayer
      </a>
    </main>
  );
}
