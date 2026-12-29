"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { BOUTON_CREUX, BOUTON_PLEIN, BOUTON_TEXTE, CHAMP, ERREUR, FOCUS } from "@/components/ui/recettes";
import { CATEGORIES } from "@/lib/retours/taxonomie";

// ============================================================
// Les retours des artisans, un sujet par panneau (« Le fil », 29/12/2026).
//
// Avant : des planètes animées sur un canvas. Il fallait zoomer et glisser
// pour lire, et sur un téléphone rien ne disait quoi toucher. Le même
// contenu se lit maintenant de haut en bas, le sujet le plus pesant
// d'abord ; un appui l'ouvre sur place. Voir supabase/schema.sql
// (Modules 20 et 21) et lib/retours/taxonomie.ts.
//
// Vue artisan : jamais de donnée nominative (voir app/api/retours/route.ts).
// Vue admin (estAdmin=true, calculé côté serveur dans
// app/carte-mentale/page.tsx) : charge en plus app/api/admin/retours pour
// le détail nominatif.
// ============================================================

type Probleme = {
  id: string;
  titre: string;
  description: string | null;
  resumeIa: string | null;
  categorie: string | null;
  nombreAvis: number;
  importanceMoyenne: number;
  monAvis: number | null;
};

type AvisNominatif = {
  id: string;
  artisanNom: string;
  organisationNom: string;
  type: string;
  importance: number;
  texteOriginal: string | null;
  texteNettoye: string | null;
  pieceJointeUrl: string | null;
  createdAt: string;
};

type ProblemeDetailleAdmin = {
  id: string;
  propositionsIa: string | null;
  evolution: { semaine: string; nombreAvis: number }[];
  avis: AvisNominatif[];
};

/** Une catégorie entière (Planning, Devis…) et ses sous-thèmes. */
type Sujet = { slug: string; label: string; nombreAvis: number; importanceMoyenne: number; themes: Probleme[] };

const LABELS_TYPE: Record<string, string> = {
  probleme: "Problème",
  idee: "Idée",
  amelioration: "Amélioration",
  bug: "Bug",
};

const DETAIL = "text-[18px] leading-snug text-steel";
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

