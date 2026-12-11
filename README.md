# Diabla

Multilinguale PWA: Restaurant-Personal bewertet Gäste – Diablito (negativ) / Engelchen (positiv), bipolar pro Kategorie.

## Stack
- React + TypeScript + Vite, PWA (vite-plugin-pwa)
- Tailwind CSS (Brand-Tokens: Rot #8C0F26, Gold #D4AF37, Hintergrund #141212, Ivory #F5F1E8)
- Supabase (Postgres + Auth), Projekt-Ref: `zvpzazyzodtstanejuxw`

## Setup
```bash
npm install
cp .env.example .env.local   # Supabase-URL + anon key eintragen
npm run dev
```

Den `anon key` findest du im Supabase-Dashboard unter Project Settings → API (Projekt "diabla", Ref `zvpzazyzodtstanejuxw`).

## Struktur
- `src/pages/` – ein Screen pro Datei, entspricht den Canvas-Mockups: Profil, NeueBewertung, Sprachnotiz, Verlauf, GastCheck, Dashboard, BewertungDetail, Schichtuebergabe
- `src/components/` – RatingFlame (bipolarer 1–5-Picker) + Diablito/Engelchen-Icons
- `src/lib/supabase.ts` – Client + typisierte Helper (fetchCategories, fetchTags, createRating)

## Datenmodell
Tabellen: `venues`, `profiles` (1:1 mit Supabase-Auth), `ratings`, `rating_scores` (bipolar Engel/Teufel, 1–5), `rating_tag_links`, `rating_flags`, plus Lookups `rating_categories` / `rating_tags_catalog` (DE/EN/ES).

RLS: Team sieht nur den eigenen Betrieb (`venue_id`). **Kein Delete auf `ratings`** – bewusste Governance-Entscheidung ("keine Zensur"): einmal abgegebene Bewertungen bleiben erhalten, auch wenn sie unbequem sind.

## Noch offen (nächste Schritte)
- Auth-Flow (Supabase Auth, Profil-Anlage bei erstem Login)
- Offline-Sync (IndexedDB/localStorage-Queue → Supabase, sobald online)
- Sound-Easter-Egg bei Magnitude 5 (Audiodatei statt nur Toast)
- Doppel-Erfassungs-Schutz: echte Matching-Logik über `guest_phone_hash`
- POS-Integration (zunächst Gustos-eigenes POS als Showcase, danach bedarfsgetrieben weitere Systeme)
