type HomeProperty = { status: string; featured: boolean; created_at: string };

export function selectHomeProperties<T extends HomeProperty>(properties: readonly T[]): T[] {
  return properties
    .filter((property) => property.status === "published")
    .sort((a, b) => Number(b.featured) - Number(a.featured) || Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 5);
}