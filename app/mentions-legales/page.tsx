import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { EMAIL_CONTACT, lienEmail } from "@/lib/contact";
import { LayoutJuridique } from "@/components/marketing/LayoutJuridique";

// 29/12/2026 — réécrites à la demande d'Axel : il est seul éditeur et
// directeur de la publication. Textes vérifiés ce jour-là :
//   - article 93-2 de la loi n° 82-652 du 29 juillet 1982, complété par
//     l'article 41 de la loi n° 2017-86 : dès seize ans, pour une
//     publication réalisée bénévolement. Si Compyo devient payant, cette
//     page doit changer AVANT.
//   - article 1-1 de la loi n° 2004-575 (LCEN) : depuis la loi du 21 mai
//     2024, c'est lui (et plus l'article 6) qui dit quoi publier.
//   - adresses de Vercel et de Supabase : relevées sur leurs pages légales.
export const metadata: Metadata = metaPage({
  titre: "Mentions légales",
  description: "Qui édite Compyo, qui l'héberge, et comment nous écrire.",
  chemin: "/mentions-legales",
});

export default function MentionsLegalesPage() {
  return (
    <LayoutJuridique titre="Mentions légales" misAJour="29 décembre 2026">
      <section>
        <h2>Qui édite Compyo</h2>
        <p>
          Le site et l&apos;application Compyo (<a href="https://compyo.fr">compyo.fr</a>) sont
          édités par <strong>Axel Thfoin</strong>, 16 ans, qui en est aussi le directeur de la
          publication et le développeur.
        </p>
        <p>
          Compyo est gratuit et réalisé bénévolement, à titre non professionnel. C&apos;est dans ce
          cadre que la loi permet d&apos;être directeur de la publication dès seize ans (article
          93-2 de la loi n° 82-652 du 29 juillet 1982).
        </p>
        <p>
          Domicile&nbsp;: Essonne (91), France. L&apos;adresse complète n&apos;est pas publiée,
          comme le permet l&apos;article 1-1 de la loi n° 2004-575 du 21 juin 2004 aux éditeurs non
          professionnels.
        </p>
        <p>
          Contact&nbsp;: <a href={lienEmail("Mentions légales")}>{EMAIL_CONTACT}</a>
        </p>
        <p>
          Aucune société n&apos;existe à ce jour&nbsp;: pas de numéro SIRET, pas de numéro de TVA. Si
          une société est créée, cette page sera mise à jour avant que quoi que ce soit devienne
          payant.
        </p>
      </section>

      <section>
        <h2>Qui l&apos;héberge</h2>
        <p>
          <strong>Le site et l&apos;application&nbsp;:</strong> Vercel Inc., 440 N Barranca Avenue
          #4133, Covina, CA 91723, États-Unis.{" "}
          <a href="https://vercel.com/contact" target="_blank" rel="noopener noreferrer">
            vercel.com/contact
          </a>
        </p>
        <p>
          <strong>La base de données, les fichiers et les comptes&nbsp;:</strong> Supabase Pte. Ltd.,
          65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513. Les données sont enregistrées à
          Stockholm, en Suède.{" "}
          <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">
            supabase.com
          </a>
        </p>
      </section>

      <section>
        <h2>Textes, images et code</h2>
        <p>
          Les textes, le logo, le dessin et le code de Compyo appartiennent à son éditeur. On ne les
          reprend pas sans son accord. Les photos du site viennent de la banque d&apos;images
          Pexels&nbsp;: les personnes qu&apos;on y voit n&apos;utilisent pas Compyo et ne le
          recommandent pas.
        </p>
        <p>
          Les noms, les messages et les montants montrés en exemple sont inventés.
        </p>
      </section>

      <section>
        <h2>Vos données</h2>
        <p>
          Tout est dans la <a href="/politique-de-confidentialite">politique de confidentialité</a>.
          Les règles d&apos;utilisation sont dans les <a href="/cgu">conditions d&apos;utilisation</a>.
        </p>
      </section>
    </LayoutJuridique>
  );
}
