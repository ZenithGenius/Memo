// Point d'entrée : configuration, vérifications réelles, gestionnaire.
import { createClient } from "npm:@supabase/supabase-js@2.117.3";
import { requireEnv } from "../_shared/config.ts";
import { createHealthHandler } from "./handler.ts";

const env = requireEnv(Deno.env, ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"] as const);
const db = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const BUCKET = "content-images";

Deno.serve(
  createHealthHandler({
    // La base répond à une lecture simple.
    database: async () => {
      const { error } = await db.from("plans").select("code", { head: true, count: "exact" }).limit(
        1,
      );
      if (error) throw error;
    },
    // Le stockage répond, et un objet existant est bien lisible côté stockage
    // objet (SeaweedFS) : la liste seule ne lit que les métadonnées.
    storage: async () => {
      const { data, error } = await db.storage.from(BUCKET).list("", { limit: 1 });
      if (error) throw error;
      const first = data[0];
      if (!first) return;
      const { data: exists, error: headError } = await db.storage.from(BUCKET).exists(first.name);
      if (headError) throw headError;
      if (!exists) throw new Error("object listed but unreadable");
    },
    timeoutMs: 5000,
  }),
);
