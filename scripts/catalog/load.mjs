/**
 * Copies public/catalog into Supabase, replacing rows with the same id.
 * Run from the project root: node --env-file=.env.local scripts/catalog/load.mjs
 * Needs SUPABASE_SECRET_KEY, because visitors can only read these tables. Never put that key in a VITE_ variable.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { chunk } from "./http.mjs";

const { VITE_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
if (!url || !key) throw new Error("Set VITE_SUPABASE_URL and SUPABASE_SECRET_KEY first");
const supabase = createClient(url, key, { auth: { persistSession: false } });

// Hides every place until it's confirmed again below, so ones that have closed drop out
const { error: hideError } = await supabase.from("places").update({ checked_with: null }).not("checked_with", "is", null);
if (hideError) throw new Error(`places: ${hideError.message}`);

// In this order, because places belong to destinations and destinations to countries
for (const table of ["countries", "destinations", "places"]) {
  const rows = JSON.parse(readFileSync(`public/catalog/${table}.json`, "utf8"));
  for (const batch of chunk(rows, 200)) {
    const { error } = await supabase.from(table).upsert(batch);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${table}: ${rows.length} rows`);
}