export function CarteMentale({ estAdmin }: { estAdmin: boolean }) {
  const [problemes, setProblemes] = useState<Probleme[] | null>(null);
  const [detailsAdmin, setDetailsAdmin] = useState<Map<string, ProblemeDetailleAdmin> | null>(null);
  const [connecte, setConnecte] = useState(false);
  const [erreur, setErreur] = useState(false);

  async function charger() {
    setErreur(false);
    try {
      const res = await fetch("/api/retours");
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setProblemes(data.problemes ?? []);
    } catch {
      setErreur(true);
    }
  }

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setConnecte(Boolean(data.user)))
      .catch(() => {});
    charger();
    if (!estAdmin) return;
    fetch("/api/admin/retours")
      .then((r) => r.json())
      .then((d) => {
        const map = new Map<string, ProblemeDetailleAdmin>();
        for (const p of d.problemes ?? []) {
          map.set(p.id, { id: p.id, propositionsIa: p.propositionsIa, evolution: p.evolution, avis: p.avis });
        }
        setDetailsAdmin(map);
      })
      .catch(() => {});
  }, [estAdmin]);

  // Un sujet par catégorie qui a au moins un retour, le plus pesant d'abord.
  const sujets = useMemo<Sujet[]>(() => {
    if (!problemes) return [];
    const parCategorie = new Map<string, Probleme[]>();
    for (const p of problemes) {
      const slug = p.categorie ?? "autre";
      parCategorie.set(slug, [...(parCategorie.get(slug) ?? []), p]);
    }
    const poids = (p: Probleme) => p.nombreAvis * p.importanceMoyenne;
    return Array.from(parCategorie, ([slug, liste]) => {
      const themes = [...liste].sort((a, b) => poids(b) - poids(a));
      const nombreAvis = themes.reduce((s, t) => s + t.nombreAvis, 0);
      const total = themes.reduce((s, t) => s + poids(t), 0);
      return {
        slug,
        label: CATEGORIES.find((c) => c.slug === slug)?.label ?? "Autre",
        nombreAvis,
        importanceMoyenne: nombreAvis > 0 ? Math.round((total / nombreAvis) * 10) / 10 : 0,
        themes,
      };
    }).sort((a, b) => b.nombreAvis * b.importanceMoyenne - a.nombreAvis * a.importanceMoyenne);
  }, [problemes]);

  if (erreur && problemes === null) {
    return (
      <div role="alert" className="fil-bulle fil-client">
        <h2>Les retours n&apos;ont pas pu s&apos;afficher.</h2>
        <button type="button" onClick={charger} className={`mt-5 ${BOUTON_CREUX}`}>
          Réessayer
        </button>
      </div>
    );
  }
  if (problemes === null) {
    return (
      <p role="status" className={DETAIL}>
        Chargement…
      </p>
    );
  }
  if (sujets.length === 0) {
    return (
      <div className="fil-bulle fil-client">
        <h2>Aucun retour pour l&apos;instant.</h2>
        <p>Le premier peut être le vôtre : dans Compyo, ouvrez votre compte, puis « Donner mon avis ».</p>
      </div>
    );
  }
  return (
    <ul className="grid gap-3">
      {sujets.map((s) => (
        <li key={s.slug}>
          <details className="group rounded-[28px] rounded-bl-[8px] bg-[var(--fil-client)] text-ink">
            <summary
              className={`flex min-h-[5.5rem] cursor-pointer list-none items-center gap-5 rounded-[28px] rounded-bl-[8px] px-5 py-4 sm:px-8 [&::-webkit-details-marker]:hidden ${FOCUS}`}
            >
              <span className="min-w-[1.2em] font-display text-[clamp(3rem,10vw,5.5rem)] font-extrabold leading-none tabular-nums">{s.nombreAvis}</span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-display text-[clamp(1.6rem,5vw,2.75rem)] font-extrabold leading-none">{s.label}</span>
                <span className={`mt-1.5 block ${DETAIL}`}>
                  {s.nombreAvis > 1 ? "retours" : "retour"}, importance {String(s.importanceMoyenne).replace(".", ",")} sur 10
                </span>
              </span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-8 w-8 shrink-0 motion-safe:transition-transform group-open:rotate-180">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div className="px-5 pb-6 sm:px-8">
              <ul className="grid gap-2">
                {s.themes.map((theme) => (
                  <li key={theme.id} className="rounded-[22px] bg-paper p-5">
                    <p className="font-display text-[22px] font-bold leading-tight">{theme.titre.replace(`${s.label} · `, "")}</p>
                    <p className={`mt-1 ${DETAIL}`}>
                      {pluriel(theme.nombreAvis, "retour")}, importance {String(theme.importanceMoyenne).replace(".", ",")} sur 10
                    </p>
                    {theme.resumeIa && <p className="mt-2 text-[18px] leading-snug">{theme.resumeIa}</p>}
                    <VoteRapide probleteId={theme.id} titre={theme.titre} monAvis={theme.monAvis} connecte={connecte} onEnvoye={charger} />
                  </li>
                ))}
              </ul>
              {estAdmin && <VueAdmin sujet={s} detailsAdmin={detailsAdmin} />}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

/** Qui a dit quoi, les tâches et les propositions : Axel seulement. */
function VueAdmin({ sujet, detailsAdmin }: { sujet: Sujet; detailsAdmin: Map<string, ProblemeDetailleAdmin> | null }) {
  const avis = useMemo(
    () => sujet.themes.flatMap((t) => detailsAdmin?.get(t.id)?.avis ?? []).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [detailsAdmin, sujet]
  );
  const evolution = useMemo(() => {
    const compte = new Map<string, number>();
    for (const t of sujet.themes) {
      for (const pt of detailsAdmin?.get(t.id)?.evolution ?? []) compte.set(pt.semaine, (compte.get(pt.semaine) ?? 0) + pt.nombreAvis);
    }
    return Array.from(compte, ([semaine, nombre]) => ({ semaine, nombre })).sort((a, b) => (a.semaine < b.semaine ? -1 : 1));
  }, [detailsAdmin, sujet]);
  const max = Math.max(1, ...evolution.map((e) => e.nombre));

  return (
    <div className="mt-8 grid gap-8">
      <div>
        <h3 className="font-display text-[26px] font-extrabold leading-none">Qui l&apos;a dit</h3>
        <p className={`mt-1 ${DETAIL}`}>Toi seul vois cette partie.</p>
        {!detailsAdmin && <p className={`mt-3 ${DETAIL}`}>Chargement du détail…</p>}
        <ul className="mt-4 grid gap-2">
          {avis.map((a) => (
            <li key={a.id} className="rounded-[22px] bg-paper p-5 text-[18px] leading-snug">
              <p>
                <strong>{a.artisanNom}</strong>, {a.organisationNom}
              </p>
              <p className="text-steel">
                {LABELS_TYPE[a.type] ?? a.type}, {a.importance} sur 10, le{" "}
                {new Date(a.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              </p>
              {(a.texteNettoye || a.texteOriginal) && <p className="mt-2">« {a.texteNettoye || a.texteOriginal} »</p>}
              {a.pieceJointeUrl && (
                <a href={a.pieceJointeUrl} target="_blank" rel="noreferrer" className={`-ml-3 ${BOUTON_TEXTE}`}>
                  Voir la pièce jointe
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>

      {evolution.length > 1 && (
        <div>
          <h3 className="font-display text-[26px] font-extrabold leading-none">Semaine par semaine</h3>
          <div className="mt-4 flex h-28 items-end gap-1.5" role="img" aria-label={evolution.map((e) => `${e.semaine} : ${e.nombre}`).join(", ")}>
            {evolution.map((e) => (
              <div key={e.semaine} title={`${e.semaine} : ${e.nombre}`} className="flex-1 rounded-t-[8px] bg-ink" style={{ height: `${Math.max(8, (e.nombre / max) * 100)}%` }} />
            ))}
          </div>
        </div>
      )}

      <TachesProduit categorie={sujet.slug} />
      <PropositionsIA categorie={sujet.slug} />
    </div>
  );
}

function PropositionsIA({ categorie }: { categorie: string }) {
  const [propositions, setPropositions] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function generer() {
    setChargement(true);
    setErreur(null);
    try {
      const res = await fetch("/api/admin/retours/propositions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categorie }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErreur(data.error || "Échec de la génération.");
        setChargement(false);
        return;
      }
      setPropositions(data.propositions_ia);
      setChargement(false);
    } catch {
      setErreur("Échec de la génération.");
      setChargement(false);
    }
  }

  return (
    <div>
      <h3 className="font-display text-[26px] font-extrabold leading-none">Que faire ?</h3>
      {propositions && <div className="mt-4 whitespace-pre-line rounded-[22px] rounded-bl-[8px] bg-[var(--fil-pret)] p-5 text-[18px] leading-snug text-[#0E1512]">{propositions}</div>}
      {erreur && (
        <p role="alert" className={ERREUR}>
          {erreur}
        </p>
      )}
      <button type="button" onClick={generer} disabled={chargement} className={`mt-4 ${BOUTON_CREUX}`}>
        {chargement ? "Préparation…" : propositions ? "Préparer d'autres propositions" : "Préparer des propositions"}
      </button>
    </div>
  );
}

type Tache = { id: string; categorie: string; titre: string; statut: "a_faire" | "en_cours" | "fait"; created_at: string };

const LABELS_STATUT: Record<Tache["statut"], string> = { a_faire: "À faire", en_cours: "En cours", fait: "Fait" };

function TachesProduit({ categorie }: { categorie: string }) {
  const [taches, setTaches] = useState<Tache[] | null>(null);
  const [titre, setTitre] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/retours/ameliorations?categorie=${encodeURIComponent(categorie)}`)
      .then((r) => r.json())
      .then((d) => setTaches(d.taches ?? []))
      .catch(() => setTaches([]));
  }, [categorie]);

  async function ajouter() {
    if (!titre.trim() || envoi) return;
    setEnvoi(true);
    const res = await fetch("/api/admin/retours/ameliorations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categorie, titre }),
    });
    const data = await res.json();
    setEnvoi(false);
    if (res.ok) {
      setTaches((t) => [data.tache, ...(t ?? [])]);
      setTitre("");
    }
  }

  async function basculerStatut(t: Tache) {
    const prochain: Tache["statut"] = t.statut === "a_faire" ? "en_cours" : t.statut === "en_cours" ? "fait" : "a_faire";
    setTaches((liste) => (liste ?? []).map((x) => (x.id === t.id ? { ...x, statut: prochain } : x)));
    await fetch("/api/admin/retours/ameliorations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, statut: prochain }),
    });
  }

  return (
    <div>
      <h3 className="font-display text-[26px] font-extrabold leading-none">À faire</h3>
      <form
        className="mt-4 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ajouter();
        }}
      >
        <input
          type="text"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          placeholder="Une tâche à faire"
          aria-label="Une tâche à faire"
          className={`min-w-[12rem] flex-1 ${CHAMP}`}
        />
        <button type="submit" disabled={envoi || !titre.trim()} className={BOUTON_PLEIN}>
          Ajouter
        </button>
      </form>
      <ul className="mt-3 grid gap-2">
        {(taches ?? []).map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => basculerStatut(t)}
              title="Changer l'état"
              className={`flex min-h-14 w-full flex-wrap items-center justify-between gap-x-4 rounded-[22px] bg-paper px-5 py-3 text-left text-[18px] ${FOCUS}`}
            >
              <span className={t.statut === "fait" ? "text-steel line-through" : "font-bold"}>{t.titre}</span>
              <span className="text-steel">{LABELS_STATUT[t.statut]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function VoteRapide({
  probleteId,
  titre,
  monAvis,
  connecte,
  onEnvoye,
}: {
  probleteId: string;
  titre: string;
  monAvis: number | null;
  connecte: boolean;
  onEnvoye: () => void;
}) {
  const [importance, setImportance] = useState(monAvis ?? 5);
  const [envoi, setEnvoi] = useState(false);
  const [fait, setFait] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  if (!connecte) {
    return (
      <p className={`mt-3 ${DETAIL}`}>
        Vous aussi ?{" "}
        <a href="/login" className="inline-flex min-h-12 items-center font-bold text-ink underline underline-offset-4">
          Connectez-vous
        </a>{" "}
        pour le signaler.
      </p>
    );
  }

  if (monAvis !== null || fait) {
    return <p className="mt-3 text-[18px] font-bold text-succes">Vous l&apos;avez signalé, {fait ? importance : monAvis} sur 10. Merci.</p>;
  }

  async function envoyer() {
    setEnvoi(true);
    setErreur(null);
    try {
      const res = await fetch("/api/retours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ probleme_id: probleteId, importance }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErreur(data.error || "Impossible d'enregistrer votre avis.");
        setEnvoi(false);
        return;
      }
      setEnvoi(false);
      setFait(true);
      onEnvoye();
    } catch {
      setErreur("Impossible d'enregistrer votre avis.");
      setEnvoi(false);
    }
  }

  return (
    <div className="mt-3">
      <label className="block text-[18px]">
        Est-ce important pour vous ? <strong className="tabular-nums">{importance} sur 10</strong>
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={importance}
          onChange={(e) => setImportance(Number(e.target.value))}
          className="block h-12 w-full max-w-md accent-[var(--fil-envoi)]"
        />
      </label>
      <button type="button" onClick={envoyer} disabled={envoi} className={BOUTON_CREUX} aria-label={`Moi aussi : ${titre}`}>
        {envoi ? "Envoi…" : "Moi aussi"}
      </button>
      {erreur && (
        <p role="alert" className={ERREUR}>
          {erreur}
        </p>
      )}
    </div>
  );
}
