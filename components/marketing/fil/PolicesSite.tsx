// Les deux polices du site, demandées dès le début du chargement : le texte
// s'affiche tout de suite dans la bonne police, sans saut. À poser sur chaque
// page du site qui n'a pas l'en-tête commun (connexion, inscription).
export function PolicesSite() {
  return (
    <>
      <link rel="preload" href="/fonts/site/gabarito-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      <link rel="preload" href="/fonts/site/atkinson-next-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
    </>
  );
}
