# Averra

A travel planner. Pick a place and dates, get a plan for each day, then edit, share or print it. Built with React, Vite and Supabase.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local`, then open http://localhost:5173.

| Variable | Needed | What it's for |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | Your Supabase project address |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes | The project's public key |
| `GEMINI_API_KEY` | No | Turns on AI planning. Server only, so never add a `VITE_` prefix |
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash` |
| `AI_DAILY_LIMIT` | No | AI requests per person per day. Defaults to 20 |

Without a Gemini key, new trips start from an outline built from the destination's sights and restaurants, and the AI buttons say AI isn't available.

## Set up Supabase

1. Run the files in `supabase/migrations/` in the SQL editor, in filename order:
   - `20261001000000_create_travelos_schema.sql` creates the tables and access rules.
   - `20261213000000_secure_shared_trips.sql` stops visitors from listing every shared trip. A trip can only be opened with its own link.
   - `20261213010000_limit_ai_requests.sql` counts AI requests per person per day. AI planning stays off until this has been run.
   - `20261213020000_create_travel_catalog.sql` creates the tables for countries, destinations and places. Anyone can read them and nobody can change them from the site.
2. Load the travel data (see below). Until then the site reads the copy in `public/catalog/`.
3. Turn on email and password sign-in under Authentication.
4. Under Authentication, URL Configuration, set the Site URL to your domain and add `http://localhost:5173/*` as a redirect URL. Password reset emails need this.

## Deploy

The project is set up for Vercel: import the repository, add the variables above, and deploy. `api/generate-itinerary.js` runs as a serverless function.

On Netlify or Cloudflare Pages the site itself works through `public/_redirects`, but AI planning needs that function ported to the platform.

## Travel data

The catalog covers 197 countries, 27 destinations and about 1,500 sights, activities, restaurants and places to stay. It lives in Supabase, with a copy in `public/catalog/` that the site falls back to when the database can't be reached.

To refresh it:

```bash
node scripts/catalog/import.mjs
node --env-file=.env.local scripts/catalog/load.mjs
```

The first command downloads everything again and rewrites `public/catalog/`. It waits between requests, so allow about 20 minutes. The second copies the result into Supabase and needs `SUPABASE_SECRET_KEY` in `.env.local`.

- `scripts/catalog/destinations.mjs` lists the Wikivoyage articles each destination is built from.
- `scripts/catalog/photos.json` holds photos chosen by hand. `null` means no suitable photo was found.
- Sentences with prices or recent dates are left out, because they go out of date quickly. Opening hours aren't stored either.

## Where things come from

- Descriptions, places, safety warnings and monthly weather averages: [Wikivoyage](https://en.wikivoyage.org/), shortened, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The text in `public/catalog/` stays under that license.
- Capitals, currencies, languages, population and some coordinates: [Wikidata](https://www.wikidata.org/), CC0.
- Photos: 23 destinations use Unsplash. Every other photo is from Wikimedia Commons, with its photographer and license shown on the page.
- Maps use OpenStreetMap's public tiles, which are meant for light use. Move to a paid tile provider before heavy traffic.
- The weekly forecast comes from Open-Meteo. Its free tier is for non-commercial use.
- Flight and hotel prices aren't stored. Links open Google Flights, Google Hotels or the hotel's own site.
