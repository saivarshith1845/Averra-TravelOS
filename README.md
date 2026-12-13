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

Without a Gemini key, new trips start from an outline based on the destination guide, and the AI buttons say AI isn't available.

## Set up Supabase

1. Run the files in `supabase/migrations/` in the SQL editor, in filename order:
   - `20261001000000_create_travelos_schema.sql` creates the tables and access rules.
   - `20261213000000_secure_shared_trips.sql` stops visitors from listing every shared trip. A trip can only be opened with its own link.
   - `20261213010000_limit_ai_requests.sql` counts AI requests per person per day. AI planning stays off until this has been run.
2. Turn on email and password sign-in under Authentication.
3. Under Authentication, URL Configuration, set the Site URL to your domain and add `http://localhost:5173/*` as a redirect URL. Password reset emails need this.

## Deploy

The project is set up for Vercel: import the repository, add the variables above, and deploy. `api/generate-itinerary.js` runs as a serverless function.

On Netlify or Cloudflare Pages the site itself works through `public/_redirects`, but AI planning needs that function ported to the platform.

## Where things come from

- Destinations, guides and the hotel list are files in `src/data/`.
- Hotels outside that list are looked up live in OpenStreetMap through the Overpass API.
- Maps use OpenStreetMap's public tiles, which are meant for light use. Move to a paid tile provider before heavy traffic.
- Weather comes from Open-Meteo. Its free tier is for non-commercial use.
- Flight and hotel prices aren't stored. Links open Google Flights, Google Hotels or the hotel's own site.
- Photos are loaded from Unsplash.
