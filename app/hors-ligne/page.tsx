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
    // 29/12 (« Le fil ») : un seul panneau, comme le reste. Les couleurs sont
    // écrites ici : la page doit tenir sans rien aller chercher.
    <main id="contenu" className="flex min-h-screen flex-col justify-end rounded-none bg-[#0e1512] px-6 py-10 text-white sm:px-14 sm:py-16">
      <h1 className="font-display text-[clamp(3.5rem,19vw,9rem)] font-extrabold leading-[0.85] tracking-[-0.055em]">Pas de réseau.</h1>
      <p className="mt-6 max-w-xl text-[21px] leading-snug">
        Compyo en a besoin pour afficher vos projets. Réessayez dès qu’il revient.
      </p>
      <p className="mt-6">
        <a
          href=""
          className="inline-flex min-h-[4.25rem] items-center rounded-[34px] rounded-br-[8px] bg-[#ffd61f] px-8 font-display text-[22px] font-bold text-[#0e1512]"
        >
          Réessayer
        </a>
      </p>
    </main>
  );
}
