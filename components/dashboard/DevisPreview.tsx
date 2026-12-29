"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DocumentDevis } from "@/components/devis/DocumentDevis";
import { telechargerPdfDevis } from "@/components/devis/pdf/genererPdf";
import { margeDuDevis } from "@/lib/moteur-metier/calculerDevis";
import { mentionsEffectives } from "@/lib/devis/mentionsLegales";
import { construireModeleDevis, sourceDepuisDevis } from "@/lib/devis/modeleDocument";
import { euros } from "@/components/ui/recettes";
import type { Devis, ParametresEntreprise } from "@/types";

// Le devis tel que le client le recevra (17/09) : exactement le même
// document que sur sa page de signature (components/devis/DocumentDevis),
// construit à partir du même modèle. Ce qui ne concerne que l'artisan — sa
// marge — reste EN DEHORS du document, sous l'aperçu : il ne peut donc
// plus partir à l'impression par erreur (constaté le 13/09).
export function DevisPreview({
  devis,
  nomClient,
  telephoneClient,
  adresseClient,
  nomArtisan,
  entreprise,
  logoUrl,
}: {
  devis: Devis;
  nomClient: string;
  telephoneClient?: string | null;
  adresseClient?: string | null;
  nomArtisan: string;
  entreprise?: ParametresEntreprise | null;
  logoUrl?: string | null;
}) {
  const modele = construireModeleDevis({
    source: sourceDepuisDevis(devis),
    mentions: mentionsEffectives(devis, entreprise),
    client: { nom: nomClient, adresse: adresseClient ?? null, telephone: telephoneClient ?? null },
    logoUrl: logoUrl ?? null,
    nomDeRepli: nomArtisan || "Votre entreprise",
    signature: devis.signe_le
      ? { nom: devis.signature_nom, le: devis.signe_le, image: devis.signature_data }
      : null,
  });
  const marge = margeDuDevis(devis);
  const [pdfEnCours, setPdfEnCours] = useState(false);
  const [erreurPdf, setErreurPdf] = useState(false);

  // Le vrai PDF (17/09), et non plus l'impression du navigateur : numéros
  // de page, en-tête répété, même rendu partout, téléphone compris.
  async function telecharger() {
    setErreurPdf(false);
    setPdfEnCours(true);
    try {
      await telechargerPdfDevis(modele);
    } catch (e) {
      console.error("PDF du devis :", e);
      setErreurPdf(true);
    } finally {
      setPdfEnCours(false);
    }
  }

  return (
    <div>
      <DocumentDevis modele={modele} />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* Design v3 (24/10) : action secondaire en creux. */}
        <Button variant="secondary" onClick={telecharger} loading={pdfEnCours}>
          Télécharger le PDF
        </Button>
        {marge !== 0 && (
          <p className="text-[17px] text-steel [text-wrap:pretty]">
            Votre marge&nbsp;: <span className="whitespace-nowrap font-semibold tabular-nums text-ink">{euros(marge, true)}</span> ({devis.marge_pct}&nbsp;%) —
            incluse dans les prix, jamais affichée au client.
          </p>
        )}
      </div>
      {erreurPdf && (
        <p className="mt-2 text-[17px] font-semibold text-signal-fonce">Le PDF n&apos;a pas pu être préparé. Réessayez.</p>
      )}
    </div>
  );
}
