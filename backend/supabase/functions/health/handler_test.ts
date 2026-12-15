import assert from "node:assert/strict";
import { createHealthHandler } from "./handler.ts";

const ok = () => Promise.resolve();
const fail = () => Promise.reject(new Error("secret interne: s3://bucket"));
const hang = () => new Promise<void>(() => {});
const get = () => new Request("http://x/health");

Deno.test("tout répond : 200, chaque composant ok, pas de cache", async () => {
  const res = await createHealthHandler({ database: ok, storage: ok, timeoutMs: 100 })(get());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok", checks: { database: "ok", storage: "ok" } });
  assert.equal(res.headers.get("Cache-Control"), "no-store");
});

Deno.test("stockage en panne : 503, composant désigné, aucun détail d'erreur", async () => {
  const res = await createHealthHandler({ database: ok, storage: fail, timeoutMs: 100 })(get());
  assert.equal(res.status, 503);
  const body = await res.text();
  assert.deepEqual(JSON.parse(body), {
    status: "degraded",
    checks: { database: "ok", storage: "error" },
  });
  assert.doesNotMatch(body, /secret|s3:/);
});

Deno.test("composant qui ne répond pas : compté en panne après le délai", async () => {
  const res = await createHealthHandler({ database: hang, storage: ok, timeoutMs: 20 })(get());
  assert.equal(res.status, 503);
  assert.deepEqual((await res.json()).checks, { database: "error", storage: "ok" });
});

Deno.test("seules les lectures sont admises", async () => {
  const handler = createHealthHandler({ database: ok, storage: ok, timeoutMs: 20 });
  assert.equal((await handler(new Request("http://x", { method: "POST" }))).status, 405);
  assert.equal((await handler(new Request("http://x", { method: "HEAD" }))).status, 200);
});
