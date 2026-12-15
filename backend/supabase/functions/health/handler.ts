import { json } from "../_shared/http.ts";

/** Une vérification : résout si le composant répond, rejette sinon. */
export type Check = () => Promise<void>;

export interface HealthDeps {
  database: Check;
  storage: Check;
  /** Délai au-delà duquel un composant est compté en panne. */
  timeoutMs: number;
}

type State = "ok" | "error";

async function run(check: Check, timeoutMs: number, name: string): Promise<State> {
  let timer: number | undefined;
  try {
    await Promise.race([
      check(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("timeout"));
        }, timeoutMs);
      }),
    ]);
    return "ok";
  } catch (e) {
    console.error("health", name, e);
    return "error";
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Contrôle de santé pour la surveillance (Uptime Kuma) : base de données et
 * stockage des images. 200 si tout répond, 503 sinon, avec l'état de chaque
 * composant et jamais le détail d'une erreur.
 */
export function createHealthHandler(deps: HealthDeps): (req: Request) => Promise<Response> {
  return async (req) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return json(405, { error: "method_not_allowed" });
    }
    const [database, storage] = await Promise.all([
      run(deps.database, deps.timeoutMs, "database"),
      run(deps.storage, deps.timeoutMs, "storage"),
    ]);
    const ok = database === "ok" && storage === "ok";
    return json(ok ? 200 : 503, { status: ok ? "ok" : "degraded", checks: { database, storage } }, {
      "Cache-Control": "no-store",
    });
  };
}
