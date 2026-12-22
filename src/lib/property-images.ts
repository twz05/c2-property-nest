import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { signPublishedImages } from "./property-images.functions";

export type PropertyImageRow = Database["public"]["Tables"]["property_images"]["Row"];

export const PROPERTY_IMAGE_BUCKET = "property-images";
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export interface GalleryImage {
  id: string;
  url: string;
  alt: string;
}

/** Resolve storage paths to displayable URLs (signed, because the bucket is private). */
export async function resolveImageUrls(rows: PropertyImageRow[]): Promise<GalleryImage[]> {
  if (rows.length === 0) return [];

  const needSigning = rows.filter((r) => !r.public_url).map((r) => r.storage_path);
  const signed = new Map<string, string>();

  if (needSigning.length > 0) {
    // Photos of published listings are signed on the server, which checks the listing is live.
    try {
      const published = await signPublishedImages({ data: { paths: needSigning } });
      for (const [path, url] of Object.entries(published)) signed.set(path, url);
    } catch {
      // fall through to the owner route below
    }

    // Anything left belongs to a listing that is not live: only its owner or an admin may sign it.
    const remaining = needSigning.filter((path) => !signed.has(path));
    if (remaining.length > 0) {
      const { data } = await supabase.storage
        .from(PROPERTY_IMAGE_BUCKET)
        .createSignedUrls(remaining, 60 * 60);
      for (const item of data ?? []) {
        if (item.signedUrl && item.path) signed.set(item.path, item.signedUrl);
      }
    }
  }

  return rows
    .map((r) => ({
      id: r.id,
      url: r.public_url ?? signed.get(r.storage_path) ?? "",
      alt: r.alt ?? "Property photo",
    }))
    .filter((i) => i.url !== "");
}

export function propertyImagesQuery(propertyId: string | undefined) {
  return queryOptions({
    queryKey: ["property-images", propertyId],
    enabled: Boolean(propertyId),
    staleTime: 1000 * 60 * 30,
    queryFn: async (): Promise<GalleryImage[]> => {
      const { data, error } = await supabase
        .from("property_images")
        .select("*")
        .eq("property_id", propertyId!)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return resolveImageUrls(data ?? []);
    },
  });
}

function safeExtension(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (/^[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  return file.type === "image/png" ? "png" : "jpg";
}

/** Uploads files to the private bucket and records them against the property. */
export async function uploadPropertyImages({
  userId,
  propertyId,
  files,
  startIndex = 0,
  onProgress,
}: {
  userId: string;
  propertyId: string;
  files: File[];
  startIndex?: number;
  onProgress?: (done: number, total: number) => void;
}) {
  let done = 0;
  for (const [index, file] of files.entries()) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(`${file.name} is not a supported image type.`);
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`${file.name} is larger than 8MB.`);
    }

    const path = `${userId}/${propertyId}/${crypto.randomUUID()}.${safeExtension(file)}`;
    const { error: uploadError } = await supabase.storage
      .from(PROPERTY_IMAGE_BUCKET)
      .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;

    const { error: rowError } = await supabase.from("property_images").insert({
      property_id: propertyId,
      storage_path: path,
      sort_order: startIndex + index,
    });
    if (rowError) throw rowError;

    done += 1;
    onProgress?.(done, files.length);
  }
}
