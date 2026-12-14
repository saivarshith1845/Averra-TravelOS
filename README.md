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

Without a Gemini key, trips are planned from the destination's guide: each day groups places that are close together, with meals and walking times between them. Re-planning works the same way, and only "Ask AI for ideas" needs the key.

Explore, destination pages, Hotels and Flights are open to everyone. Planning and saving trips needs an account.

## Set up Supabase

1. Run the files in `supabase/migrations/` in the SQL editor, in filename order:
   - `20261001000000_create_travelos_schema.sql` creates the tables and access rules.
   - `20261213000000_secure_shared_trips.sql` stops visitors from listing every shared trip. A trip can only be opened with its own link.
   - `20261213010000_limit_ai_requests.sql` counts AI requests per person per day. AI planning stays off until this has been run.
   - `20261213020000_create_travel_catalog.sql` creates the tables for countries, destinations and places. Anyone can read them and nobody can change them from the site.
   - `20261213030000_add_place_details.sql` adds photos and facts to places, and shows only places a second source has confirmed.
2. Load the travel data (see below). Until then the site reads the copy in `public/catalog/`.
3. Turn on email and password sign-in under Authentication.
4. Under Authentication, URL Configuration, set the Site URL to your domain and add `http://localhost:5173/*` as a redirect URL. Password reset emails need this.

## Deploy

The project is set up for Vercel: import the repository, add the variables above, and deploy. `api/generate-itinerary.js` runs as a serverless function.

On Netlify or Cloudflare Pages the site itself works through `public/_redirects`, but AI planning needs that function ported to the platform.

## Travel data

The catalog covers 197 countries, 27 destinations, and the sights, activities, restaurants and places to stay in them. It lives in Supabase, with a copy in `public/catalog/` that the site falls back to when the database can't be reached.

Candidates come from Wikivoyage, plus a short list of landmarks it covers on separate pages. A place is kept only if a second source confirms it:

- Restaurants and hotels must be in [Overture Maps](https://overturemaps.org/), and not marked as closed there.
- Sights and activities must be in Overture Maps, or on Wikidata without an end date.

To refresh everything (Python and `pip install duckdb` are needed for the second step):

```bash
export CATALOG_CACHE=../catalog-cache
node scripts/catalog/import.mjs
python scripts/catalog/match-places.py $CATALOG_CACHE/candidates.json $CATALOG_CACHE/nearby.json
node scripts/catalog/import.mjs
node --env-file=.env.local scripts/catalog/load.mjs
```

The first step lists candidates, the second looks them up in the newest Overture release, and the third writes `public/catalog/`. Start with an empty cache folder to download everything again. The last step copies the result into Supabase and needs `SUPABASE_SECRET_KEY` in `.env.local`.

- `scripts/catalog/destinations.mjs` lists the Wikivoyage articles each destination is built from.
- `scripts/catalog/landmarks.mjs` lists famous sights by the title of their Wikipedia article.
- `scripts/catalog/edits.json` holds names, texts and facts corrected by hand. `null` leaves a place out, for example because it has closed.
- `scripts/catalog/photos.json` holds photos chosen by hand. `null` means no suitable photo was found.
- Prices, opening hours and recent dates are left out, because they go out of date quickly.
- Opinions and details that change often, such as menus and Wi-Fi, are taken out of Wikivoyage's text.
- Dates, architects and heights come from Wikidata and are kept only when the place's Wikipedia article gives the same.
- Links are checked during the import, and dead ones are dropped.
- `public/catalog/pictures/` has photos of every country's best known sights and dishes, from Wikidata, Wikipedia and Wikimedia Commons. Trips use them for anything without a photo of its own. They ship with the site and aren't in Supabase. `node scripts/catalog/pictures.mjs` collects them again.
- The public OpenStreetMap query server (Overpass) doesn't allow bulk lookups like these, so don't use it here.

## Design

Colors, type and timing are set at the top of `src/styles/site.css`. The typeface is Mona Sans, and headings use its wide setting.

- `WorldMap.jsx`: the world map. It's dark on the home page, in Plan a trip and in Flights (`src/styles/map.css` sets the colors and sizes).
- `Terrain.jsx`: the islands behind every page, drawn on the graphics card by `src/lib/relief.js`. The sun follows the pointer, and each section of the site looks at another part of the coast (`VIEWS`). Slow computers and people who ask for less motion get a still picture. Its colors stay light enough to read text on, so check contrast after changing them.
- `Daylight.jsx`: night on the landing page's map, worked out from the time by `src/lib/daylight.js`.
- `src/styles/effects.css`: shadows and scroll effects shared by every page.
- `public/contours.svg`: contour lines on colored panels, made with `node scripts/map/build-contours.mjs`.
- `src/components/showcase/`: the sections that show places, used on the landing page, Home, Explore, Hotels and Saved. What they show before the catalog has loaded is in `src/data/showcase.js`, written by `node scripts/catalog/build-showcase.mjs`. Run it again after refreshing the travel data.
- `src/components/itinerary/`: a trip. `TripOverview.jsx` shows all its days, and `DayPlan.jsx` one day beside its map. `src/lib/planner.js` decides what goes on each day.
- `src/components/trips/`: the next trip, the calendar and the cards on My trips.
- `src/lib/pictures.js`: finds a photo for everything that has none of its own, such as a meal, a check-in or a small hotel. `CaptionedPhoto.jsx` names what such a photo shows, so nobody takes it for the place itself.
- `PhotoPanel.jsx` and `PhotoCards.jsx`: panels with a photo beside them, and places to pick from as photos.
- `LandingHero.jsx`: one trip drawn across the world. Its stops are in `src/data/heroTour.js`.
- `TripPreview.jsx`: the trip beside the Plan a trip form, drawn as it's filled in.
- `LandingDay.jsx`: a day in Kyoto, whose route is drawn on the map as you scroll.
- `src/lib/viewTransition.js`: photos that grow from a card into a page, and cards that glide when filtered.

The land outlines in `src/data/worldLand.js` are made from [Natural Earth](https://www.naturalearthdata.com/)'s `ne_50m_land.geojson` with `node scripts/map/build-world.mjs path/to/ne_50m_land.geojson`.

Everything still works with animations off, for people whose device asks for reduced motion and in browsers without these effects.

## Where things come from

- Descriptions: [Wikipedia](https://en.wikipedia.org/) and [Wikivoyage](https://en.wikivoyage.org/), shortened, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The text in `public/catalog/` stays under that license. Safety warnings and monthly weather averages are from Wikivoyage.
- Dates, architects, heights, capitals, currencies, languages and population: [Wikidata](https://www.wikidata.org/), CC0.
- Whether a place is open, and some addresses and websites: [Overture Maps](https://docs.overturemaps.org/attribution/).
- Photos: 23 destinations and parts of the landing page use Unsplash. Every other photo is from Wikimedia Commons, with its photographer and license shown on the page.
- Maps, and the rivers on the Kyoto map: OpenStreetMap contributors, under the ODbL. The public map tiles are meant for light use, so move to a paid tile provider before heavy traffic.
- The world map: Natural Earth, public domain.
- The weekly forecast comes from Open-Meteo. Its free tier is for non-commercial use.
- Flight and hotel prices aren't stored. Links open Google Flights, Google Hotels or the hotel's own site.
