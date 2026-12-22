import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKET = "property-images";

/**
 * Signs photo paths that belong to published listings only.
 * Storage has no public read rule, so this is the single public route to listing photos.
 */
export async function signPublishedImagePaths(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};

  const { data: rows, error } = await supabaseAdmin
    .from("property_images")
    .select("storage_path, properties!inner(status, owner_id)")
    .in("storage_path", paths)
    .eq("properties.status", "published");
  if (error) throw new Error("Could not load listing photos.");

  const allowed = (rows ?? [])
    .filter((r) => r.properties.owner_id && r.storage_path.startsWith(`${r.properties.owner_id}/`))
    .map((r) => r.storage_path);
  if (allowed.length === 0) return {};

  const { data, error: signError } = await supabaseAdmin.storage
    .from(BUCKET)
    .createSignedUrls(allowed, 60 * 60);
  if (signError) throw new Error("Could not load listing photos.");

  const out: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item.signedUrl && item.path) out[item.path] = item.signedUrl;
  }
  return out;
}
