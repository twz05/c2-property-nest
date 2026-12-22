import { test } from "node:test";
import { ok, strictEqual } from "node:assert";

// Read-only integration checks against Lovable Cloud. No accounts or records are changed.
const url = process.env["VITE_SUPABASE_URL"];
const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
const configured = Boolean(url && key);
const headers = { apikey: key ?? "" };

test("signed-out clients can download published photos directly from storage", { skip: !configured }, async () => {
  const response = await fetch(`${url}/rest/v1/property_images?select=storage_path,properties!inner(status)&properties.status=eq.published&limit=1`, { headers });
  strictEqual(response.status, 200);
  const rows = await response.json() as { storage_path: string }[];
  const row = rows[0];
  ok(row, "At least one published listing photo is required for this integration check");
  const photo = await fetch(`${url}/storage/v1/object/authenticated/property-images/${row.storage_path}`, { headers });
  strictEqual(photo.status, 200);
  ok(photo.headers.get("content-type")?.startsWith("image/"));
  ok((await photo.arrayBuffer()).byteLength > 0);
});

// Existing unpublished listing fixtures, verified before adding the access policy.
const privatePhotos = {
  draft: "c0a679bf-849e-4d5f-98e2-9545e08bb87b/3701fb77-33e5-47d9-a6cf-b4d062560f88/675af259-56f9-479c-b29a-8105bd9eea5c.jpg",
  paused: "c27d413e-8377-4d88-9145-e8b2c4af0005/6b491406-9ea0-4c4a-9713-bafc78f5b5fa/db5218c3-0545-4022-b16f-6046f9cc2528.jpg",
  changes_requested: "c63128fc-62a6-4b7e-b55d-d5b38263046f/0486e4a4-11ba-4fcb-8a8c-457516789880/713f66cc-e06b-47fb-a79e-f2706bce9030.jpg",
};

for (const [status, path] of Object.entries(privatePhotos)) {
  test(`signed-out clients cannot download ${status} listing photos`, { skip: !configured }, async () => {
    const response = await fetch(`${url}/storage/v1/object/authenticated/property-images/${path}`, { headers });
    ok([400, 401, 403, 404].includes(response.status), `Expected access denial, received ${response.status}`);
  });
}