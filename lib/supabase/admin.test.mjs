// Le client serveur ne doit jamais relire une réponse gardée en mémoire.
//
//   node --test lib/supabase/admin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost:9";
process.env.SUPABASE_SERVICE_ROLE_KEY = "cle-inventee";
const { createAdminClient } = await import("./admin.ts");

test("chaque lecture part avec cache: no-store, en gardant ses en-têtes", async () => {
  const appels = [];
  const vraiFetch = globalThis.fetch;
  globalThis.fetch = async (cible, options) => {
    appels.push({ cible: String(cible), options });
    return new Response("[]", { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    const { data, error } = await createAdminClient().from("devis").select("id").eq("statut", "envoye");
    assert.equal(error, null);
    assert.deepEqual(data, []);
  } finally {
    globalThis.fetch = vraiFetch;
  }
  assert.equal(appels.length, 1);
  assert.equal(appels[0].options.cache, "no-store");
  assert.equal(new Headers(appels[0].options.headers).get("apikey"), "cle-inventee");
});
