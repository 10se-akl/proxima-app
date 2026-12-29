# Architecture — Compyo MVP

## Stack
- **Frontend** : Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend** : Route Handlers Next.js (`app/api/*`) — pas de serveur séparé pour ce MVP
- **Base de données** : PostgreSQL via Supabase
- **Auth** : Supabase Auth (email / mot de passe)
- **IA** : API Claude (Anthropic), appelée uniquement côté serveur
- **PDF** : fabriqué dans le navigateur (`@react-pdf/renderer`, `components/devis/pdf/`)

## Sécurité
Row Level Security activée sur toutes les tables (`supabase/schema.sql`) : chaque
artisan ne peut lire/modifier que ses propres demandes et devis, appliqué au niveau
de la base de données — pas seulement côté application.

## Flux d'accès
`/demander-acces` crée le compte tout de suite, tant qu'il reste des places (20). Ensuite, la
personne passe sur la liste d'attente ; `/admin/candidatures` (« Inscrits ») permet d'ouvrir son
compte ou de le refuser. `/rejoindre` accueille une personne invitée par une équipe.

## Flux principal
1. `app/dashboard/demandes/nouvelle`, `/importer`, `/importer-capture` ou le partage du téléphone :
   un message, une capture ou une saisie devient un projet, relu avant d'être créé.
2. `app/dashboard/demandes/[id]` : la fiche du projet (photos, notes, réponse, rendez-vous, factures).
3. `app/dashboard/devis/[id]` : le devis. L'IA propose les postes ; les prix viennent des tarifs de
   l'artisan ou d'un tarif de référence, par un calcul fixe (`lib/moteur-metier/`).
4. `/devis/[id]` : la page publique où le client accepte ou refuse.
5. `app/api/cron/*` : relances et rappels proposés à l'artisan. Rien ne part seul chez un client.

L'IA est appelée par `app/api/ai/*`, `app/api/notes/dicter`, `app/api/retours` (ranger un avis) et
`app/api/admin/retours/propositions`, toujours sur un geste, jamais en arrière-plan.
