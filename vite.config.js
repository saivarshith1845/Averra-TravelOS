import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { handleItineraryRequest } from "./server/aiService.js";

const MAX_BODY_LENGTH = 20_000;

/** Serves /api/generate-itinerary in development, matching the Vercel function. */
function itineraryApi(env) {
  return {
    name: "itinerary-api",
    configureServer(server) {
      server.middlewares.use("/api/generate-itinerary", (req, res) => {
        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
          if (body.length > MAX_BODY_LENGTH) req.destroy();
        });
        req.on("end", async () => {
          const result = await handleItineraryRequest({
            method: req.method,
            authorization: req.headers.authorization,
            body,
            env
          });
          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(result.body));
        });
      });
    }
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), itineraryApi(loadEnv(mode, process.cwd(), ""))],
  server: {
    // Wait until a file is completely saved. Reading it halfway would serve an empty page until the next restart.
    watch: { awaitWriteFinish: { stabilityThreshold: 120, pollInterval: 20 } }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"]
        }
      }
    }
  }
}));
