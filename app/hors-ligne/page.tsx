import type { Metadata } from "next";

// ============================================================
// Page de secours du service worker (public/sw.js) quand une navigation
// échoue sans réseau ET sans version en cache de la page demandée.
//
// Elle s'affiche depuis le cache, chez quelqu'un qui n'a peut-être jamais
// ouvert le site public : elle ne compte que sur globals.css (déjà en cache
// dès qu'on utilise l'application), pas sur fil.css, et son bouton est un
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
    <main id="contenu" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center bg-paper px-4 py-12 text-ink">
      <h1 className="font-display text-4xl font-bold leading-tight">Pas de réseau.</h1>
      <p className="mt-3 text-lg">
        Compyo en a besoin pour afficher vos projets. Réessayez dès qu&apos;il revient.
      </p>
      <p className="mt-6">
        <a
          href=""
          className="inline-flex min-h-[52px] items-center rounded-[26px] rounded-br-[6px] bg-action px-6 text-lg font-semibold text-sur-action"
        >
          Réessayer
        </a>
      </p>
    </main>
  );
}
