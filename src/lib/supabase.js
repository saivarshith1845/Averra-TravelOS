import { createClient } from "@supabase/supabase-js";

// Helper to retrieve environment variables from Vite import.meta.env or Node process.env
const getEnvVar = (key) => {
  if (typeof import.meta !== "undefined" && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  if (typeof process !== "undefined" && process.env && process.env[key]) {
    return process.env[key];
  }
  return "";
};

const rawUrl = getEnvVar("VITE_SUPABASE_URL") || getEnvVar("SUPABASE_URL");
const rawKey =
  getEnvVar("VITE_SUPABASE_PUBLISHABLE_KEY") ||
  getEnvVar("VITE_SUPABASE_ANON_KEY") ||
  getEnvVar("SUPABASE_PUBLISHABLE_KEY") ||
  getEnvVar("SUPABASE_ANON_KEY");

// Clean URL (remove trailing slashes & whitespace) and key
export const supabaseUrl = (rawUrl || "").trim().replace(/\/+$/, "");
export const supabasePublishableKey = (rawKey || "").trim();

// Check if valid, non-placeholder Supabase project credentials are provided
export const isSupabaseConfigured = () => {
  if (!supabaseUrl || !supabasePublishableKey) return false;

  const urlLower = supabaseUrl.toLowerCase();
  const keyLower = supabasePublishableKey.toLowerCase();

  if (
    urlLower.includes("your-supabase-project") ||
    urlLower.includes("your-project-id") ||
    urlLower.includes("placeholder-project") ||
    keyLower.includes("your-supabase-publishable-key") ||
    keyLower.includes("your-supabase-anon-key") ||
    keyLower.includes("placeholder")
  ) {
    return false;
  }

  try {
    const parsed = new URL(supabaseUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (e) {
    return false;
  }
};

// Fallback dummy credentials to prevent createClient initialization crash when unconfigured
const fallbackUrl = "https://placeholder-project.supabase.co";
const fallbackKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder";

// Single reusable Supabase client instance
export const supabase = createClient(
  isSupabaseConfigured() ? supabaseUrl : fallbackUrl,
  isSupabaseConfigured() ? supabasePublishableKey : fallbackKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

// Connection diagnostics logger
if (!isSupabaseConfigured()) {
  console.info(
    "[Supabase] Client initialized in standalone local mode. " +
    "To connect your live Supabase database, update VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local"
  );
}

// Reusable connection test helper
export async function checkSupabaseConnection() {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      configured: false,
      message: "Supabase environment variables are not configured in .env.local.",
    };
  }

  try {
    const { error } = await supabase.auth.getSession();
    if (error) {
      return {
        connected: false,
        configured: true,
        message: error.message,
      };
    }
    return {
      connected: true,
      configured: true,
      message: "Supabase client connected successfully.",
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      message: err.message || "Failed to establish Supabase connection.",
    };
  }
}

export default supabase;
